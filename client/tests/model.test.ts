import * as m from '@/lib/model';

let n = 0;
const sell = (s: m.State, extra: Partial<m.SaleInput> = {}) => m.creditSale(s, { txn: 'test-' + ++n, ...extra });
const figures = (s: m.State) => { const b = m.book(s); return [b.pending, b.bal, b.spent, b.comm, b.sales]; };

const approvedState = () => {
  const s = m.initialState();
  s.connected = true;
  m.submitApplication(s, 0, 'A short demo');
  m.decide(s, 0, true, 'Welcome');
  m.createLink(s, 0);
  return s;
};

describe('money', () => {
  test('formats integer cents', () => {
    expect(m.money(100800)).toBe('$1,008');
    expect(m.money(335944)).toBe('$3,359.44');
    expect(m.cash(1500)).toBe('$15.00');
    expect(m.cents('59.99')).toBe(5999);
    expect(m.unit(1500, 0.2)).toBe(1800);
    expect(m.unit(1500, 0.05)).toBe(1575);
    expect(m.unit(1999, 0.05)).toBe(2099);
  });
  test('smart setup keeps the total under the acquisition cost', () => {
    const r = m.recommend({ ...m.initialState().setup, cac: '42', source: 'Direct' });
    expect(r).toMatchObject({ fee: 4000, valid: true });
    expect(m.recommend({ ...m.initialState().setup, cac: '80' }).valid).toBe(false);
  });
});

describe('approval gate', () => {
  test('no link before approval, and none for a declined application', () => {
    const s = m.initialState();
    s.connected = true;
    expect(m.createLink(s, 0)).toBe('Approval required');
    m.submitApplication(s, 0, 'Pitch');
    expect(m.submitApplication(s, 0, 'Again')).toBe(false);
    expect(m.createLink(s, 0)).toBe('Approval required');
    m.decide(s, 0, false, 'More detail');
    expect(s.applications[0]).toMatchObject({ status: 'Declined', reason: 'More detail' });
    expect(m.submitApplication(s, 0, 'Better pitch')).toBe(true);
  });
  test('approval unlocks a link and notifies the creator', () => {
    const s = approvedState();
    expect(m.activeLink(s, 0)?.path).toBe('afiligo.to/maya/rocco-1');
    expect(s.inbox[0].title).toBe('Rocco approved you');
    m.activeLink(s, 0)!.archived = true;
    expect(m.nextLinkId(s, 0)).toBe('rocco-2');
  });
});

describe('ledger', () => {
  test('a sale moves both sides, then settles into the balance', () => {
    const s = approvedState();
    expect(sell(s)).toMatchObject({ pay: 1500, cost: 1800, status: 'Pending', terms: { rate: 0.2, window: 30, hold: 30 } });
    expect(figures(s)).toEqual([33000, 52500, 102600, 85500, 57]);
    expect(m.settleMonth(s)).toBe(33000);
    expect(figures(s).slice(0, 2)).toEqual([0, 85500]);
    expect(m.cashOut(s, 't1')).toBe(true);
    expect([m.book(s).bal, m.book(s).paid]).toEqual([0, 85500]);
    expect(m.cashOut(s, 't2')).toBe(false);
  });
  test('replays change nothing: sale, refund, release and transfer', () => {
    const s = approvedState();
    const e = m.creditSale(s, { txn: 'same' })!;
    const after = JSON.stringify(s);
    expect(m.creditSale(s, { txn: 'same' })).toBeNull();
    expect(m.creditSale(s, { txn: m.SEEN_TXN })).toBeNull();
    expect(JSON.stringify(s)).toBe(after);
    m.settleMonth(s);
    expect(m.settleMonth(s)).toBe(0);
    expect(m.refundEvent(s, e.id)).toBe(false);
    m.cashOut(s, 't1');
    sell(s);
    m.settleMonth(s);
    expect(m.cashOut(s, 't1')).toBe(false);
    expect(m.book(s).bal).toBe(1500);
  });
  test('a refund restores budget exactly once', () => {
    const s = approvedState();
    const e = sell(s)!;
    expect(m.linkTotals(s, m.activeLink(s, 0)!)).toEqual({ sales: 1, earned: 1500 });
    expect(m.refundEvent(s, e.id)).toBe(true);
    expect(figures(s)).toEqual([31500, 52500, 100800, 84000, 56]);
    expect(m.linkTotals(s, m.activeLink(s, 0)!)).toEqual({ sales: 0, earned: 0 });
    expect(m.refundEvent(s, e.id)).toBe(false);
  });
  test('disputed funds stay out of cash-out until resolved', () => {
    const s = approvedState();
    const e = sell(s)!;
    e.status = 'Disputed';
    expect(m.settleMonth(s)).toBe(31500);
    expect(m.book(s)).toMatchObject({ bal: 84000, pending: 1500 });
    e.status = 'Pending';
    expect(m.settleMonth(s)).toBe(1500);
  });
  test('ineligible purchases say why and earn nothing', () => {
    const s = approvedState();
    expect(m.rejectSale(s, { txn: 'a', clickedDaysAgo: 30 })).toBeNull();
    expect(m.rejectSale(s, { txn: 'a', clickedDaysAgo: 31 })).toBe('Outside 30 day window');
    expect(m.rejectSale(s, { txn: 'a', buyerIsCreator: true })).toBe('Self-referral');
    expect(sell(s, { clickedDaysAgo: 31 })).toBeNull();
    expect(m.rejectSale(m.initialState(), { txn: 'a' })).toBe('Approved link required');
    s.cap = m.book(s).spent + 1799;
    expect(m.rejectSale(s, { txn: 'a' })).toBe('Funding required');
    expect(s.events).toHaveLength(0);
  });
  test('budget caps, pausing and restrictions stop spend', () => {
    const s = approvedState();
    s.cap = m.book(s).spent + 1800;
    expect(sell(s)).not.toBeNull();
    expect(s.live).toBe(false);
    expect(sell(s)).toBeNull();
    expect(m.setCap(s, 1000)).toBe(false);
    expect(m.setCap(s, 500000)).toBe(true);
    s.live = true;
    s.muted[0] = 'Restricted';
    expect(sell(s)).toBeNull();
  });
  test('launching a direct campaign resets the cycle and charges 5%, keeping old terms on old sales', () => {
    const s = approvedState();
    const old = sell(s)!;
    expect(m.launchCampaign(s, { ...m.defaults(), fee: 4000, cap: 1000 })).toBe(false);
    expect(m.launchCampaign(s, { ...m.defaults(), fee: 4000, source: 'Direct' })).toBe(true);
    sell(s);
    expect(m.book(s)).toMatchObject({ spent: 4200, sales: 1, pending: 31500 + 1500 + 4000 });
    expect(old).toMatchObject({ pay: 1500, cost: 1800, terms: { rate: 0.2 } });
    expect(m.ledgerRows(s, 0)).toHaveLength(1);
  });
  test('csv has one line per event', () => {
    const s = approvedState();
    sell(s);
    expect(m.csvReport(s)).toBe('Event,Source,Reward,Total,Status\nAnnual subscriber,Marketplace,15.00,18.00,Pending');
  });
});

