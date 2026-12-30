import React, { useCallback, useEffect, useRef } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Activity,
  Compass,
  Dumbbell,
  Home,
  Utensils,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/theme/ThemeContext';

const PADDING_X = 6;
const NAV_HEIGHT = 68;
const MAX_NAV_WIDTH = 376;

const POS_SPRING = { stiffness: 390, damping: 29, mass: 1 };
const DRAG_SPRING = { stiffness: 520, damping: 34, mass: 1 };
const SCALE_SPRING = { stiffness: 360, damping: 24, mass: 1 };
const NAV_SCALE_SPRING = { stiffness: 420, damping: 28, mass: 1 };

function renderTabIcon(routeName: string, color: string, isActive: boolean) {
  const strokeWidth = isActive ? 2.2 : 1.85;
  const size = 20;
  switch (routeName) {
    case 'index':
      return <Home size={size} color={color} strokeWidth={strokeWidth} />;
    case 'workouts':
      return <Dumbbell size={size} color={color} strokeWidth={strokeWidth} />;
    case 'track':
      return <Compass size={size} color={color} strokeWidth={strokeWidth} />;
    case 'nutrition':
      return <Utensils size={size} color={color} strokeWidth={strokeWidth} />;
    case 'progress':
      return <Activity size={size} color={color} strokeWidth={strokeWidth} />;
    default:
      return <Home size={size} color={color} strokeWidth={strokeWidth} />;
  }
}

function getTabLabelKey(routeName: string): string {
  switch (routeName) {
    case 'index':
      return 'tabs.home';
    case 'workouts':
      return 'tabs.train';
    case 'track':
      return 'tabs.track';
    case 'nutrition':
      return 'tabs.eat';
    case 'progress':
      return 'tabs.stats';
    default:
      return 'tabs.home';
  }
}

