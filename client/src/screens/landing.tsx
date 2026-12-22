import Slider from '@react-native-community/slider';
import { Link, router, type Href } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { choose } from '@/lib/actions';
import { APPS, cash, feeRate, money, unit, type Source } from '@/lib/model';
import { creatorEntry, developerEntry } from '@/lib/nav';
import { Wordmark } from '@/ui/brand';
import { Ic, Pic, T, type TProps } from '@/ui/kit';
import { LayoutCtx, TextCtx } from '@/ui/theme';

const LIME = '#c1fb47';
const INK = '#101110';
const clamp = (lo: number, v: number, hi: number) => Math.min(hi, Math.max(lo, v));

const Label = ({ children, color, dot }: { children: string; color?: string; dot?: boolean }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
    {dot && <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: '#a9ed1a', marginLeft: 4, boxShadow: '0 0 0 4px #efffd2' }} />}
    <T size={13} em={0.1} w={760} color={color} style={{ textTransform: 'uppercase' }}>{children}</T>
  </View>
);

/** Real link: right-click, new tab and keyboard all work. Lifts 2px on hover. */
function A({ href, label, children, style }: { href: string; label: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const [hover, setHover] = useState(false);
  return (
    <Link href={href as Href} asChild push>
      <Pressable accessibilityRole="link" accessibilityLabel={label} onHoverIn={() => setHover(true)} onHoverOut={() => setHover(false)}
        style={StyleSheet.flatten([style, hover && { top: -2 }])}>
        {children}
      </Pressable>
    </Link>
  );
}
const Up = ({ color }: { color?: string }) => <View style={{ margin: -5.5 }}><Ic n="arrow-up-right" z={28} color={color} /></View>;

function TextLink({ href, children, color, size = 18, arrow }: { href: string; children: string; color?: string; size?: number; arrow?: boolean }) {
  return (
    <A href={href} label={children.replace(' →', '')} style={{ alignSelf: 'flex-start', flexDirection: 'row', gap: 4, alignItems: 'center', borderBottomWidth: 2, borderColor: color ?? '#0a0b0a', paddingBottom: 2, marginTop: 20 }}>
      <T size={size} w={730} color={color}>{children}</T>
      {arrow && <Up />}
    </A>
  );
}

function Float({ children }: { children: ReactNode }) {
  const quiet = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (quiet) return;
    const leg = { duration: 2500, easing: Easing.inOut(Easing.ease) };
    t.set(withRepeat(withSequence(withTiming(1, leg), withTiming(0, leg)), -1));
  }, [t, quiet]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: -9 * t.value }] }));
  return <Animated.View style={a}>{children}</Animated.View>;
}

