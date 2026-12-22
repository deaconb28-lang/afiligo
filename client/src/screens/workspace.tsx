import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import {
  acceptRecommendation, applyCalculator, choose, copy, decision, eventsDemo, fraudTest, info, invite, launch, logRequest, openApp, receipt, report,
  resolveEvent, saveCap, toggleLive, topUp,
} from '@/lib/actions';
import { saveText } from '@/lib/files';
import {
  APPS, book, cash, cents, CHANNELS, clicks, defaults, feeRate, free, LEDGER_FILTERS, ledgerRows, money, NAMES, overview, pendingApps, recommend, reward, unit,
  type Campaign, type Source,
} from '@/lib/model';
import { creatorEntry, to } from '@/lib/nav';
import { notify } from '@/lib/overlay';
import { patch, setUI, st, update, useStore, useUI } from '@/lib/store';
import { Wordmark } from '@/ui/brand';
import { SubscriberChart } from '@/ui/chart';
import { Desk, Head, Kpis, Pair, Table, TwoCol, useDeskLayout } from '@/ui/desk';
import { Field, Input, matches, Search, Select } from '@/ui/fields';
import type { ImageKey } from '@/ui/images';
import {
  Avatar, B, Badge, Between, Big, Box, Chip, Chips, Cta, Edge, Flex, GreenBox, H1, H2, H3, Ic, Kicker, Line, Mini, Pic, Press, Row, s as kit,
  Soc, Stat, Sub, T, type IconName, Wave,
} from '@/ui/kit';
import { Progress } from '@/ui/motion';
import { C } from '@/ui/theme';
import { Pairs, VideoTile } from './marketplace';

const wrapIf = (narrow: boolean) => (narrow ? kit.wrap : undefined);

/* ---------- onboarding ---------- */
export function ConnectApp() {
  const { provider, bundle, test } = useStore();
  const { narrow } = useDeskLayout();
  const hook = `https://api.afiligo.example/webhooks/${provider.toLowerCase()}/demo`;
  const checks = [
    ['App connected', 'Rocco (App Store)', true], ['Product matched', 'Annual subscription', true],
    [test ? 'Test received' : 'Waiting for test event', 'Send a simulated purchase to verify tracking.', test],
  ] as const;
  return (
    <Desk gap={19}>
      <Sub>Settings</Sub>
      <H1>Connect your app</H1>
      <T>Developer onboarding · Step 2 of 3</T>
      <Between style={wrapIf(narrow)}>
        <Badge>✓ App details</Badge>
        <Chip on onPress={() => notify('Choose a purchase provider')}>2 Purchase tracking</Chip>
        <Badge kind="light">3 Verify</Badge>
      </Between>
      <TwoCol ratio={[1.68, 1]}
        a={
          <Edge gap={12}>
            <H2>Purchase tracking</H2>
            <Sub>Connect your in-app purchase provider to track subscriber revenue.</Sub>
            <Chips items={['RevenueCat', 'Apphud']} sel={provider === 'RevenueCat' ? 0 : 1} onSelect={(i) => patch({ provider: i ? 'Apphud' : 'RevenueCat', test: false, verified: false })} />
            <Select label="App Store app" gap={6} lh={1.12} value="Rocco · iOS" options={['Rocco · iOS']} onChange={() => {}} />
            <Field label="Bundle ID" gap={6} lh={1.12} value={bundle} onChange={(v) => patch({ bundle: v })} />
            <B>Secure webhook URL</B>
            <Press tone="gray" label="Copy webhook URL" onPress={() => copy(hook)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 16 }}>
              <T style={kit.grow} numberOfLines={1}>{hook}</T><Ic n="copy" />
            </Press>
            <B>Authorization</B>
            <Row style={{ borderRadius: 19, padding: 20, backgroundColor: C.gray }}><Ic n="lock-keyhole" /><T numberOfLines={1}>••••••••••••••••••••••••</T></Row>
          </Edge>
        }
        b={
          <Edge gap={12}>
            <H2>Integration check</H2>
            <Sub>We’ll verify your {provider} connection so tracking is set up correctly.</Sub>
            {checks.map(([t, d, ok]) => (
              <Row key={d} style={{ paddingVertical: 17, borderBottomWidth: 1, borderColor: C.line }}><Ic n={ok ? 'circle-check' : 'clock-3'} z={40} /><Line title={t} sub={d} /></Row>
            ))}
            <Cta tone="black" onPress={() => {
              patch({ test: true });
              notify('Test received');
            }}>Send test event</Cta>
          </Edge>
        } />
      <Cta label="Verify connection" onPress={() => {
        if (!st().test) return notify('Send a test event first');
        patch({ verified: true });
        to('/developer/settings');
      }}>✓ Verify connection</Cta>
    </Desk>
  );
}

