/**
 * MusicChat Component - AURYTHM AI Music Chat Companion
 * Interactive chat interface with music AI assistant
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Avatar,
  Paper,
  IconButton,
  Chip,
  useTheme,
  alpha,
  LinearProgress,
  Alert,
} from '@mui/material';
import {
  Send as SendIcon,
  MusicNote as MusicIcon,
  Person as PersonIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { useChatStore, useCurrentSession, ChatMessage } from '../stores/chatStore';
import { chatService } from '../services/chatService';
import { useUIState } from '../models/UIState';

interface MusicChatProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialTrackContext?: any;
}

export const MusicChat: React.FC<MusicChatProps> = ({ initialTrackContext }) => {
  const theme = useTheme();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Store hooks
  const {
    currentSessionId,
    createSession,
    addMessage,
    updateStreamingMessage,
    finishStreamingMessage,
    setTyping,
    setTrackContext,
    isTyping,
    currentTrackContext,
  } = useChatStore();

  const { currentAnalysis } = useUIState();

  // Local state
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [waveformBars, setWaveformBars] = useState<number[]>(Array(5).fill(0.1));

  // Initialize session
  useEffect(() => {
    if (!currentSessionId) {
      createSession();
    }
  }, [currentSessionId, createSession]);

  // Set track context when analysis changes
  useEffect(() => {
    if (currentAnalysis) {
      const context = chatService.prepareTrackContext(currentAnalysis);
      setTrackContext(context);
    } else if (initialTrackContext) {
      setTrackContext(initialTrackContext);
    }
  }, [currentAnalysis, initialTrackContext, setTrackContext]);

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [currentSessionId, scrollToBottom]);

  // Waveform animation
  useEffect(() => {
    if (isTyping || isStreaming) {
      const interval = setInterval(() => {
        setWaveformBars(prev =>
          prev.map(() => Math.random() * 0.8 + 0.2)
        );
      }, 150);
      return () => clearInterval(interval);
    } else {
      setWaveformBars(Array(5).fill(0.1));
    }
  }, [isTyping, isStreaming]);

  const currentSession = useCurrentSession();
  const messages = currentSession?.messages || [];

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !currentSessionId) return;

    const message = inputMessage.trim();
    setInputMessage('');
    setError(null);

    // Add user message
    addMessage(currentSessionId, {
      role: 'user',
      content: message,
    });

    // Check if music-related
    if (!chatService.isMusicRelated(message)) {
      // Add AI response for non-music queries
      setTimeout(() => {
        addMessage(currentSessionId, {
          role: 'assistant',
          content: "🎵 I'm your AURYTHM Music AI, and I only talk music!",
        });
      }, 500);
      return;
    }

    // Start streaming response
    setIsStreaming(true);
    setTyping(true);

    try {
      let fullResponse = '';
      const request = {
        message,
        session_id: currentSessionId,
        track_context: currentTrackContext,
      };

      // Add initial streaming message
      addMessage(currentSessionId, {
        role: 'assistant',
        content: '',
        isStreaming: true,
      });

      // Stream the response
      for await (const chunk of chatService.sendMessage(request)) {
        fullResponse += chunk;
        updateStreamingMessage(currentSessionId, fullResponse);
      }

      // Finish streaming
      finishStreamingMessage(currentSessionId);

    } catch (err) {
      console.error('Chat error:', err);
      setError('Failed to get response. Please try again.');
      // Remove the streaming message on error
      if (messages.length > 0 && messages[messages.length - 1].isStreaming) {
        // Note: In a real implementation, you'd want to remove the failed message
        // For now, we'll just finish it with an error message
        updateStreamingMessage(currentSessionId, '🎵 Sorry, I encountered an error. Please try again!');
        finishStreamingMessage(currentSessionId);
      }
    } finally {
      setIsStreaming(false);
      setTyping(false);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    if (currentSessionId) {
      createSession(); // Create new session (effectively clearing)
    }
  };

  const WaveformAnimation = () => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1 }}>
      {waveformBars.map((height, index) => (
        <Box
          key={index}
          sx={{
            width: 3,
            height: 20,
            bgcolor: theme.palette.secondary.main,
            borderRadius: 1.5,
            transition: 'height 0.15s ease',
            transform: `scaleY(${height})`,
          }}
        />
      ))}
    </Box>
  );

  const MessageBubble = ({ message }: { message: ChatMessage }) => {
    const isUser = message.role === 'user';

    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: isUser ? 'flex-end' : 'flex-start',
          mb: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            maxWidth: '80%',
            gap: 1,
          }}
        >
          {!isUser && (
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette.secondary.main, 0.1),
                color: theme.palette.secondary.main,
                width: 32,
                height: 32,
              }}
            >
              <MusicIcon fontSize="small" />
            </Avatar>
          )}

          <Paper
            elevation={1}
            sx={{
              p: 2,
              borderRadius: 3,
              bgcolor: isUser
                ? theme.palette.primary.main
                : alpha(theme.palette.background.paper, 0.8),
              color: isUser
                ? theme.palette.primary.contrastText
                : theme.palette.text.primary,
              position: 'relative',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 16,
                [isUser ? 'right' : 'left']: -8,
                width: 0,
                height: 0,
                border: `8px solid transparent`,
                borderRightColor: isUser ? theme.palette.primary.main : alpha(theme.palette.background.paper, 0.8),
                borderLeftColor: !isUser ? alpha(theme.palette.background.paper, 0.8) : 'transparent',
              },
            }}
          >
            <Typography
              variant="body1"
              sx={{
                wordBreak: 'break-word',
                '& p': { margin: '0.5em 0' },
                '& ul, & ol': { paddingLeft: '1.5em', margin: '0.5em 0' },
                '& li': { margin: '0.25em 0' },
                '& h1, & h2, & h3': { margin: '1em 0 0.5em 0' },
                '& strong': { fontWeight: 600 },
                '& code': { 
                  backgroundColor: alpha(theme.palette.background.paper, 0.2),
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '0.9em'
                },
              }}
            >
              {isUser ? (
                message.content
              ) : (
                <ReactMarkdown>{message.content}</ReactMarkdown>
              )}
              {message.isStreaming && <WaveformAnimation />}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                mt: 1,
                opacity: 0.7,
                fontSize: '0.7rem',
              }}
            >
              {new Date(message.timestamp).toLocaleTimeString()}
            </Typography>
          </Paper>

          {isUser && (
            <Avatar
              sx={{
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: theme.palette.primary.main,
                width: 32,
                height: 32,
              }}
            >
              <PersonIcon fontSize="small" />
            </Avatar>
          )}
        </Box>
      </Box>
    );
  };

  return (
    <Container maxWidth="md" sx={{ py: 4, height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Card
        sx={{
          mb: 2,
          background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.1)} 100%)`,
          border: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}`,
        }}
      >
        <CardContent sx={{ textAlign: 'center', py: 3 }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              mb: 1,
              background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.primary.main} 100%)`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            🎵 AURYTHM Music AI Chat
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your personal music expert - ask me anything about music, tracks, and production!
          </Typography>
          {currentTrackContext && (
            <Chip
              icon={<MusicIcon />}
              label={`Track: ${currentTrackContext.filename || 'Loaded'}`}
              size="small"
              sx={{ mt: 1 }}
              color="secondary"
              variant="outlined"
            />
          )}
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Messages Container */}
      <Card
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          mb: 2,
          overflow: 'hidden',
        }}
      >
        <CardContent
          sx={{
            flex: 1,
            overflow: 'auto',
            p: 2,
            '&::-webkit-scrollbar': {
              width: 6,
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: alpha(theme.palette.background.paper, 0.1),
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: alpha(theme.palette.secondary.main, 0.3),
              borderRadius: 3,
            },
          }}
        >
          {messages.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                textAlign: 'center',
                py: 4,
              }}
            >
              <MusicIcon sx={{ fontSize: 64, color: theme.palette.secondary.main, mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                Start a Music Conversation!
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ask me about songs, artists, music theory, or your uploaded tracks.
              </Typography>
            </Box>
          ) : (
            messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))
          )}

          {/* Typing indicator - Only show when no messages or when typing without streaming message */}
          {(isTyping || isStreaming) && messages.length === 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.secondary.main, 0.1),
                  color: theme.palette.secondary.main,
                  width: 32,
                  height: 32,
                }}
              >
                <MusicIcon fontSize="small" />
              </Avatar>
              <Paper
                sx={{
                  p: 2,
                  borderRadius: 3,
                  bgcolor: alpha(theme.palette.background.paper, 0.8),
                }}
              >
                <WaveformAnimation />
              </Paper>
            </Box>
          )}

          <div ref={messagesEndRef} />
        </CardContent>
      </Card>

      {/* Input Area */}
      <Card>
        <CardContent sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
            <TextField
              fullWidth
              multiline
              maxRows={4}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about music, songs, artists, or your tracks..."
              disabled={isStreaming}
              inputRef={inputRef}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 3,
                },
              }}
            />
            <IconButton
              onClick={handleClearChat}
              disabled={isStreaming}
              sx={{
                color: theme.palette.text.secondary,
                '&:hover': {
                  color: theme.palette.error.main,
                },
              }}
            >
              <RefreshIcon />
            </IconButton>
            <Button
              variant="contained"
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isStreaming}
              sx={{
                borderRadius: 3,
                px: 3,
                background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.primary.main} 100%)`,
                '&:hover': {
                  transform: 'translateY(-1px)',
                  boxShadow: `0 4px 12px ${alpha(theme.palette.secondary.main, 0.3)}`,
                },
                transition: 'all 0.2s ease',
              }}
            >
              <SendIcon />
            </Button>
          </Box>

          {isStreaming && (
            <LinearProgress
              sx={{
                mt: 1,
                borderRadius: 1,
                height: 2,
                backgroundColor: alpha(theme.palette.secondary.main, 0.2),
                '& .MuiLinearProgress-bar': {
                  background: `linear-gradient(90deg, ${theme.palette.secondary.main} 0%, ${theme.palette.primary.main} 100%)`,
                },
              }}
            />
          )}
        </CardContent>
      </Card>
    </Container>
  );
};