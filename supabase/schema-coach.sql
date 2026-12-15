-- Culture ROADmap: Coach Report interest list
-- Paste into Supabase: SQL Editor > New query > Run. Safe to run more than once.

create table if not exists public.premium_interest (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  email          text not null,
  response_id    uuid,
  primary_style  text
);

alter table public.premium_interest enable row level security;

drop policy if exists "website can submit coach report interest" on public.premium_interest;
create policy "website can submit coach report interest"
  on public.premium_interest for insert to anon
  with check (length(email) between 5 and 320 and coalesce(length(primary_style), 0) <= 40);

grant insert on public.premium_interest to anon;
