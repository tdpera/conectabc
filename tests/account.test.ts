import { describe, expect, it } from "vitest";
import * as core from "@/lib/core";
import { emailHash } from "@/lib/account";
import { biz, memoryRepo } from "./memory-repo";

const NOW = new Date("2026-12-26T12:00:00Z");
const input = (() => {
  const b = biz(9, "z");
  return { name: b.name, category: b.category, description: b.description, neighborhood: b.neighborhood, city: b.city, address: b.address, lat: b.lat, lng: b.lng, idealPartners: b.idealPartners, partnerOffer: b.partnerOffer, hours: b.hours, phone: b.phone, whatsapp: b.whatsapp, instagram: b.instagram, website: b.website };
})();

describe("exclusão de conta: hash do e-mail", () => {
  it("é SHA-256 em hexadecimal e ignora maiúsculas e espaços", async () => {
    const h = await emailHash("Maria@Cafe.com.br ");
    expect(h).toMatch(/^[0-9a-f]{64}$/);
    expect(h).toBe(await emailHash("maria@cafe.com.br"));
    expect(h).not.toBe(await emailHash("joao@cafe.com.br"));
  });
});

describe("exclusão de conta: sem segundo mês grátis", () => {
  async function signupAgain(deletedFounder: string[]) {
    const { repo, db } = memoryRepo({ now: NOW, businesses: [], members: [] });
    const hashes = await Promise.all(deletedFounder.map(emailHash));
    const r: core.Repo = { ...repo, usedFounderBefore: async (e) => hashes.includes(await emailHash(e)) };
    const ctx: core.Ctx = { repo: r, userId: "z", isAdmin: false, email: "maria@cafe.com.br", now: NOW, isEntitled: async () => true };
    await core.saveMyBusiness(ctx, input);
    return db.members.find((m) => m.userId === "z")!;
  }
  it("quem excluiu uma conta de fundador volta sem mês grátis", async () => {
    const m = await signupAgain(["MARIA@cafe.com.br"]);
    expect(m.founderNumber).toBeNull();
    expect(m.freeUntil).toBeNull();
  });
  it("e-mail novo continua ganhando a vaga de fundador", async () => {
    const m = await signupAgain(["outra@pessoa.com"]);
    expect(m.founderNumber).toBe(1);
  });
  it("se a checagem falhar (migração ausente), não bloqueia ninguém", async () => {
    const { repo, db } = memoryRepo({ now: NOW, businesses: [], members: [] });
    const r: core.Repo = { ...repo, usedFounderBefore: async () => { throw new Error("relation does not exist"); } };
    await core.saveMyBusiness({ repo: r, userId: "z", isAdmin: false, email: "a@b.com", now: NOW, isEntitled: async () => true }, input);
    expect(db.members[0].founderNumber).toBe(1);
  });
});