/* ---------- overview ---------- */
const PERIODS = ['Last 30 days', 'Last 7 days', 'Today'];
export const ChannelCell = ({ i }: { i: number }) => <Row><Soc i={i} z={32} /><T>{CHANNELS[i]}</T></Row>;
const NewCampaign = () => (
  <Cta tone="black" icon="plus" onPress={() => {
    setUI({ segment: 0 });
    to('/developer/campaigns/new');
  }}>New campaign</Cta>
);
export function Overview() {
  const s = useStore();
  const b = book(s);
  const { period } = useUI();
  const { narrow } = useDeskLayout();
  const o = overview(s, period);
  return (
    <Desk gap={16}>
      <Head title="Overview">
        <Chip icon="calendar" end="chevron-down" onPress={() => choose('Reporting period', PERIODS, (_, i) => setUI({ period: i }))}>{PERIODS[period]}</Chip>
        <Chip onPress={() => to('/developer/insights')}>Insights</Chip>
        <NewCampaign />
      </Head>
      <Row style={wrapIf(narrow)}><T>Rocco · Annual subscriptions</T><Badge>{s.live ? '● Live' : 'Paused'}</Badge></Row>
      <Kpis padV={8} items={[['Paid subscribers', o.count], ['Gross sales', money(o.gross)], ['Acquisition spend', money(o.spend)]]} />
      <TwoCol ratio={[2.2, 1]} grow={false}
        a={<Edge gap={8} pad={18} style={{ alignSelf: narrow ? undefined : 'flex-start', width: '100%' }}><H2>New subscribers</H2><SubscriberChart count={o.count} period={period} /></Edge>}
        b={
          <GreenBox style={{ flexGrow: 1, minHeight: 309.5 }}>
            <Box gap={14} style={{ flexGrow: 1 }}>
              <H2>Cost per subscriber</H2>
              <Big>{b.sales ? cash(b.spent / b.sales) : '—'}</Big>
              <Flex />
              <Pair t="Creator rewards">{cash(b.comm)}</Pair>
              <Pair t="AfiliGo fees">{cash(b.spent - b.comm)}</Pair>
              <Flex />
            </Box>
          </GreenBox>
        } />
      <Between><H2>Top creators</H2><Press label="View all creators" onPress={() => to('/developer/creators')}><T>View all creators →</T></Press></Between>
      <Table cols={['Creator', 'Channel', 'Clicks', 'Sales', 'Commission']} widths={[380, 350, 127, 118, 227]} rowHeight={68} rowLabel={(i) => NAMES[i]}
        rows={o.creators.map((c, i) => [<Avatar key="a" i={i} name={c.name} />, <ChannelCell key="c" i={i} />, c.clicks, c.sales, money(c.commission)])}
        onRow={(person) => {
          setUI({ person });
          to('/developer/creators');
        }} />
    </Desk>
  );
}

/* ---------- campaigns ---------- */
function Ledger() {
  const s = useStore();
  const { txn } = useUI();
  const rows = ledgerRows(s, txn);
  if (!rows.length) return <Sub>No matching transactions yet.</Sub>;
  return (
    <Table cols={['Creator', 'Event', 'Source', 'Reward', 'Fee', 'Status']} widths={[207, 306, 222, 146, 124, 197]}
      rows={rows.map((e) => [e.name || 'Maya Chen', e.type, e.source, cash(e.pay), cash(e.cost - e.pay),
        <Badge key="s" kind={e.status === 'Pending' ? 'pending' : e.status === 'Cleared' ? '' : 'bad'}>{e.status}</Badge>])}
      onRow={(i) => (rows[i].event ? receipt(rows[i].event) : info('Example transaction', `${rows[i].name} · $15 reward · $3 fee`))} />
  );
}

