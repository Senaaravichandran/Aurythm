"""
Music Chat Controller for AURYTHM AI Music Chat Companion
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, Dict, Any
import json

from app.services.music_chat_service import music_chat_service


router = APIRouter()


class ChatRequest(BaseModel):
    """Request model for chat messages"""
    message: str
    session_id: str = "default"
    track_context: Optional[Dict[str, Any]] = None


class ChatResponse(BaseModel):
    """Response model for chat responses"""
    response: str
    session_id: str


@router.post("/chat")
async def chat_with_music_ai(request: ChatRequest):
    """
    Chat with the AURYTHM Music AI Companion

    This endpoint streams responses from the Gemini-powered music AI.
    Only responds to music-related queries.
    """
    try:
        # Process track context if provided
        processed_context = None
        if request.track_context:
            processed_context = await music_chat_service.analyze_track_for_context(
                request.track_context
            )

        # Return streaming response
        return StreamingResponse(
            music_chat_service.chat(
                session_id=request.session_id,
                user_message=request.message,
                track_context=processed_context,
                stream=True
            ),
            media_type="text/plain",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            }
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Chat service error: {str(e)}"
        )


@router.post("/chat/sync")
async def chat_with_music_ai_sync(request: ChatRequest) -> ChatResponse:
    """
    Synchronous chat with the AURYTHM Music AI Companion

    Returns the complete response as a single JSON object.
    Only responds to music-related queries.
    """
    try:
        # Process track context if provided
        processed_context = None
        if request.track_context:
            processed_context = await music_chat_service.analyze_track_for_context(
                request.track_context
            )

        # Collect streaming response
        response_chunks = []
        async for chunk in music_chat_service.chat(
            session_id=request.session_id,
            user_message=request.message,
            track_context=processed_context,
            stream=False
        ):
            response_chunks.append(chunk)

        full_response = "".join(response_chunks)

        return ChatResponse(
            response=full_response,
            session_id=request.session_id
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Chat service error: {str(e)}"
        )


@router.delete("/chat/session/{session_id}")
async def clear_chat_session(session_id: str):
    """
    Clear conversation history for a chat session
    """
    try:
        music_chat_service.clear_conversation(session_id)
        return {"message": f"Conversation cleared for session {session_id}"}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error clearing session: {str(e)}"
        )


@router.get("/chat/session/{session_id}")
async def get_chat_session_info(session_id: str):
    """
    Get information about a chat session
    """
    try:
        summary = music_chat_service.get_conversation_summary(session_id)
        return summary
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error getting session info: {str(e)}"
        )


@router.get("/chat/health")
async def music_chat_health():
    """
    Health check for the music chat service
    """
    return {
        "status": "healthy",
        "service": "AURYTHM Music Chat AI",
        "provider": "Google Gemini 2.0",
        "features": [
            "Music-only conversations",
            "Track context integration",
            "Conversation memory",
            "Streaming responses"
        ]
    }