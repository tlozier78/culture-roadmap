-- Culture ROADmap: Organization Assessment additions
-- Paste into Supabase: SQL Editor > New query > Run. Safe to run more than once.

-- 1. One row per organization survey. JJI adds these in the Table Editor.
create table if not exists public.org_campaigns (
  code        text primary key,              -- goes in the survey link, e.g. acme-2027
  org_name    text not null,
  groups      text[] not null default '{}',  -- optional, e.g. {"Leadership","Clinical","Operations"}
  is_open     boolean not null default true,
  created_at  timestamptz not null default now()
);

-- 2. Anonymous employee answers
create table if not exists public.org_responses (
  id                  uuid primary key default gen_random_uuid(),
  created_at          timestamptz not null default now(),
  campaign_code       text not null references public.org_campaigns(code),
  instrument_version  text not null,
  grp                 text,
  answers             jsonb not null,
  scores              jsonb not null,
  open_results        text,
  open_behaviors      text,
  open_accelerators   text,
  open_decelerators   text,
  open_desired        text
);

-- 3. Lookups the website may call, without being able to list campaigns
create or replace function public.get_campaign(p_code text)
returns table (org_name text, groups text[], is_open boolean)
language sql stable security definer set search_path = public
as $$ select org_name, groups, is_open from public.org_campaigns where code = p_code $$;

create or replace function public.campaign_is_open(p_code text)
returns boolean
language sql stable security definer set search_path = public
as $$ select coalesce((select is_open from public.org_campaigns where code = p_code), false) $$;

revoke all on function public.get_campaign(text)     from public;
revoke all on function public.campaign_is_open(text) from public;
grant execute on function public.get_campaign(text)     to anon;
grant execute on function public.campaign_is_open(text) to anon;

-- 4. Security: the website can submit answers to an open campaign and nothing else
alter table public.org_campaigns enable row level security;
alter table public.org_responses enable row level security;

drop policy if exists "website can submit org answers" on public.org_responses;
create policy "website can submit org answers"
  on public.org_responses for insert to anon
  with check (
    public.campaign_is_open(campaign_code)
    and coalesce(length(grp), 0) <= 100
    and coalesce(length(open_results), 0)      <= 4000
    and coalesce(length(open_behaviors), 0)    <= 4000
    and coalesce(length(open_accelerators), 0) <= 4000
    and coalesce(length(open_decelerators), 0) <= 4000
    and coalesce(length(open_desired), 0)      <= 4000
  );

grant insert on public.org_responses to anon;

-- 5. A test campaign so you can try the survey right away (close it later)
insert into public.org_campaigns (code, org_name, groups)
values ('jji-test', 'Jordan Johnson, Inc. (test)', '{"Leadership","Staff"}')
on conflict (code) do nothing;
