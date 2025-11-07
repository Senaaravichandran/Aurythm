/**
 * UI State management using Zustand
 */

import { create } from 'zustand';

export interface AudioFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
  analysis?: AudioAnalysis;
}

export interface AudioAnalysis {
  // File info (from API response)
  filename: string;
  duration: number;
  sample_rate: number;
  
  // Analysis data (nested in API response)
  analysis: {
    beats: number[];
    key: string;
    scale: string;
    tempo: number;
    energy: number;
    spectral_centroid: number;
    loudness?: number;
  };
}

export interface MixSettings {
  mode: 'manual' | 'beat';  // Mixing mode (required)
  tempoSync: boolean;
  keyCompatibility: boolean;
  energyMatching: boolean;
  transitionStyle: 'smooth' | 'quick' | 'linear';
  transitionDuration?: number;
  remixIntensity?: number;  // 0.0 to 1.0 for beat mode
  targetBpm?: number | null;  // Target BPM for beat mode
  
  // Support snake_case for backwards compatibility with backend
  tempo_sync?: boolean;
  key_match?: boolean;
  key_compatibility?: boolean;
  energy_match?: boolean;
  energy_matching?: boolean;
  transition_style?: 'smooth' | 'quick' | 'linear';
  remix_intensity?: number;
  target_bpm?: number | null;
}

interface UIState {
  // File management
  uploadedFiles: AudioFile[];
  currentFile: AudioFile | null;
  selectedFiles: File[];
  
  // Analysis state
  isAnalyzing: boolean;
  currentAnalysis: AudioAnalysis | null;
  
  // Processing state
  isProcessing: boolean;
  error: string | null;
  
  // Audio playback
  currentlyPlaying: string | null;
  isPlaying: boolean;
  
  // Mixing settings
  mixSettings: MixSettings;
  
  // File actions
  addFile: (file: AudioFile) => void;
  removeFile: (id: string) => void;
  setCurrentFile: (file: AudioFile | null) => void;
  setAnalysis: (id: string, analysis: AudioAnalysis) => void;
  clearFiles: () => void;
  
  // Selected files actions
  addSelectedFile: (file: File) => void;
  removeSelectedFile: (index: number) => void;
  
  // Analysis actions
  setAnalyzing: (isAnalyzing: boolean) => void;
  setCurrentAnalysis: (analysis: AudioAnalysis | null) => void;
  
  // Processing actions
  setProcessing: (isProcessing: boolean) => void;
  setError: (error: string | null) => void;
  
  // Playback actions
  setCurrentlyPlaying: (filename: string | null) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  
  // Mix settings actions
  updateMixSettings: (settings: Partial<MixSettings>) => void;
}

export const useUIState = create<UIState>((set) => ({
  // Initial state
  uploadedFiles: [],
  currentFile: null,
  selectedFiles: [],
  isAnalyzing: false,
  currentAnalysis: null,
  isProcessing: false,
  error: null,
  currentlyPlaying: null,
  isPlaying: false,
  mixSettings: {
    mode: 'manual',
    tempoSync: true,
    keyCompatibility: true,
    energyMatching: true,
    transitionStyle: 'smooth',
    transitionDuration: 2.0,
    remixIntensity: 0.5,
    targetBpm: null,
    // Support snake_case
    tempo_sync: true,
    key_match: true,
    key_compatibility: true,
    energy_match: true,
    energy_matching: true,
    transition_style: 'smooth',
    remix_intensity: 0.5,
    target_bpm: null
  },
  
  // File actions
  addFile: (file: AudioFile) =>
    set((state) => ({
      uploadedFiles: [...state.uploadedFiles, file],
    })),
  
  removeFile: (id: string) =>
    set((state) => ({
      uploadedFiles: state.uploadedFiles.filter((f) => f.id !== id),
      currentFile: state.currentFile?.id === id ? null : state.currentFile,
    })),
  
  setCurrentFile: (file: AudioFile | null) =>
    set({ currentFile: file }),
  
  setAnalysis: (id: string, analysis: AudioAnalysis) =>
    set((state) => ({
      uploadedFiles: state.uploadedFiles.map((f) =>
        f.id === id ? { ...f, analysis } : f
      ),
    })),
  
  clearFiles: () =>
    set({ uploadedFiles: [], currentFile: null, selectedFiles: [] }),
  
  // Selected files actions
  addSelectedFile: (file: File) =>
    set((state) => ({
      selectedFiles: [...state.selectedFiles, file],
    })),
  
  removeSelectedFile: (index: number) =>
    set((state) => ({
      selectedFiles: state.selectedFiles.filter((_, i) => i !== index),
    })),
  
  // Analysis actions
  setAnalyzing: (isAnalyzing: boolean) =>
    set({ isAnalyzing }),
  
  setCurrentAnalysis: (analysis: AudioAnalysis | null) =>
    set({ currentAnalysis: analysis }),
  
  // Processing actions
  setProcessing: (isProcessing: boolean) =>
    set({ isProcessing }),
  
  setError: (error: string | null) =>
    set({ error }),
  
  // Playback actions
  setCurrentlyPlaying: (filename: string | null) =>
    set({ currentlyPlaying: filename }),
  
  setIsPlaying: (isPlaying: boolean) =>
    set({ isPlaying }),
  
  // Mix settings actions
  updateMixSettings: (settings: Partial<MixSettings>) =>
    set((state) => ({
      mixSettings: { ...state.mixSettings, ...settings },
    })),
}));