function SaleToast({ small }: { small: boolean }) {
  const quiet = useReducedMotion();
  const t = useSharedValue(quiet ? 1 : 0);
  useEffect(() => {
    if (!quiet) t.set(withTiming(1, { duration: 650, easing: Easing.bezier(0.25, 1.4, 0.3, 1) }));
  }, [t, quiet]);
  const a = useAnimatedStyle(() => ({ opacity: Math.min(1, t.value), transform: [{ translateY: 30 * (1 - t.value) }, { scale: interpolate(t.value, [0, 1], [0.7, 1]) }, { rotate: '-5deg' }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: small ? 0 : '1%', bottom: small ? '8%' : '12%' }, a]}>
      <A href="/creator/alerts?preview=1" label="Preview a sale notification"
        style={{ flexDirection: 'row', alignItems: 'center', gap: small ? 8 : 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee', borderRadius: 21, padding: small ? 10 : 13, paddingRight: small ? 10 : 18, boxShadow: '0 16px 45px #1a240e25' }}>
        <Pic n="Rocco" size={small ? 42 : 49} />
        <View>
          <T size={small ? 14 : 17} w={700}>Ch-ching!</T>
          <T size={small ? 12 : 14} w={500} color="#646860">New Rocco subscriber</T>
        </View>
        <View style={{ backgroundColor: '#eaffbd', borderRadius: 10, paddingVertical: 7, paddingHorizontal: 10, marginLeft: 10 }}>
          <T size={small ? 14 : 17} w={700}>+$15.00</T>
        </View>
      </A>
    </Animated.View>
  );
}

const FAQ = [
  ['When do I get my link?', 'Connect a social account, select a campaign, and tell the developer how you’ll share the app. Approval unlocks link creation for that app.'],
  ['What counts as a sale?', 'In the Rocco example, a new customer purchases an annual subscription within 30 days of following your link. A click or free download alone doesn’t earn a commission.'],
  ['When can I cash out?', 'Rocco holds commissions for 30 days to account for refunds. Once cleared, the creator can request a transfer. The demo shows an estimated 2–3 business days for the transfer.'],
  ['Can I try both sides?', 'Yes. Switch between Creator and Developer using the tabs in the demo. All accounts, payments, integrations and commissions are simulated.'],
];
function Question({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ borderTopWidth: 1, borderColor: '#ddd', paddingVertical: 22 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={q} accessibilityState={{ expanded: open }} aria-expanded={open} onPress={() => setOpen(!open)} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
        <T size={22} w={670}>{q}</T><T size={22} w={670}>{open ? '−' : '+'}</T>
      </Pressable>
      {open && <T size={19} color="#494b47" style={{ marginTop: 12 }}>{a}</T>}
    </View>
  );
}

/** The slider's web build ignores the keyboard, so the browser gets the usual range keys and ARIA values. */
const rangeKeys = (value: number, set: (v: number) => void) => Platform.OS !== 'web' ? {} : ({
  role: 'slider', tabIndex: 0, 'aria-label': 'Creator commission', 'aria-valuemin': 1, 'aria-valuemax': 100, 'aria-valuenow': value,
  onKeyDown: (e: { key: string; preventDefault: () => void }) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10, Home: -100, End: 100 }[e.key];
    if (!step) return;
    e.preventDefault();
    set(clamp(1, value + step, 100));
  },
} as object);

const SOURCES: [Source, string][] = [['Marketplace', 'AfiliGo marketplace · 20%'], ['Direct', 'My own invitation · 5%']];

/** Addresses the prototype used, such as /#creator, so existing links keep working. */
const FRAGMENTS: Record<string, () => string> = {
  creator: creatorEntry, developer: developerEntry, demo: () => '/demo', alerts: () => '/creator/alerts?preview=1',
  assistant: () => '/developer/assistant', draft: () => '/developer/campaigns/new?fee=15&source=Marketplace',
};

const H2 = (p: TProps) => <T accessibilityRole="header" em={-0.053} lh={1.04} w={790} {...p} />;

