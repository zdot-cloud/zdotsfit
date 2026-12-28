import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';
import type { TabOrbKey } from '@/theme/tokens';

interface AmbientBackdropProps {
  orbKey?: TabOrbKey;
  children: React.ReactNode;
}

/**
 * Pure OLED #000000 battery-saving canvas in dark mode with whisper-subtle,
 * tightly localized edge refraction (keeping >85% of pixels pure #000000).
 * In light mode, renders a soft porcelain glass atmosphere.
 */
export function AmbientBackdrop({ orbKey = 'home', children }: AmbientBackdropProps) {
  const { theme, isDark } = useTheme();
  const [orb1, orb2, orb3] = theme.orbs[orbKey];

  return (
    <View style={[styles.root, { backgroundColor: theme.bg }]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="orbTopLeft" cx="10%" cy="4%" r={isDark ? '34%' : '52%'}>
              <Stop offset="0%" stopColor={orb1} stopOpacity="1" />
              <Stop offset="100%" stopColor={orb1} stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="orbBottomRight" cx="90%" cy="94%" r={isDark ? '30%' : '54%'}>
              <Stop offset="0%" stopColor={orb2} stopOpacity="1" />
              <Stop offset="100%" stopColor={orb2} stopOpacity="0" />
            </RadialGradient>
            {!isDark ? (
              <RadialGradient id="orbCenter" cx="55%" cy="46%" r="44%">
                <Stop offset="0%" stopColor={orb3} stopOpacity="1" />
                <Stop offset="100%" stopColor={orb3} stopOpacity="0" />
              </RadialGradient>
            ) : null}
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#orbTopLeft)" />
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#orbBottomRight)" />
          {!isDark ? (
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#orbCenter)" />
          ) : null}
        </Svg>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
