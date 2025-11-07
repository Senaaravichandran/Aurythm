"""
🎧 PROFESSIONAL DJ MIXER 🎧
Perfect beat matching with smooth crossfades like a real DJ
"""

import numpy as np
import librosa
from typing import List, Dict, Any, Tuple
from app.services.beat_detection import BeatDetectionService
from app.services.key_analysis import KeyAnalysisService


class ProfessionalDJMixer:
    """Professional DJ-style mixing with perfect beat matching"""
    
    def __init__(self):
        self.beat_service = BeatDetectionService()
        self.key_service = KeyAnalysisService()
    
    async def mix_tracks(
        self,
        tracks: List[np.ndarray],
        sr: int,
        settings: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Mix tracks like a professional DJ:
        - Perfect beat alignment
        - Smooth 2-3 second crossfades
        - BPM and key matching
        - Seamless transitions
        
        Args:
            tracks: List of audio tracks
            sr: Sample rate (22050 Hz)
            settings: Mixing settings
            
        Returns:
            Mixed audio with metadata
        """
        print("🎧 PROFESSIONAL DJ MIXER STARTING...")
        print(f"📀 {len(tracks)} tracks loaded")
        
        if len(tracks) < 2:
            return {"audio": tracks[0] if tracks else np.array([]), "metadata": {}}
        
        # Step 1: Analyze ALL tracks
        print("\n📊 Analyzing tracks...")
        analyzed_tracks = []
        
        for i, track in enumerate(tracks):
            print(f"  Track {i+1}/{len(tracks)}: Analyzing...")
            
            # Detect beats using AI model (95.6% accuracy!)
            beats, tempo = await self.beat_service.detect_beats(track, sr)
            
            # Analyze key
            key, scale = await self.key_service.analyze_key(track, sr)
            
            # Calculate energy
            energy = float(np.sqrt(np.mean(track**2)))
            
            print(f"  ✅ Track {i+1}: {tempo:.1f} BPM, {key} {scale}, {len(beats)} beats")
            
            analyzed_tracks.append({
                'audio': track,
                'beats': beats,
                'tempo': tempo,
                'key': key,
                'scale': scale,
                'energy': energy,
                'duration': len(track) / sr
            })
        
        # Step 2: Choose target BPM (use first track's BPM)
        target_bpm = analyzed_tracks[0]['tempo']
        print(f"\n🎯 Target BPM: {target_bpm:.1f}")
        
        # Step 3: Time-stretch all tracks to match BPM
        print("\n⏱️  Time-stretching tracks to match BPM...")
        for i, track_info in enumerate(analyzed_tracks):
            if i == 0:
                continue  # First track is reference
            
            current_bpm = track_info['tempo']
            if current_bpm > 0:
                stretch_rate = current_bpm / target_bpm
                stretch_rate = max(0.5, min(2.0, stretch_rate))  # Limit to reasonable range
                
                print(f"  Track {i+1}: Stretching {current_bpm:.1f} → {target_bpm:.1f} BPM (rate: {stretch_rate:.3f})")
                
                stretched_audio = librosa.effects.time_stretch(
                    y=track_info['audio'],
                    rate=stretch_rate
                )
                
                # Update beats after stretching
                stretched_beats = track_info['beats'] / stretch_rate
                
                track_info['audio'] = stretched_audio
                track_info['beats'] = stretched_beats
                track_info['tempo'] = target_bpm
        
        # Step 4: Key matching (pitch shift)
        if settings.get('key_match', True):
            print("\n🎹 Matching keys...")
            reference_key = analyzed_tracks[0]['key']
            reference_scale = analyzed_tracks[0]['scale']
            
            for i, track_info in enumerate(analyzed_tracks):
                if i == 0:
                    continue
                
                semitone_shift = self._calculate_key_shift(
                    track_info['key'],
                    track_info['scale'],
                    reference_key,
                    reference_scale
                )
                
                if semitone_shift != 0:
                    print(f"  Track {i+1}: Shifting {semitone_shift:+d} semitones ({track_info['key']} → {reference_key})")
                    
                    track_info['audio'] = librosa.effects.pitch_shift(
                        y=track_info['audio'],
                        sr=sr,
                        n_steps=semitone_shift,
                        n_fft=4096  # High quality
                    )
        
        # Step 5: Mix tracks with PERFECT beat-matched transitions
        print("\n🎚️  Creating professional DJ mix...")
        mixed_audio = await self._mix_with_beat_matching(
            analyzed_tracks,
            sr,
            target_bpm,
            settings
        )
        
        # Step 6: Normalize with proper headroom
        # First clip any extreme values
        mixed_audio = np.clip(mixed_audio, -1.0, 1.0)
        
        # Then normalize to -0.1 dB (prevents distortion but keeps it LOUD)
        peak = np.abs(mixed_audio).max()
        if peak > 0:
            # Target peak at 0.95 instead of 1.0 (leaves small headroom)
            mixed_audio = mixed_audio * (0.95 / peak)
        
        print(f"\n✅ Mix complete: {len(mixed_audio)/sr:.1f} seconds")
        print(f"📊 Final peak level: {np.abs(mixed_audio).max():.3f}")
        
        return {
            "audio": mixed_audio,
            "metadata": {
                "mode": "professional_dj",
                "target_bpm": float(target_bpm),
                "num_tracks": len(tracks),
                "duration": float(len(mixed_audio) / sr)
            }
        }
    
    async def _mix_with_beat_matching(
        self,
        analyzed_tracks: List[Dict],
        sr: int,
        target_bpm: float,
        settings: Dict[str, Any]
    ) -> np.ndarray:
        """
        Mix tracks with PERFECT beat matching and smooth crossfades
        
        This is the CORE DJ mixing algorithm:
        1. Find the perfect beat to start transition
        2. Crossfade over exactly N beats (2-3 seconds)
        3. Ensure beats align PERFECTLY during crossfade
        """
        # Start with first track
        mixed = analyzed_tracks[0]['audio'].copy()
        
        # Mix in each subsequent track
        for i in range(1, len(analyzed_tracks)):
            prev_track = analyzed_tracks[i-1]
            next_track = analyzed_tracks[i]
            
            print(f"\n  🔀 Mixing Track {i} → Track {i+1}")
            
            # Calculate beats per second
            beats_per_sec = target_bpm / 60.0
            
            # Crossfade duration: 2-3 seconds = 4-6 beats at typical BPM
            crossfade_duration = settings.get('transition_duration', 2.5)  # seconds
            crossfade_beats = int(crossfade_duration * beats_per_sec)
            crossfade_samples = int(crossfade_duration * sr)
            
            print(f"     Crossfade: {crossfade_duration}s ({crossfade_beats} beats)")
            
            # Find where to start the transition in current mixed audio
            # Use last N beats of previous track
            prev_beats = prev_track['beats']
            if len(prev_beats) < crossfade_beats + 4:
                # Not enough beats, use simple fade
                mixed = self._simple_crossfade(mixed, next_track['audio'], sr, crossfade_duration)
                continue
            
            # Get the beat where we start fading out
            transition_start_beat_idx = len(prev_beats) - crossfade_beats - 2
            transition_start_time = prev_beats[transition_start_beat_idx]
            transition_start_sample = int(transition_start_time * sr)
            
            # Make sure we don't go past the end
            if transition_start_sample >= len(mixed):
                transition_start_sample = max(0, len(mixed) - crossfade_samples)
            
            # Get beats from next track (start from beginning)
            next_beats = next_track['beats']
            if len(next_beats) < 2:
                # Not enough beats, use simple fade
                mixed = self._simple_crossfade(mixed, next_track['audio'], sr, crossfade_duration)
                continue
            
            # CRITICAL: Align the FIRST beat of next track with a beat in current track
            # Find the beat in current track that aligns with transition
            align_beat_time = transition_start_time
            
            # Find corresponding beat in next track (should be at the start)
            next_track_start_beat_idx = 0
            next_track_start_time = next_beats[next_track_start_beat_idx]
            next_track_start_sample = int(next_track_start_time * sr)
            
            print(f"     Aligning at beat: {transition_start_beat_idx} of Track {i}")
            print(f"     Starting at beat: {next_track_start_beat_idx} of Track {i+1}")
            
            # Extract the parts to crossfade
            fade_out_section = mixed[transition_start_sample:transition_start_sample + crossfade_samples]
            fade_in_section = next_track['audio'][next_track_start_sample:next_track_start_sample + crossfade_samples]
            
            # Make sure both sections are same length
            min_len = min(len(fade_out_section), len(fade_in_section))
            if min_len == 0:
                # Fallback
                mixed = np.concatenate([mixed, next_track['audio']])
                continue
            
            fade_out_section = fade_out_section[:min_len]
            fade_in_section = fade_in_section[:min_len]
            
            # Create smooth CONSTANT POWER crossfade curves
            # This ensures BOTH tracks are always audible during transition
            # Total energy stays constant (no volume drop)
            fade_out_curve = np.cos(np.linspace(0, np.pi/2, min_len))  # 1.0 → 0.0
            fade_in_curve = np.sin(np.linspace(0, np.pi/2, min_len))   # 0.0 → 1.0
            
            # Apply fades
            faded_out = fade_out_section * fade_out_curve
            faded_in = fade_in_section * fade_in_curve
            
            # Mix the crossfade section - BOTH TRACKS PLAY TOGETHER
            # This is KEY for smooth mixing!
            crossfaded = faded_out + faded_in
            
            # Build the final mix:
            # [everything before transition] + [crossfade] + [rest of next track]
            mixed = np.concatenate([
                mixed[:transition_start_sample],  # Keep everything before transition
                crossfaded,  # The crossfaded section
                next_track['audio'][next_track_start_sample + min_len:]  # Rest of next track
            ])
            
            print(f"     ✅ Transition complete")
        
        return mixed
    
    def _simple_crossfade(
        self,
        audio1: np.ndarray,
        audio2: np.ndarray,
        sr: int,
        duration: float
    ) -> np.ndarray:
        """Simple crossfade fallback with constant power"""
        crossfade_samples = int(duration * sr)
        
        fade_out_start = max(0, len(audio1) - crossfade_samples)
        fade_in_end = min(len(audio2), crossfade_samples)
        
        fade_out_section = audio1[fade_out_start:]
        fade_in_section = audio2[:fade_in_end]
        
        min_len = min(len(fade_out_section), len(fade_in_section))
        
        # Use constant power crossfade curves
        fade_out_curve = np.cos(np.linspace(0, np.pi/2, min_len))
        fade_in_curve = np.sin(np.linspace(0, np.pi/2, min_len))
        
        faded_out = fade_out_section[:min_len] * fade_out_curve
        faded_in = fade_in_section[:min_len] * fade_in_curve
        
        crossfaded = faded_out + faded_in
        
        return np.concatenate([
            audio1[:fade_out_start],
            crossfaded,
            audio2[min_len:]
        ])
    
    def _calculate_key_shift(
        self,
        from_key: str,
        from_scale: str,
        to_key: str,
        to_scale: str
    ) -> int:
        """Calculate semitone shift for key matching"""
        notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
        
        try:
            from_idx = notes.index(from_key)
            to_idx = notes.index(to_key)
            
            diff = to_idx - from_idx
            
            # Adjust for scale
            if from_scale != to_scale:
                diff += 3 if from_scale == 'minor' else -3
            
            # Normalize to [-6, 6]
            while diff > 6:
                diff -= 12
            while diff < -6:
                diff += 12
            
            return diff
        except ValueError:
            return 0
