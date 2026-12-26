-- Minha conta: o membro escolhe se recebe e-mails de notificação (mensagens e parcerias).
alter table public.profiles add column if not exists notify_email boolean not null default true;
