import React, { createContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { AppTheme, buildTheme } from '../constants/theme';
import { ThemePreference } from '../types';

interface ThemeContextValue {
  theme: AppTheme;
  preference: ThemePreference;
  setPreference: (pref: ThemePreference) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  preference: ThemePreference;
  onChangePreference: (pref: ThemePreference) => void;
  children: React.ReactNode;
}

export function ThemeProvider({
  preference,
  onChangePreference,
  children,
}: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const isDark =
    preference === 'system' ? systemScheme === 'dark' : preference === 'dark';

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: buildTheme(isDark),
      preference,
      setPreference: onChangePreference,
    }),
    [isDark, preference, onChangePreference]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
