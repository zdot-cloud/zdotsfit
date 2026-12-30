import '@/i18n';
import React, { Component, useEffect, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack, router, useRootNavigationState, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useSettingsStore } from '@/store/useSettingsStore';

class RootErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorRoot}>
          <Text style={styles.errorTitle}>ZdotsFit</Text>
          <Text style={styles.errorMsg}>{this.state.message}</Text>
          <Pressable
            onPress={() => this.setState({ hasError: false, message: '' })}
            style={styles.errorBtn}
          >
            <Text style={styles.errorBtnText}>Reload</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

function RootNavigator() {
  const { theme, isDark } = useTheme();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();
  const fitnessHydrated = useFitnessStore((s) => s.hydrated);
  const settingsHydrated = useSettingsStore((s) => s.hydrated);
  const profile = useFitnessStore((s) => s.profile);
  const [hydrationTimedOut, setHydrationTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setHydrationTimedOut(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const ready = (fitnessHydrated && settingsHydrated) || hydrationTimedOut;
  const navReady = Boolean(rootNavigationState?.key);

  useEffect(() => {
    if (!ready || !navReady) return;
    const segList = segments as string[];
    const inAuthGroup = segList[0] === '(auth)';
    const currentAuthScreen = segList[1];

    if (!profile) {
      if (!inAuthGroup || currentAuthScreen !== 'login') {
        router.replace('/(auth)/login');
      }
      return;
    }

    if (!profile.onboardingCompleted) {
      if (!inAuthGroup || currentAuthScreen !== 'onboarding') {
        router.replace('/(auth)/onboarding');
      }
      return;
    }

    if (inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [ready, navReady, profile, segments]);

  return (
    <View style={[styles.flex, { backgroundColor: theme.bg }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen
          name="workout/active-session"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="tasks"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="settings"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
      </Stack>

      {!ready ? (
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.loader,
            { backgroundColor: theme.bg },
          ]}
        >
          <ActivityIndicator color={theme.accent} />
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <RootErrorBoundary>
      <GestureHandlerRootView style={styles.flex}>
        <SafeAreaProvider>
          <ThemeProvider>
            <RootNavigator />
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </RootErrorBoundary>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loader: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
  },
  errorRoot: {
    flex: 1,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorTitle: {
    color: '#F4F4F5',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  errorMsg: {
    color: '#A1A1AA',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 18,
  },
  errorBtn: {
    backgroundColor: '#496CFF',
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 9999,
  },
  errorBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
