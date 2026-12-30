import React, { memo, useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import {
  Award,
  Check,
  ChevronDown,
  Plus,
  Timer,
  Trash2,
  X,
} from 'lucide-react-native';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { EXERCISE_LIBRARY } from '@/data/exercises';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';
import { calculateWorkoutVolume, formatDuration } from '@/utils/fitnessMath';

/** Isolated live elapsed timer so exercise TextInputs never re-render every second */
const ElapsedClock = memo(function ElapsedClock({
  startedAt,
  totalSets,
  totalVolumeKg,
}: {
  startedAt: string;
  totalSets: number;
  totalVolumeKg: number;
}) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [elapsedSec, setElapsedSec] = useState(() =>
    Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000))
  );

  useEffect(() => {
    const id = setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  return (
    <Text style={[styles.timerSub, { color: theme.emerald }]}>
      {formatDuration(elapsedSec)} · {totalSets} {t('common.sets')} · {totalVolumeKg} {t('common.kg')}
    </Text>
  );
});

/** Isolated live rest timer banner */
const RestTimerBanner = memo(function RestTimerBanner({
  restEndsAt,
  onClear,
}: {
  restEndsAt: number;
  onClear: () => void;
}) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.ceil((restEndsAt - Date.now()) / 1000))
  );

  useEffect(() => {
    const id = setInterval(() => {
      const next = Math.max(0, Math.ceil((restEndsAt - Date.now()) / 1000));
      setRemaining(next);
      if (next === 0) {
        if (Platform.OS !== 'web') {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        onClear();
      }
    }, 500);
    return () => clearInterval(id);
  }, [restEndsAt, onClear]);

  if (remaining <= 0) return null;

  return (
    <View
      style={[
        styles.restBanner,
        { backgroundColor: theme.accentSoft, borderColor: theme.accentBorder },
      ]}
    >
      <View style={styles.restLeft}>
        <Timer size={16} color={theme.accent} />
        <Text style={[styles.restLabel, { color: theme.textPrimary }]}>
          {t('train.restTimer')}
        </Text>
      </View>
      <View style={styles.restRight}>
        <Text style={[styles.restClock, { color: theme.accent }]}>
          {formatDuration(remaining)}
        </Text>
        <Pressable
          onPress={onClear}
          style={[styles.skipPill, { backgroundColor: theme.surface }]}
        >
          <Text style={[styles.skipText, { color: theme.textSecondary }]}>
            {t('train.skipRest')}
          </Text>
        </Pressable>
      </View>
    </View>
  );
});

/** Smooth decimal-friendly input that never snaps back mid-typing */
const NumericSetInput = memo(function NumericSetInput({
  value,
  allowDecimal,
  onCommit,
}: {
  value: number;
  allowDecimal?: boolean;
  onCommit: (num: number) => void;
}) {
  const { theme } = useTheme();
  const [text, setText] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setText(String(value));
    }
  }, [value, focused]);

  return (
    <TextInput
      value={text}
      onFocus={() => setFocused(true)}
      onBlur={() => {
        setFocused(false);
        const parsed = allowDecimal ? Number(text) : Math.round(Number(text));
        const safe = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
        setText(String(safe));
        onCommit(safe);
      }}
      onChangeText={(val) => {
        const cleaned = allowDecimal
          ? val.replace(/[^0-9.]/g, '')
          : val.replace(/[^0-9]/g, '');
        setText(cleaned);
        if (cleaned !== '' && cleaned !== '.') {
          const parsed = allowDecimal ? Number(cleaned) : Math.round(Number(cleaned));
          if (Number.isFinite(parsed) && parsed >= 0) {
            onCommit(parsed);
          }
        }
      }}
      keyboardType={allowDecimal ? 'decimal-pad' : 'numeric'}
      selectTextOnFocus
      style={[
        styles.numInput,
        {
          color: theme.textPrimary,
          backgroundColor: theme.surface,
          borderColor: focused ? theme.accent : theme.border,
        },
      ]}
    />
  );
});

