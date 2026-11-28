-- VYORA target schema (Supabase / PostgreSQL). Normalized, RLS on every user table.
-- This is the full-product schema from the spec. The current web app uses supabase/schema.sql (a smaller subset).
-- Not yet applied to any database.

create extension if not exists pgcrypto;

create table user_profiles (
  user_id uuid primary key references auth.users on delete cascade,
  display_name text, birth_date date, sex text check (sex in ('male','female')),
  height_cm numeric check (height_cm between 100 and 250),
  units text not null default 'metric', language text not null default 'ar',
  activity_level text, experience text, flags jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table user_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  goal_kind text not null, rate text, target_weight_kg numeric, target_body_fat numeric,
  calorie_target int, protein_g int, carbs_g int, fat_g int, water_ml int, weekly_workouts int,
  calc_settings jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create table food_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users on delete cascade, -- null = shared catalog row
  source text not null check (source in ('usda','open_food_facts','curated','user')),
  source_ref text, category text not null, name_en text, name_ar text, brand text, barcode text,
  serving_g numeric, serving_label text, kcal numeric, protein_g numeric, carbs_g numeric, fat_g numeric,
  fiber_g numeric, sugar_g numeric, sodium_mg numeric,
  is_estimate boolean not null default false, license_note text
);
create table meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  eaten_on date not null, meal_type text not null, name text, created_at timestamptz not null default now()
);
create table meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references meals on delete cascade,
  food_id uuid references food_items, name text not null, quantity numeric not null, unit text not null,
  grams numeric, kcal numeric, protein_g numeric, carbs_g numeric, fat_g numeric
);
create table recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade, name text not null, servings numeric not null default 1
);
create table recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references recipes on delete cascade,
  food_id uuid references food_items, name text not null, quantity numeric not null, unit text not null, grams numeric
);
create table exercises (
  id text primary key, name_en text not null, name_ar text not null,
  primary_muscles text[] not null, secondary_muscles text[] not null default '{}',
  equipment text not null, kind text not null, difficulty text not null,
  instructions jsonb not null, safety_notes jsonb, common_mistakes jsonb, media_ref text, media_license text,
  alternatives text[] not null default '{}', tags text[] not null default '{}'
);
create table workout_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade, -- null = built-in
  name text not null, kind text, notes text, scheduled_days int[]
);
create table workout_template_exercises (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references workout_templates on delete cascade,
  exercise_id text not null references exercises, position int not null,
  sets int, reps int, target_weight_kg numeric, rest_s int, notes text
);
create table workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  template_id uuid references workout_templates, title text, started_at timestamptz not null, ended_at timestamptz,
  notes text, est_kcal int
);
create table workout_sets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references workout_sessions on delete cascade,
  exercise_id text not null references exercises, set_no int not null, reps int, weight_kg numeric, done boolean not null default false
);
create table cardio_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  activity text not null, started_at timestamptz not null, duration_s int not null, distance_m numeric,
  incline_pct numeric, avg_hr int, est_kcal int, notes text
);
create table weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade, recorded_on date not null, weight_kg numeric not null,
  unique (user_id, recorded_on)
);
create table body_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade, recorded_on date not null, site text not null, value_cm numeric not null,
  unique (user_id, recorded_on, site)
);
create table water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade, logged_at timestamptz not null default now(), amount_ml int not null
);
create table heart_rate_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade, recorded_at timestamptz not null, bpm int not null,
  kind text not null check (kind in ('resting','workout','max')), source text not null
);
create table progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade, storage_path text not null, recorded_at timestamptz not null default now()
);
create table user_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade, subscription_type text not null,
  status text not null, started_at timestamptz, expires_at timestamptz, play_purchase_token_hash text
);
create table ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade, feature text not null, used_on date not null default current_date,
  request_count int not null default 0, usage_units int not null default 0, cost_estimate_usd numeric not null default 0,
  unique (user_id, feature, used_on)
);

-- Row Level Security: users reach only their own rows. Catalog tables are read-only for clients.
do $$
declare t text;
begin
  foreach t in array array['user_goals','meals','recipes','workout_sessions','cardio_sessions','weight_logs','body_measurements','water_logs','heart_rate_logs','progress_photos','ai_usage'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "own rows" on %I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;
alter table user_profiles enable row level security;
create policy "own profile" on user_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
alter table user_subscriptions enable row level security;
create policy "read own subscription" on user_subscriptions for select using (auth.uid() = user_id); -- writes: server only
alter table food_items enable row level security;
create policy "read catalog and own" on food_items for select using (owner_id is null or owner_id = auth.uid());
create policy "write own foods" on food_items for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
alter table exercises enable row level security;
create policy "read exercises" on exercises for select using (true);
alter table workout_templates enable row level security;
create policy "read built-in and own" on workout_templates for select using (user_id is null or user_id = auth.uid());
create policy "write own templates" on workout_templates for all using (user_id = auth.uid()) with check (user_id = auth.uid());
alter table meal_items enable row level security;
create policy "own meal items" on meal_items for all using (exists (select 1 from meals m where m.id = meal_id and m.user_id = auth.uid())) with check (exists (select 1 from meals m where m.id = meal_id and m.user_id = auth.uid()));
alter table recipe_ingredients enable row level security;
create policy "own ingredients" on recipe_ingredients for all using (exists (select 1 from recipes r where r.id = recipe_id and r.user_id = auth.uid())) with check (exists (select 1 from recipes r where r.id = recipe_id and r.user_id = auth.uid()));
alter table workout_template_exercises enable row level security;
create policy "template exercises" on workout_template_exercises for all using (exists (select 1 from workout_templates w where w.id = template_id and (w.user_id = auth.uid() or w.user_id is null)));
alter table workout_sets enable row level security;
create policy "own sets" on workout_sets for all using (exists (select 1 from workout_sessions s where s.id = session_id and s.user_id = auth.uid())) with check (exists (select 1 from workout_sessions s where s.id = session_id and s.user_id = auth.uid()));
alter table recipe_ingredients force row level security;
-- Storage: bucket "progress-photos", private, path "<user_id>/<file>", policy: (storage.foldername(name))[1] = auth.uid()::text
