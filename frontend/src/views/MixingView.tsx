import React, { useState, useRef, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  useTheme,
  alpha,
  Alert,
  IconButton,
  Slider
} from '@mui/material';
import {
  QueueMusic as MixingIcon,
  CloudUpload as UploadIcon,
  PlayArrow as PlayIcon,
  Download as DownloadIcon,
  PlayArrow as PlayArrowIcon,
  Pause as PauseIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  AccessTime as TimeIcon
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useUIState } from '../models/UIState';
import { apiService } from '../services/apiService';
import { BeatMixingControls } from '../components/BeatMixingControls';
import { BeatGridVisualization, MixMetadata } from '../components/BeatGridVisualization';
import { useAppSettings } from '../hooks/useAppSettings';
import { AIMusicAssistant, AIMusicAnalysis } from '../components/AIMusicAssistant';

export const MixingView: React.FC = () => {
  const theme = useTheme();
  const { settings } = useAppSettings();
  const {
    selectedFiles,
    mixSettings,
    isProcessing,
    error,
    currentlyPlaying,
    isPlaying,
    addSelectedFile,
    removeSelectedFile,
    updateMixSettings,
    setProcessing,
    setError,
    setCurrentlyPlaying,
    setIsPlaying
  } = useUIState();

  const [generatedMix, setGeneratedMix] = useState<Blob | null>(null);
  const [mixMetadata, setMixMetadata] = useState<MixMetadata | null>(null);
  const [audioDurations, setAudioDurations] = useState<Record<string, number>>({});
  const [audioProgress, setAudioProgress] = useState<Record<string, number>>({});
  const [generatedMixDuration, setGeneratedMixDuration] = useState<number>(0);
  const [generatedMixProgress, setGeneratedMixProgress] = useState<number>(0);
  
  // AI Music Assistant state
  const [aiAnalysis, setAiAnalysis] = useState<AIMusicAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [postMixExplanation, setPostMixExplanation] = useState<string | null>(null);


  // Convert UIState mixSettings to BeatMixingControls format
  const beatMixingSettings = {
    mode: mixSettings.mode,
    tempo_sync: mixSettings.tempo_sync ?? mixSettings.tempoSync,
    key_match: mixSettings.key_match ?? mixSettings.keyCompatibility,
    energy_match: mixSettings.energy_match ?? mixSettings.energyMatching,
    transition_style: (mixSettings.transition_style ?? mixSettings.transitionStyle) as 'smooth' | 'quick' | 'linear',
    remix_intensity: mixSettings.remix_intensity ?? mixSettings.remixIntensity ?? 0.5,
    target_bpm: mixSettings.target_bpm ?? mixSettings.targetBpm ?? null
  };

  // Handle settings changes from BeatMixingControls
  const handleSettingsChange = (newSettings: typeof beatMixingSettings) => {
    updateMixSettings({
      mode: newSettings.mode,
      tempo_sync: newSettings.tempo_sync,
      tempoSync: newSettings.tempo_sync,
      key_match: newSettings.key_match,
      keyCompatibility: newSettings.key_match,
      energy_match: newSettings.energy_match,
      energyMatching: newSettings.energy_match,
      transition_style: newSettings.transition_style,
      transitionStyle: newSettings.transition_style,
      remix_intensity: newSettings.remix_intensity,
      remixIntensity: newSettings.remix_intensity,
      target_bpm: newSettings.target_bpm,
      targetBpm: newSettings.target_bpm
    });
  };

  // Audio refs
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});
  const generatedMixAudioRef = useRef<HTMLAudioElement | null>(null);

  // Update progress for playing audio
  useEffect(() => {
    const interval = setInterval(() => {
      if (currentlyPlaying && isPlaying) {
        if (currentlyPlaying === 'generated-mix' && generatedMixAudioRef.current) {
          const progress = (generatedMixAudioRef.current.currentTime / generatedMixAudioRef.current.duration) * 100;
          setGeneratedMixProgress(progress);
        } else if (audioRefs.current[currentlyPlaying]) {
          const audio = audioRefs.current[currentlyPlaying];
          const progress = (audio.currentTime / audio.duration) * 100;
          setAudioProgress(prev => ({
            ...prev,
            [currentlyPlaying]: progress
          }));
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [currentlyPlaying, isPlaying]);

  // Handle audio playback
  useEffect(() => {
    if (currentlyPlaying && isPlaying) {
      if (currentlyPlaying === 'generated-mix' && generatedMix) {
        if (!generatedMixAudioRef.current) {
          generatedMixAudioRef.current = new Audio(URL.createObjectURL(generatedMix));
          generatedMixAudioRef.current.addEventListener('ended', () => {
            setIsPlaying(false);
            setCurrentlyPlaying(null);
            setGeneratedMixProgress(0);
          });
          generatedMixAudioRef.current.addEventListener('loadedmetadata', () => {
            // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
            setGeneratedMixDuration(generatedMixAudioRef.current!.duration);
          });
        }
        generatedMixAudioRef.current.play();
      } else {
        // Stop all other audio
        Object.values(audioRefs.current).forEach(audio => {
          audio.pause();
          audio.currentTime = 0;
        });
        if (generatedMixAudioRef.current) {
          generatedMixAudioRef.current.pause();
          generatedMixAudioRef.current.currentTime = 0;
        }

        // Find the file and play it
        const file = selectedFiles.find(f => f.name === currentlyPlaying);
        if (file && !audioRefs.current[file.name]) {
          const audio = new Audio(URL.createObjectURL(file));
          audio.addEventListener('ended', () => {
            setIsPlaying(false);
            setCurrentlyPlaying(null);
            setAudioProgress(prev => ({
              ...prev,
              [file.name]: 0
            }));
          });
          audio.addEventListener('loadedmetadata', () => {
            setAudioDurations(prev => ({
              ...prev,
              [file.name]: audio.duration
            }));
          });
          audioRefs.current[file.name] = audio;
        }
        if (audioRefs.current[currentlyPlaying]) {
          audioRefs.current[currentlyPlaying].play();
        }
      }
    } else {
      // Pause all audio
      Object.values(audioRefs.current).forEach(audio => {
        audio.pause();
      });
      if (generatedMixAudioRef.current) {
        generatedMixAudioRef.current.pause();
      }
    }

    // Cleanup on unmount
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      const currentAudioRefs = audioRefs.current;
      Object.values(currentAudioRefs).forEach(audio => {
        audio.pause();
        URL.revokeObjectURL(audio.src);
      });
      if (generatedMixAudioRef.current) {
        generatedMixAudioRef.current.pause();
        URL.revokeObjectURL(generatedMixAudioRef.current.src);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentlyPlaying, isPlaying, selectedFiles, generatedMix]);

  // AI Analysis function
  const analyzeTracksWithAI = async () => {
    if (selectedFiles.length === 0) return;
    
    setIsAnalyzing(true);
    setAiError(null);
    
    try {
      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append('files', file);
      });
      // Include mixing mode for mode-aware suggestions
      formData.append('mixing_mode', mixSettings.mode || 'beat');
      
      const response = await apiService.analyzeTracksForMixing(formData);
      setAiAnalysis(response);
    } catch (err) {
      console.error('AI analysis error:', err);
      setAiError('Failed to analyze tracks. AI suggestions unavailable.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Auto-analyze tracks when files change or mixing mode changes
  useEffect(() => {
    if (selectedFiles.length > 0) {
      analyzeTracksWithAI();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFiles.length, mixSettings.mode]);

  const onDrop = (acceptedFiles: File[]) => {
    const newFiles: File[] = [];
    acceptedFiles.forEach(file => {
      if (selectedFiles.length + newFiles.length < 5) {
        addSelectedFile(file);
        newFiles.push(file);
        // Get audio duration
        const audio = new Audio(URL.createObjectURL(file));
        audio.addEventListener('loadedmetadata', () => {
          setAudioDurations(prev => ({
            ...prev,
            [file.name]: audio.duration
          }));
          URL.revokeObjectURL(audio.src);
        });
      }
    });
    setError(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.wav', '.mp3', '.flac', '.ogg']
    },
    multiple: true,
    disabled: isProcessing
  });

  const handleGenerateMix = async () => {
    if (selectedFiles.length < 2) {
      setError('Please select at least 2 audio files to mix');
      return;
    }

    setProcessing(true);
    setError(null);
    setMixMetadata(null);
    setPostMixExplanation(null); // Reset post-mix explanation

    try {
      // Prepare settings with proper field names for backend
      const backendSettings = {
        mode: mixSettings.mode || 'manual',
        tempo_sync: mixSettings.tempoSync,
        key_match: mixSettings.keyCompatibility,
        energy_match: mixSettings.energyMatching,
        transition_style: mixSettings.transitionStyle,
        remix_intensity: mixSettings.remixIntensity || 0.5,
        target_bpm: mixSettings.targetBpm,
        high_quality: settings.highQualityProcessing // Use settings from Settings page
      };

      const result = await apiService.generateMix(selectedFiles, backendSettings);
      setGeneratedMix(result.blob);
      
      if (result.metadata) {
        setMixMetadata(result.metadata);
        console.log('Mix metadata:', result.metadata);
        console.log('AI explanation field exists?', 'ai_explanation' in result.metadata);
        console.log('AI explanation value:', result.metadata.ai_explanation);
        
        // Extract AI explanation from metadata
        if (result.metadata.ai_explanation) {
          setPostMixExplanation(result.metadata.ai_explanation);
          console.log('✅ Post-mix AI explanation received:', result.metadata.ai_explanation.substring(0, 100) + '...');
        } else {
          console.log('⚠️ No ai_explanation in metadata');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Mix generation failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadMix = () => {
    if (!generatedMix) return;

    const url = URL.createObjectURL(generatedMix);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aurythm_mix.wav';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePlayAudio = (file: File, filename: string) => {
    if (currentlyPlaying === filename && isPlaying) {
      // Pause current audio
      setIsPlaying(false);
    } else {
      // Play new audio
      setCurrentlyPlaying(filename);
      setIsPlaying(true);
    }
  };

  const handlePlayGeneratedMix = () => {
    if (currentlyPlaying === 'generated-mix' && isPlaying) {
      // Pause current audio
      setIsPlaying(false);
    } else {
      // Play generated mix
      setCurrentlyPlaying('generated-mix');
      setIsPlaying(true);
    }
  };

  const handleSeek = (filename: string, value: number) => {
    const audio = audioRefs.current[filename];
    if (audio && audioDurations[filename]) {
      const newTime = (value / 100) * audioDurations[filename];
      audio.currentTime = newTime;
      setAudioProgress(prev => ({
        ...prev,
        [filename]: value
      }));
    }
  };

  const handleSeekGeneratedMix = (value: number) => {
    if (generatedMixAudioRef.current && generatedMixDuration) {
      const newTime = (value / 100) * generatedMixDuration;
      generatedMixAudioRef.current.currentTime = newTime;
      setGeneratedMixProgress(value);
    }
  };

  const formatTime = (seconds: number): string => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartNewMix = () => {
    // Stop all audio playback first
    setIsPlaying(false);
    setCurrentlyPlaying(null);
    
    // Clean up audio refs safely
    try {
      if (generatedMixAudioRef.current) {
        generatedMixAudioRef.current.pause();
        generatedMixAudioRef.current.src = '';
        generatedMixAudioRef.current = null;
      }
      
      Object.values(audioRefs.current).forEach(audio => {
        try {
          audio.pause();
          audio.src = '';
        } catch (e) {
          // Ignore cleanup errors
        }
      });
      audioRefs.current = {};
    } catch (e) {
      console.error('Error cleaning up audio:', e);
    }
    
    // Clear all state
    setGeneratedMix(null);
    setMixMetadata(null);
    setGeneratedMixDuration(0);
    setGeneratedMixProgress(0);
    setAudioDurations({});
    setAudioProgress({});
    setError(null);
    
    // Clear AI analysis
    setAiAnalysis(null);
    setAiError(null);
    
    // Clear selected files using UIState method
    // Remove files in reverse order to avoid index issues
    const fileCount = selectedFiles.length;
    for (let i = fileCount - 1; i >= 0; i--) {
      removeSelectedFile(i);
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const transitionStyles = [
    { value: 'smooth', label: 'Smooth Fade' },
    { value: 'quick', label: 'Quick Transition' },
    { value: 'linear', label: 'Linear Fade' }
  ];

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
        AI-Powered Mixing
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={4}>
        {/* File Upload Section */}
        <Grid item xs={12} lg={8}>
          <Card
            sx={{
              border: `2px dashed ${isDragActive ? theme.palette.primary.main : alpha(theme.palette.divider, 0.5)}`,
              borderRadius: 3,
              transition: 'all 0.3s ease',
              background: isDragActive ? alpha(theme.palette.primary.main, 0.05) : 'transparent',
              minHeight: 300
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                <UploadIcon />
                Select Audio Files
              </Typography>

              <input {...getInputProps()} />
              <Box
                {...getRootProps()}
                sx={{
                  cursor: isProcessing ? 'not-allowed' : 'pointer',
                  p: 4,
                  borderRadius: 2,
                  textAlign: 'center',
                  transition: 'all 0.3s ease',
                  border: `1px solid ${alpha(theme.palette.divider, 0.3)}`,
                  backgroundColor: alpha(theme.palette.background.default, 0.5)
                }}
              >
                <MixingIcon sx={{ fontSize: 48, color: theme.palette.primary.main, mb: 2 }} />
                <Typography variant="h6" sx={{ mb: 1 }}>
                  {isDragActive ? 'Drop your audio files here' : 'Drag & drop audio files'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Or click to browse • Up to 5 files • WAV, MP3, FLAC, OGG
                </Typography>
              </Box>

              {/* Selected Files */}
              {selectedFiles.length > 0 && (
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Selected Files ({selectedFiles.length}/5)
                  </Typography>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {selectedFiles.map((file, index) => {
                      const duration = audioDurations[file.name] || 0;
                      const progress = audioProgress[file.name] || 0;
                      const isPlayingThis = currentlyPlaying === file.name && isPlaying;
                      const currentTime = isPlayingThis && audioRefs.current[file.name]
                        ? audioRefs.current[file.name].currentTime
                        : 0;

                      return (
                        <Box
                          key={index}
                          sx={{
                            p: 2,
                            border: `1px solid ${alpha(theme.palette.divider, 0.3)}`,
                            borderRadius: 2,
                            backgroundColor: alpha(theme.palette.background.default, 0.5)
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                                {file.name}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                                <Typography variant="body2" color="text.secondary">
                                  {(file.size / 1024 / 1024).toFixed(1)}MB
                                </Typography>
                                {duration > 0 && (
                                  <>
                                    <Typography variant="body2" color="text.secondary">•</Typography>
                                    <TimeIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                                    <Typography variant="body2" color="text.secondary">
                                      {formatTime(duration)}
                                    </Typography>
                                  </>
                                )}
                              </Box>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <IconButton
                                onClick={() => handlePlayAudio(file, file.name)}
                                disabled={isProcessing}
                                sx={{
                                  color: isPlayingThis
                                    ? theme.palette.primary.main
                                    : theme.palette.text.secondary,
                                  '&:hover': {
                                    color: theme.palette.primary.main
                                  }
                                }}
                              >
                                {isPlayingThis ? <PauseIcon /> : <PlayArrowIcon />}
                              </IconButton>
                              <IconButton
                                onClick={() => removeSelectedFile(index)}
                                disabled={isProcessing}
                                sx={{
                                  color: theme.palette.error.main,
                                  '&:hover': {
                                    backgroundColor: alpha(theme.palette.error.main, 0.1)
                                  }
                                }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Box>
                          </Box>

                          {/* Progress Bar and Time Control */}
                          {duration > 0 && (
                            <Box sx={{ mt: 1.5 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ minWidth: 40 }}>
                                  {formatTime(currentTime)}
                                </Typography>
                                <Slider
                                  size="small"
                                  value={progress}
                                  onChange={(_, value) => handleSeek(file.name, value as number)}
                                  disabled={!audioRefs.current[file.name]}
                                  sx={{
                                    flex: 1,
                                    color: theme.palette.primary.main,
                                    '& .MuiSlider-thumb': {
                                      width: 12,
                                      height: 12,
                                      '&:hover, &.Mui-focusVisible': {
                                        boxShadow: `0px 0px 0px 8px ${alpha(theme.palette.primary.main, 0.16)}`
                                      }
                                    }
                                  }}
                                />
                                <Typography variant="caption" color="text.secondary" sx={{ minWidth: 40, textAlign: 'right' }}>
                                  {formatTime(duration)}
                                </Typography>
                              </Box>
                            </Box>
                          )}
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Settings Panel */}
        <Grid item xs={12} lg={4}>
          <BeatMixingControls
            settings={beatMixingSettings}
            onChange={handleSettingsChange}
            disabled={isProcessing}
          />
        </Grid>

        {/* AI Music Assistant */}
        <Grid item xs={12}>
          <AIMusicAssistant
            analysis={aiAnalysis}
            isAnalyzing={isAnalyzing}
            error={aiError}
          />
        </Grid>

        {/* Generate Mix Button */}
        <Grid item xs={12}>
          <Box sx={{ textAlign: 'center' }}>
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayIcon />}
              onClick={handleGenerateMix}
              disabled={isProcessing || selectedFiles.length < 2}
              sx={{
                px: 8,
                py: 2,
                borderRadius: 3,
                fontWeight: 600,
                fontSize: '1.2rem',
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.4)}`
                },
                '&:disabled': {
                  background: theme.palette.grey[400],
                  transform: 'none'
                },
                transition: 'all 0.3s ease'
              }}
            >
              {isProcessing ? 'Generating Mix...' : 'Generate AI Mix'}
            </Button>

            {selectedFiles.length < 2 && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Select at least 2 audio files to create a mix
              </Typography>
            )}
          </Box>
        </Grid>

        {/* Generated Mix */}
        {generatedMix && (
          <Grid item xs={12}>
            <Card
              sx={{
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)} 0%, ${alpha(theme.palette.success.main, 0.05)} 100%)`,
                border: `1px solid ${alpha(theme.palette.success.main, 0.3)}`
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box sx={{ textAlign: 'center', mb: 3 }}>
                  <Typography variant="h5" sx={{ mb: 2, fontWeight: 600, color: theme.palette.success.main }}>
                    🎉 Mix Generated Successfully!
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 1 }}>
                    Your AI-powered mix is ready for download
                  </Typography>
                  {generatedMixDuration > 0 && (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mt: 1 }}>
                      <TimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Duration: {formatTime(generatedMixDuration)}
                      </Typography>
                    </Box>
                  )}
                </Box>

                {/* Progress Bar for Generated Mix */}
                {generatedMixDuration > 0 && (
                  <Box sx={{ mb: 3, px: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ minWidth: 45 }}>
                        {formatTime(generatedMixAudioRef.current?.currentTime || 0)}
                      </Typography>
                      <Slider
                        size="small"
                        value={generatedMixProgress}
                        onChange={(_, value) => handleSeekGeneratedMix(value as number)}
                        disabled={!generatedMixAudioRef.current}
                        sx={{
                          flex: 1,
                          color: theme.palette.success.main,
                          '& .MuiSlider-thumb': {
                            width: 14,
                            height: 14,
                            '&:hover, &.Mui-focusVisible': {
                              boxShadow: `0px 0px 0px 8px ${alpha(theme.palette.success.main, 0.16)}`
                            }
                          },
                          '& .MuiSlider-track': {
                            height: 4
                          },
                          '& .MuiSlider-rail': {
                            height: 4
                          }
                        }}
                      />
                      <Typography variant="caption" color="text.secondary" sx={{ minWidth: 45, textAlign: 'right' }}>
                        {formatTime(generatedMixDuration)}
                      </Typography>
                    </Box>
                  </Box>
                )}

                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Button
                    variant="outlined"
                    startIcon={currentlyPlaying === 'generated-mix' && isPlaying ? <PauseIcon /> : <PlayArrowIcon />}
                    onClick={handlePlayGeneratedMix}
                    sx={{
                      borderColor: theme.palette.success.main,
                      color: theme.palette.success.main,
                      '&:hover': {
                        borderColor: theme.palette.success.dark,
                        backgroundColor: alpha(theme.palette.success.main, 0.1),
                        transform: 'translateY(-2px)'
                      },
                      transition: 'all 0.3s ease'
                    }}
                  >
                    {currentlyPlaying === 'generated-mix' && isPlaying ? 'Pause' : 'Play'} Mix
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<DownloadIcon />}
                    onClick={handleDownloadMix}
                    sx={{
                      backgroundColor: theme.palette.success.main,
                      '&:hover': {
                        backgroundColor: theme.palette.success.dark,
                        transform: 'translateY(-2px)'
                      },
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Download Mix
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={handleStartNewMix}
                    sx={{
                      borderColor: theme.palette.primary.main,
                      color: theme.palette.primary.main,
                      '&:hover': {
                        borderColor: theme.palette.primary.dark,
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        transform: 'translateY(-2px)'
                      },
                      transition: 'all 0.3s ease'
                    }}
                  >
                    Generate Another Mix
                  </Button>
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                  Tip: Clear files and upload new tracks to create a completely fresh mix
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Post-Mix AI Explanation - RIGHT AFTER GENERATE MIX */}
        {postMixExplanation && (
          <Grid item xs={12}>
            <Card
              sx={{
                borderRadius: 3,
                background: `linear-gradient(135deg, ${alpha(theme.palette.info.main, 0.1)} 0%, ${alpha(theme.palette.info.main, 0.05)} 100%)`,
                border: `1px solid ${alpha(theme.palette.info.main, 0.3)}`
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Typography 
                  variant="h5" 
                  sx={{ 
                    mb: 3, 
                    fontWeight: 600, 
                    color: theme.palette.info.main,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}
                >
                  🎵 Aurythm AI Mix Analysis
                </Typography>
                <Box 
                  sx={{ 
                    whiteSpace: 'pre-wrap', 
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                    lineHeight: 1.8,
                    color: 'text.primary',
                    '& p': { mb: 2 }
                  }}
                >
                  <Typography variant="body1" component="div">
                    {postMixExplanation.split('\n').map((line, idx) => {
                      // Check if line is a header (contains **text**)
                      if (line.includes('**')) {
                        const parts = line.split('**');
                        return (
                          <Typography 
                            key={idx} 
                            variant="h6" 
                            sx={{ 
                              mt: idx > 0 ? 3 : 0, 
                              mb: 1.5, 
                              fontWeight: 600,
                              color: theme.palette.info.main
                            }}
                          >
                            {parts[1] || parts[0]}
                          </Typography>
                        );
                      }
                      // Check if line starts with - (list item)
                      if (line.trim().startsWith('-')) {
                        return (
                          <Box key={idx} sx={{ display: 'flex', gap: 1, ml: 2, mb: 1 }}>
                            <Typography variant="body2" sx={{ color: theme.palette.info.main }}>•</Typography>
                            <Typography variant="body2">{line.trim().substring(1).trim()}</Typography>
                          </Box>
                        );
                      }
                      // Regular paragraph
                      return line.trim() ? (
                        <Typography key={idx} variant="body2" sx={{ mb: 1 }}>
                          {line}
                        </Typography>
                      ) : null;
                    })}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Mix Analysis Visualization */}
        {mixMetadata && (
          <Grid item xs={12}>
            <BeatGridVisualization metadata={mixMetadata} />
          </Grid>
        )}
      </Grid>
    </Container>
  );
};