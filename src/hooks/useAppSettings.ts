import { useState, useEffect } from 'react';

export interface AppSettings {
  darkMode: boolean;
  autoSaveAnalysis: boolean;
  highQualityProcessing: boolean;
  betaFeatures: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: true,
  autoSaveAnalysis: true,
  highQualityProcessing: true,
  betaFeatures: false
};

export const useAppSettings = () => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('aurythm_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  useEffect(() => {
    console.log('💾 Saving settings to localStorage:', settings);
    localStorage.setItem('aurythm_settings', JSON.stringify(settings));
    // Trigger a storage event for cross-tab sync
    window.dispatchEvent(new Event('storage'));
  }, [settings]);

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    console.log(`🔧 Updating setting ${key}:`, value);
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  return {
    settings,
    updateSetting,
    resetSettings
  };
};
