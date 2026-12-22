import { CreatorKit } from '@/ui/creator-kit';
import { EarnGuide } from '@/ui/earn-guide';
import { Redirect, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { copy, linkMenu, shareLink } from '@/lib/actions';
import { linkTotals, APPS, approved, CHANNELS, DISCLOSURE, money } from '@/lib/model';
import { to } from '@/lib/nav';
import { setUI, useStore, useUI } from '@/lib/store';
import { matches, Search } from '@/ui/fields';
import { B, Between, Big, Box, Chips, Cta, Flex, GreenBox, H1, H2, Hero, Ic, IconBtn, Line, Menu, Note, Pic, Press, Row, s as kit, Small, Soc, Sub, T } from '@/ui/kit';
import { Arrive, Bars } from '@/ui/motion';
import { Phone } from '@/ui/phone';
import { C } from '@/ui/theme';
import { HeroArt } from './onboarding';

function useLink() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return useStore((s) => s.links.find((l) => l.id === id));
}
const MISSING = <Redirect href={'/creator/links' as Href} />;

export function LinkReady() {
  const l = useLink();
  const ok = useStore((s) => !!l && s.connected && approved(s, APPS.indexOf(l.name as (typeof APPS)[number])));
  if (!l || !ok) return MISSING;
  return (
    <Phone head="none" gap={14} celebrate>
      <HeroArt n="link" max={224} fixed />
      <Hero>{'Your link\nis ready'}</Hero>
      <Press label={'Copy ' + l.path} tone="gray" onPress={() => copy(l.path)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16 }}>
        <Ic n="link" /><T style={kit.grow} numberOfLines={1}>{l.path}</T><Ic n="copy" />
      </Press>
      <Cta tone="black" onPress={() => copy(l.path)}>Copy link</Cta>
      <Sub>Use this link everywhere you post. Tell viewers where to tap.</Sub>
      <CreatorKit i={APPS.indexOf(l.name as (typeof APPS)[number])} />
      <EarnGuide />
      <H2>Share link</H2>
      <Between>
        {[0, 1, 2, 3, 4].map((i) => (
          <IconBtn key={i} size={62} label={CHANNELS[i] ? 'Share on ' + CHANNELS[i] : 'Share'} onPress={() => shareLink(l.path, CHANNELS[i])}>
            {i === 4 ? <Ic n="ellipsis" /> : <Soc i={i} z={64} />}
          </IconBtn>
        ))}
      </Between>
      <Note soft style={{ padding: 14 }}>
        <Line title="Disclosure" sub="I earn a commission if you subscribe through my link." />
        <IconBtn n="copy" size={62} label="Copy disclosure" onPress={() => copy(DISCLOSURE)} />
      </Note>
      <Flex />
      <Cta onPress={() => to('/creator/links')}>View my links</Cta>
    </Phone>
  );
}

export function MyLinks() {
  const links = useStore((s) => s.links);
  const { arch } = useUI();
  const [q, setQ] = useState('');
  const s = useStore();
  const shown = links.filter((l) => !!l.archived === !!arch);
  return (
    <Phone head="brand" tabs>
      <Between><H1>My links</H1><IconBtn n="plus" z={36} on label="New link" onPress={() => to('/creator/discover')} /></Between>
      <Chips items={['Active', 'Archived']} sel={arch} onSelect={(i) => setUI({ arch: i })} />
      <Search placeholder="Search links" value={q} onChange={setQ} />
      <View>
        {shown.filter((l) => matches(q, l.name, l.path, l.label)).map((l) => (
          <Row key={l.id} style={{ paddingVertical: 20, borderBottomWidth: 1, borderColor: C.line }}>
            <Press label={'Open ' + l.name + ' ' + l.path} onPress={() => to(`/creator/links/${l.id}`)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Pic n={l.name as (typeof APPS)[number]} size={71} />
              <Line title={l.name} sub={`${l.path}\n${l.clicks} clicks · ${linkTotals(s, l).sales} sales`} />
            </Press>
            <IconBtn n="copy" label={'Copy ' + l.path} onPress={() => copy(l.path)} />
          </Row>
        ))}
        {!shown.length && <Sub>No links here yet.</Sub>}
      </View>
    </Phone>
  );
}

export function LinkInsights() {
  const l = useLink();
  const s = useStore();
  if (!l) return MISSING;
  const { sales, earned } = linkTotals(s, l);
  const rows = [
    ['arrow-up-right', 'Clicks', String(l.clicks)],
    ['wallet', 'Sales', String(sales)],
    ['chart-no-axes-column', 'Conversion rate', (l.clicks ? (100 * sales) / l.clicks : 0).toFixed(1) + '%'],
  ] as const;
  return (
    <Phone head="brand" tabs>
      <H1>Link insights</H1>
      <Row>
        <Pic n={l.name as (typeof APPS)[number]} size={96} />
        <Line title={l.name} sub={`${l.label}\n${l.channel} · 30 days`} />
        <IconBtn n="ellipsis" label="Link options" onPress={() => linkMenu(l)} />
      </Row>
      <Arrive><GreenBox wave style={{ height: 118.6 }}><B lh={1.25}>Total earned</B><Big>{money(earned)}</Big></GreenBox></Arrive>
      <Bars height={135.8} values={[22, 43, 56, 74, 100].map((n) => (earned ? n : 1))} />
      <Between>{['Nov 4', 'Nov 11', 'Nov 18', 'Nov 25', 'Dec 2'].map((d) => <Small key={d}>{d}</Small>)}</Between>
      <Box>{rows.map(([icon, t, v]) => <Menu key={t} sep icon={icon} title={t} end={<B>{v}</B>} onPress={() => linkMenu(l)} />)}</Box>
    </Phone>
  );
}
