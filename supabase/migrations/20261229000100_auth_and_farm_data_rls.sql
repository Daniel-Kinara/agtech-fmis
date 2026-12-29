-- Supabase Auth owns credentials and verification state in auth.users.
-- This profile row stores the small amount of app-facing account information.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
do $$
declare
  policy_name text;
begin
  for policy_name in
    select p.policyname
    from pg_policies p
    where p.schemaname = 'public' and p.tablename = 'profiles'
  loop
    execute format('drop policy %I on public.profiles', policy_name);
  end loop;
end;
$$;
drop policy if exists "Users can read their profile" on public.profiles;
create policy "Users can read their profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));
drop policy if exists "Users can update their profile" on public.profiles;
create policy "Users can update their profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
grant select, update on public.profiles to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- A minimal schema for new projects. Existing tables are kept in place below;
-- only the account ownership column and row security are added to them.
create table if not exists public.fields (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  size_acres numeric,
  soil_type text,
  current_crop text,
  status text not null default 'Preparation',
  created_at timestamptz not null default now()
);

create table if not exists public.livestock (
  id uuid primary key default gen_random_uuid(),
  tag_number text not null,
  species text not null,
  breed text,
  status text,
  weight numeric,
  market_status text not null default 'available',
  created_at timestamptz not null default now()
);

create table if not exists public.crops (
  id uuid primary key default gen_random_uuid(),
  crop_name text not null,
  market_status text not null default 'available',
  created_at timestamptz not null default now()
);

create table if not exists public.crop_activities (
  id uuid primary key default gen_random_uuid(),
  field_id uuid not null,
  activity_type text not null,
  notes text,
  cost numeric not null default 0,
  activity_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.soil_health (
  id uuid primary key default gen_random_uuid(),
  field_id uuid not null,
  ph_level numeric,
  moisture_percentage integer,
  nitrogen_level text,
  phosphorus_level text,
  potassium_level text,
  notes text,
  test_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.harvests (
  id uuid primary key default gen_random_uuid(),
  field_id uuid not null,
  crop_name text not null,
  quantity numeric not null default 0,
  unit text,
  harvest_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.treatments (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid not null,
  medicine_name text not null,
  dosage text,
  reason text,
  treatment_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.mixed_farming_logs (
  id uuid primary key default gen_random_uuid(),
  type text not null,
  source_id text,
  destination_id text,
  quantity numeric not null default 0,
  unit text,
  notes text,
  log_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  asset_id text not null,
  asset_name text not null,
  asset_type text not null,
  price_ksh numeric not null,
  quantity text,
  status text not null default 'active',
  location text,
  created_at timestamptz not null default now()
);

-- RLS is enabled for all operational records. New rows inherit the signed-in
-- user's id. Existing rows stay unassigned until an owner is set explicitly.
do $$
declare
  table_name text;
  policy_name text;
begin
  foreach table_name in array array[
    'fields',
    'livestock',
    'crops',
    'crop_activities',
    'soil_health',
    'harvests',
    'treatments',
    'mixed_farming_logs',
    'marketplace_listings'
  ] loop
    execute format(
      'alter table public.%I add column if not exists owner_id uuid references auth.users (id) on delete cascade default auth.uid()',
      table_name
    );
    execute format(
      'alter table public.%I alter column owner_id set default auth.uid()',
      table_name
    );
    execute format('alter table public.%I enable row level security', table_name);
    for policy_name in
      select p.policyname
      from pg_policies p
      where p.schemaname = 'public' and p.tablename = table_name
    loop
      execute format('drop policy %I on public.%I', policy_name, table_name);
    end loop;
    execute format(
      'create policy farm_owner_access on public.%I for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()))',
      table_name
    );
    execute format(
      'grant select, insert, update, delete on public.%I to authenticated',
      table_name
    );
  end loop;
end;
$$;

-- Signed-in users can browse active listings. Only the owner can create,
-- change, or remove a listing; the farm_owner_access policy handles that.
drop policy if exists "Authenticated users can view active listings" on public.marketplace_listings;
create policy "Authenticated users can view active listings"
  on public.marketplace_listings for select to authenticated
  using (status = 'active');
