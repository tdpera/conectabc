/**
 * Notificações por e-mail: os eventos (emitidos pelas regras em lib/core.ts) e os textos.
 * Sem rede aqui: o envio fica em lib/server/notify.ts.
 */
import { partnershipType } from "./categories";
import type { PartnershipType } from "./types";

export type NotifyEvent =
  | { kind: "message"; recipientId: string; fromBusiness: { id: string; name: string }; preview: string }
  | { kind: "proposal"; recipientId: string; fromBusiness: { id: string; name: string }; type: PartnershipType }
  | { kind: "accepted"; recipientId: string; fromBusiness: { id: string; name: string }; type: PartnershipType };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Prévia curta da mensagem, sem quebras de linha. */
export function preview(body: string, max = 140): string {
  const flat = body.replace(/\s+/g, " ").trim();
  return flat.length > max ? flat.slice(0, max - 1).trimEnd() + "…" : flat;
}

/** Ainda pode enviar hoje? (teto diário para não estourar o plano grátis do provedor de e-mail) */
export function underDailyCap(sentLast24h: number, cap: number): boolean {
  return cap > 0 && sentLast24h < cap;
}

export function buildEmail(ev: NotifyEvent, site: string): { subject: string; html: string; text: string } {
  const name = ev.fromBusiness.name;
  let subject: string, lead: string, quote = "", cta: string, path: string;
  if (ev.kind === "message") {
    subject = `Nova mensagem de ${name} no AtlasBC`;
    lead = `<strong>${esc(name)}</strong> te mandou uma mensagem:`;
    quote = ev.preview;
    cta = "Responder";
    path = `/painel/conversas/${ev.fromBusiness.id}`;
  } else if (ev.kind === "proposal") {
    const t = partnershipType(ev.type);
    subject = `${name} propôs uma parceria no AtlasBC`;
    lead = `<strong>${esc(name)}</strong> propôs uma parceria do tipo <strong>${esc(t.label)}</strong> com o seu negócio.`;
    cta = "Ver proposta";
    path = "/painel/parcerias";
  } else {
    const t = partnershipType(ev.type);
    subject = `${name} aceitou sua proposta de parceria`;
    lead = `Boa notícia: <strong>${esc(name)}</strong> aceitou sua proposta de <strong>${esc(t.label)}</strong>. Combine os detalhes pelo chat.`;
    cta = "Abrir conversa";
    path = `/painel/conversas/${ev.fromBusiness.id}`;
  }
  const url = site.replace(/\/$/, "") + path;
  const prefs = site.replace(/\/$/, "") + "/painel/conta";
  const html = `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#f5fbfa;font-family:Arial,Helvetica,sans-serif;color:#062a33">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;padding:28px">
<tr><td style="font-size:20px;font-weight:800;letter-spacing:-0.5px">Atlas<span style="color:#ff7a59">BC</span></td></tr>
<tr><td style="padding-top:18px;font-size:16px;line-height:1.5">${lead}</td></tr>
${quote ? `<tr><td style="padding-top:12px"><div style="background:#eef7f6;border-radius:12px;padding:12px 14px;font-size:15px;line-height:1.45;color:#3c5a61">“${esc(quote)}”</div></td></tr>` : ""}
<tr><td style="padding-top:22px"><a href="${esc(url)}" style="display:inline-block;background:#0f8b8d;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:999px">${cta}</a></td></tr>
<tr><td style="padding-top:26px;font-size:12px;line-height:1.5;color:#7b9399">Você recebe este e-mail porque é membro do AtlasBC, a rede de negócios de Balneário Camboriú. Para parar de receber, desligue em <a href="${esc(prefs)}" style="color:#7b9399">Minha conta</a>.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `${lead.replace(/<[^>]+>/g, "")}${quote ? `\n\n"${quote}"` : ""}\n\n${cta}: ${url}\n\n—\nVocê recebe este e-mail porque é membro do AtlasBC. Para parar de receber: ${prefs}`;
  return { subject, html, text };
}
