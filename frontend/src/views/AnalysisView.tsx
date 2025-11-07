import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  LinearProgress,
  Alert,
  useTheme,
  alpha,
  Paper,
  Slider
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  Analytics as AnalyticsIcon,
  MusicNote as MusicIcon,
  Assessment as AssessmentIcon,
  PlayArrow as PlayArrowIcon,
  Pause as PauseIcon,
  AccessTime as TimeIcon
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useUIState, AudioAnalysis } from '../models/UIState';
import { apiService } from '../services/apiService';
import { useAppSettings } from '../hooks/useAppSettings';

interface AnalysisViewProps {
  initialFile?: File;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ initialFile }) => {
  const theme = useTheme();
  const { settings } = useAppSettings();
  const {
    isAnalyzing,
    currentAnalysis,
    setAnalyzing,
    setCurrentAnalysis,
    setError,
    error,
    currentlyPlaying,
    isPlaying,
    setCurrentlyPlaying,
    setIsPlaying
  } = useUIState();

  const [selectedFile, setSelectedFile] = useState<File | null>(initialFile || null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [audioProgress, setAudioProgress] = useState<number>(0);

  // Update progress
  useEffect(() => {
    const interval = setInterval(() => {
      if (audioRef.current && isPlaying && currentlyPlaying === selectedFile?.name) {
        const progress = (audioRef.current.currentTime / audioRef.current.duration) * 100;
        setAudioProgress(progress);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, currentlyPlaying, selectedFile]);

  // Handle audio playback
  useEffect(() => {
    if (currentlyPlaying && isPlaying && selectedFile && currentlyPlaying === selectedFile.name) {
      if (!audioRef.current) {
        audioRef.current = new Audio(URL.createObjectURL(selectedFile));
        audioRef.current.addEventListener('ended', () => {
          setIsPlaying(false);
          setCurrentlyPlaying(null);
          setAudioProgress(0);
        });
        audioRef.current.addEventListener('loadedmetadata', () => {
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          setAudioDuration(audioRef.current!.duration);
        });
      }
      audioRef.current.play();
    } else if (audioRef.current) {
      audioRef.current.pause();
    }

    // Cleanup on unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        URL.revokeObjectURL(audioRef.current.src);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentlyPlaying, isPlaying, selectedFile]);

  const handleSeek = (value: number) => {
    if (audioRef.current && audioDuration) {
      const newTime = (value / 100) * audioDuration;
      audioRef.current.currentTime = newTime;
      setAudioProgress(value);
    }
  };

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayAudio = () => {
    if (!selectedFile) return;

    if (currentlyPlaying === selectedFile.name && isPlaying) {
      setIsPlaying(false);
    } else {
      setCurrentlyPlaying(selectedFile.name);
      setIsPlaying(true);
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setSelectedFile(acceptedFiles[0]);
      setError(null);
    }
  }, [setError]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.wav', '.mp3', '.flac', '.ogg']
    },
    multiple: false,
    disabled: isAnalyzing
  });

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setAnalyzing(true);
    setError(null);

    try {
      const response = await apiService.analyzeTrack(selectedFile);
      setCurrentAnalysis(response);
      
      // Auto-save analysis results if setting is enabled
      if (settings.autoSaveAnalysis) {
        const analysisData = {
          filename: selectedFile.name,
          timestamp: new Date().toISOString(),
          analysis: response
        };
        
        // Save to localStorage
        const savedAnalyses = JSON.parse(localStorage.getItem('aurythm_analyses') || '[]');
        savedAnalyses.push(analysisData);
        
        // Keep only last 10 analyses to avoid storage issues
        if (savedAnalyses.length > 10) {
          savedAnalyses.shift();
        }
        
        localStorage.setItem('aurythm_analyses', JSON.stringify(savedAnalyses));
        console.log('✅ Analysis auto-saved:', selectedFile.name);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setAnalyzing(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderAnalysisResults = (analysis: AudioAnalysis) => (
    <Grid container spacing={3}>
      {/* Overview Card */}
      <Grid item xs={12}>
        <Card
          sx={{
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.secondary.main, 0.1)} 100%)`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            borderRadius: 3
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AssessmentIcon />
              Analysis Results
            </Typography>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 3, borderRadius: 2, bgcolor: alpha(theme.palette.background.paper, 0.8) }}>
                  <Typography variant="h6" sx={{ mb: 2, color: theme.palette.primary.main }}>
                    File Information
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography><strong>Filename:</strong> {analysis.filename}</Typography>
                    <Typography><strong>Duration:</strong> {formatDuration(analysis.duration)}</Typography>
                    <Typography><strong>Sample Rate:</strong> {analysis.sample_rate} Hz</Typography>
                  </Box>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 3, borderRadius: 2, bgcolor: alpha(theme.palette.background.paper, 0.8) }}>
                  <Typography variant="h6" sx={{ mb: 2, color: theme.palette.secondary.main }}>
                    Musical Analysis
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Typography><strong>Key:</strong> {analysis.analysis.key} {analysis.analysis.scale}</Typography>
                    <Typography><strong>Tempo:</strong> {analysis.analysis.tempo.toFixed(1)} BPM</Typography>
                    <Typography><strong>Energy:</strong> {analysis.analysis.energy.toFixed(3)}</Typography>
                    <Typography><strong>Beats Detected:</strong> {analysis.analysis.beats.length}</Typography>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      {/* Detailed Analysis */}
      <Grid item xs={12}>
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h6" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
              <AnalyticsIcon />
              Detailed Metrics
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                    {analysis.analysis.tempo.toFixed(1)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">BPM</Typography>
                </Box>
              </Grid>

              <Grid item xs={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, bgcolor: alpha(theme.palette.secondary.main, 0.1) }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.secondary.main }}>
                    {analysis.analysis.key}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Key</Typography>
                </Box>
              </Grid>

              <Grid item xs={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, bgcolor: alpha(theme.palette.success.main, 0.1) }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.success.main }}>
                    {analysis.analysis.energy.toFixed(2)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Energy</Typography>
                </Box>
              </Grid>

              <Grid item xs={6} md={3}>
                <Box sx={{ textAlign: 'center', p: 2, borderRadius: 2, bgcolor: alpha(theme.palette.warning.main, 0.1) }}>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: theme.palette.warning.main }}>
                    {analysis.analysis.beats.length}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">Beats</Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography
        variant="h3"
        component="h1"
        sx={{
          mb: 4,
          fontWeight: 700,
          textAlign: 'center',
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}
      >
        Audio Analysis
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* File Upload Section */}
      <Card
        sx={{
          mb: 4,
          border: `2px dashed ${isDragActive ? theme.palette.primary.main : alpha(theme.palette.divider, 0.5)}`,
          borderRadius: 3,
          transition: 'all 0.3s ease',
          background: isDragActive ? alpha(theme.palette.primary.main, 0.05) : 'transparent'
        }}
      >
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <input {...getInputProps()} />
          <Box
            {...getRootProps()}
            sx={{
              cursor: isAnalyzing ? 'not-allowed' : 'pointer',
              p: 4,
              borderRadius: 2,
              transition: 'all 0.3s ease'
            }}
          >
            <UploadIcon sx={{ fontSize: 64, color: theme.palette.primary.main, mb: 2 }} />
            <Typography variant="h5" sx={{ mb: 2, fontWeight: 600 }}>
              {isDragActive ? 'Drop your audio file here' : 'Upload Audio File'}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Drag & drop an audio file or click to browse
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Supported formats: WAV, MP3, FLAC, OGG (Max 50MB)
            </Typography>
          </Box>

          {selectedFile && (
            <Box sx={{ mt: 3, p: 2.5, borderRadius: 2, bgcolor: alpha(theme.palette.success.main, 0.1) }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                    <MusicIcon />
                    <strong>{selectedFile.name}</strong>
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography variant="body2" color="text.secondary">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </Typography>
                    {audioDuration > 0 && (
                      <>
                        <Typography variant="body2" color="text.secondary">•</Typography>
                        <TimeIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {formatTime(audioDuration)}
                        </Typography>
                      </>
                    )}
                  </Box>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={currentlyPlaying === selectedFile.name && isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
                  onClick={handlePlayAudio}
                  sx={{
                    borderColor: theme.palette.primary.main,
                    color: theme.palette.primary.main,
                    '&:hover': {
                      borderColor: theme.palette.primary.dark,
                      backgroundColor: alpha(theme.palette.primary.main, 0.1)
                    }
                  }}
                >
                  {currentlyPlaying === selectedFile.name && isPlaying ? 'Pause' : 'Play'}
                </Button>
              </Box>

              {/* Progress Bar */}
              {audioDuration > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ minWidth: 40 }}>
                      {formatTime(audioRef.current?.currentTime || 0)}
                    </Typography>
                    <Slider
                      size="small"
                      value={audioProgress}
                      onChange={(_, value) => handleSeek(value as number)}
                      disabled={!audioRef.current}
                      sx={{
                        flex: 1,
                        color: theme.palette.success.main,
                        '& .MuiSlider-thumb': {
                          width: 12,
                          height: 12,
                          '&:hover, &.Mui-focusVisible': {
                            boxShadow: `0px 0px 0px 8px ${alpha(theme.palette.success.main, 0.16)}`
                          }
                        }
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ minWidth: 40, textAlign: 'right' }}>
                      {formatTime(audioDuration)}
                    </Typography>
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Analyze Button */}
      {selectedFile && !currentAnalysis && (
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<AnalyticsIcon />}
            onClick={handleAnalyze}
            disabled={isAnalyzing}
            sx={{
              px: 6,
              py: 2,
              borderRadius: 3,
              fontWeight: 600,
              fontSize: '1.1rem',
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
              '&:hover': {
                transform: 'translateY(-2px)',
                boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.3)}`
              },
              transition: 'all 0.3s ease'
            }}
          >
            {isAnalyzing ? 'Analyzing...' : 'Analyze Audio'}
          </Button>
        </Box>
      )}

      {/* Progress Bar */}
      {isAnalyzing && (
        <Box sx={{ mb: 4 }}>
          <LinearProgress
            sx={{
              height: 8,
              borderRadius: 4,
              backgroundColor: alpha(theme.palette.primary.main, 0.2),
              '& .MuiLinearProgress-bar': {
                background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                borderRadius: 4
              }
            }}
          />
          <Typography sx={{ mt: 1, textAlign: 'center', color: theme.palette.primary.main }}>
            Analyzing audio file...
          </Typography>
        </Box>
      )}

      {/* Analysis Results */}
      {currentAnalysis && renderAnalysisResults(currentAnalysis)}
    </Container>
  );
};