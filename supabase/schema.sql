-- Kantong database schema.
-- Paste this whole file into the Supabase SQL Editor and press Run.

create table if not exists public.expenses (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  amount     bigint not null check (amount > 0),
  category   text not null,
  note       text not null default '',
  spent_on   date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.budgets (
  user_id  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category text not null,
  amount   bigint not null check (amount >= 0),
  primary key (user_id, category)
);

create table if not exists public.goals (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name          text not null,
  target_amount bigint not null check (target_amount > 0),
  saved_amount  bigint not null default 0 check (saved_amount >= 0),
  deadline      date,
  created_at    timestamptz not null default now()
);

create index if not exists expenses_user_date_idx on public.expenses (user_id, spent_on desc);

-- Row Level Security: every user can only see and change their own rows.
alter table public.expenses enable row level security;
alter table public.budgets  enable row level security;
alter table public.goals    enable row level security;

drop policy if exists "Own expenses" on public.expenses;
create policy "Own expenses" on public.expenses
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Own budgets" on public.budgets;
create policy "Own budgets" on public.budgets
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "Own goals" on public.goals;
create policy "Own goals" on public.goals
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
