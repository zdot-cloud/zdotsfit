import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';

interface ScreenHeaderProps {
  eyebrow: string;
  title: string;
  rightSlot?: React.ReactNode;
  showSettings?: boolean;
}

export function ScreenHeader({
  eyebrow,
  title,
  rightSlot,
  showSettings = true,
}: ScreenHeaderProps) {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.titleBlock}>
        <Text style={[styles.eyebrow, { color: theme.textMuted }]}>
          {eyebrow}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.title, { color: theme.textPrimary }]}
        >
          {title}
        </Text>
      </View>
      <View style={styles.actions}>
        {rightSlot}
        {showSettings ? (
          <Pressable
            onPress={() => router.push('/settings')}
            accessibilityLabel="Settings"
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Settings size={18} color={theme.textSecondary} strokeWidth={1.9} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    gap: 12,
  },
  titleBlock: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.6,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
