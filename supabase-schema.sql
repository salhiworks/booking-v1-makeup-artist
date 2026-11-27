-- =========================================================
-- Maison Lumière — Makeup Artist Booking Platform
-- Supabase schema, policies, and seed data
-- =========================================================
-- Run this once in your Supabase SQL editor.
-- =========================================================

-- Extensions
create extension if not exists "pgcrypto";

-- =========================================================
-- TABLES
-- =========================================================

create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  duration_minutes integer not null default 60,
  price numeric not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  service_id uuid not null references services(id) on delete restrict,
  appointment_date date not null,
  start_time time not null,
  end_time time not null,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists business_hours (
  id uuid primary key default gen_random_uuid(),
  weekday integer not null unique check (weekday between 0 and 6),
  is_open boolean not null default true,
  start_time time not null default '09:00',
  end_time time not null default '18:00'
);

create table if not exists blocked_dates (
  id uuid primary key default gen_random_uuid(),
  blocked_date date not null unique,
  reason text,
  created_at timestamptz not null default now()
);

create table if not exists business_settings (
  id uuid primary key default gen_random_uuid(),
  business_name text not null default 'Maison Lumière',
  business_email text not null default 'hello@maisonlumiere.studio',
  business_phone text not null default '+1 (555) 555-5555',
  business_address text not null default '123 Champagne Lane, Suite 4, Beverly Hills, CA',
  slot_interval_minutes integer not null default 30,
  booking_notice_hours integer not null default 2,
  created_at timestamptz not null default now()
);

create table if not exists admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================

alter table services         enable row level security;
alter table appointments     enable row level security;
alter table business_hours   enable row level security;
alter table blocked_dates    enable row level security;
alter table business_settings enable row level security;
alter table admin_users      enable row level security;

-- Helper: is the current user an admin?
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists(
    select 1 from public.admin_users a where a.user_id = auth.uid()
  );
$$;

-- SERVICES
drop policy if exists "services_read_public" on services;
create policy "services_read_public" on services
  for select to anon, authenticated using (true);

drop policy if exists "services_admin_all" on services;
create policy "services_admin_all" on services
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- APPOINTMENTS
-- Public can INSERT only. No public SELECT/UPDATE/DELETE.
drop policy if exists "appointments_public_insert" on appointments;
create policy "appointments_public_insert" on appointments
  for insert to anon, authenticated with check (true);

drop policy if exists "appointments_admin_all" on appointments;
create policy "appointments_admin_all" on appointments
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- BUSINESS HOURS — public can read (needed for availability), only admins can write.
drop policy if exists "business_hours_read_public" on business_hours;
create policy "business_hours_read_public" on business_hours
  for select to anon, authenticated using (true);

drop policy if exists "business_hours_admin_all" on business_hours;
create policy "business_hours_admin_all" on business_hours
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- BLOCKED DATES — public can read, admins manage.
drop policy if exists "blocked_dates_read_public" on blocked_dates;
create policy "blocked_dates_read_public" on blocked_dates
  for select to anon, authenticated using (true);

drop policy if exists "blocked_dates_admin_all" on blocked_dates;
create policy "blocked_dates_admin_all" on blocked_dates
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- BUSINESS SETTINGS — public can read, admins manage.
drop policy if exists "business_settings_read_public" on business_settings;
create policy "business_settings_read_public" on business_settings
  for select to anon, authenticated using (true);

drop policy if exists "business_settings_admin_all" on business_settings;
create policy "business_settings_admin_all" on business_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ADMIN USERS — readable by the user themselves (to check admin status), managed manually by you.
drop policy if exists "admin_users_self_select" on admin_users;
create policy "admin_users_self_select" on admin_users
  for select to authenticated using (auth.uid() = user_id);

-- =========================================================
-- SEED DATA
-- =========================================================

insert into services (name, description, duration_minutes, price, is_active)
select * from (values
  ('Soft Glam Makeup',
   'A polished daytime look with luminous skin, lifted eyes, and a perfected lip. Ideal for events, dinners, and special days.',
   60, 165, true),
  ('Full Glam Makeup',
   'Camera-ready glamour with high-impact eyes, sculpted contours, and a flawless complexion that lasts all evening.',
   90, 220, true),
  ('Bridal Makeup Trial',
   'A relaxed pre-wedding session to design and refine your bridal look — every detail tailored to your inspiration.',
   90, 195, true),
  ('Bridal Makeup Session',
   'Wedding-day makeup with on-location prep, touch-up kit, and unhurried, considered service from start to finish.',
   120, 360, true),
  ('Photoshoot Makeup',
   'Editorial-grade beauty made for studio, campaign, and lookbook photography. Skin-first and lens-tested.',
   75, 240, true),
  ('Makeup Consultation',
   'A private consultation to discuss your goals, complexion, and the looks that will photograph and wear best for you.',
   30, 75, true)
) as v(name, description, duration_minutes, price, is_active)
where not exists (select 1 from services);

insert into business_hours (weekday, is_open, start_time, end_time)
select v.* from (values
  (0, false, time '00:00', time '00:00'),
  (1, true,  time '09:00', time '19:00'),
  (2, true,  time '09:00', time '19:00'),
  (3, true,  time '09:00', time '19:00'),
  (4, true,  time '09:00', time '19:00'),
  (5, true,  time '09:00', time '19:00'),
  (6, true,  time '08:00', time '17:00')
) as v(weekday, is_open, start_time, end_time)
where not exists (select 1 from business_hours);

insert into business_settings (business_name, business_email, business_phone, business_address, slot_interval_minutes, booking_notice_hours)
select 'Maison Lumière', 'hello@maisonlumiere.studio', '+1 (555) 555-1212',
       '123 Champagne Lane, Suite 4, Beverly Hills, CA', 30, 2
where not exists (select 1 from business_settings);

-- =========================================================
-- HOW TO PROMOTE A USER TO ADMIN
-- =========================================================
-- 1. Create a user in Supabase Auth (Authentication → Users → Add user).
-- 2. Copy that user's UUID (the auth.users.id, NOT the email).
-- 3. Run:
--      insert into admin_users (user_id) values ('PASTE-USER-UUID-HERE');
-- 4. Sign in at /admin with that user's email and password.

-- =============================================================
-- API access (explicit grants). Supabase is making table access opt-in
-- for new tables; these grants work either way. Row Level Security above
-- still decides which rows each role can use. Safe to run again.
-- =============================================================
revoke all on table public.services, public.appointments, public.business_hours, public.blocked_dates, public.business_settings, public.admin_users from anon, authenticated, service_role;
grant select on table public.services, public.business_hours, public.blocked_dates, public.business_settings to anon, authenticated;
-- Visitors can send booking requests. Reading appointments is admin-only (RLS);
-- select stays granted so the booking page's availability query returns no rows instead of an error.
grant select, insert on table public.appointments to anon;
grant select, insert, update on table public.appointments to authenticated;
grant insert, update, delete on table public.services, public.business_hours, public.blocked_dates, public.business_settings to authenticated;
grant select on table public.admin_users to authenticated;
grant select, insert, update, delete on table public.services, public.appointments, public.business_hours, public.blocked_dates, public.business_settings, public.admin_users to service_role;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;
