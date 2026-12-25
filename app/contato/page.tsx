import type { Metadata } from "next";
import Link from "next/link";
import { AtSign, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { LegalPage, Provider } from "@/components/legal/legal-page";
import { COMPANY, formatWhatsapp, isPlaceholder, publicEmail, whatsappHref } from "@/lib/company";

export const metadata: Metadata = {
  title: "Contato",
  description: "Fale com o AtlasBC: suporte, assinatura, privacidade e parcerias.",
};

export default function Page() {
  const wa = isPlaceholder(COMPANY.whatsapp) ? null : whatsappHref(COMPANY.whatsapp);
  const email = publicEmail();
  const ig = COMPANY.instagram && !isPlaceholder(COMPANY.instagram) ? `https://instagram.com/${COMPANY.instagram.replace(/^@/, "")}` : null;
  return (
    <LegalPage eyebrow="Suporte" title="Fale com a gente" intro={<>Dúvidas sobre a conta, a assinatura, seus dados ou ideias para a rede? Respondemos em dias úteis.</>}>
      <div className="grid gap-4 sm:grid-cols-2">
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="card group block rounded-3xl p-6 !text-ink no-underline transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)] [&]:!font-normal">
            <span className="grid size-12 place-items-center rounded-2xl bg-[#25d366]/15 text-[#128c7e]"><MessageCircle className="size-6" /></span>
            <p className="font-display mt-5 text-xl font-bold">WhatsApp</p>
            <p className="mt-1 text-ink-soft">{formatWhatsapp(COMPANY.whatsapp)}</p>
            <p className="mt-3 text-sm text-ink-faint">O jeito mais rápido para dúvidas do dia a dia.</p>
          </a>
        )}
        {email && (
          <a href={`mailto:${email}`} className="card group block rounded-3xl p-6 !text-ink no-underline transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)] [&]:!font-normal">
            <span className="grid size-12 place-items-center rounded-2xl bg-aqua/15 text-teal"><Mail className="size-6" /></span>
            <p className="font-display mt-5 text-xl font-bold">E-mail</p>
            <p className="mt-1 break-all text-ink-soft">{email}</p>
            <p className="mt-3 text-sm text-ink-faint">Para assinatura, cobrança, privacidade e pedidos de exclusão de dados.</p>
          </a>
        )}
        {ig && (
          <a href={ig} target="_blank" rel="noopener noreferrer" className="card group block rounded-3xl p-6 !text-ink no-underline transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-lg)] [&]:!font-normal">
            <span className="grid size-12 place-items-center rounded-2xl bg-coral/15 text-coral-deep"><AtSign className="size-6" /></span>
            <p className="font-display mt-5 text-xl font-bold">Instagram</p>
            <p className="mt-1 text-ink-soft">{COMPANY.instagram}</p>
            <p className="mt-3 text-sm text-ink-faint">Novidades da rede e mensagens diretas.</p>
          </a>
        )}
      </div>

      <section>
        <h2>Antes de escrever</h2>
        <ul>
          <li><strong>Cancelar ou trocar a forma de pagamento:</strong> em <Link href="/painel/assinatura">Assinatura → Gerenciar pagamento e cancelamento</Link>, sem precisar falar com ninguém.</li>
          <li><strong>Corrigir dados do seu negócio ou o ponto no mapa:</strong> em <Link href="/painel/meu-negocio">Meu negócio</Link>.</li>
          <li><strong>Esqueceu a senha:</strong> use <Link href="/recuperar-senha">recuperar senha</Link>.</li>
        </ul>
      </section>

      <section>
        <h2>{COMPANY.kind === "cnpj" ? "Dados da empresa" : "Responsável"}</h2>
        <p>
          <Provider />.
        </p>
        <p className="flex items-center gap-2 text-sm">
          <ShieldCheck className="size-4 text-teal" />
          Veja também os <Link href="/termos">Termos de Uso</Link> e a <Link href="/privacidade">Política de Privacidade</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
