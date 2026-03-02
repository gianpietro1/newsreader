import { enableScreens } from 'react-native-screens';
enableScreens();

import React, { useMemo } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import RNBootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { SettingsProvider, useSettings } from './src/hooks/useSettings';
import { UnreadProvider } from './src/hooks/useUnread';

// Rendered inside SettingsProvider so it can call useSettings()
function AppRoot() {
  const { settings, colors } = useSettings();

  const navTheme = useMemo(() => {
    const base = settings.darkMode ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        primary: colors.accent,
      },
    };
  }, [settings.darkMode, colors]);

  return (
    // UnreadProvider wraps NavigationContainer so both AppNavigator
    // (reads unreadCount for badge) and HomeScreen (writes count) share state.
    <UnreadProvider>
      <NavigationContainer
        theme={navTheme}
        onReady={() => RNBootSplash.hide({ fade: true })}
      >
        <StatusBar
          barStyle={settings.darkMode ? 'light-content' : 'dark-content'}
        />
        <AppNavigator />
      </NavigationContainer>
    </UnreadProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <AppRoot />
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
