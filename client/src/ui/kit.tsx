import { Image as ExpoImage, type ImageContentFit } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useContext, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewProps, type ViewStyle, type ImageStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';

import iconPaths from './icons.json';
import images, { type ImageKey } from './images';
import { C, face, scale, TextCtx, useLayout, type TextStyleCtx } from './theme';

export type IconName = keyof typeof iconPaths;
export const EASE = Easing.bezier(0.19, 0.78, 0.22, 1);

/* ---------- layout ---------- */
type BoxProps = ViewProps & { style?: StyleProp<ViewStyle>; row?: boolean; between?: boolean; gap?: number; grow?: boolean };
/** A View whose lengths are in board units. */
export function Box({ style, row, between, gap, grow, ...rest }: BoxProps) {
  const { k } = useLayout();
  return (
    <View
      {...rest}
      style={[
        (row || between) && s.row,
        between && s.between,
        grow && s.grow,
        { gap: (gap ?? (row || between ? 14 : 0)) * k },
        scale(style, k),
      ]}
    />
  );
}
export const Row = (p: BoxProps) => <Box row {...p} />;
export const Between = (p: BoxProps) => <Box between {...p} />;
export const Flex = () => <View style={s.grow} />;

export function Inherit({ children, ...over }: Partial<TextStyleCtx> & { children: ReactNode }) {
  const base = useContext(TextCtx);
  return <TextCtx.Provider value={{ ...base, ...over }}>{children}</TextCtx.Provider>;
}

/* ---------- type ---------- */
export interface TProps extends Omit<TextProps, 'style'>, Partial<TextStyleCtx> {
  center?: boolean;
  /** Letter spacing in em, as CSS declares it. Otherwise the inherited pixel value is used. */
  em?: number;
  style?: StyleProp<TextStyle>;
}
export function T({ size, w, ls, lh, family, color, tabular, em, center, style, ...rest }: TProps) {
  const c = useContext(TextCtx);
  const { k } = useLayout();
  const fs = size ?? c.size;
  const line = lh ?? c.lh;
  const own = scale(StyleSheet.flatten(style), k) as TextStyle | undefined;
  // Tight headings would clip descenders on native without a little room below the last line.
  const drop = line < 1.1 ? fs * 0.14 * k : 0;
  const below = Number(own?.marginBottom ?? own?.marginVertical ?? own?.margin ?? 0);
  // Follows the phone's text size up to 1.3x; past that the fixed-size cards run out of room.
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[
        face(family ?? c.family, w ?? c.w),
        {
          fontSize: fs * k, lineHeight: fs * line * k, letterSpacing: (em !== undefined ? em * fs : (ls ?? c.ls)) * k,
          color: color ?? c.color, flexShrink: 1,
          ...((tabular ?? c.tabular) && { fontVariant: ['tabular-nums' as const] }),
        },
        center && s.center,
        own,
        drop > 0 && { paddingBottom: drop, marginBottom: below - drop },
      ]}
    />
  );
}
export const B = (p: TProps) => <T w={850} em={-0.035} lh={1.04} {...p} />;
export function H1(p: TProps) {
  const { mob, narrow } = useLayout();
  return <B accessibilityRole="header" size={mob ? 59 : narrow ? 48 : 68} {...p} />;
}
export function H2(p: TProps) {
  const { mob } = useLayout();
  return <B accessibilityRole="header" size={mob ? 35 : 36} {...p} />;
}
export const H3 = (p: TProps) => <B accessibilityRole="header" size={29} {...p} />;
export const Hero = (p: TProps) => <B accessibilityRole="header" size={65} lh={0.99} {...p} />;
export const Sub = (p: TProps) => <T w={480} color={C.dim} {...p} />;
export const Small = (p: TProps) => <T w={480} size={21} lh={1.2} color={C.dim} {...p} />;
export const Big = (p: TProps) => <T w={850} size={69} em={-0.05} lh={1.1} {...p} />;
export const Kicker = (p: TProps) => <T w={760} size={16} em={0.05} {...p} style={[{ textTransform: 'uppercase' }, p.style]} />;

