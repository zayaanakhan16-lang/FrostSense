-- FrostSense schema for Supabase
-- Run in the SQL editor, then enable Realtime for hazard_reports.
-- Report types: extreme_cold, frostbite, car_snowed, car_accident,
-- ice_breaking, downed_line, roof_collapse, flood, other (plus legacy values).

create extension if not exists pgcrypto;

create table if not exists public.hazard_reports (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  description text,
  latitude float8 not null check (latitude between -90 and 90),
  longitude float8 not null check (longitude between -180 and 180),
  confidence text not null default 'reported'
    check (confidence in ('reported', 'verified', 'confirmed')),
  ai_verification jsonb,
  status text not null default 'active'
    check (status in ('active', 'rejected', 'resolved')),
  photo_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.watched_areas (
  id uuid primary key default gen_random_uuid(),
  center_lat float8 not null check (center_lat between -90 and 90),
  center_lng float8 not null check (center_lng between -180 and 180),
  radius_km float8 not null default 5 check (radius_km between 1 and 50),
  label text,
  push_subscription jsonb,
  created_at timestamptz not null default now()
);

create index if not exists hazard_reports_status_created_idx
  on public.hazard_reports (status, created_at desc);

alter table public.hazard_reports enable row level security;
alter table public.watched_areas enable row level security;

-- Anyone may read active reports. Rejected and resolved rows stay private.
drop policy if exists "Public read active reports" on public.hazard_reports;
create policy "Public read active reports"
  on public.hazard_reports for select
  using (status = 'active');

-- Anonymous submissions are allowed, but they cannot claim Confirmed status.
drop policy if exists "Public submit reports" on public.hazard_reports;
create policy "Public submit reports"
  on public.hazard_reports for insert
  with check (
    status in ('active', 'rejected')
    and confidence in ('reported', 'verified')
  );

-- Community members can close an active report, but cannot edit its content.
revoke update on public.hazard_reports from anon, authenticated;
grant update (status) on public.hazard_reports to anon, authenticated;

drop policy if exists "Public resolve active reports" on public.hazard_reports;
create policy "Public resolve active reports"
  on public.hazard_reports for update
  using (status = 'active')
  with check (status = 'resolved');

-- Watch subscriptions are write-only for the public. The notify-watch
-- function reads them with the service role.
drop policy if exists "Public create watch areas" on public.watched_areas;
create policy "Public create watch areas"
  on public.watched_areas for insert
  with check (radius_km between 1 and 50);

-- Realtime for new and updated reports.
do $$
begin
  alter publication supabase_realtime add table public.hazard_reports;
exception
  when duplicate_object then null;
end $$;

-- Photo bucket used by the report modal.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'report-photos',
  'report-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "Public read report photos" on storage.objects;
create policy "Public read report photos"
  on storage.objects for select
  using (bucket_id = 'report-photos');

drop policy if exists "Public upload report photos" on storage.objects;
create policy "Public upload report photos"
  on storage.objects for insert
  with check (bucket_id = 'report-photos');
