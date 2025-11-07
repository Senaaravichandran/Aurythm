"""
Style transfer service
"""

import numpy as np
import librosa
from typing import Dict, Any


class StyleTransferService:
    """Service for audio style transfer"""
    
    # Style characteristics (simplified)
    STYLE_PROFILES = {
        'electronic': {'brightness': 1.2, 'bass_boost': 1.3, 'compression': 0.8},
        'rock': {'brightness': 1.1, 'bass_boost': 1.2, 'compression': 0.7},
        'jazz': {'brightness': 0.9, 'bass_boost': 0.9, 'compression': 1.0},
        'classical': {'brightness': 1.0, 'bass_boost': 0.8, 'compression': 1.1},
        'hip-hop': {'brightness': 0.8, 'bass_boost': 1.5, 'compression': 0.6},
        'ambient': {'brightness': 0.7, 'bass_boost': 0.9, 'compression': 1.2},
        'folk': {'brightness': 1.0, 'bass_boost': 1.0, 'compression': 1.0},
        'pop': {'brightness': 1.1, 'bass_boost': 1.1, 'compression': 0.7}
    }
    
    async def transfer_style(
        self,
        audio: np.ndarray,
        sr: int,
        settings: Dict[str, Any]
    ) -> np.ndarray:
        """
        Apply style transfer to audio
        
        Args:
            audio: Input audio signal
            sr: Sample rate
            settings: Style transfer settings
            
        Returns:
            Styled audio
        """
        target_style = settings.get('target_style', 'electronic')
        intensity = settings.get('intensity', 0.5)
        
        if target_style not in self.STYLE_PROFILES:
            target_style = 'electronic'
        
        profile = self.STYLE_PROFILES[target_style]
        
        # Apply style transformations
        styled = audio.copy()
        
        # 1. Spectral shaping (brightness)
        styled = await self._adjust_brightness(
            styled, sr, profile['brightness'], intensity
        )
        
        # 2. Bass enhancement
        styled = await self._adjust_bass(
            styled, sr, profile['bass_boost'], intensity
        )
        
        # 3. Dynamic range compression
        styled = await self._apply_compression(
            styled, profile['compression'], intensity
        )
        
        # Normalize to prevent clipping
        styled = librosa.util.normalize(styled)
        
        return styled
    
    async def _adjust_brightness(
        self,
        audio: np.ndarray,
        sr: int,
        factor: float,
        intensity: float
    ) -> np.ndarray:
        """Adjust spectral brightness"""
        # Apply high-shelf filter
        factor_scaled = 1.0 + (factor - 1.0) * intensity
        
        # Use spectral processing
        stft = librosa.stft(audio)
        magnitude = np.abs(stft)
        phase = np.angle(stft)
        
        # Apply frequency-dependent scaling
        freqs = librosa.fft_frequencies(sr=sr)
        scaling = np.ones_like(freqs)
        
        # Boost/cut high frequencies
        high_freq_start = 2000  # Hz
        high_freq_mask = freqs > high_freq_start
        scaling[high_freq_mask] = factor_scaled
        
        # Apply scaling
        magnitude_scaled = magnitude * scaling[:, np.newaxis]
        
        # Reconstruct
        stft_styled = magnitude_scaled * np.exp(1j * phase)
        audio_styled = librosa.istft(stft_styled, length=len(audio))
        
        return audio_styled
    
    async def _adjust_bass(
        self,
        audio: np.ndarray,
        sr: int,
        factor: float,
        intensity: float
    ) -> np.ndarray:
        """Adjust bass frequencies"""
        factor_scaled = 1.0 + (factor - 1.0) * intensity
        
        # Use spectral processing
        stft = librosa.stft(audio)
        magnitude = np.abs(stft)
        phase = np.angle(stft)
        
        # Apply frequency-dependent scaling
        freqs = librosa.fft_frequencies(sr=sr)
        scaling = np.ones_like(freqs)
        
        # Boost/cut low frequencies
        low_freq_end = 200  # Hz
        low_freq_mask = freqs < low_freq_end
        scaling[low_freq_mask] = factor_scaled
        
        # Apply scaling
        magnitude_scaled = magnitude * scaling[:, np.newaxis]
        
        # Reconstruct
        stft_styled = magnitude_scaled * np.exp(1j * phase)
        audio_styled = librosa.istft(stft_styled, length=len(audio))
        
        return audio_styled
    
    async def _apply_compression(
        self,
        audio: np.ndarray,
        factor: float,
        intensity: float
    ) -> np.ndarray:
        """Apply dynamic range compression"""
        factor_scaled = 1.0 + (factor - 1.0) * intensity
        
        # Simple soft-knee compression
        threshold = 0.5
        ratio = factor_scaled
        
        # Apply compression
        compressed = audio.copy()
        mask = np.abs(compressed) > threshold
        
        # Compress signals above threshold
        compressed[mask] = np.sign(compressed[mask]) * (
            threshold + (np.abs(compressed[mask]) - threshold) / ratio
        )
        
        return compressed
