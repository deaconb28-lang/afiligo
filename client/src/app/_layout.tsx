import { useFonts } from 'expo-font';
import { Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { hydrate } from '@/lib/store';
import { DemoBar } from '@/ui/demo-bar';
import { fonts } from '@/ui/fonts';
import { Confetti } from '@/ui/motion';
import { DialogHost, Toast } from '@/ui/overlay';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts(fonts);
  const [ready, setReady] = useState(false);
  const path = usePathname();
  const bar = Platform.OS === 'web' && path !== '/';

  useEffect(() => {
    hydrate().then(() => setReady(true));
  }, []);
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
          <View style={styles.fill}>
            {/* Screens animate themselves and swipe back with the prototype's own gesture. */}
            <Stack screenOptions={{ headerShown: false, animation: 'none', gestureEnabled: false, freezeOnBlur: true, contentStyle: { backgroundColor: '#fff' } }} />
          </View>
          <Confetti inDialog={false} />
          <DialogHost />
          <Toast />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
