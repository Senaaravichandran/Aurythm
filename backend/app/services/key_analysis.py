"""
Key analysis service
"""

import numpy as np
import librosa
from typing import Tuple


class KeyAnalysisService:
    """Service for musical key and scale detection"""
    
    # Chromatic note names
    NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
    
    # Major and minor key profiles (Krumhansl-Schmuckler)
    MAJOR_PROFILE = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
    MINOR_PROFILE = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
    
    async def analyze_key(
        self,
        audio: np.ndarray,
        sr: int
    ) -> Tuple[str, str]:
        """
        Analyze musical key and scale
        
        Args:
            audio: Audio signal as numpy array
            sr: Sample rate
            
        Returns:
            Tuple of (key, scale)
        """
        try:
            # Compute chromagram
            chromagram = librosa.feature.chroma_cqt(y=audio, sr=sr)
            
            # Average chromagram over time
            chroma_mean = np.mean(chromagram, axis=1)
            
            # Normalize
            chroma_mean = chroma_mean / (np.sum(chroma_mean) + 1e-10)  # Avoid division by zero
            
            # Compare with key profiles
            major_correlations = []
            minor_correlations = []
            
            for shift in range(12):
                # Rotate profiles for each key
                major_shifted = np.roll(self.MAJOR_PROFILE, shift)
                minor_shifted = np.roll(self.MINOR_PROFILE, shift)
                
                # Calculate correlation
                major_corr = np.corrcoef(chroma_mean, major_shifted)[0, 1]
                minor_corr = np.corrcoef(chroma_mean, minor_shifted)[0, 1]
                
                # Handle NaN
                if np.isnan(major_corr):
                    major_corr = 0.0
                if np.isnan(minor_corr):
                    minor_corr = 0.0
                
                major_correlations.append(major_corr)
                minor_correlations.append(minor_corr)
            
            # Find best match
            best_major_idx = np.argmax(major_correlations)
            best_minor_idx = np.argmax(minor_correlations)
            best_major_corr = major_correlations[best_major_idx]
            best_minor_corr = minor_correlations[best_minor_idx]
            
            if best_major_corr > best_minor_corr:
                key = self.NOTES[best_major_idx]
                scale = 'Major'
            else:
                key = self.NOTES[best_minor_idx]
                scale = 'Minor'
            
            return key, scale
            
        except Exception as e:
            print(f"Error in key analysis: {e}")
            import traceback
            traceback.print_exc()
            # Return default key
            return 'C', 'Major'
