/**
 * API Configuration
 */

const isProd = process.env.NODE_ENV === 'production';
export const API_BASE_URL = process.env.REACT_APP_API_URL || (isProd ? '' : 'http://localhost:8000');

export const API_ENDPOINTS = {
  ANALYZE: '/api/analyze/track',
  TRANSITION: '/api/transition/create',
  STYLE_TRANSFER: '/api/style/transfer',
  MIX: '/api/mixing/generate',
  MIXING_ANALYZE: '/api/mixing/analyze',
  SUPPORTED_FORMATS: '/api/supported-formats',
  STYLES: '/api/styles',
  HEALTH: '/health',
};

export const SUPPORTED_FORMATS = ['.wav', '.mp3', '.flac', '.ogg'];
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export default API_BASE_URL;
