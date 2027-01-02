-- Sales tracker: database setup.
-- Paste this whole file into Supabase → SQL Editor → New query, and press Run.
--
-- ⚠️  BEFORE YOU RUN: change the email on the line marked  👉  near the bottom
--     to the email you will sign in with. That account becomes the manager.

-- ---------- tables ----------
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Sales team',
  created_at timestamptz not null default now()
);

-- Who can sign in, and as whom. Managers add reps from Setup → Reps.
create table if not exists public.members (
  email text primary key check (email = lower(email)),
  team_id uuid not null references public.teams(id) on delete cascade,
  pid text not null,                       -- the person's id inside the app ('mgr' for the manager)
  role text not null check (role in ('manager', 'rep')),
  name text not null default '',
  created_at timestamptz not null default now(),
  unique (team_id, pid)
);

-- Everything the app saves: deals ('opp'), deal updates ('oppEd'),
-- daily numbers ('log') and settings ('setting'). One row per item.
create table if not exists public.records (
  team_id uuid not null references public.teams(id) on delete cascade,
  kind text not null check (kind in ('opp', 'oppEd', 'log', 'setting', 'note', 'call')),
  rkey text not null,
  owner text,                              -- the rep's pid for deals and logs
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid(),
  primary key (team_id, kind, rkey)
);
create index if not exists records_team_kind on public.records (team_id, kind);

-- ---------- who am I? (used by the security rules) ----------
create or replace function public.my_team() returns uuid
  language sql stable security definer set search_path = public as
  $$ select team_id from public.members where email = lower(auth.jwt() ->> 'email') $$;
create or replace function public.my_role() returns text
  language sql stable security definer set search_path = public as
  $$ select role from public.members where email = lower(auth.jwt() ->> 'email') $$;
create or replace function public.my_pid() returns text
  language sql stable security definer set search_path = public as
  $$ select pid from public.members where email = lower(auth.jwt() ->> 'email') $$;

-- ---------- security rules ----------
alter table public.teams enable row level security;
alter table public.members enable row level security;
alter table public.records enable row level security;

drop policy if exists "team: read own" on public.teams;
create policy "team: read own" on public.teams for select to authenticated using (id = public.my_team());

-- Everyone on the team can see the team list; only the manager can add or remove reps.
drop policy if exists "members: read team" on public.members;
create policy "members: read team" on public.members for select to authenticated
  using (team_id = public.my_team() or email = lower(auth.jwt() ->> 'email'));
drop policy if exists "members: manager adds reps" on public.members;
create policy "members: manager adds reps" on public.members for insert to authenticated
  with check (public.my_role() = 'manager' and team_id = public.my_team() and role = 'rep');
drop policy if exists "members: manager edits reps" on public.members;
create policy "members: manager edits reps" on public.members for update to authenticated
  using (public.my_role() = 'manager' and team_id = public.my_team() and role = 'rep')
  with check (public.my_role() = 'manager' and team_id = public.my_team() and role = 'rep');
drop policy if exists "members: manager removes reps" on public.members;
create policy "members: manager removes reps" on public.members for delete to authenticated
  using (public.my_role() = 'manager' and team_id = public.my_team() and role = 'rep');

-- Whole team can read (needed for leaderboards and team numbers).
-- Reps can only write their own deals, deal updates and daily numbers.
-- The manager can write everything, including settings and targets.
drop policy if exists "records: read team" on public.records;
create policy "records: read team" on public.records for select to authenticated
  using (team_id = public.my_team() and (kind not in ('note', 'call') or public.my_role() = 'manager' or owner = public.my_pid() or (kind = 'call' and owner = 'team')));
drop policy if exists "records: write" on public.records;
create policy "records: write" on public.records for insert to authenticated
  with check (team_id = public.my_team() and (public.my_role() = 'manager' or (kind in ('opp', 'oppEd', 'log', 'note', 'call') and owner = public.my_pid())));
