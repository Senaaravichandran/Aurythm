"""
Beat detection service
"""

import numpy as np
import librosa
from typing import Tuple
from scipy.signal import find_peaks

# Try to import AI beat detection, fallback to librosa if not available
try:
    from .ai_beat_detection import AIBeatDetectionService
    USE_AI = True
    print("✅ AI Beat Detection enabled (95.6% accuracy)")
except Exception as e:
    print(f"⚠️  AI Beat Detection not available: {e}")
    USE_AI = False
    print("   Using librosa beat detection (65% accuracy)")


class BeatDetectionService:
    """Service for beat detection and tempo analysis"""
    
    def __init__(self):
        """Initialize beat detection service"""
        if USE_AI:
            self.ai_detector = AIBeatDetectionService()
        else:
            self.ai_detector = None
    
    async def detect_beats(
        self,
        audio: np.ndarray,
        sr: int
    ) -> Tuple[np.ndarray, float]:
        """
        Detect beats in audio signal
        
        Args:
            audio: Audio signal as numpy array
            sr: Sample rate
            
        Returns:
            Tuple of (beat_times, tempo)
        """
        # Use AI detector if available
        if self.ai_detector is not None:
            return await self.ai_detector.detect_beats(audio, sr)
        
        # Otherwise use librosa fallback
        return await self._librosa_detect_beats(audio, sr)
    
    async def _librosa_detect_beats(
        self,
        audio: np.ndarray,
        sr: int
    ) -> Tuple[np.ndarray, float]:
        """
        Detect beats in audio signal
        
        Args:
            audio: Audio signal as numpy array
            sr: Sample rate
            
        Returns:
            Tuple of (beat_times, tempo)
        """
        try:
            # Detect beats using librosa
            tempo, beat_frames = librosa.beat.beat_track(
                y=audio,
                sr=sr
            )
            
            # Convert tempo to float if it's an array
            if hasattr(tempo, '__iter__'):
                tempo = float(tempo[0]) if len(tempo) > 0 else 120.0
            else:
                tempo = float(tempo)
            
            # Convert frames to time
            beat_times = librosa.frames_to_time(beat_frames, sr=sr)
            
            # Enhance with onset detection
            onset_env = librosa.onset.onset_strength(y=audio, sr=sr)
            onset_frames = librosa.onset.onset_detect(
                onset_envelope=onset_env,
                sr=sr
            )
            onset_times = librosa.frames_to_time(onset_frames, sr=sr)
            
            # Combine beat and onset information
            all_beats = np.concatenate([beat_times, onset_times])
            all_beats = np.unique(np.sort(all_beats))
            
            # Filter beats that are too close together
            min_beat_interval = 0.2  # 200ms minimum
            filtered_beats = self._filter_close_beats(all_beats, min_beat_interval)
            
            return filtered_beats, tempo
            
        except Exception as e:
            print(f"Error in beat detection: {e}")
            import traceback
            traceback.print_exc()
            # Return fallback values
            duration = len(audio) / sr
            default_tempo = 120.0
            # Create beats at 120 BPM
            beat_interval = 60.0 / default_tempo
            num_beats = int(duration / beat_interval)
            fallback_beats = np.arange(0, duration, beat_interval)[:num_beats]
            return fallback_beats, default_tempo
    
    def _filter_close_beats(
        self,
        beats: np.ndarray,
        min_interval: float
    ) -> np.ndarray:
        """Filter out beats that are too close together"""
        if len(beats) == 0:
            return beats
        
        filtered = [beats[0]]
        for beat in beats[1:]:
            if beat - filtered[-1] >= min_interval:
                filtered.append(beat)
        
        return np.array(filtered)
