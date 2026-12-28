-- Admissions form storage. Run in the school's own Supabase project, then put the
-- project URL and publishable key in SAVE at the top of js/admissions.js.
-- The website can only ADD a registration. Nobody can read them with the public key.
create table public.admissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new',
  reference text not null unique check (reference ~ '^TCS-[A-Z2-9]{6}$'),
  academic_year text not null check (academic_year = '2027-28'),
  class_applied text not null check (class_applied in ('Early Years 1','Early Years 2','Early Years 3','Primary 1','Primary 2')),
  child_name text not null check (char_length(child_name) between 2 and 80),
  date_of_birth date not null,
  gender text not null check (gender in ('Girl','Boy')),
  current_school text check (char_length(current_school) <= 100),
  father_name text check (char_length(father_name) <= 80),
  mother_name text check (char_length(mother_name) <= 80),
  guardian_name text check (char_length(guardian_name) <= 80),
  contact_person text not null check (contact_person in ('Father','Mother','Guardian')),
  phone text not null check (char_length(phone) between 8 and 20),
  phone_second text check (char_length(phone_second) <= 20),
  email text not null check (char_length(email) between 5 and 120),
  area text check (char_length(area) <= 100),
  message text check (char_length(message) <= 600),
  check (coalesce(father_name, mother_name, guardian_name) is not null)
);
alter table public.admissions enable row level security;
revoke all on public.admissions from anon, authenticated;
grant insert (reference, academic_year, class_applied, child_name, date_of_birth, gender, current_school, father_name, mother_name, guardian_name, contact_person, phone, phone_second, email, area, message) on public.admissions to anon;
create policy "website can add a registration" on public.admissions for insert to anon with check (true);
