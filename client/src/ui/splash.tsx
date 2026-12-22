import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Wordmark } from './brand';
import { useSplashGate } from './overlay';
import { C, useLayout } from './theme';

let seen = false;

/** Covers its parent on the first visit to role selection. */
export function Splash() {
  const [show, skip] = useSplashGate();
  const { k } = useLayout();
  const word = useSharedValue(0);
  const fade = useSharedValue(1);
  const first = !seen;
  useEffect(() => {
    word.set(withTiming(1, { duration: 720, easing: Easing.bezier(0.2, 0.85, 0.31, 1.16) }));
    fade.set(withDelay(1250, withTiming(0, { duration: 350 })));
    return () => {
      seen = true;
    };
  }, [word, fade]);
  const cover = useAnimatedStyle(() => ({ opacity: fade.value }));
  const width = 360;
  const wipe = useAnimatedStyle(() => ({ width: Math.min(1, word.value) * width * k }));
  const slide = useAnimatedStyle(() => ({
    opacity: Math.min(1, word.value),
    transform: [{ translateX: -0.15 * width * k * (1 - word.value) }, { scale: 0.79 + 0.21 * word.value }],
  }));
  if (!show || !first) return null;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: C.green, zIndex: 8 }, cover]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Skip splash" onPress={skip} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={[{ width: width * k }, slide]}>
          <Animated.View style={[{ overflow: 'hidden' }, wipe]}>
            <View style={{ width: width * k }}><Wordmark width={width} /></View>
          </Animated.View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}
