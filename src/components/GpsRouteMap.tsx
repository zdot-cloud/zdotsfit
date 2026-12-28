import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Polyline as SvgPolyline } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';
import type { GpsCoordinate } from '@/types/fitness';

export interface GpsRouteMapProps {
  route: GpsCoordinate[];
  height?: number;
  emptyLabel?: string;
}

export function GpsRouteMap({ route, height = 240, emptyLabel }: GpsRouteMapProps) {
  const { theme } = useTheme();

  if (route.length === 0) {
    return (
      <View
        pointerEvents="none"
        style={[
          styles.empty,
          {
            height,
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.emptyText, { color: theme.textMuted }]}>
          {emptyLabel ?? 'GPS Route Preview'}
        </Text>
      </View>
    );
  }

  const lats = route.map((p) => p.latitude);
  const lngs = route.map((p) => p.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(0.0005, maxLat - minLat);
  const lngSpan = Math.max(0.0005, maxLng - minLng);

  const w = 320;
  const h = height;
  const pad = 28;

  const coords = route.map((p) => {
    const x = pad + ((p.longitude - minLng) / lngSpan) * (w - pad * 2);
    const y = pad + (1 - (p.latitude - minLat) / latSpan) * (h - pad * 2);
    return { x, y };
  });

  const pointsAttr = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const last = coords[coords.length - 1];

  return (
    <View
      pointerEvents="none"
      style={[
        styles.container,
        {
          height,
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <Svg width="100%" height={height} viewBox={`0 0 ${w} ${h}`}>
        <SvgPolyline
          points={pointsAttr}
          fill="none"
          stroke={theme.sky}
          strokeWidth={3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {last ? (
          <Circle
            cx={last.x}
            cy={last.y}
            r={6}
            fill={theme.emerald}
            stroke={theme.bg}
            strokeWidth={2}
          />
        ) : null}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  empty: {
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
