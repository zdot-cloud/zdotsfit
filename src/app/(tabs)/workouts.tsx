import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Dumbbell, Play, Plus, Search, Timer } from 'lucide-react-native';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SlideScene } from '@/components/SlideScene';
import { EXERCISE_LIBRARY, WORKOUT_TEMPLATES } from '@/data/exercises';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';
import type { MuscleGroup } from '@/types/fitness';
import { formatDuration, kgToLb } from '@/utils/fitnessMath';

const MUSCLE_GROUPS: ('all' | MuscleGroup)[] = [
  'all',
  'chest',
  'back',
  'legs',
  'shoulders',
  'arms',
  'core',
  'cardio',
];

export default function WorkoutsScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const language = useSettingsStore((s) => s.language);
  const units = useSettingsStore((s) => s.units);

  const activeWorkout = useFitnessStore((s) => s.activeWorkout);
  const workouts = useFitnessStore((s) => s.workouts);
  const startWorkout = useFitnessStore((s) => s.startWorkout);
  const addExerciseToActive = useFitnessStore((s) => s.addExerciseToActive);

  const [query, setQuery] = useState('');
  const [selectedMuscle, setSelectedMuscle] = useState<'all' | MuscleGroup>('all');

  const filteredExercises = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISE_LIBRARY.filter((ex) => {
      if (selectedMuscle !== 'all' && ex.muscleGroup !== selectedMuscle) return false;
      if (!q) return true;
      return (
        ex.nameEn.toLowerCase().includes(q) ||
        ex.nameBn.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q)
      );
    });
  }, [query, selectedMuscle]);

  const handleStartTemplate = (title: string, exerciseIds: string[]) => {
    startWorkout(title, exerciseIds);
    router.push('/workout/active-session');
  };

  const handleExerciseTap = (exerciseId: string, label: string) => {
    if (activeWorkout) {
      addExerciseToActive(exerciseId);
      router.push('/workout/active-session');
    } else {
      startWorkout(label, [exerciseId]);
      router.push('/workout/active-session');
    }
  };

  return (
    <AmbientBackdrop orbKey="train">
      <ScreenHeader eyebrow={t('train.eyebrow')} title={t('train.title')} />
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

        {/* Active Session Resume Banner */}
        {activeWorkout ? (
          <Pressable
            onPress={() => router.push('/workout/active-session')}
            style={[
              styles.activeBanner,
              {
                backgroundColor: theme.emeraldSoft,
                borderColor: theme.emerald,
              },
            ]}
          >
            <View style={styles.activeBannerLeft}>
              <Play size={16} color={theme.emerald} fill={theme.emerald} />
              <View>
                <Text style={[styles.activeBannerTitle, { color: theme.textPrimary }]}>
                  {t('train.activeSession')}
                </Text>
                <Text style={[styles.activeBannerSub, { color: theme.textSecondary }]}>
                  {activeWorkout.title} · {activeWorkout.exercises.length} exercises
                </Text>
              </View>
            </View>
          </Pressable>
        ) : null}

        {/* Empty Quick Start */}
        <Pressable
          onPress={() => handleStartTemplate(t('train.quickBlank'), [])}
          style={({ pressed }) => [
            styles.emptyStartBtn,
            {
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.borderStrong,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Plus size={16} color={theme.emerald} />
          <Text style={[styles.emptyStartText, { color: theme.textPrimary }]}>
            {t('train.quickBlank')}
          </Text>
        </Pressable>

        {/* Curated Templates */}
        <Text style={[styles.blockTitle, { color: theme.textSecondary }]}>
          {t('train.templates')}
        </Text>
        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.templateRow}
        >
          {WORKOUT_TEMPLATES.map((tpl) => {
            const title = language === 'bn' ? tpl.titleBn : tpl.titleEn;
            const subtitle = language === 'bn' ? tpl.subtitleBn : tpl.subtitleEn;
            return (
              <GlassCard
                key={tpl.id}
                elevated
                onPress={() => handleStartTemplate(title, tpl.exerciseIds)}
                style={styles.templateCard}
              >
                <View style={[styles.tplBadge, { backgroundColor: theme.emeraldSoft }]}>
                  <Timer size={13} color={theme.emerald} />
                  <Text style={[styles.tplBadgeText, { color: theme.emerald }]}>
                    {tpl.estimatedMin} {t('common.min')}
                  </Text>
                </View>
                <Text style={[styles.tplTitle, { color: theme.textPrimary }]}>
                  {title}
                </Text>
                <Text
                  numberOfLines={2}
                  style={[styles.tplSub, { color: theme.textMuted }]}
                >
                  {subtitle}
                </Text>
              </GlassCard>
            );
          })}
        </ScrollView>

        {/* Exercise Library */}
        <Text style={[styles.blockTitle, { color: theme.textSecondary }]}>
          {t('train.library')} ({filteredExercises.length})
        </Text>

        <View
          style={[
            styles.searchBox,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Search size={16} color={theme.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('train.searchExercises')}
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.textPrimary }]}
          />
        </View>

        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {MUSCLE_GROUPS.map((mg) => {
            const active = selectedMuscle === mg;
            const label = mg === 'all' ? t('train.all') : t(`train.muscles.${mg}`);
            return (
              <Pressable
                key={mg}
                onPress={() => setSelectedMuscle(mg)}
                style={[
                  styles.filterPill,
                  {
                    backgroundColor: active ? theme.emeraldSoft : theme.surface,
                    borderColor: active ? theme.emerald : theme.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? theme.textPrimary : theme.textSecondary },
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <GlassCard style={styles.sectionGap} contentStyle={{ paddingVertical: 6, paddingHorizontal: 14 }}>
          {filteredExercises.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {t('train.searchExercises')}
            </Text>
          ) : (
            filteredExercises.map((ex, idx) => {
            const label = language === 'bn' ? ex.nameBn : ex.nameEn;
            const altLabel = language === 'bn' ? ex.nameEn : ex.nameBn;
            return (
              <Pressable
                key={ex.id}
                onPress={() => handleExerciseTap(ex.id, label)}
                style={({ pressed }) => [
                  styles.exerciseRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: theme.border,
                  },
                  pressed && { opacity: 0.7 },
                ]}
              >
                <View style={styles.exerciseInfo}>
                  <Text style={[styles.exerciseName, { color: theme.textPrimary }]}>
                    {label}
                  </Text>
                  <Text style={[styles.exerciseMeta, { color: theme.textMuted }]}>
                    {altLabel} · {t(`train.muscles.${ex.muscleGroup}`)} · {ex.defaultRestSec}s
                  </Text>
                </View>
                <View
                  style={[
                    styles.addCircle,
                    { backgroundColor: theme.surfaceElevated, borderColor: theme.border },
                  ]}
                >
                  <Plus size={15} color={theme.emerald} />
                </View>
              </Pressable>
            );
          })
          )}
        </GlassCard>

        {/* Workout History */}
        <Text style={[styles.blockTitle, { color: theme.textSecondary }]}>
          {t('train.history')}
        </Text>
        <GlassCard>
          {workouts.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {t('train.noHistory')}
            </Text>
          ) : (
            workouts.slice(0, 6).map((w, idx) => {
              const volLabel =
                units === 'imperial'
                  ? `${Math.round(kgToLb(w.totalVolumeKg))} ${t('common.lb')}`
                  : `${w.totalVolumeKg} ${t('common.kg')}`;
              return (
                <View
                  key={w.id}
                  style={[
                    styles.historyRow,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: theme.border,
                    },
                  ]}
                >
                  <View style={[styles.historyIcon, { backgroundColor: theme.emeraldSoft }]}>
                    <Dumbbell size={15} color={theme.emerald} />
                  </View>
                  <View style={styles.historyBody}>
                    <Text style={[styles.exerciseName, { color: theme.textPrimary }]}>
                      {w.title}
                    </Text>
                    <Text style={[styles.exerciseMeta, { color: theme.textMuted }]}>
                      {new Date(w.startedAt).toLocaleDateString()} · {formatDuration(w.durationSec)} ·{' '}
                      {w.totalSets} {t('common.sets')}
                    </Text>
                  </View>
                  <View style={styles.historyRight}>
                    <Text style={[styles.volText, { color: theme.textPrimary }]}>
                      {volLabel}
                    </Text>
                    <Text style={[styles.exerciseMeta, { color: theme.textMuted }]}>
                      {w.estimatedCalories} {t('common.kcal')}
                    </Text>
                  </View>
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
  scroll: {
    paddingHorizontal: 18,
  },
  activeBanner: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  activeBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activeBannerTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  activeBannerSub: {
    fontSize: 12,
    marginTop: 2,
  },
  emptyStartBtn: {
    height: 48,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 18,
  },
  emptyStartText: {
    fontSize: 14,
    fontWeight: '600',
  },
  blockTitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginLeft: 4,
  },
  templateRow: {
    gap: 12,
    paddingBottom: 18,
  },
  templateCard: {
    width: 176,
  },
  tplBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    marginBottom: 12,
  },
  tplBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  tplTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  tplSub: {
    fontSize: 12,
    marginTop: 4,
    lineHeight: 16,
  },
  searchBox: {
    height: 44,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 12,
  },
  filterPill: {
    paddingHorizontal: 13,
    height: 32,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionGap: {
    marginBottom: 18,
  },
  exerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 10,
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 14,
    fontWeight: '600',
  },
  exerciseMeta: {
    fontSize: 11.5,
    marginTop: 2,
  },
  addCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 10,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 12,
  },
  historyIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBody: {
    flex: 1,
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  volText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
});
