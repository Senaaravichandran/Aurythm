import React from 'react';
import { useNavigation, ViewType } from './NavigationContext';
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Button,
  Box,
  useTheme,
  alpha
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Analytics as AnalyticsIcon,
  QueueMusic as MixingIcon,
  Settings as SettingsIcon,
  ArrowBack as BackIcon,
  Chat as ChatIcon
} from '@mui/icons-material';

export const NavigationBar: React.FC = () => {
  const { state, navigate, goBack, canGoBack } = useNavigation();
  const theme = useTheme();

  const navigationItems: Array<{ key: ViewType; label: string; icon: React.ComponentType }> = [
    { key: 'dashboard', label: 'Dashboard', icon: DashboardIcon },
    { key: 'analysis', label: 'Analysis', icon: AnalyticsIcon },
    { key: 'mixing', label: 'Mixing', icon: MixingIcon },
    { key: 'musicChat', label: 'Music Chat', icon: ChatIcon },
    { key: 'settings', label: 'Settings', icon: SettingsIcon }
  ];

  return (
    <AppBar
      position="static"
      sx={{
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
        backdropFilter: 'blur(10px)',
        borderBottom: `1px solid ${alpha(theme.palette.common.white, 0.1)}`
      }}
    >
      <Toolbar>
        {canGoBack && (
          <IconButton
            color="inherit"
            onClick={goBack}
            sx={{ mr: 2 }}
          >
            <BackIcon />
          </IconButton>
        )}

        <Typography
          variant="h6"
          component="div"
          sx={{
            flexGrow: 1,
            fontWeight: 700,
            letterSpacing: 1,
            textTransform: 'uppercase'
          }}
        >
          AURYTHM
        </Typography>

        <Box sx={{ display: 'flex', gap: 1 }}>
          {navigationItems.map(({ key, label, icon: Icon }) => (
            <Button
              key={key}
              color="inherit"
              startIcon={<Icon />}
              onClick={() => navigate(key)}
              variant={state.currentView === key ? 'outlined' : 'text'}
              sx={{
                borderRadius: 2,
                px: 2,
                py: 1,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.common.white, 0.1)
                }
              }}
            >
              {label}
            </Button>
          ))}
        </Box>
      </Toolbar>
    </AppBar>
  );
};