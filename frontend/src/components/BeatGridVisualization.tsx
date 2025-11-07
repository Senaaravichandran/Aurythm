import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  useTheme,
  alpha
} from '@mui/material';
import {
  MusicNote as KeyIcon,
  Speed as BPMIcon,
  Bolt as EnergyIcon,
  Timeline as BeatsIcon
} from '@mui/icons-material';

export interface MixMetadata {
  mode: 'manual' | 'beat';
  final_bpm?: number;
  final_key?: string;
  final_scale?: string;
  energy?: number;
  transition_points?: Array<{
    time: number;
    from_track: number;
    to_track: number;
  }>;
  num_tracks?: number;
  remix_intensity?: number;
  key_matched?: boolean;
  energy_matched?: boolean;
  track_analysis?: Array<{
    tempo: number;
    key: string;
    scale: string;
    energy: number;
  }>;
}

interface BeatGridVisualizationProps {
  metadata: MixMetadata | null;
  audioDuration?: number;
}

export const BeatGridVisualization: React.FC<BeatGridVisualizationProps> = ({
  metadata,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  audioDuration
}) => {
  const theme = useTheme();

  if (!metadata) {
    return null;
  }

  const isBeatMode = metadata.mode === 'beat';

  return (
    <Card
      sx={{
        borderRadius: 3,
        background: alpha(theme.palette.background.paper, 0.8),
        backdropFilter: 'blur(10px)'
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
          <BeatsIcon />
          Mix Analysis
          <Chip
            label={metadata.mode.toUpperCase()}
            size="small"
            color={isBeatMode ? 'secondary' : 'default'}
            sx={{ ml: 1 }}
          />
        </Typography>

        {/* Key Metrics */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
          {metadata.final_bpm && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 2,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BPMIcon sx={{ color: theme.palette.primary.main }} />
                <Typography variant="body2" fontWeight={500}>
                  Final BPM
                </Typography>
              </Box>
              <Typography variant="h6" fontWeight={700}>
                {Math.round(metadata.final_bpm)}
              </Typography>
            </Box>
          )}

          {metadata.final_key && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 2,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                border: `1px solid ${alpha(theme.palette.secondary.main, 0.3)}`
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <KeyIcon sx={{ color: theme.palette.secondary.main }} />
                <Typography variant="body2" fontWeight={500}>
                  Musical Key
                </Typography>
              </Box>
              <Typography variant="h6" fontWeight={700}>
                {metadata.final_key} {metadata.final_scale}
              </Typography>
            </Box>
          )}

          {metadata.energy !== undefined && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: 2,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.success.main, 0.1),
                border: `1px solid ${alpha(theme.palette.success.main, 0.3)}`
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <EnergyIcon sx={{ color: theme.palette.success.main }} />
                <Typography variant="body2" fontWeight={500}>
                  Energy Level
                </Typography>
              </Box>
              <Typography variant="h6" fontWeight={700}>
                {(metadata.energy * 100).toFixed(1)}%
              </Typography>
            </Box>
          )}
        </Box>

        {/* Transition Points (Beat Mode Only) */}
        {isBeatMode && metadata.transition_points && metadata.transition_points.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Transition Points
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {metadata.transition_points.map((point, index) => (
                <Box
                  key={index}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 1.5,
                    borderRadius: 1,
                    backgroundColor: alpha(theme.palette.background.default, 0.5),
                    border: `1px solid ${alpha(theme.palette.divider, 0.2)}`
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Track {point.from_track + 1} → Track {point.to_track + 1}
                  </Typography>
                  <Typography variant="body2" fontWeight={500}>
                    {point.time.toFixed(2)}s
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Track Analysis (Beat Mode Only) */}
        {isBeatMode && metadata.track_analysis && metadata.track_analysis.length > 0 && (
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Individual Tracks
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {metadata.track_analysis.map((track, index) => (
                <Box
                  key={index}
                  sx={{
                    p: 1.5,
                    borderRadius: 1,
                    backgroundColor: alpha(theme.palette.background.default, 0.5),
                    border: `1px solid ${alpha(theme.palette.divider, 0.2)}`
                  }}
                >
                  <Typography variant="body2" fontWeight={500} sx={{ mb: 0.5 }}>
                    Track {index + 1}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    <Chip
                      label={`${Math.round(track.tempo)} BPM`}
                      size="small"
                      icon={<BPMIcon />}
                    />
                    <Chip
                      label={`${track.key} ${track.scale}`}
                      size="small"
                      icon={<KeyIcon />}
                    />
                    <Chip
                      label={`${(track.energy * 100).toFixed(0)}% energy`}
                      size="small"
                      icon={<EnergyIcon />}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Additional Info */}
        {isBeatMode && (
          <Box
            sx={{
              mt: 3,
              p: 2,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.info.main, 0.1),
              border: `1px solid ${alpha(theme.palette.info.main, 0.3)}`
            }}
          >
            <Typography variant="caption" color="text.secondary">
              🎧 Beat Mixing applied:{' '}
              {metadata.key_matched && 'Key matching • '}
              {metadata.energy_matched && 'Energy normalization • '}
              {metadata.remix_intensity && metadata.remix_intensity > 0.6 && 'Creative remix effects'}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
