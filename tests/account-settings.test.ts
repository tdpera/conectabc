import { describe, expect, it } from "vitest";
import * as core from "@/lib/core";
import { buildEmail } from "@/lib/notifications";
import { RuleError } from "@/lib/rules";
import type { Membership, Profile } from "@/lib/types";
import { biz, memoryRepo } from "./memory-repo";

const NOW = new Date("2026-12-26T12:00:00Z");
const profile = (id: string): Profile => ({ id, email: `${id}@teste.com`, name: `Pessoa ${id}`, isAdmin: false, createdAt: NOW.toISOString() });
const member = (userId: string, i: number): Membership => ({ userId, freeUntil: "2027-01-20T00:00:00Z", founderNumber: i + 1, referralCode: `CODE0${i}`, referredCode: null });

function setup() {
  const { repo, db } = memoryRepo({ now: NOW, businesses: [biz(1, "a"), biz(2, "b")], members: [member("a", 0), member("b", 1)], profiles: [profile("a"), profile("b")] });
  const ctx = (userId: string | null): core.Ctx => ({ repo, userId, isAdmin: false, now: NOW, isEntitled: async () => true });
  return { ctx, db };
}

describe("Minha conta: nome e notificações", () => {
  it("salva o nome sem espaços nas pontas", async () => {
    const { ctx, db } = setup();
    await core.updateMyProfile(ctx("a"), { name: "  Marina Souza " });
    expect(db.profiles[0].name).toBe("Marina Souza");
  });
  it("recusa nome curto demais e campos desconhecidos", async () => {
    const { ctx } = setup();
    await expect(core.updateMyProfile(ctx("a"), { name: "M" })).rejects.toThrow(RuleError);
    await expect(core.updateMyProfile(ctx("a"), { isAdmin: true })).rejects.toThrow(RuleError);
  });
  it("liga e desliga as notificações", async () => {
    const { ctx, db } = setup();
    await core.updateMyProfile(ctx("a"), { notifyEmail: false });
    expect(db.profiles[0].notifyEmail).toBe(false);
    await core.updateMyProfile(ctx("a"), { notifyEmail: true });
    expect(db.profiles[0].notifyEmail).toBe(true);
  });
  it("exige login", async () => {
    const { ctx } = setup();
    await expect(core.updateMyProfile(ctx(null), { name: "Alguém" })).rejects.toMatchObject({ status: 401 });
  });
  it("o e-mail de notificação leva para Minha conta para desligar", () => {
    const e = buildEmail({ kind: "proposal", recipientId: "b", fromBusiness: { id: "B1", name: "Café" }, type: "desconto" }, "https://www.atlasbc.com.br");
    expect(e.html).toContain("https://www.atlasbc.com.br/painel/conta");
    expect(e.text).toContain("Para parar de receber: https://www.atlasbc.com.br/painel/conta");
  });
});

describe("Minha conta: baixar meus dados", () => {
  it("traz conta, negócio, adesão, mensagens e parcerias, só da própria pessoa", async () => {
    const { ctx } = setup();
    await core.sendMessage(ctx("a"), "B2", "Oi, vamos conversar?");
    await core.sendMessage(ctx("b"), "B1", "Claro!");
    await core.propose(ctx("b"), "B1", "indicacao", "Vamos indicar clientes um para o outro?");
    const d = await core.exportMyData(ctx("a"));
    expect(d.conta).toMatchObject({ id: "a", email: "a@teste.com" });
    expect(d.negocio?.id).toBe("B1");
    expect(d.adesao?.userId).toBe("a");
    expect(d.mensagens).toHaveLength(2);
    expect(d.mensagens.filter((m) => m.enviadaPorMim)).toHaveLength(1);
    expect(d.parcerias).toHaveLength(1);
    expect(JSON.stringify(d)).not.toContain("b@teste.com");
  });
  it("exige login", async () => {
    const { ctx } = setup();
    await expect(core.exportMyData(ctx(null))).rejects.toMatchObject({ status: 401 });
  });
});
