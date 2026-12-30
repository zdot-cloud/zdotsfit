import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';

interface ScreenHeaderProps {
  eyebrow: string;
  title: string;
  rightSlot?: React.ReactNode;
  showSettings?: boolean;
  /** Keep true so the header stays pinned above ScrollView and never moves on scroll */
  pinned?: boolean;
}

export const ScreenHeader = memo(function ScreenHeader({
  eyebrow,
  title,
  rightSlot,
  showSettings = true,
  pinned = true,
}: ScreenHeaderProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        pinned ? styles.pinnedContainer : styles.inlineContainer,
        pinned && {
          paddingTop: insets.top + 10,
          backgroundColor: theme.bg,
          borderBottomColor: theme.border,
        },
      ]}
    >
      <View style={styles.titleBlock}>
        <Text numberOfLines={1} style={[styles.eyebrow, { color: theme.textMuted }]}>
          {eyebrow}
        </Text>
        <Text numberOfLines={1} style={[styles.title, { color: theme.textPrimary }]}>
          {title}
        </Text>
      </View>
      <View style={styles.actions}>
        {rightSlot}
        {showSettings ? (
          <Pressable
            onPress={() => router.push('/settings')}
            accessibilityLabel="Settings"
            hitSlop={6}
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: pressed ? 0.72 : 1,
                transform: [{ scale: pressed ? 0.94 : 1 }],
              },
            ]}
          >
            <Settings size={18} color={theme.textSecondary} strokeWidth={1.9} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  pinnedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
    zIndex: 20,
  },
  inlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    gap: 12,
  },
  titleBlock: {
    flex: 1,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 25,
    fontWeight: '700',
    letterSpacing: -0.6,
    marginTop: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
