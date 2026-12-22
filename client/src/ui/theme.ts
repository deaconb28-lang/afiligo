import { createContext, useContext } from 'react';
import { Platform, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

export const C = {
  green: '#c1fb47', ink: '#09090c', dim: '#62636e', line: '#e3e4e9', gray: '#f1f2f5', field: '#d9dce4', soft: '#efffd2', page: '#ffffff',
};

/**
 * The design is drawn on a 480-wide phone board and a 1536-wide desktop board.
 * Styles are written in board units and multiplied by `k` when they reach React Native.
 */
export interface Layout {
  k: number;
  /** Phone-sized board (creator) versus desktop board (developer). */
  mob: boolean;
  /** Developer workspace on a small window: single column with a drawer. */
  narrow: boolean;
}
export const LayoutCtx = createContext<Layout>({ k: 1, mob: true, narrow: false });
export const useLayout = () => useContext(LayoutCtx);

/** Inherited text style, mirroring CSS inheritance in the prototype. */
export interface TextStyleCtx { size: number; w: number; ls: number; lh: number; family: 'Tight' | 'Inter' | 'Serif'; color: string; tabular?: boolean }
export const TextCtx = createContext<TextStyleCtx>({ size: 24, w: 400, ls: -0.432, lh: 1.25, family: 'Tight', color: C.ink });
export const mobText: TextStyleCtx = { size: 24, w: 400, ls: -0.432, lh: 1.25, family: 'Tight', color: C.ink };
export const deskText: TextStyleCtx = { size: 22, w: 400, ls: -0.396, lh: 1.25, family: 'Tight', color: C.ink };

const FACES = {
  Tight: [400, 480, 500, 550, 570, 600, 650, 670, 700, 730, 760, 780, 800, 850],
  Inter: [400, 480, 600, 700, 760, 850],
};
export function face(family: TextStyleCtx['family'], w: number) {
  if (family === 'Serif')
    return {
      fontFamily: Platform.select({ web: 'Georgia, "Times New Roman", serif', ios: 'Georgia', default: 'serif' }),
      fontWeight: w >= 600 ? ('700' as const) : ('400' as const),
    };
  const best = FACES[family].reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a));
  return { fontFamily: family + best };
}

const SCALED = /^(width|height|min(Width|Height)|max(Width|Height)|padding\w*|margin\w*|gap|rowGap|columnGap|fontSize|lineHeight|letterSpacing|border\w*(Width|Radius)|top|left|right|bottom|flexBasis)$/;
const caches = new WeakMap<object, { k: number; out: object }>();

/** Flattens a style and scales its lengths from board units to screen points. */
export function scale<T>(style: StyleProp<T>, k: number): T {
  if (!style) return style as T;
  const key = style as unknown as object;
  const hit = caches.get(key);
  if (hit?.k === k) return hit.out as T;
  const flat = StyleSheet.flatten(style as StyleProp<ViewStyle>) as unknown as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const p in flat) {
    const v = flat[p];
    out[p] = typeof v === 'number' && SCALED.test(p) ? v * k : v;
  }
  caches.set(key, { k, out });
  return out as T;
}
