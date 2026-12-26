"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { motion } from "motion/react";
import { AlertTriangle, Bell, Download, KeyRound, Mail, Trash2, UserRound } from "lucide-react";
import { clsx } from "clsx";
import { RequireMember } from "@/components/app/require";
import { useApp } from "@/components/app/providers";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { toast } from "@/components/ui/toast";
import { backend } from "@/lib/backend";
import { DELETE_CONFIRM_WORD } from "@/lib/account";

const ease = [0.16, 1, 0.3, 1] as const;
const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Tente novamente.");

export default function Page() {
  return (
    <RequireMember>
      <Account />
    </RequireMember>
  );
}

function Section({ icon, title, children, delay, danger }: { icon: ReactNode; title: string; children: ReactNode; delay: number; danger?: boolean }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.8, ease }}
      className={clsx("mt-6 rounded-3xl p-6 sm:p-8", danger ? "border border-coral/30 bg-coral/5" : "card")}
    >
      <h2 className={clsx("flex items-center gap-2 font-display text-xl font-bold", danger && "text-coral-deep")}>
        {icon}
        {title}
      </h2>
      {children}
    </motion.section>
  );
}

function Account() {
  const { session } = useApp();
  const user = session?.user;
  return (
    <main className="mx-auto max-w-3xl px-5 pb-32 pt-[calc(var(--hh,96px)+2rem)] sm:px-8 lg:pb-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
        <h1 className="font-display text-4xl font-bold sm:text-5xl">Minha conta</h1>
        <p className="mt-2 text-ink-soft">Seus dados de acesso, suas preferências e o controle sobre as suas informações.</p>
      </motion.div>
      {user && (
        <>
          <NameSection initial={user.name} />
          <EmailSection current={user.email} />
          <PasswordSection hasPassword={user.hasPassword !== false} />
          <NotificationsSection initial={session?.prefs?.notifyEmail !== false} />
          <ExportSection />
          <DeleteSection />
        </>
      )}
    </main>
  );
}

