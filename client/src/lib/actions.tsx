/** User-facing flows shared by both roles. Dialog wording and order follow the prototype. */
import * as Clipboard from 'expo-clipboard';

import { ChaCard, MediaPreview, Storyboard } from '@/ui/dialog-content';
import { samples } from '@/ui/images';
import { saveAsset, saveText } from './files';
import * as m from './model';
import { appHref, creatorEntry, developerEntry, to } from './nav';
import { burst, notify, openP } from './overlay';
import { chime } from './sound';
import { patch, reset, setUI, st, update, type MediaItem, useUI } from './store';

const { cash, money, APPS, NAMES } = m;

/* ---------- basics ---------- */
export function copy(text: string) {
  Clipboard.setStringAsync(text).then((ok) => (ok === false ? manual(text) : notify('Copied')), () => manual(text));
}
function manual(text: string) {
  openP('Copy manually', '', (p) => p.input('Select and copy', text, 'area'));
}
export function choose(title: string, list: readonly string[], fn: (v: string, i: number) => void) {
  openP(title, '', (p) => list.forEach((v, i) => p.btn(v, () => fn(v, i))));
}
export function edit(title: string, value: string, fn: (v: string) => void) {
  openP(title, '', (p) => {
    const a = p.input('Edit', value, 'area');
    p.btn('Save', () => fn(a.value.trim() || value), 'lime');
  });
}
export function confirmP(title: string, sub: string, cta: string, fn: () => void) {
  openP(title, sub, (p) => {
    p.btn(cta, fn, 'lime');
    p.btn('Cancel');
  });
}
export function info(title: string, sub: string) {
  openP(title, sub, (p) => p.btn('Done', undefined, 'lime'));
}

export function resetDemo() {
  confirmP('Reset demo?', 'Clear local changes, including test sales and links.', 'Start again', () => {
    reset();
    to('/demo');
  });
}

/* ---------- creator ---------- */
export function profileCheck() {
  if (st().connected) return true;
  confirmP('Connect a profile', 'Verify a social channel before creating your first link.', 'Connect profile', () => to('/creator/connect'));
  return false;
}
function eligible() {
  const why = m.unavailable(st());
  if (why) notify(why);
  return !why;
}
export const openApp = (i: number) => to(appHref(i));

