"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { clsx } from "clsx";
import { AlertTriangle, ArrowLeft, Printer } from "lucide-react";
import { RequireMember } from "@/components/app/require";
import { useApp } from "@/components/app/providers";
import { LogoMark } from "@/components/app/logo";
import { QR, siteOrigin } from "@/components/app/qr";
import { Button } from "@/components/ui/button";
import { COMPANY, formatWhatsapp, isPlaceholder } from "@/lib/company";
import { FOUNDER_LIMIT, normalizeCode, PRICE_LABEL, REFERRAL_MONTHS, REFERRAL_PERCENT } from "@/lib/plan";

/**
 * Material impresso para o porta a porta: panfleto (2 por A4) e cartaz de balcão
 * (4 por A4) com QR code. A impressão mostra só as folhas, sem o resto do site.
 */
export default function Page() {
  return (
    <RequireMember admin>
      <Kit />
    </RequireMember>
  );
}

type Mode = "panfleto" | "cartaz";

function Kit() {
  const { session } = useApp();
  const [mode, setMode] = useState<Mode>("panfleto");
  const [code, setCode] = useState("");
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(siteOrigin()), []);
  useEffect(() => {
    const own = session?.membership?.referralCode;
    if (own) setCode((c) => c || own);
  }, [session?.membership?.referralCode]);

  const valid = normalizeCode(code);
  const host = origin.replace(/^https?:\/\//, "");
  const flyerUrl = `${origin}/cadastro?origem=panfleto`;
  const signUrl = valid ? `${origin}/cadastro?indicacao=${valid}` : `${origin}/cadastro?origem=cartaz`;
  const missing = [COMPANY.whatsapp].filter(isPlaceholder);
  const local = /localhost|127\.0\.0\.1|vercel\.app/.test(host);

  return (
    <main className="print-root mx-auto max-w-6xl px-5 pb-32 pt-[calc(var(--hh,96px)+2rem)] sm:px-8 print:m-0 print:max-w-none print:p-0">
      <div className="print:hidden">
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal"><ArrowLeft className="size-4" /> Administração</Link>
        <h1 className="font-display mt-3 text-4xl font-bold">Material de divulgação</h1>
        <p className="mt-2 max-w-2xl text-ink-soft">Imprima em A4 (100% de escala, sem margens se a impressora permitir) e corte nas linhas tracejadas.</p>

        <div className="mt-6 flex flex-wrap items-end gap-3">
          <div className="flex gap-1 rounded-full bg-surface-2 p-1">
            {([["panfleto", "Panfleto · 2 por folha"], ["cartaz", "Cartaz de balcão · 4 por folha"]] as const).map(([k, l]) => (
              <button key={k} onClick={() => setMode(k)} className={clsx("rounded-full px-4 py-2 text-sm font-semibold transition", mode === k ? "bg-surface text-ink shadow-[var(--shadow)]" : "text-ink-faint hover:text-ink")}>
                {l}
              </button>
            ))}
          </div>
          {mode === "cartaz" && (
            <label className="flex flex-col text-xs font-semibold text-ink-faint">
              Código de indicação do membro (opcional)
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={8}
                placeholder="EX.: A3F9C2"
                className={clsx("mt-1 h-11 w-48 rounded-full border bg-surface px-4 text-base font-bold tracking-[0.15em] text-ink outline-none focus:border-teal", code && !valid ? "border-coral" : "border-line")}
              />
            </label>
          )}
          <Button variant="primary" icon={<Printer className="size-4" />} onClick={() => window.print()}>Imprimir</Button>
        </div>

        {(missing.length > 0 || local) && (
          <div className="mt-4 flex max-w-2xl gap-2 rounded-2xl bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <div>
              {local && <p>O QR aponta para <strong>{host}</strong>. Configure o domínio final (NEXT_PUBLIC_SITE_URL) antes de imprimir em quantidade.</p>}
              {missing.length > 0 && <p>O WhatsApp ainda não foi preenchido em <code>lib/company.ts</code>; ele fica fora do panfleto até lá.</p>}
            </div>
          </div>
        )}
        {mode === "cartaz" && (
          <p className="mt-3 max-w-2xl text-sm text-ink-soft">
            {valid
              ? <>O QR leva ao cadastro já com o código <strong>{valid}</strong>: quem entrar ganha {REFERRAL_PERCENT}% nos {REFERRAL_MONTHS} primeiros meses e conta como indicação desse membro.</>
              : "Sem código, o cartaz leva ao cadastro normal. Digite o código de um membro para imprimir cartazes personalizados para o balcão dele."}
          </p>
        )}
      </div>

      <div className="sheet-preview mt-8 overflow-x-auto print:mt-0 print:overflow-visible">
        {origin && (mode === "panfleto" ? <FlyerSheet url={flyerUrl} host={host} /> : <SignSheet url={signUrl} host={host} code={valid} />)}
      </div>

      <style>{`
        .sheet { width: 210mm; height: 297mm; background: #fff; color: #03222b; box-shadow: var(--shadow-lg); margin: 0 auto; overflow: hidden; -webkit-print-color-adjust: exact; print-color-adjust: exact; font-family: var(--font-sans); }
        @media screen and (max-width: 900px) { .sheet { zoom: 0.45; } }
        @media screen and (min-width: 901px) { .sheet { zoom: 0.8; } }
        @media print {
          @page { size: A4 portrait; margin: 0; }
          html, body { background: #fff !important; }
          body > *:not(.print-root):not(:has(.print-root)) { display: none !important; }
          header, nav, [aria-live] { display: none !important; }
          .sheet { box-shadow: none; zoom: 1; }
        }
      `}</style>
    </main>
  );
}

