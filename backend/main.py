"""
AURYTHM - AI-Powered Music Analysis & Mixing Platform
Main backend application entry point
"""

# Suppress TensorFlow warnings
import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'  # Suppress TensorFlow logging
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'  # Disable oneDNN warnings
import warnings
warnings.filterwarnings('ignore')

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from app.controllers.health_controller import router as health_router
from app.controllers.analysis_controller import router as analysis_router
from app.controllers.mixing_controller import router as mixing_router
from app.controllers.style_controller import router as style_router
from app.controllers.music_chat_controller import router as music_chat_router
from config.settings import settings

# Initialize FastAPI app
app = FastAPI(
    title="AURYTHM API",
    description="AI-Powered Music Analysis & Mixing Platform API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health_router, tags=["Health"])
app.include_router(analysis_router, prefix="/api", tags=["Analysis"])
app.include_router(mixing_router, prefix="/api", tags=["Mixing"])
app.include_router(style_router, prefix="/api", tags=["Style Transfer"])
app.include_router(music_chat_router, prefix="/api/music", tags=["Music Chat"])

if __name__ == "__main__":
    # Run the server
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="info"
    )
