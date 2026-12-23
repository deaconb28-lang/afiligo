import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, type EasingFunction, type EasingFunctionFactory, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { cash } from '@/lib/model';
import { useOverlay } from '@/lib/overlay';
import { useViewport } from './device';
import { Big, type TProps } from './kit';
import { C, scale, useLayout } from './theme';

const OVERSHOOT = Easing.bezier(0.19, 1.36, 0.4, 1);

function useEntrance(ms: number, easing: EasingFunction | EasingFunctionFactory = OVERSHOOT, replay?: unknown) {
  const quiet = useReducedMotion();
  const t = useSharedValue(quiet ? 1 : 0);
  useEffect(() => {
    if (quiet) {
      t.set(1);
      return;
    }
    t.set(0);
    t.set(withTiming(1, { duration: ms, easing }));
  }, [t, ms, easing, quiet, replay]);
  return t;
}

/** Rise-and-settle used by cards, artwork and KPI figures. */
export function Arrive({ children, style, ms = 450 }: { children?: ReactNode; style?: StyleProp<ViewStyle>; ms?: number }) {
  const { k } = useLayout();
  const t = useEntrance(ms);
  const a = useAnimatedStyle(() => ({
    opacity: Math.min(1, 0.6 + 0.4 * t.value),
    transform: [{ translateY: 12 * k * (1 - t.value) }, { scale: 0.96 + 0.04 * t.value }],
  }));
  return <Animated.View style={[scale(style, k), a]}>{children}</Animated.View>;
}

/** Ticks and the active tab underline. */
export function Pop({ children, style, ms = 400 }: { children?: ReactNode; style?: StyleProp<ViewStyle>; ms?: number }) {
  const { k } = useLayout();
  const t = useEntrance(ms, Easing.out(Easing.ease));
  const a = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(t.value, [0, 0.65, 1], [0.65, 1.1, 1]) }] }));
  return <Animated.View style={[scale(style, k), a]}>{children}</Animated.View>;
}

export function Progress({ value }: { value: number }) {
  const { k } = useLayout();
  const t = useEntrance(660, Easing.out(Easing.ease));
  const pct = Math.max(0, Math.min(100, value));
  const a = useAnimatedStyle(() => ({ width: `${pct * t.value}%` }));
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(pct), min: 0, max: 100 }}
      style={{ height: 18 * k, borderRadius: 20 * k, backgroundColor: '#eeeef2', overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', borderRadius: 20 * k, overflow: 'hidden' }, a]}>
        <LinearGradient colors={['#cdfb53', '#a9f03b']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
}

function Bar({ pct }: { pct: number }) {
  const { k } = useLayout();
  const t = useEntrance(650, Easing.out(Easing.ease));
  const a = useAnimatedStyle(() => ({ height: `${pct * t.value}%` }));
  return <Animated.View style={[{ flex: 1, backgroundColor: C.green, borderTopLeftRadius: 11 * k, borderTopRightRadius: 11 * k }, a]} />;
}
export function Bars({ values, height = 180 }: { values: number[]; height?: number }) {
  const { k } = useLayout();
  return (
    <View style={{ height: height * k, overflow: 'hidden', flexShrink: 0 }}>
      {[0, 1, 2, 3, 4].map((i) => <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: i * 44 * k, height: 1, backgroundColor: '#ddd' }} />)}
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 24 * k, paddingHorizontal: 15 * k, paddingVertical: 10 * k }}>
        {values.map((v, i) => <Bar key={i} pct={v} />)}
      </View>
    </View>
  );
}

/** Balance that counts up from zero over 610ms with a quartic ease. */
export function CountUp({ value, ...rest }: { value: number } & TProps) {
  const quiet = useReducedMotion();
  const [shown, setShown] = useState(quiet ? value : 0);
  useEffect(() => {
    if (quiet) return;
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      const f = Math.min(1, (performance.now() - start) / 610);
      setShown(value * (1 - (1 - f) ** 4));
      if (f < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, quiet]);
  return <Big {...rest} accessibilityLabel={cash(value)}>{cash(quiet ? value : shown)}</Big>;
}

const COLOURS = ['#aff928', '#ffca18', '#8551ff', '#0cd6aa', '#161616'];
interface Bit { x: number; y: number; ms: number; colour: string }
function Particle({ x, y, ms, colour, left, top }: Bit & { left: number; top: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(1, { duration: ms, easing: Easing.out(Easing.ease) }));
  }, [t, ms]);
  const a = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.36, 1], [1, 1, 0]),
    transform: [
      { translateX: interpolate(t.value, [0, 0.36, 1], [0, x, x * 1.2]) },
      { translateY: interpolate(t.value, [0, 0.36, 1], [0, y - 48, y + 110]) },
      { rotate: `${interpolate(t.value, [0, 0.36, 1], [0, 230, 580])}deg` },
      { scale: interpolate(t.value, [0, 0.36, 1], [0.1, 1, 1]) },
    ],
  }));
  return <Animated.View style={[{ position: 'absolute', left, top, width: 8, height: 13, borderRadius: 3, backgroundColor: colour }, a]} />;
}
/** Repeatable pseudo-random number, so rendering stays pure. */
const scatter = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
/** Confetti, thrown from the middle of the screen or of the open dialog. */
export function Confetti({ inDialog }: { inDialog: boolean }) {
  const shot = useOverlay((o) => o.burst);
  const quiet = useReducedMotion();
  const { width, height } = useViewport();
  const live = shot && shot.dialog === inDialog && !quiet ? shot : null;
  const bits = useMemo<Bit[]>(() => {
    if (!live) return [];
    return Array.from({ length: live.count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / live.count;
      const dist = 65 + scatter(live.id * 97 + i) * 125;
      return { x: Math.sin(angle) * dist, y: Math.cos(angle) * dist, ms: 900 + scatter(live.id * 53 + i * 7) * 450, colour: COLOURS[i % 5] };
    });
  }, [live]);
  useEffect(() => {
    if (!live) return;
    const t = setTimeout(() => useOverlay.setState((o) => (o.burst?.id === live.id ? { burst: null } : o)), 1500);
    return () => clearTimeout(t);
  }, [live]);
  if (!live) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {bits.map((b, i) => <Particle key={`${live.id}-${i}`} {...b} left={width / 2} top={height * (inDialog ? 0.44 : 0.38)} />)}
    </View>
  );
}
