-- Shared marketplace: creators and developers on separate accounts, one set of records.
-- Tables sit in a private schema with no grants. People reach them only through public.market_act,
-- which checks who is calling and applies every rule. All balances are test credits; nothing here moves money.
create schema market;
revoke all on schema market from public;

create table market.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9_]{2,22}$'),
  bio text not null default '' check (length(bio) <= 160),
  channel text not null check (channel in ('Instagram', 'TikTok', 'YouTube', 'Newsletter'))
);
create table market.apps (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references market.profiles (id) on delete cascade,
  name text not null check (length(name) between 2 and 40),
  about text not null default '' check (length(about) <= 160),
  url text not null check (url ~ '^https://[^\s/]+\.[^\s]+$' and length(url) <= 300),
  -- Money is integer US cents.
  reward int not null check (reward between 100 and 100000),
  cap int not null check (cap between 0 and 100000000),
  window_days int not null check (window_days between 1 and 90),
  hold_days int not null check (hold_days between 0 and 90),
  live boolean not null default true,
  invite_only boolean not null default false,
  created_at timestamptz not null default now()
);
create table market.invites (
  app uuid not null references market.apps (id) on delete cascade,
  creator uuid not null references market.profiles (id) on delete cascade,
  primary key (app, creator)
);
create table market.applications (
  app uuid not null references market.apps (id) on delete cascade,
  creator uuid not null references market.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  pitch text not null check (length(pitch) between 1 and 500),
  reason text not null default '' check (length(reason) <= 500),
  updated_at timestamptz not null default now(),
  primary key (app, creator)
);
create table market.links (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  app uuid not null references market.apps (id) on delete cascade,
  creator uuid not null references market.profiles (id) on delete cascade,
  label text not null check (length(label) between 1 and 60),
  clicks int not null default 0,
  created_at timestamptz not null default now()
);
create table market.sales (
  id uuid primary key default gen_random_uuid(),
  app uuid not null references market.apps (id) on delete cascade,
  link uuid not null references market.links (id) on delete cascade,
  creator uuid not null references market.profiles (id) on delete cascade,
  txn text not null check (length(txn) between 1 and 200),
  -- The terms in force when the sale happened. Later campaign edits never change them.
  reward int not null check (reward > 0),
  fee int not null check (fee >= 0),
  source text not null check (source in ('Direct', 'Marketplace')),
  window_days int not null,
  -- A pending sale is available once due_at passes, so nothing has to run on a schedule.
  status text not null default 'pending' check (status in ('pending', 'disputed', 'reversed')),
  sold_at timestamptz not null default now(),
  due_at timestamptz not null,
  unique (app, txn)
);
create table market.transfers (
  id uuid primary key,
  creator uuid not null references market.profiles (id) on delete cascade,
  amount int not null check (amount > 0),
  created_at timestamptz not null default now()
);
create table market.notices (
  id bigint generated always as identity primary key,
  who uuid not null references market.profiles (id) on delete cascade,
  title text not null,
  body text not null default '',
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on market.apps (owner);
create index on market.invites (creator);
create index on market.applications (creator);
create index on market.links (app);
create index on market.links (creator);
create index on market.sales (creator);
create index on market.sales (link);
create index on market.transfers (creator);
create index on market.notices (who, id desc);

-- No policies on purpose: even with a stray grant, nobody reads a table directly.
alter table market.profiles enable row level security;
alter table market.apps enable row level security;
alter table market.invites enable row level security;
alter table market.applications enable row level security;
alter table market.links enable row level security;
alter table market.sales enable row level security;
alter table market.transfers enable row level security;
alter table market.notices enable row level security;

create function market.available(p uuid) returns int language sql stable set search_path = '' as $$
  select (coalesce((select sum(reward) from market.sales where creator = p and status = 'pending' and due_at <= now()), 0)
    - coalesce((select sum(amount) from market.transfers where creator = p), 0))::int
$$;
create function market.spent(p uuid) returns bigint language sql stable set search_path = '' as $$
  select coalesce(sum(reward + fee), 0) from market.sales where app = p and status <> 'reversed'
$$;
create function market.shown(s market.sales) returns text language sql stable set search_path = '' as $$
  select case when s.status = 'pending' and s.due_at <= now() then 'available' else s.status end
$$;

/* Credits one subscription. Only the server calls this: today for the owner's test sales, later for a verified purchase webhook. */
create function market.sell(p_link uuid, p_txn text, p_clicked timestamptz) returns uuid
language plpgsql security definer set search_path = '' as $$
declare l market.links; a market.apps; direct boolean; cut int; made uuid;
begin
  select * into l from market.links where id = p_link;
  if not found then raise exception 'Link not found'; end if;
  -- The app row is the lock: two sales can never both take the last of a budget.
  select * into a from market.apps where id = l.app for update;
  select id into made from market.sales where app = a.id and txn = p_txn;
  if found then return made; end if;
  if not a.live then raise exception 'This campaign is paused'; end if;
  if not exists (select 1 from market.applications where app = a.id and creator = l.creator and status = 'approved') then
    raise exception 'Approved creators only';
  end if;
  if p_clicked is null or p_clicked < now() - make_interval(days => a.window_days) then
    raise exception 'Outside the % day window', a.window_days;
  end if;
  direct := exists (select 1 from market.invites where app = a.id and creator = l.creator);
  cut := round(a.reward * case when direct then 0.05 else 0.20 end);
  if market.spent(a.id) + a.reward + cut > a.cap then raise exception 'The campaign budget is used up'; end if;
  insert into market.sales (app, link, creator, txn, reward, fee, source, window_days, due_at)
    values (a.id, l.id, l.creator, p_txn, a.reward, cut, case when direct then 'Direct' else 'Marketplace' end,
      a.window_days, now() + make_interval(days => a.hold_days)) returning id into made;
  insert into market.notices (who, title, body)
    values (l.creator, 'Ch-ching! +$' || to_char(a.reward / 100.0, 'FM999990.00'), a.name || ' · Test commission pending');
  return made;
end $$;

/* Everything one person may see, and nothing else. */
create function market.view(me uuid) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'me', (select jsonb_build_object('handle', handle, 'bio', bio, 'channel', channel) from market.profiles where id = me),
    'campaigns', coalesce((select jsonb_agg(c order by c.created_at desc) from (
      select a.id, a.name, a.about, a.reward, a.window_days, a.hold_days, a.live, a.created_at, p.handle as owner,
        i.creator is not null as invited, t.status, t.reason
      from market.apps a join market.profiles p on p.id = a.owner
        left join market.invites i on i.app = a.id and i.creator = me
        left join market.applications t on t.app = a.id and t.creator = me
      where a.owner <> me and (t.status is not null or i.creator is not null or (a.live and not a.invite_only))
      order by (t.status is not null or i.creator is not null) desc, a.created_at desc limit 60) c), '[]'),
    'links', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'code', l.code, 'app', l.app, 'name', a.name, 'label', l.label, 'clicks', l.clicks,
        'sales', (select count(*) from market.sales s where s.link = l.id and s.status <> 'reversed')) order by l.created_at desc)
      from market.links l join market.apps a on a.id = l.app where l.creator = me), '[]'),
    'earnings', coalesce((select jsonb_agg(e order by e.sold_at desc) from (
      select s.id, a.name, l.label, s.reward, market.shown(s) as status, s.sold_at, s.due_at
      from market.sales s join market.apps a on a.id = s.app join market.links l on l.id = s.link
      where s.creator = me order by s.sold_at desc limit 200) e), '[]'),
    'pending', (select coalesce(sum(reward), 0) from market.sales s where creator = me and market.shown(s) in ('pending', 'disputed')),
    'available', market.available(me),
    'transfers', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'amount', amount, 'at', created_at) order by created_at desc)
      from market.transfers where creator = me), '[]'),
    'notices', coalesce((select jsonb_agg(n order by n.id desc) from (
      select id, title, body, read from market.notices where who = me order by id desc limit 50) n), '[]'),
    'apps', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'name', a.name, 'about', a.about, 'url', a.url, 'reward', a.reward, 'cap', a.cap,
        'window_days', a.window_days, 'hold_days', a.hold_days, 'live', a.live, 'invite_only', a.invite_only, 'spent', market.spent(a.id),
        'applications', coalesce((select jsonb_agg(jsonb_build_object('creator', t.creator, 'handle', p.handle, 'bio', p.bio, 'channel', p.channel,
            'pitch', t.pitch, 'status', t.status, 'reason', t.reason) order by t.updated_at desc)
          from market.applications t join market.profiles p on p.id = t.creator where t.app = a.id), '[]'),
        'invites', coalesce((select jsonb_agg(p.handle order by p.handle) from market.invites i join market.profiles p on p.id = i.creator where i.app = a.id), '[]'),
        'links', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'label', l.label, 'handle', p.handle, 'clicks', l.clicks) order by l.created_at desc)
          from market.links l join market.profiles p on p.id = l.creator where l.app = a.id), '[]'),
        'sales', coalesce((select jsonb_agg(s order by s.sold_at desc) from (
          select s.id, p.handle, s.reward, s.fee, s.source, market.shown(s) as status, s.sold_at
          from market.sales s join market.profiles p on p.id = s.creator where s.app = a.id order by s.sold_at desc limit 200) s), '[]')
      ) order by a.created_at) from market.apps a where a.owner = me), '[]'))