export function Landing() {
  const { width: W } = useWindowDimensions();
  const small = W <= 800;
  const mid = W <= 1020;
  const wrap = { width: Math.min(1240, W * 0.89), marginHorizontal: 'auto' } as const;
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const marks = useRef<Record<string, number>>({});
  const jump = (id: string) => scroller.current?.scrollTo({ y: marks.current[id] ?? 0, animated: true });
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let timer: ReturnType<typeof setTimeout>;
    const follow = () => {
      const id = window.location.hash.slice(1);
      if (FRAGMENTS[id]) router.replace(FRAGMENTS[id]() as Href);
      // Sections report their position once laid out.
      else if (id) timer = setTimeout(() => scroller.current?.scrollTo({ y: marks.current[id] ?? 0, animated: false }), 250);
    };
    follow();
    window.addEventListener('hashchange', follow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('hashchange', follow);
    };
  }, []);
  const [fee, setFee] = useState(15);
  const [source, setSource] = useState<Source>('Marketplace');
  const rate = feeRate(source);

  const h1 = small ? Math.min(W * 0.16, 94) : mid ? W * 0.084 : clamp(72, W * 0.0865, 123);
  const h2 = clamp(43, W * 0.0465, 68);
  const lead = small ? 19 : clamp(20, W * 0.0175, 25);

  const button = (t: string, href: string, lime?: boolean) => (
    <A href={href} label={t} style={{
      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: lime ? LIME : INK,
      ...(small ? { flex: 1, paddingVertical: 14, paddingHorizontal: 6, gap: 8 } : mid ? { padding: 14, gap: 8 } : { paddingVertical: 17, paddingHorizontal: 25, gap: 22 }),
    }}>
      <T size={small ? clamp(13, W * 0.038, 17) : mid ? 16 : 18} em={-0.012} color={lime ? '#000' : '#fff'} numberOfLines={1}>{t}</T>
      <Up color={lime ? '#000' : '#fff'} />
    </A>
  );
  const pad = small || mid ? 27 : 40;
  const windowH = small ? Math.min(W * 0.47, 315) : mid ? 213 : 300;
  const card = (kind: 'creator' | 'developer') => {
    const c = kind === 'creator';
    const href = '/' + kind;
    return (
      <View style={{ ...(small ? {} : { flex: 1 }), padding: pad, paddingBottom: 0, borderRadius: 30, overflow: 'hidden', backgroundColor: c ? LIME : '#f3f5f1' }}>
        <Label>{c ? 'For creators' : 'For developers'}</Label>
        <T accessibilityRole="header" size={small ? 32 : 38} em={-0.045} lh={1.05} w={700} style={{ marginTop: 24, marginBottom: 12 }}>{c ? 'Find your next favorite.' : 'Set your price per sale.'}</T>
        <T size={small ? 18 : 20} style={{ maxWidth: 400 }}>{c ? 'Apply to apps that fit your audience. Once approved, share a tracked link and follow each sale through cash-out.' : 'Choose your commission and budget. Approve creators and see what each new subscriber costs.'}</T>
        <View style={{ flexGrow: 1, marginBottom: 30 }}><TextLink arrow href={href}>{c ? 'Open creator app' : 'Open developer workspace'}</TextLink></View>
        <A href={href} label={c ? 'Try the creator app' : 'Try the developer workspace'} style={{ height: windowH }}>
          {c ? (
            <>
              {(['discovery', 'earnings'] as const).map((n, i) => (
                <View key={n} style={{ position: 'absolute', width: '47%', aspectRatio: 0.48, borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 40px #0002', transform: [{ rotate: i ? '5deg' : '-6deg' }], ...(i ? { right: '4%', top: 9 } : { left: '3%', top: 17 }) }}>
                  <Pic n={n} style={{ width: '100%', height: '100%' }} />
                </View>
              ))}
            </>
          ) : (
            <View style={{ width: '100%', aspectRatio: 1.5, borderRadius: 15, overflow: 'hidden', boxShadow: '0 10px 40px #0002' }}><Pic n="overview" style={{ width: '100%', height: '100%' }} /></View>
          )}
        </A>
      </View>
    );
  };
  const calcRow = (t: string, v: string) => (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, borderTopWidth: 1, borderColor: '#ffffff29' }}>
      <T size={small ? 16 : 19}>{t}</T><T size={small ? 16 : 19} w={700}>{v}</T>
    </View>
  );
  const calcPad = small ? 25 : mid ? 35 : 60;

  return (
    <LayoutCtx.Provider value={{ k: 1, mob: false, narrow: small }}>
      <TextCtx.Provider value={{ size: 17, w: 400, ls: -0.255, lh: 1.4, family: 'Tight', color: '#0a0b0a' }}>
        <ScrollView ref={scroller} style={{ flex: 1, backgroundColor: '#fff' }} contentContainerStyle={{ width: W }}>
          <View role="navigation" style={[wrap, { height: small ? 72 : 94, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}>
            <Wordmark width={small ? 132 : 167} />
            {!small && (
              <View style={{ flexDirection: 'row', gap: mid ? 18 : 35 }}>
                <A href="/creator" label="For creators"><T w={570}>For creators</T></A>
                <A href="/developer" label="For developers"><T w={570}>For developers</T></A>
                <Pressable accessibilityRole="link" onPress={() => jump('fees')}><T w={570}>Pricing</T></Pressable>
                <Pressable accessibilityRole="link" onPress={() => jump('faq')}><T w={570}>FAQ</T></Pressable>
              </View>
            )}
            <A href="/demo" label="Explore demo" style={{ flexDirection: 'row', alignItems: 'center', gap: 22, backgroundColor: INK, borderRadius: 14, paddingVertical: small ? 10 : 12, paddingHorizontal: small ? 14 : 21 }}>
              <T size={small ? 14 : 16} w={700} em={-0.012} color="#fff">Explore demo</T><Up color="#fff" />
            </A>
          </View>

          <View style={[wrap, small ? { paddingTop: 33, paddingBottom: 26, gap: 12 } : { flexDirection: 'row', alignItems: 'center', minHeight: mid ? undefined : 620, paddingTop: 35, paddingBottom: 61, gap: 12 }]}>
            <View style={small ? undefined : { flex: 1, zIndex: 1 }}>
              <Label dot>Affiliate marketplace for apps</Label>
              <View accessible accessibilityRole="header" accessibilityLabel="Share apps. Get paid." style={{ marginVertical: small ? 20 : 30 }}>
                <T size={h1} em={-0.071} lh={0.94} w={850} numberOfLines={1} style={{ overflow: 'visible' }}>Share apps.</T>
                <View style={{ alignSelf: 'flex-start' }}>
                  <View style={{ position: 'absolute', left: 0, right: 0, top: h1 * 0.655, height: h1 * 0.315, backgroundColor: LIME }} />
                  <T size={h1} em={-0.071} lh={0.94} w={850} numberOfLines={1} style={{ paddingRight: 7, overflow: 'visible' }}>Get paid.</T>
                </View>
              </View>
              <T size={lead} lh={1.37} color="#51534e" style={{ maxWidth: 490 }}>Recommend apps you actually use. Earn a commission when someone subscribes through your link.</T>
              <View style={{ flexDirection: 'row', gap: small ? 8 : 13, marginTop: small ? 23 : 33, marginBottom: small ? 12 : 0 }}>
                {button('I’m a creator', '/creator', true)}
                {button('I’m a developer', '/developer')}
              </View>
            </View>
            <View style={small ? { width: Math.min(wrap.width, 460), alignSelf: 'center' } : { flex: 1 }}>
              <Float><Pic n="heroArt" label="Interlocking lime and black links with floating gold coins" style={{ width: '97%', aspectRatio: 1, alignSelf: 'center' }} /></Float>
              <SaleToast small={small} />
            </View>
          </View>

          <View style={{ backgroundColor: INK, paddingVertical: 28 }}>
            <View style={[wrap, small ? { gap: 17 } : { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
              <Label color={LIME}>Demo campaigns</Label>
              <View style={small ? { flexDirection: 'row', flexWrap: 'wrap', rowGap: 17 } : { display: 'contents' }}>
                {APPS.map((n, i) => (
                  <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 11, ...(small && { width: Math.floor((wrap.width + (i % 2 ? -17 : 17)) / 2) }) }}>
                    <Pic n={n} size={small ? 32 : 41} style={{ borderRadius: 12 }} /><T size={small ? 19 : 25} em={-0.04} w={760} color="#fff">{n}</T>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View style={[wrap, { paddingVertical: small ? 55 : 95 }]}>
            <H2 size={h2}>One link. Two sides.</H2>
            <View style={{ marginTop: 34, gap: 22, flexDirection: small ? 'column' : 'row' }}>{card('creator')}{card('developer')}</View>
          </View>

          <View onLayout={(e) => { marks.current.fees = e.nativeEvent.layout.y; }} style={[wrap, { backgroundColor: '#111210', borderRadius: 32, padding: calcPad, gap: small ? 24 : mid ? 30 : 70, flexDirection: small ? 'column' : 'row', alignItems: small ? undefined : 'center' }]}>
            <View style={small ? undefined : { flex: 1 }}>
              <Label color={LIME}>Commission calculator</Label>
              <H2 size={small ? 38 : h2} color="#fff" style={{ marginTop: 16, marginBottom: 30 }}>What does one sale cost?</H2>
              <View style={{ flexDirection: 'row', gap: 11, marginBottom: 8 }}><T color="#ddd">Creator commission</T><T w={700} color="#ddd">{money(fee * 100)}</T></View>
              <View testID="reward" {...rangeKeys(fee, setFee)}>
                <Slider accessibilityLabel="Creator commission" minimumValue={1} maximumValue={100} step={1} value={fee} onValueChange={(v) => setFee(Math.round(v))}
                  minimumTrackTintColor={LIME} maximumTrackTintColor="#5b5d59" thumbTintColor={LIME} style={{ width: '100%', height: 22 }} />
              </View>
              <T color="#ddd" style={{ marginTop: 18, marginBottom: 8 }}>Where did you find the creator?</T>
              <Pressable accessibilityRole="button" accessibilityLabel="Creator source" onPress={() => choose('Where did you find the creator?', SOURCES.map((x) => x[1]), (_, i) => setSource(SOURCES[i][0]))}
                style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#292a28', borderWidth: 1, borderColor: '#50524e', borderRadius: 12, paddingVertical: 15, paddingLeft: 19, paddingRight: 8 }}>
                <T color="#fff">{SOURCES.find((x) => x[0] === source)![1]}</T><Ic n="chevron-down" z={16} color="#fff" />
              </Pressable>
            </View>
            <View style={small ? undefined : { flex: 1 }}><View accessibilityLiveRegion="polite" style={{ backgroundColor: '#252623', borderRadius: 23, padding: small ? 20 : 32 }}>
              <TextCtx.Provider value={{ size: 17, w: 400, ls: -0.255, lh: 1.4, family: 'Tight', color: '#fff' }}>
                <T>Developer cost per sale</T>
                <T testID="total" size={small ? 58 : 82} em={-0.055} lh={1.2} w={800} color={LIME}>{cash(unit(fee * 100, rate))}</T>
                {calcRow('Creator earns', cash(fee * 100))}
                {calcRow('AfiliGo fee', cash(fee * 100 * rate))}
                <T size={14.2} lh={1.68} color="#c6c8c4">The developer pays the fee on top of the commission. These are example rates for the demo.</T>
                <TextLink size={small ? 16 : 18} color={LIME} href={`/developer/campaigns/new?fee=${fee}&source=${source}`}>Try these numbers in a campaign →</TextLink>
              </TextCtx.Provider>
            </View></View>
          </View>

          <View onLayout={(e) => { marks.current.faq = e.nativeEvent.layout.y; }} style={[wrap, { paddingVertical: small ? 55 : 95, gap: 35, flexDirection: small ? 'column' : 'row' }]}>
            <H2 size={h2} style={small ? undefined : { flex: 2 }}>Good to know.</H2>
            <View style={small ? undefined : { flex: 3 }}>{FAQ.map(([q, a]) => <Question key={q} q={q} a={a} />)}</View>
          </View>

          <View role="contentinfo" style={[wrap, { borderTopWidth: 1, borderColor: '#ddd', paddingTop: 32, paddingBottom: 48, gap: 25, flexDirection: small ? 'column' : 'row', justifyContent: 'space-between', alignItems: small ? 'flex-start' : 'center' }]}>
            <Wordmark width={130} />
            <T size={small ? 11.7 : 14.2} color="#666">Interactive concept · All sales and payments are simulated.</T>
            <Pressable accessibilityRole="button" onPress={() => scroller.current?.scrollTo({ y: 0, animated: true })}><T size={small ? 14 : 17}>Back to top ↑</T></Pressable>
          </View>
        </ScrollView>
      </TextCtx.Provider>
    </LayoutCtx.Provider>
  );
}
