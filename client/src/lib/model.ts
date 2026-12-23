/**
 * Pure AfiliGo domain rules. No React, storage or navigation in here.
 * Every amount is an integer number of US cents. Balances and spend are never stored: book() derives them from events.
 */

export const APPS = ['Rocco', 'Form', 'Rescued', 'Recall'] as const;
export const NAMES = ['Maya Chen', 'Jordan Lee', 'Sam Rivera', 'Ava Parker'];
export const CHANNELS = ['Instagram', 'TikTok', 'YouTube', 'Newsletter'];
export const RATES = [1500, 2000, 1200, 1800];
export const PLAN_PRICE = 5999;
/** Raise when the saved shape changes; older saves are then discarded. */
export const VERSION = 2;
export const DESC = ['Try a money lesson', 'Try a workout plan', 'Try a focus session', 'Try a study session'];
export const INTERESTS = ['Education', 'Fitness', 'Finance', 'Productivity', 'Wellness', 'Travel'];
export const DISCLOSURE = 'Ad · I earn a commission if you subscribe through my link.';
export const LEDGER_FILTERS = ['All', 'Pending', 'Cleared', 'Reversed', 'Disputed'] as const;

export type AppStatus = 'Pending' | 'Approved' | 'Declined';
export type EventStatus = 'Pending' | 'Cleared' | 'Reversed' | 'Disputed';
export type Source = 'Marketplace' | 'Direct';

export interface AffiliateLink {
  /** Stable route key. Never reused, even when links are archived. */
  id: string;
  name: string;
  path: string;
  label: string;
  channel: string;
  dest?: string;
  source?: Source;
  clicks: number;
  sales: number;
  earned: number;
  archived?: boolean;
}
export interface Campaign {
  fee: number;
  cap: number;
  days: number;
  window: number;
  access: string;
  source: Source;
  audience: string;
  brief: string;
  price?: number;
}
export interface LedgerEvent {
  id: number;
  /** Store transaction this credits. One transaction can only ever be credited once. */
  txn: string;
  type: string;
  name?: string;
  pay: number;
  cost: number;
  source: Source;
  cycle: number;
  status: EventStatus;
  /** Terms in force when the sale happened, so later campaign edits never change it. */
  terms: { rate: number; window: number; hold: number };
  due: number;
  path?: string;
  conversion?: boolean;
}
export interface Application {
  status: AppStatus;
  pitch?: string;
  channel?: string;
  reason?: string;
}
export interface Notice {
  title: string;
  body: string;
  i: number;
  id?: number;
}

export interface Transfer { id: string; amount: number; method: string; day: number }
/** Sample history that predates anything the person does. Null after a fresh start. */
export interface Opening { cleared: number; pending: number; released: boolean; spent: number; comm: number; sales: number }

export interface State {
  version: number;
  role: '' | 'creator' | 'developer';
  opening: Opening | null;
  interests: number[];
  social: string;
  connected: boolean;
  method: string;
  cap: number;
  live: boolean;
  launched: boolean;
  links: AffiliateLink[];
  saved: number[];
  savedAssets: boolean;
  channel: string;
  label: string;
  dest: string;
  caption: string;
  format: string;
  angle: string;
  provider: string;
  bundle: string;
  test: boolean;
  verified: boolean;
  alert: number;
  auto: boolean;
  access: string;
  window: number;
  days: number;
  ai: string;
  read: boolean;
  write: boolean;
  crm: string[];
  muted: Record<number, string>;
  card: string;
  draft: Campaign | null;
  assistant: boolean;
  joined: number[];
  applications: Record<number, Application>;
  inbox: Notice[];
  sound: boolean;
  unread: number;
  handle: string;
  bio: string;
  store: number[];
  storeHits: number;
  config: Campaign;
  plan: 'Free' | 'Pro';
  proUsed?: boolean; proBrief?: string; proChannel?: string; proInvited?: number[];
  invites: { id: number; name: string; accepted?: boolean }[];
  direct: boolean;
  events: LedgerEvent[];
  transfers: Transfer[];
  cycle: number;
  day: number;
  setup: { price: string; cac: string; budget: string; target: string; source: Source };
  agent: number;
  logs: string[];
  blocked: number;
  newClicks: number;
}

export const defaults = (): Campaign => ({
  cap: 450000,
  fee: 1500,
  days: 30,
  window: 30,
  access: 'Open to all',
  source: 'Marketplace',
  audience: 'US parents of children 6–12',
  brief: 'Share an honest recommendation and disclose your affiliate link.',
});

