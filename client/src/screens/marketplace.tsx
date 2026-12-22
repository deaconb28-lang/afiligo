import { CreatorKit } from '@/ui/creator-kit';
import { EarnGuide } from '@/ui/earn-guide';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, useLocalSearchParams, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { acceptInvite, applyNow, choose, copy, downloadSample, enroll, info, makeLink, openApp, playDemo, preview } from '@/lib/actions';
import { saveAsset } from '@/lib/files';
import { APPS, appFromSlug, approved, cash, CHANNELS, DESC, DISCLOSURE, free, linkPath, money, offer, rankCampaigns, RATES, rating } from '@/lib/model';
import { appHref, to } from '@/lib/nav';
import { notify } from '@/lib/overlay';
import { patch, setUI, update, useStore, useUI } from '@/lib/store';
import { Wordmark } from '@/ui/brand';
import { Field, Input, Select } from '@/ui/fields';
import images, { type ImageKey } from '@/ui/images';
import { B, Between, Box, Chip, Chips, Cta, Edge, Flex, GreenBox, H1, H2, H3, Ic, IconBtn, Kicker, Line, Menu, Mini, Note, Pic, Press, Row, s as kit, Stat, Sub, T } from '@/ui/kit';
import { Arrive } from '@/ui/motion';
import { Phone } from '@/ui/phone';

function useApp() {
  const { app } = useLocalSearchParams<{ app: string }>();
  return appFromSlug(app);
}
const AppIcon = ({ i, z }: { i: number; z: number }) => <Pic n={APPS[i]} size={z} />;

/** Chip widths: equal shares, except where the label needs more. */
const RANK_W = [76, 95.2, 82.4, 82.1, 78.3];
const RANKS = ['For you', 'Beginners', 'Top EPC', 'Fast pay', 'Top pay'];
export function Discover() {
  const s = useStore();
  const { rank, filter } = useUI();
  const [lead, ...rest] = rankCampaigns(s, rank, filter);
  const paused = (i: number) => !i && !s.live;
  const top = lead === undefined ? null : rating(s, lead);
  return (
    <Phone head="brand" tabs gap={13}>
      <Between>
        <H1>Discover</H1>
        <IconBtn n="filter" label="Category" onPress={() => choose('Category', ['All', 'Education', 'Fitness', 'Approved'], (_, i) => setUI({ filter: i }))} />
      </Between>
      <Row gap={6} style={{ paddingVertical: 3 }}>
        {RANKS.map((z, i) => <Chip key={z} strip style={{ width: RANK_W[i] }} on={rank === i} onPress={() => setUI({ rank: i })}>{z}</Chip>)}
      </Row>
      {lead === undefined || !top ? <Sub>No matching campaigns. Try All.</Sub> : (
        <Arrive>
          <Press label={APPS[lead]} onPress={() => openApp(lead)} style={{ borderRadius: 22 }}>
            <GreenBox style={{ minHeight: 225 }}>
              {lead ? (
                <View style={{ position: 'absolute', right: '4%', top: '12%', transform: [{ rotate: '12deg' }] }}><AppIcon i={lead} z={140} /></View>
              ) : <Mascot />}
              <Row><AppIcon i={lead} z={53} /><H3>{APPS[lead]}</H3></Row>
              <T w={850} size={36} em={-0.04} lh={1.05} style={{ width: '59%', marginVertical: 12 }}>{paused(lead) ? 'Paused' : offer(s, lead)}</T>
              <B size={21} style={{ marginTop: 4 }}>{top.fresh ? 'New campaign' : cash(top.epc) + ' per click'}</B>
            </GreenBox>
          </Press>
        </Arrive>
      )}
      <Between>
        <H2>{rank === 1 ? 'Beginner picks' : 'More campaigns'}</H2>
        <IconBtn n="circle-help" label="About rankings" onPress={() => info('Ranking guide', 'EPC is historical subscriber commission per click. Beginner picks rank by the share of new creators who earned. New campaigns have no historical rank. All numbers are simulated.')} />
      </Between>
      <View>
        {rest.map((i) => {
          const r = rating(s, i);
          return (
            <Menu key={i} sep padV={9} art={<AppIcon i={i} z={62} />} title={APPS[i]} onPress={() => openApp(i)}
              sub={r.fresh ? 'New' : rank === 3 ? `${r.speed} days to pay` : `${r.win}% earned · ${cash(r.epc)} EPC`}
              end={<B>{paused(i) ? 'Paused' : money(i ? RATES[i] : s.config.fee)}</B>} />
          );
        })}
      </View>
      <Press label="Track your applications" tone="soft" size={20} onPress={() => to('/creator/campaigns')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 22 }}>
        <Ic n="megaphone" /><T>Track your applications</T><Flex /><Ic n="chevron-right" z={24} />
      </Press>
    </Phone>
  );
}
/** Bull artwork with its left edge melted into the card, replacing the prototype's CSS mask. */
function Mascot() {
  return (
    <View style={{ position: 'absolute', right: -2, bottom: 0, top: 0, width: '48.5%' }}>
      <Pic n="bull" fit="fill" style={{ width: '100%', height: '100%' }} />
      <Fade />
    </View>
  );
}

