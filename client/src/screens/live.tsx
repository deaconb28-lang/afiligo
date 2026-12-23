/** Shared marketplace screens. Two people on their own accounts see the same applications, links and sales. */
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Linking, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { choose, confirmP, copy } from '@/lib/actions';
import { act, attempt, enter, follow, leave, linkUrl, refresh, useLive, useLiveUpdates, type LiveApp, type LiveCampaign, type LiveView, type SaleStatus } from '@/lib/live';
import { cash, cents, CHANNELS, DISCLOSURE, money } from '@/lib/model';
import { to } from '@/lib/nav';
import { notify, openP } from '@/lib/overlay';
import { Wordmark } from '@/ui/brand';
import { Desk, Head, Kpis, Pair, Table, TwoCol } from '@/ui/desk';
import { Input, Select } from '@/ui/fields';
import { Badge, Between, Big, Box, Chip, Cta, Edge, Flex, GreenBox, H1, H2, Ic, IconBtn, Kicker, Line, Mini, Press, Row, s as kit, Sub, T } from '@/ui/kit';
import { Progress } from '@/ui/motion';
import { Phone } from '@/ui/phone';
import { C, LayoutCtx, mobText, TextCtx } from '@/ui/theme';

const TONE: Record<string, '' | 'pending' | 'bad' | 'light'> = { pending: 'pending', disputed: 'bad', declined: 'bad', reversed: 'light' };
// A sale whose hold has ended reads as cleared, whether or not it has been cashed out.
const Status = ({ v }: { v: string }) => <Badge kind={TONE[v]}>{v === 'available' ? 'Cleared' : v[0].toUpperCase() + v.slice(1)}</Badge>;
const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const TEST = 'Test credits. No real money moves.';

/* ---------- account ---------- */
function Sheet({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const layout = useMemo(() => ({ k: 0.8375, mob: true, narrow: false }), []);
  return (
    <LayoutCtx.Provider value={layout}>
      <TextCtx.Provider value={mobText}>
        <KeyboardAvoidingView testID="board" style={{ flex: 1, backgroundColor: '#fff' }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, alignItems: 'center', paddingTop: insets.top, paddingBottom: insets.bottom }}>
            <Box gap={20} style={{ width: '100%', maxWidth: 520, padding: 24, flexGrow: 1 }}>
              <Between><Wordmark width={198} /><Badge>Beta</Badge></Between>
              {children}
            </Box>
          </ScrollView>
        </KeyboardAvoidingView>
      </TextCtx.Provider>
    </LayoutCtx.Provider>
  );
}
function Labeled({ label, ...rest }: { label: string } & Parameters<typeof Input>[0]) {
  return <Box gap={6}><T w={730}>{label}</T><Input accessibilityLabel={label} {...rest} /></Box>;
}

