/** The real migrations on an in-process Postgres, with the roles and helpers Supabase provides. */
import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const dir = new URL('../../supabase/migrations/', import.meta.url);

export const PLATFORM = `
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text unique);
  create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
  create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
`;
export const migrations = () => readdirSync(dir).sort().map((f) => readFileSync(new URL(f, dir), 'utf8'));

export async function boot() {
  const db = new PGlite();
  await db.exec(PLATFORM);
  for (const sql of migrations()) await db.exec(sql);
  return {
    db,
    async user(email) {
      return (await db.query('insert into auth.users (email) values ($1) on conflict (email) do update set email = excluded.email returning id', [email])).rows[0].id;
    },
    /** Runs one statement the way the Data API does: as the caller's role, with their claims. */
    as(role, sub, sql, args = [], claims = {}) {
      return db.transaction(async (tx) => {
        await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role, ...(sub && { sub }), ...claims })]);
        await tx.exec('set local role ' + role);
        return (await tx.query(sql, args)).rows;
      });
    },
    async act(sub, action, data = {}, claims) {
      return (await this.as('authenticated', sub, 'select public.market_act($1, $2) as v', [action, data], claims))[0].v;
    },
    async click(code) {
      return (await this.as('anon', null, 'select public.market_click($1) as v', [code]))[0].v;
    },
  };
}
