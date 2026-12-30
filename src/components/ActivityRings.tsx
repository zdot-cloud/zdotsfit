import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';

interface ActivityRingsProps {
  stepsProgress: number;
  caloriesProgress: number;
  activeMinProgress: number;
  centerValue: string;
  centerLabel: string;
  size?: number;
}

export const ActivityRings = memo(function ActivityRings({
  stepsProgress,
  caloriesProgress,
  activeMinProgress,
  centerValue,
  centerLabel,
  size = 152,
}: ActivityRingsProps) {
  const { theme } = useTheme();
  const cx = size / 2;
  const cy = size / 2;
  const strokeWidth = 9;
  const gap = 4;

  const r1 = size / 2 - strokeWidth / 2 - 2;
  const r2 = r1 - strokeWidth - gap;
  const r3 = r2 - strokeWidth - gap;

  const rings = [
    { r: r1, progress: Math.min(1, Math.max(0.02, stepsProgress)), color: theme.accent },
    { r: r2, progress: Math.min(1, Math.max(0.02, caloriesProgress)), color: theme.emerald },
    { r: r3, progress: Math.min(1, Math.max(0.02, activeMinProgress)), color: theme.sky },
  ];

  const trackColor = theme.mode === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.07)';

  return (
    <View pointerEvents="none" style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {rings.map((ring, idx) => {
          const circumference = 2 * Math.PI * ring.r;
          const dashOffset = circumference * (1 - ring.progress);
          return (
            <React.Fragment key={idx}>
              <Circle
                cx={cx}
                cy={cy}
                r={ring.r}
                stroke={trackColor}
                strokeWidth={strokeWidth}
                fill="none"
              />
              <Circle
                cx={cx}
                cy={cy}
                r={ring.r}
                stroke={ring.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                fill="none"
                rotation="-90"
                origin={`${cx}, ${cy}`}
              />
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={styles.centerOverlay} pointerEvents="none">
        <Text style={[styles.centerValue, { color: theme.textPrimary }]}>
          {centerValue}
        </Text>
        <Text style={[styles.centerLabel, { color: theme.textMuted }]}>
          {centerLabel}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerValue: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  centerLabel: {
    fontSize: 10.5,
    fontWeight: '500',
    marginTop: 1,
  },
});
