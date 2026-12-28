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
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';
import type { ActivityLevel, FitnessGoal, Gender } from '@/types/fitness';
import { calculateBmi, calculateDailyTargets } from '@/utils/fitnessMath';

const GENDERS: Gender[] = ['male', 'female', 'other'];
const GOALS: FitnessGoal[] = ['lose', 'maintain', 'gain'];
const ACTIVITIES: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'athlete'];

export default function OnboardingScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const existing = useFitnessStore((s) => s.profile);
  const completeOnboarding = useFitnessStore((s) => s.completeOnboarding);

  const [name, setName] = useState(existing?.name || '');
  const [gender, setGender] = useState<Gender>(existing?.gender || 'male');
  const [age, setAge] = useState(String(existing?.age || 24));
  const [heightCm, setHeightCm] = useState(String(existing?.heightCm || 172));
  const [currentWeightKg, setCurrentWeightKg] = useState(
    String(existing?.currentWeightKg || 70)
  );
  const [targetWeightKg, setTargetWeightKg] = useState(
    String(existing?.targetWeightKg || 68)
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    existing?.activityLevel || 'moderate'
  );
  const [fitnessGoal, setFitnessGoal] = useState<FitnessGoal>(
    existing?.fitnessGoal || 'maintain'
  );

  const preview = useMemo(() => {
    const w = Math.max(30, Number(currentWeightKg) || 70);
    const h = Math.max(110, Number(heightCm) || 172);
    const a = Math.max(12, Number(age) || 24);
    const targets = calculateDailyTargets({
      weightKg: w,
      heightCm: h,
      age: a,
      gender,
      activityLevel,
      fitnessGoal,
    });
    return {
      bmi: calculateBmi(w, h),
      ...targets,
    };
  }, [age, heightCm, currentWeightKg, gender, activityLevel, fitnessGoal]);

  const handleFinish = () => {
    completeOnboarding({
      name: name.trim() || 'Athlete',
      gender,
      age: Math.max(12, Math.min(100, Number(age) || 24)),
      heightCm: Math.max(100, Math.min(240, Number(heightCm) || 172)),
      currentWeightKg: Math.max(30, Math.min(250, Number(currentWeightKg) || 70)),
      targetWeightKg: Math.max(30, Math.min(250, Number(targetWeightKg) || 68)),
      activityLevel,
      fitnessGoal,
    });
    router.replace('/(tabs)');
  };

  return (
    <AmbientBackdrop orbKey="stats">
      <ScrollView
        style={{ flex: 1 }}
        nestedScrollEnabled
        overScrollMode="always"
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.eyebrow, { color: theme.textMuted }]}>ZDOTSFIT</Text>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {t('onboarding.title')}
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {t('onboarding.subtitle')}
        </Text>

        <GlassCard style={styles.section}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {t('onboarding.nameLabel')}
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Alex"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              {
                color: theme.textPrimary,
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
          />

          <Text style={[styles.label, { color: theme.textSecondary, marginTop: 14 }]}>
            {t('onboarding.genderLabel')}
          </Text>
          <View style={styles.pillRow}>
            {GENDERS.map((g) => {
              const selected = gender === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => setGender(g)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: selected ? theme.accentSoft : theme.surface,
                      borderColor: selected ? theme.accentBorder : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: selected ? theme.textPrimary : theme.textSecondary },
                    ]}
                  >
                    {t(`onboarding.${g}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.grid2}>
            <View style={styles.col}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                {t('onboarding.ageLabel')}
              </Text>
              <TextInput
                value={age}
                onChangeText={setAge}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>
            <View style={styles.col}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                {t('onboarding.heightLabel')}
              </Text>
              <TextInput
                value={heightCm}
                onChangeText={setHeightCm}
                keyboardType="numeric"
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.grid2}>
            <View style={styles.col}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                {t('onboarding.weightLabel')}
              </Text>
              <TextInput
                value={currentWeightKg}
                onChangeText={setCurrentWeightKg}
                keyboardType="decimal-pad"
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>
            <View style={styles.col}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>
                {t('onboarding.targetWeightLabel')}
              </Text>
              <TextInput
                value={targetWeightKg}
                onChangeText={setTargetWeightKg}
                keyboardType="decimal-pad"
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>
          </View>
        </GlassCard>

        <GlassCard style={styles.section}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {t('onboarding.goalLabel')}
          </Text>
          <View style={styles.pillRow}>
            {GOALS.map((g) => {
              const selected = fitnessGoal === g;
              return (
                <Pressable
                  key={g}
                  onPress={() => setFitnessGoal(g)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: selected ? theme.emeraldSoft : theme.surface,
                      borderColor: selected ? theme.emerald : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: selected ? theme.textPrimary : theme.textSecondary },
                    ]}
                  >
                    {t(`onboarding.goals.${g}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: theme.textSecondary, marginTop: 14 }]}>
            {t('onboarding.activityLabel')}
          </Text>
          <View style={styles.wrapRow}>
            {ACTIVITIES.map((act) => {
              const selected = activityLevel === act;
              return (
                <Pressable
                  key={act}
                  onPress={() => setActivityLevel(act)}
                  style={[
                    styles.wrapPill,
                    {
                      backgroundColor: selected ? theme.skySoft : theme.surface,
                      borderColor: selected ? theme.sky : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      { color: selected ? theme.textPrimary : theme.textSecondary },
                    ]}
                  >
                    {t(`onboarding.activity.${act}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Calculated Blueprint Preview */}
        <GlassCard elevated style={styles.section}>
          <Text style={[styles.blueprintTitle, { color: theme.textPrimary }]}>
            {t('onboarding.summaryTitle')}
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.accent }]}>
                {preview.dailyCalorieGoal}
              </Text>
              <Text style={[styles.statLbl, { color: theme.textMuted }]}>
                {t('common.kcal')}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.sky }]}>
                {(preview.dailyWaterMlGoal / 1000).toFixed(1)}L
              </Text>
              <Text style={[styles.statLbl, { color: theme.textMuted }]}>
                {t('home.hydration')}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.emerald }]}>
                {preview.dailyStepGoal.toLocaleString()}
              </Text>
              <Text style={[styles.statLbl, { color: theme.textMuted }]}>
                {t('common.steps')}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statVal, { color: theme.textPrimary }]}>
                {preview.bmi}
              </Text>
              <Text style={[styles.statLbl, { color: theme.textMuted }]}>BMI</Text>
            </View>
          </View>
        </GlassCard>

        <Pressable
          onPress={handleFinish}
          style={({ pressed }) => [
            styles.ctaBtn,
            { backgroundColor: theme.accent, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <Text style={styles.ctaText}>{t('onboarding.complete')}</Text>
        </Pressable>
      </ScrollView>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 20,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.7,
    marginTop: 4,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 20,
  },
  section: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 7,
  },
  input: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontSize: 14,
  },
  grid2: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  col: {
    flex: 1,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    flex: 1,
    height: 40,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  wrapPill: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  blueprintTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  statLbl: {
    fontSize: 11,
    marginTop: 3,
  },
  ctaBtn: {
    height: 54,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '600',
  },
});
