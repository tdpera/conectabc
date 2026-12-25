import { NextResponse } from "next/server";
import { checkoutTrialEnd } from "@/lib/plan";
import { canStartCheckout, checkoutOpenFor } from "@/lib/billing";
import { serverCtx } from "@/lib/server/ctx";
import { getStripe, referralCoupon, siteUrl, stripeMode } from "@/lib/server/stripe";
import { adminClient } from "@/lib/server/supabase";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const stripe = getStripe();
  const price = process.env.STRIPE_PRICE_ID;
  if (!stripe || !price) return NextResponse.json({ error: "Pagamentos ainda não configurados." }, { status: 503 });
  const ctx = await serverCtx();
  if (!ctx.userId) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  if (!checkoutOpenFor(stripeMode(), ctx.isAdmin))
    return NextResponse.json({ error: "A assinatura pelo cartão abre em breve. Seu mês grátis já está ativo." }, { status: 403 });

  const member = await ctx.repo.getMembership(ctx.userId);
  if (!member) return NextResponse.json({ error: "Cadastre seu negócio antes de assinar." }, { status: 409 });
  const trialEnd = checkoutTrialEnd(member, ctx.now);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const db = adminClient() as any;
  const { data: row } = await db.from("subscriptions").select("*").eq("user_id", ctx.userId).maybeSingle();
  if (!canStartCheckout(row))
    return NextResponse.json({ error: "Você já tem uma assinatura. Use o botão de gerenciar pagamento." }, { status: 409 });

  let customer = row?.stripe_customer_id as string | undefined;
  if (!customer) {
    // Chave de idempotência: dois cliques seguidos não criam dois clientes no Stripe.
    const c = await stripe.customers.create(
      { email: ctx.email ?? undefined, metadata: { user_id: ctx.userId } },
      { idempotencyKey: `customer-${ctx.userId}` },
    );
    customer = c.id;
    await db.from("subscriptions").upsert({ user_id: ctx.userId, stripe_customer_id: customer, status: "incomplete" }, { onConflict: "user_id" });
  }

  // Desconto de indicação: só na primeira assinatura.
  const coupon = member.referredCode && !row?.stripe_subscription_id ? await referralCoupon(stripe) : null;

  const base = siteUrl(req);
  const params = {
    mode: "subscription" as const,
    customer,
    client_reference_id: ctx.userId,
    line_items: [{ price, quantity: 1 }],
    ...(coupon ? { discounts: [{ coupon }] } : {}),
    payment_method_collection: "always",
    locale: "pt-BR",
    subscription_data: {
      metadata: { user_id: ctx.userId },
      ...(trialEnd ? { trial_end: Math.floor(trialEnd.getTime() / 1000) } : {}),
    },
    success_url: `${base}/painel/assinatura?status=sucesso`,
    cancel_url: `${base}/painel/assinatura?status=cancelado`,
  };
  // Cartão ou Pix Automático. Se o Pix não estiver ativo na conta do Stripe, abre só com cartão em vez de falhar.
  let session;
  try {
    session = await stripe.checkout.sessions.create({ ...params, allowed_payment_method_types: ["card", "pix"] });
  } catch (e) {
    if ((e as { type?: string }).type !== "StripeInvalidRequestError") throw e;
    console.warn("[checkout] Pix indisponível, seguindo só com cartão:", (e as Error).message);
    session = await stripe.checkout.sessions.create({ ...params, allowed_payment_method_types: ["card"] });
  }
  return NextResponse.json({ url: session.url });
}
