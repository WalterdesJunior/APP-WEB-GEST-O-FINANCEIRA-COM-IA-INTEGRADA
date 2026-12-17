-- FinControl: compras parceladas (ex.: cartao em 3x)
-- Cada parcela e uma transacao no seu mes; as parcelas da mesma compra
-- compartilham o mesmo installment_group.
-- Como usar: Supabase > SQL Editor > New query > cole este arquivo > Run

alter table public.transactions
  add column if not exists installment_group uuid,
  add column if not exists installment_number smallint,
  add column if not exists installment_total smallint;

alter table public.transactions drop constraint if exists transactions_installment_check;
alter table public.transactions add constraint transactions_installment_check check (
  (installment_group is null and installment_number is null and installment_total is null)
  or (
    installment_group is not null
    and installment_total between 2 and 72
    and installment_number between 1 and installment_total
  )
);

create index if not exists transactions_installment_group_idx
  on public.transactions (installment_group)
  where installment_group is not null;
