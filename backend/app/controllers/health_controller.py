"""
Health check and system status controller
"""

from fastapi import APIRouter
from datetime import datetime

router = APIRouter()


@router.get("/api/status")
async def root():
    """Root health check endpoint"""
    return {
        "message": "AURYTHM API is running",
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/health")
async def health_check():
    """Detailed health check with service status"""
    return {
        "status": "healthy",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat(),
        "services": {
            "beat_detector": "active",
            "key_analyzer": "active",
            "style_analyzer": "active",
            "transition_engine": "active",
            "style_transfer": "active"
        }
    }


@router.get("/api/supported-formats")
async def get_supported_formats():
    """Get list of supported audio formats"""
    return {
        "formats": [".wav", ".mp3", ".flac", ".ogg"],
        "max_file_size": "50MB",
        "max_batch_files": 5
    }


@router.get("/api/styles")
async def get_available_styles():
    """Get list of available style transfer options"""
    return {
        "styles": [
            "electronic",
            "rock",
            "jazz",
            "classical",
            "hip-hop",
            "ambient",
            "folk",
            "pop"
        ]
    }
