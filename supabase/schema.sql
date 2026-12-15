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
  kind text not null check (kind in ('opp', 'oppEd', 'log', 'setting')),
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
  using (team_id = public.my_team());
drop policy if exists "records: write" on public.records;
create policy "records: write" on public.records for insert to authenticated
  with check (team_id = public.my_team() and (public.my_role() = 'manager' or (kind in ('opp', 'oppEd', 'log') and owner = public.my_pid())));
drop policy if exists "records: update" on public.records;
create policy "records: update" on public.records for update to authenticated
  using (team_id = public.my_team() and (public.my_role() = 'manager' or (kind in ('opp', 'oppEd', 'log') and owner = public.my_pid())))
  with check (team_id = public.my_team() and (public.my_role() = 'manager' or (kind in ('opp', 'oppEd', 'log') and owner = public.my_pid())));
drop policy if exists "records: delete" on public.records;
create policy "records: delete" on public.records for delete to authenticated
  using (team_id = public.my_team() and (public.my_role() = 'manager' or (kind in ('opp', 'oppEd', 'log') and owner = public.my_pid())));

grant select on public.teams to authenticated;
grant select, insert, update, delete on public.members, public.records to authenticated;
revoke all on public.teams, public.members, public.records from anon;

-- ---------- live updates between teammates ----------
alter table public.records replica identity full;
do $$ begin
  alter publication supabase_realtime add table public.records;
exception when duplicate_object then null; end $$;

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
