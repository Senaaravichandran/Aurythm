/**
 * Chat Service for AURYTHM Music Chat Companion
 * Handles API communication with the backend music chat endpoints
 */

import axios, { AxiosResponse } from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export interface ChatRequest {
  message: string;
  session_id: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  track_context?: any;
}

export interface ChatResponse {
  response: string;
  session_id: string;
}

class ChatService {
  private api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000, // 30 seconds timeout
  });

  /**
   * Send a chat message and get streaming response
   */
  async *sendMessage(
    request: ChatRequest
  ): AsyncGenerator<string, void, unknown> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/music/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      if (!response.body) {
        throw new Error('Response body is null');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        yield chunk;
      }
    } catch (error) {
      console.error('Chat service error:', error);
      yield `🎵 Sorry, I'm having trouble connecting right now. Please try again!`;
    }
  }

  /**
   * Send a chat message and get complete response (non-streaming)
   */
  async sendMessageSync(request: ChatRequest): Promise<ChatResponse> {
    try {
      const response: AxiosResponse<ChatResponse> = await this.api.post(
        '/api/music/chat/sync',
        request
      );
      return response.data;
    } catch (error) {
      console.error('Chat service error:', error);
      throw new Error('Failed to send message');
    }
  }

  /**
   * Clear conversation history for a session
   */
  async clearSession(sessionId: string): Promise<void> {
    try {
      await this.api.delete(`/api/music/chat/session/${sessionId}`);
    } catch (error) {
      console.error('Error clearing session:', error);
      throw new Error('Failed to clear session');
    }
  }

  /**
   * Get session information
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getSessionInfo(sessionId: string): Promise<any> {
    try {
      const response = await this.api.get(`/api/music/chat/session/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Error getting session info:', error);
      throw new Error('Failed to get session info');
    }
  }

  /**
   * Check if the chat service is healthy
   */
  async checkHealth(): Promise<boolean> {
    try {
      const response = await this.api.get('/api/music/chat/health');
      return response.status === 200;
    } catch (error) {
      console.error('Chat service health check failed:', error);
      return false;
    }
  }

  /**
   * Prepare track context for chat requests
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  prepareTrackContext(trackData: any): any {
    if (!trackData) return null;

    return {
      filename: trackData.filename,
      duration: trackData.duration,
      sample_rate: trackData.sample_rate,
      analysis: trackData.analysis || {},
    };
  }

  /**
   * Check if a message is likely music-related (client-side validation)
   */
  isMusicRelated(message: string): boolean {
    const musicKeywords = [
      'music', 'song', 'artist', 'album', 'genre', 'instrument',
      'chord', 'scale', 'harmony', 'rhythm', 'tempo', 'key',
      'beat', 'mix', 'master', 'produce', 'compose', 'play',
      'guitar', 'piano', 'drums', 'bass', 'violin', 'saxophone',
      'rock', 'pop', 'jazz', 'classical', 'hip hop', 'electronic',
      'aurythm', 'track', 'melody', 'lyrics', 'concert', 'band'
    ];

    const lowerMessage = message.toLowerCase();
    return musicKeywords.some(keyword => lowerMessage.includes(keyword));
  }
}

// Export singleton instance
export const chatService = new ChatService();
export default chatService;