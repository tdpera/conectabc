import "server-only";
import { buildEmail, underDailyCap, type NotifyEvent } from "../notifications";
import { siteUrl } from "./stripe";
import { publicEmail } from "../company";
import { adminClient } from "./supabase";

/** Notificações por e-mail (Resend). Sem RESEND_API_KEY, nada é enviado e nada quebra. */
export function notificationsEnabled() {
  return !!process.env.RESEND_API_KEY;
}

const cap = () => {
  const n = Number(process.env.NOTIFY_DAILY_CAP ?? 50);
  return Number.isFinite(n) ? n : 50;
};

export async function sendNotification(ev: NotifyEvent): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = adminClient() as any;

  const since = new Date(Date.now() - 86400_000).toISOString();
  const { count, error: countErr } = await db.from("notification_log").select("id", { count: "exact", head: true }).gte("sent_at", since);
  if (countErr) throw new Error(`notification_log: ${countErr.message}`); // migração 0006 ainda não aplicada
  if (!underDailyCap(count ?? 0, cap())) return;

  // select("*"): funciona mesmo antes da migração 0008 (sem a coluna, vale "sim").
  const { data: profile } = await db.from("profiles").select("*").eq("id", ev.recipientId).maybeSingle();
  const to = profile?.email as string | undefined;
  if (!to || profile?.notify_email === false) return;

  const { subject, html, text } = buildEmail(ev, siteUrl());
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    // Respostas vão para o e-mail público de contato (o remetente do domínio não tem caixa de entrada).
    body: JSON.stringify({ from: process.env.NOTIFY_FROM || "AtlasBC <contato@atlasbc.com.br>", to: [to], reply_to: publicEmail() ?? undefined, subject, html, text }),
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
  await db.from("notification_log").insert({ recipient_id: ev.recipientId, kind: ev.kind });
}
