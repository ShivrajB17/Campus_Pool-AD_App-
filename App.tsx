import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from './src/context/AppContext';
import { ThemeProvider } from './src/context/ThemeContext';
import { useAppState } from './src/hooks/useAppState';
import { useTheme } from './src/hooks/useTheme';
import { AppNavigator } from './src/navigation/AppNavigator';

function StatusBarWrapper() {
  const { theme } = useTheme();
  return <StatusBar style={theme.isDark ? 'light' : 'dark'} />;
}

function ThemedRoot() {
  const {
    state: { themePreference },
    setThemePreference,
  } = useAppState();

  return (
    <ThemeProvider
      preference={themePreference}
      onChangePreference={setThemePreference}
    >
      <StatusBarWrapper />
      <AppNavigator />
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <ThemedRoot />
      </AppProvider>
    </SafeAreaProvider>
  );
}
