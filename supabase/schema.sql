-- PULSE schema. Run once in Supabase > SQL Editor.
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  sex text, age int, height_cm numeric, weight_kg numeric, body_fat numeric,
  activity numeric, goal text, lang text, updated_at timestamptz default now()
);
create table if not exists days (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  date date not null,
  weight_kg numeric, sleep_h numeric, resting_hr int, steps int,
  burned_kcal int, water_ml int, workout_note text,
  unique (user_id, date)
);
create table if not exists foods (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  date date not null, name text not null,
  kcal int default 0, protein_g numeric default 0, carbs_g numeric default 0, fat_g numeric default 0,
  created_at timestamptz default now()
);
create table if not exists workouts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  date date not null, name text not null, minutes int default 0, kcal int default 0,
  created_at timestamptz default now()
);
alter table profiles enable row level security;
alter table days enable row level security;
alter table foods enable row level security;
alter table workouts enable row level security;
create policy "own profile" on profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "own days" on days for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own foods" on foods for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own workouts" on workouts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- VYORA additions (safe to run on an existing PULSE database)
alter table profiles add column if not exists name text;
alter table profiles add column if not exists dob date;
alter table profiles add column if not exists goal_kind text;
alter table profiles add column if not exists units text default 'metric';
alter table profiles add column if not exists prefs jsonb default '{}'::jsonb;
alter table days add column if not exists measures jsonb;
