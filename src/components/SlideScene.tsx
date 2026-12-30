import React, { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const SLIDE_CONFIG = {
  duration: 210,
  easing: Easing.out(Easing.cubic),
};

/**
 * Lightweight, GPU-composited content-only entrance animation.
 * Placed INSIDE each tab below the pinned ScreenHeader so the top title bar
 * never shifts or jitters during tab transitions or scrolling.
 */
export function SlideScene({ children }: { children: React.ReactNode }) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);

  useFocusEffect(
    useCallback(() => {
      translateY.value = 10;
      opacity.value = 0.85;
      translateY.value = withTiming(0, SLIDE_CONFIG);
      opacity.value = withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) });
    }, [translateY, opacity])
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.flex, animatedStyle]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
