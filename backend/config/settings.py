"""
Configuration settings for AURYTHM backend
"""

from pydantic_settings import BaseSettings
from typing import List
import os

# Load environment variables from .env file
from dotenv import load_dotenv
load_dotenv()


class Settings(BaseSettings):
    """Application settings"""
    
    # Server settings
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = True
    
    # CORS settings
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ]
    
    # File upload settings
    MAX_FILE_SIZE: int = 52428800  # 50MB
    UPLOAD_DIRECTORY: str = "./uploads"
    SUPPORTED_FORMATS: List[str] = [".wav", ".mp3", ".flac", ".ogg"]
    
    # Google Gemini API settings
    GOOGLE_API_KEY: str = os.getenv("GOOGLE_API_KEY", "")
    
    # Processing settings
    SAMPLE_RATE: int = 22050
    MAX_BATCH_FILES: int = 5
    
    # Model settings
    MODEL_CACHE_DIR: str = "./models/weights"
    USE_GPU: bool = True
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"  # Ignore extra fields from .env


# Create global settings instance
settings = Settings()
