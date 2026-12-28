import React from 'react';
import { Tabs } from 'expo-router';
import {
  LiquidGlassTabBar,
  type LiquidGlassTabBarProps,
} from '@/components/LiquidGlassTabBar';
import { useTheme } from '@/theme/ThemeContext';

export default function TabsLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      tabBar={(props) => (
        <LiquidGlassTabBar {...(props as unknown as LiquidGlassTabBarProps)} />
      )}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: theme.bg },
        animation: 'shift',
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="workouts" />
      <Tabs.Screen name="track" />
      <Tabs.Screen name="nutrition" />
      <Tabs.Screen name="progress" />
    </Tabs>
  );
}
