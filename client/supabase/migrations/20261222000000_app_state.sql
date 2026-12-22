-- One saved demo per account. Each person can only reach their own row.
create table public.app_state (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object' and pg_column_size(state) < 262144),
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;
revoke all on public.app_state from anon, authenticated;
grant select, insert, update, delete on public.app_state to authenticated;

create policy "Owners read their state" on public.app_state
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Owners create their state" on public.app_state
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Owners change their state" on public.app_state
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Owners delete their state" on public.app_state
  for delete to authenticated using ((select auth.uid()) = user_id);