export interface LiquidGlassTabBarProps {
  state: {
    index: number;
    routes: { key: string; name: string; params?: object }[];
  };
  navigation: {
    emit: (event: {
      type: 'tabPress';
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
    navigate: (name: string, params?: object) => void;
  };
}

export function LiquidGlassTabBar({ state, navigation }: LiquidGlassTabBarProps) {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const tabCount = state.routes.length;

  const navWidth = useSharedValue(0);
  const itemWidth = useSharedValue(0);
  const indicatorX = useSharedValue(PADDING_X);
  const scaleX = useSharedValue(1);
  const scaleY = useSharedValue(1);
  const navScale = useSharedValue(1);
  const activeIdxSV = useSharedValue(state.index);
  const lastPreviewIdx = useSharedValue(state.index);

  const lastRouteIndexRef = useRef(state.index);
  const measuredWidthRef = useRef(0);

  const navigateToIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(state.routes.length - 1, index));
      if (clamped === lastRouteIndexRef.current) return;
      lastRouteIndexRef.current = clamped;
      const route = state.routes[clamped];
      if (!route) return;

      if (Platform.OS !== 'web') {
        void Haptics.selectionAsync();
      }

      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!event.defaultPrevented) {
        navigation.navigate(route.name, route.params);
      }
    },
    [navigation, state.routes]
  );

  // Sync indicator when route changes programmatically
  useEffect(() => {
    lastRouteIndexRef.current = state.index;
    activeIdxSV.value = state.index;
    lastPreviewIdx.value = state.index;
    if (itemWidth.value > 0) {
      indicatorX.value = withSpring(PADDING_X + state.index * itemWidth.value, POS_SPRING);
    }
  }, [state.index, activeIdxSV, lastPreviewIdx, itemWidth, indicatorX]);

  const handleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const width = e.nativeEvent.layout.width;
      if (Math.abs(width - measuredWidthRef.current) < 1) return;
      measuredWidthRef.current = width;
      const iw = (width - PADDING_X * 2) / tabCount;
      navWidth.value = width;
      itemWidth.value = iw;
      indicatorX.value = PADDING_X + state.index * iw;
    },
    [tabCount, state.index, navWidth, itemWidth, indicatorX]
  );

  // Unified Pan gesture (minDistance 0) mirrors pointerdown/pointermove/pointerup
  // from liquid_frosted_floating_bottom_nav.html: supports tap, press-hold, and fluid drag-to-morph.
  const panGesture = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => {
      'worklet';
      const iw = itemWidth.value;
      if (iw <= 0) return;

      navScale.value = withSpring(0.975, NAV_SCALE_SPRING);
      scaleX.value = withSpring(1.05, SCALE_SPRING);
      scaleY.value = withSpring(1.07, SCALE_SPRING);

      const minX = PADDING_X;
      const maxX = PADDING_X + (tabCount - 1) * iw;
      const desiredX = e.x - iw / 2;
      let targetX = desiredX;
      if (desiredX < minX) {
        targetX = minX - (minX - desiredX) * 0.22;
      } else if (desiredX > maxX) {
        targetX = maxX + (desiredX - maxX) * 0.22;
      }

      indicatorX.value = withSpring(targetX, DRAG_SPRING);

      const clamped = Math.max(minX, Math.min(maxX, desiredX));
      const nearest = Math.round((clamped - PADDING_X) / iw);
      if (nearest !== lastPreviewIdx.value) {
        lastPreviewIdx.value = nearest;
        activeIdxSV.value = nearest;
        runOnJS(navigateToIndex)(nearest);
      }
    })
    .onUpdate((e) => {
      'worklet';
      const iw = itemWidth.value;
      if (iw <= 0) return;

      const minX = PADDING_X;
      const maxX = PADDING_X + (tabCount - 1) * iw;
      const desiredX = e.x - iw / 2;

      // Rubber-banding past edges (factor 0.22 matching HTML reference)
      let targetX = desiredX;
      if (desiredX < minX) {
        targetX = minX - (minX - desiredX) * 0.22;
      } else if (desiredX > maxX) {
        targetX = maxX + (desiredX - maxX) * 0.22;
      }

      indicatorX.value = withSpring(targetX, DRAG_SPRING);

      // Velocity-coupled horizontal stretch & vertical squash
      const velocityStretch = Math.min(Math.abs(e.velocityX) / 2200, 0.24);
      scaleX.value = withSpring(1.05 + velocityStretch, SCALE_SPRING);
      scaleY.value = withSpring(1.07 - velocityStretch * 0.22, SCALE_SPRING);

      const clamped = Math.max(minX, Math.min(maxX, desiredX));
      const nearest = Math.round((clamped - PADDING_X) / iw);
      if (nearest !== lastPreviewIdx.value) {
        lastPreviewIdx.value = nearest;
        activeIdxSV.value = nearest;
        runOnJS(navigateToIndex)(nearest);
      }
    })
    .onFinalize(() => {
      'worklet';
      const iw = itemWidth.value;
      navScale.value = withSpring(1, NAV_SCALE_SPRING);
      scaleX.value = withSpring(1, SCALE_SPRING);
      scaleY.value = withSpring(1, SCALE_SPRING);
      if (iw > 0) {
        indicatorX.value = withSpring(PADDING_X + activeIdxSV.value * iw, POS_SPRING);
      }
    });

  const navAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: navScale.value }],
  }));

  const indicatorAnimatedStyle = useAnimatedStyle(() => ({
    width: itemWidth.value > 0 ? itemWidth.value : 0,
    opacity: itemWidth.value > 0 ? 1 : 0,
    transform: [
      { translateX: indicatorX.value },
      { scaleX: scaleX.value },
      { scaleY: scaleY.value },
    ],
  }));

  const bottomOffset = Math.max(insets.bottom, 12) + 8;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: bottomOffset }]}
    >
      <GestureDetector gesture={panGesture}>
        <Animated.View
          onLayout={handleLayout}
          style={[
            styles.shadowShell,
            {
              shadowColor: theme.glassNavShadow,
              shadowOpacity: theme.mode === 'dark' ? 0.52 : 0.14,
            },
            navAnimatedStyle,
          ]}
        >
          <View
            style={[
              styles.glassPill,
              {
                backgroundColor: theme.glassNavBg,
                borderColor: theme.glassNavBorder,
              },
            ]}
          >
            {Platform.OS !== 'web' ? (
              <BlurView
                intensity={theme.blurIntensity}
                tint={theme.blurTint}
                style={StyleSheet.absoluteFill}
              />
            ) : null}

            {/* Subtle top inner hairline specular highlight */}
            <View
              pointerEvents="none"
              style={[
                styles.topRim,
                { backgroundColor: theme.glassNavTopRim },
              ]}
            />

            {/* Elastic Liquid Indicator */}
            <Animated.View
              pointerEvents="none"
              style={[
                styles.liquidIndicator,
                {
                  backgroundColor: theme.liquidIndicatorBg,
                  borderColor: theme.liquidIndicatorBorder,
                },
                indicatorAnimatedStyle,
              ]}
            />

            {/* Navigation Items */}
            {state.routes.map((route, index) => {
              const isActive = state.index === index;
              const tint = isActive ? theme.navActiveText : theme.navInactiveText;
              return (
                <View
                  key={route.key}
                  style={styles.tabItem}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isActive }}
                >
                  <View
                    style={[
                      styles.iconWrap,
                      isActive && styles.iconWrapActive,
                    ]}
                  >
                    {renderTabIcon(route.name, tint, isActive)}
                  </View>
                  <Text
                    numberOfLines={1}
                    style={[
                      styles.label,
                      {
                        color: tint,
                        fontWeight: isActive ? '600' : '500',
                      },
                    ]}
                  >
                    {t(getTabLabelKey(route.name))}
                  </Text>
                </View>
              );
            })}
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 50,
  },
  shadowShell: {
    width: '100%',
    maxWidth: MAX_NAV_WIDTH,
    height: NAV_HEIGHT,
    borderRadius: 9999,
    shadowOffset: { width: 0, height: 18 },
    shadowRadius: 28,
    elevation: 16,
  },
  glassPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PADDING_X,
    borderRadius: 9999,
    borderWidth: 1,
    overflow: 'hidden',
  },
  topRim: {
    position: 'absolute',
    top: 0,
    left: 24,
    right: 24,
    height: StyleSheet.hairlineWidth,
    opacity: 0.9,
  },
  liquidIndicator: {
    position: 'absolute',
    top: 6,
    bottom: 6,
    left: 0,
    borderRadius: 9999,
    borderWidth: 1,
    zIndex: 1,
  },
  tabItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    zIndex: 2,
  },
  iconWrap: {
    transform: [{ translateY: 0 }, { scale: 1 }],
  },
  iconWrapActive: {
    transform: [{ translateY: -1 }, { scale: 1.06 }],
  },
  label: {
    fontSize: 10.5,
    letterSpacing: -0.2,
  },
});
