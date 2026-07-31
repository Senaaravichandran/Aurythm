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
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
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

# Serve static files for frontend (Koyeb deployment)
static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=os.path.join(static_dir, "static")), name="static")
    
    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        # Allow API routes to 404 naturally
        if full_path.startswith("api/"):
            return {"detail": "Not Found"}
            
        # Try to serve actual files from root if they exist
        potential_file = os.path.join(static_dir, full_path)
        if os.path.exists(potential_file) and os.path.isfile(potential_file):
            return FileResponse(potential_file)
            
        # Otherwise serve index.html for React Router
        return FileResponse(os.path.join(static_dir, "index.html"))

if __name__ == "__main__":
    # Run the server
    uvicorn.run(
        "main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.DEBUG,
        log_level="info"
    )
