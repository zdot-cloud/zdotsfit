import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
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
import { useTranslation } from 'react-i18next';
import { Globe, Moon, Sun } from 'lucide-react-native';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { isFirebaseConfigured } from '@/services/firebase/config';
import { signInWithEmail, signUpWithEmail } from '@/services/firebase/authService';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';

export default function LoginScreen() {
  const { theme, isDark } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const language = useSettingsStore((s) => s.language);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);

  const startGuestSession = useFitnessStore((s) => s.startGuestSession);
  const setAuthenticatedUser = useFitnessStore((s) => s.setAuthenticatedUser);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    setError(null);
    if (!email.trim() || password.length < 6) {
      setError('Enter a valid email and 6+ character password.');
      return;
    }
    setLoading(true);
    try {
      const result =
        mode === 'signup'
          ? await signUpWithEmail(name, email, password)
          : await signInWithEmail(email, password);
      await setAuthenticatedUser(result.uid, result.email, result.name);
      router.replace('/(auth)/onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    startGuestSession(name.trim() || 'Athlete');
    router.replace('/(auth)/onboarding');
  };

  return (
    <AmbientBackdrop orbKey="home">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          style={styles.flex}
          nestedScrollEnabled
          overScrollMode="always"
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 32 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Minimal Quick Controls (Theme + Language) */}
          <View style={styles.topRow}>
            <Pressable
              onPress={() => setLanguage(language === 'en' ? 'bn' : 'en')}
              style={[
                styles.chip,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Globe size={14} color={theme.textSecondary} />
              <Text style={[styles.chipText, { color: theme.textSecondary }]}>
                {language === 'en' ? 'বাংলা' : 'English'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setThemeMode(isDark ? 'light' : 'dark')}
              style={[
                styles.chip,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              {isDark ? (
                <Sun size={14} color={theme.textSecondary} />
              ) : (
                <Moon size={14} color={theme.textSecondary} />
              )}
              <Text style={[styles.chipText, { color: theme.textSecondary }]}>
                {isDark ? t('settings.light') : t('settings.dark')}
              </Text>
            </Pressable>
          </View>

          {/* Brand Hero */}
          <View style={styles.hero}>
            <View
              style={[
                styles.brandBadge,
                { backgroundColor: theme.surface, borderColor: theme.borderStrong },
              ]}
            >
              <Image
                source={require('../../../assets/splash-icon.png')}
                style={styles.brandLogo}
                resizeMode="contain"
              />
            </View>
            <Text style={[styles.brand, { color: theme.textPrimary }]}>ZdotsFit</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {t('auth.subtitle')}
            </Text>
          </View>

          {/* Frosted Auth Card */}
          <GlassCard elevated>
            <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>
              {mode === 'signin' ? t('auth.welcomeBack') : t('auth.getStarted')}
            </Text>

            {mode === 'signup' ? (
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder={t('auth.name')}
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
            ) : null}

            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder={t('auth.email')}
              placeholderTextColor={theme.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              style={[
                styles.input,
                {
                  color: theme.textPrimary,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            />

            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={t('auth.password')}
              placeholderTextColor={theme.textMuted}
              secureTextEntry
              style={[
                styles.input,
                {
                  color: theme.textPrimary,
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                },
              ]}
            />

            {error ? (
              <Text style={[styles.errorText, { color: theme.rose }]}>{error}</Text>
            ) : null}

            {!isFirebaseConfigured ? (
              <Text style={[styles.hintText, { color: theme.textMuted }]}>
                {t('auth.firebaseHint')}
              </Text>
            ) : null}

            <Pressable
              onPress={handleAuth}
              disabled={loading || !isFirebaseConfigured}
              style={({ pressed }) => [
                styles.primaryBtn,
                {
                  backgroundColor: isFirebaseConfigured
                    ? theme.accent
                    : theme.surfaceElevated,
                  opacity: pressed ? 0.85 : isFirebaseConfigured ? 1 : 0.55,
                },
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text
                  style={[
                    styles.primaryBtnText,
                    { color: isFirebaseConfigured ? '#FFFFFF' : theme.textSecondary },
                  ]}
                >
                  {mode === 'signin' ? t('auth.signIn') : t('auth.signUp')}
                </Text>
              )}
            </Pressable>

            <Pressable
              onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              style={styles.linkBtn}
            >
              <Text style={[styles.linkText, { color: theme.textSecondary }]}>
                {mode === 'signin' ? t('auth.switchToSignUp') : t('auth.switchToSignIn')}
              </Text>
            </Pressable>
          </GlassCard>

          {/* Instant Offline-first Entry */}
          <Pressable
            onPress={handleGuest}
            style={({ pressed }) => [
              styles.guestBtn,
              {
                backgroundColor: theme.surfaceElevated,
                borderColor: theme.borderStrong,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={[styles.guestBtnText, { color: theme.textPrimary }]}>
              {t('auth.continueGuest')}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginBottom: 28,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
  },
  hero: {
    marginBottom: 28,
  },
  brandBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  brandLogo: {
    width: 38,
    height: 38,
  },
  brand: {
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
    letterSpacing: 0.1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  input: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 12,
    marginBottom: 10,
  },
  hintText: {
    fontSize: 11.5,
    lineHeight: 17,
    marginBottom: 12,
  },
  primaryBtn: {
    height: 50,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  linkBtn: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 4,
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  guestBtn: {
    height: 52,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  guestBtnText: {
    fontSize: 14.5,
    fontWeight: '600',
  },
});
