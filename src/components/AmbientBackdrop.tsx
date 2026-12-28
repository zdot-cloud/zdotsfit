import React from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@/theme/ThemeContext';
import type { TabOrbKey } from '@/theme/tokens';

interface AmbientBackdropProps {
  orbKey?: TabOrbKey;
  children: React.ReactNode;
}

/**
 * Pure OLED #000000 battery-saving canvas in dark mode with a lightweight
 * non-interactive top linear sheen so touch/scroll gestures are never intercepted.
 */
export function AmbientBackdrop({ orbKey = 'home', children }: AmbientBackdropProps) {
  const { theme } = useTheme();
  const [orb1] = theme.orbs[orbKey];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <LinearGradient
        pointerEvents="none"
        colors={[orb1, 'transparent']}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={styles.topGlow}
      />
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 190,
  },
  content: {
    flex: 1,
  },
});