export function applyNow(i: number) {
  if (!profileCheck() || (!i && !eligible())) return;
  const s = st();
  if (s.applications[i]?.status === 'Pending' || m.approved(s, i)) return;
  openP('Apply to ' + APPS[i], 'The app owner will see your public profile, channel and performance.', (p) => {
    p.row('Channel', s.social + ' · @' + s.handle);
    const pitch = p.input('How will you share this app?', `I’ll share a short demo with my audience on ${s.social}.`, 'area');
    p.btn('Submit application', () => {
      if (!pitch.value.trim()) return notify('Add a short introduction');
      update((d) => m.submitApplication(d, i, pitch.value));
      to('/creator/campaigns');
      notify('Application sent to ' + APPS[i]);
    }, 'lime');
  });
}
export function enroll(i: number) {
  const s = st();
  if (!m.approved(s, i)) return applyNow(i);
  if (!profileCheck()) return;
  if (!i && m.unavailable(s)) return notify('Unavailable. Check invitations in Campaigns.');
  update((d) => {
    if (!d.joined.includes(i)) d.joined.push(i);
    d.label = i ? APPS[i] + ' demo' : 'Money lesson reel';
  });
  to(appHref(i, 'link'));
}
export function acceptInvite() {
  update((d) => {
    d.direct = true;
    d.invites.filter((x) => x.id === 0).forEach((x) => (x.accepted = true));
  });
  notify('Invitation accepted · Apply for approval');
}
export function makeLink(i: number) {
  if (!profileCheck()) return;
  const link = update((d) => m.createLink(d, i));
  if (typeof link === 'string') return notify(link);
  setUI({ arch: 0 });
  to(`/creator/links/${link.id}/ready`);
}
export function linkMenu(l: m.AffiliateLink) {
  openP(l.label, l.path, (p) => {
    p.row('Channel', l.channel);
    p.row('Earnings', cash(l.earned));
    p.btn('Copy link', () => copy(l.path));
    p.btn('View insights', () => to(`/creator/links/${l.id}`));
    p.btn(l.archived ? 'Restore' : 'Archive', () => {
      update((d) => {
        const x = d.links.find((y) => y.id === l.id);
        if (x) x.archived = !x.archived;
      });
      to('/creator/links');
    });
  });
}
export function shareLink(url: string, channel?: string) {
  const text = m.DISCLOSURE + ' ' + url;
  openP('Share via ' + (channel || 'link'), 'Copy the link and disclosure for your post.', (p) => {
    p.input('Post', text, 'area');
    p.btn('Copy post', () => copy(text), 'lime');
  });
}
export function bank() {
  choose('Demo payout method', ['Checking •• 4821', 'Savings •• 3145'], (method) => patch({ method }));
}
export function savedApps() {
  const s = st();
  openP('Saved campaigns', '', (p) => {
    s.saved.forEach((i) => p.btn(`${APPS[i]} · ${!i && !s.live ? 'Paused' : money(i ? m.RATES[i] : s.fee) + ' per sale'}`, () => openApp(i)));
    if (!s.saved.length) p.note('Bookmark any campaign to find it here.');
  });
}
export function storeEdit() {
  openP('Edit storefront', '', (p) => {
    const handle = p.input('Handle', st().handle);
    const bio = p.input('Bio', st().bio);
    p.btn('Save', () => {
      if (!/^[a-z0-9_-]{2,22}$/i.test(handle.value)) return notify('Use 2–22 letters, digits, underscores or dashes');
      patch({ handle: handle.value, bio: bio.value.slice(0, 120) });
    }, 'lime');
  });
}
export function addStore() {
  const s = st();
  const ids = APPS.map((_, i) => i).filter((i) => m.activeLink(s, i) && !s.store.includes(i));
  if (!ids.length) return info('No new links', 'Create a link for an approved campaign to add it here.');
  choose('Add a recommendation', ids.map((i) => APPS[i]), (_, j) => update((d) => d.store.push(ids[j])));
}
export function storeItem(i: number) {
  openP(APPS[i], '', (p) => {
    p.btn('Move to top', () => update((d) => (d.store = [i, ...d.store.filter((x) => x !== i)])));
    p.btn('View campaign', () => openApp(i));
    p.btn('Remove', () => update((d) => (d.store = d.store.filter((x) => x !== i))));
  });
}
export function visit(i: number) {
  const l = update((d) => m.visitStore(d, i));
  if (!l) return notify('Link unavailable');
  info('Referral recorded', l.path + ' · Demo destination. This click is credited to Maya.');
}
export function transfer() {
  if (!update((d) => m.cashOut(d))) return notify('Already transferred');
  to('/creator/receipt');
}
export function historyList() {
  const s = st();
  openP('Earnings history', '', (p) => {
    s.events.forEach((e) => p.btn(`${e.type} · ${cash(e.pay)} · ${e.status}`, () => receipt(e)));
    s.transfers.forEach((v) => p.row('Transfer', cash(v)));
    p.row('Previous cleared earnings', '$525.00');
    p.row(s.basePaid ? 'Previous released earnings' : 'Previous pending earnings', '$315.00');
  });
}
export function preview(item: MediaItem) {
  openP(item.name, '', (p) => {
    p.node(<MediaPreview item={item} />);
    p.btn('Download', () => saveAsset(item.name, item.uri, item.type));
  });
}
export function playDemo(asset: number) {
  openP('Campaign sample', 'Animated storyboard · Demo media', (p) => {
    p.node(<Storyboard photo={asset % 5} />);
    p.btn('Caption studio', () => to(appHref(0, 'caption')));
  });
}
export function downloadSample(asset: number) {
  saveAsset('AfiliGo-sample.mp4', samples[asset % 5], 'video/mp4');
  playDemo(asset);
}

/* ---------- notifications ---------- */
export function showCha() {
  openP('Ch-ching!', 'Sample notification · Your balance stays the same.', (p) => {
    p.node(<ChaCard pay={st().fee} />);
    p.btn('View notifications', () => to('/creator/alerts'), 'lime');
    p.btn('Replay', showCha);
  });
  if (st().sound) chime();
  burst(26);
}