/* ---------- pictures ---------- */
export const Ic = memo(function Ic({ n, z = 29, color, fill = 'none' }: { n: IconName; z?: number; color?: string; fill?: string }) {
  const { k } = useLayout();
  const c = useContext(TextCtx);
  const xml = `<svg viewBox="0 0 24 24" fill="${fill}" stroke="${color ?? c.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconPaths[n]}</svg>`;
  // Positioned, so icons stay above a button's gradient on the web.
  return <SvgXml xml={xml} width={z * k} height={z * k} style={{ position: 'relative' }} />;
});

export function Pic({ n, size, circle, plain, style, fit = 'cover', label }: {
  n: ImageKey; size?: number; circle?: boolean; plain?: boolean; style?: StyleProp<ImageStyle>; fit?: ImageContentFit; label?: string;
}) {
  const { k } = useLayout();
  return (
    <ExpoImage
      source={images[n]}
      contentFit={fit}
      accessible={!!label}
      accessibilityLabel={label}
      style={[
        size ? { width: size * k, height: size * k, borderRadius: circle ? (size * k) / 2 : plain ? 0 : size * k * 0.23 } : null,
        scale(style, k),
      ]}
    />
  );
}
/** Instagram, TikTok and YouTube artwork; every other channel uses the mail tile. */
export function Soc({ i, z = 45 }: { i: number; z?: number }) {
  const key = (['insta', 'tik', 'yt'] as const)[i];
  if (key) return <Pic n={key} size={z} />;
  return (
    <Box style={{ width: 48, height: 48, borderRadius: 13, backgroundColor: '#141414', alignItems: 'center', justifyContent: 'center' }}>
      <Ic n="mail" color="#fff" />
    </Box>
  );
}

const waveXml = `<svg viewBox="0 0 260 220" preserveAspectRatio="none">${Array.from({ length: 27 }, (_, i) =>
  `<path fill="none" stroke="#213b19" stroke-width=".85" d="M${i * 10} 240 C 250 ${50 + i * 7} 105 ${230 - i * 6} ${180 + i * 6} -20"/>`).join('')}</svg>`;
export const Wave = memo(function Wave() {
  return (
    <View style={s.wave} pointerEvents="none">
      <SvgXml xml={waveXml} width="100%" height="100%" />
    </View>
  );
});

/* ---------- pressables ---------- */
export type ToneName = 'lime' | 'black' | 'gray' | 'outline' | 'soft' | 'none';
const FILL: Record<ToneName, string | undefined> = { lime: C.green, black: '#090909', gray: C.gray, outline: '#fff', soft: C.soft, none: undefined };
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface PressProps {
  onPress?: () => void;
  label?: string;
  tone?: ToneName;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  size?: number;
  w?: number;
  disabled?: boolean;
  /** Extra accessibility state for tabs, chips and toggles. */
  selected?: boolean;
  checked?: boolean;
  role?: 'button' | 'link' | 'checkbox' | 'tab';
  testID?: string;
  hoverLift?: boolean;
}
/** Every button: the .95 → 1.02 → 1 spring with a lime flash on press, and a tint on hover. */
export function Press({ onPress, label, tone = 'none', style, children, size, w = 650, disabled, selected, checked, role = 'button', testID, hoverLift }: PressProps) {
  const { k } = useLayout();
  const c = useContext(TextCtx);
  const quiet = useReducedMotion();
  const [hover, setHover] = useState(false);
  const sc = useSharedValue(1);
  const flash = useSharedValue(0);
  const spring = useAnimatedStyle(() => ({ transform: [{ scale: sc.value }] }));
  const glow = useAnimatedStyle(() => ({ opacity: flash.value }));
  const press = () => {
    if (quiet) return;
    sc.set(withSequence(withTiming(0.95, { duration: 0 }), withTiming(1.02, { duration: 162, easing: EASE }), withTiming(1, { duration: 163, easing: EASE })));
    flash.set(withSequence(withTiming(1, { duration: 0 }), withTiming(0, { duration: 162, easing: EASE })));
  };
  const flat = scale(StyleSheet.flatten(style), k) as ViewStyle | undefined;
  const radius = flat?.borderRadius ?? 12 * k;
  const fs = size ?? c.size;
  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={press}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      disabled={disabled}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected, checked }}
      aria-checked={checked}
      testID={testID}
      style={[
        { borderRadius: radius, backgroundColor: FILL[tone] },
        tone === 'outline' && { borderWidth: 1.4 * k, borderColor: '#d5d8df' },
        disabled && { opacity: 0.45 },
        flat,
        hoverLift && hover && s.lift,
        spring,
      ]}>
      {tone === 'lime' && (
        <LinearGradient colors={['#cbff48', '#bdfb4c']} start={{ x: 0, y: 0.3 }} end={{ x: 1, y: 0.7 }} style={[StyleSheet.absoluteFill, { borderRadius: radius }]} />
      )}
      {hover && tone !== 'lime' && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, backgroundColor: '#151d3010' }]} />}
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, backgroundColor: '#b8f94066' }, glow]} />
      <TextCtx.Provider value={{ ...c, size: fs, w, ls: -0.022 * fs, color: tone === 'black' ? '#fff' : c.color }}>{children}</TextCtx.Provider>
    </AnimatedPressable>
  );
}