export const initialState = (): State => ({
  version: VERSION,
  role: '',
  opening: { cleared: 52500, pending: 31500, released: false, spent: 100800, comm: 84000, sales: 56 },
  interests: [0, 4],
  social: 'Instagram',
  connected: false,
  method: 'Checking •• 4821',
  cap: 450000,
  live: true,
  launched: false,
  links: [1, 2].map((i) => ({
    id: APPS[i].toLowerCase(),
    name: APPS[i],
    path: 'afiligo.to/maya/' + APPS[i].toLowerCase(),
    label: ['', 'Workout', 'Sleep'][i],
    channel: CHANNELS[0],
    clicks: [0, 420, 310][i],
    sales: [0, 10, 8][i],
    earned: [0, 20000, 9600][i],
  })),
  saved: [],
  savedAssets: false,
  channel: 'Instagram',
  label: 'Money lesson reel',
  dest: 'App Store',
  caption: 'What would your kid do with $5? Try this money lesson together in Rocco.',
  format: 'Instagram Reel',
  angle: 'Family money habits',
  provider: 'RevenueCat',
  bundle: 'com.rocco.app',
  test: false,
  verified: false,
  alert: 80,
  auto: true,
  access: 'Open to all',
  window: 30,
  days: 30,
  ai: 'Claude',
  read: true,
  write: true,
  crm: [],
  muted: {},
  card: '4821',
  draft: null,
  assistant: false,
  joined: [1, 2],
  applications: { 1: { status: 'Approved' }, 2: { status: 'Approved' } },
  inbox: [],
  sound: true,
  unread: 0,
  handle: 'maya',
  bio: 'Money, wellness and tools for busy families.',
  store: [2, 1],
  storeHits: 86,
  config: defaults(),
  plan: 'Free',
  invites: [],
  direct: false,
  events: [],
  transfers: [],
  cycle: 1,
  day: 0,
  setup: {
    price: '59.99',
    cac: '20',
    budget: '2000',
    target: 'US parents of children 6–12',
    source: 'Marketplace',
  },
  agent: 0,
  logs: [],
  blocked: 0,
  newClicks: 0,
});

/** An empty workspace for the first-sale walkthrough: $500 budget, nothing earned, no approvals or links. */
export const freshState = (): State => ({
  ...initialState(), opening: null, live: false, links: [], joined: [], applications: {}, store: [], storeHits: 0,
  cap: 50000, config: { ...defaults(), cap: 50000 },
});
/** A saved state, or null when it is unreadable or from another version. */
export const revive = (raw: unknown): State | null => {
  const s = raw as Partial<State> | null;
  return s && typeof s === 'object' && s.version === VERSION ? { ...initialState(), ...s } : null;
};

/* ---------- money ---------- */
/** Dollars typed by a person, as cents. */
export const cents = (dollars: number | string) => Math.round((Number(dollars) || 0) * 100);
const group = (n: string) => n.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** 100800 is $1,008 and 335944 is $3,359.44. Formatted by hand so Hermes and browsers agree. */
export const money = (n: number) => {
  const [whole, part] = (Math.abs(n) / 100).toFixed(2).split('.');
  return (n < 0 ? '$-' : '$') + group(whole) + (part === '00' ? '' : '.' + part);
};
export const cash = (n: number) => '$' + (n / 100).toFixed(2);
export const feeRate = (source: Source) => (source === 'Direct' ? 0.05 : 0.2);
export const unit = (v: number, rate: number) => v + Math.round(v * rate);
export const plusRate = (s: State) => (s.direct ? 0.05 : 0.2);

/** Every balance and total, derived from the opening history, ledger events and transfers. */
export function book(s: State) {
  const o = s.opening;
  const sum = (list: LedgerEvent[], key: 'pay' | 'cost') => list.reduce((n, e) => n + e[key], 0);
  const current = s.events.filter((e) => e.cycle === s.cycle && e.status !== 'Reversed');
  const base = isSample(s) ? o! : { spent: 0, comm: 0, sales: 0 };
  const sent = s.transfers.reduce((n, t) => n + t.amount, 0);
  return {
    pending: sum(s.events.filter((e) => e.status === 'Pending' || e.status === 'Disputed'), 'pay') + (o && !o.released ? o.pending : 0),
    bal: sum(s.events.filter((e) => e.status === 'Cleared'), 'pay') + (o ? o.cleared + (o.released ? o.pending : 0) : 0) - sent,
    paid: s.transfers.at(-1)?.amount ?? 0,
    spent: base.spent + sum(current, 'cost'),
    comm: base.comm + sum(current, 'pay'),
    sales: base.sales + current.filter((e) => e.conversion).length,
  };
}
/** The populated demo, until the developer launches a campaign of their own. */
export const isSample = (s: State) => !!s.opening && !s.launched;
/** A link's sales and earnings, including credited events. */
export function linkTotals(s: State, l: AffiliateLink) {
  const own = s.events.filter((e) => e.path === l.path && e.status !== 'Reversed');
  return { sales: l.sales + own.length, earned: l.earned + own.reduce((n, e) => n + e.pay, 0) };
}
export const free = (s: State) => s.cap - book(s).spent;

