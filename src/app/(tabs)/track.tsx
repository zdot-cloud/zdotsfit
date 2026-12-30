import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import {
  Bike,
  Compass,
  Footprints,
  MapPin,
  Pause,
  Play,
  Square,
  Zap,
} from 'lucide-react-native';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { GpsRouteMap } from '@/components/GpsRouteMap';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SlideScene } from '@/components/SlideScene';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';
import type { GpsActivityType, GpsCoordinate } from '@/types/fitness';
import {
  calculatePaceSecPerKm,
  calculateRouteDistanceMeters,
  estimateGpsCalories,
  formatDuration,
  formatPace,
  kmToMiles,
} from '@/utils/fitnessMath';

const ACTIVITIES: GpsActivityType[] = ['run', 'walk', 'cycle'];

export default function TrackScreen() {
  const { theme, isDark } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const profile = useFitnessStore((s) => s.profile);
  const gpsSessions = useFitnessStore((s) => s.gpsSessions);
  const saveGpsSession = useFitnessStore((s) => s.saveGpsSession);
  const units = useSettingsStore((s) => s.units);

  const [activityType, setActivityType] = useState<GpsActivityType>('run');
  const [status, setStatus] = useState<'idle' | 'tracking' | 'paused'>('idle');
  const [route, setRoute] = useState<GpsCoordinate[]>([]);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const watcherRef = useRef<Location.LocationSubscription | null>(null);
  const segmentStartMsRef = useRef<number | null>(null);
  const accumulatedMsRef = useRef<number>(0);

  const requestLocationPerm = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'web') {
      setHasPermission(false);
      return false;
    }
    try {
      const res = await Location.requestForegroundPermissionsAsync();
      setHasPermission(res.granted);
      return res.granted;
    } catch {
      setHasPermission(false);
      return false;
    }
  }, []);

  useEffect(() => {
    void (async () => {
      if (Platform.OS === 'web') {
        setHasPermission(false);
        return;
      }
      try {
        const perm = await Location.getForegroundPermissionsAsync();
        setHasPermission(perm.granted);
      } catch {
        setHasPermission(false);
      }
    })();

    return () => {
      watcherRef.current?.remove();
      watcherRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (status !== 'tracking') return;
    const id = setInterval(() => {
      const runningMs = segmentStartMsRef.current
        ? Math.max(0, Date.now() - segmentStartMsRef.current)
        : 0;
      setElapsedSec(Math.floor((accumulatedMsRef.current + runningMs) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [status]);

  const startLocationWatch = useCallback(async () => {
    if (Platform.OS === 'web') return;
    const granted = hasPermission || (await requestLocationPerm());
    if (!granted) return;

    watcherRef.current?.remove();
    watcherRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 2000,
        distanceInterval: 3,
      },
      (loc) => {
        setRoute((prev) => [
          ...prev,
          {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            timestamp: loc.timestamp,
            altitude: loc.coords.altitude,
          },
        ]);
      }
    );
  }, [hasPermission, requestLocationPerm]);

  const handleStart = async () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    if (status === 'idle') {
      setRoute([]);
      setElapsedSec(0);
      accumulatedMsRef.current = 0;
      setStartedAt(new Date().toISOString());
    }
    segmentStartMsRef.current = Date.now();
    setStatus('tracking');
    await startLocationWatch();
  };

  const handlePause = () => {
    watcherRef.current?.remove();
    watcherRef.current = null;
    if (segmentStartMsRef.current) {
      accumulatedMsRef.current += Math.max(0, Date.now() - segmentStartMsRef.current);
      segmentStartMsRef.current = null;
    }
    setElapsedSec(Math.floor(accumulatedMsRef.current / 1000));
    setStatus('paused');
  };

  const handleFinish = () => {
    watcherRef.current?.remove();
    watcherRef.current = null;
    if (segmentStartMsRef.current) {
      accumulatedMsRef.current += Math.max(0, Date.now() - segmentStartMsRef.current);
      segmentStartMsRef.current = null;
    }
    const finalElapsed = Math.max(elapsedSec, Math.floor(accumulatedMsRef.current / 1000));
    const distanceMeters = calculateRouteDistanceMeters(route);
    if (finalElapsed > 0 || distanceMeters > 0) {
      saveGpsSession({
        activityType,
        startedAt: startedAt ?? new Date().toISOString(),
        durationSec: Math.max(1, finalElapsed),
        distanceMeters,
        route,
      });
      if (Platform.OS !== 'web') {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
    setStatus('idle');
    setRoute([]);
    setElapsedSec(0);
    accumulatedMsRef.current = 0;
    setStartedAt(null);
  };

  const handleSimulatePoint = () => {
    if (status === 'idle') {
      setStartedAt(new Date().toISOString());
      accumulatedMsRef.current = 0;
      segmentStartMsRef.current = Date.now();
      setStatus('tracking');
    }
    setRoute((prev) => {
      const base =
        prev[prev.length - 1] ?? {
          latitude: 23.8103,
          longitude: 90.4125,
          timestamp: Date.now(),
        };
      const stepAngle = prev.length * 0.35;
      const next: GpsCoordinate = {
        latitude: base.latitude + 0.00045 * Math.cos(stepAngle) + 0.00018,
        longitude: base.longitude + 0.00045 * Math.sin(stepAngle) + 0.00015,
        timestamp: Date.now(),
      };
      return [...prev, next];
    });
    accumulatedMsRef.current += 18000;
    const runningMs = segmentStartMsRef.current
      ? Math.max(0, Date.now() - segmentStartMsRef.current)
      : 0;
    setElapsedSec(Math.floor((accumulatedMsRef.current + runningMs) / 1000));
  };

  const distanceMeters = useMemo(() => calculateRouteDistanceMeters(route), [route]);
  const km = distanceMeters / 1000;
  const distDisplay =
    units === 'imperial' ? kmToMiles(km).toFixed(2) : km.toFixed(2);
  const distUnit = units === 'imperial' ? t('common.mi') : t('common.km');
  const paceSecPerKm = calculatePaceSecPerKm(distanceMeters, elapsedSec);
  const paceDisplaySec =
    units === 'imperial' && paceSecPerKm > 0
      ? Math.round(paceSecPerKm * 1.60934)
      : paceSecPerKm;
  const paceUnit = units === 'imperial' ? '/mi' : '/km';
  const calories = estimateGpsCalories(
    activityType,
    elapsedSec,
    profile?.currentWeightKg ?? 70
  );

  const renderActivityIcon = (type: GpsActivityType, color: string) => {
    if (type === 'cycle') return <Bike size={15} color={color} />;
    if (type === 'walk') return <Footprints size={15} color={color} />;
    return <Zap size={15} color={color} />;
  };

  return (
    <AmbientBackdrop orbKey="track">
      <ScreenHeader eyebrow={t('track.eyebrow')} title={t('track.title')} />
      <SlideScene>
        <ScrollView
          style={styles.flex}
          nestedScrollEnabled
          overScrollMode="never"
          bounces={false}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: 14, paddingBottom: insets.bottom + 124 },
          ]}
          showsVerticalScrollIndicator={false}
        >

        {/* Activity Mode Selector */}
        <View style={styles.modeRow}>
          {ACTIVITIES.map((type) => {
            const active = activityType === type;
            return (
              <Pressable
                key={type}
                disabled={status !== 'idle'}
                onPress={() => setActivityType(type)}
                style={[
                  styles.modePill,
                  {
                    backgroundColor: active ? theme.skySoft : theme.surface,
                    borderColor: active ? theme.sky : theme.border,
                    opacity: status !== 'idle' && !active ? 0.45 : 1,
                  },
                ]}
              >
                {renderActivityIcon(type, active ? theme.sky : theme.textSecondary)}
                <Text
                  style={[
                    styles.modeText,
                    { color: active ? theme.textPrimary : theme.textSecondary },
                  ]}
                >
                  {t(`track.${type}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Live Map Container */}
        <View style={styles.mapWrap}>
          <GpsRouteMap
            route={route}
            height={232}
            emptyLabel={t('track.noRoutes')}
          />
          {status === 'tracking' ? (
            <View
              style={[
                styles.liveBadge,
                { backgroundColor: theme.glassNavBg, borderColor: theme.glassNavBorder },
              ]}
            >
              <View style={[styles.liveDot, { backgroundColor: theme.emerald }]} />
              <Text style={[styles.liveBadgeText, { color: theme.textPrimary }]}>
                {t('track.liveTracking')}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Telemetry HUD */}
        <GlassCard elevated style={styles.sectionGap}>
          <View style={styles.hudGrid}>
            <View style={styles.hudCell}>
              <Text style={[styles.hudVal, { color: theme.textPrimary }]}>
                {distDisplay}
              </Text>
              <Text style={[styles.hudLbl, { color: theme.textMuted }]}>
                {t('track.distance')} ({distUnit})
              </Text>
            </View>
            <View style={styles.hudCell}>
              <Text style={[styles.hudVal, { color: theme.sky }]}>
                {formatDuration(elapsedSec)}
              </Text>
              <Text style={[styles.hudLbl, { color: theme.textMuted }]}>
                {t('track.time')}
              </Text>
            </View>
            <View style={styles.hudCell}>
              <Text style={[styles.hudVal, { color: theme.textPrimary }]}>
                {formatPace(paceDisplaySec)}
              </Text>
              <Text style={[styles.hudLbl, { color: theme.textMuted }]}>
                {t('track.pace')} ({paceUnit})
              </Text>
            </View>
            <View style={styles.hudCell}>
              <Text style={[styles.hudVal, { color: theme.emerald }]}>
                {calories}
              </Text>
              <Text style={[styles.hudLbl, { color: theme.textMuted }]}>
                {t('track.calories')}
              </Text>
            </View>
          </View>

          {/* Controls */}
          <View style={styles.controlsRow}>
            {status === 'idle' ? (
              <Pressable
                onPress={handleStart}
                style={[styles.mainActionBtn, { backgroundColor: theme.sky }]}
              >
                <Play size={16} color={isDark ? '#09090B' : '#FFFFFF'} fill={isDark ? '#09090B' : '#FFFFFF'} />
                <Text style={[styles.mainActionText, { color: isDark ? '#09090B' : '#FFFFFF' }]}>{t('common.start')}</Text>
              </Pressable>
            ) : status === 'tracking' ? (
              <>
                <Pressable
                  onPress={handlePause}
                  style={[
                    styles.secondaryBtn,
                    { backgroundColor: theme.surfaceElevated, borderColor: theme.borderStrong },
                  ]}
                >
                  <Pause size={16} color={theme.textPrimary} />
                  <Text style={[styles.secondaryText, { color: theme.textPrimary }]}>
                    {t('common.pause')}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleFinish}
                  style={[styles.mainActionBtn, { backgroundColor: theme.emerald }]}
                >
                  <Square size={14} color={isDark ? '#09090B' : '#FFFFFF'} fill={isDark ? '#09090B' : '#FFFFFF'} />
                  <Text style={[styles.mainActionText, { color: isDark ? '#09090B' : '#FFFFFF' }]}>{t('common.finish')}</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Pressable
                  onPress={handleStart}
                  style={[styles.mainActionBtn, { backgroundColor: theme.sky }]}
                >
                  <Play size={16} color={isDark ? '#09090B' : '#FFFFFF'} fill={isDark ? '#09090B' : '#FFFFFF'} />
                  <Text style={[styles.mainActionText, { color: isDark ? '#09090B' : '#FFFFFF' }]}>{t('common.resume')}</Text>
                </Pressable>
                <Pressable
                  onPress={handleFinish}
                  style={[
                    styles.secondaryBtn,
                    { backgroundColor: theme.emeraldSoft, borderColor: theme.emerald },
                  ]}
                >
                  <Square size={14} color={theme.emerald} fill={theme.emerald} />
                  <Text style={[styles.secondaryText, { color: theme.emerald }]}>
                    {t('common.finish')}
                  </Text>
                </Pressable>
              </>
            )}
          </View>

          <View style={styles.utilRow}>
            {hasPermission === false && Platform.OS !== 'web' ? (
              <Pressable onPress={requestLocationPerm} style={styles.utilBtn}>
                <MapPin size={13} color={theme.sky} />
                <Text style={[styles.utilText, { color: theme.sky }]}>
                  {t('track.grantPermission')}
                </Text>
              </Pressable>
            ) : null}

            <Pressable onPress={handleSimulatePoint} style={styles.utilBtn}>
              <Compass size={13} color={theme.textSecondary} />
              <Text style={[styles.utilText, { color: theme.textSecondary }]}>
                {t('track.simulateStep')}
              </Text>
            </Pressable>
          </View>
        </GlassCard>

        {/* Saved Routes */}
        <Text style={[styles.blockTitle, { color: theme.textSecondary }]}>
          {t('track.savedRoutes')}
        </Text>
        <GlassCard>
          {gpsSessions.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {t('track.noRoutes')}
            </Text>
          ) : (
            gpsSessions.slice(0, 8).map((s, idx) => {
              const sKm = s.distanceMeters / 1000;
              const sDist =
                units === 'imperial'
                  ? `${kmToMiles(sKm).toFixed(2)} ${t('common.mi')}`
                  : `${sKm.toFixed(2)} ${t('common.km')}`;
              return (
                <View
                  key={s.id}
                  style={[
                    styles.routeRow,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: theme.border,
                    },
                  ]}
                >
                  <View style={[styles.routeIcon, { backgroundColor: theme.skySoft }]}>
                    {renderActivityIcon(s.activityType, theme.sky)}
                  </View>
                  <View style={styles.routeBody}>
                    <Text style={[styles.routeTitle, { color: theme.textPrimary }]}>
                      {t(`track.${s.activityType}`)} · {sDist}
                    </Text>
                    <Text style={[styles.routeMeta, { color: theme.textMuted }]}>
                      {new Date(s.startedAt).toLocaleDateString()} ·{' '}
                      {formatDuration(s.durationSec)} · {formatPace(s.avgPaceSecPerKm)} /km
                    </Text>
                  </View>
                  <Text style={[styles.routeCal, { color: theme.emerald }]}>
                    {s.caloriesBurned} {t('common.kcal')}
                  </Text>
                </View>
              );
            })
          )}
        </GlassCard>
        </ScrollView>
      </SlideScene>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18 },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  modePill: {
    flex: 1,
    height: 40,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  modeText: { fontSize: 12.5, fontWeight: '600' },
  mapWrap: {
    position: 'relative',
    marginBottom: 14,
  },
  liveBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  liveBadgeText: { fontSize: 11.5, fontWeight: '600' },
  sectionGap: { marginBottom: 16 },
  hudGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 14,
  },
  hudCell: {
    width: '50%',
  },
  hudVal: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  hudLbl: {
    fontSize: 11.5,
    marginTop: 2,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  mainActionBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  mainActionText: {
    color: '#09090B',
    fontSize: 14.5,
    fontWeight: '700',
  },
  secondaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  utilRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
    marginTop: 12,
  },
  utilBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
  },
  utilText: { fontSize: 12, fontWeight: '500' },
  blockTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginLeft: 4,
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 12,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 12,
  },
  routeIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeBody: { flex: 1 },
  routeTitle: { fontSize: 14, fontWeight: '600' },
  routeMeta: { fontSize: 11.5, marginTop: 2 },
  routeCal: { fontSize: 12.5, fontWeight: '600' },
});