const Bookmark = ({ on, toggle }: { on: boolean; toggle: () => void }) => (
  <IconBtn n="bookmark" label="Bookmark" on={on} onPress={() => {
    toggle();
    notify(on ? 'Removed' : 'Saved');
  }} />
);

export function CampaignDetails() {
  const i = useApp();
  const s = useStore();
  const a = s.applications[i];
  const v = rating(s, i);
  const yes = approved(s, i);
  const saved = s.saved.includes(i);
  return (
    <Phone right={<Bookmark on={saved} toggle={() => patch({ saved: saved ? s.saved.filter((x) => x !== i) : [...s.saved, i] })} />}>
      {i ? <View style={{ alignItems: 'center' }}><AppIcon i={i} z={100} /></View> : <Cover />}
      <Between><H1>{APPS[i]}</H1><Mini label="App trust" onPress={() => to(appHref(i, 'trust'))}>App trust ↗</Mini></Between>
      <Sub>{i ? DESC[i] : s.config.audience}</Sub>
      <Arrive ms={350}>
        <Edge gap={13} style={{ padding: 19, paddingVertical: 19, paddingHorizontal: 19, borderRadius: 22 }}>
          <H2>{offer(s, i)}</H2>
          <Sub size={21}>{(i ? 30 : s.window) + ' day attribution · ' + (i ? 30 : s.days) + ' day hold'}</Sub>
        </Edge>
      </Arrive>
      <Between>
        <Stat v={v.fresh ? 'New' : cash(v.epc)} t="Per click" />
        <Stat v={v.fresh ? '—' : v.win + '%'} t="Earned" />
        <Stat v={i ? 'Open' : money(free(s))} t="Available" />
      </Between>
      {a ? (
        <Note><Ic n={yes ? 'badge-check' : 'clock-3'} /><Line title={a.status === 'Pending' ? 'Application pending' : a.status} sub={a.reason || 'The app owner will review your profile.'} /></Note>
      ) : <Sub>Apply with your profile. The app owner must approve you before you can create links.</Sub>}
      <CreatorKit i={i} />
      <EarnGuide />
      <Flex />
      {yes ? <Cta onPress={() => enroll(i)}>Get my link</Cta>
        : a?.status === 'Pending' ? <Cta tone="outline" onPress={() => to('/creator/campaigns')}>View application</Cta>
          : <Cta onPress={() => applyNow(i)}>{a ? 'Apply again' : 'Apply to promote'}</Cta>}
      {yes && <Cta tone="outline" onPress={() => to(appHref(i, 'assets'))}>Brand assets</Cta>}
    </Phone>
  );
}
const Cover = () => (
  <Arrive><Pic n="banner" style={{ width: '100%', height: 174, borderRadius: 22 }} /></Arrive>
);

const Pair = ({ t, v }: { t: string; v: ReactNode }) => <Between><T>{t}</T>{typeof v === 'string' ? <B>{v}</B> : v}</Between>;

export function AppTrust() {
  const i = useApp();
  const s = useStore();
  const v = rating(s, i);
  const rows: [string, string][] = [
    ['Tracked clicks', String(v.click)], ['Buyers', String(v.sold)], ['Median creator earnings', cash(v.med)], ['New creators earning', v.win + '%'],
    ['Refunds', v.refund + '%'], ['Typical payout', v.speed + ' days'], ['On-time payouts', '99%'], ['Disputes', '0.8%'],
  ];
  return (
    <Phone>
      <H1>App reputation</H1>
      <Row><AppIcon i={i} z={84} /><Line title={APPS[i]} sub="Verified app owner" /></Row>
      <Note soft><Pic n="shield3d" size={48} plain /><Line title="Tracking checked" sub={i ? 'Demo purchase matched' : money(free(s)) + ' available'} /></Note>
      {rows.map(([t, n]) => <Pair key={t} t={t} v={v.fresh ? '—' : n} />)}
      <Sub>{v.fresh ? 'New campaign · insufficient data' : v.sample + ' creators · illustrative 30-day history'}</Sub>
      <Flex />
      <Cta onPress={() => to(appHref(i))}>Review campaign</Cta>
    </Phone>
  );
}

