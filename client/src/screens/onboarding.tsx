import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { usePulse } from '@/ui/pro-pulse';
import { EarnGuide } from '@/ui/earn-guide';
import Svg, { Path } from 'react-native-svg';
import { Linking, View, type ViewStyle } from 'react-native';

import { confirmP, showCha } from '@/lib/actions';
import { CHANNELS, INTERESTS } from '@/lib/model';
import { creatorEntry, developerEntry, to } from '@/lib/nav';
import { services } from '@/lib/services';
import { notify, openP } from '@/lib/overlay';
import { patch, useStore } from '@/lib/store';
import { Mark } from '@/ui/brand';
import type { ImageKey } from '@/ui/images';
import { B, Box, Chip, Cta, Flex, GreenBox, H1, Hero, Ic, Line, Menu, Note, Pic, Press, Row, s as kit, Soc, Sub, T } from '@/ui/kit';
import { Arrive, Pop } from '@/ui/motion';
import { Phone } from '@/ui/phone';
import { Splash } from '@/ui/splash';
import { C, useLayout } from '@/ui/theme';


const TextButton = ({ children, onPress, underline }: { children: string; onPress: () => void; underline?: boolean }) => (
  <Press onPress={onPress} label={children} style={{ alignItems: 'center' }}>
    <T center style={underline && { textDecorationLine: 'underline' }}>{children}</T>
  </Press>
);

/** Artwork that fills the space the copy leaves, never larger than its natural size. */
export function HeroArt({ n, max, min = 180, fixed, style }: { n: ImageKey; max: number; min?: number; fixed?: boolean; style?: ViewStyle }) {
  const pulse = usePulse();
  const float = useAnimatedStyle(() => ({flex:1,transform:[{translateY:-5*pulse.value},{scale:1+.014*pulse.value}]}));
  return (
    <Arrive ms={550} style={[fixed ? { height: max } : { flexGrow: 1000, flexShrink: 1, flexBasis: min, maxHeight: max }, style]}>
      <Animated.View style={float}><Pic n={n} fit="contain" style={{ width: '100%', height: '100%' }} /></Animated.View>
    </Arrive>
  );
}

export function RolePicker() {
  const pilot = process.env.EXPO_PUBLIC_PILOT_URL;
  const roles = [
    ['Creator', 'Earn commission by sharing apps you love.', 'user-round', creatorEntry],
    ['Developer', 'Grow your app with approved affiliates.', 'layers', developerEntry],
  ] as const;
  return (
    <Phone head="brand" cover={<Splash />}>
      <Arrive>
        <GreenBox wave style={{ height: 216, alignItems: 'center', justifyContent: 'center' }}>
          <Arrive ms={550}><Mark width={162} /></Arrive>
        </GreenBox>
      </Arrive>
      <H1>How will you use AfiliGo?</H1>
      {roles.map(([title, desc, icon, entry]) => (
        <Arrive key={title} ms={400}>
          <Press label={title} tone="gray" onPress={() => to(entry())} size={20}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 134, padding: 21, borderRadius: 22, borderWidth: 2, borderColor: C.line }}>
            <Box style={{ width: 58, height: 58, borderRadius: 18, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}><Ic n={icon} z={32} /></Box>
            <Line title={title} sub={desc} />
            <Ic n="chevron-right" z={24} />
          </Press>
        </Arrive>
      ))}
      {!!process.env.EXPO_PUBLIC_MARKETPLACE && <Chip onPress={() => to('/live')}>Shared marketplace · Beta</Chip>}
      {pilot && <Chip onPress={() => Linking.openURL(pilot)}>Rocco pilot sign in</Chip>}
      <Flex />
      <Sub center>You can switch roles anytime.</Sub>
    </Phone>
  );
}

function Apple() {
  const { k } = useLayout();
  return (
    <Svg width={30 * k} height={34 * k} viewBox="0 0 24 26">
      <Path fill="#fff" d="M18 13q0-3 3-5-3-4-8-2-1 1-3 0C0 3-1 17 6 24q1 1 4 0 2-1 4 0 4 2 8-6-4-1-4-5M12 5q0-5 5-5 0 5-5 5" />
    </Svg>
  );
}

export function Welcome() {
  return (
    <Phone>
      <Flex />
      <HeroArt n="welcome" max={464} min={300} />
      <Flex />
      <Hero>{'Get paid to\nshare apps\nyou love.'}</Hero>
      <Cta tone="black" label="Continue with Apple" onPress={() => to('/creator/interests')}>
        <Apple />
        <T center>Continue with Apple</T>
      </Cta>
      <TextButton onPress={() => {
        patch({ connected: true });
        to('/creator/discover');
        notify('Signed in to Maya’s demo account');
      }}>Sign in</TextButton>
    </Phone>
  );
}

const Steps = ({ done }: { done: number }) => (
  <Row gap={10} style={{ width: 230 }}>
    {[0, 1, 2].map((i) => <Box key={i} style={{ flex: 1, height: 9, borderRadius: 10, backgroundColor: i < done ? C.green : '#e0e1e7' }} />)}
  </Row>
);
const Spacer = () => <Box style={{ width: 51 }} />;

