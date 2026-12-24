/**
 * Regras de cobrança que não dependem do Stripe nem do banco (testáveis isoladamente).
 */

/** Status de assinatura que ainda "existem" no Stripe: não dá para abrir outra por cima. */
const LIVE_STATUSES = new Set(["active", "trialing", "past_due", "unpaid", "paused", "incomplete"]);

/**
 * Pode abrir um novo checkout? Só se não houver assinatura, ou se a anterior já acabou
 * (cancelada ou expirada sem pagamento). Assinatura com problema se resolve no portal.
 */
export function canStartCheckout(row: { stripe_subscription_id?: string | null; status?: string | null } | null): boolean {
  if (!row?.stripe_subscription_id) return true;
  return !LIVE_STATUSES.has(String(row.status ?? ""));
}

/**
 * O webhook deve gravar esta assinatura por cima da que está salva?
 * Eventos do Stripe podem chegar fora de ordem: um evento atrasado de uma assinatura
 * antiga não pode substituir a assinatura mais nova do mesmo usuário.
 */
export function shouldStoreSubscription(
  stored: { id: string; created: number } | null,
  incoming: { id: string; created: number },
): boolean {
  if (!stored || stored.id === incoming.id) return true;
  return incoming.created >= stored.created;
}

/**
 * Checkout aberto para quem? Com as chaves de teste do Stripe (sandbox), um cartão real
 * seria recusado: só administradores testam. Com as chaves live, abre para todos.
 */
export function checkoutOpenFor(mode: "test" | "live" | "unset", isAdmin: boolean): boolean {
  return mode === "live" || (mode === "test" && isAdmin);
}
