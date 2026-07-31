import React, { useState } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  useTheme,
  alpha,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Snackbar
} from '@mui/material';
import { Settings as SettingsIcon } from '@mui/icons-material';
import { useAppSettings, AppSettings } from '../hooks/useAppSettings';

export const SettingsView: React.FC = () => {
  const theme = useTheme();
  const [showSaved, setShowSaved] = useState(false);
  const { settings, updateSetting } = useAppSettings();

  const handleToggle = (key: keyof AppSettings) => (event: React.ChangeEvent<HTMLInputElement>) => {
    updateSetting(key, event.target.checked);
    setShowSaved(true);
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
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
        Settings
      </Typography>
      
      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" sx={{ mb: 3, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
            <SettingsIcon />
            Application Settings
          </Typography>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControlLabel
              control={
                <Switch 
                  checked={settings.darkMode}
                  onChange={handleToggle('darkMode')}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography sx={{ fontWeight: 500 }}>Enable dark mode</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {settings.darkMode ? '✓ Dark mode is active' : 'Switch to dark theme'}
                  </Typography>
                </Box>
              }
            />

            <Divider />

            <FormControlLabel
              control={
                <Switch 
                  checked={settings.autoSaveAnalysis}
                  onChange={handleToggle('autoSaveAnalysis')}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography sx={{ fontWeight: 500 }}>Auto-save analysis results</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {settings.autoSaveAnalysis ? '✓ Analysis results will be saved automatically' : 'Manual save only'}
                  </Typography>
                </Box>
              }
            />

            <Divider />

            <FormControlLabel
              control={
                <Switch 
                  checked={settings.highQualityProcessing}
                  onChange={handleToggle('highQualityProcessing')}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography sx={{ fontWeight: 500 }}>Enable high-quality processing</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {settings.highQualityProcessing ? '✓ Using maximum quality (slower but better)' : 'Standard quality (faster)'}
                  </Typography>
                </Box>
              }
            />

            <Divider />

            <FormControlLabel
              control={
                <Switch 
                  checked={settings.betaFeatures}
                  onChange={handleToggle('betaFeatures')}
                  color="secondary"
                />
              }
              label={
                <Box>
                  <Typography sx={{ fontWeight: 500 }}>Enable beta features</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {settings.betaFeatures ? '⚠️ Experimental features enabled' : 'Stable features only'}
                  </Typography>
                </Box>
              }
            />
          </Box>

          <Snackbar
            open={showSaved}
            autoHideDuration={2000}
            onClose={() => setShowSaved(false)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          >
            <Alert severity="success" sx={{ width: '100%' }}>
              Settings saved automatically!
            </Alert>
          </Snackbar>

          <Box sx={{ mt: 4, p: 3, borderRadius: 2, bgcolor: alpha(theme.palette.info.main, 0.1) }}>
            <Typography variant="h6" sx={{ mb: 2, color: theme.palette.info.main }}>
              About AURYTHM
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Version:</strong> 1.0.0
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Author:</strong> Senaaravichandran A
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Repository:</strong> https://github.com/Senaaravichandran/Aurythm
            </Typography>
            <Typography variant="body2">
              <strong>Description:</strong> AI-Powered Music Analysis & Mixing Platform
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};