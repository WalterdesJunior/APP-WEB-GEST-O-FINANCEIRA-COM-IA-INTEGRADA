-- FinControl: marcar contas como pagas (o "OK" da planilha) e contas fixas mensais
-- Como usar: Supabase > SQL Editor > New query > cole este arquivo > Run
-- Pode ser rodado mais de uma vez sem problema.

alter table public.transactions
  add column if not exists paid boolean not null default true,
  add column if not exists recurrence text;

-- "parcela" = compra parcelada; "mensal" = conta fixa ou renda que se repete todo mes
alter table public.transactions drop constraint if exists transactions_recurrence_check;
alter table public.transactions add constraint transactions_recurrence_check check (
  recurrence is null or recurrence in ('parcela', 'mensal')
);