function NameSection({ initial }: { initial: string }) {
  const { refresh } = useApp();
  const [name, setName] = useState(initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => setName(initial), [initial]);
  const changed = name.trim() !== initial.trim() && name.trim().length >= 2;
  async function save(e: FormEvent) {
    e.preventDefault();
    if (!changed) return;
    setBusy(true);
    try {
      await backend.updateProfile({ name: name.trim() });
      await refresh();
      toast.success("Nome atualizado");
    } catch (err) {
      toast.error("Não foi possível salvar", errMsg(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Section icon={<UserRound className="size-5 text-teal" />} title="Seu nome" delay={0.08}>
      <p className="mt-2 text-sm text-ink-soft">Como você aparece para a equipe do AtlasBC. O nome do negócio é editado em Meu negócio.</p>
      <form onSubmit={save} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start">
        <Field label="Nome" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="name" className="flex-1" />
        <Button type="submit" variant="primary" loading={busy} disabled={!changed} className="sm:mt-1">Salvar</Button>
      </form>
    </Section>
  );
}

function EmailSection({ current }: { current: string }) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && email.trim().toLowerCase() !== current.toLowerCase();
  async function send(e: FormEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true);
    try {
      await backend.changeEmail(email);
      setSentTo(email.trim().toLowerCase());
      setEmail("");
    } catch (err) {
      toast.error("Não foi possível alterar", errMsg(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Section icon={<Mail className="size-5 text-teal" />} title="E-mail" delay={0.14}>
      <p className="mt-2 text-sm text-ink-soft">
        Você entra e recebe avisos em <strong className="break-all text-ink">{current}</strong>.
      </p>
      {sentTo ? (
        <div className="mt-5 rounded-2xl bg-aqua/10 p-4 text-sm text-ink">
          <p className="font-semibold">Confirme no seu e-mail</p>
          <p className="mt-1 text-ink-soft">
            Enviamos um link para <strong className="break-all">{sentTo}</strong>. Por segurança, o e-mail atual também pode receber um pedido de confirmação. A troca só acontece depois que você clicar.
          </p>
          <button type="button" onClick={() => setSentTo(null)} className="mt-2 text-sm font-semibold text-brand-ink underline">Usar outro e-mail</button>
        </div>
      ) : (
        <form onSubmit={send} className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start">
          <Field label="Novo e-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className="flex-1" />
          <Button type="submit" variant="primary" loading={busy} disabled={!valid} className="sm:mt-1">Alterar</Button>
        </form>
      )}
    </Section>
  );
}

function PasswordSection({ hasPassword }: { hasPassword: boolean }) {
  const { refresh } = useApp();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function save(e: FormEvent) {
    e.preventDefault();
    setErr("");
    if (hasPassword && !current) return setErr("Digite a senha atual.");
    if (next.length < 8) return setErr("A nova senha precisa de pelo menos 8 caracteres.");
    if (next !== again) return setErr("As duas senhas novas não são iguais.");
    setBusy(true);
    try {
      await backend.changePassword(hasPassword ? current : null, next);
      setCurrent("");
      setNext("");
      setAgain("");
      await refresh();
      toast.success(hasPassword ? "Senha alterada" : "Senha criada", "Use a nova senha na próxima vez que entrar.");
    } catch (e2) {
      setErr(errMsg(e2));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Section icon={<KeyRound className="size-5 text-teal" />} title="Senha" delay={0.2}>
      <p className="mt-2 text-sm text-ink-soft">
        {hasPassword ? "Troque sua senha quando quiser. Use pelo menos 8 caracteres." : "Você entra com o Google. Se quiser, crie uma senha para também entrar com e-mail e senha."}
      </p>
      <form onSubmit={save} className="mt-5 grid gap-3 sm:grid-cols-2">
        {hasPassword && <Field label="Senha atual" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" className="sm:col-span-2" />}
        <Field label="Nova senha" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
        <Field label="Repita a nova senha" type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" />
        {err && <p className="text-sm font-medium text-coral-deep sm:col-span-2" role="alert">{err}</p>}
        <div className="sm:col-span-2">
          <Button type="submit" variant="primary" loading={busy}>{hasPassword ? "Alterar senha" : "Criar senha"}</Button>
        </div>
      </form>
    </Section>
  );
}

function NotificationsSection({ initial }: { initial: boolean }) {
  const { refresh } = useApp();
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  useEffect(() => setOn(initial), [initial]);
  async function toggle() {
    const value = !on;
    setOn(value);
    setBusy(true);
    try {
      await backend.updateProfile({ notifyEmail: value });
      await refresh();
      toast.success(value ? "Notificações ligadas" : "Notificações desligadas");
    } catch (err) {
      setOn(!value);
      toast.error("Não foi possível salvar", errMsg(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Section icon={<Bell className="size-5 text-teal" />} title="Notificações por e-mail" delay={0.26}>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p id="notify-label" className="font-semibold">Avisar por e-mail</p>
          <p className="mt-1 text-sm text-ink-soft">Nova mensagem de outro negócio, nova proposta de parceria e proposta aceita. E-mails de segurança e de cobrança chegam sempre.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          aria-labelledby="notify-label"
          disabled={busy}
          onClick={toggle}
          className={clsx("relative mt-1 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors disabled:opacity-60", on ? "bg-teal" : "bg-line")}
        >
          <span className={clsx("inline-block size-5 rounded-full bg-white shadow transition-transform", on ? "translate-x-6" : "translate-x-1")} />
        </button>
      </div>
    </Section>
  );
}

function ExportSection() {
  const [busy, setBusy] = useState(false);
  async function download() {
    setBusy(true);
    try {
      const data = await backend.exportMyData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `atlasbc-meus-dados-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      toast.error("Não foi possível gerar o arquivo", errMsg(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Section icon={<Download className="size-5 text-teal" />} title="Seus dados" delay={0.32}>
      <p className="mt-2 text-sm text-ink-soft">
        Baixe uma cópia de tudo o que guardamos sobre você: conta, negócio, assinatura, mensagens e parcerias (direito de portabilidade da LGPD).
      </p>
      <Button variant="outline" className="mt-5" loading={busy} icon={<Download className="size-4" />} onClick={download}>
        Baixar meus dados
      </Button>
    </Section>
  );
}

function DeleteSection() {
  const { session, refresh } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState("");
  const [busy, setBusy] = useState(false);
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
      toast.error("Não foi possível excluir", errMsg(e));
      setBusy(false);
    }
  }

  return (
    <>
      <Section icon={<Trash2 className="size-5" />} title="Excluir minha conta" delay={0.38} danger>
        <p className="mt-2 text-sm text-ink-soft">
          Apaga sua conta, seu negócio, suas conversas e propostas de parceria. {managed ? "Sua assinatura é cancelada na hora, sem novas cobranças." : ""} Não dá para desfazer.
        </p>
        <Button variant="danger" className="mt-5" icon={<Trash2 className="size-4" />} onClick={() => { setWord(""); setOpen(true); }}>
          Excluir minha conta
        </Button>
      </Section>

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
          <p className="text-xs text-ink-faint">Dica: antes de excluir, use “Baixar meus dados” se quiser guardar uma cópia. Registros de cobrança ficam guardados no Stripe pelo prazo exigido em lei.</p>
          <Field label={`Digite ${DELETE_CONFIRM_WORD} para confirmar`} value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" autoCapitalize="characters" />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setOpen(false)} disabled={busy}>Cancelar</Button>
            <Button variant="danger" loading={busy} disabled={!ok} icon={<Trash2 className="size-4" />} onClick={remove}>Excluir para sempre</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
