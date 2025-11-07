import React from 'react';
import { Box, Fade, CircularProgress } from '@mui/material';
import { useNavigation, ViewType } from './NavigationContext';
import { DashboardView } from '../views/DashboardView';
import { AnalysisView } from '../views/AnalysisView';
import { MixingView } from '../views/MixingView';
import { SettingsView } from '../views/SettingsView';
import { MusicChat } from '../components/MusicChat';

interface ViewComponentProps {
  [key: string]: unknown;
}

const viewComponents: Record<ViewType, React.ComponentType<ViewComponentProps>> = {
  dashboard: DashboardView,
  analysis: AnalysisView,
  mixing: MixingView,
  settings: SettingsView,
  musicChat: MusicChat,
};

export const ViewRouter: React.FC = () => {
  const { state } = useNavigation();

  const renderCurrentView = () => {
    const ViewComponent = viewComponents[state.currentView];

    if (!ViewComponent) {
      console.error(`View component not found for: ${state.currentView}`);
      return <DashboardView />;
    }

    return <ViewComponent {...state.viewParams} />;
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {state.isTransitioning && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            zIndex: 1000,
          }}
        >
          <CircularProgress size={40} />
        </Box>
      )}

      <Fade in={!state.isTransitioning} timeout={300}>
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {renderCurrentView()}
        </Box>
      </Fade>
    </Box>
  );
};