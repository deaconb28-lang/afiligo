import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { cash } from '@/lib/model';
import type { MediaItem } from '@/lib/store';
import images, { type ImageKey } from './images';
import { B, Pic, Row, T } from './kit';
import { Arrive } from './motion';

/** 3D icon above a dialog's fields. */
export const Art = ({ n }: { n: ImageKey }) => (
  <Arrive ms={350} style={{ alignItems: 'center', marginBottom: 10 }}><Pic n={n} fit="contain" plain size={104} /></Arrive>
);

/** Lime sale notification card. */
export function ChaCard({ pay }: { pay: number }) {
  return (
    <Arrive ms={350} style={{ backgroundColor: '#c1fb47', borderRadius: 18, padding: 20, marginBottom: 6 }}>
      <Row>
        <Pic n="Rocco" size={54} />
        <View style={{ flex: 1, gap: 4 }}>
          <T w={700}>Rocco · New subscriber</T>
          <T size={14}>Commission pending</T>
        </View>
        <T w={700}>+{cash(pay)}</T>
      </Row>
    </Arrive>
  );
}

const LINES = ['Learn together', 'Try a lesson', 'Meet Rocco', 'Save for a goal', 'Play together', 'Lesson complete'];
/** Twelve-second animated campaign sample. */
export function Storyboard({ photo }: { photo: number }) {
  const [line, setLine] = useState(0);
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(1, { duration: 12000, easing: Easing.linear }));
    const timer = setInterval(() => setLine((n) => Math.min(5, n + 1)), 2000);
    return () => clearInterval(timer);
  }, [t]);
  const bar = useAnimatedStyle(() => ({ width: `${t.value * 100}%` }));
  return (
    <View accessibilityLabel="Campaign sample video" style={{ backgroundColor: '#111', borderRadius: 10, overflow: 'hidden' }}>
      <Image source={images[`photo${photo}` as ImageKey]} contentFit="fill" style={{ width: '100%', aspectRatio: 432 / 300 }} />
      <B size={31} color="#c1fa45" em={-0.02} style={{ paddingHorizontal: 20, marginVertical: 26 }}>{LINES[line]}</B>
      <Animated.View style={[{ height: 9, backgroundColor: '#c1fa45' }, bar]} />
    </View>
  );
}

function Clip({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri);
  return <VideoView player={player} nativeControls contentFit="contain" style={{ width: '100%', height: 300, borderRadius: 10 }} />;
}
export function MediaPreview({ item }: { item: MediaItem }) {
  if (item.type.startsWith('video')) return <Clip uri={item.uri} />;
  return <Image source={{ uri: item.uri }} contentFit="contain" accessibilityLabel={item.name} style={{ width: '100%', height: 300, borderRadius: 10 }} />;
}
