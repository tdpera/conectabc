import { describe, expect, it, vi } from "vitest";
import * as core from "@/lib/core";
import { freeActive } from "@/lib/plan";
import { buildEmail, preview, underDailyCap, type NotifyEvent } from "@/lib/notifications";
import type { Membership } from "@/lib/types";
import { biz, memoryRepo } from "./memory-repo";

const NOW = new Date("2026-12-01T12:00:00Z");
const member = (userId: string, i: number): Membership => ({ userId, freeUntil: "2026-12-20T00:00:00Z", founderNumber: i + 1, referralCode: `CODE0${i}`, referredCode: null });

function setup(notify?: (e: NotifyEvent) => Promise<void>) {
  const { repo, db } = memoryRepo({ now: NOW, businesses: [biz(1, "a"), biz(2, "b")], members: [member("a", 0), member("b", 1)] });
  const ctx = (userId: string): core.Ctx => ({
    repo, userId, isAdmin: false, now: NOW, isEntitled: async (u) => freeActive(db.members.find((m) => m.userId === u), NOW), notify,
  });
  return { ctx, db };
}

describe("notificações: quando enviar", () => {
  it("mensagem: só a primeira não lida de cada conversa", async () => {
    const sent: NotifyEvent[] = [];
    const { ctx } = setup(async (e) => void sent.push(e));
    await core.sendMessage(ctx("a"), "B2", "Oi, tudo bem?");
    await core.sendMessage(ctx("a"), "B2", "Ainda por aí?");
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ kind: "message", recipientId: "b", fromBusiness: { id: "B1" } });
    await core.thread(ctx("b"), "B1"); // b leu
    await core.sendMessage(ctx("a"), "B2", "Combinado então!");
    expect(sent).toHaveLength(2);
  });

  it("proposta nova avisa o destinatário; aceite avisa quem propôs; recusa não avisa", async () => {
    const sent: NotifyEvent[] = [];
    const { ctx } = setup(async (e) => void sent.push(e));
    const p = await core.propose(ctx("a"), "B2", "indicacao", "Vamos indicar clientes um para o outro?");
    expect(sent.at(-1)).toMatchObject({ kind: "proposal", recipientId: "b", type: "indicacao" });
    await core.respond(ctx("b"), p.id, true);
    expect(sent.at(-1)).toMatchObject({ kind: "accepted", recipientId: "a", fromBusiness: { id: "B2" } });
  });

  it("recusa não avisa ninguém", async () => {
    const sent: NotifyEvent[] = [];
    const { ctx } = setup(async (e) => void sent.push(e));
    const p = await core.propose(ctx("b"), "B1", "evento", "Que tal um evento juntos no verão?");
    expect(sent).toHaveLength(1);
    await core.respond(ctx("a"), p.id, false);
    expect(sent).toHaveLength(1);
  });

  it("falha no e-mail nunca impede a mensagem", async () => {
    const { ctx, db } = setup(async () => {
      throw new Error("resend fora do ar");
    });
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(core.sendMessage(ctx("a"), "B2", "Oi!")).resolves.toMatchObject({ body: "Oi!" });
    expect(db.messages).toHaveLength(1);
    spy.mockRestore();
  });

  it("sem notify configurado, tudo funciona igual", async () => {
    const { ctx } = setup(undefined);
    await expect(core.sendMessage(ctx("a"), "B2", "Oi!")).resolves.toBeTruthy();
  });
});

describe("notificações: textos e teto", () => {
  it("e-mail de mensagem tem prévia, link e escapa HTML do nome", () => {
    const e = buildEmail({ kind: "message", recipientId: "b", fromBusiness: { id: "B1", name: "Bar <Ze> & Cia" }, preview: "Oi <b>!" }, "https://www.atlasbc.com.br/");
    expect(e.subject).toBe("Nova mensagem de Bar <Ze> & Cia no AtlasBC");
    expect(e.html).toContain("Bar &lt;Ze&gt; &amp; Cia");
    expect(e.html).not.toContain("<Ze>");
    expect(e.html).toContain("Oi &lt;b&gt;!");
    expect(e.html).toContain("https://www.atlasbc.com.br/painel/conversas/B1");
    expect(e.text).toContain("Responder: https://www.atlasbc.com.br/painel/conversas/B1");
  });
  it("proposta e aceite apontam para a página certa", () => {
    const from = { id: "B1", name: "Café" };
    expect(buildEmail({ kind: "proposal", recipientId: "b", fromBusiness: from, type: "desconto" }, "https://x.com").html).toContain("https://x.com/painel/parcerias");
    expect(buildEmail({ kind: "accepted", recipientId: "a", fromBusiness: from, type: "desconto" }, "https://x.com").subject).toBe("Café aceitou sua proposta de parceria");
  });
  it("prévia curta e teto diário", () => {
    expect(preview("a\n\n b   c")).toBe("a b c");
    expect(preview("x".repeat(200)).length).toBe(140);
    expect(underDailyCap(49, 50)).toBe(true);
    expect(underDailyCap(50, 50)).toBe(false);
    expect(underDailyCap(0, 0)).toBe(false);
  });
});
