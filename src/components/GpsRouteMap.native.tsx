import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline as SvgPolyline } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';
import type { GpsRouteMapProps } from '@/components/GpsRouteMap';

/**
 * Pure OLED-friendly live GPS route visualizer.
 * Avoids requiring a paid Google Maps API key in AndroidManifest.xml so
 * outdoor tracking works 100% crash-free out of the box on all Android devices.
 */
export function GpsRouteMap({ route, height = 240, emptyLabel }: GpsRouteMapProps) {
  const { theme } = useTheme();
  const w = 320;
  const h = height;
  const gridColor =
    theme.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.06)';

  if (route.length === 0) {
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
        <Svg width="100%" height={height} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill}>
          {[0.25, 0.5, 0.75].map((p) => (
            <React.Fragment key={p}>
              <Line x1={0} y1={h * p} x2={w} y2={h * p} stroke={gridColor} strokeWidth={1} />
              <Line x1={w * p} y1={0} x2={w * p} y2={h} stroke={gridColor} strokeWidth={1} />
            </React.Fragment>
          ))}
        </Svg>
        <View style={styles.emptyOverlay}>
          <Text style={[styles.emptyText, { color: theme.textMuted }]}>
            {emptyLabel ?? 'GPS Route Canvas'}
          </Text>
        </View>
      </View>
    );
  }

  const lats = route.map((p) => p.latitude);
  const lngs = route.map((p) => p.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(0.0004, maxLat - minLat);
  const lngSpan = Math.max(0.0004, maxLng - minLng);
  const pad = 28;

  const coords = route.map((p) => ({
    x: pad + ((p.longitude - minLng) / lngSpan) * (w - pad * 2),
    y: pad + (1 - (p.latitude - minLat) / latSpan) * (h - pad * 2),
  }));

  const pointsAttr = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const start = coords[0];
  const last = coords[coords.length - 1];
  const latestGeo = route[route.length - 1];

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
        {[0.25, 0.5, 0.75].map((p) => (
          <React.Fragment key={p}>
            <Line x1={0} y1={h * p} x2={w} y2={h * p} stroke={gridColor} strokeWidth={1} />
            <Line x1={w * p} y1={0} x2={w * p} y2={h} stroke={gridColor} strokeWidth={1} />
          </React.Fragment>
        ))}

        {coords.length > 1 ? (
          <SvgPolyline
            points={pointsAttr}
            fill="none"
            stroke={theme.sky}
            strokeWidth={3.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}

        {start ? (
          <Circle cx={start.x} cy={start.y} r={4.5} fill={theme.accent} />
        ) : null}

        {last ? (
          <>
            <Circle cx={last.x} cy={last.y} r={11} fill={theme.emerald} opacity={0.22} />
            <Circle
              cx={last.x}
              cy={last.y}
              r={5.5}
              fill={theme.emerald}
              stroke={theme.bg}
              strokeWidth={2}
            />
          </>
        ) : null}
      </Svg>

      {latestGeo ? (
        <View
          style={[
            styles.coordPill,
            { backgroundColor: theme.glassNavBg, borderColor: theme.glassNavBorder },
          ]}
        >
          <Text style={[styles.coordText, { color: theme.textSecondary }]}>
            {latestGeo.latitude.toFixed(4)}, {latestGeo.longitude.toFixed(4)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  emptyOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
  },
  coordPill: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9999,
    borderWidth: 1,
  },
  coordText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
});
