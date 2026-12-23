import { usePathname } from 'expo-router';
import { useContext, useMemo, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { eventsDemo, info, resetDemo } from '@/lib/actions';
import { pendingApps } from '@/lib/model';
import { to } from '@/lib/nav';
import { useStore } from '@/lib/store';
import { Wordmark } from './brand';
import { Badge, Between, Box, Flex, H1, Ic, IconBtn, Pic, Press, Row, s as kit, T, type IconName } from './kit';
import { Arrive } from './motion';
import { ScreenMotion } from './screen-motion';
import { C, deskText, LayoutCtx, TextCtx, useLayout } from './theme';

const NAV: { t: string; icon: IconName; href: string; also?: string[] }[] = [
  { t: 'Overview', icon: 'house', href: '/developer/overview' },
  { t: 'Campaigns', icon: 'megaphone', href: '/developer/campaigns', also: ['/developer/campaigns/new', '/developer/campaigns/plan'] },
  { t: 'Creators', icon: 'users', href: '/developer/creators', also: ['/developer/creators/find'] },
  { t: 'Creative library', icon: 'image', href: '/developer/library' },
  { t: 'Applications', icon: 'circle-check', href: '/developer/applications' },
  { t: 'Payouts', icon: 'coins', href: '/developer/payouts' },
  { t: 'Funding', icon: 'shield-check', href: '/developer/funding' },
  { t: 'Insights', icon: 'chart-no-axes-column', href: '/developer/insights' },
  { t: 'Plans & fees', icon: 'layers', href: '/developer/plans' },
  { t: 'AI & API', icon: 'sparkles', href: '/developer/ai', also: ['/developer/assistant'] },
  { t: 'Settings', icon: 'settings', href: '/developer/settings' },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const pending = useStore((s) => pendingApps(s).length);
  const plan = useStore((s) => s.plan);
  const go = (href: string) => {
    onNavigate?.();
    to(href);
  };
  const item = { flexDirection: 'row', alignItems: 'center', gap: 15, paddingVertical: 11, paddingHorizontal: 15 } as const;
  return (
    <>
      <Box style={{ marginLeft: 19, marginBottom: 20, height: 51.5, justifyContent: 'center' }}><Wordmark width={198} /></Box>
      <Press label="Rocco workspace" onPress={() => go('/developer/connect')} size={22}
        style={[item, { borderWidth: 1, borderColor: C.field, height: 68, marginBottom: 18 }]}>
        <Pic n="Rocco" size={44} /><T>Rocco</T><Flex /><Ic n="chevron-down" />
      </Press>
      {NAV.map(({ t, icon, href, also }) => {
        const on = path === href || !!also?.includes(path);
        return (
          <Press key={href} role="link" label={t} selected={on} tone={on ? 'lime' : 'none'} onPress={() => go(href)} size={22} style={[item, { height: 49.5 }]}>
            <Ic n={icon} z={26} /><T>{t}</T>
            {t === 'Applications' && pending > 0 && <View style={{ marginVertical: -6 }}><Badge>{String(pending)}</Badge></View>}
          </Press>
        );
      })}
      <View style={{ flexGrow: 1 }} />
      {!!onNavigate && (
        <Press label="Switch role" onPress={() => go('/demo')} size={22} style={item}><Ic n="refresh-cw" z={26} /><T>Switch role</T></Press>
      )}
      {!!onNavigate && Platform.OS !== 'web' && (
        // The website keeps these in its top bar.
        <>
          <Press label="Simulate activity" onPress={() => { onNavigate(); eventsDemo(); }} size={22} style={item}><Ic n="play" z={26} /><T>Simulate activity</T></Press>
          <Press label="Reset demo" onPress={() => { onNavigate(); resetDemo(); }} size={22} style={item}><Ic n="trash-2" z={26} /><T>Reset demo</T></Press>
        </>
      )}
      <Press label="Account" onPress={() => info('Rocco', `Workspace owner · ${plan} plan`)} size={22} style={item}>
        <Pic n="owner" size={44} circle /><T>Deacon</T><Flex /><Ic n="chevron-down" />
      </Press>
    </>
  );
}

/** Board scale for the workspace: 1536 × 1024 maps to the window, then the content column stretches to fill it. */
export function useDeskLayout() {
  const { width, height } = useWindowDimensions();
  const narrow = width < 860;
  const k = narrow ? Math.min(1, Math.max(0.74, width / 480)) : Math.min(1.25, Math.max(0.68, Math.min(width / 1536, (height - 62) / 1024)));
  return useMemo(() => ({ k, mob: false, narrow }), [k, narrow]);
}

export function DeskFrame({ rail, children, railTint, celebrate, plain }: { /** Leaves out the demo workspace's shortcut. */ plain?: boolean; rail: (close?: () => void) => ReactNode; children: ReactNode; railTint?: string; celebrate?: boolean }) {
  const layout = useDeskLayout();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const { k, narrow } = layout;
  const railStyle = { width: 274 * k, backgroundColor: railTint ?? '#fff', borderRightWidth: StyleSheet.hairlineWidth, borderColor: C.line };
  const railBox = (close?: () => void) => (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
      <Box gap={5} style={{ flexGrow: 1, paddingVertical: 22, paddingHorizontal: 14 }}>{rail(close)}</Box>
    </ScrollView>
  );
  return (
    <LayoutCtx.Provider value={layout}>
      <TextCtx.Provider value={deskText}>
        <ScreenMotion celebrate={celebrate} style={{ flex: 1, backgroundColor: '#fff', flexDirection: narrow ? 'column' : 'row', paddingTop: insets.top }}>
          {narrow ? (
            <Between style={{ paddingHorizontal: 16, height: 66, borderBottomWidth: 1, borderColor: C.line }}>
              <IconBtn n="list" label="Open menu" onPress={() => setOpen(true)} />
              <Wordmark width={160} />
              {plain ? <View style={{ width: 51 * k }} /> : <IconBtn label="Rocco workspace" onPress={() => to('/developer/connect')}><Pic n="Rocco" size={40} /></IconBtn>}
            </Between>
          ) : <View style={railStyle}>{railBox()}</View>}
          {children}
          {narrow && open && (
            <View style={[StyleSheet.absoluteFill, { zIndex: 5 }]}>
              <Pressable accessibilityLabel="Close menu" onPress={() => setOpen(false)} style={[StyleSheet.absoluteFill, { backgroundColor: '#13172170' }]} />
              <Arrive ms={300} style={{ height: '100%', alignSelf: 'flex-start' }}>
                <View style={[railStyle, { flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }]}>{railBox(() => setOpen(false))}</View>
              </Arrive>
            </View>
          )}
        </ScreenMotion>
      </TextCtx.Provider>
    </LayoutCtx.Provider>
  );
}

function DeskBody({ children, gap }: { children: ReactNode; gap: number }) {
  const { narrow } = useLayout();
  return (
    <KeyboardAvoidingView style={kit.grow} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Box gap={gap} style={{ flexGrow: 1, paddingVertical: 24, paddingHorizontal: narrow ? 20 : 30, paddingBottom: narrow ? 50 : 24 }}>{children}</Box>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
/** Developer screen: sidebar plus scrolling workspace. */
export function Desk({ children, gap = 28, rail }: { children: ReactNode; gap?: number; rail?: (close?: () => void) => ReactNode }) {
  return <DeskFrame rail={rail ?? ((close) => <Sidebar onNavigate={close} />)} plain={!!rail}><DeskBody gap={gap}>{children}</DeskBody></DeskFrame>;
}

export function Head({ title, children }: { title: string; children?: ReactNode }) {
  const { narrow } = useLayout();
  return (
    <Between style={narrow ? kit.wrap : undefined}>
      <H1>{title}</H1>
      {children && <Row style={narrow ? kit.wrap : undefined}>{children}</Row>}
    </Between>
  );
}

/** Two weighted columns, stacked in a narrow window. */
export function TwoCol({ a, b, ratio = [1, 1], gap = 24, grow = true }: { a: ReactNode; b: ReactNode; ratio?: [number, number]; gap?: number; grow?: boolean }) {
  const { narrow } = useLayout();
  if (narrow) return <Box gap={28}><Box gap={gap}>{a}</Box><Box gap={gap}>{b}</Box></Box>;
  return (
    <Box gap={28} style={{ flexDirection: 'row', flexGrow: grow ? 1 : 0 }}>
      <Box gap={gap} style={{ flex: ratio[0], minWidth: 0 }}>{a}</Box>
      <Box gap={gap} style={{ flex: ratio[1], minWidth: 0 }}>{b}</Box>
    </Box>
  );
}

export function Kpis({ items, padV = 20 }: { items: [string, string | number][]; padV?: number }) {
  const { narrow } = useLayout();
  return (
    <Box gap={narrow ? 14 : 18} style={{ flexDirection: narrow ? 'column' : 'row', paddingVertical: padV }}>
      {items.map(([t, v], i) => (
        <Box key={t} style={[{ paddingVertical: 3, paddingHorizontal: narrow ? 0 : 21 }, !narrow && { flex: 1, borderRightWidth: i < items.length - 1 ? 1 : 0, borderColor: C.line }]}>
          <T>{t}</T>
          <Arrive ms={400}><T w={850} size={narrow ? 46 : 58} em={-0.035} lh={1.04} tabular={false} style={{ marginVertical: 7 }} numberOfLines={1}>{String(v)}</T></Arrive>
        </Box>
      ))}
    </Box>
  );
}

/** Table with proportional columns. Narrow windows scroll it sideways. */
export function Table({ cols, widths, rows, onRow, active, rowHeight = 59, padV, size = 23, rowLabel }: {
  cols: string[]; widths: number[]; rows: ReactNode[][]; onRow?: (i: number) => void; active?: number; rowHeight?: number; padV?: number; size?: number; rowLabel?: (i: number) => string;
}) {
  const { narrow, k } = useLayout();
  const base = useContext(TextCtx);
  const total = widths.reduce((a, b) => a + b, 0);
  const cell = (i: number): StyleProp<ViewStyle> => ({ width: `${(100 * widths[i]) / total}%`, paddingHorizontal: 9, justifyContent: 'center', alignItems: 'flex-start' });
  const body = (
    <TextCtx.Provider value={{ ...base, size, w: base.family === 'Tight' ? 400 : 500, tabular: base.family === 'Tight' }}>
      <Box style={narrow ? { width: Math.max(440, total * 0.72) } : undefined}>
        <Box style={{ flexDirection: 'row', height: 44, borderBottomWidth: 1, borderColor: C.line }}>
          {cols.map((c, i) => <Box key={c} style={cell(i)}><T size={19} w={550} color="#606572" numberOfLines={1}>{c}</T></Box>)}
        </Box>
        {rows.map((r, i) => {
          const line = r.map((c, j) => <Box key={j} style={cell(j)}>{typeof c === 'string' || typeof c === 'number' ? <T numberOfLines={1}>{String(c)}</T> : c}</Box>);
          const style: StyleProp<ViewStyle> = { flexDirection: 'row', minHeight: rowHeight, paddingVertical: padV, borderBottomWidth: 1, borderColor: C.line, borderRadius: 0, backgroundColor: active === i ? '#e4fbaf' : undefined };
          return onRow ? (
            <Press key={i} label={rowLabel?.(i) ?? r.filter((c) => typeof c === 'string' || typeof c === 'number').join(', ')} onPress={() => onRow(i)} w={400} style={style}>{line}</Press>
          ) : <Box key={i} style={style}>{line}</Box>;
        })}
      </Box>
    </TextCtx.Provider>
  );
  return narrow ? <ScrollView horizontal contentContainerStyle={{ paddingBottom: 6 * k }}>{body}</ScrollView> : body;
}
export const Pair = ({ t, children }: { t: string; children: ReactNode }) => (
  <Between><T>{t}</T>{typeof children === 'string' ? <T w={850} em={-0.035} lh={1.04}>{children}</T> : children}</Between>
);
