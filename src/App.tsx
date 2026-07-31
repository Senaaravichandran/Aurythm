import React, { useMemo, useEffect, useState } from 'react';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { NavigationProvider } from './navigation/NavigationProvider';
import { NavigationBar } from './navigation/NavigationBar';
import { ViewRouter } from './navigation/ViewRouter';
import { useAppSettings } from './hooks/useAppSettings';

function App(): JSX.Element {
  const { settings } = useAppSettings();
  const [themeKey, setThemeKey] = useState(0);

  // Force theme update when dark mode changes
  useEffect(() => {
    console.log('🎨 Dark mode changed to:', settings.darkMode);
    setThemeKey(prev => prev + 1);
  }, [settings.darkMode]);

  // Create theme dynamically based on dark mode setting
  const theme = useMemo(() => createTheme({
    palette: {
        mode: settings.darkMode ? 'dark' : 'light',
        primary: {
          main: '#6366f1', // Indigo
          light: '#818cf8',
          dark: '#4f46e5',
        },
        secondary: {
          main: '#ec4899', // Pink
          light: '#f472b6',
          dark: '#db2777',
        },
        background: settings.darkMode ? {
          default: '#0f172a', // Dark slate
          paper: '#1e293b',
        } : {
          default: '#f8fafc',
          paper: '#ffffff',
        },
        success: {
          main: '#10b981', // Emerald
        },
        warning: {
          main: '#f59e0b', // Amber
        },
        error: {
          main: '#ef4444', // Red
        },
      },
      typography: {
      fontFamily: [
        'Inter',
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'Arial',
        'sans-serif',
      ].join(','),
      h1: {
        fontWeight: 800,
        letterSpacing: '-0.025em',
      },
      h2: {
        fontWeight: 700,
        letterSpacing: '-0.025em',
      },
      h3: {
        fontWeight: 700,
        letterSpacing: '-0.025em',
      },
      h4: {
        fontWeight: 600,
        letterSpacing: '-0.025em',
      },
      h5: {
        fontWeight: 600,
        letterSpacing: '-0.025em',
      },
      h6: {
        fontWeight: 600,
        letterSpacing: '-0.025em',
      },
      button: {
        fontWeight: 600,
        textTransform: 'none',
      },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            padding: '8px 16px',
            fontSize: '0.875rem',
            fontWeight: 600,
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            },
          },
          contained: {
            '&:hover': {
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.2)',
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            boxShadow: settings.darkMode 
              ? '0 4px 20px rgba(0, 0, 0, 0.3)'
              : '0 4px 20px rgba(0, 0, 0, 0.08)',
            border: settings.darkMode
              ? '1px solid rgba(255, 255, 255, 0.1)'
              : '1px solid rgba(0, 0, 0, 0.06)',
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
    },
  }), [settings.darkMode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline key={themeKey} />
      <NavigationProvider>
        <div style={{ minHeight: '100vh', backgroundColor: theme.palette.background.default }}>
          <NavigationBar />
          <ViewRouter />
        </div>
      </NavigationProvider>
    </ThemeProvider>
  );
}

export default App; 