function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const go = (fresh: boolean) => async () => {
    if (busy) return;
    setBusy(true);
    await enter(email, password, fresh);
    setBusy(false);
  };
  return (
    <Sheet>
      <H1>Shared marketplace</H1>
      <Sub>Creators and developers on their own accounts, working with the same applications, links and sales. {TEST}</Sub>
      <Labeled label="Email" value={email} onChange={setEmail} inputMode="email" autoCapitalize="none" autoComplete="email" />
      <Labeled label="Password" value={password} onChange={setPassword} secureTextEntry autoCapitalize="none" autoComplete="current-password" />
      <Cta onPress={go(false)}>{busy ? 'One moment…' : 'Sign in'}</Cta>
      <Cta tone="outline" onPress={go(true)}>Create account</Cta>
      <Chip onPress={() => to('/demo')}>Try the demo instead</Chip>
    </Sheet>
  );
}
function ProfileForm({ me, onDone }: { me: LiveView['me']; onDone?: () => void }) {
  const [handle, setHandle] = useState(me?.handle ?? '');
  const [bio, setBio] = useState(me?.bio ?? '');
  const [channel, setChannel] = useState(me?.channel ?? CHANNELS[0]);
  return (
    <Sheet>
      <H1>{me ? 'Edit profile' : 'Create your profile'}</H1>
      <Sub>Developers see this when you apply. AfiliGo does not check your channel yet, and developers are told so.</Sub>
      <Labeled label="Handle" value={handle} onChange={setHandle} autoCapitalize="none" autoCorrect={false} />
      <Select label="Main channel" value={channel} options={CHANNELS} onChange={setChannel} />
      <Labeled label="About you or your app" value={bio} onChange={(v) => setBio(v.slice(0, 160))} />
      <Cta onPress={async () => { if (await act('profile', { handle, bio, channel }, 'Profile saved')) onDone?.(); }}>Save profile</Cta>
      {onDone ? <Cta tone="outline" onPress={onDone}>Cancel</Cta> : <Chip onPress={leave}>Sign out</Chip>}
    </Sheet>
  );
}
export function LiveHome() {
  useLiveUpdates();
  const { phase, email, view, problem } = useLive();
  const [editing, edit] = useState(false);
  if (phase === 'out') return <SignIn />;
  if (phase !== 'in' || !view) {
    return (
      <Sheet>
        <H1>Shared marketplace</H1>
        <Sub>{problem || 'Loading your account…'}</Sub>
        {!!problem && <Cta onPress={() => { refresh().catch(() => {}); }}>Try again</Cta>}
        {!!problem && <Chip onPress={() => to('/demo')}>Open the demo</Chip>}
      </Sheet>
    );
  }
  if (!view.me || editing) return <ProfileForm me={view.me} onDone={view.me ? () => edit(false) : undefined} />;
  const roles = [
    ['Promote apps', 'Apply to campaigns, get links and track earnings.', 'user-round', '/live/creator'],
    ['Grow my app', 'List an app, approve creators and see results.', 'layers', '/live/developer'],
  ] as const;
  return (
    <Sheet>
      <H1>{'@' + view.me.handle}</H1>
      <Sub>{TEST}</Sub>
      {roles.map(([title, sub, icon, href]) => (
        <Press key={title} label={title} tone="gray" onPress={() => to(href)} size={20}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 124, padding: 21, borderRadius: 22, borderWidth: 2, borderColor: C.line }}>
          <Box style={{ width: 58, height: 58, borderRadius: 18, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}><Ic n={icon} z={32} /></Box>
          <Line title={title} sub={sub} />
          <Ic n="chevron-right" z={24} />
        </Press>
      ))}
      <Flex />
      <Sub center>{email}</Sub>
      <Row style={{ justifyContent: 'center' }}>
        <Chip onPress={() => edit(true)}>Edit profile</Chip>
        <Chip onPress={leave}>Sign out</Chip>
      </Row>
    </Sheet>
  );
}

/** The signed-in person's records, or null while they load or need to sign in first. */
function useMember() {
  useLiveUpdates();
  const { phase, view } = useLive();
  return { view: view?.me ? view : null, away: phase === 'out' || phase === 'error' || (phase === 'in' && !view?.me) };
}