/** Text of a button, or children as given. */
const label = (v: ReactNode, props?: TProps) => (typeof v === 'string' ? <T {...props}>{v}</T> : v);

export function Cta({ children, icon, tone = 'lime', style, label: aria, onPress, center = true }: PressProps & { icon?: IconName; center?: boolean }) {
  const { mob } = useLayout();
  // Conversations in the assistant screens use the larger phone-size buttons.
  const { family } = useContext(TextCtx);
  const large = mob || family !== 'Tight';
  return (
    <Press tone={tone} onPress={onPress} size={large ? 27 : 24} w={760} label={aria ?? (typeof children === 'string' ? children : undefined)}
      style={[s.cta, { minHeight: large ? 67 : 57, borderRadius: 17 }, style]}>
      {icon && <Ic n={icon} />}
      {label(children, { center })}
    </Press>
  );
}
export function Chip({ children, icon, end, on, tone, onPress, small, style, label: aria, strip }: PressProps & { icon?: IconName; end?: IconName; on?: boolean; small?: boolean; strip?: boolean }) {
  const { mob } = useLayout();
  const size = strip ? 17 : mob ? 19 : small ? 19 : 23;
  const pad = strip ? { paddingVertical: 11, paddingHorizontal: 0 } : mob ? { paddingVertical: 12, paddingHorizontal: 16 } : small ? { paddingVertical: 8, paddingHorizontal: 14 } : { paddingVertical: 12, paddingHorizontal: 22 };
  return (
    <Press tone={on ? 'lime' : tone ?? 'gray'} onPress={onPress} size={size} selected={on} label={aria ?? (typeof children === 'string' ? children : undefined)}
      style={[s.chip, pad, { borderRadius: mob ? 60 : 14 }, tone === 'black' && { backgroundColor: '#111' }, style]}>
      {icon && <Ic n={icon} />}
      {label(children, { numberOfLines: 1, center: true })}
      {end && <Ic n={end} />}
    </Press>
  );
}
export const Mini = (p: Parameters<typeof Chip>[0]) => <Chip small {...p} />;
export function Chips({ items, sel, onSelect }: { items: readonly string[]; sel: number; onSelect: (i: number) => void }) {
  const { narrow } = useLayout();
  return (
    <Row style={narrow ? s.wrap : undefined}>
      {items.map((v, i) => <Chip key={v} on={sel === i} onPress={() => onSelect(i)}>{v}</Chip>)}
    </Row>
  );
}
/** Round 51-unit icon button. */
export function IconBtn({ n, label: aria, onPress, on, tone, z, children, size = 51 }: { n?: IconName; label: string; onPress: () => void; on?: boolean; tone?: ToneName; z?: number; children?: ReactNode; size?: number }) {
  return (
    <Press tone={on ? 'lime' : tone} onPress={onPress} label={aria} selected={on} style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}>
      {n ? <Ic n={n} z={z} /> : children}
    </Press>
  );
}