export function Partnerships() {
  const s = useStore();
  return (
    <Phone head="brand" tabs>
      <Between><H1>Campaigns</H1><IconBtn n="plus" label="Find campaign" onPress={() => to('/creator/discover')} /></Between>
      <Cta tone="black" icon="link" onPress={() => to('/creator/links')}>My links</Cta>
      {s.invites.some((x) => x.id === 0 && !x.accepted) && (
        <Note soft><Line title="Rocco invitation" sub="Accept to apply directly" /><Mini on onPress={acceptInvite}>Accept</Mini></Note>
      )}
      {(['Pending', 'Approved', 'Declined'] as const).map((status) => {
        const ids = APPS.map((_, i) => i).filter((i) => s.applications[i]?.status === status);
        return ids.length ? (
          <View key={status}>
            <Kicker>{status}</Kicker>
            {ids.map((i) => (
              <Menu key={i} sep art={<AppIcon i={i} z={58} />} title={APPS[i]} onPress={() => openApp(i)}
                sub={status === 'Approved' ? offer(s, i) : status === 'Pending' ? 'Waiting for review' : 'View feedback'} />
            ))}
          </View>
        ) : null;
      })}
      <Flex />
      <Cta tone="outline" onPress={() => to('/creator/discover')}>Discover more apps</Cta>
    </Phone>
  );
}

export function CreateLink() {
  const i = useApp();
  const s = useStore();
  if (!approved(s, i) || !s.connected) return <Redirect href={appHref(i) as Href} />;
  return (
    <Phone gap={10} left={<Row><IconBtn n="arrow-left" label="Back" onPress={() => to(appHref(i))} /><Wordmark width={198} /></Row>}>
      <H1>Create link</H1>
      {!i && <Cover />}
      <Row><AppIcon i={i} z={76} /><Line title={APPS[i]} sub={offer(s, i)} /></Row>
      <Select label="Channel" gap={4} padV={9} value={s.channel} options={CHANNELS} onChange={(channel) => patch({ channel })} />
      <Field label="Link name" gap={4} padV={9} value={s.label} onChange={(label) => patch({ label })} />
      <Select label="Destination" gap={4} padV={9} value={s.dest} options={['App Store', 'Landing page']} onChange={(dest) => patch({ dest })} />
      <B>Link preview</B>
      <Note><Pic n="link3d" size={34} plain /><B numberOfLines={1}>{linkPath(s, i)}</B></Note>
      <Flex />
      <Cta onPress={() => makeLink(i)}>Create link</Cta>
    </Phone>
  );
}

const DECK = ['Family demo', 'First money lesson', 'Meet Rocco', 'Saving coins', 'Parent demo', 'Lesson complete'];
export const assetHref = (n: number) => `/creator/app/rocco/asset/${n}`;

export function VideoTile({ n, height = 149 }: { n: number; height?: number }) {
  return (
    <Press label={`Preview ${n + 1}`} onPress={() => to(assetHref(n))} style={{ flex: 1, height, borderRadius: 18, overflow: 'hidden' }}>
      <Pic n={`video${n}` as ImageKey} style={{ width: '100%', height: '100%' }} fit="fill" />
    </Press>
  );
}
/** Two-column grid that keeps a lone last tile at half width. */
export function Pairs({ children, gap = 14 }: { children: ReactNode[]; gap?: number }) {
  const rows: ReactNode[][] = [];
  children.forEach((c, i) => (i % 2 ? rows[rows.length - 1].push(c) : rows.push([c])));
  return <Box gap={gap}>{rows.map((r, i) => <Row key={i} gap={gap}>{r}{r.length < 2 && <View style={kit.grow} />}</Row>)}</Box>;
}