/* ---------- ledger ---------- */
export function sale() {
  const s = st();
  if (!m.approved(s, 0) || !m.activeLink(s, 0) || !s.connected) {
    return openP('Rocco link required', 'Apply to Rocco, get approved and create your affiliate link to simulate a sale.', (p) =>
      p.btn('View Rocco', () => openApp(0), 'lime'));
  }
  if (!eligible()) return;
  const { pay, cost, fee } = m.saleQuote(s);
  if (cost > m.free(s)) return info('Funding required', 'Top up the campaign before accepting this event.');
  const link = m.activeLink(s, 0)!;
  openP('Simulate subscriber', `${link.path} · ${s.direct ? 'Direct' : 'Marketplace'} · Demo only`, (p) => {
    p.row('Creator earns', cash(pay));
    p.row('AfiliGo fee', cash(fee));
    p.row('Developer spends', cash(cost));
    p.btn('Confirm test sale', () => {
      if (!update((d) => m.creditSale(d))) return notify('This campaign is unavailable');
      openP('Ch-ching! +' + cash(pay), 'Rocco · Pending commission', (q) => {
        q.btn('Creator earnings', () => to('/creator/earnings'), 'lime');
        q.btn('Developer ledger', () => to('/developer/payouts'));
        q.btn('Link insights', () => to(`/creator/links/${link.id}`));
      });
      if (st().sound) chime();
      burst(33);
    }, 'lime');
  });
}
export function receipt(e?: m.LedgerEvent) {
  if (!e) return;
  openP(e.type, e.source + ' · ' + e.status, (p) => {
    p.row('Reward', cash(e.pay));
    p.row('Platform fee', cash(Math.max(0, e.cost - e.pay)));
    if (e.status === 'Pending') {
      p.row('Days until release', Math.max(0, e.due - st().day));
      p.btn('Simulate verified refund', () => refund(e));
      p.btn('Report attribution issue', () => {
        update((d) => {
          const x = d.events.find((y) => y.id === e.id);
          if (x) x.status = 'Disputed';
        });
        notify('Sent to Funding for review');
      });
    }
    p.btn('Download receipt', () => saveText('AfiliGo-event.txt', JSON.stringify(e, null, 2)));
  });
}
export function refund(e: m.LedgerEvent) {
  if (update((d) => m.refundEvent(d, e.id))) notify('Reward reversed');
}
export function resolveEvent(e: m.LedgerEvent) {
  openP('Review attribution', e.type + ' · ' + cash(e.pay), (p) => {
    p.btn('Uphold creator claim', () => update((d) => {
      const x = d.events.find((y) => y.id === e.id);
      if (x) x.status = 'Pending';
    }), 'lime');
    p.btn('Confirm refund', () => refund(e));
  });
}
export function settle() {
  const paid = update((d) => m.settleMonth(d));
  notify(cash(paid) + ' cleared');
  if (paid) burst();
}
export function fraudTest() {
  openP('Attribution checks', 'Choose a test case. These demo rules run locally before crediting an event.', (p) => {
    ['Repeat transaction ID', 'Self-referral', `Outside ${st().window} day window`].forEach((v) =>
      p.btn(v, () => {
        update((d) => {
          d.blocked++;
          d.logs.unshift('Blocked · ' + v);
        });
        info('Referral blocked', v + ' · No reward was credited. The campaign budget is unchanged.');
      }));
    p.btn('Valid referral', sale);
  });
}
export function eventsDemo() {
  const s = st();
  openP('Simulate activity', `Local demo · Day ${s.day} · ${cash(m.free(s))} available in Rocco`, (p) => {
    p.btn('Show notifications · Ch-ching!', showCha);
    p.btn('Simulate Rocco sale', sale);
    p.btn('Check suspicious referral', fraudTest);
    p.btn('Review applications', () => to('/developer/applications'));
    p.btn('Advance 30 days & clear eligible rewards', settle, 'lime');
    p.btn('View history', historyList);
  });
}