/* ---------- creator ---------- */
function applyTo(c: LiveCampaign, draft = '') {
  openP('Apply to ' + c.name, '@' + c.owner + ' will see your handle, channel and introduction.', (p) => {
    const pitch = p.input('How will you share this app?', draft, 'area');
    p.btn('Submit application', async () => {
      if (!(await act('apply', { app: c.id, pitch: pitch.value }, 'Application sent'))) applyTo(c, pitch.value);
    }, 'lime');
  });
}
function newLink(c: LiveCampaign) {
  openP('New link for ' + c.name, 'Use one link per post to see which one sells.', (p) => {
    const label = p.input('Where will you post it?', 'Demo reel');
    p.btn('Create link', () => act('link', { app: c.id, label: label.value }, 'Link created'), 'lime');
  });
}
const TABS = ['Discover', 'Links', 'Earnings', 'Alerts'] as const;
export function LiveCreator() {
  const { view, away } = useMember();
  const [tab, setTab] = useState(0);
  const unread = view?.notices.filter((n) => !n.read).length ?? 0;
  useEffect(() => {
    if (tab !== 3 || !unread) return;
    // Leave new alerts marked for a moment before they count as read.
    const t = setTimeout(() => act('seen'), 2500);
    return () => clearTimeout(t);
  }, [tab, unread]);
  if (away) return <Redirect href="/live" />;
  if (!view) return <Phone head="brand"><Sub>Loading…</Sub></Phone>;
  return (
    <Phone head="brand" right={<IconBtn n="user-round" label="Account" onPress={() => to('/live')} />}>
      <H1>{TABS[tab]}</H1>
      <Row gap={8} style={kit.wrap}>
        {TABS.map((t, i) => <Chip key={t} on={tab === i} onPress={() => setTab(i)}>{t === 'Alerts' && unread ? `Alerts · ${unread}` : t}</Chip>)}
      </Row>
      {tab === 0 && <Discover view={view} openLinks={() => setTab(1)} />}
      {tab === 1 && <Links view={view} />}
      {tab === 2 && <Earnings view={view} />}
      {tab === 3 && (view.notices.length ? view.notices.map((n) => (
        <Edge key={n.id} style={n.read ? undefined : { borderColor: '#a4df38' }}><Line title={n.title} sub={n.body} /></Edge>
      )) : <Sub>Approvals and commissions will appear here.</Sub>)}
      <Flex />
      <Sub center size={17}>{TEST}</Sub>
    </Phone>
  );
}
function Discover({ view, openLinks }: { view: LiveView; openLinks: () => void }) {
  if (!view.campaigns.length) return <Sub>No campaigns are open yet. Developers can list the first one.</Sub>;
  return view.campaigns.map((c) => (
    <Edge key={c.id}>
      <Between><Line title={c.name} sub={'by @' + c.owner} />{c.status ? <Status v={c.status} /> : c.invited ? <Badge>Invited</Badge> : null}</Between>
      {!!c.about && <Sub>{c.about}</Sub>}
      <T w={760}>{money(c.reward)} per subscriber</T>
      <Sub size={19}>{c.window_days} day attribution · {c.hold_days} day hold</Sub>
      {c.status === 'declined' && <Sub>Feedback: {c.reason}</Sub>}
      {!c.live ? <Sub>Paused by the developer.</Sub>
        : c.status === 'approved' ? <Row style={kit.wrap}><Chip on onPress={() => newLink(c)}>Create link</Chip><Chip onPress={openLinks}>My links</Chip></Row>
        : c.status === 'pending' ? <Sub>Waiting for the developer to review.</Sub>
        : <Chip on onPress={() => applyTo(c)}>{c.status ? 'Apply again' : 'Apply to promote'}</Chip>}
    </Edge>
  ));
}
function Links({ view }: { view: LiveView }) {
  if (!view.links.length) return <Sub>Once a developer approves you, create a link in Discover.</Sub>;
  return view.links.map((l) => (
    <Edge key={l.id}>
      <Line title={l.label} sub={l.name} />
      <T selectable size={18} color={C.dim}>{linkUrl(l.code)}</T>
      <T>{l.clicks} clicks · {l.sales} sales</T>
      <Row style={kit.wrap}>
        <Chip on onPress={() => copy(linkUrl(l.code))}>Copy link</Chip>
        <Chip onPress={() => copy(DISCLOSURE + ' ' + linkUrl(l.code))}>Copy with disclosure</Chip>
      </Row>
    </Edge>
  ));
}
function Earnings({ view }: { view: LiveView }) {
  const cashOut = () => {
    const id = attempt();
    confirmP(`Cash out ${cash(view.available)}?`, 'This records a test transfer. ' + TEST, 'Confirm test transfer', () => act('cash_out', { id }, 'Test transfer recorded'));
  };
  return (
    <>
      <GreenBox wave>
        <Kicker>Available</Kicker>
        <Big testID="available">{cash(view.available)}</Big>
        <T>{cash(view.pending)} pending</T>
      </GreenBox>
      {view.available > 0 && <Cta onPress={cashOut}>Cash out</Cta>}
      {view.earnings.map((e) => (
        <Edge key={e.id}>
          <Between><Line title={cash(e.reward)} sub={e.name + ' · ' + e.label} /><Status v={e.status} /></Between>
          {e.status === 'pending' && <Between><Sub size={19}>Available {day(e.due_at)}</Sub>
            <Mini onPress={() => confirmP('Report a problem?', 'This commission stays on hold until the developer reviews it.', 'Put on hold', () => act('sale', { id: e.id, to: 'disputed' }, 'Commission on hold'))}>Report</Mini></Between>}
        </Edge>
      ))}
      {view.transfers.map((t) => <Between key={t.id}><T>Test transfer · {day(t.at)}</T><T w={760}>{cash(t.amount)}</T></Between>)}
      {!view.earnings.length && <Sub>Your first commission will appear here.</Sub>}
    </>
  );
}

