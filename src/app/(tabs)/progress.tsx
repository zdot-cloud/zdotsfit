import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Award, Scale } from 'lucide-react-native';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { MinimalBarChart, MinimalLineChart } from '@/components/MiniCharts';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SlideScene } from '@/components/SlideScene';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';
import {
  calculateBmi,
  getBmiCategory,
  getDateKey,
  getPastDateKeys,
  kgToLb,
} from '@/utils/fitnessMath';

const SHORT_DAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const SHORT_DAYS_BN = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

export default function ProgressScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const language = useSettingsStore((s) => s.language);
  const units = useSettingsStore((s) => s.units);

  const profile = useFitnessStore((s) => s.profile);
  const dailySummaries = useFitnessStore((s) => s.dailySummaries);
  const weightLogs = useFitnessStore((s) => s.weightLogs);
  const logWeight = useFitnessStore((s) => s.logWeight);
  const getPersonalRecords = useFitnessStore((s) => s.getPersonalRecords);

  const [weightInput, setWeightInput] = useState('');

  const currentWeightKg = profile?.currentWeightKg ?? 70;
  const targetWeightKg = profile?.targetWeightKg ?? 68;
  const heightCm = profile?.heightCm ?? 172;
  const bmi = calculateBmi(currentWeightKg, heightCm);
  const bmiCat = getBmiCategory(bmi);

  const bmiColor =
    bmiCat === 'normal'
      ? theme.emerald
      : bmiCat === 'underweight'
        ? theme.sky
        : bmiCat === 'overweight'
          ? theme.amber
          : theme.rose;

  const todayKey = getDateKey();
  const weekKeys = useMemo(() => getPastDateKeys(7), [todayKey]);
  const dayLabels = language === 'bn' ? SHORT_DAYS_BN : SHORT_DAYS_EN;

  const weeklySteps = useMemo(
    () =>
      weekKeys.map((key) => {
        const d = new Date(`${key}T00:00:00`);
        return {
          label: dayLabels[d.getDay()] ?? key.slice(8),
          value: dailySummaries[key]?.steps ?? 0,
        };
      }),
    [weekKeys, dailySummaries, dayLabels]
  );

  const weeklyBurn = useMemo(
    () =>
      weekKeys.map((key) => {
        const d = new Date(`${key}T00:00:00`);
        return {
          label: dayLabels[d.getDay()] ?? key.slice(8),
          value: dailySummaries[key]?.caloriesBurned ?? 0,
        };
      }),
    [weekKeys, dailySummaries, dayLabels]
  );

  const weightTrend = useMemo(() => {
    const src =
      weightLogs.length > 0
        ? weightLogs.slice(-8)
        : [{ date: weekKeys[weekKeys.length - 1], weightKg: currentWeightKg }];
    return src.map((item) => ({
      label: item.date.slice(5),
      value: units === 'imperial' ? kgToLb(item.weightKg) : item.weightKg,
    }));
  }, [weightLogs, weekKeys, currentWeightKg, units]);

  const prs = getPersonalRecords();

  const handleLogWeight = () => {
    const parsed = Number(weightInput);
    if (!Number.isFinite(parsed) || parsed < 25 || parsed > 300) return;
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    const kgVal = units === 'imperial' ? parsed / 2.20462 : parsed;
    logWeight(kgVal);
    setWeightInput('');
  };

  const displayWeight = (kg: number) =>
    units === 'imperial'
      ? `${kgToLb(kg)} ${t('common.lb')}`
      : `${kg.toFixed(1)} ${t('common.kg')}`;

  return (
    <AmbientBackdrop orbKey="stats">
      <ScreenHeader eyebrow={t('stats.eyebrow')} title={t('stats.title')} />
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

        {/* Body & BMI Hero Card */}
        <GlassCard elevated style={styles.sectionGap}>
          <View style={styles.bmiTopRow}>
            <View style={styles.titleRow}>
              <View style={[styles.iconBadge, { backgroundColor: theme.violetSoft }]}>
                <Scale size={16} color={theme.violet} />
              </View>
              <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
                {t('stats.bodyMetrics')}
              </Text>
            </View>
            <View style={[styles.bmiBadge, { backgroundColor: `${bmiColor}22`, borderColor: `${bmiColor}55` }]}>
              <Text style={[styles.bmiBadgeText, { color: bmiColor }]}>
                BMI {bmi} · {t(`stats.bmiStatus.${bmiCat}`)}
              </Text>
            </View>
          </View>

          <View style={styles.weightStatRow}>
            <View style={styles.weightCol}>
              <Text style={[styles.subtleLabel, { color: theme.textMuted }]}>
                {t('stats.currentWeight')}
              </Text>
              <Text style={[styles.bigWeight, { color: theme.textPrimary }]}>
                {displayWeight(currentWeightKg)}
              </Text>
            </View>
            <View style={styles.weightCol}>
              <Text style={[styles.subtleLabel, { color: theme.textMuted }]}>
                {t('stats.targetWeight')}
              </Text>
              <Text style={[styles.bigWeight, { color: theme.textSecondary }]}>
                {displayWeight(targetWeightKg)}
              </Text>
            </View>
          </View>

          <View style={styles.logRow}>
            <TextInput
              value={weightInput}
              onChangeText={setWeightInput}
              placeholder={
                units === 'imperial'
                  ? `Weight (${t('common.lb')})`
                  : t('stats.weightPlaceholder')
              }
              placeholderTextColor={theme.textMuted}
              keyboardType="decimal-pad"
              style={[
                styles.weightInput,
                {
                  color: theme.textPrimary,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            />
            <Pressable
              onPress={handleLogWeight}
              style={[styles.logBtn, { backgroundColor: theme.violet }]}
            >
              <Text style={styles.logBtnText}>{t('stats.logWeight')}</Text>
            </Pressable>
          </View>
        </GlassCard>

        {/* Weight Trend Chart */}
        <GlassCard style={styles.sectionGap}>
          <Text style={[styles.chartTitle, { color: theme.textPrimary }]}>
            {t('stats.weightTrend')}
          </Text>
          <MinimalLineChart data={weightTrend} accentColor={theme.violet} />
        </GlassCard>

        {/* Weekly Steps Bar Chart */}
        <GlassCard style={styles.sectionGap}>
          <Text style={[styles.chartTitle, { color: theme.textPrimary }]}>
            {t('stats.weeklySteps')}
          </Text>
          <MinimalBarChart data={weeklySteps} accentColor={theme.accent} />
        </GlassCard>

        {/* Weekly Calories Burned Bar Chart */}
        <GlassCard style={styles.sectionGap}>
          <Text style={[styles.chartTitle, { color: theme.textPrimary }]}>
            {t('stats.weeklyCalories')}
          </Text>
          <MinimalBarChart data={weeklyBurn} accentColor={theme.emerald} />
        </GlassCard>

        {/* Personal Records */}
        <Text style={[styles.blockTitle, { color: theme.textSecondary }]}>
          {t('stats.personalRecords')}
        </Text>
        <GlassCard>
          {prs.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {t('stats.noPRs')}
            </Text>
          ) : (
            prs.slice(0, 8).map((pr, idx) => (
              <View
                key={pr.exerciseId}
                style={[
                  styles.prRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: theme.border,
                  },
                ]}
              >
                <View style={[styles.prIcon, { backgroundColor: theme.amberSoft }]}>
                  <Award size={15} color={theme.amber} />
                </View>
                <View style={styles.prBody}>
                  <Text style={[styles.prName, { color: theme.textPrimary }]}>
                    {language === 'bn' ? pr.nameBn : pr.nameEn}
                  </Text>
                  <Text style={[styles.prSub, { color: theme.textMuted }]}>
                    Est. 1RM: {displayWeight(pr.bestOneRm)}
                  </Text>
                </View>
                <Text style={[styles.prVal, { color: theme.amber }]}>
                  {displayWeight(pr.maxWeightKg)}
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
  scroll: { paddingHorizontal: 18 },
  sectionGap: { marginBottom: 14 },
  bmiTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 15, fontWeight: '600' },
  bmiBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  bmiBadgeText: { fontSize: 11, fontWeight: '600' },
  weightStatRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 14,
  },
  weightCol: { flex: 1 },
  subtleLabel: { fontSize: 11.5 },
  bigWeight: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  logRow: { flexDirection: 'row', gap: 8 },
  weightInput: {
    flex: 1,
    height: 42,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  logBtn: {
    paddingHorizontal: 16,
    height: 42,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  chartTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    marginBottom: 14,
  },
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
  prRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  prIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prBody: { flex: 1 },
  prName: { fontSize: 14, fontWeight: '600' },
  prSub: { fontSize: 11.5, marginTop: 2 },
  prVal: { fontSize: 14, fontWeight: '700' },
});
