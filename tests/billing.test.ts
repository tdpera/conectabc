import { describe, expect, it } from "vitest";
import { canStartCheckout, shouldStoreSubscription } from "@/lib/billing";

describe("checkout", () => {
  it("permite quando não há assinatura (inclusive cliente criado sem assinatura)", () => {
    expect(canStartCheckout(null)).toBe(true);
    expect(canStartCheckout({ stripe_subscription_id: null, status: "incomplete" })).toBe(true);
  });
  it("permite depois que a assinatura anterior acabou", () => {
    expect(canStartCheckout({ stripe_subscription_id: "sub_1", status: "canceled" })).toBe(true);
    expect(canStartCheckout({ stripe_subscription_id: "sub_1", status: "incomplete_expired" })).toBe(true);
  });
  it("bloqueia enquanto existe assinatura viva ou com problema (resolve no portal)", () => {
    for (const status of ["active", "trialing", "past_due", "unpaid", "paused", "incomplete"])
      expect(canStartCheckout({ stripe_subscription_id: "sub_1", status })).toBe(false);
  });
});

describe("webhook fora de ordem", () => {
  it("grava quando não há nada salvo ou é a mesma assinatura", () => {
    expect(shouldStoreSubscription(null, { id: "sub_new", created: 200 })).toBe(true);
    expect(shouldStoreSubscription({ id: "sub_a", created: 100 }, { id: "sub_a", created: 100 })).toBe(true);
  });
  it("grava a assinatura mais nova por cima da antiga", () => {
    expect(shouldStoreSubscription({ id: "sub_old", created: 100 }, { id: "sub_new", created: 200 })).toBe(true);
  });
  it("ignora evento atrasado de uma assinatura antiga", () => {
    expect(shouldStoreSubscription({ id: "sub_new", created: 200 }, { id: "sub_old", created: 100 })).toBe(false);
  });
});

import { checkoutOpenFor } from "@/lib/billing";
describe("checkout por modo do Stripe", () => {
  it("live: aberto para todos", () => {
    expect(checkoutOpenFor("live", false)).toBe(true);
    expect(checkoutOpenFor("live", true)).toBe(true);
  });
  it("teste (sandbox): só administradores", () => {
    expect(checkoutOpenFor("test", true)).toBe(true);
    expect(checkoutOpenFor("test", false)).toBe(false);
  });
  it("sem chave: fechado", () => expect(checkoutOpenFor("unset", true)).toBe(false));
});
