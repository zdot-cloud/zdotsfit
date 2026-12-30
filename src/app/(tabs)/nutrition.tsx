import React, { useMemo, useState } from 'react';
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
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import { Droplets, Minus, Plus, Search, Trash2, X } from 'lucide-react-native';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SlideScene } from '@/components/SlideScene';
import { FOOD_PRESETS } from '@/data/foods';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';
import type { MealType } from '@/types/fitness';
import { getDateKey } from '@/utils/fitnessMath';

const MEALS: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export default function NutritionScreen() {
  const { theme, isDark } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const language = useSettingsStore((s) => s.language);

  const profile = useFitnessStore((s) => s.profile);
  const dailySummaries = useFitnessStore((s) => s.dailySummaries);
  const foodLogs = useFitnessStore((s) => s.foodLogs);
  const customFoods = useFitnessStore((s) => s.customFoods);
  const logFood = useFitnessStore((s) => s.logFood);
  const deleteFoodLog = useFitnessStore((s) => s.deleteFoodLog);
  const addCustomFood = useFitnessStore((s) => s.addCustomFood);
  const addWaterMl = useFitnessStore((s) => s.addWaterMl);

  const [selectedMeal, setSelectedMeal] = useState<MealType>('breakfast');
  const [foodModalOpen, setFoodModalOpen] = useState(false);
  const [customTab, setCustomTab] = useState(false);
  const [query, setQuery] = useState('');

  // Custom food inputs
  const [customName, setCustomName] = useState('');
  const [customServing, setCustomServing] = useState('1 serving');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');

  const today = getDateKey();
  const todayWater = dailySummaries[today]?.waterMl ?? 0;
  const waterGoal = profile?.dailyWaterMlGoal ?? 2500;
  const calGoal = profile?.dailyCalorieGoal ?? 2200;
  const proteinGoal = profile?.dailyProteinGoalG ?? 150;
  const carbsGoal = profile?.dailyCarbsGoalG ?? 240;
  const fatGoal = profile?.dailyFatGoalG ?? 65;

  const todayLogs = useMemo(
    () => foodLogs.filter((f) => f.date === today),
    [foodLogs, today]
  );

  const totals = useMemo(() => {
    return todayLogs.reduce(
      (acc, f) => ({
        calories: acc.calories + f.calories,
        protein: acc.protein + f.proteinG,
        carbs: acc.carbs + f.carbsG,
        fat: acc.fat + f.fatG,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [todayLogs]);

  const mealLogs = useMemo(
    () => todayLogs.filter((f) => f.mealType === selectedMeal),
    [todayLogs, selectedMeal]
  );

  const allFoods = useMemo(
    () => [...customFoods, ...FOOD_PRESETS],
    [customFoods]
  );

  const filteredFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allFoods;
    return allFoods.filter(
      (f) => f.nameEn.toLowerCase().includes(q) || f.nameBn.toLowerCase().includes(q)
    );
  }, [allFoods, query]);

  const handleWater = (delta: number) => {
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    addWaterMl(delta);
  };

  const handleSaveCustomFood = () => {
    if (!customName.trim() || !Number(customCalories)) return;
    const item = addCustomFood({
      nameEn: customName.trim(),
      nameBn: customName.trim(),
      servingEn: customServing.trim() || '1 serving',
      servingBn: customServing.trim() || '১ পরিবেশন',
      calories: Math.max(0, Math.round(Number(customCalories) || 0)),
      proteinG: Math.max(0, Number(customProtein) || 0),
      carbsG: Math.max(0, Number(customCarbs) || 0),
      fatG: Math.max(0, Number(customFat) || 0),
    });
    logFood(item, selectedMeal, 1, today);
    setCustomName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setCustomTab(false);
    setFoodModalOpen(false);
  };

  const calPct = Math.min(100, Math.round((totals.calories / Math.max(1, calGoal)) * 100));
  const waterPct = Math.min(100, Math.round((todayWater / Math.max(1, waterGoal)) * 100));

  return (
    <AmbientBackdrop orbKey="eat">
      <ScreenHeader eyebrow={t('eat.eyebrow')} title={t('eat.title')} />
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

        {/* Daily Calorie & Macro Summary Card */}
        <GlassCard elevated style={styles.sectionGap}>
          <View style={styles.calHeader}>
            <View>
              <Text style={[styles.subtleLabel, { color: theme.textMuted }]}>
                {t('eat.caloriesToday')}
              </Text>
              <Text style={[styles.bigCal, { color: theme.textPrimary }]}>
                {totals.calories}{' '}
                <Text style={[styles.goalSmall, { color: theme.textMuted }]}>
                  / {calGoal} {t('common.kcal')}
                </Text>
              </Text>
            </View>
            <View style={[styles.pctBadge, { backgroundColor: theme.amberSoft }]}>
              <Text style={[styles.pctText, { color: theme.amber }]}>{calPct}%</Text>
            </View>
          </View>

          <View style={[styles.mainBar, { backgroundColor: theme.border }]}>
            <View
              style={[
                styles.mainBarFill,
                { width: `${calPct}%`, backgroundColor: theme.amber },
              ]}
            />
          </View>

          <View style={styles.macroGrid}>
            {[
              { label: t('eat.protein'), val: Math.round(totals.protein), goal: proteinGoal, color: theme.emerald },
              { label: t('eat.carbs'), val: Math.round(totals.carbs), goal: carbsGoal, color: theme.sky },
              { label: t('eat.fat'), val: Math.round(totals.fat), goal: fatGoal, color: theme.rose },
            ].map((m) => {
              const pct = Math.min(100, Math.round((m.val / Math.max(1, m.goal)) * 100));
              return (
                <View key={m.label} style={styles.macroCol}>
                  <Text style={[styles.macroLabel, { color: theme.textMuted }]}>
                    {m.label}
                  </Text>
                  <Text style={[styles.macroVal, { color: theme.textPrimary }]}>
                    {m.val}g{' '}
                    <Text style={{ color: theme.textMuted, fontSize: 11 }}>/ {m.goal}g</Text>
                  </Text>
                  <View style={[styles.miniTrack, { backgroundColor: theme.border }]}>
                    <View
                      style={[
                        styles.miniFill,
                        { width: `${pct}%`, backgroundColor: m.color },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </GlassCard>

        {/* Dedicated Hydration Card */}
        <GlassCard style={styles.sectionGap}>
          <View style={styles.waterTop}>
            <View style={styles.waterTitleRow}>
              <View style={[styles.dropBadge, { backgroundColor: theme.skySoft }]}>
                <Droplets size={16} color={theme.sky} />
              </View>
              <View>
                <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
                  {t('eat.waterTracker')}
                </Text>
                <Text style={[styles.subtleLabel, { color: theme.textMuted }]}>
                  {todayWater} / {waterGoal} {t('common.ml')} ({waterPct}%)
                </Text>
              </View>
            </View>
          </View>

          <View style={[styles.mainBar, { backgroundColor: theme.border, marginTop: 12 }]}>
            <View
              style={[
                styles.mainBarFill,
                { width: `${waterPct}%`, backgroundColor: theme.sky },
              ]}
            />
          </View>

          <View style={styles.waterControls}>
            <Pressable
              onPress={() => handleWater(-250)}
              style={[
                styles.waterBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Minus size={14} color={theme.textSecondary} />
              <Text style={[styles.waterBtnText, { color: theme.textSecondary }]}>250</Text>
            </Pressable>
            <Pressable
              onPress={() => handleWater(250)}
              style={[
                styles.waterBtn,
                { backgroundColor: theme.skySoft, borderColor: theme.sky },
              ]}
            >
              <Plus size={14} color={theme.sky} />
              <Text style={[styles.waterBtnText, { color: theme.sky }]}>250 ml</Text>
            </Pressable>
            <Pressable
              onPress={() => handleWater(500)}
              style={[
                styles.waterBtn,
                { backgroundColor: theme.surfaceElevated, borderColor: theme.borderStrong },
              ]}
            >
              <Plus size={14} color={theme.textPrimary} />
              <Text style={[styles.waterBtnText, { color: theme.textPrimary }]}>500 ml</Text>
            </Pressable>
          </View>
        </GlassCard>

        {/* Meal Tabs */}
        <View style={styles.mealPillRow}>
          {MEALS.map((meal) => {
            const active = selectedMeal === meal;
            return (
              <Pressable
                key={meal}
                onPress={() => setSelectedMeal(meal)}
                style={[
                  styles.mealPill,
                  {
                    backgroundColor: active ? theme.amberSoft : theme.surface,
                    borderColor: active ? theme.amber : theme.border,
                  },
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.mealPillText,
                    { color: active ? theme.textPrimary : theme.textSecondary },
                  ]}
                >
                  {t(`eat.meals.${meal}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Logged Items for Selected Meal */}
        <GlassCard>
          <View style={styles.mealHeader}>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              {t(`eat.meals.${selectedMeal}`)}
            </Text>
            <Pressable
              onPress={() => {
                setCustomTab(false);
                setFoodModalOpen(true);
              }}
              style={[styles.addFoodBtn, { backgroundColor: theme.amberSoft }]}
            >
              <Plus size={14} color={theme.amber} />
              <Text style={[styles.addFoodText, { color: theme.amber }]}>
                {t('eat.addFood')}
              </Text>
            </Pressable>
          </View>

          {mealLogs.length === 0 ? (
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              {t('eat.noFoodLogged')}
            </Text>
          ) : (
            mealLogs.map((entry, idx) => (
              <View
                key={entry.id}
                style={[
                  styles.logRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: theme.border,
                  },
                ]}
              >
                <View style={styles.logBody}>
                  <Text style={[styles.logName, { color: theme.textPrimary }]}>
                    {language === 'bn' ? entry.nameBn : entry.nameEn}
                  </Text>
                  <Text style={[styles.logMeta, { color: theme.textMuted }]}>
                    P {Number(entry.proteinG.toFixed(1))}g · C {Number(entry.carbsG.toFixed(1))}g · F {Number(entry.fatG.toFixed(1))}g
                  </Text>
                </View>
                <Text style={[styles.logCal, { color: theme.textPrimary }]}>
                  {entry.calories}
                </Text>
                <Pressable onPress={() => deleteFoodLog(entry.id)} style={styles.delBtn}>
                  <Trash2 size={15} color={theme.textMuted} />
                </Pressable>
              </View>
            ))
          )}
        </GlassCard>

        {/* Add Food / Custom Food Modal */}
        <Modal
          visible={foodModalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setFoodModalOpen(false)}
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
                  paddingBottom: insets.bottom + 18,
                },
              ]}
            >
              <View style={styles.modalTop}>
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                  {t('eat.addFood')} · {t(`eat.meals.${selectedMeal}`)}
                </Text>
                <Pressable onPress={() => setFoodModalOpen(false)}>
                  <X size={20} color={theme.textSecondary} />
                </Pressable>
              </View>

              <View style={styles.modeSwitchRow}>
                <Pressable
                  onPress={() => setCustomTab(false)}
                  style={[
                    styles.modeBtn,
                    {
                      backgroundColor: !customTab ? theme.amberSoft : theme.surface,
                      borderColor: !customTab ? theme.amber : theme.border,
                    },
                  ]}
                >
                  <Text style={[styles.modeText, { color: theme.textPrimary }]}>
                    Presets
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setCustomTab(true)}
                  style={[
                    styles.modeBtn,
                    {
                      backgroundColor: customTab ? theme.amberSoft : theme.surface,
                      borderColor: customTab ? theme.amber : theme.border,
                    },
                  ]}
                >
                  <Text style={[styles.modeText, { color: theme.textPrimary }]}>
                    {t('eat.customFood')}
                  </Text>
                </Pressable>
              </View>

              {!customTab ? (
                <>
                  <View
                    style={[
                      styles.searchBox,
                      { backgroundColor: theme.surface, borderColor: theme.border },
                    ]}
                  >
                    <Search size={15} color={theme.textMuted} />
                    <TextInput
                      value={query}
                      onChangeText={setQuery}
                      placeholder={t('eat.searchFood')}
                      placeholderTextColor={theme.textMuted}
                      style={[styles.searchInput, { color: theme.textPrimary }]}
                    />
                  </View>

                  <ScrollView showsVerticalScrollIndicator={false}>
                    {filteredFoods.map((food) => (
                      <Pressable
                        key={food.id}
                        onPress={() => {
                          if (Platform.OS !== 'web') {
                            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                          }
                          logFood(food, selectedMeal, 1, today);
                          setFoodModalOpen(false);
                        }}
                        style={[styles.presetRow, { borderBottomColor: theme.border }]}
                      >
                        <View style={styles.logBody}>
                          <Text style={[styles.logName, { color: theme.textPrimary }]}>
                            {language === 'bn' ? food.nameBn : food.nameEn}
                          </Text>
                          <Text style={[styles.logMeta, { color: theme.textMuted }]}>
                            {language === 'bn' ? food.servingBn : food.servingEn} · P{' '}
                            {food.proteinG}g · C {food.carbsG}g · F {food.fatG}g
                          </Text>
                        </View>
                        <Text style={[styles.logCal, { color: theme.amber }]}>
                          +{food.calories}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </>
              ) : (
                <View style={styles.customForm}>
                  <TextInput
                    value={customName}
                    onChangeText={setCustomName}
                    placeholder={t('eat.foodName')}
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.customInput,
                      { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
                    ]}
                  />
                  <TextInput
                    value={customServing}
                    onChangeText={setCustomServing}
                    placeholder={t('eat.serving')}
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.customInput,
                      { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
                    ]}
                  />
                  <View style={styles.macroInputs}>
                    <TextInput
                      value={customCalories}
                      onChangeText={setCustomCalories}
                      placeholder={t('common.kcal')}
                      placeholderTextColor={theme.textMuted}
                      keyboardType="numeric"
                      style={[
                        styles.customInput,
                        styles.flexInput,
                        { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
                      ]}
                    />
                    <TextInput
                      value={customProtein}
                      onChangeText={setCustomProtein}
                      placeholder={`${t('eat.protein')} (g)`}
                      placeholderTextColor={theme.textMuted}
                      keyboardType="decimal-pad"
                      style={[
                        styles.customInput,
                        styles.flexInput,
                        { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
                      ]}
                    />
                  </View>
                  <View style={styles.macroInputs}>
                    <TextInput
                      value={customCarbs}
                      onChangeText={setCustomCarbs}
                      placeholder={`${t('eat.carbs')} (g)`}
                      placeholderTextColor={theme.textMuted}
                      keyboardType="decimal-pad"
                      style={[
                        styles.customInput,
                        styles.flexInput,
                        { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
                      ]}
                    />
                    <TextInput
                      value={customFat}
                      onChangeText={setCustomFat}
                      placeholder={`${t('eat.fat')} (g)`}
                      placeholderTextColor={theme.textMuted}
                      keyboardType="decimal-pad"
                      style={[
                        styles.customInput,
                        styles.flexInput,
                        { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
                      ]}
                    />
                  </View>
                  <Pressable
                    onPress={handleSaveCustomFood}
                    style={[styles.saveCustomBtn, { backgroundColor: theme.amber }]}
                  >
                    <Text
                      style={[
                        styles.saveCustomText,
                        { color: isDark ? '#09090B' : '#FFFFFF' },
                      ]}
                    >
                      {t('common.save')}
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
          </KeyboardAvoidingView>
        </Modal>
        </ScrollView>
      </SlideScene>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18 },
  sectionGap: { marginBottom: 14 },
  calHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subtleLabel: { fontSize: 12 },
  bigCal: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.7,
    marginTop: 2,
  },
  goalSmall: { fontSize: 14, fontWeight: '500' },
  pctBadge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  pctText: { fontSize: 12.5, fontWeight: '700' },
  mainBar: {
    height: 7,
    borderRadius: 99,
    overflow: 'hidden',
    marginTop: 14,
  },
  mainBarFill: { height: '100%', borderRadius: 99 },
  macroGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  macroCol: { flex: 1 },
  macroLabel: { fontSize: 11 },
  macroVal: { fontSize: 13.5, fontWeight: '600', marginTop: 2 },
  miniTrack: { height: 4, borderRadius: 99, overflow: 'hidden', marginTop: 6 },
  miniFill: { height: '100%', borderRadius: 99 },
  waterTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  waterTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dropBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 15, fontWeight: '600' },
  waterControls: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  waterBtn: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  waterBtnText: { fontSize: 12, fontWeight: '600' },
  mealPillRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  mealPill: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  mealPillText: { fontSize: 11.5, fontWeight: '600' },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  addFoodBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    height: 32,
    borderRadius: RADIUS.pill,
  },
  addFoodText: { fontSize: 12, fontWeight: '600' },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 14,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  logBody: { flex: 1 },
  logName: { fontSize: 14, fontWeight: '600' },
  logMeta: { fontSize: 11.5, marginTop: 2 },
  logCal: { fontSize: 14, fontWeight: '700' },
  delBtn: { padding: 4 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '82%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: 18,
  },
  modalTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 16, fontWeight: '600' },
  modeSwitchRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  modeBtn: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeText: { fontSize: 12.5, fontWeight: '600' },
  searchBox: {
    height: 42,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  presetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  customForm: { gap: 10, paddingTop: 4 },
  customInput: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
  },
  macroInputs: { flexDirection: 'row', gap: 10 },
  flexInput: { flex: 1 },
  saveCustomBtn: {
    height: 48,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  saveCustomText: {
    color: '#09090B',
    fontSize: 15,
    fontWeight: '700',
  },
});