function Contacts({ host, small }: { host: string; small?: boolean }) {
  const wa = isPlaceholder(COMPANY.whatsapp) ? null : formatWhatsapp(COMPANY.whatsapp);
  return (
    <p style={{ fontSize: small ? "2.6mm" : "3.2mm", color: "#3c5a61" }}>
      <strong style={{ color: "#03222b" }}>{host}</strong>
      {!isPlaceholder(COMPANY.email) && <> · {COMPANY.email}</>}
      {COMPANY.instagram && <> · {COMPANY.instagram}</>}
      {wa && <> · WhatsApp {wa}</>}
    </p>
  );
}

function Brand({ size = 9 }: { size?: number }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: `${size * 0.28}mm` }}>
      <span style={{ display: "inline-block", width: `${size}mm`, height: `${size}mm` }}>
        <LogoMark className="size-full" gid="lg-print" />
      </span>
      <span className="font-display" style={{ fontSize: `${size * 0.75}mm`, fontWeight: 800, letterSpacing: "-0.03em" }}>
        Atlas<span style={{ color: "#ff7a59" }}>BC</span>
      </span>
    </span>
  );
}

/* ---------------- Panfleto: A5 deitado, 2 por folha ---------------- */
function FlyerSheet({ url, host }: { url: string; host: string }) {
  return (
    <div className="sheet" style={{ display: "grid", gridTemplateRows: "1fr 1fr" }}>
      {[0, 1].map((i) => (
        <section key={i} style={{ position: "relative", padding: "11mm 12mm", borderBottom: i === 0 ? "0.3mm dashed #b8c7ca" : undefined, display: "grid", gridTemplateColumns: "1fr 58mm", gap: "9mm", alignItems: "center" }}>
          <div>
            <Brand size={10} />
            <h2 className="font-display" style={{ marginTop: "6mm", fontSize: "9.5mm", lineHeight: 1.02, fontWeight: 800, letterSpacing: "-0.035em" }}>
              O mapa dos negócios de <span style={{ color: "#0f8b8d" }}>Balneário Camboriú</span>
            </h2>
            <ul style={{ marginTop: "5mm", fontSize: "3.8mm", lineHeight: 1.45, color: "#1d3c43", display: "grid", gap: "1.6mm" }}>
              {[
                ["📍", "Ache negócios aqui do lado no mapa"],
                ["💬", "Converse direto com o dono, sem intermediário"],
                ["🤝", "Feche parcerias: indicação, desconto cruzado, eventos"],
              ].map(([e, t]) => (
                <li key={t} style={{ display: "flex", gap: "2.5mm" }}><span>{e}</span>{t}</li>
              ))}
            </ul>
            <div style={{ marginTop: "6mm", display: "inline-block", borderRadius: "3mm", background: "#ff7a59", color: "#fff", padding: "2.6mm 4.5mm", fontWeight: 700, fontSize: "4.2mm" }}>
              1º mês grátis para os {FOUNDER_LIMIT} primeiros
            </div>
            <p style={{ marginTop: "2.4mm", fontSize: "3mm", color: "#3c5a61" }}>Sem cartão para começar. Depois, {PRICE_LABEL}/mês. Cancele quando quiser.</p>
            <div style={{ marginTop: "5mm" }}>
              <Contacts host={host} />
            </div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ borderRadius: "4mm", border: "0.6mm solid #0f8b8d", padding: "3mm", background: "#fff" }}>
              <QR value={url} className="block w-full" />
            </div>
            <p className="font-display" style={{ marginTop: "3mm", fontSize: "4.2mm", fontWeight: 800 }}>Aponte a câmera</p>
            <p style={{ fontSize: "3mm", color: "#3c5a61" }}>e cadastre seu negócio em 5 minutos</p>
          </div>
          <p style={{ position: "absolute", right: "12mm", bottom: "5mm", fontSize: "2.4mm", color: "#7b9399" }}>Só para donos de negócios · B2B</p>
        </section>
      ))}
    </div>
  );
}