const TILES = ['#d9faee', '#ffead5', '#e7f8d9', '#ede6ff', '#fbecfa', '#daf1ff'];
export function Interests() {
  const chosen = useStore((s) => s.interests);
  const tile = (i: number) => {
    const yes = chosen.includes(i);
    return (
      <Press key={i} role="checkbox" checked={yes} label={INTERESTS[i]} size={29} w={800}
        onPress={() => patch({ interests: yes ? chosen.filter((n) => n !== i) : [...chosen, i] })}
        style={{ flex: 1, height: 198, padding: 15, borderRadius: 23, gap: 11, justifyContent: 'flex-end', backgroundColor: TILES[i], boxShadow: yes ? 'inset 0 0 0 5px #b2f72a' : undefined }}>
        <Pic n={`interest${i}` as ImageKey} style={{ width: '100%', height: 121, borderRadius: 15 }} />
        <T>{INTERESTS[i]}</T>
        {yes && (
          <Pop style={{ position: 'absolute', top: 14, right: 14, width: 37, height: 37, borderRadius: 19, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
            <Ic n="check" />
          </Pop>
        )}
      </Press>
    );
  };
  return (
    <Phone middle={<Steps done={1} />} right={<Spacer />}>
      <H1 size={46}>What are you into?</H1>
      <Sub>Select all that apply.</Sub>
      <Box gap={16} style={{ flexGrow: 1 }}>
        {[0, 2, 4].map((i) => <Row key={i}>{tile(i)}{tile(i + 1)}</Row>)}
      </Box>
      <Cta onPress={() => (chosen.length ? to('/creator/connect') : notify('Select an interest'))}>Continue</Cta>
    </Phone>
  );
}

export function Connect() {
  return (
    <Phone head="brand" gap={12}>
      <HeroArt n="shield" max={322} min={200} style={{ marginTop: 10.6, marginBottom: 11 }} />
      <H1>{'Connect a\nprofile'}</H1>
      <Sub>Link one account to show creators and brands it’s yours.</Sub>
      {CHANNELS.slice(0, 3).map((name, i) => (
        <Menu key={name} note art={<Soc i={i} />} title={name} onPress={() => {
          patch({ social: name });
          to('/creator/permissions');
        }} />
      ))}
      <TextButton underline onPress={() => openP('Manual review', 'Use a demo profile URL. No information is sent.', (p) => {
        const a = p.input('Public profile', 'example.com/maya');
        p.btn('Simulate approval', () => {
          if (!a.value.trim()) return notify('Add a profile');
          patch({ social: 'Manual review', connected: true });
          to('/creator/connected');
        }, 'lime');
      })}>Request manual review</TextButton>
    </Phone>
  );
}

export function Permissions() {
  const social = useStore((s) => s.social);
  return (
    <Phone gap={12} middle={<Steps done={2} />} right={<Spacer />}>
      <View style={{ alignItems: 'center' }}><Pic n={(['insta', 'tik', 'yt'] as const)[Math.max(CHANNELS.indexOf(social), 0)] ?? 'insta'} size={160} /></View>
      <Hero>{'Connect\n' + social}</Hero>
      <Flex />
      {['Check your public profile', 'Confirm your username'].map((v) => (
        <Row key={v} style={{ paddingVertical: 14, borderBottomWidth: 1, borderColor: C.line }}>
          <Box style={{ width: 51, height: 51, borderRadius: 26, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}><Ic n="check" /></Box>
          <B>{v}</B>
        </Row>
      ))}
      <Note soft><Ic n="lock-keyhole" z={44} /><B style={kit.grow}>We won’t post or read your messages.</B></Note>
      <Flex />
      <Sub center>You’ll sign in on {social}.</Sub>
      <Cta onPress={() => confirmP('Connect ' + social + '?', 'Use @mayachen for this demo. No password or real account access is needed.', 'Allow demo connection', async () => {
        await services.channels.authorize(social);
        patch({ connected: true });
        to('/creator/connected');
      })}>{'Continue to ' + social}</Cta>
      <TextButton onPress={() => to('/creator/connect')}>Choose another profile</TextButton>
    </Phone>
  );
}

export function Connected() {
  const social = useStore((s) => s.social);
  return (
    <Phone head="brand" gap={10} celebrate>
      <HeroArt n="pass" max={310} min={200} />
      <H1>{'Profile\nconnected'}</H1>
      <Note><Pic n="face" size={110} /><Line title="Maya Chen" sub={social + ' · @mayachen'} /><Pic n="verified3d" size={46} plain /></Note>
      <Sub center>Get approved, post a demo and share your link. Earn on qualifying sales.</Sub>
      <EarnGuide />
      <Flex />
      <Cta onPress={() => to('/creator/discover')}>Explore campaigns</Cta>
      <Chip icon="bell" onPress={showCha}>Show notifications</Chip>
    </Phone>
  );
}
