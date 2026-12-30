import React, { useEffect, useState } from 'react';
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
import { Cloud, CloudOff, LogOut, UserPen, X } from 'lucide-react-native';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { signOutFirebase } from '@/services/firebase/authService';
import { isFirebaseConfigured } from '@/services/firebase/config';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';
import type { LanguageCode, ThemeMode, UnitSystem } from '@/types/fitness';

export default function SettingsScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const themeMode = useSettingsStore((s) => s.themeMode);
  const language = useSettingsStore((s) => s.language);
  const units = useSettingsStore((s) => s.units);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const setUnits = useSettingsStore((s) => s.setUnits);

  const profile = useFitnessStore((s) => s.profile);
  const updateDailyGoals = useFitnessStore((s) => s.updateDailyGoals);
  const resetOnboardingFlag = useFitnessStore((s) => s.resetOnboardingFlag);
  const signOutLocal = useFitnessStore((s) => s.signOutLocal);

  const [stepGoal, setStepGoal] = useState(String(profile?.dailyStepGoal ?? 10000));
  const [calGoal, setCalGoal] = useState(String(profile?.dailyCalorieGoal ?? 2200));
  const [waterGoal, setWaterGoal] = useState(String(profile?.dailyWaterMlGoal ?? 2500));

  useEffect(() => {
    setStepGoal(String(profile?.dailyStepGoal ?? 10000));
    setCalGoal(String(profile?.dailyCalorieGoal ?? 2200));
    setWaterGoal(String(profile?.dailyWaterMlGoal ?? 2500));
  }, [profile?.dailyStepGoal, profile?.dailyCalorieGoal, profile?.dailyWaterMlGoal]);

  const handleSaveGoals = () => {
    updateDailyGoals({
      dailyStepGoal: Math.max(1000, Number(stepGoal) || 10000),
      dailyCalorieGoal: Math.max(1000, Number(calGoal) || 2200),
      dailyWaterMlGoal: Math.max(1000, Number(waterGoal) || 2500),
    });
    router.back();
  };

  const handleSignOut = async () => {
    await signOutFirebase();
    signOutLocal();
    router.replace('/(auth)/login');
  };

  const handleEditBody = () => {
    resetOnboardingFlag();
    router.replace('/(auth)/onboarding');
  };

  const cloudActive = isFirebaseConfigured && profile && !profile.isGuest;

  return (
    <AmbientBackdrop orbKey="home">
      <View
        style={[
          styles.pinnedTopBar,
          {
            paddingTop: insets.top + 12,
            backgroundColor: theme.bg,
            borderBottomColor: theme.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {t('settings.title')}
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={[
            styles.closeBtn,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <X size={18} color={theme.textSecondary} />
        </Pressable>
      </View>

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

        {/* Appearance & Language */}
        <GlassCard style={styles.sectionGap}>
          <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
            {t('settings.theme')}
          </Text>
          <View style={styles.segmentRow}>
            {(['dark', 'light', 'system'] as ThemeMode[]).map((mode) => {
              const active = themeMode === mode;
              return (
                <Pressable
                  key={mode}
                  onPress={() => setThemeMode(mode)}
                  style={[
                    styles.segmentBtn,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.surface,
                      borderColor: active ? theme.accentBorder : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? theme.textPrimary : theme.textSecondary },
                    ]}
                  >
                    {t(`settings.${mode}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: theme.textMuted, marginTop: 16 }]}>
            {t('settings.language')}
          </Text>
          <View style={styles.segmentRow}>
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'bn', label: 'বাংলা' },
              ] as { code: LanguageCode; label: string }[]
            ).map((item) => {
              const active = language === item.code;
              return (
                <Pressable
                  key={item.code}
                  onPress={() => setLanguage(item.code)}
                  style={[
                    styles.segmentBtn,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.surface,
                      borderColor: active ? theme.accentBorder : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? theme.textPrimary : theme.textSecondary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: theme.textMuted, marginTop: 16 }]}>
            {t('settings.units')}
          </Text>
          <View style={styles.segmentRow}>
            {(
              [
                { code: 'metric', label: t('settings.metric') },
                { code: 'imperial', label: t('settings.imperial') },
              ] as { code: UnitSystem; label: string }[]
            ).map((item) => {
              const active = units === item.code;
              return (
                <Pressable
                  key={item.code}
                  onPress={() => setUnits(item.code)}
                  style={[
                    styles.segmentBtn,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.surface,
                      borderColor: active ? theme.accentBorder : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      { color: active ? theme.textPrimary : theme.textSecondary },
                    ]}
                  >
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </GlassCard>

        {/* Daily Goals */}
        <GlassCard style={styles.sectionGap}>
          <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
            {t('settings.dailyGoals')}
          </Text>

          <View style={styles.goalRow}>
            <Text style={[styles.goalLabel, { color: theme.textSecondary }]}>
              {t('common.steps')}
            </Text>
            <TextInput
              value={stepGoal}
              onChangeText={setStepGoal}
              keyboardType="numeric"
              style={[
                styles.goalInput,
                { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            />
          </View>

          <View style={styles.goalRow}>
            <Text style={[styles.goalLabel, { color: theme.textSecondary }]}>
              {t('common.kcal')}
            </Text>
            <TextInput
              value={calGoal}
              onChangeText={setCalGoal}
              keyboardType="numeric"
              style={[
                styles.goalInput,
                { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            />
          </View>

          <View style={styles.goalRow}>
            <Text style={[styles.goalLabel, { color: theme.textSecondary }]}>
              {t('home.hydration')} ({t('common.ml')})
            </Text>
            <TextInput
              value={waterGoal}
              onChangeText={setWaterGoal}
              keyboardType="numeric"
              style={[
                styles.goalInput,
                { color: theme.textPrimary, backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            />
          </View>

          <Pressable
            onPress={handleSaveGoals}
            style={[styles.saveBtn, { backgroundColor: theme.accent }]}
          >
            <Text style={styles.saveBtnText}>{t('common.save')}</Text>
          </Pressable>
        </GlassCard>

        {/* Account & Sync */}
        <GlassCard>
          <View style={styles.syncRow}>
            {cloudActive ? (
              <Cloud size={16} color={theme.emerald} />
            ) : (
              <CloudOff size={16} color={theme.textMuted} />
            )}
            <View style={styles.syncInfo}>
              <Text style={[styles.syncTitle, { color: theme.textPrimary }]}>
                {profile?.name || 'Athlete'}
              </Text>
              <Text style={[styles.syncSub, { color: theme.textMuted }]}>
                {cloudActive
                  ? `${t('common.cloudSynced')} · ${profile?.email ?? ''}`
                  : t('common.offlineMode')}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={handleEditBody}
            style={[
              styles.accountBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <UserPen size={15} color={theme.textSecondary} />
            <Text style={[styles.accountBtnText, { color: theme.textPrimary }]}>
              {t('settings.resetOnboarding')}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleSignOut}
            style={[
              styles.accountBtn,
              { backgroundColor: theme.roseSoft, borderColor: theme.rose },
            ]}
          >
            <LogOut size={15} color={theme.rose} />
            <Text style={[styles.accountBtnText, { color: theme.rose }]}>
              {t('settings.signOut')}
            </Text>
          </Pressable>
        </GlassCard>
      </ScrollView>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 18 },
  pinnedTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionGap: { marginBottom: 14 },
  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  segmentRow: { flexDirection: 'row', gap: 8 },
  segmentBtn: {
    flex: 1,
    height: 38,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  segmentText: { fontSize: 12.5, fontWeight: '600' },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    gap: 12,
  },
  goalLabel: { fontSize: 13.5, fontWeight: '500', flex: 1 },
  goalInput: {
    width: 110,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  saveBtn: {
    marginTop: 6,
    height: 44,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  syncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  syncInfo: { flex: 1 },
  syncTitle: { fontSize: 15, fontWeight: '600' },
  syncSub: { fontSize: 12, marginTop: 2 },
  accountBtn: {
    height: 44,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  accountBtnText: { fontSize: 13.5, fontWeight: '600' },
});