export function Campaigns() {
  const s = useStore();
  const b = book(s);
  const { segment, txn } = useUI();
  const { narrow } = useDeskLayout();
  const total = clicks(s).reduce((a, c) => a + c, 0);
  const draft = segment === 1 && s.draft;
  return (
    <Desk gap={20}>
      <Head title="Campaigns"><NewCampaign /></Head>
      <Chips items={[s.live ? 'Live (1)' : 'Paused (1)', `Drafts (${s.draft ? 1 : 0})`, 'Ended']} sel={segment} onSelect={(i) => setUI({ segment: i })} />
      {segment ? (
        <Edge>
          <H2>{draft ? 'Rocco Annual · ' + money(draft.fee) : 'Nothing here yet'}</H2>
          {draft && <Cta onPress={() => to('/developer/campaigns/new')}>Continue editing</Cta>}
          <Cta tone="outline" onPress={() => setUI({ segment: 0 })}>Back to campaigns</Cta>
        </Edge>
      ) : (
        <>
          <Between style={wrapIf(narrow)}>
            <Row><H2>Rocco Annual</H2><Badge>{s.live ? '● Live' : 'Paused'}</Badge></Row>
            <Row>
              <Cta tone="outline" icon="pencil" onPress={() => to('/developer/campaigns/new')}>Edit</Cta>
              <Cta tone="outline" icon={s.live ? 'pause' : 'play'} onPress={toggleLive}>{s.live ? 'Pause' : 'Resume'}</Cta>
            </Row>
          </Between>
          <Edge><Between style={wrapIf(narrow)}><H3>{`${money(b.spent)} of ${money(s.cap)} spent`}</H3><Sub>{money(free(s)) + ' available'}</Sub></Between><Progress value={(100 * b.spent) / s.cap} /></Edge>
          <Edge><Kpis padV={0} items={[['Clicks', total], ['Sales', b.sales], ['Conversion', ((100 * b.sales) / Math.max(1, total)).toFixed(2) + '%']]} /></Edge>
          <Between style={wrapIf(narrow)}>
            <H2>Recent conversions</H2>
            <Row>
              <Chip end="filter" onPress={() => choose('Filter transactions', LEDGER_FILTERS.slice(0, 4), (_, i) => setUI({ txn: i }))}>{txn ? LEDGER_FILTERS[txn] : 'Filter'}</Chip>
              <Chip icon="download" onPress={report}>Export</Chip>
            </Row>
          </Between>
          <Ledger />
        </>
      )}
    </Desk>
  );
}

export function SmartSetup() {
  const { setup } = useStore();
  const r = recommend(setup);
  const set = (p: Partial<typeof setup>) => patch({ setup: { ...st().setup, ...p } });
  return (
    <Desk>
      <Head title="Plan your launch"><Badge>Guided setup</Badge></Head>
      <TwoCol
        a={
          <Edge>
            <H2>What is a customer worth?</H2>
            <Sub>Set the most you want to spend, including AfiliGo fees.</Sub>
            <Field number gap={10} lh={1.12} label="Annual subscription ($)" value={setup.price} onChange={(price) => set({ price })} />
            <Field number gap={10} lh={1.12} label="Maximum acquisition cost ($)" value={setup.cac} onChange={(cac) => set({ cac })} />
            <Field number gap={10} lh={1.12} label="Monthly budget ($)" value={setup.budget} onChange={(budget) => set({ budget })} />
            <Field gap={10} lh={1.12} label="Ideal audience" value={setup.target} onChange={(target) => set({ target })} />
            <Select gap={10} lh={1.12} label="Recruitment" options={['Marketplace', 'Direct']} value={setup.source} onChange={(v) => set({ source: v as Source })} />
          </Edge>
        }
        b={
          <>
            <GreenBox>
              <Box gap={24}>
                <Kicker>Suggested creator reward</Kicker>
                <Big>{cash(r.fee)}</Big>
                <Pair t="AfiliGo fee">{cash(r.platform)}</Pair>
                <Pair t="Maximum sales">{String(r.sales)}</Pair>
                <Pair t="Left before store fees">{cash(r.margin)}</Pair>
              </Box>
            </GreenBox>
            <Cta onPress={acceptRecommendation}>Use recommendation</Cta>
          </>
        } />
    </Desk>
  );
}