export default function ActiveWorkoutScreen() {
  const { theme, isDark } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const language = useSettingsStore((s) => s.language);

  const activeWorkout = useFitnessStore((s) => s.activeWorkout);
  const addExerciseToActive = useFitnessStore((s) => s.addExerciseToActive);
  const removeExerciseFromActive = useFitnessStore((s) => s.removeExerciseFromActive);
  const addSetToExercise = useFitnessStore((s) => s.addSetToExercise);
  const updateSetValue = useFitnessStore((s) => s.updateSetValue);
  const toggleSetCompleted = useFitnessStore((s) => s.toggleSetCompleted);
  const clearRestTimer = useFitnessStore((s) => s.clearRestTimer);
  const discardActiveWorkout = useFitnessStore((s) => s.discardActiveWorkout);
  const finishActiveWorkout = useFitnessStore((s) => s.finishActiveWorkout);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');

  const stats = useMemo(
    () =>
      activeWorkout
        ? calculateWorkoutVolume(activeWorkout.exercises)
        : { totalVolumeKg: 0, totalSets: 0 },
    [activeWorkout]
  );

  const pickerResults = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return EXERCISE_LIBRARY;
    return EXERCISE_LIBRARY.filter(
      (e) => e.nameEn.toLowerCase().includes(q) || e.nameBn.toLowerCase().includes(q)
    );
  }, [pickerQuery]);

  if (!activeWorkout) {
    return (
      <AmbientBackdrop orbKey="train">
        <View style={styles.emptyWrap}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.addExBtn,
              { paddingHorizontal: 24, backgroundColor: theme.surfaceElevated, borderColor: theme.borderStrong },
            ]}
          >
            <Text style={{ color: theme.textPrimary, fontWeight: '600' }}>
              {t('common.done')}
            </Text>
          </Pressable>
        </View>
      </AmbientBackdrop>
    );
  }

  const handleToggleSet = (exerciseLogId: string, setId: string) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    toggleSetCompleted(exerciseLogId, setId);
  };

  const handleFinish = () => {
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    finishActiveWorkout();
    router.back();
  };

  const handleDiscard = () => {
    discardActiveWorkout();
    router.back();
  };

  return (
    <AmbientBackdrop orbKey="train">
      <View style={styles.container}>
        {/* Pinned Top Modal Bar */}
        <View
          style={[
            styles.topBar,
            {
              paddingTop: insets.top + 10,
              backgroundColor: theme.bg,
              borderBottomColor: theme.border,
            },
          ]}
        >
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.roundBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ChevronDown size={20} color={theme.textSecondary} />
          </Pressable>

          <View style={styles.titleCenter}>
            <Text numberOfLines={1} style={[styles.sessionTitle, { color: theme.textPrimary }]}>
              {activeWorkout.title}
            </Text>
            <ElapsedClock
              startedAt={activeWorkout.startedAt}
              totalSets={stats.totalSets}
              totalVolumeKg={stats.totalVolumeKg}
            />
          </View>

          <Pressable
            onPress={handleFinish}
            style={[styles.finishPill, { backgroundColor: theme.emerald }]}
          >
            <Text
              style={[
                styles.finishPillText,
                { color: isDark ? '#09090B' : '#FFFFFF' },
              ]}
            >
              {t('common.finish')}
            </Text>
          </Pressable>
        </View>

        {/* Isolated Live Rest Timer Banner */}
        {activeWorkout.restEndsAt != null ? (
          <RestTimerBanner
            restEndsAt={activeWorkout.restEndsAt}
            onClear={clearRestTimer}
          />
        ) : null}

        {/* Exercise Cards */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView
            style={styles.flex}
            nestedScrollEnabled
            overScrollMode="never"
            bounces={false}
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            contentContainerStyle={[
              styles.scroll,
              { paddingTop: 14, paddingBottom: insets.bottom + 40 },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {activeWorkout.exercises.map((ex) => {
              const label = language === 'bn' ? ex.nameBn : ex.nameEn;
              return (
                <GlassCard key={ex.id} elevated style={styles.exCard}>
                  <View style={styles.exHeader}>
                    <View style={styles.exTitleWrap}>
                      <Text style={[styles.exName, { color: theme.textPrimary }]}>{label}</Text>
                      <Text style={[styles.exMuscle, { color: theme.textMuted }]}>
                        {t(`train.muscles.${ex.muscleGroup}`)}
                      </Text>
                    </View>
                    <Pressable hitSlop={8} onPress={() => removeExerciseFromActive(ex.id)}>
                      <Trash2 size={16} color={theme.textMuted} />
                    </Pressable>
                  </View>

                  <View style={styles.setHeaderRow}>
                    <Text style={[styles.colSet, { color: theme.textMuted }]}>#</Text>
                    <Text style={[styles.colInput, { color: theme.textMuted }]}>
                      {t('common.kg')}
                    </Text>
                    <Text style={[styles.colInput, { color: theme.textMuted }]}>
                      {t('common.reps')}
                    </Text>
                    <Text style={[styles.colDone, { color: theme.textMuted }]}>✓</Text>
                  </View>

                  {ex.sets.map((s, idx) => (
                    <View
                      key={s.id}
                      style={[
                        styles.setRow,
                        s.completed && { backgroundColor: theme.emeraldSoft },
                      ]}
                    >
                      <View style={styles.colSetWrap}>
                        <Text style={[styles.setNum, { color: theme.textSecondary }]}>
                          {idx + 1}
                        </Text>
                        {s.isPR ? (
                          <Award size={12} color={theme.amber} />
                        ) : null}
                      </View>

                      <NumericSetInput
                        value={s.weightKg}
                        allowDecimal
                        onCommit={(weightKg) =>
                          updateSetValue(ex.id, s.id, { weightKg })
                        }
                      />

                      <NumericSetInput
                        value={s.reps}
                        onCommit={(reps) =>
                          updateSetValue(ex.id, s.id, { reps })
                        }
                      />

                      <Pressable
                        onPress={() => handleToggleSet(ex.id, s.id)}
                        style={[
                          styles.checkBtn,
                          {
                            backgroundColor: s.completed ? theme.emerald : theme.surface,
                            borderColor: s.completed ? theme.emerald : theme.border,
                          },
                        ]}
                      >
                        <Check
                          size={15}
                          color={s.completed ? (isDark ? '#09090B' : '#FFFFFF') : theme.textMuted}
                          strokeWidth={2.5}
                        />
                      </Pressable>
                    </View>
                  ))}

                  <Pressable
                    onPress={() => addSetToExercise(ex.id)}
                    style={[
                      styles.addSetBtn,
                      { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}
                  >
                    <Text style={[styles.addSetText, { color: theme.textSecondary }]}>
                      {t('train.addSet')}
                    </Text>
                  </Pressable>
                </GlassCard>
              );
            })}

            <Pressable
              onPress={() => setPickerOpen(true)}
              style={[
                styles.addExBtn,
                { backgroundColor: theme.surfaceElevated, borderColor: theme.borderStrong },
              ]}
            >
              <Plus size={16} color={theme.accent} />
              <Text style={[styles.addExText, { color: theme.textPrimary }]}>
                {t('train.addExercise')}
              </Text>
            </Pressable>

            <Pressable onPress={handleDiscard} style={styles.discardBtn}>
              <Text style={[styles.discardText, { color: theme.rose }]}>
                {t('train.discardWorkout')}
              </Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Inline Exercise Picker Modal */}
        <Modal
          visible={pickerOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setPickerOpen(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalBackdrop}
          >
            <View
              style={[
                styles.modalSheet,
                {
                  backgroundColor: theme.bgSubtle,
                  borderColor: theme.borderStrong,
                  paddingBottom: insets.bottom + 16,
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                  {t('train.addExercise')}
                </Text>
                <Pressable onPress={() => setPickerOpen(false)}>
                  <X size={20} color={theme.textSecondary} />
                </Pressable>
              </View>
              <TextInput
                value={pickerQuery}
                onChangeText={setPickerQuery}
                placeholder={t('train.searchExercises')}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.modalSearch,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {pickerResults.map((ex) => (
                  <Pressable
                    key={ex.id}
                    onPress={() => {
                      addExerciseToActive(ex.id);
                      setPickerOpen(false);
                      setPickerQuery('');
                    }}
                    style={[
                      styles.pickerRow,
                      { borderBottomColor: theme.border },
                    ]}
                  >
                    <View>
                      <Text style={[styles.exName, { color: theme.textPrimary }]}>
                        {language === 'bn' ? ex.nameBn : ex.nameEn}
                      </Text>
                      <Text style={[styles.exMuscle, { color: theme.textMuted }]}>
                        {t(`train.muscles.${ex.muscleGroup}`)}
                      </Text>
                    </View>
                    <Plus size={16} color={theme.emerald} />
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
    zIndex: 20,
  },
  roundBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCenter: {
    flex: 1,
    alignItems: 'center',
  },
  sessionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  timerSub: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
  },
  finishPill: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishPillText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  restBanner: {
    marginHorizontal: 16,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  restLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  restLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  restRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  restClock: {
    fontSize: 16,
    fontWeight: '700',
  },
  skipPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  skipText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  scroll: {
    paddingHorizontal: 16,
  },
  exCard: {
    marginBottom: 12,
  },
  exHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  exTitleWrap: { flex: 1 },
  exName: {
    fontSize: 15,
    fontWeight: '600',
  },
  exMuscle: {
    fontSize: 11.5,
    marginTop: 2,
  },
  setHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  colSet: {
    width: 36,
    fontSize: 11,
    fontWeight: '600',
  },
  colInput: {
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
  },
  colDone: {
    width: 40,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  colSetWrap: {
    width: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  setNum: {
    fontSize: 13,
    fontWeight: '600',
  },
  numInput: {
    flex: 1,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  checkBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSetBtn: {
    marginTop: 8,
    height: 34,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSetText: {
    fontSize: 12,
    fontWeight: '600',
  },
  addExBtn: {
    height: 48,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  addExText: {
    fontSize: 14,
    fontWeight: '600',
  },
  discardBtn: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  discardText: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '78%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  modalSearch: {
    height: 44,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
    marginBottom: 10,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