/* ---------- campaign lookups ---------- */
export const slug = (i: number) => APPS[i].toLowerCase();
export const appFromSlug = (v?: string) => Math.max(0, APPS.findIndex((a) => a.toLowerCase() === v));
export const reward = (c: Campaign) => money(c.fee) + ' per subscriber';
export const offer = (s: State, i: number) => (i ? money(RATES[i]) + ' per subscriber' : reward(s.config));
export const approved = (s: State, i: number) => s.applications[i]?.status === 'Approved';
export const activeLink = (s: State, i: number) =>
  approved(s, i) ? s.links.find((l) => l.name === APPS[i] && !l.archived) : undefined;
export const pendingApps = (s: State) =>
  Object.keys(s.applications).map(Number).filter((i) => s.applications[i].status === 'Pending');
export const nextLinkId = (s: State, i: number) =>
  slug(i) + '-' + (1 + s.links.filter((l) => l.name === APPS[i]).length);
export const linkPath = (s: State, i: number) => `afiligo.to/${s.handle}/${nextLinkId(s, i)}`;

/** Why Rocco cannot take new activity right now, or null when it can. */
export function unavailable(s: State): string | null {
  return !s.live || s.muted[0] === 'Restricted' || (s.access === 'Invite only' && !s.direct)
    ? 'This campaign is unavailable'
    : null;
}

const SEED = [
  [2400, 56, 4500, 58, 3, 2, 380],
  [1750, 35, 3200, 37, 6, 4, 220],
  [3400, 136, 5900, 68, 2, 1, 510],
  [1100, 19, 1800, 29, 4, 3, 160],
];
export interface Rating {
  click: number; sold: number; med: number; win: number; refund: number; speed: number; sample: number; epc: number; fresh: boolean;
}
export function rating(s: State, i: number): Rating {
  if (!i && !isSample(s))
    return { click: clicks(s)[0], sold: book(s).sales, med: 0, win: 0, refund: 0, speed: 0, sample: 1, epc: 0, fresh: true };
  const [click, sold, med, win, refund, speed, sample] = SEED[i];
  return { click, sold, med, win, refund, speed, sample, epc: (RATES[i] * sold) / click, fresh: false };
}

/** Discover ordering: 0 For you, 1 Beginners, 2 Top EPC, 3 Fast pay, 4 Top pay. */
export function rankCampaigns(s: State, rank: number, filter: number): number[] {
  const ids = [0, 1, 2, 3].filter(
    (i) => !filter || (filter === 1 && i === 0) || (filter === 2 && i === 1) || (filter === 3 && approved(s, i)),
  );
  const score = (i: number) => {
    const r = rating(s, i);
    if (rank === 0) return (i === 0 ? 10 : s.interests.includes([0, 1, 4, 3][i]) ? 2 : 1) + r.epc / 100;
    if (!i && !isSample(s)) return -1e5;
    return rank === 1 ? r.win : rank === 2 ? r.epc : rank === 3 ? -r.speed : RATES[i];
  };
  return ids.sort((a, b) => score(b) - score(a));
}

/* ---------- developer reporting ---------- */
export const stats = (s: State) => (isSample(s) ? [book(s).sales - 36, 16, 12, 8] : [book(s).sales, 0, 0, 0]);
export const clicks = (s: State) =>
  isSample(s) ? [book(s).sales + 744 + s.newClicks, 650, 520, 430] : [book(s).sales + s.newClicks, 0, 0, 0];
export const commissions = (s: State) => (isSample(s) ? [book(s).comm - 54000, 24000, 18000, 12000] : [book(s).comm, 0, 0, 0]);

