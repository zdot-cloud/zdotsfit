import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { DARK_PALETTE, LIGHT_PALETTE, type ThemePalette } from '@/theme/tokens';
import { useSettingsStore } from '@/store/useSettingsStore';

interface ThemeContextValue {
  theme: ThemePalette;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: DARK_PALETTE,
  isDark: true,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const themeMode = useSettingsStore((s) => s.themeMode);

  const value = useMemo<ThemeContextValue>(() => {
    const resolvedDark =
      themeMode === 'dark' ? true : themeMode === 'light' ? false : systemScheme !== 'light';
    return {
      theme: resolvedDark ? DARK_PALETTE : LIGHT_PALETTE,
      isDark: resolvedDark,
    };
  }, [themeMode, systemScheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
