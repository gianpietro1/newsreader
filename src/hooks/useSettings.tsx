import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors } from '../theme/colors';
import type { Colors } from '../theme/colors';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Country = 'us' | 'gb' | 'ca' | 'au';
export type PageSize = 10 | 20 | 30;

export type Settings = {
  country: Country;
  pageSize: PageSize;
  darkMode: boolean;
};

type SettingsContextValue = {
  settings: Settings;
  colors: Colors;
  updateSettings: (patch: Partial<Settings>) => void;
};

// ---------------------------------------------------------------------------
// Internals
// ---------------------------------------------------------------------------

const DEFAULT_SETTINGS: Settings = {
  country: 'us',
  pageSize: 20,
  darkMode: false,
};

const STORAGE_KEY = '@newsreader/settings';

const SettingsContext = createContext<SettingsContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [hydrated, setHydrated] = useState(false);

  // Load persisted settings once on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then(raw => {
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<Settings>;
          setSettings(prev => ({ ...prev, ...parsed }));
        }
      })
      .finally(() => setHydrated(true));
  }, []);

  // Persist on every change (skip until first hydration to avoid overwriting)
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings, hydrated]);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...patch }));
  }, []);

  const colors = useMemo(
    () => (settings.darkMode ? darkColors : lightColors),
    [settings.darkMode],
  );

  const value = useMemo(
    () => ({ settings, colors, updateSettings }),
    [settings, colors, updateSettings],
  );

  // Render nothing until AsyncStorage has been read so dark-mode screens
  // don't flash from light → dark on first launch.
  if (!hydrated) return null;

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
