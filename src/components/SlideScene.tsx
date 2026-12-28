import React, { useCallback } from 'react';
import { StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const SLIDE_SPRING = {
  damping: 26,
  stiffness: 320,
  mass: 0.85,
};

export function SlideScene({ children }: { children: React.ReactNode }) {
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);

  useFocusEffect(
    useCallback(() => {
      translateX.value = 18;
      opacity.value = 0.72;
      translateX.value = withSpring(0, SLIDE_SPRING);
      opacity.value = withTiming(1, { duration: 190 });
    }, [translateX, opacity])
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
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
