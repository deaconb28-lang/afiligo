/** A stand-in for Supabase Auth and the Data API over the real migrations, for browser tests. Not for deployment. */
import { createServer } from 'node:http';
import { boot } from './db.mjs';

const m = await boot();
const passwords = new Map();
const part = (v) => Buffer.from(JSON.stringify(v)).toString('base64url');
const session = (id, email) => ({
  access_token: `${part({ alg: 'none' })}.${part({ sub: id, exp: 4102444800 })}.x`, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: 4102444800,
  user: { id, email, aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z' },
});

createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  const send = (status, value) => {
    res.writeHead(status, { 'content-type': 'application/json', 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' });
    res.end(value === undefined ? '' : JSON.stringify(value));
  };
  if (req.method === 'OPTIONS') return send(200);
  const data = body ? JSON.parse(body) : {};
  try {
    if (req.url.startsWith('/auth/v1/signup')) {
      passwords.set(data.email, data.password);
      return send(200, session(await m.user(data.email), data.email));
    }
    if (req.url.startsWith('/auth/v1/token')) {
      if (passwords.get(data.email) !== data.password) return send(400, { code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' });
      return send(200, session(await m.user(data.email), data.email));
    }
    if (req.url.startsWith('/auth/v1/logout')) return send(204);
    if (req.url === '/advance') return send(200, await m.db.exec("update market.sales set due_at = due_at - interval '30 days'").then(() => true));
    const claims = JSON.parse(Buffer.from((req.headers.authorization ?? '').split('.')[1] ?? '', 'base64url').toString() || '{}');
    if (req.url === '/rest/v1/rpc/market_act') return send(200, await m.act(claims.sub, data.action, data.data));
    if (req.url === '/rest/v1/rpc/market_click') return send(200, await m.click(data.code));
    send(404, { code: 'PGRST202', message: 'Not found' });
  } catch (e) {
    send(400, { code: e.code, message: e.message });
  }
}).listen(0, '127.0.0.1', function () {
  console.log(this.address().port);
});
