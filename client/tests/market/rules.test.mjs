/** Marketplace rules, run against the SQL that ships. */
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { before, beforeEach, test } from 'node:test';
import { boot } from './db.mjs';

const APP = { name: 'Rocco', about: 'Money lessons', url: 'https://rocco.example/get', reward: 1500, cap: 50000, window_days: 30, hold_days: 30 };
let m, dev, maya, eve, app;
const read = (who) => m.act(who, 'read');
const pass = (days) => m.db.query("update market.sales set due_at = due_at - make_interval(days => $1), sold_at = sold_at - make_interval(days => $1)", [days]);
const sale = (link, txn = randomUUID()) => m.act(dev, 'test_sale', { link, txn });
async function approved() {
  await m.act(maya, 'apply', { app, pitch: 'A reel' });
  await m.act(dev, 'decide', { app, creator: maya, yes: true });
  return (await m.act(maya, 'link', { app, label: 'Reel' })).links[0];
}

before(async () => {
  m = await boot();
  [dev, maya, eve] = await Promise.all(['dev@x.test', 'maya@x.test', 'eve@x.test'].map((e) => m.user(e)));
});
beforeEach(async () => {
  await m.db.exec('truncate market.profiles cascade');
  for (const [id, handle] of [[dev, 'rocco_dev'], [maya, 'maya'], [eve, 'eve']]) await m.act(id, 'profile', { handle, bio: '', channel: 'Instagram' });
  app = (await m.act(dev, 'app', APP)).apps[0].id;
});

test('first sale: decline, reapply, approve, one $15 commission, $3 fee, one cash-out', async () => {
  await assert.rejects(m.act(maya, 'link', { app, label: 'Reel' }), /Approval required/);
  await m.act(maya, 'apply', { app, pitch: 'A reel' });
  await assert.rejects(m.act(maya, 'link', { app, label: 'Reel' }), /Approval required/);
  await m.act(dev, 'decide', { app, creator: maya, yes: false, reason: 'Name an example' });
  assert.deepEqual([(await read(maya)).campaigns[0].status, (await read(maya)).campaigns[0].reason], ['declined', 'Name an example']);
  const link = await approved();
  const txn = randomUUID();
  await sale(link.id, txn);
  await sale(link.id, txn);
  let me = await read(maya);
  assert.deepEqual([me.pending, me.available, me.earnings.length], [1500, 0, 1]);
  assert.equal((await read(dev)).apps[0].spent, 1800);
  await assert.rejects(m.act(maya, 'cash_out', { id: randomUUID() }), /Nothing is available/);
  await pass(30);
  assert.equal((await read(maya)).available, 1500);
  const id = randomUUID();
  await m.act(maya, 'cash_out', { id });
  me = await m.act(maya, 'cash_out', { id });
  assert.deepEqual([me.available, me.pending, me.transfers.length, me.transfers[0].amount], [0, 0, 1, 1500]);
  await assert.rejects(m.act(dev, 'sale', { id: me.earnings[0].id, to: 'reversed' }), /no longer change/);
});

test('an invitation costs 5% but still needs approval', async () => {
  await m.act(dev, 'invite', { app, handle: '@Maya' });
  await assert.rejects(m.act(maya, 'link', { app, label: 'Reel' }), /Approval required/);
  const s = (await sale((await approved()).id)).apps[0];
  assert.deepEqual([s.sales[0].fee, s.sales[0].source, s.spent], [75, 'Direct', 1575]);
});

test('invite-only campaigns are hidden and closed to others', async () => {
  await m.act(dev, 'app', { ...APP, id: app, invite_only: true });
  assert.equal((await read(eve)).campaigns.length, 0);
  await assert.rejects(m.act(eve, 'apply', { app, pitch: 'Hi' }), /Invitation required/);
});

test('budget, pause, attribution window and unapproved creators block a sale', async () => {
  const link = await approved();
  await m.act(dev, 'app', { ...APP, id: app, cap: 1800 });
  await sale(link.id);
  await assert.rejects(sale(link.id), /budget is used up/);
  await assert.rejects(m.act(dev, 'app', { ...APP, id: app, cap: 1799 }), /existing commitments/);
  await m.act(dev, 'app', { ...APP, id: app });
  await m.act(dev, 'live', { app, live: false });
  await assert.rejects(sale(link.id), /paused/);
  assert.equal(await m.click(link.code), null);
  await m.act(dev, 'live', { app, live: true });
  await assert.rejects(m.as('service_role', null, "select market.sell($1, 'late', now() - interval '31 days')", [link.id]), /Outside the 30 day window/);
  await m.as('service_role', null, "select market.sell($1, 'fine', now() - interval '29 days')", [link.id]);
  assert.equal((await read(dev)).apps[0].sales.length, 2);
});

