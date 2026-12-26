"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { AlertTriangle, Download, Mail, Trash2 } from "lucide-react";
import { RequireMember } from "@/components/app/require";
import { useApp } from "@/components/app/providers";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { toast } from "@/components/ui/toast";
import { backend } from "@/lib/backend";
import { DELETE_CONFIRM_WORD } from "@/lib/account";

const ease = [0.16, 1, 0.3, 1] as const;

export default function Page() {
  return (
    <RequireMember>
      <Account />
    </RequireMember>
  );
}

function Account() {
  const { session, refresh } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
  const user = session?.user;
  const managed = ["active", "trialing", "past_due", "unpaid", "paused"].includes(session?.subscription?.status ?? "none");
  const ok = word.trim().toUpperCase() === DELETE_CONFIRM_WORD;

  async function remove() {
    if (!ok) return;
    setBusy(true);
    try {
      await backend.deleteAccount();
      toast.success("Sua conta foi excluída", "Seus dados foram apagados. Obrigado por ter feito parte do AtlasBC.");
      // Navega antes de atualizar a sessão: senão a proteção da página manda para "Entrar".
      router.replace("/");
      setTimeout(() => void refresh(), 50);
    } catch (e) {
      toast.error("Não foi possível excluir", e instanceof Error ? e.message : "Tente novamente.");
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 pb-32 pt-[calc(var(--hh,96px)+2rem)] sm:px-8 lg:pb-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
        <h1 className="font-display text-4xl font-bold sm:text-5xl">Minha conta</h1>
        <p className="mt-2 text-ink-soft">Seus dados de acesso e o controle sobre as suas informações.</p>
      </motion.div>

      <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8, ease }} className="card mt-8 rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold">Acesso</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-ink-faint">Nome</dt>
            <dd className="mt-1 font-semibold">{user?.name}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wider text-ink-faint">E-mail</dt>
            <dd className="mt-1 flex items-center gap-2 break-all font-semibold"><Mail className="size-4 shrink-0 text-teal" />{user?.email}</dd>
          </div>
        </dl>
        <p className="mt-5 text-sm text-ink-soft">
          Para trocar a senha, use <Link href="/recuperar-senha">recuperar senha</Link>. Para editar seu negócio, vá em <Link href="/painel/meu-negocio">Meu negócio</Link>.
        </p>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18, duration: 0.8, ease }} className="card mt-6 rounded-3xl p-6 sm:p-8">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold"><Download className="size-5 text-teal" />Seus dados</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Pela LGPD, você pode pedir uma cópia de todos os dados que guardamos sobre você. Peça pela <Link href="/contato">página de contato</Link> e enviamos em até 15 dias.
        </p>
      </motion.section>

      <motion.section initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26, duration: 0.8, ease }} className="mt-6 rounded-3xl border border-coral/30 bg-coral/5 p-6 sm:p-8">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-coral-deep"><Trash2 className="size-5" />Excluir minha conta</h2>
        <p className="mt-2 text-sm text-ink-soft">
          Apaga sua conta, seu negócio, suas conversas e propostas de parceria. {managed ? "Sua assinatura é cancelada na hora, sem novas cobranças." : ""} Não dá para desfazer.
        </p>
        <Button variant="danger" className="mt-5" icon={<Trash2 className="size-4" />} onClick={() => { setWord(""); setOpen(true); }}>
          Excluir minha conta
        </Button>
      </motion.section>

      <Modal open={open} onClose={() => !busy && setOpen(false)} title="Excluir sua conta?">
        <div className="space-y-4">
          <div className="flex gap-3 rounded-2xl bg-coral/10 p-4 text-sm text-ink">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-coral-deep" />
            <ul className="list-disc space-y-1 pl-4">
              <li>Seu negócio sai do mapa e do diretório.</li>
              <li>Suas conversas e propostas de parceria são apagadas, também para os outros negócios.</li>
              <li>{managed ? "Sua assinatura é cancelada agora, sem novas cobranças e sem reembolso do período já pago." : "Você perde o acesso à rede."}</li>
              <li>Se voltar no futuro com o mesmo e-mail, o mês grátis de fundador não vale de novo.</li>
              <li><strong>Isso não pode ser desfeito.</strong></li>
            </ul>
          </div>
          <p className="text-xs text-ink-faint">Registros de cobrança ficam guardados no Stripe pelo prazo exigido em lei.</p>
          <Field label={`Digite ${DELETE_CONFIRM_WORD} para confirmar`} value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" autoCapitalize="characters" />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={busy}>Cancelar</Button>
            <Button variant="danger" loading={busy} disabled={!ok} icon={<Trash2 className="size-4" />} onClick={remove}>Excluir para sempre</Button>
          </div>
        </div>
      </Modal>
    </main>
  );
}