/* ---------- developer ---------- */
export function decision(i: number, yes: boolean) {
  if (st().applications[i]?.status !== 'Pending') return;
  const finish = (reason: string) => {
    update((d) => m.decide(d, i, yes, reason));
    if (yes) burst();
    notify('Creator notified');
  };
  if (yes) return finish('You can now create your affiliate link.');
  openP('Decline application', 'Give Maya feedback before she reapplies.', (p) => {
    const reason = p.input('Feedback', 'Please include a specific example for this audience.', 'area');
    p.btn('Confirm decline', () => finish(reason.value.trim() || 'You can apply again.'), 'black');
  });
}
export function launch(input: m.Campaign) {
  const a = { ...m.defaults(), ...input };
  if (!m.validCampaign(a)) return notify('Check commission and budget');
  confirmP('Launch Rocco Annual?',
    `${m.reward(a)}\n${money(a.cap)} cap · ${a.source} fee ${m.feeRate(a.source) * 100}%\nReplaces the current campaign. Existing pending payouts remain payable.`,
    'Launch demo campaign', () => {
      update((d) => m.launchCampaign(d, a));
      setUI({ segment: 0, txn: 0 });
      to('/developer/campaigns');
      burst();
      notify('Campaign launched');
    });
}
export function saveCap(v: number) {
  notify(update((d) => m.setCap(d, v)) ? 'Budget saved' : 'Cover existing commitments first');
}
export function topUp() {
  openP('Add demo funds', cash(m.free(st())) + ' available', (p) => {
    const a = p.input('Additional budget', '500', 'number');
    p.btn('Confirm top-up', () => {
      if (+a.value > 0) saveCap(+a.value + st().cap);
    }, 'lime');
  });
}
export function toggleLive() {
  const s = st();
  if (!s.live && !m.free(s)) return notify('Fund your campaign first');
  patch({ live: !s.live });
  notify(!s.live ? 'Campaign resumed' : 'New activity paused');
}
export function report() {
  saveText('AfiliGo-events.csv', m.csvReport(st()), 'text/csv');
}
export function invite(i: number) {
  openP('Invite a partner', 'Direct referrals cost 5% of the creator reward. No message leaves this demo.', (p) => {
    const a = p.input('Creator or email', NAMES[i] || '');
    p.btn('Create invitation', () => {
      const name = a.value.trim();
      if (!name) return;
      update((d) => d.invites.unshift({ id: NAMES.indexOf(name), name }));
      notify('Invite ready · check Creator → Campaigns');
    }, 'lime');
  });
}
export function logRequest(title: string, value: string, done: string) {
  edit(title, value, (v) => {
    update((d) => d.crm.push(v));
    notify(done);
  });
}
export function acceptRecommendation() {
  const { setup } = st();
  const r = m.recommend(setup);
  if (!r.valid) return notify('Check price, acquisition cost and budget');
  patch({ draft: { ...m.defaults(), fee: r.fee, cap: r.budget, price: r.price, source: setup.source, audience: setup.target } });
  to('/developer/campaigns/new');
}
/** Carries landing-page calculator numbers into a draft, asking before replacing a different one. */
export function applyCalculator(fee: number, source: m.Source) {
  const draft = st().draft;
  const apply = () => patch({ draft: { ...m.defaults(), ...st().draft, fee, source } });
  if (draft && (draft.fee !== fee || draft.source !== source))
    confirmP('Update your draft?', `Use ${money(fee)} per subscriber with ${source.toLowerCase()} fees. The live campaign stays unchanged.`, 'Update draft', apply);
  else apply();
}
export function publishAsset() {
  const { file, rights, assetTitle, media } = useUI.getState();
  if (!file || !rights || !assetTitle.trim() || !/^(image|video)\//.test(file.type)) return notify('Add a file, title and rights confirmation');
  setUI({ media: [{ ...file, name: assetTitle.trim() }, ...media], assetTitle: '', file: null, kindDev: 0 });
  notify('Published in this session');
}

/* ---------- assistant ---------- */
const STEP_RESULTS = ['Rocco Annual · $59.99 detected', 'Prepared demo SDK configuration', 'Sandbox purchase matched to Maya', 'Creative library indexed', 'Budget and audience prepared', 'Maya and Jordan shortlisted'];
const STEP_LINKS: [string, string][] = [
  ['Inspect products', '/developer/connect'], ['View configuration', '/developer/connect'], ['Review attribution', '/developer/connect'],
  ['Manage assets', '/developer/library'], ['Plan campaign', '/developer/campaigns/plan'], ['Find creators', '/developer/creators/find'],
];
export function agentStep(i: number) {
  const s = st();
  if (i > s.agent) return notify('Complete the previous step first');
  if (i === 6) {
    if (!s.write) return info('Read only', 'Enable campaign writing in assistant settings.');
    return to('/developer/campaigns/new');
  }
  update((d) => {
    d.logs.unshift(STEP_RESULTS[i]);
    d.agent = Math.max(i + 1, d.agent);
    if (i === 2) d.test = d.verified = true;
  });
  openP('Step ' + (i + 1), STEP_RESULTS[i] + ' · Simulated only', (p) => {
    p.btn(STEP_LINKS[i][0], () => to(STEP_LINKS[i][1]));
    p.btn('Continue', undefined, 'lime');
  });
}
export function chat(q = '') {
  const s = st();
  if (!q.trim()) {
    return openP('Ask AfiliGo', 'Local demo · Try sales, creators, budget or launch.', (p) => {
      const a = p.input('Prompt');
      p.btn('Ask', () => chat(a.value), 'lime');
    });
  }
  if (!s.read) return info('Access disabled', 'Enable campaign data in integrations.');
  if (/sdk|integrat|sandbox|setup|inspect/i.test(q)) return to('/developer/ai');
  if (/recruit|invite|find creator/i.test(q)) return to('/developer/creators/find');
  if (/optimi|recommend/i.test(q)) return to('/developer/insights');
  if (/launch|draft|create/i.test(q)) {
    if (!s.write) return info('Draft access disabled', 'Enable drafts in integrations');
    patch({ draft: m.draftFromPrompt(q) });
    return to('/developer/campaigns/new');
  }
  openP('AfiliGo · Demo', q, (p) => {
    if (/creator/i.test(q)) {
      p.row('Top creator', 'Maya Chen');
      p.btn('View creators', () => to('/developer/creators'), 'lime');
    } else {
      p.row('Sales', s.sales);
      p.row('Spent', cash(s.spent));
      p.row('Available', cash(m.free(s)));
      p.btn('Review budget', () => to('/developer/settings'), 'lime');
      p.btn(s.live ? 'Pause campaign' : 'Resume campaign', toggleLive);
    }
  });
}

export const goCreator = () => to(creatorEntry());
export const goDeveloper = () => to(developerEntry());
