import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';

import { account, addStore, bank, copy, eventsDemo, historyList, info, openApp, receipt, resetDemo, savedApps, showCha, storeEdit, storeItem, transfer, visit } from '@/lib/actions';
import { saveText } from '@/lib/files';
import { activeLink, APPS, book, cash, DESC, linkTotals, RATES } from '@/lib/model';
import { back, to } from '@/lib/nav';
import { notify } from '@/lib/overlay';
import { chime } from '@/lib/sound';
import { patch, st, useStore } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { useSync } from '@/lib/sync';
import { B, Badge, Between, Big, Box, Chip, Cta, Edge, Flex, GreenBox, H1, H2, Ic, IconBtn, Kicker, Line, Menu, Mini, Note, Pic, Press, Row, Small, Stat, Sub, T } from '@/ui/kit';
import { Arrive, CountUp } from '@/ui/motion';
import { Phone } from '@/ui/phone';
import { HeroArt } from './onboarding';

export function Alerts() {
  const { inbox, sound, events } = useStore();
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const shown = useRef(false);
  useFocusEffect(useCallback(() => {
    if (st().unread) patch({ unread: 0 });
  }, []));
  // The landing page's notification card links here and plays the sample once.
  useEffect(() => {
    if (!preview || shown.current) return;
    shown.current = true;
    showCha();
  }, [preview]);
  return (
    <Phone head="brand" tabs>
      <H1>Notifications</H1>
      <Arrive>
        <Press label="Show notifications" onPress={showCha} size={38} style={{ borderRadius: 22 }}>
          <GreenBox style={{ height: 138, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box gap={6}><B>Ch-ching!</B><Small size={20}>Preview a sale notification</Small></Box>
            <Pic n="bell3d" size={92} plain />
          </GreenBox>
        </Press>
      </Arrive>
      <Menu icon={sound ? 'volume-2' : 'volume-x'} title="Sale sound" end={<Badge>{sound ? 'On' : 'Off'}</Badge>} onPress={() => {
        patch({ sound: !sound });
        if (!sound) chime();
      }} />
      <H2>Recent activity</H2>
      <View>
        {inbox.map((x, i) => (
          <Menu key={inbox.length - i} sep art={<Pic n={APPS[x.i]} size={52} />} title={x.title} sub={x.body}
            onPress={() => (x.id ? receipt(events.find((e) => e.id === x.id)) : openApp(x.i))} />
        ))}
        <Menu sep art={<Pic n="gift3d" size={52} plain />} title="Welcome to AfiliGo" sub="Apply to an app to start earning." onPress={() => to('/creator/discover')} />
      </View>
    </Phone>
  );
}

export function Earnings() {
  const s = useStore();
  const b = book(s);
  const samples = s.opening ? APPS.slice(1, Math.max(1, 3 - s.events.length)) : [];
  return (
    <Phone head="brand" tabs padTop={45}>
      <H1>Earnings</H1>
      <Arrive>
        <GreenBox wave style={{ minHeight: 226 }}>
          <T>Available balance</T>
          <CountUp value={b.bal} testID="balance" />
          <Box style={{ alignItems: 'flex-start', marginTop: 30 }}>
            <Chip tone="black" onPress={() => (b.bal ? to('/creator/cash-out') : notify('No cleared funds'))}>Cash out</Chip>
          </Box>
        </GreenBox>
      </Arrive>
      <Press label={'Pending ' + cash(b.pending)} tone="gray" onPress={eventsDemo} style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderRadius: 16 }}>
        <T>Pending</T><T testID="pending">{cash(b.pending)}</T>
      </Press>
      <Between><H2>Activity</H2><Mini onPress={historyList}>History</Mini></Between>
      <View>
        {s.events.slice(0, 3).map((e) => <Menu key={e.id} sep padV={9} art={<Pic n="coins3d" size={50} plain />} title={e.type} sub={e.status} end={cash(e.pay)} onPress={() => receipt(e)} />)}
        {samples.map((n) => (
          <Menu key={n} sep padV={9} art={<Pic n={n} size={50} />} title={n} sub="Annual subscription" end={'+' + cash(RATES[APPS.indexOf(n)])} onPress={() => to('/creator/links')} />
        ))}
        {!s.events.length && !samples.length && <Sub>Your first commission will appear here.</Sub>}
      </View>
    </Phone>
  );
}

export function CashOut() {
  const s = useStore();
  const { method } = s;
  const { bal } = book(s);
  return (
    <Phone>
      <H1>Cash out</H1>
      <Arrive>
        <GreenBox wave style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Pic n="wallet3d" size={86} plain />
          <View><T>Available</T><Big>{cash(bal)}</Big></View>
        </GreenBox>
      </Arrive>
      <Menu note icon="landmark" title={method} sub="Transfer to" onPress={bank} />
      <Menu note icon="clock-3" title="Standard" sub="2–3 business days" onPress={() => info('Transfer speed', '2–3 business days · Free')} />
      <Between><T>Fee</T><B>$0.00</B></Between>
      <Note soft><T>You’ll receive</T><Flex /><B>{cash(bal)}</B></Note>
      <Flex />
      <Cta onPress={transfer}>Confirm transfer</Cta>
    </Phone>
  );
}

