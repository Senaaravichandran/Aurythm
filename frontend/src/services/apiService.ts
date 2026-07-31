/**
 * API Service for making requests to the backend
 */

import axios from 'axios';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api';
import type { AudioAnalysis } from '../models/UIState';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000, // 5 minutes
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

export const apiService = {
  /**
   * Analyze an audio track
   */
  analyzeTrack: async (file: File): Promise<AudioAnalysis> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post(API_ENDPOINTS.ANALYZE, formData);
    return response.data;
  },

  /**
   * Create a transition between two tracks
   */
  createTransition: async (
    file1: File,
    file2: File,
    style = 'smooth',
    duration?: number
  ): Promise<Blob> => {
    const formData = new FormData();
    formData.append('file1', file1);
    formData.append('file2', file2);
    formData.append('style', style);
    if (duration) {
      formData.append('duration', duration.toString());
    }

    const response = await apiClient.post(API_ENDPOINTS.TRANSITION, formData, {
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Apply style transfer to a track
   */
  transferStyle: async (
    file: File,
    targetStyle: string,
    intensity = 0.5
  ): Promise<Blob> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('target_style', targetStyle);
    formData.append('intensity', intensity.toString());

    const response = await apiClient.post(API_ENDPOINTS.STYLE_TRANSFER, formData, {
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Generate a mix from multiple tracks
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  generateMix: async (
    files: File[], 
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    settings?: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ): Promise<{ blob: Blob; metadata?: any }> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    if (settings) {
      formData.append('settings', JSON.stringify(settings));
    }

    const response = await apiClient.post(API_ENDPOINTS.MIX, formData, {
      responseType: 'blob',
    });
    
    // Extract metadata from headers
    let metadata = null;
    const metadataHeader = response.headers['x-mix-metadata'];
    console.log('🔍 Raw metadata header:', metadataHeader);
    console.log('🔍 All response headers:', response.headers);
    
    if (metadataHeader) {
      try {
        metadata = JSON.parse(metadataHeader);
        console.log('✅ Parsed metadata:', metadata);
        console.log('🔍 ai_explanation exists?', 'ai_explanation' in metadata);
      } catch (e) {
        console.error('Failed to parse mix metadata:', e);
      }
    } else {
      console.error('⚠️ No x-mix-metadata header found!');
    }
    
    return { 
      blob: response.data,
      metadata 
    };
  },

  /**
   * Get supported audio formats
   */
  getSupportedFormats: async (): Promise<{ formats: string[]; max_file_size: string }> => {
    const response = await apiClient.get(API_ENDPOINTS.SUPPORTED_FORMATS);
    return response.data;
  },

  /**
   * Get available styles for style transfer
   */
  getAvailableStyles: async (): Promise<{ styles: string[] }> => {
    const response = await apiClient.get(API_ENDPOINTS.STYLES);
    return response.data;
  },

  /**
   * Health check
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  healthCheck: async (): Promise<any> => {
    const response = await apiClient.get(API_ENDPOINTS.HEALTH);
    return response.data;
  },

  /**
   * Analyze tracks for mixing with AI suggestions
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  analyzeTracksForMixing: async (formData: FormData): Promise<any> => {
    const response = await apiClient.post(API_ENDPOINTS.MIXING_ANALYZE, formData);
    return response.data;
  },
};

export default apiService;
