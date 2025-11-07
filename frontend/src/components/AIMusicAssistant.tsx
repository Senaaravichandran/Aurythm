import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  useTheme,
  alpha,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Psychology as AIIcon,
  MusicNote as MusicIcon,
  TrendingUp as TrendingIcon,
  Lightbulb as IdeaIcon,
  Album as AlbumIcon,
  Tune as MixIcon
} from '@mui/icons-material';

interface TrackAnalysis {
  filename: string;
  technical: {
    bpm: number;
    key: string;
    scale: string;
    energy: number;
    brightness: number;
    percussion_level: number;
    harmonic_complexity: number;
  };
  ai_analysis: {
    genre: string;
    mood: string;
    mixing_suggestions: string[];
    similar_songs: string[];
  };
}

interface CollectiveSuggestions {
  overall_vibe: string;
  mixing_strategy: string;
  transition_recommendations: string[];
  suggested_additions: string[];
  potential_challenges: string[];
}

export interface AIMusicAnalysis {
  track_analyses: TrackAnalysis[];
  collective_suggestions: CollectiveSuggestions | null;
}

interface AIMusicAssistantProps {
  analysis: AIMusicAnalysis | null;
  isAnalyzing: boolean;
  error: string | null;
}

export const AIMusicAssistant: React.FC<AIMusicAssistantProps> = ({
  analysis,
  isAnalyzing,
  error
}) => {
  const theme = useTheme();

  if (isAnalyzing) {
    return (
      <Card
        sx={{
          borderRadius: 3,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
        }}
      >
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <CircularProgress size={40} sx={{ mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            Aurythm is analyzing your tracks...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Using AI to identify genres, moods, and create intelligent mixing suggestions
          </Typography>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ borderRadius: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!analysis || !analysis.track_analyses || analysis.track_analyses.length === 0) {
    return (
      <Card
        sx={{
          borderRadius: 3,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
          border: `1px dashed ${alpha(theme.palette.primary.main, 0.3)}`
        }}
      >
        <CardContent sx={{ p: 4, textAlign: 'center' }}>
          <AIIcon sx={{ fontSize: 48, color: theme.palette.primary.main, mb: 2 }} />
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            AI Music Assistant
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Upload audio files to get intelligent mixing suggestions from Aurythm
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      sx={{
        borderRadius: 3,
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
        border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
          <AIIcon sx={{ color: theme.palette.primary.main, fontSize: 28 }} />
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Aurythm&apos;s Suggestions
          </Typography>
        </Box>

        {/* Individual Track Analyses */}
        {analysis.track_analyses.map((track, index) => (
          <Box key={index} sx={{ mb: 3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5, display: 'flex', alignItems: 'center', gap: 1 }}>
              <MusicIcon sx={{ fontSize: 18, color: theme.palette.primary.main }} />
              {track.filename}
            </Typography>

            {/* Genre & Mood */}
            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
              <Chip
                label={`🎵 ${track.ai_analysis.genre}`}
                size="small"
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: theme.palette.primary.main,
                  fontWeight: 600
                }}
              />
              <Chip
                label={`💭 ${track.ai_analysis.mood}`}
                size="small"
                sx={{
                  bgcolor: alpha(theme.palette.secondary.main, 0.1),
                  color: theme.palette.secondary.main,
                  fontWeight: 600
                }}
              />
              <Chip
                label={`${track.technical.bpm.toFixed(0)} BPM`}
                size="small"
                variant="outlined"
              />
              <Chip
                label={`${track.technical.key} ${track.technical.scale}`}
                size="small"
                variant="outlined"
              />
            </Box>

            {/* Technical Stats */}
            <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
              <Typography variant="caption" color="text.secondary">
                Energy: {(track.technical.energy * 100).toFixed(0)}%
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Brightness: {(track.technical.brightness / 1000).toFixed(1)}k Hz
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Percussion: {(track.technical.percussion_level * 100).toFixed(0)}%
              </Typography>
            </Box>

            {/* Mixing Suggestions */}
            {track.ai_analysis?.mixing_suggestions && track.ai_analysis.mixing_suggestions.length > 0 && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <MixIcon sx={{ fontSize: 16 }} />
                  Mixing Tips:
                </Typography>
                <List dense sx={{ py: 0 }}>
                  {track.ai_analysis.mixing_suggestions.map((suggestion, i) => (
                    <ListItem key={i} sx={{ py: 0.5, px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <IdeaIcon sx={{ fontSize: 16, color: theme.palette.warning.main }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={suggestion}
                        primaryTypographyProps={{
                          variant: 'body2',
                          color: 'text.secondary'
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* Similar Songs */}
            {track.ai_analysis?.similar_songs && track.ai_analysis.similar_songs.length > 0 && (
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <AlbumIcon sx={{ fontSize: 16 }} />
                  Similar Songs:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {track.ai_analysis.similar_songs.map((song, i) => (
                    <Chip
                      key={i}
                      label={song}
                      size="small"
                      variant="outlined"
                      sx={{ fontSize: '0.75rem' }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {index < analysis.track_analyses.length - 1 && (
              <Divider sx={{ mt: 3 }} />
            )}
          </Box>
        ))}

        {/* Collective Suggestions */}
        {analysis.collective_suggestions && (
          <Box sx={{ mt: 4, pt: 3, borderTop: `2px solid ${alpha(theme.palette.divider, 0.5)}` }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
              <TrendingIcon sx={{ color: theme.palette.secondary.main }} />
              Mixing Strategy
            </Typography>

            {/* Overall Vibe */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                Overall Vibe:
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                &quot;{analysis.collective_suggestions.overall_vibe}&quot;
              </Typography>
            </Box>

            {/* Mixing Strategy */}
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                Recommended Approach:
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {analysis.collective_suggestions.mixing_strategy}
              </Typography>
            </Box>

            {/* Transition Recommendations */}
            {analysis.collective_suggestions?.transition_recommendations && analysis.collective_suggestions.transition_recommendations.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  Transition Tips:
                </Typography>
                <List dense sx={{ py: 0 }}>
                  {analysis.collective_suggestions.transition_recommendations.map((rec, i) => (
                    <ListItem key={i} sx={{ py: 0.5, px: 0 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <MixIcon sx={{ fontSize: 16, color: theme.palette.primary.main }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={rec}
                        primaryTypographyProps={{
                          variant: 'body2',
                          color: 'text.secondary'
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}

            {/* Suggested Additions */}
            {analysis.collective_suggestions?.suggested_additions && analysis.collective_suggestions.suggested_additions.length > 0 && (
              <Box sx={{ mb: 3 }}>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  💡 Suggested Additions:
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {analysis.collective_suggestions.suggested_additions.map((addition, i) => (
                    <Chip
                      key={i}
                      label={addition}
                      size="small"
                      sx={{
                        bgcolor: alpha(theme.palette.success.main, 0.1),
                        color: theme.palette.success.main
                      }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {/* Potential Challenges */}
            {analysis.collective_suggestions?.potential_challenges && analysis.collective_suggestions.potential_challenges.length > 0 && (
              <Box>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                  ⚠️ Potential Challenges:
                </Typography>
                <List dense sx={{ py: 0 }}>
                  {analysis.collective_suggestions.potential_challenges.map((challenge, i) => (
                    <ListItem key={i} sx={{ py: 0.5, px: 0 }}>
                      <ListItemText
                        primary={challenge}
                        primaryTypographyProps={{
                          variant: 'body2',
                          color: 'text.secondary',
                          fontStyle: 'italic'
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
