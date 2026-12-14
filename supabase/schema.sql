-- Culture ROADmap database setup
-- Paste this whole file into Supabase: SQL Editor > New query > Run.
-- Safe to run once on a new project.

-- 1. Individual Profile results
create table if not exists public.individual_responses (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  instrument_version text not null,
  first_name         text,
  email              text not null,
  consent            boolean not null,
  marketing_opt_in   boolean not null default false,
  answers            jsonb not null,
  scores             jsonb not null,
  primary_style      text,
  blend              text,
  open_best          text,
  open_drain         text,
  source             text
);

-- 2. Organization pilot requests
create table if not exists public.pilot_interest (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  name         text not null,
  email        text not null,
  organization text not null,
  employees    text,
  message      text
);

-- 3. Tiny table the daily keep-alive job reads, so the free project is never paused
create table if not exists public.heartbeat (
  id int primary key,
  note text
);
insert into public.heartbeat (id, note) values (1, 'ok') on conflict (id) do nothing;

-- 4. Security: the website can add rows but can never read them back.
--    Only you, signed in to the Supabase dashboard, can see the data.
alter table public.individual_responses enable row level security;
alter table public.pilot_interest       enable row level security;
alter table public.heartbeat            enable row level security;

drop policy if exists "website can submit results" on public.individual_responses;
create policy "website can submit results"
  on public.individual_responses for insert to anon
  with check (
    consent = true
    and length(email) between 5 and 320
    and coalesce(length(open_best), 0)  <= 4000
    and coalesce(length(open_drain), 0) <= 4000
  );

drop policy if exists "website can submit pilot requests" on public.pilot_interest;
create policy "website can submit pilot requests"
  on public.pilot_interest for insert to anon
  with check (
    length(email) between 5 and 320
    and length(name) <= 200
    and length(organization) <= 200
    and coalesce(length(message), 0) <= 4000
  );

drop policy if exists "keep-alive can read heartbeat" on public.heartbeat;
create policy "keep-alive can read heartbeat"
  on public.heartbeat for select to anon
  using (true);

grant insert on public.individual_responses to anon;
grant insert on public.pilot_interest       to anon;
grant select on public.heartbeat            to anon;