/** Overview figures for a period: 0 = 30 days, 1 = 7 days, 2 = today. */
export function overview(s: State, period: number) {
  const b = book(s);
  const count = period ? Math.min(b.sales, period === 1 ? 12 : 2) : b.sales;
  const st = stats(s);
  const k = Math.max(1, b.sales);
  const creators = NAMES.map((name, i) => {
    if (!period) return { name, clicks: clicks(s)[i], sales: st[i], commission: commissions(s)[i] };
    const upTo = st.slice(0, i + 1).reduce((a, v) => a + v, 0);
    const sales = Math.round((count * upTo) / k) - Math.round((count * (upTo - st[i])) / k);
    return { name, clicks: Math.round((clicks(s)[i] * count) / k), sales, commission: sales * s.config.fee };
  });
  return {
    count,
    gross: count * (s.config.price || PLAN_PRICE),
    spend: period && b.sales ? Math.round((count * b.spent) / b.sales) : b.spent,
    creators,
  };
}

export type LedgerRow = Pick<LedgerEvent, 'type' | 'name' | 'pay' | 'cost' | 'status' | 'source'> & { event?: LedgerEvent };
export function ledgerRows(s: State, filter: number): LedgerRow[] {
  let rows: LedgerRow[] = s.events
    .filter((e) => e.cycle === s.cycle)
    .map((e) => ({ type: e.type, name: e.name, pay: e.pay, cost: e.cost, status: e.status, source: e.source, event: e }));
  if (isSample(s))
    rows = rows.concat(
      NAMES.map((name, i) => ({
        type: 'Annual subscriber', name, pay: 1500, cost: 1800, source: 'Marketplace' as const,
        status: (['Pending', 'Cleared', 'Reversed', 'Cleared'] as const)[i],
      })),
    );
  return filter ? rows.filter((e) => e.status === LEDGER_FILTERS[filter]) : rows;
}

export function csvReport(s: State) {
  return 'Event,Source,Reward,Total,Status\n' +
    s.events.map((e) => [e.type, e.source, (e.pay / 100).toFixed(2), (e.cost / 100).toFixed(2), e.status].join(',')).join('\n');
}

/** Smart setup: turns a maximum acquisition cost into a creator reward. */
export function recommend(setup: State['setup']) {
  const [price, cac, budget] = [cents(setup.price), cents(setup.cac), cents(setup.budget)];
  const fee = Math.round(cac / (1 + feeRate(setup.source)));
  const sales = Math.floor(budget / (cac || 1));
  return { fee, sales, platform: cac - fee, margin: price - cac, budget, price, valid: cac > 0 && price > cac && sales >= 1 && fee > 0 };
}

export const validCampaign = (c: Campaign) =>
  c.fee > 0 && Number.isFinite(+c.cap) && c.cap >= unit(c.fee, feeRate(c.source));

/* ---------- mutations: each edits the draft state it is given ---------- */
export function notice(s: State, title: string, body: string, i: number, id?: number) {
  s.inbox.unshift({ title, body, i, id });
  s.unread++;
}

export function submitApplication(s: State, i: number, pitch: string) {
  if (approved(s, i) || s.applications[i]?.status === 'Pending') return false;
  s.applications[i] = { status: 'Pending', pitch: pitch.trim().slice(0, 500), channel: s.social };
  return true;
}

export function decide(s: State, i: number, yes: boolean, reason: string) {
  const a = s.applications[i];
  if (a?.status !== 'Pending') return false;
  a.status = yes ? 'Approved' : 'Declined';
  a.reason = reason;
  if (yes && !s.joined.includes(i)) s.joined.push(i);
  notice(s, APPS[i] + (yes ? ' approved you' : ' application declined'), reason, i);
  return true;
}

export function createLink(s: State, i: number): AffiliateLink | string {
  if (!approved(s, i) || !s.connected) return 'Approval required';
  if (!i && s.access === 'Invite only' && !s.direct) return 'Invitation required';
  if (!s.label.trim()) return 'Name your link';
  if (!i && s.muted[0] === 'Restricted') return 'Access restricted';
  if (!i && !s.live) return 'Campaign paused';
  const link: AffiliateLink = {
    id: nextLinkId(s, i), path: linkPath(s, i), name: APPS[i], source: s.direct ? 'Direct' : 'Marketplace',
    channel: s.channel, label: s.label, dest: s.dest, clicks: 0, sales: 0, earned: 0,
  };
  s.links.unshift(link);
  return link;
}

export function saleQuote(s: State) {
  const pay = s.config.fee;
  const cost = unit(pay, plusRate(s));
  return { pay, cost, fee: cost - pay };
}

