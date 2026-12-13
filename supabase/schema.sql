create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  category text not null,
  amount numeric(12,2) not null check (amount > 0),
  type text not null check (type in ('income', 'expense')),
  transaction_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  monthly_limit numeric(12,2) not null check (monthly_limit > 0),
  month date not null,
  created_at timestamptz not null default now(),
  unique (user_id, month)
);

alter table public.transactions enable row level security;
alter table public.budgets enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.transactions to authenticated;
grant select, insert, update, delete on public.budgets to authenticated;

create policy "Users manage their own transactions"
on public.transactions for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users manage their own budgets"
on public.budgets for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