drop policy if exists "records: update" on public.records;
create policy "records: update" on public.records for update to authenticated
  using (team_id = public.my_team() and (public.my_role() = 'manager' or (kind in ('opp', 'oppEd', 'log', 'note', 'call') and owner = public.my_pid())))
  with check (team_id = public.my_team() and (public.my_role() = 'manager' or (kind in ('opp', 'oppEd', 'log', 'note', 'call') and owner = public.my_pid())));
drop policy if exists "records: delete" on public.records;
create policy "records: delete" on public.records for delete to authenticated
  using (team_id = public.my_team() and (public.my_role() = 'manager' or (kind in ('opp', 'oppEd', 'log', 'note', 'call') and owner = public.my_pid())));

grant select on public.teams to authenticated;
grant select, insert, update, delete on public.members, public.records to authenticated;
revoke all on public.teams, public.members, public.records from anon;

-- ---------- live updates between teammates ----------
alter table public.records replica identity full;
do $$ begin
  alter publication supabase_realtime add table public.records;
exception when duplicate_object then null; end $$;

-- ---------- never lose data: full history of every change ----------
-- Every save, overwrite and delete is copied here first, so any past version
-- of a deal, log or setting can be restored. Only the manager can read it;
-- nobody can edit or delete it from the app.
create table if not exists public.records_history (
  id bigserial primary key,
  team_id uuid not null,
  kind text not null,
  rkey text not null,
  owner text,
  data jsonb,
  op text not null check (op in ('INSERT', 'UPDATE', 'DELETE')),
  changed_at timestamptz not null default now(),
  changed_by uuid default auth.uid(),
  changed_by_email text default lower(auth.jwt() ->> 'email')
);
create index if not exists records_history_lookup on public.records_history (team_id, kind, rkey, changed_at desc);

create or replace function public.records_audit() returns trigger
  language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'DELETE' then
    insert into public.records_history (team_id, kind, rkey, owner, data, op) values (old.team_id, old.kind, old.rkey, old.owner, old.data, 'DELETE');
    return old;
  end if;
  insert into public.records_history (team_id, kind, rkey, owner, data, op) values (new.team_id, new.kind, new.rkey, new.owner, new.data, tg_op);
  return new;
end $$;
drop trigger if exists records_audit on public.records;
create trigger records_audit after insert or update or delete on public.records
  for each row execute function public.records_audit();

alter table public.records_history enable row level security;
drop policy if exists "history: manager reads" on public.records_history;
create policy "history: manager reads" on public.records_history for select to authenticated
  using (team_id = public.my_team() and public.my_role() = 'manager');
grant select on public.records_history to authenticated;
revoke insert, update, delete on public.records_history from authenticated, anon;

-- Settings (reps, targets, business year…) can be changed but never deleted.
drop policy if exists "records: delete" on public.records;
create policy "records: delete" on public.records for delete to authenticated
  using (kind <> 'setting' and team_id = public.my_team() and (public.my_role() = 'manager' or (kind in ('opp', 'oppEd', 'log', 'note', 'call') and owner = public.my_pid())));

-- Restore any past version (manager only):  select public.restore_record(<history id>);
create or replace function public.restore_record(hid bigint) returns void
  language plpgsql security definer set search_path = public as $$
declare h public.records_history;
begin
  select * into h from public.records_history where id = hid;
  if h.id is null or h.team_id is distinct from public.my_team() or public.my_role() is distinct from 'manager' then
    raise exception 'not allowed';
  end if;
  insert into public.records (team_id, kind, rkey, owner, data) values (h.team_id, h.kind, h.rkey, h.owner, h.data)
  on conflict (team_id, kind, rkey) do update set data = excluded.data, owner = excluded.owner, updated_at = now();
end $$;
revoke execute on function public.restore_record(bigint) from anon;

-- Lock helper functions to signed-in users only.
revoke execute on function public.my_team(), public.my_role(), public.my_pid(), public.records_audit(), public.restore_record(bigint) from public, anon;
revoke execute on function public.records_audit() from authenticated;
grant execute on function public.my_team(), public.my_role(), public.my_pid(), public.restore_record(bigint) to authenticated;