$$;

create function market.act(action text, data jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  target uuid; other uuid; a market.apps; s market.sales; total int; word text;
begin
  if me is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) then raise exception 'Sign in first'; end if;
  if action = 'read' then return market.view(me); end if;

  if action = 'profile' then
    begin
      insert into market.profiles (id, handle, bio, channel)
        values (me, lower(trim(data ->> 'handle')), trim(coalesce(data ->> 'bio', '')), data ->> 'channel')
        on conflict (id) do update set handle = excluded.handle, bio = excluded.bio, channel = excluded.channel;
    exception
      when unique_violation then raise exception 'That handle is taken';
      when check_violation or not_null_violation then raise exception 'Use 2–22 letters, digits or underscores, and pick a channel';
    end;
    return market.view(me);
  end if;
  -- Also the lock that keeps a person's own cash-outs and holds in order.
  perform 1 from market.profiles where id = me for update;
  if not found then raise exception 'Create your profile first'; end if;

  case action
  when 'app' then
    target := (data ->> 'id')::uuid;
    begin
      if target is null then
        if (select count(*) from market.apps where owner = me) >= 10 then raise exception 'You can list up to 10 apps'; end if;
        insert into market.apps (owner, name, about, url, reward, cap, window_days, hold_days, invite_only)
          values (me, trim(data ->> 'name'), trim(coalesce(data ->> 'about', '')), trim(data ->> 'url'), (data ->> 'reward')::int, (data ->> 'cap')::int,
            (data ->> 'window_days')::int, (data ->> 'hold_days')::int, coalesce((data ->> 'invite_only')::boolean, false));
      else
        select * into a from market.apps where id = target and owner = me for update;
        if not found then raise exception 'App not found'; end if;
        if (data ->> 'cap')::int < market.spent(a.id) then raise exception 'Cover existing commitments first'; end if;
        update market.apps set name = trim(data ->> 'name'), about = trim(coalesce(data ->> 'about', '')), url = trim(data ->> 'url'),
          reward = (data ->> 'reward')::int, cap = (data ->> 'cap')::int, window_days = (data ->> 'window_days')::int,
          hold_days = (data ->> 'hold_days')::int, invite_only = coalesce((data ->> 'invite_only')::boolean, false) where id = a.id;
      end if;
    exception when check_violation or not_null_violation or numeric_value_out_of_range or invalid_text_representation then
      raise exception 'Check the name, https:// address, commission, budget and days';
    end;
  when 'live' then
    update market.apps set live = (data ->> 'live')::boolean where id = (data ->> 'app')::uuid and owner = me;
    if not found then raise exception 'App not found'; end if;
  when 'invite' then
    select * into a from market.apps where id = (data ->> 'app')::uuid and owner = me;
    if not found then raise exception 'App not found'; end if;
    select id into other from market.profiles where handle = lower(trim(leading '@' from trim(data ->> 'handle'))) and id <> me;
    if not found then raise exception 'No creator has that handle'; end if;
    -- An invitation lowers the fee. It never replaces approval.
    insert into market.invites values (a.id, other) on conflict do nothing;
    if found then insert into market.notices (who, title, body) values (other, a.name || ' invited you', 'Apply to get your link.'); end if;
  when 'apply' then
    select * into a from market.apps where id = (data ->> 'app')::uuid;
    if not found or a.owner = me then raise exception 'Campaign not found'; end if;
    if not a.live then raise exception 'This campaign is paused'; end if;
    if a.invite_only and not exists (select 1 from market.invites where app = a.id and creator = me) then raise exception 'Invitation required'; end if;
    word := left(trim(coalesce(data ->> 'pitch', '')), 500);
    if word = '' then raise exception 'Add a short introduction'; end if;
    insert into market.applications (app, creator, pitch) values (a.id, me, word)
      on conflict (app, creator) do update set status = 'pending', pitch = excluded.pitch, reason = '', updated_at = now()
      where market.applications.status = 'declined';
    if found then insert into market.notices (who, title, body) select a.owner, 'New application', '@' || handle || ' applied to ' || a.name from market.profiles where id = me; end if;
  when 'decide' then
    select * into a from market.apps where id = (data ->> 'app')::uuid and owner = me;
    if not found then raise exception 'App not found'; end if;
    word := case when (data ->> 'yes')::boolean then 'approved' else 'declined' end;
    other := (data ->> 'creator')::uuid;
    update market.applications set status = word, updated_at = now(),
      reason = case when word = 'declined' then left(coalesce(nullif(trim(data ->> 'reason'), ''), 'You can apply again.'), 500) else '' end
      where app = a.id and creator = other and status = 'pending';
    if found then
      insert into market.notices (who, title, body) values (other, a.name || case word when 'approved' then ' approved you' else ' declined your application' end,
        case word when 'approved' then 'You can now create your link.' else left(coalesce(nullif(trim(data ->> 'reason'), ''), 'You can apply again.'), 500) end);
    end if;
  when 'link' then
    target := (data ->> 'app')::uuid;
    if not exists (select 1 from market.applications where app = target and creator = me and status = 'approved') then raise exception 'Approval required'; end if;
    if not (select live from market.apps where id = target) then raise exception 'This campaign is paused'; end if;
    if (select count(*) from market.links where app = target and creator = me) >= 20 then raise exception 'You can create up to 20 links per app'; end if;
    word := left(trim(coalesce(data ->> 'label', '')), 60);
    if word = '' then raise exception 'Name your link'; end if;
    insert into market.links (app, creator, label) values (target, me, word);
  when 'test_sale' then
    select l.id into target from market.links l join market.apps x on x.id = l.app where l.id = (data ->> 'link')::uuid and x.owner = me;
    if not found then raise exception 'Link not found'; end if;
    if length(coalesce(data ->> 'txn', '')) not between 8 and 100 then raise exception 'Transaction ID required'; end if;
    perform market.sell(target, 'test-' || (data ->> 'txn'), now());
  when 'sale' then
    -- pending -> disputed -> pending again or reversed. A commission whose hold has ended is final.
    select x.creator into other from market.sales x where x.id = (data ->> 'id')::uuid;
    perform 1 from market.profiles where id = other for update;
    select * into s from market.sales where id = (data ->> 'id')::uuid for update;
    if not found then raise exception 'Sale not found'; end if;
    word := data ->> 'to';
    if s.creator = me then
      if word is distinct from 'disputed' then raise exception 'Only the app owner can do that'; end if;
    elsif not exists (select 1 from market.apps where id = s.app and owner = me) then raise exception 'Sale not found';
    end if;
    if s.status = word then return market.view(me); end if;
    if word = 'disputed' and market.shown(s) = 'pending' or word = 'reversed' and market.shown(s) in ('pending', 'disputed') or word = 'pending' and s.status = 'disputed' then
      update market.sales set status = word where id = s.id;
      if s.creator <> me then insert into market.notices (who, title, body) values (s.creator, case word when 'reversed' then 'Commission reversed' when 'disputed' then 'Commission on hold' else 'Commission confirmed' end,
        '$' || to_char(s.reward / 100.0, 'FM999990.00')); end if;
    else raise exception 'This commission can no longer change';
    end if;
  when 'cash_out' then
    target := (data ->> 'id')::uuid;
    if target is null then raise exception 'Transfer ID required'; end if;
    if not exists (select 1 from market.transfers where id = target and creator = me) then
      total := market.available(me);
      if total <= 0 then raise exception 'Nothing is available yet'; end if;
      insert into market.transfers (id, creator, amount) values (target, me, total);
    end if;
  when 'seen' then
    update market.notices set read = true where who = me and not read;
  else raise exception 'Unknown action';
  end case;
  return market.view(me);
end $$;

/* A visitor opened a link. Returns where to send them, or null when the link is off. Stores a count and nothing about the visitor. */
create function market.click(p_code text) returns text language plpgsql security definer set search_path = '' as $$
declare dest text;
begin
  update market.links l set clicks = l.clicks + 1 from market.apps a
    where l.code = p_code and a.id = l.app and a.live returning a.url into dest;
  return dest;
end $$;

-- The only doors in. The rest of the schema stays callable by the server alone.
create function public.market_act(action text, data jsonb default '{}') returns jsonb language sql security invoker set search_path = '' as $$
  select market.act(action, data)
$$;
create function public.market_click(code text) returns text language sql security invoker set search_path = '' as $$
  select market.click(code)
$$;
revoke execute on all functions in schema market from public;
revoke execute on function public.market_act(text, jsonb), public.market_click(text) from public, anon, authenticated;
grant usage on schema market to anon, authenticated, service_role;
grant execute on function market.act(text, jsonb), public.market_act(text, jsonb) to authenticated;
grant execute on function market.click(text), public.market_click(text) to anon, authenticated;
grant execute on function market.sell(uuid, text, timestamptz) to service_role;
