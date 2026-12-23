import { useFonts } from 'expo-font';
import { type ErrorBoundaryProps, Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { hydrate, patch, st } from '@/lib/store';
import { startSync } from '@/lib/sync';
import { DemoBar } from '@/ui/demo-bar';
import { Device } from '@/ui/device';
import { fonts } from '@/ui/fonts';
import { Confetti } from '@/ui/motion';
import { DialogHost, Toast } from '@/ui/overlay';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts(fonts);
  const [ready, setReady] = useState(false);
  const path = usePathname();
  // The simulator controls belong to the demo, not to real accounts or tracked links.
  const bar = Platform.OS === 'web' && path !== '/' && !/^\/(live|r)(\/|$)/.test(path);

  useEffect(() => {
    hydrate().then(() => {
      setReady(true);
      startSync().catch(() => {});
    });
  }, []);
  useEffect(() => {
    const role = path.startsWith('/creator') ? 'creator' : path.startsWith('/developer') ? 'developer' : '';
    if (ready && role && st().role !== role) patch({ role });
  }, [path, ready]);
  const go = ready && (loaded || !!error);
  useEffect(() => {
    if (go) SplashScreen.hideAsync().catch(() => {});
  }, [go]);
  if (!go) return null;

  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={styles.fill}>
          {bar && <DemoBar />}
          <Device>
            <View style={styles.fill}>
              {/* Screens animate themselves and swipe back with the prototype's own gesture. */}
              <Stack screenOptions={{ headerShown: false, animation: 'none', gestureEnabled: false, freezeOnBlur: true, contentStyle: { backgroundColor: '#fff' } }} />
            </View>
            <Confetti inDialog={false} />
            <DialogHost />
            <Toast />
          </Device>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Last resort when a screen throws. Uses no app fonts or state, since either could be the cause. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <View style={[styles.fill, styles.error]}>
      <Text accessibilityRole="header" style={styles.title}>Something went wrong</Text>
      <Text style={styles.body}>Your demo is saved on this device.</Text>
      <Pressable accessibilityRole="button" onPress={retry} style={styles.button}><Text style={styles.label}>Try again</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  error: { alignItems: 'center', justifyContent: 'center', gap: 14, padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 26, fontWeight: '800', color: '#090A09' },
  body: { fontSize: 16, color: '#48505e' },
  button: { marginTop: 8, paddingVertical: 14, paddingHorizontal: 28, borderRadius: 14, backgroundColor: '#C1FB47' },
  label: { fontSize: 16, fontWeight: '700', color: '#090A09' },
});