-- ---------- sign-up gate and login reset ----------
-- Turn on in Supabase: Authentication → Auth Hooks → "Before User Created" → public.hook_before_user_created
create or replace function public.hook_before_user_created(event jsonb) returns jsonb
  language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.members where email = lower(event -> 'user' ->> 'email')) then
    return '{}'::jsonb;
  end if;
  return jsonb_build_object('error', jsonb_build_object('http_code', 403,
    'message', 'This email isn''t on the team yet. Ask your manager to add it in Setup → Reps.'));
end $$;
revoke execute on function public.hook_before_user_created(jsonb) from public, anon, authenticated;
grant execute on function public.hook_before_user_created(jsonb) to supabase_auth_admin;

create or replace function public.reset_rep_login(rep_email text) returns void
  language plpgsql security definer set search_path = public, auth as $$
begin
  if public.my_role() is distinct from 'manager' then raise exception 'not allowed'; end if;
  if not exists (select 1 from public.members where email = lower(rep_email) and team_id = public.my_team() and role = 'rep') then
    raise exception 'not a rep on your team';
  end if;
  delete from auth.users where email = lower(rep_email);
end $$;
revoke execute on function public.reset_rep_login(text) from public, anon;
grant execute on function public.reset_rep_login(text) to authenticated;

-- ---------- your team and manager login ----------
do $$
declare t uuid;
begin
  if not exists (select 1 from public.teams) then
    insert into public.teams (name) values ('Sales team') returning id into t;
    insert into public.members (email, team_id, pid, role, name)
    values (lower('YOUR-EMAIL@example.com'),   -- 👉 CHANGE THIS to your email
            t, 'mgr', 'manager', 'Team manager');
  end if;
end $$;

-- invite-rep edge function reads/writes members with the service key
grant select, insert, update, delete on public.members to service_role;

-- ---------- security hardening (Jan 2027) ----------
-- Security hardening before launch (Jan 2027). Safe to run more than once.

-- 1) The server stamps every save with its own time and user, so the app can spot
--    a save made from an out-of-date screen (see src/sync.js, "conflict").
create or replace function public.records_stamp() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := clock_timestamp();
  new.updated_by := auth.uid();
  return new;
end $$;
drop trigger if exists records_stamp on public.records;
create trigger records_stamp before insert or update on public.records
  for each row execute function public.records_stamp();

-- 2) A rep's row must be about the rep: the name inside has to match the owner,
--    and a deal update has to belong to the rep who owns the deal.
create or replace function public.records_owner_check() returns trigger
language plpgsql security definer set search_path = public as $$
declare deal_owner text;
begin
  if auth.uid() is null or public.my_role() = 'manager' then return new; end if;
  if new.kind = 'opp' and coalesce(new.data ->> 'pid', new.owner) is distinct from new.owner then
    raise exception 'A deal must belong to the rep who saves it.';
  end if;
  if new.kind = 'log' and split_part(new.rkey, '|', 1) is distinct from new.owner then
    raise exception 'Numbers can only be logged for yourself.';
  end if;
  if new.kind = 'note' and nullif(split_part(new.rkey, '|', 2), '') is distinct from new.owner then
    raise exception 'Notes can only be saved for yourself.';
  end if;
  if new.kind = 'call' and (case when coalesce(new.data ->> 'pid', '') not in ('', 'mgr') then new.data ->> 'pid' else new.data ->> 'by' end) is distinct from new.owner then
    raise exception 'Calls can only be saved for yourself.';
  end if;
  if new.kind = 'oppEd' then
    select owner into deal_owner from public.records where team_id = new.team_id and kind = 'opp' and rkey = new.rkey;
    if deal_owner is not null and deal_owner is distinct from new.owner then
      raise exception 'You can only update your own deals.';
    end if;
  end if;
  return new;
end $$;
revoke execute on function public.records_owner_check() from public, anon, authenticated;
drop trigger if exists records_owner_check on public.records;
create trigger records_owner_check before insert or update on public.records
  for each row execute function public.records_owner_check();

-- 3) Remove default rights nobody uses (TRUNCATE skips the row rules).
revoke truncate, references, trigger on public.records, public.members, public.teams, public.records_history from anon, authenticated;
revoke all on public.records, public.members, public.teams, public.records_history from anon;
