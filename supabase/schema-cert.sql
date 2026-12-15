-- Culture ROADmap: facilitator certification interest list
-- Paste into Supabase: SQL Editor > New query > Run. Safe to run more than once.

create table if not exists public.cert_interest (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  name         text not null,
  email        text not null,
  organization text,
  role         text,
  path         text,
  message      text
);

alter table public.cert_interest enable row level security;

drop policy if exists "website can submit certification interest" on public.cert_interest;
create policy "website can submit certification interest"
  on public.cert_interest for insert to anon
  with check (
    length(email) between 5 and 320
    and length(name) <= 200
    and coalesce(length(organization), 0) <= 200
    and coalesce(length(role), 0) <= 60
    and coalesce(length(path), 0) <= 60
    and coalesce(length(message), 0) <= 4000
  );

grant insert on public.cert_interest to anon;