/* ---------- developer ---------- */
type Draft = Pick<LiveApp, 'name' | 'about' | 'url' | 'reward' | 'cap' | 'window_days' | 'hold_days' | 'invite_only'> & { id?: string };
const BLANK: Draft = { name: '', about: '', url: 'https://', reward: 1500, cap: 50000, window_days: 30, hold_days: 30, invite_only: false };
function appForm(d: Draft, onSaved?: () => void) {
  openP(d.id ? 'Edit campaign' : 'List your app', 'New terms apply to new sales only. ' + TEST, (p) => {
    const name = p.input('App name', d.name);
    const about = p.input('One-line description', d.about);
    const url = p.input('Where links should lead', d.url);
    const reward = p.input('Commission per subscriber ($)', String(d.reward / 100), 'number');
    const cap = p.input('Test budget ($)', String(d.cap / 100), 'number');
    const window = p.input('Attribution window (days)', String(d.window_days), 'number');
    const hold = p.input('Hold before cash-out (days)', String(d.hold_days), 'number');
    const save = (invite_only: boolean) => async () => {
      const next: Draft = {
        id: d.id, name: name.value, about: about.value, url: url.value, reward: cents(reward.value), cap: cents(cap.value),
        window_days: Math.round(Number(window.value) || 0), hold_days: Math.round(Number(hold.value) || 0), invite_only,
      };
      if (await act('app', next, 'Campaign saved')) onSaved?.();
      else appForm(next, onSaved);
    };
    p.btn('Save · Open to all creators', save(false), 'lime');
    p.btn('Save · Invited creators only', save(true));
  });
}
export function LiveDeveloper() {
  const { view, away } = useMember();
  const [index, pick] = useState(0);
  if (away) return <Redirect href="/live" />;
  const apps = view?.apps ?? [];
  const app = apps[Math.min(index, apps.length - 1)];
  const list = () => appForm(BLANK, () => pick(apps.length));
  const rail = (close?: () => void) => (
    <>
      <Box style={{ marginLeft: 14, marginBottom: 20 }}><Wordmark width={198} /></Box>
      {apps.map((a, i) => (
        <Press key={a.id} label={a.name} selected={a === app} tone={a === app ? 'lime' : 'none'} size={22} onPress={() => { close?.(); pick(i); }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 11, paddingHorizontal: 15 }}>
          <Ic n="layers" z={26} /><T numberOfLines={1}>{a.name}</T>
        </Press>
      ))}
      <Press label="Add an app" size={22} onPress={() => { close?.(); list(); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 11, paddingHorizontal: 15 }}>
        <Ic n="plus" z={26} /><T>Add an app</T>
      </Press>
      <Flex />
      <Press label="Account" size={22} onPress={() => { close?.(); to('/live'); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 11, paddingHorizontal: 15 }}>
        <Ic n="user-round" z={26} /><T numberOfLines={1}>{view?.me ? '@' + view.me.handle : 'Account'}</T>
      </Press>
    </>
  );
  return (
    <Desk rail={rail}>
      {app ? <Workspace key={app.id} app={app} /> : (
        <>
          <Head title="Your apps" />
          <GreenBox wave><Box gap={16} style={{ alignItems: 'flex-start' }}>
            <H2>List your first app</H2>
            <T>Set a commission and a budget. Creators apply, and you approve who gets a link.</T>
            {view && <Cta tone="black" onPress={list}>List an app</Cta>}
          </Box></GreenBox>
        </>
      )}
    </Desk>
  );
}
function decline(app: LiveApp, creator: string, handle: string) {
  openP('Decline application', `Give @${handle} feedback before they reapply.`, (p) => {
    const reason = p.input('Feedback', 'Please include a specific example for this audience.', 'area');
    p.btn('Confirm decline', () => act('decide', { app: app.id, creator, yes: false, reason: reason.value }, 'Creator notified'), 'black');
  });
}
function testSale(app: LiveApp) {
  if (!app.links.length) return notify('An approved creator needs to make a link first');
  const run = (l: LiveApp['links'][number]) => {
    const txn = attempt();
    const invited = app.invites.includes(l.handle);
    const fee = Math.round(app.reward * (invited ? 0.05 : 0.2));
    openP('Record a test sale', `@${l.handle} · ${l.label}`, (p) => {
      p.row('Creator earns', cash(app.reward));
      p.row(`AfiliGo fee · ${invited ? 'Direct 5%' : 'Marketplace 20%'}`, cash(fee));
      p.row('From your test budget', cash(app.reward + fee));
      p.btn('Confirm test sale', () => act('test_sale', { link: l.id, txn }, 'Test sale recorded'), 'lime');
    });
  };
  if (app.links.length === 1) return run(app.links[0]);
  choose('Which link converted?', app.links.map((l) => `@${l.handle} · ${l.label}`), (_, i) => run(app.links[i]));
}
function review(sale: LiveApp['sales'][number]) {
  const move = (label: string, next: SaleStatus, done: string) => [label, () => act('sale', { id: sale.id, to: next }, done)] as const;
  const options = sale.status === 'pending' ? [move('Refund · Reverse commission', 'reversed', 'Commission reversed'), move('Hold for review', 'disputed', 'Commission on hold')]
    : sale.status === 'disputed' ? [move('Uphold creator claim', 'pending', 'Commission confirmed'), move('Refund · Reverse commission', 'reversed', 'Commission reversed')] : [];
  openP(`${cash(sale.reward)} to @${sale.handle}`, options.length ? 'The hold is still open, so you can change this.' : 'This commission is final.', (p) => {
    p.row('AfiliGo fee', cash(sale.fee));
    p.row('Source', sale.source);
    options.forEach(([label, run]) => p.btn(label, run));
  });
}
function Workspace({ app }: { app: LiveApp }) {
  const waiting = app.applications.filter((a) => a.status === 'pending');
  const decided = app.applications.filter((a) => a.status !== 'pending');
  const kept = app.sales.filter((x) => x.status !== 'reversed');
  const invite = () => openP('Invite a creator', 'Sales from people you invite cost 5% instead of 20%. They still apply for your approval.', (p) => {
    const handle = p.input('AfiliGo handle', '');
    p.btn('Send invitation', () => act('invite', { app: app.id, handle: handle.value }, 'Invitation sent'), 'lime');
  });
  return (
    <>
      <Head title={app.name}>
        <Badge kind={app.live ? '' : 'pending'}>{app.live ? (app.invite_only ? 'Invite only' : 'Live') : 'Paused'}</Badge>
        <Mini onPress={() => appForm(app)}>Edit</Mini>
        <Mini onPress={() => act('live', { app: app.id, live: !app.live }, app.live ? 'New activity paused' : 'Campaign resumed')}>{app.live ? 'Pause' : 'Resume'}</Mini>
      </Head>
      <Kpis items={[['Sales', kept.length], ['Clicks', app.links.reduce((n, l) => n + l.clicks, 0)], ['Spent', money(app.spent)], ['Budget left', money(app.cap - app.spent)]]} />
      <Progress value={app.cap ? (100 * app.spent) / app.cap : 0} />
      <TwoCol grow={false} a={
        <>
          <H2>Applications</H2>
          {!waiting.length && <Sub>No one is waiting for review.</Sub>}
          {waiting.map((a) => (
            <Edge key={a.creator}>
              <Between><Line title={'@' + a.handle} sub={a.channel + ' · Not verified'} />{app.invites.includes(a.handle) && <Badge>Invited</Badge>}</Between>
              {!!a.bio && <Sub>{a.bio}</Sub>}
              <T>{a.pitch}</T>
              <Row>
                <Mini on label={'Approve @' + a.handle} onPress={() => act('decide', { app: app.id, creator: a.creator, yes: true }, 'Creator notified')}>Approve</Mini>
                <Mini label={'Decline @' + a.handle} onPress={() => decline(app, a.creator, a.handle)}>Decline</Mini>
              </Row>
            </Edge>
          ))}
          {decided.map((a) => <Pair key={a.creator} t={'@' + a.handle}><Status v={a.status} /></Pair>)}
        </>
      } b={
        <>
          <H2>Terms</H2>
          <Edge>
            <Pair t="Commission">{money(app.reward)}</Pair>
            <Pair t="Attribution">{app.window_days + ' days'}</Pair>
            <Pair t="Hold">{app.hold_days + ' days'}</Pair>
            <Sub>AfiliGo adds 20%, or 5% for creators you invite.</Sub>
          </Edge>
          <Row style={kit.wrap}><Chip on onPress={() => testSale(app)}>Record a test sale</Chip><Chip onPress={invite}>Invite a creator</Chip></Row>
        </>
      } />
      <H2>Ledger</H2>
      {app.sales.length ? (
        <Table cols={['Creator', 'Commission', 'Fee', 'Source', 'Status']} widths={[260, 190, 150, 210, 200]} onRow={(i) => review(app.sales[i])}
          rowLabel={(i) => `Sale by @${app.sales[i].handle}, ${app.sales[i].status}`}
          rows={app.sales.map((x) => ['@' + x.handle, cash(x.reward), cash(x.fee), x.source, <Status key="s" v={x.status} />])} />
      ) : <Sub>Sales will appear here.</Sub>}
      <Sub size={18}>{TEST}</Sub>
    </>
  );
}

/* ---------- tracked link ---------- */
export function OpenLink() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const [off, setOff] = useState(false);
  const counted = useRef(false);
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    follow(code).then((url) => {
      if (!url) return setOff(true);
      if (Platform.OS === 'web') window.location.replace(url);
      else Linking.openURL(url);
    }, () => setOff(true));
  }, [code]);
  return (
    <Sheet>
      <View style={{ flex: 1 }} />
      <H2 center>{off ? 'This link isn’t active' : 'Opening the app’s website…'}</H2>
      <Sub center>{off ? 'The campaign may be paused, or the address may be mistyped.' : 'The person who shared this may earn a commission if you subscribe.'}</Sub>
      <View style={{ flex: 1 }} />
    </Sheet>
  );
}
