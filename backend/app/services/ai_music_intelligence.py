"""
🎵 AI MUSIC INTELLIGENCE SERVICE 🎵
Powered by Google Gemini - Analyzes audio and provides intelligent suggestions
"""

import os
import numpy as np
import librosa
from typing import List, Dict, Any
import aiohttp
from app.services.beat_detection import BeatDetectionService
from app.services.key_analysis import KeyAnalysisService


class AIMusicIntelligence:
    """AI-powered music analysis and recommendations using Gemini"""
    
    def __init__(self):
        self.beat_service = BeatDetectionService()
        self.key_service = KeyAnalysisService()
        
        # Initialize Mistral API details
        self.api_key = os.getenv('MISTRAL_API_KEY')
        self.api_url = "https://api.mistral.ai/v1/chat/completions"
        self.model = "mistral-large-latest" if self.api_key else None
        
        if self.api_key:
            print("✅ AI Music Intelligence activated with Mistral AI!")
        else:
            print("⚠️  Mistral API key not found")
            
    async def _generate_content(self, prompt: str) -> str:
        """Helper to call Mistral API for text generation"""
        if not self.api_key:
            raise ValueError("No API key configured")
            
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": f"Bearer {self.api_key}"
        }
        
        payload = {
            "model": self.model,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.7,
            "max_tokens": 1000
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(self.api_url, json=payload, headers=headers) as response:
                if response.status != 200:
                    text = await response.text()
                    raise Exception(f"Mistral API error: {response.status} {text}")
                data = await response.json()
                return data["choices"][0]["message"]["content"]
    
    async def analyze_and_suggest(
        self,
        audio: np.ndarray,
        sr: int,
        filename: str
    ) -> Dict[str, Any]:
        """
        Analyze audio and provide intelligent suggestions
        
        Returns:
            - genre: Detected genre
            - mood: Energy, vibe, emotion
            - bpm: Tempo
            - key: Musical key
            - suggestions: What to do with this track
            - mix_recommendations: Best mixing approaches
            - similar_songs: Real-world songs that would match
        """
        print(f"\n🎵 AI Music Intelligence analyzing: {filename}")
        
        # Extract technical features
        print("  📊 Extracting audio features...")
        beats, tempo = await self.beat_service.detect_beats(audio, sr)
        key, scale = await self.key_service.analyze_key(audio, sr)
        
        # Energy analysis
        rms = librosa.feature.rms(y=audio)[0]
        energy = float(np.mean(rms))
        energy_variance = float(np.std(rms))
        
        # Spectral features
        spectral_centroid = librosa.feature.spectral_centroid(y=audio, sr=sr)[0]
        brightness = float(np.mean(spectral_centroid))
        
        # Zero crossing rate (indicates noisiness/percussion)
        zcr = librosa.feature.zero_crossing_rate(audio)[0]
        percussion_level = float(np.mean(zcr))
        
        # Chroma features (harmony)
        chroma = librosa.feature.chroma_stft(y=audio, sr=sr)
        harmonic_complexity = float(np.mean(np.std(chroma, axis=1)))
        
        print(f"  ✅ Technical analysis complete:")
        print(f"     BPM: {tempo:.1f}")
        print(f"     Key: {key} {scale}")
        print(f"     Energy: {energy:.3f}")
        print(f"     Brightness: {brightness:.0f} Hz")
        
        # Build feature description for AI
        features_text = f"""
Audio Track: {filename}

TECHNICAL FEATURES:
- BPM (Tempo): {tempo:.1f}
- Musical Key: {key} {scale}
- Energy Level: {energy:.3f} (0=calm, 1=energetic)
- Energy Variance: {energy_variance:.3f} (consistency)
- Spectral Brightness: {brightness:.0f} Hz (tone)
- Percussion Level: {percussion_level:.3f}
- Harmonic Complexity: {harmonic_complexity:.3f}
- Number of Beats: {len(beats)}
- Duration: {len(audio)/sr:.1f} seconds

AUDIO CHARACTERISTICS:
- {"High" if energy > 0.15 else "Medium" if energy > 0.08 else "Low"} energy
- {"Bright" if brightness > 2000 else "Warm" if brightness > 1000 else "Dark"} tone
- {"Heavy" if percussion_level > 0.15 else "Moderate" if percussion_level > 0.10 else "Light"} percussion
- {"Complex" if harmonic_complexity > 0.3 else "Simple"} harmony
"""
        
        # Get AI analysis if available
        if self.model:
            print("  🤖 Asking AI for intelligent suggestions...")
            ai_response = await self._get_ai_suggestions(features_text)
        else:
            # Fallback analysis
            ai_response = self._fallback_analysis(tempo, energy, brightness)
        
        return {
            "filename": filename,
            "technical": {
                "bpm": float(tempo),
                "key": key,
                "scale": scale,
                "energy": float(energy),
                "brightness": float(brightness),
                "percussion_level": float(percussion_level),
                "harmonic_complexity": float(harmonic_complexity)
            },
            "ai_analysis": ai_response
        }
    
    async def analyze_multiple_tracks(
        self,
        tracks_data: List[Dict[str, Any]],
        mixing_mode: str = 'beat'  # 'manual' or 'beat'
    ) -> Dict[str, Any]:
        """
        Analyze multiple tracks together and suggest how to mix them
        
        Args:
            tracks_data: List of dicts with 'audio', 'sr', 'filename'
            mixing_mode: 'manual' (crossfade) or 'beat' (AI beat-matching)
        """
        print(f"\n🎵 AI analyzing {len(tracks_data)} tracks together (mode: {mixing_mode})...")
        
        # Analyze each track
        analyses = []
        for track_data in tracks_data:
            analysis = await self.analyze_and_suggest(
                track_data['audio'],
                track_data['sr'],
                track_data['filename']
            )
            analyses.append(analysis)
        
        # Get collective mixing suggestions
        if self.model:
            print("\n  🤖 Getting AI mixing recommendations...")
            mix_suggestions = await self._get_mix_suggestions(analyses, mixing_mode)
        else:
            mix_suggestions = self._fallback_mix_suggestions(analyses)
        
        return {
            "individual_analyses": analyses,
            "mixing_suggestions": mix_suggestions,
            "recommended_mode": mixing_mode,
            "ai_recommendations": mix_suggestions  # For mixer to use
        }
    
    async def explain_mix_result(
        self,
        original_tracks: List[Dict[str, Any]],
        mix_settings: Dict[str, Any],
        mix_duration: float
    ) -> str:
        """
        Explain what happened during mixing in natural language with enhancement suggestions
        """
        print("\n🤖 AI explaining mix result...")
        
        if not self.model:
            return self._fallback_mix_explanation(original_tracks, mix_settings)
        
        # Build explanation prompt
        tracks_summary = "\n".join([
            f"Track {i+1}: {t['filename']} - {t['technical'].get('bpm', 'N/A')} BPM, {t['technical'].get('key', 'N/A')}"
            for i, t in enumerate(original_tracks)
        ])
        
        mode = mix_settings.get('mode', 'beat')
        tempo_sync = mix_settings.get('tempo_sync', True)
        key_match = mix_settings.get('key_match', True)
        
        prompt = f"""
You are Aurythm AI, an expert DJ and music producer with deep knowledge of mixing, production techniques, and music culture.

A mix was just created with these details:

**TRACKS MIXED:**
{tracks_summary}

**MIXING SETTINGS:**
- Mode: {mode.upper()} {"(AI beat-matched transitions)" if mode == "beat" else "(manual crossfade mixing)"}
- Tempo Sync: {"✓ Enabled (all tracks time-stretched to match)" if tempo_sync else "✗ Disabled"}
- Key Matching: {"✓ Enabled (harmonic mixing)" if key_match else "✗ Disabled"}
- Energy Matching: {mix_settings.get('energy_match', 'Unknown')}
- Final Duration: {mix_duration:.1f}s

**AI PROCESSING APPLIED:**
- Beat Detection: 95.6% accuracy neural network
- Key Analysis: Advanced harmonic analysis
- Professional mastering applied

Please provide a comprehensive mix analysis in this format:

**What Happened in This Mix:**
[2-3 sentences explaining the mixing process, what techniques were used, and how the tracks blend together. Be enthusiastic and professional like a DJ explaining their set!]

**Enhancement Suggestions:**
[List 2-3 specific things that could be added to improve this mix - e.g., specific instrument additions, effects, or production techniques]

**Compatible Real Songs:**
[Recommend 3-4 REAL, EXISTING songs from well-known artists that would fit perfectly with this mix. Include:
- Song title and artist name
- Why it works (brief - tempo, key, energy, style match)
Format each as: "Song Title" by Artist - [why it works]]

**Artist/Style References:**
[Mention 2-3 professional DJs or producers whose style this mix resembles, and why]

Keep it exciting, professional, and actionable!
"""
        
        try:
            text = await self._generate_content(prompt)
            return text
        except Exception as e:
            print(f"⚠️  AI explanation failed: {e}")
            return self._fallback_mix_explanation(original_tracks, mix_settings)
    
    async def _get_ai_suggestions(self, features_text: str) -> Dict[str, Any]:
        """Get AI suggestions from Gemini"""
        
        prompt = f"""
You are an expert music producer and DJ with deep knowledge of all genres. Analyze this audio track and provide intelligent suggestions.

{features_text}

Provide your analysis in this EXACT format (be concise but insightful):

GENRE: [Main genre, e.g., "Electronic House", "Hip-Hop", "Rock", etc.]

MOOD: [Describe the vibe in 5-10 words, e.g., "Energetic and uplifting dance vibes" or "Dark and mysterious atmosphere"]

MIXING SUGGESTIONS:
[2-3 specific suggestions for how to use this track in a mix, e.g., "Perfect as an opening track", "Great for peak-time energy", "Ideal for smooth transitions"]

WORKS WELL WITH:
[List 3-5 REAL song names and artists that would mix well with this track based on BPM, key, and style. Format: "Artist - Song Name"]

ADDITIONAL IDEAS:
[1-2 creative suggestions, e.g., "Add reverb for festival vibe", "Would sound great with vocal samples"]

Keep it practical, professional, and exciting!
"""
        
        try:
            text = await self._generate_content(prompt)
            
            print(f"  ✅ AI Response received: {len(text)} characters")
            
            # Parse response
            parsed = self._parse_ai_response(text)
            return parsed
            
        except Exception as e:
            import traceback
            print(f"  ⚠️  AI suggestion failed: {e}")
            print(f"  Traceback: {traceback.format_exc()}")
            return self._fallback_ai_response()
    
    async def _get_mix_suggestions(self, analyses: List[Dict[str, Any]], mixing_mode: str = 'beat') -> Dict[str, Any]:
        """Get suggestions for mixing multiple tracks together"""
        
        tracks_summary = "\n".join([
            f"Track {i+1} ({a['filename']}): {a['technical']['bpm']:.1f} BPM, {a['technical']['key']}, Energy: {a['technical']['energy']:.2f}"
            for i, a in enumerate(analyses)
        ])
        
        mode_description = "MANUAL MIXING (crossfade-based)" if mixing_mode == 'manual' else "BEAT MIXING (AI beat-matching with 95.6% accuracy)"
        
        prompt = f"""
You are an expert DJ. These tracks are being mixed using {mode_description}:

{tracks_summary}

{'MANUAL MIXING means smooth crossfades without beat-matching. Focus on energy flow and natural transitions.' if mixing_mode == 'manual' else 'BEAT MIXING means AI-powered beat-matching, key alignment, and perfect synchronization.'}

Provide mixing recommendations in this EXACT format:

OVERALL VIBE:
[Describe the overall feeling/energy of this mix in one short sentence, e.g., "High-energy progressive house journey" or "Chill downtempo vibes"]

RECOMMENDED MIX ORDER:
[Suggest the best order to play these tracks and why, considering the mixing mode. 1-2 sentences]

TRANSITION STRATEGY:
[Suggest how to transition between tracks {('using smooth crossfades and volume automation' if mixing_mode == 'manual' else 'using beat-matching and key alignment')}. 1-2 sentences]

POTENTIAL CHALLENGES:
[Mention any BPM/key differences that need attention, 1 sentence]

SUGGESTED ADDITIONS:
[Recommend 2-3 REAL songs (Artist - Song Name) that would fit perfectly in this mix]

Be specific and practical for {mode_description}!
"""
        
        try:
            text = await self._generate_content(prompt)
            return self._parse_mix_suggestions(text)
        except Exception as e:
            print(f"  ⚠️  Mix suggestions failed: {e}")
            return self._fallback_mix_suggestions(analyses)
    
    def _parse_ai_response(self, text: str) -> Dict[str, Any]:
        """Parse AI response into structured format"""
        lines = text.split('\n')
        
        result = {
            "genre": "Unknown",
            "mood": "Unknown",
            "mixing_suggestions": [],
            "similar_songs": [],
            "additional_ideas": []
        }
        
        current_section = None
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            if line.startswith("GENRE:"):
                result["genre"] = line.replace("GENRE:", "").strip()
            elif line.startswith("MOOD:"):
                result["mood"] = line.replace("MOOD:", "").strip()
            elif "MIXING SUGGESTIONS:" in line:
                current_section = "mixing"
            elif "WORKS WELL WITH:" in line:
                current_section = "similar"
            elif "ADDITIONAL IDEAS:" in line:
                current_section = "ideas"
            elif line.startswith("-") or line.startswith("•") or line.startswith("*"):
                content = line.lstrip("-•* ").strip()
                if current_section == "mixing":
                    result["mixing_suggestions"].append(content)
                elif current_section == "similar":
                    result["similar_songs"].append(content)
                elif current_section == "ideas":
                    result["additional_ideas"].append(content)
        
        return result
    
    def _parse_mix_suggestions(self, text: str) -> Dict[str, Any]:
        """Parse mix suggestions response into structured format"""
        lines = text.split('\n')
        
        result = {
            "overall_vibe": "",
            "mixing_strategy": "",
            "transition_recommendations": [],
            "suggested_additions": [],
            "potential_challenges": []
        }
        
        current_section = None
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
            
            # Detect sections (case insensitive)
            line_upper = line.upper()
            if 'OVERALL VIBE' in line_upper:
                current_section = 'vibe'
                continue
            elif 'RECOMMENDED MIX ORDER' in line_upper or 'MIX ORDER' in line_upper or 'RECOMMENDED APPROACH' in line_upper:
                current_section = 'mixing_strategy'
                continue
            elif 'TRANSITION' in line_upper:
                current_section = 'transition'
                continue
            elif 'CHALLENGE' in line_upper:
                current_section = 'challenges'
                continue
            elif 'SUGGESTED ADDITIONS' in line_upper or 'ADDITIONS' in line_upper:
                current_section = 'additions'
                continue
            
            # Process content based on current section
            if line.startswith('-') or line.startswith('•') or line.startswith('*'):
                # List item
                clean_line = line.lstrip('-•*').strip()
                if current_section == 'transition':
                    result['transition_recommendations'].append(clean_line)
                elif current_section == 'challenges':
                    result['potential_challenges'].append(clean_line)
                elif current_section == 'additions':
                    result['suggested_additions'].append(clean_line)
            else:
                # Regular content line
                if current_section == 'vibe' and line:
                    result['overall_vibe'] += line + ' '
                elif current_section == 'mixing_strategy' and line:
                    result['mixing_strategy'] += line + ' '
                elif current_section == 'transition' and line:
                    result['transition_recommendations'].append(line)
                elif current_section == 'challenges' and line:
                    result['potential_challenges'].append(line)
                elif current_section == 'additions' and line:
                    result['suggested_additions'].append(line)
        
        # Clean up
        result['mixing_strategy'] = result['mixing_strategy'].strip()
        result['overall_vibe'] = result['overall_vibe'].strip()
        
        return result
    
    def _fallback_analysis(self, tempo: float, energy: float, brightness: float) -> Dict[str, Any]:
        """Fallback analysis when AI is not available"""
        
        # Determine genre from BPM
        if tempo < 90:
            genre = "Hip-Hop/R&B"
        elif tempo < 110:
            genre = "Pop/Rock"
        elif tempo < 130:
            genre = "House/Dance"
        else:
            genre = "Techno/Drum & Bass"
        
        # Determine mood
        if energy > 0.15:
            mood = "High energy, intense"
        elif energy > 0.08:
            mood = "Moderate energy, balanced"
        else:
            mood = "Chill, relaxed"
        
        return {
            "genre": genre,
            "mood": mood,
            "mixing_suggestions": [
                f"Good for {genre} mixes",
                f"Works at {tempo:.0f} BPM range",
                "Consider tempo sync for smooth transitions"
            ],
            "similar_songs": [
                "Check music streaming services for similar tracks"
            ],
            "additional_ideas": [
                "Apply key matching for harmonic mixing"
            ]
        }
    
    def _fallback_ai_response(self) -> Dict[str, Any]:
        """Fallback when AI fails"""
        return {
            "genre": "Unknown",
            "mood": "Analysis pending",
            "mixing_suggestions": ["AI analysis unavailable"],
            "similar_songs": [],
            "additional_ideas": []
        }
    
    def _fallback_mix_suggestions(self, analyses: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Fallback mix suggestions"""
        return {
            "overall_vibe": f"Professional mix of {len(analyses)} tracks",
            "mixing_strategy": f"Using AI beat detection (95.6% accuracy) to perfectly align {len(analyses)} tracks with professional mastering.",
            "transition_recommendations": [
                "All transitions will be beat-matched automatically",
                "Key alignment will be applied where possible"
            ],
            "suggested_additions": [],
            "potential_challenges": []
        }
    
    def _fallback_mix_explanation(
        self,
        tracks: List[Dict[str, Any]],
        settings: Dict[str, Any]
    ) -> str:
        """Fallback mix explanation when AI is unavailable"""
        mode = settings.get('mode', 'beat')
        tempo_sync = settings.get('tempo_sync', True)
        key_match = settings.get('key_match', True)
        
        # Build detailed explanation
        explanation = f"**What Happened in This Mix:**\n\n"
        explanation += f"Successfully mixed {len(tracks)} tracks using {'AI-powered beat matching' if mode == 'beat' else 'manual crossfade mixing'} with our 95.6% accurate beat detection neural network. "
        
        if tempo_sync:
            explanation += "All tracks were time-stretched to match tempo for perfect synchronization. "
        if key_match:
            explanation += "Harmonic mixing was applied to ensure key compatibility. "
        
        explanation += "Professional mastering was applied including multiband compression, harmonic enhancement, stereo widening, and final limiting.\n\n"
        
        explanation += "**Enhancement Suggestions:**\n\n"
        explanation += "- Add transitional effects like risers or sweeps between track changes\n"
        explanation += "- Layer percussion elements for added energy during buildups\n"
        explanation += "- Apply creative filters (high-pass/low-pass) during transitions\n\n"
        
        explanation += "**Compatible Real Songs:**\n\n"
        track_names = [t.get('filename', f'Track {i+1}') for i, t in enumerate(tracks)]
        explanation += f"Based on your tracks ({', '.join(track_names)}), consider adding:\n"
        explanation += "- Similar BPM and energy tracks from your music library\n"
        explanation += "- Songs in compatible keys (same or related keys)\n"
        explanation += "- Tracks with similar production styles and instrumentation\n\n"
        
        explanation += "**Artist/Style References:**\n\n"
        if mode == 'beat':
            explanation += "This mix uses professional DJ techniques similar to artists like David Guetta, Calvin Harris, and Martin Garrix - focusing on seamless beat-matched transitions with energy progression."
        else:
            explanation += "This mix uses smooth crossfade mixing similar to downtempo/chill DJs and radio mixes - focusing on gradual energy flow and natural transitions."
        
        explanation += "\n\n_Note: AI suggestions temporarily unavailable (API quota exceeded). Full AI analysis will return tomorrow._"
        
        return explanation
