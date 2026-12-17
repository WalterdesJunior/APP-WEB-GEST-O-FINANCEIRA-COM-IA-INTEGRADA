-- FinControl: limite diario de mensagens no Chat IA (evita abuso e custos com a IA)
-- Como usar: Supabase > SQL Editor > New query > cole este arquivo > Run

create table if not exists public.chat_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  count integer not null default 0,
  primary key (user_id, day)
);

-- O usuario pode apenas consultar o proprio uso. Nao ha permissao para inserir,
-- alterar ou apagar direto na tabela: a contagem so muda pela funcao abaixo.
alter table public.chat_usage enable row level security;
drop policy if exists "chat_usage: dono le" on public.chat_usage;
create policy "chat_usage: dono le" on public.chat_usage
  for select using (auth.uid() = user_id);

-- Registra uma mensagem do usuario logado e devolve quantas ele ja enviou hoje.
create or replace function public.register_chat_message()
returns integer
language plpgsql
security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  total integer;
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  insert into public.chat_usage as u (user_id, day, count)
  values (uid, current_date, 1)
  on conflict (user_id, day) do update set count = u.count + 1
  returning u.count into total;

  -- limpeza: remove registros com mais de 30 dias
  delete from public.chat_usage where user_id = uid and day < current_date - 30;

  return total;
end;
$$;

revoke all on function public.register_chat_message() from public, anon;
grant execute on function public.register_chat_message() to authenticated;
