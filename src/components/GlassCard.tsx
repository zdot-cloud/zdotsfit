import React, { memo } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  elevated?: boolean;
  frosted?: boolean;
  onPress?: () => void;
}

export const GlassCard = memo(function GlassCard({
  children,
  style,
  contentStyle,
  elevated = false,
  frosted = false,
  onPress,
}: GlassCardProps) {
  const { theme } = useTheme();
  const bgColor = elevated ? theme.surfaceElevated : theme.surface;

  const cardInner = (
    <View
      style={[
        styles.shell,
        {
          backgroundColor: bgColor,
          borderColor: elevated ? theme.borderStrong : theme.border,
        },
        frosted && styles.clip,
        style,
      ]}
    >
      {frosted && Platform.OS !== 'web' ? (
        <BlurView
          pointerEvents="none"
          intensity={theme.mode === 'dark' ? 24 : 36}
          tint={theme.blurTint}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        {cardInner}
      </Pressable>
    );
  }

  return cardInner;
});

const styles = StyleSheet.create({
  shell: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
  },
  clip: {
    overflow: 'hidden',
  },
  content: {
    padding: 18,
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
});
