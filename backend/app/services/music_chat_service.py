"""
Music Chat Service for AURYTHM AI Music Chat Companion
"""

import asyncio
from typing import Dict, List, Optional, AsyncGenerator
from datetime import datetime
import json
import os

from app.utils.nvidia_client import nvidia_client, ChatMessage, MusicContext


class MusicChatService:
    """Service for handling music chat conversations with Gemini API"""

    def __init__(self):
        self.conversation_history: Dict[str, List[ChatMessage]] = {}
        self.max_history_length = 50  # Maximum messages per conversation

    async def chat(
        self,
        session_id: str,
        user_message: str,
        track_context: Optional[Dict] = None,
        stream: bool = True
    ) -> AsyncGenerator[str, None]:
        """
        Process a chat message and generate AI response

        Args:
            session_id: Unique session identifier
            user_message: User's message
            track_context: Optional track analysis data
            stream: Whether to stream the response

        Yields:
            Response text chunks
        """
        # Analyze if message is music-related
        music_context = nvidia_client.is_music_related(user_message)

        # Add track context if available
        if track_context:
            music_context.track_info = track_context

        # If not music-related, return standard response
        if not music_context.is_music_query:
            yield "🎵 I'm your AURYTHM Music AI, and I only talk music!"
            return

        # Get conversation history
        history = self._get_conversation_history(session_id)

        # Add user message to history
        user_msg = ChatMessage(
            role="user",
            content=user_message,
            timestamp=datetime.now().timestamp()
        )
        history.append(user_msg)

        # Convert history to API format
        messages = [
            {"role": msg.role, "content": msg.content}
            for msg in history[-10:]  # Last 10 messages for context
        ]

        # Generate AI response
        ai_response = ""
        async for chunk in nvidia_client.chat_completion(
            messages=messages,
            music_context=music_context,
            stream=stream
        ):
            ai_response += chunk
            yield chunk

        # Add AI response to history
        ai_msg = ChatMessage(
            role="assistant",
            content=ai_response,
            timestamp=datetime.now().timestamp()
        )
        history.append(ai_msg)

        # Trim history if too long
        self._trim_history(session_id)

    def _get_conversation_history(self, session_id: str) -> List[ChatMessage]:
        """Get conversation history for a session"""
        if session_id not in self.conversation_history:
            self.conversation_history[session_id] = []
        return self.conversation_history[session_id]

    def _trim_history(self, session_id: str):
        """Trim conversation history to prevent memory issues"""
        history = self.conversation_history[session_id]
        if len(history) > self.max_history_length:
            # Keep the most recent messages
            self.conversation_history[session_id] = history[-self.max_history_length:]

    def clear_conversation(self, session_id: str):
        """Clear conversation history for a session"""
        if session_id in self.conversation_history:
            self.conversation_history[session_id] = []

    def get_conversation_summary(self, session_id: str) -> Dict:
        """Get summary of conversation for a session"""
        history = self._get_conversation_history(session_id)
        return {
            "session_id": session_id,
            "message_count": len(history),
            "last_activity": history[-1].timestamp if history else None,
            "messages": [
                {
                    "role": msg.role,
                    "content": msg.content[:100] + "..." if len(msg.content) > 100 else msg.content,
                    "timestamp": msg.timestamp
                }
                for msg in history[-5:]  # Last 5 messages
            ]
        }

    async def analyze_track_for_context(self, track_data: Dict) -> Dict:
        """
        Extract relevant track information for chat context

        Args:
            track_data: Raw track analysis data

        Returns:
            Processed context dictionary
        """
        context = {}

        # Extract basic metadata
        context['filename'] = track_data.get('filename', 'Unknown Track')
        context['duration'] = track_data.get('duration', 0)
        context['sample_rate'] = track_data.get('sample_rate', 44100)

        # Extract analysis data
        analysis = track_data.get('analysis', {})

        context['tempo'] = analysis.get('tempo', 'Unknown')
        context['key'] = analysis.get('key', 'Unknown')
        context['scale'] = analysis.get('scale', '')
        context['energy'] = analysis.get('energy', 'Unknown')
        context['beats'] = analysis.get('beats', [])

        # Calculate additional insights
        if context['tempo'] != 'Unknown':
            # Determine tempo category
            tempo_val = float(context['tempo']) if isinstance(context['tempo'], str) else context['tempo']
            if tempo_val < 60:
                context['tempo_category'] = 'Very Slow'
            elif tempo_val < 90:
                context['tempo_category'] = 'Slow'
            elif tempo_val < 120:
                context['tempo_category'] = 'Medium'
            elif tempo_val < 160:
                context['tempo_category'] = 'Fast'
            else:
                context['tempo_category'] = 'Very Fast'

        # Determine mood/energy category
        if context['energy'] != 'Unknown':
            energy_val = float(context['energy']) if isinstance(context['energy'], str) else context['energy']
            if energy_val < 0.3:
                context['energy_category'] = 'Low Energy'
            elif energy_val < 0.7:
                context['energy_category'] = 'Medium Energy'
            else:
                context['energy_category'] = 'High Energy'

        return context


# Global service instance
music_chat_service = MusicChatService()