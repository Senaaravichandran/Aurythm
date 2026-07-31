/**
 * Audio model interfaces and types
 */

export interface AudioData {
  waveform: Float32Array;
  sampleRate: number;
  duration: number;
  channels: number;
}

export interface BeatInfo {
  position: number;
  confidence: number;
}

export interface AudioAnalysis {
  beats: number[];
  key: string;
  scale: string;
  tempo: number;
  energy: number;
  spectral_centroid: number;
  loudness?: number;
}

export interface AudioFeatures {
  tempo: number;
  key: string;
  scale: string;
  energy: number;
  loudness: number;
  spectralCentroid: number;
  beats: BeatInfo[];
}

export interface ProcessingOptions {
  normalize: boolean;
  trimSilence: boolean;
  targetSampleRate?: number;
}

export interface MixSettings {
  tempoSync: boolean;
  keyCompatibility: boolean;
  energyMatching: boolean;
  transitionStyle: 'smooth' | 'quick' | 'fade';
  transitionDuration?: number;
}

export interface StyleTransferSettings {
  targetStyle: string;
  intensity: number;
}

export class AudioModel {
  data: AudioData | null = null;
  features: AudioFeatures | null = null;
  
  constructor(data?: AudioData) {
    if (data) {
      this.data = data;
    }
  }
  
  setData(data: AudioData) {
    this.data = data;
  }
  
  setFeatures(features: AudioFeatures) {
    this.features = features;
  }
  
  getDuration(): number {
    return this.data?.duration || 0;
  }
  
  getSampleRate(): number {
    return this.data?.sampleRate || 44100;
  }
  
  hasData(): boolean {
    return this.data !== null;
  }
  
  hasFeatures(): boolean {
    return this.features !== null;
  }
}

// Export a singleton instance
export const audioModel = new AudioModel();