/** A purchase reported by the subscription tracker. */
export interface SaleInput { txn: string; linkId?: string; clickedDaysAgo?: number; buyerIsCreator?: boolean }
/** Transactions behind the sample history, already credited. */
export const SEEN_TXN = 'demo-txn-seed';

function attributedLink(s: State, sale: SaleInput) {
  const links = s.links.filter(l => l.name === APPS[0] && !l.archived);
  if (!approved(s, 0)) return undefined;
  return sale.linkId === undefined ? (links.length === 1 ? links[0] : undefined) : links.find(l => l.id === sale.linkId);
}

/** Why a sale earns nothing, or null when it is eligible. */
export function rejectSale(s: State, sale: SaleInput): string | null {
  if (sale.txn === SEEN_TXN || s.events.some((e) => e.txn === sale.txn)) return 'Repeat transaction ID';
  if (sale.buyerIsCreator) return 'Self-referral';
  if ((sale.clickedDaysAgo ?? 0) > s.window) return `Outside ${s.window} day window`;
  if (!attributedLink(s, sale) || !s.connected) return 'Approved link required';
  return unavailable(s) ?? (saleQuote(s).cost > free(s) ? 'Funding required' : null);
}

/** Credits one Rocco subscriber to the creator and commits the developer's spend. */
export function creditSale(s: State, sale: SaleInput): LedgerEvent | null {
  if (rejectSale(s, sale)) return null;
  const link = attributedLink(s, sale)!;
  const { pay, cost } = saleQuote(s);
  const e: LedgerEvent = {
    id: s.events.length + 1, txn: sale.txn, type: 'Annual subscriber', pay, cost, source: s.direct ? 'Direct' : 'Marketplace',
    cycle: s.cycle, status: 'Pending', due: s.day + s.days, terms: { rate: plusRate(s), window: s.window, hold: s.days },
    path: link.path, conversion: true,
  };
  s.events.unshift(e);
  link.clicks++;
  if (free(s) <= 0 && s.auto) s.live = false;
  notice(s, 'Ch-ching! +' + cash(pay), 'Rocco · Commission pending', 0, e.id);
  return e;
}

/** Reverses a commission that has not cleared. Repeats change nothing. */
export function refundEvent(s: State, id: number) {
  const e = s.events.find((x) => x.id === id);
  if (!e || !['Pending', 'Disputed'].includes(e.status)) return false;
  e.status = 'Reversed';
  return true;
}

/** Advances 30 days and clears every matured commission. Returns the amount released. Disputed funds stay held. */
export function settleMonth(s: State) {
  const before = book(s).bal;
  s.day += 30;
  for (const e of s.events) if (e.status === 'Pending' && e.due <= s.day) e.status = 'Cleared';
  if (s.opening) s.opening.released = true;
  return book(s).bal - before;
}

/** Records one transfer of the whole cleared balance. Replaying the same id, or an empty balance, does nothing. */
export function cashOut(s: State, id: string) {
  const amount = book(s).bal;
  if (amount <= 0 || s.transfers.some((t) => t.id === id)) return false;
  s.transfers.push({ id, amount, method: s.method, day: s.day });
  return true;
}

export function launchCampaign(s: State, a: Campaign) {
  if (!validCampaign(a)) return false;
  Object.assign(s, {
    config: { ...a }, live: true, launched: true, cycle: s.cycle + 1, cap: a.cap,
    days: a.days, window: a.window, access: a.access, direct: a.source === 'Direct', draft: null, newClicks: 0,
  } satisfies Partial<State>);
  return true;
}

export function setCap(s: State, v: number) {
  if (!Number.isFinite(v) || v < book(s).spent || v <= 0) return false;
  s.cap = Math.round(v);
  return true;
}

export function visitStore(s: State, i: number): AffiliateLink | null {
  const l = activeLink(s, i);
  if (!l || (i === 0 && !s.live)) return null;
  l.clicks++;
  s.storeHits++;
  if (!i) s.newClicks++;
  return l;
}

/** Pulls "$500 cap, $15 reward" style amounts out of an assistant prompt. */
export function draftFromPrompt(q: string): Campaign {
  const nums = [...q.matchAll(/\$([\d,.]+)/g)].map((x) => cents(x[1].replace(/,/g, ''))).filter(Boolean);
  return { ...defaults(), fee: nums[1] || 1500, cap: nums[0] || 50000 };
}
