-- The Clarus School: database for the website forms and the admin panel.
-- Run once in a NEW Supabase project made only for the school (SQL Editor > paste > Run). Safe to run again.

-- 1. Who may open the admin panel -------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now()
);

create schema if not exists private;
create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
revoke all on function private.is_admin() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;

-- 2. Registrations from /admissions -----------------------------------------------
create table if not exists public.admissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference text not null unique check (reference ~ '^TCS-[A-Z0-9]{6}$'),
  academic_year text not null check (academic_year ~ '^\d{4}-\d{2}$'),
  class_applied text not null check (class_applied in ('Early Years 1','Early Years 2','Early Years 3','Primary 1','Primary 2')),
  child_name text not null check (char_length(child_name) between 2 and 80),
  date_of_birth date not null check (date_of_birth > date '2005-01-01'),
  gender text not null check (gender in ('Girl','Boy')),
  current_school text check (char_length(current_school) <= 120),
  father_name text check (char_length(father_name) <= 80),
  mother_name text check (char_length(mother_name) <= 80),
  guardian_name text check (char_length(guardian_name) <= 80),
  contact_person text not null check (contact_person in ('Father','Mother','Guardian')),
  phone text not null check (char_length(phone) between 7 and 30),
  phone_second text check (char_length(phone_second) <= 30),
  email text not null check (char_length(email) between 5 and 160),
  area text check (char_length(area) <= 160),
  message text check (char_length(message) <= 2000),
  status text not null default 'New' check (status in ('New','Contacted','Meeting booked','Offered','Confirmed','Closed')),
  staff_notes text not null default '' check (char_length(staff_notes) <= 4000),
  check (coalesce(father_name, mother_name, guardian_name) is not null)
);
create index if not exists admissions_created on public.admissions (created_at desc);

-- 3. Questions from /find-us ------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (char_length(phone) between 7 and 30),
  email text check (char_length(email) <= 160),
  topic text not null check (topic in ('Admissions','Visiting the school','Teaching at Clarus','Something else')),
  message text not null check (char_length(message) between 5 and 1500),
  status text not null default 'New' check (status in ('New','Replied','Closed')),
  staff_notes text not null default '' check (char_length(staff_notes) <= 4000)
);
create index if not exists enquiries_created on public.enquiries (created_at desc);

-- 4. Notices shown on /news -------------------------------------------------------
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  title text not null check (char_length(title) between 2 and 120),
  body text not null check (char_length(body) between 2 and 2000),
  tag text not null default 'News' check (char_length(tag) between 2 and 30),
  publish_on date not null default ((now() at time zone 'Asia/Karachi')::date),
  published boolean not null default false
);

-- 5. Rules: visitors can only send; only admins can read ----------------------------
alter table public.admins enable row level security;
alter table public.admissions enable row level security;
alter table public.enquiries enable row level security;
alter table public.notices enable row level security;

revoke all on public.admins, public.admissions, public.enquiries, public.notices from anon, authenticated;
-- visitors may fill in these columns only, never status or staff notes
grant insert (reference, academic_year, class_applied, child_name, date_of_birth, gender, current_school, father_name, mother_name, guardian_name, contact_person, phone, phone_second, email, area, message) on public.admissions to anon;
grant insert (name, phone, email, topic, message) on public.enquiries to anon;
grant select (title, body, tag, publish_on, published) on public.notices to anon;
grant select on public.admins to authenticated;
grant select, delete on public.admissions, public.enquiries to authenticated;
grant update (status, staff_notes) on public.admissions, public.enquiries to authenticated;
grant select, insert, update, delete on public.notices to authenticated;

drop policy if exists "visitors send registrations" on public.admissions;
create policy "visitors send registrations" on public.admissions for insert to anon with check (true);
drop policy if exists "visitors send questions" on public.enquiries;
create policy "visitors send questions" on public.enquiries for insert to anon with check (true);
drop policy if exists "visitors read published notices" on public.notices;
create policy "visitors read published notices" on public.notices for select to anon using (published and publish_on <= (now() at time zone 'Asia/Karachi')::date);

drop policy if exists "an admin sees their own row" on public.admins;
create policy "an admin sees their own row" on public.admins for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "admins manage registrations" on public.admissions;
create policy "admins manage registrations" on public.admissions for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "admins manage questions" on public.enquiries;
create policy "admins manage questions" on public.enquiries for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "admins manage notices" on public.notices;
create policy "admins manage notices" on public.notices for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- 6. Give someone the admin panel ---------------------------------------------------
-- First add them in Authentication > Users > Add user, then run this with their email:
-- insert into public.admins (user_id, name) select id, 'Their name' from auth.users where email = 'person@example.com';
