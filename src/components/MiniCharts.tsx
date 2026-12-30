import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { useTheme } from '@/theme/ThemeContext';

interface BarDatum {
  label: string;
  value: number;
}

export const MinimalBarChart = memo(function MinimalBarChart({
  data,
  accentColor,
  height = 128,
}: {
  data: BarDatum[];
  accentColor: string;
  height?: number;
}) {
  const { theme } = useTheme();
  const maxVal = Math.max(1, ...data.map((d) => d.value));
  const chartW = 300;
  const barGap = 14;
  const barW = Math.max(14, (chartW - barGap * (data.length - 1)) / Math.max(1, data.length));
  const trackColor = theme.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)';

  return (
    <View pointerEvents="none">
      <Svg width="100%" height={height} viewBox={`0 0 ${chartW} ${height}`}>
        {data.map((item, idx) => {
          const x = idx * (barW + barGap);
          const barH = Math.max(6, (item.value / maxVal) * (height - 14));
          const y = height - barH;
          return (
            <React.Fragment key={`${item.label}_${idx}`}>
              <Rect
                x={x}
                y={6}
                width={barW}
                height={height - 6}
                rx={8}
                fill={trackColor}
              />
              <Rect
                x={x}
                y={y}
                width={barW}
                height={barH}
                rx={8}
                fill={accentColor}
                opacity={item.value > 0 ? 0.92 : 0.25}
              />
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={styles.labelRow}>
        {data.map((item, idx) => (
          <Text
            key={`${item.label}_${idx}`}
            style={[styles.axisLabel, { color: theme.textMuted }]}
          >
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
});

interface LineDatum {
  label: string;
  value: number;
}

export const MinimalLineChart = memo(function MinimalLineChart({
  data,
  accentColor,
  height = 132,
}: {
  data: LineDatum[];
  accentColor: string;
  height?: number;
}) {
  const { theme } = useTheme();
  const chartW = 300;
  const padX = 14;
  const padY = 16;

  if (data.length === 0) return null;

  // Keep points and x-axis labels strictly aligned (at most 6 evenly recent entries)
  const visible = data.slice(-6);
  const values = visible.map((d) => d.value);
  const minVal = Math.min(...values) - 1;
  const maxVal = Math.max(...values) + 1;
  const range = Math.max(0.5, maxVal - minVal);

  const points = visible.map((d, idx) => {
    const x =
      visible.length === 1
        ? chartW / 2
        : padX + (idx / (visible.length - 1)) * (chartW - padX * 2);
    const y = padY + (1 - (d.value - minVal) / range) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(1)} ${height} Z`
      : '';

  return (
    <View pointerEvents="none">
      <Svg width="100%" height={height} viewBox={`0 0 ${chartW} ${height}`}>
        <Defs>
          <LinearGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={accentColor} stopOpacity="0.32" />
            <Stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        {areaPath ? <Path d={areaPath} fill="url(#lineAreaGrad)" /> : null}
        {points.length > 1 ? (
          <Path
            d={linePath}
            stroke={accentColor}
            strokeWidth={2.5}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
        {points.map((p, i) => (
          <Circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={4}
            fill={accentColor}
            stroke={theme.bg}
            strokeWidth={2}
          />
        ))}
      </Svg>
      <View
        style={[
          styles.labelRow,
          visible.length === 1 && styles.labelRowCenter,
        ]}
      >
        {visible.map((d, i) => (
          <Text key={`${d.label}_${i}`} style={[styles.axisLabel, { color: theme.textMuted }]}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 4,
  },
  labelRowCenter: {
    justifyContent: 'center',
  },
  axisLabel: {
    fontSize: 10.5,
    fontWeight: '500',
  },
});
