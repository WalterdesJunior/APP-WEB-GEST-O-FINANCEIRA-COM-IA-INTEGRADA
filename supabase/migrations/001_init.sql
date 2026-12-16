-- FinControl: estrutura do banco de dados (Supabase / PostgreSQL)
-- Como usar: Supabase > SQL Editor > New query > cole este arquivo > Run

-- Perfil do usuario (criado automaticamente no cadastro)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  created_at timestamptz not null default now()
);

-- Transacoes (entradas e saidas)
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  description text not null check (char_length(description) between 1 and 200),
  amount numeric(14, 2) not null check (amount > 0),
  type text not null check (type in ('income', 'expense')),
  category text not null,
  date date not null,
  created_at timestamptz not null default now()
);
create index if not exists transactions_user_date_idx on public.transactions (user_id, date desc);

-- Metas financeiras
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  target_amount numeric(14, 2) not null check (target_amount > 0),
  current_amount numeric(14, 2) not null default 0 check (current_amount >= 0),
  deadline date not null,
  created_at timestamptz not null default now()
);
create index if not exists goals_user_idx on public.goals (user_id);

-- Seguranca: cada usuario so ve e altera os proprios dados
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.goals enable row level security;

drop policy if exists "profiles: dono le" on public.profiles;
create policy "profiles: dono le" on public.profiles
  for select using (auth.uid() = id);
drop policy if exists "profiles: dono atualiza" on public.profiles;
create policy "profiles: dono atualiza" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "transactions: dono acessa" on public.transactions;
create policy "transactions: dono acessa" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "goals: dono acessa" on public.goals;
create policy "goals: dono acessa" on public.goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Deposito em meta de forma atomica (evita perder valores com dois aparelhos ao mesmo tempo)
drop function if exists public.deposit_to_goal(uuid, numeric);
create function public.deposit_to_goal(goal_id uuid, value numeric)
returns setof public.goals
language sql
security invoker
as $$
  update public.goals
     set current_amount = current_amount + value
   where id = goal_id and user_id = auth.uid() and value > 0
  returning *;
$$;

-- Cria o perfil automaticamente quando alguem se cadastra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Sincronizacao em tempo real entre PC e celular
do $$
begin
  begin
    alter publication supabase_realtime add table public.transactions;
  exception when duplicate_object then null;
  end;
  begin
    alter publication supabase_realtime add table public.goals;
  exception when duplicate_object then null;
  end;
end $$;
