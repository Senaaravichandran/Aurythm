"""
Audio analysis service - provides track analysis functionality
"""

import numpy as np
from typing import Dict, Any

from app.services.beat_detection import BeatDetectionService
from app.services.key_analysis import KeyAnalysisService


class AudioAnalysisService:
    """Service for comprehensive audio analysis"""
    
    def __init__(self):
        self.beat_detector = BeatDetectionService()
        self.key_analyzer = KeyAnalysisService()
    
    async def analyze_track(
        self,
        audio: np.ndarray,
        sr: int
    ) -> Dict[str, Any]:
        """
        Analyze audio track for beats, key, tempo, and features
        
        Args:
            audio: Audio signal as numpy array
            sr: Sample rate
            
        Returns:
            Dictionary with analysis results
        """
        # Detect beats
        beats, tempo = await self.beat_detector.detect_beats(audio, sr)
        
        # Analyze key
        key, scale = await self.key_analyzer.analyze_key(audio, sr)
        
        # Extract features
        features = await self._extract_features(audio, sr)
        
        return {
            'beats': beats.tolist() if isinstance(beats, np.ndarray) else beats,
            'tempo': float(tempo),
            'key': key,
            'scale': scale,
            'energy': float(features['energy']),
            'spectral_centroid': float(features['spectral_centroid']),
            'loudness': float(features['loudness'])
        }
    
    async def _extract_features(
        self,
        audio: np.ndarray,
        sr: int
    ) -> Dict[str, float]:
        """Extract audio features"""
        import librosa
        
        # RMS energy
        rms = librosa.feature.rms(y=audio)[0]
        energy = np.mean(rms)
        
        # Spectral centroid
        centroid = librosa.feature.spectral_centroid(y=audio, sr=sr)[0]
        spectral_centroid = np.mean(centroid)
        
        # Loudness (approximation)
        loudness = 20 * np.log10(energy + 1e-10)
        
        return {
            'energy': energy,
            'spectral_centroid': spectral_centroid,
            'loudness': loudness
        }
