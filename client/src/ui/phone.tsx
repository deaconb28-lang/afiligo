import { usePathname } from 'expo-router';
import { useMemo, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { back, to } from '@/lib/nav';
import { useStore } from '@/lib/store';
import { Wordmark } from './brand';
import { Box, Ic, IconBtn, Pic, Press, Row, T, type IconName } from './kit';
import { Pop } from './motion';
import { ScreenMotion } from './screen-motion';
import { C, LayoutCtx, mobText, TextCtx } from './theme';

const TABS: { icon: IconName; label: string; href: string }[] = [
  { icon: 'house', label: 'Discover', href: '/creator/discover' },
  { icon: 'megaphone', label: 'Campaigns', href: '/creator/campaigns' },
  { icon: 'bell', label: 'Alerts', href: '/creator/alerts' },
  { icon: 'wallet', label: 'Earnings', href: '/creator/earnings' },
  { icon: 'user-round', label: 'Profile', href: '/creator/profile' },
];

function TabBar() {
  const path = usePathname();
  const unread = useStore((s) => s.unread);
  return (
    <Box accessibilityRole="tablist" style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: C.line, paddingTop: 9, paddingHorizontal: 5, paddingBottom: 3 }}>
      {TABS.map(({ icon, label, href }) => {
        const sel = path === href || (label === 'Campaigns' && path.startsWith('/creator/links'));
        return (
          <Press key={href} role="tab" label={label} selected={sel} onPress={() => to(href)} size={16} w={sel ? 850 : 650}
            style={{ flex: 1, height: 61, alignItems: 'center', gap: 6 }}>
            <Pop key={sel ? "selected" : "idle"} ms={sel?380:0}>
              <Ic n={icon} z={28} color={sel ? '#000' : '#42444e'} fill={sel && label === 'Alerts' ? C.green : 'none'} />
              {label === 'Alerts' && unread > 0 && (
                <Box style={{ position: 'absolute', right: -13, top: -5, minWidth: 22, borderRadius: 30, backgroundColor: C.green }}>
                  <T w={800} center>{String(unread)}</T>
                </Box>
              )}
            </Pop>
            <T color={sel ? '#000' : '#42444e'} em={-0.005} numberOfLines={1}>{label}</T>
            {sel && <Pop ms={300} style={{ position: 'absolute', bottom: 0, width: '55%', height: 4, borderRadius: 8, backgroundColor: '#bbf738' }} />}
          </Press>
        );
      })}
    </Box>
  );
}

const StatusBar = () => (
  <Box between style={{ height: 52, paddingTop: 6, paddingHorizontal: 32 }}>
    <T family="Inter" size={20} w={700}>9:41</T>
    <Row gap={5}><Ic n="signal" z={20} /><Ic n="wifi" z={21} /><Ic n="battery-full" z={26} /></Row>
  </Box>
);

function Backdrop() {
  // Light centre falling off to blue-grey, as behind the prototype's board.
  return <View style={[StyleSheet.absoluteFill, Platform.select({ web: { backgroundImage: 'radial-gradient(ellipse at 50% 40%, #fafbfc, #e3e8f2)' } as object, default: { backgroundColor: '#eef1f6' } })]} />;
}

export interface PhoneProps {
  children: ReactNode;
  /** Header: brand wordmark with avatar, back arrow, or none. */
  head?: 'brand' | 'back' | 'none';
  right?: ReactNode;
  left?: ReactNode;
  middle?: ReactNode;
  tabs?: boolean;
  gap?: number;
  padTop?: number;
  celebrate?: boolean;
  cover?: ReactNode;
}
/** Creator screen: fills a phone, or sits on a 480 × 1000 board in larger windows. */
export function Phone({ children, head = 'back', right, left, middle, tabs, gap = 19, padTop = 0, celebrate, cover }: PhoneProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const web = Platform.OS === 'web';
  const framed = width >= 600;
  const chrome = web ? 62 : insets.top + insets.bottom;
  const k = framed ? Math.min((width - 12) / 480, (height - chrome - 12) / 1000) : width / 480;
  const layout = useMemo(() => ({ k, mob: true, narrow: false }), [k]);
  const swipe = useMemo(
    () => Gesture.Pan().runOnJS(true).activeOffsetX(30).failOffsetX(-12).failOffsetY([-24, 24]).onEnd((e) => {
      if (e.translationX > 84 && Math.abs(e.translationY) < 50) back();
    }),
    [],
  );
  const lead = left ?? (head === 'brand' ? <Wordmark width={198} /> : head === 'back' ? <IconBtn n="arrow-left" label="Back" onPress={back} /> : null);
  const board = (
    <ScreenMotion celebrate={celebrate} style={framed
      ? { width: 480 * k, height: 1000 * k, borderRadius: 43 * k, overflow: 'hidden', backgroundColor: '#fff', boxShadow: '0 14px 50px #19213b1f, 0 2px 7px #19213b11' }
      : { flex: 1, backgroundColor: '#fff', paddingTop: insets.top }}>
      {framed ? <StatusBar /> : null}
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.fill} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Box gap={gap} style={{ flexGrow: 1, paddingTop: padTop, paddingHorizontal: 21, paddingBottom: 14 }}>
            {(lead || right) && (
              <Box between style={{ height: 63, flexShrink: 0 }}>
                {lead}
                {middle}
                {right ?? (tabs && head === 'brand' ? (
                  <IconBtn label="My profile" onPress={() => to('/creator/profile')}><Pic n="face" size={43} circle /></IconBtn>
                ) : null)}
              </Box>
            )}
            {children}
          </Box>
        </ScrollView>
      </KeyboardAvoidingView>
      {tabs && <TabBar />}
      {framed ? (
        <Box style={{ height: 6, width: 168, marginVertical: 9, borderRadius: 12, backgroundColor: '#09090b', alignSelf: 'center' }} />
      ) : (
        <View style={{ height: insets.bottom }} />
      )}
      {cover}
    </ScreenMotion>
  );
  return (
    <LayoutCtx.Provider value={layout}>
      <TextCtx.Provider value={mobText}>
        <GestureDetector gesture={swipe}>
          <View style={[styles.fill, framed ? styles.center : styles.plain]}>
            {framed && <Backdrop />}
            {board}
          </View>
        </GestureDetector>
      </TextCtx.Provider>
    </LayoutCtx.Provider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  plain: { backgroundColor: '#fff' },
  center: { alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1 },
});