export function Receipt() {
  const s = useStore();
  const { method } = s;
  const amount = book(s).paid || (s.opening ? 52500 : 0);
  return (
    <Phone head="none" padTop={80} celebrate>
      <HeroArt n="plane" max={261} fixed style={{ marginBottom: 15 }} />
      <H1 size={53}>Transfer started</H1>
      <CountUp value={amount} size={85} />
      <Note><Ic n="landmark" /><T>{method}</T></Note>
      <Note><Ic n="calendar" /><T>2–3 business days</T></Note>
      <Flex />
      <Cta tone="outline" icon="file-text" onPress={() => saveText('AfiliGo-receipt.txt', `Demo transfer · ${cash(amount)} · ${method}`)}>View receipt</Cta>
      <Cta onPress={() => to('/creator/earnings')}>Done</Cta>
    </Phone>
  );
}

function Storefront({ pub }: { pub?: boolean }) {
  const s = useStore();
  const picks = s.store.filter((i) => activeLink(s, i));
  const total = (key: 'sales' | 'clicks') => s.links.reduce((v, l) => v + (key === 'sales' ? linkTotals(s, l).sales : l.clicks), 0);
  return (
    <Phone head={pub ? 'back' : 'brand'} tabs={!pub} gap={14} right={pub ? undefined : <IconBtn n="settings" label="Settings" onPress={() => to('/creator/settings')} />}>
      <Between>
        <H2>{pub ? 'Creator profile' : 'My profile'}</H2>
        {pub ? <Mini onPress={back}>Back</Mini> : <Mini onPress={() => to('/creator/public')}>Public view</Mini>}
      </Between>
      <Row><Pic n="face" size={90} circle /><Line title="Maya Chen" sub={'@' + s.handle} />{s.connected && <Ic n="badge-check" z={32} />}</Row>
      <Sub>{s.bio}</Sub>
      <Arrive ms={350}>
        <Edge gap={13} style={{ paddingVertical: 19, paddingHorizontal: 19, borderRadius: 22 }}>
          <Kicker>Affiliate performance</Kicker>
          <Between><Stat v={total('sales')} t="Sales" /><Stat v={s.joined.length} t="Apps" /><Stat v={total('clicks')} t="Clicks" /></Between>
        </Edge>
      </Arrive>
      {!pub && (
        <Between><Mini onPress={storeEdit}>Edit profile</Mini><Mini onPress={() => copy('https://afiligo.to/' + s.handle)}>Copy link</Mini><Mini on onPress={addStore}>Add app</Mini></Between>
      )}
      <H2>My picks</H2>
      <Sub>I earn a commission if you subscribe through my links.</Sub>
      <View>
        {picks.map((i) => (
          <Menu key={i} sep art={<Pic n={APPS[i]} size={55} />} title={APPS[i]} sub={DESC[i]} onPress={() => (pub ? visit(i) : storeItem(i))} end={pub ? undefined : <Ic n="ellipsis" />} />
        ))}
      </View>
      {pub && <Cta onPress={() => to('/demo')}>Join AfiliGo</Cta>}
    </Phone>
  );
}
export const Profile = () => <Storefront />;
export const PublicProfile = () => <Storefront pub />;

export function CreatorSettings() {
  const { email, failed } = useSync();
  const s = useStore();
  return (
    <Phone>
      <H1>Settings</H1>
      <Menu icon="badge-check" title="Connected channels" sub={s.connected ? s.social : 'Connect a channel'} onPress={() => to('/creator/connect')} />
      <Menu icon="bookmark" title="Saved apps" onPress={savedApps} />
      <Menu icon="landmark" title="Payout method" sub={s.method} onPress={bank} />
      <Menu icon="bell" title="Notifications" onPress={() => to('/creator/alerts')} />
      {!!supabase && <Menu icon="refresh-cw" title="Account sync" sub={failed ? 'Could not sync' : email || 'Use this demo on another device'} onPress={account} />}
      <Menu icon="user-round" title="Switch role" onPress={() => to('/demo')} />
      <Menu icon="log-out" title="Sign out" onPress={() => {
        patch({ connected: false });
        to('/demo');
      }} />
      {Platform.OS !== 'web' && (
        // The web build keeps these in its top bar.
        <>
          <Menu icon="play" title="Simulate activity" sub="Sales, settlement and fraud checks" onPress={eventsDemo} />
          <Menu icon="trash-2" title="Reset demo" onPress={resetDemo} />
        </>
      )}
    </Phone>
  );
}