/* ---------------- Cartaz de balcão: A6 em pé, 4 por folha ---------------- */
function SignSheet({ url, host, code }: { url: string; host: string; code: string | null }) {
  return (
    <div className="sheet" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" }}>
      {[0, 1, 2, 3].map((i) => (
        <section
          key={i}
          style={{
            padding: "9mm 9mm 7mm",
            borderRight: i % 2 === 0 ? "0.3mm dashed #b8c7ca" : undefined,
            borderBottom: i < 2 ? "0.3mm dashed #b8c7ca" : undefined,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <Brand size={8} />
          <p className="font-display" style={{ marginTop: "5mm", fontSize: "6.2mm", lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.03em" }}>
            Somos parceiros<br />no <span style={{ color: "#0f8b8d" }}>AtlasBC</span>
          </p>
          <p style={{ marginTop: "2.5mm", fontSize: "3.1mm", lineHeight: 1.35, color: "#3c5a61" }}>
            Tem um negócio em BC? Entre no mapa e feche parcerias com a gente.
          </p>
          <div style={{ marginTop: "4mm", width: "60mm", borderRadius: "3mm", border: "0.5mm solid #0f8b8d", padding: "2mm" }}>
            <QR value={url} className="block w-full" />
          </div>
          <div style={{ flex: 1 }} />
          {code ? (
            <p style={{ marginTop: "3mm", fontSize: "3mm", color: "#03222b" }}>
              Código <strong style={{ letterSpacing: "0.12em" }}>{code}</strong>: {REFERRAL_PERCENT}% off por {REFERRAL_MONTHS} meses
            </p>
          ) : (
            <p style={{ marginTop: "3mm", fontSize: "3mm", color: "#03222b" }}>1º mês grátis para os {FOUNDER_LIMIT} primeiros</p>
          )}
          <div style={{ marginTop: "1.5mm" }}>
            <Contacts host={host} small />
          </div>
        </section>
      ))}
    </div>
  );
}
