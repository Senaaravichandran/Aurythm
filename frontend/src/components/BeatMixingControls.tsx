import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Switch,
  Slider,
  Select,
  MenuItem,
  TextField,
  Divider,
  useTheme,
  alpha,
  Chip
} from '@mui/material';
import {
  MusicNote as ManualIcon,
  AutoAwesome as BeatIcon
} from '@mui/icons-material';

export interface MixSettings {
  mode: 'manual' | 'beat';
  tempo_sync: boolean;
  key_match: boolean;
  energy_match: boolean;
  transition_style: 'smooth' | 'quick' | 'linear';
  remix_intensity: number;
  target_bpm: number | null;
}

interface BeatMixingControlsProps {
  settings: MixSettings;
  onChange: (settings: MixSettings) => void;
  disabled?: boolean;
}

export const BeatMixingControls: React.FC<BeatMixingControlsProps> = ({
  settings,
  onChange,
  disabled = false
}) => {
  const theme = useTheme();

  const handleModeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      ...settings,
      mode: event.target.value as 'manual' | 'beat'
    });
  };

  const handleToggle = (field: keyof MixSettings) => (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      ...settings,
      [field]: event.target.checked
    });
  };

  const handleSliderChange = (field: keyof MixSettings) => (event: Event, value: number | number[]) => {
    onChange({
      ...settings,
      [field]: value as number
    });
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSelectChange = (field: keyof MixSettings) => (event: any) => {
    onChange({
      ...settings,
      [field]: event.target.value
    });
  };

  const handleBPMChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value === '' ? null : Number(event.target.value);
    onChange({
      ...settings,
      target_bpm: value
    });
  };

  return (
    <Card
      sx={{
        borderRadius: 3,
        background: alpha(theme.palette.background.paper, 0.8),
        backdropFilter: 'blur(10px)'
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
          <BeatIcon />
          Mix Settings
        </Typography>

        {/* Mixing Mode Selection */}
        <FormControl component="fieldset" fullWidth sx={{ mb: 3 }}>
          <FormLabel component="legend" sx={{ mb: 1, fontWeight: 500 }}>
            Mixing Mode
          </FormLabel>
          <RadioGroup value={settings.mode} onChange={handleModeChange}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Card
                sx={{
                  border: `2px solid ${settings.mode === 'manual' ? theme.palette.primary.main : alpha(theme.palette.divider, 0.3)}`,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  opacity: disabled ? 0.5 : 1
                }}
              >
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <FormControlLabel
                    value="manual"
                    control={<Radio disabled={disabled} />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ManualIcon />
                        <Box>
                          <Typography variant="body1" fontWeight={500}>
                            Manual Mixing
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Static crossfade transitions with tempo sync
                          </Typography>
                        </Box>
                      </Box>
                    }
                    sx={{ m: 0, width: '100%' }}
                  />
                </CardContent>
              </Card>

              <Card
                sx={{
                  border: `2px solid ${settings.mode === 'beat' ? theme.palette.primary.main : alpha(theme.palette.divider, 0.3)}`,
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  cursor: disabled ? 'not-allowed' : 'pointer',
                  opacity: disabled ? 0.5 : 1
                }}
              >
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <FormControlLabel
                    value="beat"
                    control={<Radio disabled={disabled} />}
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BeatIcon sx={{ color: theme.palette.secondary.main }} />
                        <Box>
                          <Typography variant="body1" fontWeight={500}>
                            Beat Mixing
                            <Chip
                              label="AI"
                              size="small"
                              color="secondary"
                              sx={{ ml: 1, height: 20, fontSize: '0.7rem' }}
                            />
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Intelligent beat-aware remixing with key matching
                          </Typography>
                        </Box>
                      </Box>
                    }
                    sx={{ m: 0, width: '100%' }}
                  />
                </CardContent>
              </Card>
            </Box>
          </RadioGroup>
        </FormControl>

        <Divider sx={{ my: 3 }} />

        {/* Manual Mode Settings */}
        {settings.mode === 'manual' && (
          <Box>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <FormLabel sx={{ mb: 1, fontWeight: 500 }}>Transition Style</FormLabel>
              <Select
                value={settings.transition_style}
                onChange={handleSelectChange('transition_style')}
                disabled={disabled}
                size="small"
              >
                <MenuItem value="smooth">Smooth Fade</MenuItem>
                <MenuItem value="quick">Quick Fade</MenuItem>
                <MenuItem value="linear">Linear Fade</MenuItem>
              </Select>
            </FormControl>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <FormLabel sx={{ fontWeight: 500 }}>Tempo Sync</FormLabel>
              <Switch
                checked={settings.tempo_sync}
                onChange={handleToggle('tempo_sync')}
                disabled={disabled}
              />
            </Box>
          </Box>
        )}

        {/* Beat Mode Settings */}
        {settings.mode === 'beat' && (
          <Box>
            {/* Target BPM */}
            <FormControl fullWidth sx={{ mb: 3 }}>
              <FormLabel sx={{ mb: 1, fontWeight: 500 }}>
                Target BPM (leave empty for auto)
              </FormLabel>
              <TextField
                type="number"
                value={settings.target_bpm === null ? '' : settings.target_bpm}
                onChange={handleBPMChange}
                disabled={disabled}
                placeholder="Auto-detect"
                size="small"
                inputProps={{ min: 60, max: 200, step: 1 }}
              />
            </FormControl>

            {/* Remix Intensity */}
            <FormControl fullWidth sx={{ mb: 3 }}>
              <FormLabel sx={{ mb: 1, fontWeight: 500 }}>
                Remix Intensity: {Math.round(settings.remix_intensity * 100)}%
              </FormLabel>
              <Slider
                value={settings.remix_intensity}
                onChange={handleSliderChange('remix_intensity')}
                disabled={disabled}
                min={0}
                max={1}
                step={0.1}
                marks={[
                  { value: 0, label: 'Subtle' },
                  { value: 0.5, label: 'Medium' },
                  { value: 1, label: 'Intense' }
                ]}
                sx={{
                  '& .MuiSlider-markLabel': {
                    fontSize: '0.75rem'
                  }
                }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                {settings.remix_intensity > 0.6
                  ? 'High intensity: includes stutters, reverse slices, and beat loops'
                  : settings.remix_intensity > 0.3
                  ? 'Medium intensity: includes subtle beat loops'
                  : 'Low intensity: smooth beat-aligned transitions'}
              </Typography>
            </FormControl>

            <Divider sx={{ my: 2 }} />

            {/* Advanced Toggles */}
            <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
              Advanced Options
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box>
                <FormLabel sx={{ fontWeight: 500 }}>Key Matching</FormLabel>
                <Typography variant="caption" color="text.secondary" display="block">
                  Pitch-shift tracks for harmonic blending
                </Typography>
              </Box>
              <Switch
                checked={settings.key_match}
                onChange={handleToggle('key_match')}
                disabled={disabled}
              />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box>
                <FormLabel sx={{ fontWeight: 500 }}>Energy Matching</FormLabel>
                <Typography variant="caption" color="text.secondary" display="block">
                  Normalize volume levels across tracks
                </Typography>
              </Box>
              <Switch
                checked={settings.energy_match}
                onChange={handleToggle('energy_match')}
                disabled={disabled}
              />
            </Box>
          </Box>
        )}

        {/* Info Box */}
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
            {settings.mode === 'manual'
              ? '💡 Manual mode applies simple crossfade transitions with optional tempo synchronization.'
              : '🎧 Beat Mixing uses AI to analyze beats, keys, and energy to create intelligent DJ-style transitions.'}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
};
