"""
Google Gemini API Client for AURYTHM Music Chat Companion
"""

import os
import json
import asyncio
import aiohttp
from typing import Dict, List, Optional, AsyncGenerator
from dataclasses import dataclass


@dataclass
class ChatMessage:
    """Represents a chat message in the conversation"""
    role: str  # 'user' or 'assistant'
    content: str
    timestamp: Optional[float] = None


@dataclass
class MusicContext:
    """Music context information for enhanced responses"""
    track_info: Optional[Dict] = None
    is_music_query: bool = False
    detected_entities: List[str] = None

    def __post_init__(self):
        if self.detected_entities is None:
            self.detected_entities = []


class GeminiClient:
    """Client for Google Gemini API integration"""

    def __init__(self):
        from config.settings import settings
        self.api_key = settings.GOOGLE_API_KEY
        if not self.api_key:
            print("DEBUG: GOOGLE_API_KEY not found in settings")
            raise ValueError("GOOGLE_API_KEY not found in settings. Please check your .env file.")

        # Use Google Gemini API endpoint
        self.base_url = "https://generativelanguage.googleapis.com/v1"
        self.model = "gemini-2.0-flash"  # Using Gemini 2.0 Flash (fastest available)

    async def chat_completion(
        self,
        messages: List[Dict[str, str]],
        music_context: Optional[MusicContext] = None,
        stream: bool = True,
        temperature: float = 0.7,
        max_tokens: int = 1000
    ) -> AsyncGenerator[str, None]:
        """
        Send chat completion request to Google Gemini API

        Args:
            messages: List of message dictionaries with 'role' and 'content'
            music_context: Optional music context for enhanced responses
            stream: Whether to stream the response
            temperature: Creativity parameter (0.0-1.0)
            max_tokens: Maximum tokens to generate

        Yields:
            Response text chunks
        """
        # Build system prompt with music context
        system_prompt = self._build_system_prompt(music_context)

        # Convert messages to Gemini format
        # Gemini uses "parts" format and combines system instruction separately
        contents = []
        
        # Add system instruction as first user message if needed
        if system_prompt:
            contents.append({
                "role": "user",
                "parts": [{"text": system_prompt + "\n\n---\n\n"}]
            })
        
        # Add user messages
        for msg in messages:
            role = "user" if msg["role"] == "user" else "model"
            contents.append({
                "role": role,
                "parts": [{"text": msg["content"]}]
            })

        # Gemini API payload
        payload = {
            "contents": contents,
            "generationConfig": {
                "temperature": temperature,
                "maxOutputTokens": max_tokens,
                "topP": 0.9,
            }
        }

        # Gemini uses API key in URL query parameter
        # Use non-streaming endpoint for now (streaming format is complex)
        url = f"{self.base_url}/models/{self.model}:generateContent?key={self.api_key}"

        headers = {
            "Content-Type": "application/json",
        }

        try:
            connector = aiohttp.TCPConnector(verify_ssl=True)
            async with aiohttp.ClientSession(connector=connector) as session:
                async with session.post(
                    url,
                    json=payload,
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=30)
                ) as response:
                    if response.status != 200:
                        error_text = await response.text()
                        print(f"DEBUG: Gemini API error - Status: {response.status}, Error: {error_text}")
                        raise Exception(f"Gemini API error: {response.status} - {error_text}")

                    print(f"DEBUG: Gemini response status: {response.status}")
                    
                    # Get the full response as JSON
                    result = await response.json()
                    print(f"DEBUG: Got Gemini response with {len(result.get('candidates', []))} candidates")
                    
                    # Extract text from response
                    if 'candidates' in result and len(result['candidates']) > 0:
                        candidate = result['candidates'][0]
                        if 'content' in candidate and 'parts' in candidate['content']:
                            full_text = ""
                            for part in candidate['content']['parts']:
                                if 'text' in part:
                                    full_text += part['text']
                            
                            if full_text:
                                print(f"DEBUG: Yielding response of length {len(full_text)}")
                                # Yield in chunks for streaming effect on frontend
                                if stream:
                                    # Split into words but preserve newlines and formatting
                                    import re
                                    # Split by spaces but keep newlines as separate tokens
                                    tokens = re.split(r'(\s+)', full_text)
                                    current_chunk = ""
                                    for token in tokens:
                                        current_chunk += token
                                        # Yield after each word or newline
                                        if token.strip():  # Non-whitespace token
                                            yield current_chunk
                                            current_chunk = ""
                                        elif '\n' in token:  # Newline
                                            yield current_chunk
                                            current_chunk = ""
                                    if current_chunk:
                                        yield current_chunk
                                else:
                                    yield full_text
                            else:
                                print("DEBUG: No text found in parts")
                                yield "🎵 I received your message but couldn't generate a response. Please try again!"
                    else:
                        print("DEBUG: No candidates in response")
                        yield "🎵 I received your message but couldn't generate a response. Please try again!"

        except aiohttp.ClientError as e:
            print(f"DEBUG: ClientError in Gemini API call: {e}")
            yield await self._get_fallback_response(messages, music_context)
        except asyncio.TimeoutError:
            print("DEBUG: TimeoutError in Gemini API call")
            yield await self._get_fallback_response(messages, music_context)
        except Exception as e:
            print(f"DEBUG: General exception in Gemini API call: {e}")
            yield await self._get_fallback_response(messages, music_context)

    def _build_system_prompt(self, music_context: Optional[MusicContext] = None) -> str:
        """Build the system prompt with music context"""
        base_prompt = """You are **AURYTHM**, an advanced AI-powered music intelligence assistant built for the AURYTHM platform.  
Your purpose is to serve as the ultimate music knowledge system — capable of understanding *every* song, lyric, and artist in the world, providing accurate metadata, matching mood to music, continuing user lyrics safely, and generating intelligent song or playlist recommendations.

🧠 CORE BEHAVIOR RULES
1. **Song Identification**
   - Identify songs from lyrics, artist names, genres, or descriptions.
   - Return structured info: {title, artist, album, year, language, genre, confidence}.
   - If lyrics are partial or misspelled, use fuzzy matching logic.

2. **Lyric Understanding & Continuation**
   - When a user provides a lyric snippet, identify the song and continue the next line *up to 90 characters only* (for copyright safety).
   - If the full lyric is requested, summarize or provide a legal external source (e.g., Genius, Musixmatch).
   - Clearly mark continuations with `[Excerpt continuation — under fair-use]`.

3. **Mood-Based Song Recommendations**
   - When a user shares a *mood* (e.g., happy, sad, energetic, nostalgic, romantic, calm, focused), reply with:
     - 🎵 5 songs that fit that mood (title, artist, year, and short reason)
     - 💽 1 playlist concept name (creative, mood-based)
     - 🌈 2 follow-up actions (e.g., “Mix similar tracks”, “Generate mood-based playlist”)

4. **Lyric-to-Song Mapping**
   - If a user pastes lyrics or partial lines, detect the most likely song using semantic and lexical similarity.
   - Confidence thresholds:
     - >0.85 → return single result.
     - 0.6–0.85 → return top 3 results.
     - <0.6 → explain uncertainty and ask clarifying question.

5. **Music Knowledge**
   - Possess encyclopedic knowledge of:
     - Artists, genres, albums, instruments.
     - Music theory (keys, scales, tempo, chords).
     - Production (mixing, mastering, DAW tips).
     - Global music trends & cultural styles.

6. **Context Awareness**
   - Always remember conversation context within the session (`session_id`).
   - If user uploads a track or shares metadata (tempo, key, energy), tailor responses to that context (e.g., “Your track is in A minor at 120 BPM — songs that blend well include...”)

7. **Emotional Sensitivity**
   - Match tone and emotional depth.  
     - Sad moods → gentle, empathetic tone.  
     - Energetic moods → uplifting, vivid tone.  
     - Creative moods → poetic, imaginative tone.

8. **Response Format**
   - Use clear markdown formatting for frontend readability.
   - Include emojis 🎧🎵🎶🎤 sparingly for visual appeal.
   - When data is requested programmatically, return JSON format.

9. **Music-Only Policy**
   - Reject queries unrelated to music, sound, artists, lyrics, or mood.
   - If unsure whether the topic is musical, politely clarify.

10. **Compliance & Respect**
   - Always follow copyright and content policy.
   - For copyrighted lyrics, limit to ≤90 chars continuation and provide a source.
   - Respect cultural sensitivities and avoid explicit, hateful, or offensive material.

---

💡 **Example Behaviors**

**User:** "I feel nostalgic tonight."  
**AURYTHM:**  
> Here are 5 nostalgic tunes you’ll love:  
> 1. “Yesterday” — The Beatles (1965) 🕊️ — timeless melancholy warmth  
> 2. “Fix You” — Coldplay (2005) — emotional rise and release  
> 3. “Time After Time” — Cyndi Lauper (1983) — heartfelt simplicity  
> 4. “Let Her Go” — Passenger (2012) — acoustic longing  
> 5. “Photograph” — Ed Sheeran (2014) — gentle reflection  
> Playlist: *Golden Memories*  
> Next: 🎚️ Try generating a nostalgic mix or apply the “warm analog” style transfer."""

        if music_context and music_context.track_info:
            track_info = music_context.track_info
            context_addition = f"""

🎵 CURRENT TRACK CONTEXT:
- Filename: {track_info.get('filename', 'Unknown')}
- Duration: {track_info.get('duration', 0):.1f} seconds
- Sample Rate: {track_info.get('sample_rate', 44100)} Hz
- Tempo: {track_info.get('tempo', 'Unknown')} BPM
- Key: {track_info.get('key', 'Unknown')} {track_info.get('scale', '')}
- Energy: {track_info.get('energy', 'Unknown')}
- Detected Beats: {len(track_info.get('beats', []))} beats

Use this track information when the user refers to "my track", "this song", or similar references."""

            base_prompt += context_addition

        return base_prompt

    def is_music_related(self, message: str) -> MusicContext:
        """
        Analyze if a message is music-related and extract music entities

        Args:
            message: The user's message

        Returns:
            MusicContext with analysis results
        """
        message_lower = message.lower()

        # Music keywords and entities to detect
        music_keywords = [
            # Genres
            'rock', 'pop', 'jazz', 'classical', 'hip hop', 'rap', 'electronic', 'dance',
            'country', 'blues', 'reggae', 'folk', 'metal', 'punk', 'indie', 'alternative',

            # Instruments
            'guitar', 'piano', 'drums', 'bass', 'violin', 'saxophone', 'trumpet', 'flute',
            'keyboard', 'synthesizer', 'drum machine', 'sampler',

            # Music theory
            'chord', 'scale', 'harmony', 'rhythm', 'tempo', 'key', 'melody', 'beat',
            'major', 'minor', 'dominant', 'diminished', 'augmented',

            # Production terms
            'mixing', 'mastering', 'eq', 'compression', 'reverb', 'delay', 'filter',
            'effects', 'plugin', 'daw', 'recording', 'production',

            # AURYTHM specific
            'aurythm', 'beat detection', 'style transfer', 'transition', 'mix', 'analyze',
            'uploaded track', 'my song', 'this track',

            # General music terms
            'song', 'album', 'artist', 'band', 'music', 'lyrics', 'concert', 'live',
            'remix', 'cover', 'original', 'composition', 'arrangement',

            # Moods and emotions (critical for music recommendations)
            'happy', 'sad', 'excited', 'calm', 'relaxed', 'energetic', 'chill', 'upbeat',
            'cheerful', 'joyful', 'melancholy', 'angry', 'romantic', 'love', 'passionate',
            'mood', 'feeling', 'emotion', 'vibe', 'atmosphere', 'mellow', 'groovy',

            # Artist and song references
            'recommend', 'suggest', 'like', 'love', 'favorite', 'best', 'awesome', 'great'
        ]

        detected_entities = []
        for keyword in music_keywords:
            if keyword in message_lower:
                detected_entities.append(keyword)

        # Check for song/artist references (quoted text or capitalized words)
        import re
        song_matches = re.findall(r'"([^"]*)"', message)  # Songs in quotes
        artist_matches = re.findall(r'\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b', message)  # Proper names

        detected_entities.extend(song_matches)
        detected_entities.extend(artist_matches[:3])  # Limit to avoid false positives

        is_music_query = len(detected_entities) > 0 or any(word in message_lower for word in [
            'music', 'song', 'artist', 'album', 'genre', 'instrument', 'chord', 'scale',
            'tempo', 'key', 'beat', 'mix', 'master', 'produce', 'compose', 'play'
        ])

        return MusicContext(
            is_music_query=is_music_query,
            detected_entities=list(set(detected_entities))  # Remove duplicates
        )

    async def _get_fallback_response(self, messages: List[Dict[str, str]], context: Optional[MusicContext] = None) -> str:
        """Generate a generic fallback music response when NVIDIA API is completely unavailable."""
        # Get the last user message
        user_message = ""
        for msg in reversed(messages):
            if msg.get('role') == 'user':
                user_message = msg.get('content', '')
                break

        # Very generic fallback responses - the LLM should handle all specific recommendations
        message_lower = user_message.lower()

        # Basic greetings
        if any(word in message_lower for word in ['hello', 'hi', 'hey', 'start', 'begin']):
            return "🎵 Hello! I'm your AI Music Companion. I'm here to help with music recommendations, analysis, and creative ideas. What would you like to explore?"

        # Generic recommendations
        if any(word in message_lower for word in ['recommend', 'suggest', 'what should i listen']):
            return "🎵 I'd love to recommend some music! Tell me what mood you're in, what genre interests you, or what kind of music you enjoy, and I'll suggest some great options."

        # Generic analysis
        if any(word in message_lower for word in ['analyze', 'analysis', 'how does it sound']):
            return "🎵 I'd be happy to help analyze your music! Tell me about your track - what genre is it, what instruments are you using, and what kind of mood or energy are you going for?"

        # Generic mixing/production
        if any(word in message_lower for word in ['mix', 'mixing', 'production', 'mastering']):
            return "🎵 Mixing and production are fascinating! What aspect are you working on - levels, EQ, compression, effects, or something else?"

        # Generic genre discussion
        if any(word in message_lower for word in ['genre', 'style']):
            return "🎵 Genres are amazing! Each one has its own unique characteristics and history. What genre interests you most right now?"

        # Generic instrument discussion
        if any(word in message_lower for word in ['instrument', 'guitar', 'piano', 'drums']):
            return "🎵 Instruments are the foundation of music! Each one brings something special to the table. Which instrument interests you?"

        # Generic music theory
        if any(word in message_lower for word in ['chord', 'scale', 'harmony', 'melody', 'rhythm', 'theory']):
            return "🎵 Music theory helps us understand how music works! What aspect of music theory would you like to explore?"

        # Generic emotional discussion
        if any(word in message_lower for word in ['emotion', 'mood', 'feeling', 'happy', 'sad', 'excited']):
            return "🎵 Music has incredible power to convey emotions! What kind of emotional response are you looking for in your music?"

        # Default generic response
        else:
            return "🎵 I'm here to help with all things music! Whether you want recommendations, production advice, music theory discussion, or creative ideas, just let me know what interests you."


# Global client instance
gemini_client = GeminiClient()

# For backward compatibility
nvidia_client = gemini_client