export function CampaignBuilder() {
  const params = useLocalSearchParams<{ fee?: string; source?: string }>();
  const draft = useStore((s) => s.draft);
  const { narrow } = useDeskLayout();
  // Opening the builder always leaves a draft behind, seeded from the live campaign or the calculator link.
  useEffect(() => {
    const fee = Number(params.fee);
    if (fee > 0) applyCalculator(cents(fee), params.source === 'Direct' ? 'Direct' : 'Marketplace');
    else if (!st().draft) patch({ draft: { ...st().config, cap: st().cap, fee: st().config.fee } });
  }, [params.fee, params.source]);
  const a: Campaign = { ...defaults(), ...draft };
  const set = (p: Partial<Campaign>) => patch({ draft: { ...a, ...st().draft, ...p } });
  const rate = feeRate(a.source);
  const half = [kit.grow, { flexBasis: 0 }];
  return (
    <Desk>
      <Head title="New campaign">
        <Mini on onPress={() => to('/developer/campaigns/plan')}>Smart setup</Mini>
        <Mini onPress={() => {
          setUI({ segment: 1 });
          to('/developer/campaigns');
          notify('Saved locally');
        }}>Save draft</Mini>
      </Head>
      <TwoCol ratio={[1.17, 1]} gap={14}
        a={
          <Box gap={14}>
            <Between><H2>Rocco Annual</H2><Badge>Affiliate</Badge></Between>
            <Sub>Applications require your approval before a link can be issued.</Sub>
            <Field number gap={15} label="Commission" value={a.fee / 100} onChange={(v) => set({ fee: cents(v) })} />
            <Field gap={15} label="Ideal audience" value={a.audience} onChange={(audience) => set({ audience })} />
            <Field gap={15} label="Affiliate guidelines" value={a.brief} onChange={(brief) => set({ brief })} />
            <Row style={{ alignItems: 'flex-end' }}>
              <Field number gap={15} style={half} label="Campaign budget" value={a.cap / 100} onChange={(v) => set({ cap: cents(v) })} />
              <Select gap={15} style={half} label="Access" options={['Open to all', 'Invite only']} value={a.access} onChange={(access) => set({ access })} />
            </Row>
            <Row>
              <Select gap={15} style={half} label="Payout hold" options={[7, 14, 30, 60]} value={a.days} onChange={(v) => set({ days: +v })} />
              <Select gap={15} style={half} label="Attribution days" options={[7, 14, 30, 60]} value={a.window} onChange={(v) => set({ window: +v })} />
            </Row>
          </Box>
        }
        b={
          <>
            <H2>Creator preview</H2>
            <GreenBox style={{ minHeight: 200 }}>
              <View style={{ position: 'absolute', right: -2, top: 0, bottom: 0, width: '30%' }}>
                <Pic n="coin" fit="fill" style={{ width: '100%', height: '100%' }} />
                <LinearGradient colors={['#c6fe48', '#c6fe48', '#c6fe4800']} locations={[0, 0.08, 0.16]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              </View>
              <Box style={{ flexGrow: 1, justifyContent: 'space-between', minHeight: 158 }}>
                <T w={850} size={44} em={-0.05} lh={1} style={{ width: '67%' }}>{reward(a)}</T>
                <Wordmark width={145} />
              </Box>
            </GreenBox>
            <Box gap={13}>
              <Pair t="Source"><Mini onPress={() => set({ source: a.source === 'Direct' ? 'Marketplace' : 'Direct' })}>{`${a.source} · ${Math.round(rate * 100)}%`}</Mini></Pair>
              <Pair t="Per subscriber">{cash(unit(a.fee, rate))}</Pair>
              <Pair t="Platform fee">{cash(a.fee * rate)}</Pair>
              <Pair t="Budget cap">{money(a.cap)}</Pair>
              <Sub>Only paid subscriptions earn commission. Unused funds stay available.</Sub>
            </Box>
            <Row><Chip onPress={() => to('/developer/library')}>Creative assets</Chip></Row>
            {!narrow && <Flex />}
            <Cta tone="black" icon="rocket" onPress={() => launch(a)}>Launch campaign</Cta>
          </>
        } />
    </Desk>
  );
}

/* ---------- applications ---------- */
export function Applications() {
  const s = useStore();
  const { narrow } = useDeskLayout();
  const pendingFirst = (i: number) => Number(s.applications[i].status === 'Pending');
  const ids = Object.keys(s.applications).map(Number).filter((i) => s.applications[i].pitch).sort((i, j) => pendingFirst(j) - pendingFirst(i));
  return (
    <Desk>
      <Head title="Applications"><Badge>{pendingApps(s).length + ' pending'}</Badge></Head>
      <Sub>Demo inbox for all app owners. Each decision applies to one app.</Sub>
      {!ids.length ? (
        <Edge gap={18}>
          <H2>No applications yet</H2>
          <Sub>Creators apply from campaign details. Approve an application to unlock affiliate links.</Sub>
          <Cta onPress={() => to(creatorEntry())}>Try the creator flow</Cta>
        </Edge>
      ) : (
        <Box gap={24}>
          {ids.map((i) => {
            const a = s.applications[i];
            return (
              <Edge key={i} gap={18}>
                <Between><Row><Pic n={APPS[i]} size={55} /><H2>{APPS[i]}</H2></Row><Badge kind={a.status === 'Declined' ? 'bad' : ''}>{a.status}</Badge></Between>
                <Row style={wrapIf(narrow)}><Pic n="face" size={62} circle /><Line title="Maya Chen" sub={`@${s.handle} · ${a.channel}`} /><Chip onPress={() => to('/creator/public')}>View profile</Chip></Row>
                <Sub>{a.pitch}</Sub>
                {a.status === 'Pending' ? (
                  <Row><Cta onPress={() => decision(i, true)}>Approve</Cta><Cta tone="outline" onPress={() => decision(i, false)}>Decline</Cta></Row>
                ) : (
                  <Between><Sub style={kit.grow}>{a.reason}</Sub><Chip onPress={() => openApp(i)}>Creator view</Chip></Between>
                )}
              </Edge>
            );
          })}
        </Box>
      )}
    </Desk>
  );
}

/* ---------- creators ---------- */
export function Creators() {
  const s = useStore();
  const { person } = useUI();
  const [q, setQ] = useState('');
  const o = overview(s, 0).creators;
  const c = o[person];
  const shown = NAMES.map((_, i) => i).filter((i) => matches(q, NAMES[i], String(o[i].sales)));
  return (
    <Desk>
      <Head title="Creators">
        <Chip onPress={() => to('/developer/creators/find')}>Discover talent</Chip>
        <Cta tone="black" icon="plus" onPress={() => invite(person)}>Invite creator</Cta>
      </Head>
      <TwoCol
        a={
          <>
            <Search placeholder="Search creators" value={q} onChange={setQ} />
            <Table cols={['Creator', 'Sales']} widths={[448, 139]} rowHeight={70} active={shown.indexOf(person)} rowLabel={(i) => NAMES[shown[i]]}
              rows={shown.map((i) => [<Avatar key="a" i={i} name={NAMES[i]} />, o[i].sales])} onRow={(i) => setUI({ person: shown[i] })} />
            <H2>Invitations</H2>
            {s.invites.length ? s.invites.map((x, i) => <Between key={i}><T>{x.name}</T><Badge>{x.accepted ? 'Accepted' : 'Invited'}</Badge></Between>)
              : <Sub>Invite your own creators at 5% of their commission.</Sub>}
          </>
        }
        b={
          <Edge>
            <Row><Pic n={`person${person}` as ImageKey} size={100} circle /><Line title={c.name} sub={'Verified channel · ' + CHANNELS[person]} /></Row>
            <Between><Stat v={c.clicks} t="Clicks" /><Stat v={c.sales} t="Sales" /><Stat v={money(c.commission)} t="Commission" /></Between>
            <Between><Stat v={[98, 95, 91, 89][person] + '%'} t="On time" /><Stat v={[12, 8, 6, 4][person]} t="Campaigns" /><Stat v={[2, 4, 3, 2][person] + '%'} t="Refunds" /></Between>
            <H2>Portfolio</H2>
            <Pairs>{[<VideoTile key="0" n={0} height={184} />, <VideoTile key="1" n={1} height={184} />]}</Pairs>
            <Cta onPress={() => logRequest('Draft for ' + c.name, '', 'Saved locally')}>Message creator</Cta>
            <Press label="Manage access" onPress={() => choose('Creator access', ['Active', 'Restricted'], (v) => update((d) => (d.muted[person] = v)))}>
              <T center>Manage access · {s.muted[person] || 'Active'}</T>
            </Press>
          </Edge>
        } />
    </Desk>
  );
}

const NICHES = ['Parenting · Education', 'Family · Finance', 'Tech · Education', 'Family newsletter'];
export function FindCreators() {
  const s = useStore();
  const { narrow } = useDeskLayout();
  const [q, setQ] = useState('');
  const o = overview(s, 0).creators;
  const cards = NAMES.map((n, i) => i).filter((i) => matches(q, NAMES[i], NICHES[i])).map((i) => (
    <Edge key={i} gap={12} style={{ flex: narrow ? undefined : 1 }}>
      <Between><Avatar i={i} name={NAMES[i]} /><Badge>{[98, 92, 88, 79][i] + '% match'}</Badge></Between>
      <Sub>{NICHES[i]}</Sub>
      <Between><Stat size={32} v={o[i].sales} t="Sales" /><Stat size={32} v={[2, 4, 3, 2][i] + '%'} t="Refunds" /><Stat size={32} v={[12, 8, 6, 4][i]} t="Campaigns" /></Between>
      <Between>
        <Chip onPress={() => {
          setUI({ person: i });
          to('/developer/creators');
        }}>Portfolio</Chip>
        <Chip on onPress={() => invite(i)}>{s.invites.some((x) => x.id === i) ? 'Invited' : 'Invite'}</Chip>
      </Between>
    </Edge>
  ));
  return (
    <Desk>
      <Head title="Find creators"><Cta tone="black" onPress={() => invite(-1)}>Invite your own</Cta></Head>
      <Sub>Suggested for {s.config.audience} · Sample audience matches</Sub>
      <Search placeholder="Search creators" value={q} onChange={setQ} />
      {narrow ? <Box gap={14}>{cards}</Box> : <Pairs>{cards}</Pairs>}
      <Between style={wrapIf(narrow)}><Sub>Prefer a managed shortlist?</Sub><Chip onPress={() => to('/developer/plans')}>Request recruitment</Chip></Between>
    </Desk>
  );
}

/* ---------- money ---------- */
export function Payouts() {
  const s = useStore();
  const b = book(s);
  const { txn } = useUI();
  const { narrow } = useDeskLayout();
  return (
    <Desk>
      <Head title="Payouts"><Chip onPress={() => to('/developer/funding')}>Funding</Chip><Cta tone="outline" onPress={report}>Export CSV</Cta></Head>
      <Kpis items={[['Creator commissions', money(b.comm)], ['AfiliGo fees', money(b.spent - b.comm)], ['Total spend', money(b.spent)]]} />
      <Between style={wrapIf(narrow)}><H2>Commission ledger</H2><Chips items={LEDGER_FILTERS} sel={txn} onSelect={(i) => setUI({ txn: i })} /></Between>
      <Ledger />
      <Between style={wrapIf(narrow)}><Sub style={kit.grow}>New activity uses the current campaign’s reward terms.</Sub><Chip onPress={eventsDemo}>Simulate activity</Chip></Between>
    </Desk>
  );
}

export function Funding() {
  const s = useStore();
  const b = book(s);
  const disputes = s.events.filter((e) => e.status === 'Disputed');
  return (
    <Desk>
      <Head title="Funding"><Cta tone="black" onPress={topUp}>Add funds</Cta></Head>
      <Kpis items={[['Available', money(free(s))], ['Committed', money(b.spent)], ['Budget', money(s.cap)]]} />
      <Progress value={(b.spent / s.cap) * 100} />
      <TwoCol
        a={
          <Edge>
            <H2>Affiliate controls</H2>
            <Pair t="Budget alert"><Badge>{s.alert + '%'}</Badge></Pair>
            <Pair t="Auto-pause"><Badge>{s.auto ? 'On' : 'Off'}</Badge></Pair>
            <Chip onPress={() => to('/developer/settings')}>Billing controls</Chip>
            <Chip onPress={fraudTest}>Test fraud checks</Chip>
            <Sub>{s.blocked} events blocked</Sub>
          </Edge>
        }
        b={
          <Edge>
            <H2>Disputes</H2>
            {disputes.length ? disputes.map((e) => (
              <Press key={e.id} tone="gray" label={`${e.type} · ${cash(e.pay)}`} onPress={() => resolveEvent(e)} style={{ padding: 16, borderRadius: 16 }}><T>{`${e.type} · ${cash(e.pay)}`}</T></Press>
            )) : <Badge>No disputed payments</Badge>}
          </Edge>
        } />
    </Desk>
  );
}

const ACTIVATION: [string, number][] = [['Published within 48 hours', 40], ['Earned within seven days', 25], ['Returned next month', 60], ['Promoted multiple apps', 30]];
export function Insights() {
  const s = useStore();
  const b = book(s);
  return (
    <Desk>
      <Head title="Performance"><Chip onPress={() => to('/developer/plans')}>Manage plan</Chip></Head>
      <Kpis items={[['Sales', b.sales], ['Blended CAC', b.sales ? cash(b.spent / b.sales) : '—'], ['Reversals', s.events.filter((e) => e.status === 'Reversed').length]]} />
      <TwoCol
        a={
          <Edge>
            <H2>Creator activation</H2>
            <Sub>Illustrative 30-day cohort · 100 creators</Sub>
            {ACTIVATION.map(([t, n]) => <Box key={t} gap={14}><Pair t={t}>{n + '%'}</Pair><Progress value={n} /></Box>)}
          </Edge>
        }
        b={
          <Edge>
            <H2>Program health</H2>
            <Pair t="First earnings"><Badge>62h median</Badge></Pair>
            <Pair t="Developer first sale"><Badge>50%</Badge></Pair>
            <Pair t="Repeat funding"><Badge>50%</Badge></Pair>
            <Sub>Sample targets for pilot planning.</Sub>
            <Row><Pic n="growth3d" size={52} plain /><H2>Next action</H2></Row>
            <Sub>{free(s) < 10000 ? 'Review campaign funding.' : 'Compare your top creators before increasing spending.'}</Sub>
            <Cta onPress={() => to('/developer/creators/find')}>Review recommendations</Cta>
          </Edge>
        } />
      <Row>{s.plan === 'Pro' ? <Chip onPress={() => to('/developer/settings')}>Configure budget alerts</Chip> : <Chip onPress={() => to('/developer/plans')}>Explore Pro</Chip>}</Row>
      <Chip onPress={report}>Export events</Chip>
    </Desk>
  );
}

export function Plans() {
  const s = useStore();
  const { narrow } = useDeskLayout();
  return (
    <Desk>
      <Head title="Plans & fees"><Badge>{s.plan + ' plan'}</Badge></Head>
      <TwoCol
        a={
          <Edge>
            <Between><Kicker>Launch</Kicker><Pic n="rocket3d" size={64} plain style={{ marginVertical: -20 }} /></Between>
            <Big>Free</Big>
            <Sub>Start a program, invite creators and track their sales.</Sub>
            <Row><Ic n="check" /><T>5% on direct creator rewards</T></Row>
            <Row><Ic n="check" /><T>20% on marketplace rewards</T></Row>
            <Cta tone="outline" onPress={() => to('/developer/creators/find')}>Invite partners</Cta>
          </Edge>
        }
        b={
          <GreenBox>
            <Box gap={24}>
              <Between><Kicker>Developer Pro</Kicker><Pic n="trophy3d" size={64} plain style={{ marginVertical: -20 }} /></Between>
              <Big>$49 / mo</Big>
              <Sub>Cohort analytics, campaign suggestions and workflow rules.</Sub>
              <Cta tone="black" onPress={() => {
                patch({ plan: s.plan === 'Free' ? 'Pro' : 'Free' });
                notify('Demo plan updated');
              }}>{s.plan === 'Free' ? 'Try Pro in demo' : 'Return to free'}</Cta>
            </Box>
          </GreenBox>
        } />
      <H2>Compare costs</H2>
      <Table cols={['Source', 'Creator reward', 'AfiliGo fee', 'Total cost']} widths={[403, 331, 238, 230]} rowHeight={50}
        rows={[['Developer invite', 0.05], ['Marketplace', 0.2]].map(([t, r]) => [t, cash(s.config.fee), cash(s.config.fee * Number(r)), cash(unit(s.config.fee, Number(r)))])} />
      <Between style={wrapIf(narrow)}>
        <Line title="Managed recruitment" sub="Request a custom campaign brief for your app." />
        <Cta tone="outline" onPress={() => logRequest('Describe your campaign', s.config.audience, 'Request saved in demo')}>Request a demo quote</Cta>
      </Between>
    </Desk>
  );
}

const TABS: [string, IconName][] = [['App profile', 'user-round'], ['Team', 'users'], ['Billing', 'credit-card'], ['Integrations', 'grid-2x2'], ['Notifications', 'bell']];
const INVOICES: [number, string][] = [[10483, 'Dec 31, 2024'], [10376, 'Nov 30, 2024'], [10261, 'Oct 31, 2024']];
export function Billing() {
  const s = useStore();
  const b = book(s);
  const { k, narrow } = useDeskLayout();
  const [cap, setCap] = useState(String(s.cap / 100));
  const [saved, setSaved] = useState(s.cap);
  if (saved !== s.cap) {
    setSaved(s.cap);
    setCap(String(s.cap / 100));
  }
  const tab = (i: number) => [
    () => info('App profile', 'Rocco · iOS · ' + s.bundle),
    () => info('Team', 'Deacon · Owner'),
    () => notify('Billing'),
    () => choose('Integrations', ['Purchase tracking', 'AI assistants'], (_, j) => to(j ? '/developer/assistant' : '/developer/connect')),
    () => info('Budget alerts', `Alert at ${s.alert}%`),
  ][i]();
  return (
    <Desk gap={19}>
      <H1>Settings</H1>
      <Between style={wrapIf(narrow)}>{TABS.map(([t, icon], i) => <Chip key={t} icon={icon} on={i === 2} onPress={() => tab(i)}>{t}</Chip>)}</Between>
      <TwoCol ratio={[1.53, 1]}
        a={
          <Edge gap={10}>
            <H2>Payment method</H2>
            <Row><Badge>VISA</Badge><T>Visa ending in {s.card}</T><Flex /><Chip onPress={() => choose('Select demo card', ['4821', '1356'], (card) => patch({ card }))}>Update</Chip></Row>
            <Box style={{ height: 2, backgroundColor: '#eee', marginVertical: 11 }} />
            <H2>Spending controls</H2>
            <Between><T>Monthly cap</T><Box style={{ width: narrow ? 180 : 362 }}><Input accessibilityLabel="Monthly cap" value={cap} onChange={setCap} inputMode="decimal" /></Box></Between>
            <Pair t="Alert at"><Chip end="chevron-down" onPress={() => choose('Alert at', ['50', '75', '80', '90'], (v) => patch({ alert: +v }))}>{s.alert + '%'}</Chip></Pair>
            <Between><Line title="Auto-pause at limit" sub="Automatically pause new spend at the monthly cap." /><Chip on={s.auto} label="Auto-pause" onPress={() => patch({ auto: !s.auto })}>{s.auto ? '✓ On' : 'Off'}</Chip></Between>
            <Row><Flex /><Cta onPress={() => saveCap(cents(cap))}>Save changes</Cta></Row>
          </Edge>
        }
        b={
          <Box gap={14} style={{ flexGrow: 1, borderRadius: 22, overflow: 'hidden', padding: 40, minHeight: 260 }}>
            <LinearGradient colors={['#f1ffda', '#e3ffa1']} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 22 * k }]} />
            <Wave />
            <H2>Current spend</H2><Big>{money(b.spent)}</Big><H2>{money(free(s)) + ' available'}</H2>
          </Box>
        } />
      <H2>Invoice history</H2>
      <Table cols={['Invoice #', 'Date', 'Amount', 'Status', 'Invoice']} widths={[266, 318, 253, 207, 157]}
        rows={INVOICES.map(([n, d]) => ['INV-' + n, d, '$4,500.00', <Badge key="b">✓ Paid</Badge>, <Ic key="i" n="file-down" />])}
        rowLabel={(i) => 'Download invoice ' + INVOICES[i][0]}
        onRow={(i) => saveText('invoice.txt', `Demo invoice ${INVOICES[i][0]} · $4500`)} />
    </Desk>
  );
}
