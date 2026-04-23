create extension if not exists pgcrypto;

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  school_year text,
  monthly_income numeric default 0,
  goal_name text default 'Emergency fund',
  goal_target numeric default 0,
  created_at timestamptz default now()
);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  name text not null,
  budgeted numeric not null default 0,
  created_at timestamptz default now()
);

create table if not exists recurring_expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  label text not null,
  category text not null,
  amount numeric not null default 0,
  created_at timestamptz default now()
);

create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  label text not null,
  category text not null,
  amount numeric not null default 0,
  created_at timestamptz default now()
);

create table if not exists semester_plans (
  user_id uuid primary key references profiles(id) on delete cascade,
  tuition numeric not null default 0,
  books numeric not null default 0,
  move_in numeric not null default 0,
  income_change numeric not null default 0,
  updated_at timestamptz default now()
);

alter table profiles enable row level security;
alter table categories enable row level security;
alter table recurring_expenses enable row level security;
alter table transactions enable row level security;
alter table semester_plans enable row level security;

drop policy if exists "profiles_select_own" on profiles;
drop policy if exists "profiles_insert_own" on profiles;
drop policy if exists "profiles_update_own" on profiles;
drop policy if exists "categories_manage_own" on categories;
drop policy if exists "recurring_manage_own" on recurring_expenses;
drop policy if exists "transactions_manage_own" on transactions;
drop policy if exists "semester_manage_own" on semester_plans;

create policy "profiles_select_own" on profiles
for select using (auth.uid() = id);

create policy "profiles_insert_own" on profiles
for insert with check (auth.uid() = id);

create policy "profiles_update_own" on profiles
for update using (auth.uid() = id);

create policy "categories_manage_own" on categories
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "recurring_manage_own" on recurring_expenses
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "transactions_manage_own" on transactions
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "semester_manage_own" on semester_plans
for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