describe('first sale from an empty workspace', () => {
  const start = (source: m.Source) => {
    const s = m.freshState();
    expect(figures(s)).toEqual([0, 0, 0, 0, 0]);
    m.launchCampaign(s, { ...s.config, source });
    s.connected = true;
    m.submitApplication(s, 0, 'Pitch');
    m.decide(s, 0, true, 'Welcome');
    m.createLink(s, 0);
    return s;
  };
  test('marketplace sale: $15 pending, $18 spent, $482 left, then one $15 transfer', () => {
    const s = start('Marketplace');
    sell(s);
    expect(figures(s)).toEqual([1500, 0, 1800, 1500, 1]);
    expect(m.free(s)).toBe(48200);
    m.settleMonth(s);
    expect(m.book(s).bal).toBe(1500);
    m.cashOut(s, 't1');
    expect(m.book(s)).toMatchObject({ bal: 0, paid: 1500 });
  });
  test('direct invitation: 75 cent fee', () => {
    const s = start('Direct');
    expect(sell(s)).toMatchObject({ pay: 1500, cost: 1575 });
  });
});

test('saves from another version or unreadable data are discarded', () => {
  expect(m.revive({ ...m.initialState(), handle: 'x' })?.handle).toBe('x');
  expect(m.revive({ bal: 525 })).toBeNull();
  expect(m.revive(null)).toBeNull();
});

test('period reports add up to the headline count', () => {
  for (const period of [0, 1, 2]) {
    const o = m.overview(m.initialState(), period);
    expect(o.creators.reduce((n, c) => n + c.sales, 0)).toBe(o.count);
  }
});
test('discover ranks and filters', () => {
  const s = m.initialState();
  expect(m.rankCampaigns(s, 0, 0)[0]).toBe(0);
  expect(m.rankCampaigns(s, 4, 0)[0]).toBe(1);
  expect(m.rankCampaigns(s, 0, 3).sort()).toEqual([1, 2]);
});
test('assistant prompts become drafts', () => {
  expect(m.draftFromPrompt('Launch with a $1,200 cap and $20 reward')).toMatchObject({ cap: 120000, fee: 2000 });
});

test('an explicit post wins over recency and ambiguous sales are rejected', () => {
  const s = approvedState();
  const older = m.activeLink(s, 0)!;
  m.createLink(s, 0);
  expect(sell(s)).toBeNull();
  expect(sell(s, { linkId: older.id })?.path).toBe(older.path);
  expect(m.linkTotals(s, older).sales).toBe(1);
  older.archived = true;
  expect(sell(s, { linkId: older.id })).toBeNull();
});
