-- Culture ROADmap: email alerts for new leads
-- When someone submits the pilot, certification or Coach Report form, the database tells the
-- website's Worker, which emails Travis and Jan.
--
-- Before running: in the insert line below, replace PASTE_ALERT_SECRET_HERE with the same long
-- random password you saved in Cloudflare as ALERT_SECRET. Do not save the real password in GitHub.
-- Then paste into Supabase: SQL Editor > New query > Run. Safe to run more than once.

create extension if not exists pg_net with schema extensions;

-- Private settings table. No website access: row level security is on with no policies.
create table if not exists public.alert_settings (
  id     int primary key default 1 check (id = 1),
  url    text not null,
  secret text not null
);
alter table public.alert_settings enable row level security;

insert into public.alert_settings (id, url, secret)
values (1, 'https://culture-roadmap.tlozier.workers.dev/api/lead-alert', 'PASTE_ALERT_SECRET_HERE')
on conflict (id) do update set url = excluded.url,
  -- Re-running with the placeholder keeps the password already saved.
  secret = case when excluded.secret = 'PASTE_ALERT_SECRET_HERE' then public.alert_settings.secret else excluded.secret end;

create or replace function public.send_lead_alert()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare s record;
begin
  select url, secret into s from public.alert_settings where id = 1;
  if s.url is null or s.secret = 'PASTE_ALERT_SECRET_HERE' then
    return new;
  end if;
  perform net.http_post(
    url := s.url,
    body := jsonb_build_object('table', tg_table_name, 'record', to_jsonb(new)),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-alert-secret', s.secret)
  );
  return new;
exception when others then
  -- Never block a form submission because an alert failed.
  return new;
end;
$$;

revoke all on function public.send_lead_alert() from public, anon, authenticated;

drop trigger if exists lead_alert on public.pilot_interest;
create trigger lead_alert after insert on public.pilot_interest
  for each row execute function public.send_lead_alert();

drop trigger if exists lead_alert on public.cert_interest;
create trigger lead_alert after insert on public.cert_interest
  for each row execute function public.send_lead_alert();

drop trigger if exists lead_alert on public.premium_interest;
create trigger lead_alert after insert on public.premium_interest
  for each row execute function public.send_lead_alert();
