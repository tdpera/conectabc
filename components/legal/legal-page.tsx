import Link from "next/link";
import type { ReactNode } from "react";
import { Footer } from "@/components/app/footer";
import { COMPANY, isPlaceholder, publicEmail } from "@/lib/company";

/** Valor da empresa. Campo ainda não preenchido ([…]) nunca aparece ao público: usa o fallback. */
export function Co({ v, fallback = "" }: { v: string; fallback?: ReactNode }) {
  return isPlaceholder(v) ? <>{fallback}</> : <>{v}</>;
}

/** "escreva para contato@…" ou, sem e-mail preenchido, "fale com a gente pela página de contato". */
export function WriteTo() {
  const email = publicEmail();
  return email ? (
    <>
      escreva para <a href={`mailto:${email}`}>{email}</a>
    </>
  ) : (
    <>
      fale com a gente pela <Link href="/contato">página de contato</Link>
    </>
  );
}

/** "Fulano (pessoa física), Balneário Camboriú – SC" ou "Empresa, CNPJ X, endereço". */
export function Provider() {
  const filled = COMPANY.kind === "cnpj" ? !isPlaceholder(COMPANY.legalName) : !isPlaceholder(COMPANY.responsible);
  if (!filled) return <>{COMPANY.brand}, em {COMPANY.city}</>;
  return COMPANY.kind === "cnpj" ? (
    <>
      {COMPANY.legalName}
      {isPlaceholder(COMPANY.cnpj) ? "" : `, inscrita no CNPJ ${COMPANY.cnpj}`}
      {isPlaceholder(COMPANY.address) ? `, em ${COMPANY.city}` : `, com sede em ${COMPANY.address}`}
    </>
  ) : (
    <>
      {COMPANY.responsible}, pessoa física, em {COMPANY.city}
    </>
  );
}

export function LegalPage({ eyebrow, title, intro, toc, children }: { eyebrow: string; title: string; intro: ReactNode; toc?: { id: string; label: string }[]; children: ReactNode }) {
  const date = new Date(COMPANY.updatedAt + "T12:00:00Z").toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <main className="mx-auto max-w-5xl px-5 pb-24 pt-[calc(var(--hh,96px)+2.5rem)] sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-ink">{eyebrow}</p>
        <h1 className="font-display mt-2 text-4xl font-bold sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-ink-faint">Última atualização: {date}</p>
        <div className="mt-6 max-w-3xl text-lg text-ink-soft">{intro}</div>

        <div className={toc ? "mt-12 grid gap-10 lg:grid-cols-[220px_1fr]" : "mt-12"}>
          {toc && (
            <nav aria-label="Nesta página" className="hidden lg:block">
              <ol className="sticky top-[calc(var(--hh,96px)+2rem)] space-y-1 text-sm">
                {toc.map((t, i) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className="flex gap-2 rounded-xl px-3 py-1.5 text-ink-faint hover:bg-surface-2 hover:text-ink">
                      <span className="tabular-nums">{i + 1}.</span> {t.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <article className="legal max-w-3xl space-y-10 text-[15.5px] leading-relaxed text-ink-soft [&_a]:font-semibold [&_a]:text-teal [&_a:hover]:underline [&_h2]:font-display [&_h2]:mb-3 [&_h2]:scroll-mt-[calc(var(--hh,96px)+1.5rem)] [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:mt-1.5 [&_p+p]:mt-3 [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
            {children}
          </article>
        </div>

        <p className="mt-16 max-w-3xl rounded-2xl bg-surface-2 p-4 text-sm text-ink-soft">
          Dúvidas sobre este documento? Fale com a gente pela página de <Link href="/contato" className="font-semibold text-teal hover:underline">contato</Link>.
        </p>
      </main>
      <Footer />
    </>
  );
}
