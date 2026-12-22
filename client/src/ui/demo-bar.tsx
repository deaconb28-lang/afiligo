import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { Platform, useWindowDimensions, View } from 'react-native';

import { eventsDemo, goCreator, goDeveloper, resetDemo, sale, showCha, choose } from '@/lib/actions';
import { back, nextScreen, screens, to } from '@/lib/nav';
import { useOverlay } from '@/lib/overlay';
import { Wordmark } from './brand';
import { Press, T } from './kit';
import { Unscaled } from './overlay';

const Item = ({ label, onPress, on, tight, role }: { label: string; onPress: () => void; on?: boolean; tight: boolean; role?: 'tab' }) => (
  <Press label={label.replace('🔔 ', '')} role={role} selected={on} tone={on ? 'lime' : 'none'} onPress={onPress} w={700}
    style={{ paddingVertical: tight ? 8 : 10, paddingHorizontal: tight ? 7 : 13, borderRadius: 12 }}>
    <T size={tight ? 13 : 15} ls={0} color={on ? '#101110' : '#fff'} numberOfLines={1}>{label}</T>
  </Press>
);

/** Web-only switcher: home, both roles, and the simulator controls the two-sided demo relies on. */
export function DemoBar() {
  const path = usePathname();
  const { width } = useWindowDimensions();
  const tight = width <= 730;
  const role = path === '/demo' ? -1 : path.startsWith('/creator') ? 0 : path.startsWith('/developer/assistant') ? 2 : 1;

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (useOverlay.getState().dialog || /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) return;
      if (e.key === 'ArrowRight') nextScreen(path);
      if (e.key === 'ArrowLeft') back();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [path]);

  const jump = () => {
    const all = screens();
    choose('All screens', all.map(([name], i) => `${i + 1}  ${name}`), (_, i) => to(all[i][1]));
  };
  const home = (
    <Press role="link" label="AfiliGo home" onPress={() => to('/')} style={{ padding: 8, borderRadius: 10 }}>
      {tight ? <T size={13} w={700} color="#fff">← Home</T> : <Wordmark width={110} color="#fff" />}
    </Press>
  );
  const tabs = (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: tight ? 2 : 7 }}>
      {([['Creator', goCreator], ['Developer', goDeveloper], ['AI', () => to('/developer/assistant')]] as const).map(([t, fn], i) => (
        <Item key={t} label={t} role="tab" on={role === i} onPress={fn} tight={tight} />
      ))}
    </View>
  );
  const tools = (
    <View style={{ flexDirection: 'row', gap: tight ? 2 : 7 }}>
      <Item label="Events" onPress={eventsDemo} tight={tight} />
      <Item label="🔔 Ch-ching!" onPress={showCha} tight={tight} />
      <Item label="+ Sale" onPress={sale} tight={tight} />
      <Item label="Screens" onPress={jump} tight={tight} />
      <Item label="Reset" onPress={resetDemo} tight={tight} />
    </View>
  );
  return (
    <Unscaled>
      <View role="banner" style={{ backgroundColor: '#101112', paddingVertical: tight ? 5 : 9, paddingHorizontal: tight ? 5 : '2%', gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {home}{tabs}{tight ? <View style={{ width: 60 }} /> : tools}
        </View>
        {tight && <View style={{ alignItems: 'center' }}>{tools}</View>}
      </View>
    </Unscaled>
  );
}
