-- Contas excluídas: só o hash SHA-256 do e-mail (nunca o e-mail), para que quem
-- exclui a conta e volta com o mesmo e-mail não ganhe um segundo mês grátis. Só o servidor acessa.
create table if not exists public.deleted_accounts (
  email_hash text primary key,
  used_founder boolean not null default false,
  deleted_at timestamptz not null default now()
);

alter table public.deleted_accounts enable row level security;
revoke all on public.deleted_accounts from public, anon, authenticated;
grant select, insert, update, delete on public.deleted_accounts to service_role;
