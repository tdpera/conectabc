import { NextResponse } from "next/server";
import { emailHash } from "@/lib/account";
import { canStartCheckout } from "@/lib/billing";
import { serverCtx } from "@/lib/server/ctx";
import { forgetEntitlement } from "@/lib/server/entitlement";
import { getStripe } from "@/lib/server/stripe";
import { adminClient, serverConfigured } from "@/lib/server/supabase";

export const dynamic = "force-dynamic";

/** Exclui a conta de quem está logado e todos os dados ligados a ela (cascata no banco). */
export async function POST() {
  if (!serverConfigured()) return NextResponse.json({ error: "Servidor sem Supabase configurado." }, { status: 503 });
  const ctx = await serverCtx();
  if (!ctx.userId) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  const uid = ctx.userId;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = adminClient() as any;

  // 1) Nenhuma cobrança depois da exclusão: cancela a assinatura agora. Se falhar, não exclui.
  const { data: sub } = await db.from("subscriptions").select("stripe_subscription_id, status").eq("user_id", uid).maybeSingle();
  if (sub?.stripe_subscription_id && !canStartCheckout(sub)) {
    const stripe = getStripe();
    if (!stripe) return NextResponse.json({ error: "Não foi possível cancelar sua assinatura agora. Tente de novo em instantes." }, { status: 503 });
    try {
      await stripe.subscriptions.cancel(sub.stripe_subscription_id);
    } catch (e) {
      if ((e as { code?: string }).code !== "resource_missing") {
        console.error("[account:delete] cancelamento", e);
        return NextResponse.json({ error: "Não foi possível cancelar sua assinatura agora. Tente de novo em instantes." }, { status: 502 });
      }
    }
  }

  // 2) Registro mínimo (hash do e-mail) para não repetir o mês grátis. Melhor esforço.
  if (ctx.email) {
    const member = await ctx.repo.getMembership(uid).catch(() => null);
    const { error } = await db.from("deleted_accounts").upsert(
      { email_hash: await emailHash(ctx.email), used_founder: member?.founderNumber != null, deleted_at: new Date().toISOString() },
      { onConflict: "email_hash" },
    );
    if (error) console.warn("[account:delete] deleted_accounts:", error.message);
  }

  // 3) Exclui o login; o banco apaga perfil, negócio, conversas, parcerias, assinatura e vaga.
  const { error } = await db.auth.admin.deleteUser(uid);
  if (error) {
    console.error("[account:delete]", error);
    return NextResponse.json({ error: "Não foi possível excluir a conta agora. Tente de novo ou fale com a gente." }, { status: 500 });
  }
  forgetEntitlement(uid);
  return NextResponse.json({ deleted: true });
}