/* ---------- composites ---------- */
export function Line({ title, sub, inMenu, titleSize }: { title: string; sub?: string; inMenu?: boolean; titleSize?: number }) {
  const { mob } = useLayout();
  return (
    <Box grow gap={mob ? (inMenu ? 3 : 6) : 6}>
      <B size={titleSize ?? (inMenu && mob ? 25 : undefined)} w={inMenu && mob ? 780 : 850} em={inMenu ? -0.02 : -0.035}>{title}</B>
      {!!sub && <Small style={inMenu && mob ? { marginTop: 2 } : undefined}>{sub}</Small>}
    </Box>
  );
}
export function Menu({ icon, art, title, sub, onPress, end, sep, note, padV }: {
  icon?: IconName; art?: ReactNode; title: string; sub?: string; onPress: () => void; end?: ReactNode; sep?: boolean; note?: boolean; padV?: number;
}) {
  const { mob } = useLayout();
  return (
    <Press onPress={onPress} label={title} tone={note ? 'gray' : 'none'}
      style={[s.row, { minHeight: 67, gap: mob ? 15 : 16, borderRadius: 12 }, note && { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 16 },
        sep && { paddingVertical: padV ?? 11, borderRadius: 0, borderBottomWidth: 1, borderColor: C.line }]}>
      {icon ? <Box style={s.menuIcon}><Ic n={icon} /></Box> : art}
      <Line title={title} sub={sub} inMenu />
      {end === undefined ? <Ic n="chevron-right" z={24} /> : typeof end === 'string' ? <T>{end}</T> : end}
    </Press>
  );
}
export function Badge({ children, kind = '' }: { children: string; kind?: '' | 'pending' | 'bad' | 'light' }) {
  const [bg, fg] = { '': ['#effbd8', '#265223'], pending: ['#fff1bc', '#513c05'], bad: ['#ffdddd', '#96251d'], light: [C.gray, '#265223'] }[kind];
  return (
    <Box style={{ backgroundColor: bg, paddingVertical: 7, paddingHorizontal: 13, borderRadius: 30, alignItems: 'center', flexShrink: 0 }}>
      <T size={19} w={600} color={fg} numberOfLines={1}>{children}</T>
    </Box>
  );
}
export const Note = ({ children, soft, style }: { children: ReactNode; soft?: boolean; style?: StyleProp<ViewStyle> }) => (
  <Row style={[{ borderRadius: 19, padding: 20, backgroundColor: soft ? C.soft : C.gray }, style]}>{children}</Row>
);
export function GreenBox({ children, style, wave }: { children?: ReactNode; style?: StyleProp<ViewStyle>; wave?: boolean }) {
  const { k } = useLayout();
  return (
    <Box style={[{ borderRadius: 22, overflow: 'hidden', padding: 21 }, style]}>
      <LinearGradient colors={['#d0ff51', '#bffc41']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 22 * k }]} />
      {wave && <Wave />}
      {children}
    </Box>
  );
}
export function Edge({ children, gap = 14, pad, style }: { children?: ReactNode; gap?: number; pad?: number; style?: StyleProp<ViewStyle> }) {
  const { mob } = useLayout();
  return (
    <Box gap={gap} style={[s.edge, mob ? { paddingVertical: 13, paddingHorizontal: 17 } : { padding: pad ?? 23 }, style]}>
      <Inherit w={500}>{children}</Inherit>
    </Box>
  );
}
export function Stat({ v, t, size = 29 }: { v: string | number; t: string; size?: number }) {
  return (
    <Box gap={3}>
      <T w={850} size={size} em={-0.035} lh={1.04} color="#101015">{v}</T>
      <Small>{t}</Small>
    </Box>
  );
}
export const Avatar = ({ i, name }: { i: number; name: string }) => (
  <Row><Pic n={`person${i}` as ImageKey} size={49} circle /><B em={-0.02} numberOfLines={1}>{name}</B></Row>
);

export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { justifyContent: 'space-between' },
  wrap: { flexWrap: 'wrap', maxWidth: '100%' },
  grow: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
  center: { textAlign: 'center' },
  wave: { position: 'absolute', top: 0, right: 0, height: '100%', width: '65%' },
  cta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, paddingVertical: 10, paddingHorizontal: 20, flexShrink: 0 },
  chip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, flexShrink: 0 },
  menuIcon: { width: 51, height: 51, borderRadius: 14, backgroundColor: '#f4f5f7', alignItems: 'center', justifyContent: 'center' },
  edge: { borderWidth: 1.7, borderColor: C.field, backgroundColor: '#fff', borderRadius: 13 },
  lift: { top: -3, boxShadow: '0 8px 18px #0001' },
});
