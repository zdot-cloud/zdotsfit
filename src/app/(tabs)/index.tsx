import React, { useMemo } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import {
  Check,
  CheckSquare,
  ChevronRight,
  Compass,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Plus,
  Utensils,
} from 'lucide-react-native';
import { ActivityRings } from '@/components/ActivityRings';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SlideScene } from '@/components/SlideScene';
import { usePedometerSync } from '@/hooks/usePedometer';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';
import {
  formatDuration,
  getDateKey,
  isTaskCompletedOnDate,
  kmToMiles,
} from '@/utils/fitnessMath';

export default function HomeScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isPedometerAvailable } = usePedometerSync();

  const profile = useFitnessStore((s) => s.profile);
  const dailySummaries = useFitnessStore((s) => s.dailySummaries);
  const foodLogs = useFitnessStore((s) => s.foodLogs);
  const workouts = useFitnessStore((s) => s.workouts);
  const gpsSessions = useFitnessStore((s) => s.gpsSessions);
  const tasks = useFitnessStore((s) => s.tasks);
  const toggleTask = useFitnessStore((s) => s.toggleTask);
  const addTodaySteps = useFitnessStore((s) => s.addTodaySteps);
  const addWaterMl = useFitnessStore((s) => s.addWaterMl);
  const startWorkout = useFitnessStore((s) => s.startWorkout);
  const getCurrentStreak = useFitnessStore((s) => s.getCurrentStreak);
  const units = useSettingsStore((s) => s.units);

  const today = getDateKey();
  const daily = useMemo(
    () =>
      dailySummaries[today] ?? {
        date: today,
        steps: 0,
        activeMinutes: 0,
        caloriesBurned: 0,
        waterMl: 0,
        updatedAt: '',
      },
    [dailySummaries, today]
  );

  const todayConsumed = useMemo(
    () =>
      foodLogs
        .filter((f) => f.date === today)
        .reduce((acc, f) => acc + f.calories, 0),
    [foodLogs, today]
  );

  const doneTasksCount = useMemo(
    () => tasks.filter((item) => isTaskCompletedOnDate(item, today)).length,
    [tasks, today]
  );

  const stepGoal = profile?.dailyStepGoal ?? 10000;
  const calGoal = profile?.dailyCalorieGoal ?? 2200;
  const activeGoal = profile?.dailyActiveMinutesGoal ?? 45;
  const waterGoal = profile?.dailyWaterMlGoal ?? 2500;
  const burnGoal = Math.round(calGoal * 0.28);

  const streak = useMemo(
    () => getCurrentStreak(),
    [dailySummaries, workouts, gpsSessions, getCurrentStreak]
  );
  const waterPct = Math.min(100, Math.round((daily.waterMl / Math.max(1, waterGoal)) * 100));
  const calRemaining = Math.max(0, calGoal - todayConsumed);

  const recentFeed = useMemo(() => {
    const wItems = workouts.slice(0, 3).map((w) => ({
      id: w.id,
      kind: 'workout' as const,
      title: w.title,
      meta: `${formatDuration(w.durationSec)} · ${w.totalSets} ${t('common.sets')}`,
      kcal: w.estimatedCalories,
      at: w.startedAt,
    }));
    const gItems = gpsSessions.slice(0, 3).map((g) => {
      const km = g.distanceMeters / 1000;
      const distLabel =
        units === 'imperial'
          ? `${kmToMiles(km)} ${t('common.mi')}`
          : `${km.toFixed(2)} ${t('common.km')}`;
      return {
        id: g.id,
        kind: 'gps' as const,
        title: t(`track.${g.activityType}`),
        meta: `${distLabel} · ${formatDuration(g.durationSec)}`,
        kcal: g.caloriesBurned,
        at: g.startedAt,
      };
    });
    return [...wItems, ...gItems]
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 4);
  }, [workouts, gpsSessions, t, units]);

  const handleQuickWater = (amount: number) => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addWaterMl(amount);
  };

  const handleQuickSteps = () => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addTodaySteps(500);
  };

  const handleQuickWorkout = () => {
    startWorkout(t('home.startWorkout'), ['ex_pushup', 'ex_squat', 'ex_plank']);
    router.push('/workout/active-session');
  };

  return (
    <AmbientBackdrop orbKey="home">
      <ScreenHeader
        eyebrow={t('home.eyebrow')}
        title={`${t('home.greeting')}, ${profile?.name?.split(' ')[0] || 'Athlete'}`}
        rightSlot={
          <View style={styles.headerPills}>
            <Pressable
              onPress={() => router.push('/tasks')}
              accessibilityLabel={t('tasks.title')}
              style={({ pressed }) => [
                styles.streakPill,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  opacity: pressed ? 0.72 : 1,
                },
              ]}
            >
              <CheckSquare size={14} color={theme.accent} />
              <Text style={[styles.streakText, { color: theme.textPrimary }]}>
                {doneTasksCount}/{tasks.length}
              </Text>
            </Pressable>
            <View
              style={[
                styles.streakPill,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Flame size={13} color={theme.amber} />
              <Text style={[styles.streakText, { color: theme.textPrimary }]}>
                {streak}d
              </Text>
            </View>
          </View>
        }
      />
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

        {/* Hero Activity Rings Glass Card */}
        <GlassCard elevated style={styles.cardGap}>
          <View style={styles.cardTopRow}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              {t('home.activityRings')}
            </Text>
            <View style={styles.liveChip}>
              <View
                style={[
                  styles.liveDot,
                  { backgroundColor: isPedometerAvailable ? theme.emerald : theme.accent },
                ]}
              />
              <Text style={[styles.liveText, { color: theme.textMuted }]}>
                {isPedometerAvailable ? t('home.pedometerLive') : t('home.pedometerManual')}
              </Text>
            </View>
          </View>

          <View style={styles.ringRow}>
            <ActivityRings
              stepsProgress={daily.steps / Math.max(1, stepGoal)}
              caloriesProgress={daily.caloriesBurned / Math.max(1, burnGoal)}
              activeMinProgress={daily.activeMinutes / Math.max(1, activeGoal)}
              centerValue={daily.steps.toLocaleString()}
              centerLabel={t('common.steps')}
            />

            <View style={styles.ringLegend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.accent }]} />
                <View>
                  <Text style={[styles.legendVal, { color: theme.textPrimary }]}>
                    {daily.steps.toLocaleString()} / {stepGoal.toLocaleString()}
                  </Text>
                  <Text style={[styles.legendSub, { color: theme.textMuted }]}>
                    {t('common.steps')}
                  </Text>
                </View>
              </View>

              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.emerald }]} />
                <View>
                  <Text style={[styles.legendVal, { color: theme.textPrimary }]}>
                    {daily.caloriesBurned} {t('common.kcal')}
                  </Text>
                  <Text style={[styles.legendSub, { color: theme.textMuted }]}>
                    {t('home.burned')}
                  </Text>
                </View>
              </View>

              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: theme.sky }]} />
                <View>
                  <Text style={[styles.legendVal, { color: theme.textPrimary }]}>
                    {daily.activeMinutes} / {activeGoal} {t('common.min')}
                  </Text>
                  <Text style={[styles.legendSub, { color: theme.textMuted }]}>
                    {t('home.activeMin')}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <Pressable
            onPress={handleQuickSteps}
            style={({ pressed }) => [
              styles.subtleActionBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Footprints size={14} color={theme.accent} />
            <Text style={[styles.subtleActionText, { color: theme.textPrimary }]}>
              {t('home.addSteps')}
            </Text>
          </Pressable>
        </GlassCard>

        {/* Two-Column Minimal Glass Cards: Hydration + Nutrition */}
        <View style={styles.grid2}>
          <GlassCard style={styles.colCard}>
            <View style={[styles.iconBadge, { backgroundColor: theme.skySoft }]}>
              <Droplets size={16} color={theme.sky} />
            </View>
            <Text style={[styles.metricValue, { color: theme.textPrimary }]}>
              {(daily.waterMl / 1000).toFixed(2)}L
            </Text>
            <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
              {t('home.hydration')} · {waterPct}%
            </Text>
            <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${waterPct}%`, backgroundColor: theme.sky },
                ]}
              />
            </View>
            <View style={styles.waterBtnRow}>
              <Pressable
                onPress={() => handleQuickWater(250)}
                style={[
                  styles.miniPillBtn,
                  { backgroundColor: theme.skySoft, borderColor: theme.border },
                ]}
              >
                <Plus size={11} color={theme.sky} />
                <Text style={[styles.miniPillText, { color: theme.sky }]}>250</Text>
              </Pressable>
              <Pressable
                onPress={() => handleQuickWater(500)}
                style={[
                  styles.miniPillBtn,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <Plus size={11} color={theme.textSecondary} />
                <Text style={[styles.miniPillText, { color: theme.textSecondary }]}>500</Text>
              </Pressable>
            </View>
          </GlassCard>

          <GlassCard
            style={styles.colCard}
            onPress={() => router.navigate('/(tabs)/nutrition')}
          >
            <View style={[styles.iconBadge, { backgroundColor: theme.amberSoft }]}>
              <Utensils size={16} color={theme.amber} />
            </View>
            <Text style={[styles.metricValue, { color: theme.textPrimary }]}>
              {todayConsumed}
            </Text>
            <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
              {t('home.nutrition')} · {calRemaining} {t('home.remaining')}
            </Text>
            <View style={[styles.progressTrack, { backgroundColor: theme.border }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(100, Math.round((todayConsumed / Math.max(1, calGoal)) * 100))}%`,
                    backgroundColor: theme.amber,
                  },
                ]}
              />
            </View>
            <Text style={[styles.goalFootnote, { color: theme.textSecondary }]}>
              {calGoal} {t('common.kcal')}
            </Text>
          </GlassCard>
        </View>

        {/* Today's Tasks & Routine Manager Widget */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.blockTitle, { color: theme.textSecondary, marginBottom: 0 }]}>
            {t('tasks.homeWidgetTitle')}
          </Text>
          <Pressable
            onPress={() => router.push('/tasks')}
            style={styles.manageLink}
          >
            <Text style={[styles.manageLinkText, { color: theme.accent }]}>
              {t('tasks.manageAll')}
            </Text>
            <ChevronRight size={14} color={theme.accent} />
          </Pressable>
        </View>
        <GlassCard style={styles.cardGap} contentStyle={{ paddingVertical: 6, paddingHorizontal: 14 }}>
          {tasks.length === 0 ? (
            <Pressable
              onPress={() => router.push('/tasks')}
              style={{ paddingVertical: 12, alignItems: 'center' }}
            >
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                {t('tasks.empty')}
              </Text>
            </Pressable>
          ) : (
            tasks.slice(0, 4).map((task, idx) => {
              const done = isTaskCompletedOnDate(task, today);
              return (
                <Pressable
                  key={task.id}
                  onPress={() => {
                    if (Platform.OS !== 'web') {
                      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                    toggleTask(task.id, today);
                  }}
                  style={[
                    styles.homeTaskRow,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: theme.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.homeCheckBox,
                      {
                        backgroundColor: done ? theme.emerald : 'transparent',
                        borderColor: done ? theme.emerald : theme.borderStrong,
                      },
                    ]}
                  >
                    {done ? <Check size={12} color="#000000" strokeWidth={2.8} /> : null}
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.homeTaskTitle,
                      {
                        color: done ? theme.textMuted : theme.textPrimary,
                        textDecorationLine: done ? 'line-through' : 'none',
                      },
                    ]}
                  >
                    {task.title}
                  </Text>
                  {task.dueTime ? (
                    <Text style={[styles.homeTaskTime, { color: theme.textMuted }]}>
                      {task.dueTime}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })
          )}
        </GlassCard>

        {/* Quick Start Actions */}
        <Text style={[styles.blockTitle, { color: theme.textSecondary }]}>
          {t('home.quickActions')}
        </Text>
        <View style={styles.grid2}>
          <GlassCard onPress={handleQuickWorkout} style={styles.colCard}>
            <View style={[styles.iconBadge, { backgroundColor: theme.emeraldSoft }]}>
              <Dumbbell size={16} color={theme.emerald} />
            </View>
            <Text style={[styles.quickTitle, { color: theme.textPrimary }]}>
              {t('home.startWorkout')}
            </Text>
            <Text style={[styles.quickSub, { color: theme.textMuted }]}>
              Sets · Reps · Timer
            </Text>
          </GlassCard>

          <GlassCard
            onPress={() => router.navigate('/(tabs)/track')}
            style={styles.colCard}
          >
            <View style={[styles.iconBadge, { backgroundColor: theme.accentSoft }]}>
              <Compass size={16} color={theme.accent} />
            </View>
            <Text style={[styles.quickTitle, { color: theme.textPrimary }]}>
              {t('home.startRun')}
            </Text>
            <Text style={[styles.quickSub, { color: theme.textMuted }]}>
              Live Map · Pace
            </Text>
          </GlassCard>
        </View>

        {/* Recent Activity */}
        <Text style={[styles.blockTitle, { color: theme.textSecondary }]}>
          {t('home.recentActivity')}
        </Text>
        <GlassCard>
          {recentFeed.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {t('home.noSessions')}
            </Text>
          ) : (
            recentFeed.map((item, idx) => (
              <View
                key={item.id}
                style={[
                  styles.feedRow,
                  idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.border },
                ]}
              >
                <View
                  style={[
                    styles.feedIcon,
                    {
                      backgroundColor:
                        item.kind === 'workout' ? theme.emeraldSoft : theme.skySoft,
                    },
                  ]}
                >
                  {item.kind === 'workout' ? (
                    <Dumbbell size={15} color={theme.emerald} />
                  ) : (
                    <Compass size={15} color={theme.sky} />
                  )}
                </View>
                <View style={styles.feedBody}>
                  <Text style={[styles.feedTitle, { color: theme.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.feedMeta, { color: theme.textMuted }]}>
                    {item.meta}
                  </Text>
                </View>
                <Text style={[styles.feedKcal, { color: theme.textSecondary }]}>
                  {item.kcal} {t('common.kcal')}
                </Text>
              </View>
            ))
          )}
        </GlassCard>
        </ScrollView>
      </SlideScene>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scroll: {
    paddingHorizontal: 18,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    height: 36,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  streakText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  cardGap: {
    marginBottom: 14,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    fontSize: 11,
  },
  ringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  ringLegend: {
    flex: 1,
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendVal: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  legendSub: {
    fontSize: 11,
  },
  subtleActionBtn: {
    marginTop: 16,
    height: 38,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  subtleActionText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  grid2: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  colCard: {
    flex: 1,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  metricLabel: {
    fontSize: 11.5,
    marginTop: 2,
  },
  progressTrack: {
    height: 5,
    borderRadius: 99,
    overflow: 'hidden',
    marginTop: 12,
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
  },
  waterBtnRow: {
    flexDirection: 'row',
    gap: 6,
  },
  miniPillBtn: {
    flex: 1,
    height: 28,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  miniPillText: {
    fontSize: 11,
    fontWeight: '600',
  },
  goalFootnote: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  blockTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginTop: 4,
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 10,
  },
  manageLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  manageLinkText: {
    fontSize: 12,
    fontWeight: '600',
  },
  homeTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  homeCheckBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeTaskTitle: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '500',
  },
  homeTaskTime: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  quickTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  quickSub: {
    fontSize: 11.5,
    marginTop: 3,
  },
  emptyText: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    paddingVertical: 10,
  },
  feedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 12,
  },
  feedIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedBody: {
    flex: 1,
  },
  feedTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  feedMeta: {
    fontSize: 11.5,
    marginTop: 2,
  },
  feedKcal: {
    fontSize: 12,
    fontWeight: '600',
  },
});
