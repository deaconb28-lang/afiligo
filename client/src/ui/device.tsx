import { usePathname } from 'expo-router';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Modal, Platform, StyleSheet, Text, useWindowDimensions, View, type ModalProps, type ViewStyle } from 'react-native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';

/** iPhone 17 Pro, in points: the screen iOS gives an app, its safe areas and corner radius. */
const SCREEN = { width: 402, height: 874 };
const INSETS = { top: 62, bottom: 34, left: 0, right: 0 };
const RADIUS = 62;
const EDGE = 13; // black border plus the metal band
const MARGIN = 12;

interface Frame { scale: number; area: number }
const FrameCtx = createContext<Frame | null>(null);

/** The size a screen has to work with: the simulated iPhone's when there is one, otherwise the window's. */
export function useViewport() {
  const window = useWindowDimensions();
  return useContext(FrameCtx) ? SCREEN : window;
}

const isPhone = (path: string) => path === '/demo' || path.startsWith('/creator') || path === '/live' || path === '/live/creator';

/** Real phones already are the frame. Computers get it at any width a phone wouldn't have; touch screens only at tablet size. */
const roomFor = (width: number) => {
  if (Platform.OS !== 'web') return false;
  if (globalThis.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return width > 440;
  return width >= 600 && Math.min(globalThis.screen.width, globalThis.screen.height) >= 600;
};

const clock = () => {
  const now = new Date();
  return `${now.getHours() % 12 || 12}:${String(now.getMinutes()).padStart(2, '0')}`;
};
/** What iOS draws over every app: time, signal, Dynamic Island and home indicator. */
function System() {
  const [time, tick] = useState(clock);
  useEffect(() => {
    const t = setInterval(() => tick(clock()), 5000);
    return () => clearInterval(t);
  }, []);
  return (
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      <Text style={css.time}>{time}</Text>
      <View style={css.island} />
      <Svg width={78} height={13} viewBox="0 0 78 13" style={css.status}>
        {[4, 6.5, 9.5, 12.5].map((h, i) => <Rect key={h} x={i * 5} y={12.5 - h} width={3.2} height={h} rx={1} />)}
        <Path d="M33.5 2.6c2.3 0 4.4.9 6 2.4l1.2-1.2A10.3 10.3 0 0 0 33.5.9c-2.8 0-5.3 1.1-7.2 2.9l1.2 1.2a8.7 8.7 0 0 1 6-2.4Zm0 3.9c1.2 0 2.3.5 3.2 1.3l1.2-1.3a6.5 6.5 0 0 0-8.8 0l1.2 1.3c.9-.8 2-1.3 3.2-1.3Zm1.8 2.8a2.7 2.7 0 0 0-3.6 0l1.8 1.9 1.8-1.9Z" />
        <Rect x={49.5} y={0.9} width={24} height={11.5} rx={3.6} fill="none" stroke="#000" strokeOpacity={0.35} />
        <Rect x={51} y={2.4} width={21} height={8.5} rx={2.3} />
        <Path d="M75 4.7v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fillOpacity={0.4} />
      </Svg>
      <View style={css.home} />
    </View>
  );
}

const BUTTONS: ViewStyle[] = [
  { left: -2, top: 168, height: 33 }, { left: -2, top: 231, height: 64 }, { left: -2, top: 311, height: 64 },
  { right: -2, top: 258, height: 104 }, { right: -2, top: 498, height: 64 },
];

/**
 * On a computer, creator screens run inside a simulated iPhone: laid out at its exact size in points with its safe areas,
 * then scaled to fit the window. Phones, the installed app and developer screens fill the window as usual.
 * The tree keeps one shape either way, so switching roles never remounts the navigator.
 */
export function Device({ children }: { children: ReactNode }) {
  const path = usePathname();
  const window = useWindowDimensions();
  const real = useSafeAreaInsets();
  const [area, setArea] = useState(0);
  const on = isPhone(path) && roomFor(window.width);
  const height = area || window.height - 62;
  const scale = Math.min(1, (height - 2 * (EDGE + MARGIN)) / SCREEN.height, (window.width - 2 * (EDGE + MARGIN)) / SCREEN.width);
  const frame = useMemo(() => (on ? { scale, area: height } : null), [on, scale, height]);
  return (
    <FrameCtx.Provider value={frame}>
      <SafeAreaInsetsContext.Provider value={on ? INSETS : real}>
        <View onLayout={(e) => setArea(e.nativeEvent.layout.height)} style={[css.fill, on && css.stage]}>
          <View testID={on ? 'iphone' : undefined} style={on ? [css.phone, { transform: [{ scale }] }] : css.fill}>
            {on && BUTTONS.map((b, i) => <View key={i} style={[css.button, b, { marginHorizontal: -EDGE }]} />)}
            {on && <View style={css.metal}><View style={css.black} /></View>}
            <View key="screen" style={on ? css.screen : css.fill}>
              {children}
              {on && <System />}
            </View>
          </View>
        </View>
      </SafeAreaInsetsContext.Provider>
    </FrameCtx.Provider>
  );
}

/** A modal that opens on the simulated iPhone's screen instead of over the whole website. */
export function DeviceModal({ children, animationType, ...rest }: ModalProps) {
  const frame = useContext(FrameCtx);
  return (
    <Modal {...rest} transparent animationType={frame ? 'none' : animationType}>
      {frame ? (
        <View pointerEvents="box-none" style={[css.over, { height: frame.area }]}>
          <View style={[SCREEN, css.clip, { transform: [{ scale: frame.scale }] }]}>
            {children}
            <System />
          </View>
        </View>
      ) : children}
    </Modal>
  );
}

/** Undoes the phone's scale around a control that reads raw pointer positions, so dragging stays under the finger. */
export function PointerSpace({ children }: { children: ReactNode }) {
  const scale = useContext(FrameCtx)?.scale ?? 1;
  return <View style={{ width: `${scale * 100}%`, transformOrigin: 'left center', transform: [{ scale: 1 / scale }] }}>{children}</View>;
}

/** The same iPhone body around a picture of a screen, sized by its container. */
export function PhoneShot({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const [width, setWidth] = useState(250);
  const u = width / (SCREEN.width + 2 * EDGE);
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={[{ padding: EDGE * u, borderRadius: (RADIUS + EDGE) * u, backgroundColor: '#050506', boxShadow: `inset 0 0 0 ${Math.max(1, 3 * u)}px #8d9096, 0 10px 40px #0003` }, style]}>
      <View style={{ width: '100%', borderRadius: RADIUS * u, overflow: 'hidden', backgroundColor: '#fff' }}>{children}</View>
      <View style={{ position: 'absolute', alignSelf: 'center', top: (EDGE + 14) * u, width: 118 * u, height: 35 * u, borderRadius: 18 * u, backgroundColor: '#000' }} />
    </View>
  );
}

const css = StyleSheet.create({
  fill: { flex: 1 },
  stage: {
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    ...Platform.select({ web: { backgroundImage: 'radial-gradient(ellipse at 50% 40%, #fafbfc, #dfe4ee)' } as object, default: {} }),
  },
  phone: { ...SCREEN, flexShrink: 0 },
  screen: { ...StyleSheet.absoluteFill, borderRadius: RADIUS, overflow: 'hidden', backgroundColor: '#fff' },
  metal: {
    position: 'absolute', top: -EDGE, left: -EDGE, right: -EDGE, bottom: -EDGE, padding: 3, borderRadius: RADIUS + EDGE, backgroundColor: '#8d9096',
    boxShadow: 'inset 0 0 2px 1px #d9dbe0, inset 0 0 5px 2px #55585e, 0 30px 70px #19213b38, 0 6px 18px #19213b1f',
  },
  black: { flex: 1, borderRadius: RADIUS + EDGE - 3, backgroundColor: '#050506' },
  button: { position: 'absolute', width: 5, borderRadius: 2, backgroundColor: '#74777d' },
  over: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  clip: { flexShrink: 0, borderRadius: RADIUS, overflow: 'hidden' },
  // Apple's own font where the visitor has it, as iOS uses for the clock.
  time: {
    position: 'absolute', top: 21, left: 0, width: 138, textAlign: 'center', fontSize: 17, lineHeight: 22, fontWeight: '600', color: '#000',
    ...Platform.select({ web: { fontFamily: '-apple-system, "SF Pro Text", Inter600, sans-serif' }, default: {} }),
  },
  island: { position: 'absolute', top: 14, left: (SCREEN.width - 125) / 2, width: 125, height: 37, borderRadius: 19, backgroundColor: '#000' },
  status: { position: 'absolute', top: 26, right: 31 },
  home: { position: 'absolute', bottom: 8, left: (SCREEN.width - 139) / 2, width: 139, height: 5, borderRadius: 3, backgroundColor: '#000' },
});