test('refunds reverse once, disputes hold funds, and sale terms are fixed at purchase', async () => {
  const link = await approved();
  await sale(link.id);
  await m.act(dev, 'app', { ...APP, id: app, reward: 9000, hold_days: 1 });
  let id = (await read(maya)).earnings[0].id;
  assert.equal((await read(maya)).pending, 1500);
  await m.act(maya, 'sale', { id, to: 'disputed' });
  await pass(30);
  assert.deepEqual([(await read(maya)).available, (await read(maya)).pending], [0, 1500]);
  await assert.rejects(m.act(maya, 'sale', { id, to: 'pending' }), /Only the app owner/);
  await m.act(dev, 'sale', { id, to: 'pending' });
  assert.equal((await read(maya)).available, 1500);
  await sale(link.id);
  id = (await read(maya)).earnings.find((e) => e.status === 'pending').id;
  await m.act(dev, 'sale', { id, to: 'reversed' });
  await m.act(dev, 'sale', { id, to: 'reversed' });
  const [a] = (await read(dev)).apps;
  assert.equal(a.spent, 1800);
  assert.equal((await read(maya)).notices.filter((n) => n.title === 'Commission reversed').length, 1);
});

test('nobody can act on or see another person’s records', async () => {
  const link = await approved();
  await sale(link.id);
  const id = (await read(maya)).earnings[0].id;
  await assert.rejects(m.act(eve, 'app', { ...APP, id: app }), /App not found/);
  await assert.rejects(m.act(eve, 'live', { app, live: false }), /App not found/);
  await assert.rejects(m.act(eve, 'decide', { app, creator: maya, yes: true }), /App not found/);
  await assert.rejects(m.act(eve, 'invite', { app, handle: 'maya' }), /App not found/);
  await assert.rejects(m.act(eve, 'test_sale', { link: link.id, txn: randomUUID() }), /Link not found/);
  await assert.rejects(m.act(maya, 'test_sale', { link: link.id, txn: randomUUID() }), /Link not found/);
  await assert.rejects(m.act(eve, 'sale', { id, to: 'reversed' }), /Sale not found/);
  await assert.rejects(m.act(maya, 'sale', { id, to: 'reversed' }), /Only the app owner/);
  await assert.rejects(m.act(dev, 'apply', { app, pitch: 'Me' }), /Campaign not found/);
  const seen = JSON.stringify(await read(eve));
  for (const secret of [link.code, id, APP.url, 'x.test', maya]) assert.ok(!seen.includes(secret), secret);
});

test('tables and internal functions are closed to browsers', async () => {
  const link = await approved();
  for (const role of ['anon', 'authenticated']) {
    for (const t of ['profiles', 'apps', 'invites', 'applications', 'links', 'sales', 'transfers', 'notices'])
      for (const sql of [`select * from market.${t}`, `delete from market.${t}`]) await assert.rejects(m.as(role, eve, sql), /permission denied/);
    for (const sql of [`market.sell('${link.id}', 'x', now())`, `market.view('${maya}')`, `market.available('${maya}')`])
      await assert.rejects(m.as(role, eve, 'select ' + sql), /permission denied/);
  }
  await assert.rejects(m.as('anon', null, "select public.market_act('read')"), /permission denied/);
  await assert.rejects(m.act(eve, 'read', {}, { is_anonymous: true }), /Sign in first/);
});

test('clicks count without a login, and bad input gets a plain message', async () => {
  const link = await approved();
  assert.equal(await m.click(link.code), APP.url);
  assert.equal(await m.click('nope'), null);
  assert.equal((await read(maya)).links[0].clicks, 1);
  for (const bad of [{ url: 'javascript:alert(1)' }, { url: 'http://x.co' }, { reward: 99 }, { reward: 'abc' }, { cap: -1 }, { cap: 9e12 }, { hold_days: 91 }, { name: '' }])
    await assert.rejects(m.act(dev, 'app', { ...APP, ...bad }), /Check the name/, JSON.stringify(bad));
  await assert.rejects(m.act(eve, 'profile', { handle: 'MAYA', channel: 'TikTok' }), /taken/);
  await assert.rejects(m.act(eve, 'profile', { handle: 'a b', channel: 'TikTok' }), /2–22/);
});
