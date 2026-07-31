/**
 * Chat Store for AURYTHM Music Chat Companion
 * Manages conversation history and chat state
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  createdAt: number;
  lastActivity: number;
}

interface ChatState {
  // Current session
  currentSessionId: string;
  sessions: Record<string, ChatSession>;

  // UI state
  isTyping: boolean;
  isConnected: boolean;

  // Track context
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  currentTrackContext: any | null;

  // Actions
  createSession: () => string;
  addMessage: (sessionId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  updateStreamingMessage: (sessionId: string, content: string) => void;
  finishStreamingMessage: (sessionId: string) => void;
  clearSession: (sessionId: string) => void;
  setTyping: (typing: boolean) => void;
  setConnected: (connected: boolean) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setTrackContext: (context: any) => void;
  getCurrentSession: () => ChatSession | null;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export const useChatStore = create<ChatState>()(
  devtools(
    (set, get) => ({
      // Initial state
      currentSessionId: '',
      sessions: {},
      isTyping: false,
      isConnected: false,
      currentTrackContext: null,

      // Create a new chat session
      createSession: () => {
        const sessionId = `session_${Date.now()}_${generateId()}`;
        const newSession: ChatSession = {
          id: sessionId,
          messages: [],
          createdAt: Date.now(),
          lastActivity: Date.now(),
        };

        set((state) => ({
          currentSessionId: sessionId,
          sessions: {
            ...state.sessions,
            [sessionId]: newSession,
          },
        }));

        return sessionId;
      },

      // Add a message to a session
      addMessage: (sessionId, message) => {
        const messageWithId: ChatMessage = {
          ...message,
          id: `msg_${Date.now()}_${generateId()}`,
          timestamp: Date.now(),
        };

        set((state) => {
          const session = state.sessions[sessionId];
          if (!session) return state;

          return {
            sessions: {
              ...state.sessions,
              [sessionId]: {
                ...session,
                messages: [...session.messages, messageWithId],
                lastActivity: Date.now(),
              },
            },
          };
        });
      },

      // Update streaming message content
      updateStreamingMessage: (sessionId, content) => {
        set((state) => {
          const session = state.sessions[sessionId];
          if (!session) return state;

          const messages = [...session.messages];
          const lastMessage = messages[messages.length - 1];

          if (lastMessage && lastMessage.isStreaming) {
            lastMessage.content = content;
          }

          return {
            sessions: {
              ...state.sessions,
              [sessionId]: {
                ...session,
                messages,
                lastActivity: Date.now(),
              },
            },
          };
        });
      },

      // Finish streaming message
      finishStreamingMessage: (sessionId) => {
        set((state) => {
          const session = state.sessions[sessionId];
          if (!session) return state;

          const messages = [...session.messages];
          const lastMessage = messages[messages.length - 1];

          if (lastMessage && lastMessage.isStreaming) {
            lastMessage.isStreaming = false;
          }

          return {
            sessions: {
              ...state.sessions,
              [sessionId]: {
                ...session,
                messages,
                lastActivity: Date.now(),
              },
            },
          };
        });
      },

      // Clear a session
      clearSession: (sessionId) => {
        set((state) => {
          const newSessions = { ...state.sessions };
          delete newSessions[sessionId];

          return {
            sessions: newSessions,
            currentSessionId: state.currentSessionId === sessionId ? '' : state.currentSessionId,
          };
        });
      },

      // Set typing indicator
      setTyping: (isTyping) => set({ isTyping }),

      // Set connection status
      setConnected: (isConnected) => set({ isConnected }),

      // Set current track context
      setTrackContext: (context) => set({ currentTrackContext: context }),

      // Get current session
      getCurrentSession: () => {
        const state = get();
        return state.sessions[state.currentSessionId] || null;
      },
    }),
    {
      name: 'chat-store',
    }
  )
);

// Helper hooks
export const useCurrentSession = () => {
  const { getCurrentSession } = useChatStore();
  return getCurrentSession();
};

export const useSessionMessages = (sessionId: string) => {
  const { sessions } = useChatStore();
  return sessions[sessionId]?.messages || [];
};