export function BrandAssets() {
  const i = useApp();
  const { kind, media } = useUI();
  const uploads = media.filter((x) => kind !== 2 && x.type.startsWith(kind ? 'image' : 'video'));
  return (
    <Phone head="brand" tabs>
      <Between><H2>Brand assets</H2><Chip on onPress={() => to(appHref(i))}>Campaign</Chip></Between>
      <Row><AppIcon i={i} z={76} /><Line title={APPS[i]} sub="Creator tools" /></Row>
      <Chips items={['Videos', 'Images', 'Scripts']} sel={kind} onSelect={(n) => setUI({ kind: n })} />
      <Pairs>
        {[
          ...uploads.map((x) => (
            <Press key={x.uri} label={x.name} tone="gray" onPress={() => preview(x)} style={{ flex: 1, height: 149, alignItems: 'center', justifyContent: 'center' }}><T center>{x.name}</T></Press>
          )),
          ...DECK.map((t, n) => {
            const key: ImageKey = n === 5 ? 'banner' : (`photo${n}` as ImageKey);
            return kind === 0 ? <VideoTile key={t} n={n} />
              : kind === 1 ? (
                <Press key={t} label={'Download image ' + (n + 1)} onPress={() => saveAsset('creative.webp', images[key], 'image/webp')} style={{ flex: 1, height: 149, borderRadius: 18, overflow: 'hidden' }}>
                  <Pic n={key} style={{ width: '100%', height: '100%' }} />
                </Press>
              ) : (
                <Press key={t} label={t} tone="gray" onPress={() => to(appHref(i, 'caption'))} style={{ flex: 1, height: 149, padding: 14, borderRadius: 16, justifyContent: 'center' }}><T>{t} ↗</T></Press>
              );
          }),
        ]}
      </Pairs>
    </Phone>
  );
}

export function AssetPreview() {
  const { asset } = useLocalSearchParams<{ asset: string }>();
  const n = Math.min(5, Math.max(0, Number(asset) || 0));
  const i = useApp();
  const saved = useStore((s) => s.savedAssets);
  const caption = () => to(appHref(i, 'caption'));
  return (
    <Phone right={<Bookmark on={saved} toggle={() => patch({ savedAssets: !saved })} />}>
      <H1>Asset preview</H1>
      <Box style={{ flexGrow: 1 }}>
        <Press label="Play preview" onPress={() => playDemo(n)} style={{ flexGrow: 1, minHeight: 380, borderRadius: 18, overflow: 'hidden' }}>
          <Pic n={n === 1 ? 'product' : (`photo${n % 5}` as ImageKey)} style={{ position: 'absolute', width: '100%', height: '100%' }} />
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            {n !== 1 && (
              <Box style={{ width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: '#fff', backgroundColor: '#11111199', alignItems: 'center', justifyContent: 'center' }}><Ic n="play" color="#fff" /></Box>
            )}
          </View>
        </Press>
        <Box gap={14} style={{ marginTop: 14 }}>
          <H2>{DECK[n]}</H2>
          <Sub>1080 × 1920 · {[21, 24, 15, 18, 27, 20][n]} sec</Sub>
        </Box>
      </Box>
      <Between><Press label="Caption studio" onPress={caption}><T>Caption studio</T></Press><IconBtn n="pencil" label="Write caption" onPress={caption} /></Between>
      <Cta icon="download" onPress={() => downloadSample(n)}>Download video</Cta>
    </Phone>
  );
}

export function CaptionStudio() {
  const s = useStore();
  const i = useApp(); const name = APPS[i];
  const [version, setVersion] = useState(0);
  return (
    <Phone>
      <H1>Caption studio</H1>
      <CreatorKit i={i} />
      <EarnGuide />
      <Select label="Format" value={s.format} options={['Instagram Reel', 'TikTok', 'YouTube Short']} onChange={(format) => patch({ format })} />
      <Select label="Angle" value={s.angle} options={['Family money habits', 'First impressions', 'Quick demo']} onChange={(angle) => patch({ angle })} />
      <Sub>Draft</Sub>
      <Edge gap={6} style={{ flexGrow: 1, minHeight: 250 }}>
        <Note><T style={kit.grow}>{DISCLOSURE}</T></Note>
        <Input key={version} accessibilityLabel="Caption" area w={700} value={s.caption} onChange={(caption) => patch({ caption })} style={{ borderWidth: 0, flexGrow: 1 }} />
      </Edge>
      <Cta tone="gray" icon="refresh-cw" onPress={() => {
        update((d) => {
          d.caption = d.caption.startsWith('Here') ? `Try ${name} with me. What would you try first?` : `Here’s a quick look at ${name}. ${d.angle} in under a minute.`;
        });
        setVersion(version + 1);
      }}>Regenerate</Cta>
      <Cta icon="copy" onPress={() => copy(DISCLOSURE + '\n' + s.caption)}>Copy caption</Cta>
    </Phone>
  );
}

function Fade() {
  return <LinearGradient colors={['#c9ff4a', '#c9ff4a00']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '14%' }} />;
}
