import { useEffect } from 'react';
import Animated, { Easing, useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Defs, G, LinearGradient, Path, Polygon, Polyline, Stop, Text as SvgText } from 'react-native-svg';
import { View } from 'react-native';

import { Between, Small } from './kit';
import { useLayout } from './theme';

const AnimatedLine = Animated.createAnimatedComponent(Polyline);
const TREND = [1, 2, 1, 3, 2, 1, 2, 3, 4, 2, 3, 2, 4, 3, 5, 4, 6, 5, 4, 6, 5, 7, 6, 8, 7, 9];

/** Subscriber trend. The line draws itself in over a second. */
export function SubscriberChart({ count, period }: { count: number; period: number }) {
  const { k, narrow } = useLayout();
  const quiet = useReducedMotion();
  const pts = TREND.map((y, i) => [i * 28, 172 - (count ? y * 17 : 0)] as const);
  const line = pts.map((p) => p.join(',')).join(' ');
  const length = pts.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
  const t = useSharedValue(quiet ? 1 : 0);
  useEffect(() => {
    if (!quiet) t.set(withTiming(1, { duration: 1000, easing: Easing.out(Easing.ease) }));
  }, [t, quiet]);
  const draw = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - t.value) }));
  const labels = period === 0 ? ['Dec 1', 'Dec 7', 'Dec 13', 'Dec 19', 'Dec 25', 'Dec 31'] : ['Start', 'Today'];
  return (
    <>
      <View accessible accessibilityRole="image" accessibilityLabel={`${count} new subscribers, trending up`} style={narrow ? { width: '100%', aspectRatio: 746 / 185 } : { height: 188 * k }}>
        <Svg width="100%" height="100%" viewBox="-36 0 746 185">
          <Defs><LinearGradient id="trend" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#bcf841" /><Stop offset="1" stopColor="#f6fee9" /></LinearGradient></Defs>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <G key={i}>
              <Path d={`M0 ${172 - i * 32}H700`} stroke="#e3e4e8" />
              <SvgText x={-21} y={177 - i * 32} textAnchor="middle" fontSize={16} fill="#676b77" fontFamily="Tight400">{String(i * 2)}</SvgText>
            </G>
          ))}
          <Polygon fill="url(#trend)" points={`0,174 ${line} 700,174`} />
          <AnimatedLine animatedProps={draw} points={line} stroke="#000" strokeWidth={3} fill="none" strokeDasharray={[length, length]} />
        </Svg>
      </View>
      <Between>{labels.map((l) => <Small key={l} size={narrow ? 17 : undefined}>{l}</Small>)}</Between>
    </>
  );
}
