import { BlurView } from 'expo-blur';
import { usePathname } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { closeDialog, useOverlay, type Dialog as DialogModel, type InputKind, type InputRef } from '@/lib/overlay';
import { DeviceModal, useViewport } from './device';
import { Input } from './fields';
import { EASE, Press, T } from './kit';
import { Confetti } from './motion';
import { LayoutCtx, TextCtx, type TextStyleCtx } from './theme';

const type: TextStyleCtx = { size: 15, w: 400, ls: 0, lh: 1.25, family: 'Inter', color: '#101113' };

/** Dialog type is set in Inter at true size, outside the scaled board. */
export function Unscaled({ children }: { children: ReactNode }) {
  return (
    <LayoutCtx.Provider value={{ k: 1, mob: false, narrow: false }}>
      <TextCtx.Provider value={type}>{children}</TextCtx.Provider>
    </LayoutCtx.Provider>
  );
}

function DialogInput({ label, model, kind }: { label: string; model: InputRef; kind: InputKind }) {
  return (
    <View style={{ marginTop: 12 }}>
      <T w={700}>{label}</T>
      <Input
        accessibilityLabel={label}
        value={model.value}
        // Dialog fields are uncontrolled: the action that opened the dialog reads the reference on submit.
        onChange={(v) => Object.assign(model, { value: v })}
        area={kind === 'area'}
        inputMode={kind === 'number' ? 'decimal' : kind === 'email' ? 'email' : 'text'}
        secureTextEntry={kind === 'password'}
        autoCapitalize={kind === 'email' || kind === 'password' ? 'none' : undefined}
        autoComplete={kind === 'email' ? 'email' : kind === 'password' ? 'current-password' : 'off'}
        w={400}
        padV={12}
        padH={12}
        style={{ marginVertical: 6, borderWidth: 1, borderRadius: 11, ...(kind === 'area' && { height: 112 }) }}
      />
    </View>
  );
}

function Panel({ d }: { d: DialogModel }) {
  const live = usePathname().startsWith('/live');
  const { width, height } = useViewport();
  const quiet = useReducedMotion();
  const t = useSharedValue(quiet ? 1 : 0);
  useEffect(() => {
    if (quiet) return;
    t.set(0);
    t.set(withTiming(1, { duration: 360, easing: EASE }));
  }, [t, d.id, quiet]);
  const a = useAnimatedStyle(() => ({
    opacity: interpolate(t.value, [0, 0.5, 1], [0, 1, 1]),
    transform: [{ translateY: interpolate(t.value, [0, 0.5, 1], [18, -2, 0]) }, { scale: interpolate(t.value, [0, 0.5, 1], [0.96, 1.005, 1]) }],
  }));
  return (
    <Animated.View role="dialog" aria-modal aria-label={d.title} accessibilityViewIsModal
      style={[{ width: Math.min(440, width * 0.95), maxHeight: height * 0.9, borderRadius: 24, backgroundColor: '#fff', boxShadow: '0 15px 80px #0003' }, a]}>
      <ScrollView key={d.id} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <T size={12} w={700} ls={1} color="#41512b" style={{ marginTop: 3 }}>{'// AfiliGo   ·   ' + (live ? 'BETA' : 'DEMO')}</T>
          <Press label="Close" onPress={closeDialog} w={700} style={{ backgroundColor: '#eff1f4', paddingVertical: 7, paddingHorizontal: 12, borderRadius: 12 }}>
            <T>×</T>
          </Press>
        </View>
        <T accessibilityRole="header" size={27} w={700} ls={-1} style={{ marginTop: 2, marginBottom: 18 }}>{d.title}</T>
        {!!d.sub && <T lh={1.45} color="#48505e" style={{ marginBottom: 12 }}>{d.sub}</T>}
        {d.items.map((it, i) => {
          if (it.t === 'row')
            return (
              <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderColor: '#eee' }}>
                <T>{it.label}</T>
                <T w={700}>{it.value}</T>
              </View>
            );
          if (it.t === 'input') return <DialogInput key={i} label={it.label} model={it.ref} kind={it.kind} />;
          if (it.t === 'note') return <T key={i} color="#48505e" lh={1.45} style={{ marginVertical: 10 }}>{it.text}</T>;
          if (it.t === 'node') return <View key={i}>{it.node}</View>;
          return (
            <Press key={i} label={it.label} tone={it.tone === 'black' ? 'black' : it.tone === 'lime' ? 'lime' : 'none'} w={700}
              onPress={() => {
                closeDialog();
                it.run();
              }}
              style={[{ marginTop: 8, padding: 14, borderRadius: 12 }, !it.tone && { backgroundColor: '#eff1f4' }]}>
              <T ls={0} center={!!it.tone}>{it.label}</T>
            </Press>
          );
        })}
      </ScrollView>
    </Animated.View>
  );
}

function Backdrop({ d }: { d: DialogModel }) {
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      <BlurView intensity={12} tint="default" style={StyleSheet.absoluteFill} />
      <Pressable accessibilityLabel="Dismiss" tabIndex={-1} onPress={closeDialog} style={[StyleSheet.absoluteFill, { backgroundColor: '#13172170' }]} />
      <Panel d={d} />
      <Confetti inDialog />
    </KeyboardAvoidingView>
  );
}

export function DialogHost() {
  const d = useOverlay((o) => o.dialog);
  const native = Platform.OS !== 'web';
  useEffect(() => {
    if (!native || !d) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      closeDialog();
      return true;
    });
    return () => sub.remove();
  }, [d, native]);
  const open = !!d;
  useEffect(() => {
    // The web Modal only starts listening for Escape a render after it appears.
    if (native || !open) return;
    const key = (e: KeyboardEvent) => e.key === 'Escape' && closeDialog();
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [open, native]);
  if (!d) return null;
  // Web uses Modal for its focus trap and Escape key. On native, dialogs chain into share sheets and
  // one another in the same tick, which UIKit modals do not allow, so this stays an in-tree overlay.
  return (
    <Unscaled>
      {native ? (
        <View style={StyleSheet.absoluteFill}><Backdrop d={d} /></View>
      ) : (
        <DeviceModal visible animationType="none" onRequestClose={closeDialog}><Backdrop d={d} /></DeviceModal>
      )}
    </Unscaled>
  );
}

export function Toast() {
  const text = useOverlay((o) => o.toast);
  const insets = useSafeAreaInsets();
  if (!text) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 67 + insets.bottom, alignItems: 'center' }}>
      <View role="status" accessibilityLiveRegion="polite" style={{ maxWidth: '92%', backgroundColor: '#111', borderRadius: 17, paddingVertical: 14, paddingHorizontal: 20, boxShadow: '0 5px 22px #0003' }}>
        <Unscaled><T color="#fff" center>{text}</T></Unscaled>
      </View>
    </View>
  );
}

/** Lime splash: the lockup wipes in, holds, then fades to role selection after 1.6s. Tap to skip. */
export function useSplashGate(ms = 1650) {
  const quiet = useReducedMotion();
  const [show, setShow] = useState(!quiet);
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => setShow(false), ms);
    return () => clearTimeout(t);
  }, [show, ms]);
  return [show, () => setShow(false)] as const;
}
