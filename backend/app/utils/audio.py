"""
Audio utility functions
"""

import numpy as np
import librosa
import soundfile as sf
from typing import Tuple


class AudioUtils:
    """Utility functions for audio processing"""
    
    @staticmethod
    def load_audio(
        file_path: str,
        sr: int = 22050
    ) -> Tuple[np.ndarray, int]:
        """
        Load audio file
        
        Args:
            file_path: Path to audio file
            sr: Target sample rate
            
        Returns:
            Tuple of (audio_data, sample_rate)
        """
        audio, sr = librosa.load(file_path, sr=sr)
        return audio, sr
    
    @staticmethod
    def save_audio(
        audio: np.ndarray,
        file_path: str,
        sr: int = 22050
    ) -> None:
        """
        Save audio to file
        
        Args:
            audio: Audio data
            file_path: Output file path
            sr: Sample rate
        """
        sf.write(file_path, audio, sr)
    
    @staticmethod
    def normalize_audio(audio: np.ndarray) -> np.ndarray:
        """Normalize audio to -1 to 1 range"""
        return librosa.util.normalize(audio)
    
    @staticmethod
    def trim_silence(
        audio: np.ndarray,
        threshold_db: float = -50
    ) -> np.ndarray:
        """Remove silence from audio"""
        trimmed, _ = librosa.effects.trim(audio, top_db=-threshold_db)
        return trimmed
    
    @staticmethod
    def resample_audio(
        audio: np.ndarray,
        orig_sr: int,
        target_sr: int
    ) -> np.ndarray:
        """Resample audio to target sample rate"""
        return librosa.resample(audio, orig_sr=orig_sr, target_sr=target_sr)
