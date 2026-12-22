import { useFocusEffect, usePathname } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { screenIndex } from '@/lib/nav';
import { burst } from '@/lib/overlay';
import { EASE } from './kit';

let last = -1;

/** Slides the board in from the side it sits on in the walkthrough, and fires confetti on celebratory screens. */
export function ScreenMotion({ children, style, celebrate }: { children: ReactNode; style?: StyleProp<ViewStyle>; celebrate?: boolean }) {
  const path = usePathname();
  const [own] = useState(path);
  const quiet = useReducedMotion();
  const t = useSharedValue(quiet ? 1 : 0);
  const dir = useSharedValue(1);
  useFocusEffect(
    useCallback(() => {
      const index = screenIndex(own);
      dir.set(index > last ? 20 : -20);
      last = index;
      if (!quiet) {
        t.set(0);
        t.set(withTiming(1, { duration: 290, easing: EASE }));
      }
      if (!celebrate) return;
      const timer = setTimeout(() => burst(), 200);
      return () => clearTimeout(timer);
    }, [own, celebrate, quiet, t, dir]),
  );
  const a = useAnimatedStyle(() => ({
    opacity: 0.6 + 0.4 * t.value,
    transform: [{ translateX: dir.value * (1 - t.value) }, { scale: 0.986 + 0.014 * t.value }],
  }));
  return <Animated.View testID="board" style={[style, a]}>{children}</Animated.View>;
}
