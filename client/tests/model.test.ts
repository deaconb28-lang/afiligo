import * as m from '@/lib/model';

const approvedState = () => {
  const s = m.initialState();
  s.connected = true;
  m.submitApplication(s, 0, 'A short demo');
  m.decide(s, 0, true, 'Welcome');
  m.createLink(s, 0);
  return s;
};

describe('money', () => {
  test('formats and rounds to cents', () => {
    expect(m.money(1008)).toBe('$1,008');
    expect(m.money(3359.44)).toBe('$3,359.44');
    expect(m.cash(15)).toBe('$15.00');
    expect(m.unit(15, 0.2)).toBe(18);
    expect(m.unit(24, 0.05)).toBe(25.2);
    expect(m.unit(40, 0.05)).toBe(42);
  });
  test('smart setup keeps the total under the acquisition cost', () => {
    const r = m.recommend({ ...m.initialState().setup, cac: '42', source: 'Direct' });
    expect(r).toMatchObject({ fee: 40, valid: true });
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
    expect(m.creditSale(s)).toMatchObject({ pay: 15, cost: 18, status: 'Pending' });
    expect([s.pending, s.spent, s.comm, s.sales]).toEqual([330, 1026, 855, 57]);
    expect(m.settleMonth(s)).toBe(330);
    expect([s.pending, s.bal]).toEqual([0, 855]);
    expect(m.cashOut(s)).toBe(true);
    expect([s.bal, s.paid]).toEqual([0, 855]);
    expect(m.cashOut(s)).toBe(false);
  });
  test('a refund restores budget once, and never after clearing', () => {
    const s = approvedState();
    const e = m.creditSale(s)!;
    expect(m.refundEvent(s, e.id)).toBe(true);
    expect([s.pending, s.spent, s.sales]).toEqual([315, 1008, 56]);
    expect(m.refundEvent(s, e.id)).toBe(false);
    const cleared = m.creditSale(s)!;
    m.settleMonth(s);
    expect(m.refundEvent(s, cleared.id)).toBe(false);
  });
  test('budget caps, pausing and restrictions stop spend', () => {
    const s = approvedState();
    s.cap = s.spent + 18;
    expect(m.creditSale(s)).not.toBeNull();
    expect(s.live).toBe(false);
    s.live = true;
    expect(m.creditSale(s)).toBeNull();
    expect(m.setCap(s, 10)).toBe(false);
    expect(m.setCap(s, 5000)).toBe(true);
    s.muted[0] = 'Restricted';
    expect(m.creditSale(s)).toBeNull();
  });
  test('launching a direct campaign resets the cycle and charges 5%', () => {
    const s = approvedState();
    expect(m.launchCampaign(s, { ...m.defaults(), fee: 40, cap: 10 })).toBe(false);
    expect(m.launchCampaign(s, { ...m.defaults(), fee: 40, source: 'Direct' })).toBe(true);
    m.creditSale(s);
    expect([s.spent, s.sales, m.overview(s, 0).count]).toEqual([42, 1, 1]);
    expect(m.ledgerRows(s, 0)).toHaveLength(1);
  });
  test('csv has one line per event', () => {
    const s = approvedState();
    m.creditSale(s);
    expect(m.csvReport(s)).toBe('Event,Source,Reward,Total,Status\nAnnual subscriber,Marketplace,15,18,Pending');
  });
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
  expect(m.draftFromPrompt('Launch with a $1,200 cap and $20 reward')).toMatchObject({ cap: 1200, fee: 20 });
});
