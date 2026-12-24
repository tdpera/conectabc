-- Registro dos e-mails de notificação enviados (para o teto diário). Só o servidor acessa.
create table if not exists public.notification_log (
  id bigserial primary key,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('message', 'proposal', 'accepted')),
  sent_at timestamptz not null default now()
);
create index if not exists notification_log_sent_at_idx on public.notification_log (sent_at desc);

alter table public.notification_log enable row level security;
revoke all on public.notification_log from public, anon, authenticated;
grant select, insert, delete on public.notification_log to service_role;
grant usage, select on sequence public.notification_log_id_seq to service_role;
