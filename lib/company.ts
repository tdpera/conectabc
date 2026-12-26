/**
 * Dados da empresa usados nos Termos, na Política de Privacidade e no Contato.
 * Preencha aqui quando abrir a empresa: tudo entre colchetes aparece destacado no site
 * até ser substituído. Peça a um advogado para revisar os textos antes do lançamento.
 */
export const COMPANY = {
  brand: "AtlasBC",
  /**
   * "cpf": você opera como pessoa física. O site mostra só o seu nome e a cidade
   * (o número do CPF e o endereço residencial não são publicados).
   * "cnpj": quando abrir a empresa, troque para "cnpj" e preencha razão social, CNPJ e endereço.
   */
  kind: "cpf" as "cpf" | "cnpj",
  /** Pessoa física responsável (modo "cpf"). */
  responsible: "Thiago Dabul Pereira",
  city: "Balneário Camboriú – SC",
  /** Empresa (modo "cnpj"). */
  legalName: "[RAZÃO SOCIAL]",
  cnpj: "[CNPJ]",
  address: "[ENDEREÇO], Balneário Camboriú – SC",
  email: "atlasbc.contato@gmail.com",
  /** Instagram oficial (aparece no panfleto e no Contato). Vazio = não mostra. */
  instagram: "",
  /** Somente dígitos com DDI, ex.: 5547999998888. Vazio = não mostra. */
  whatsapp: "",
  /** Data da última atualização dos documentos legais (AAAA-MM-DD). */
  updatedAt: "2026-12-21",
  /** Foro para disputas. */
  forum: "Balneário Camboriú – SC",
};

export const isPlaceholder = (v: string) => /^\[.*\]$|\[[A-ZÁÉÍÓÚÃÕÇ ]+\]/.test(v);

export function whatsappHref(n: string) {
  const d = n.replace(/\D/g, "");
  return d ? `https://wa.me/${d}` : null;
}

export function formatWhatsapp(n: string) {
  const d = n.replace(/\D/g, "");
  const m = d.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : n;
}


/** Campos da empresa ainda não preenchidos (para o aviso no /admin). */
export function missingCompanyFields(): string[] {
  const out: string[] = [];
  if (COMPANY.kind === "cpf" && isPlaceholder(COMPANY.responsible)) out.push("nome do responsável");
  if (COMPANY.kind === "cnpj") {
    if (isPlaceholder(COMPANY.legalName)) out.push("razão social");
    if (isPlaceholder(COMPANY.cnpj)) out.push("CNPJ");
    if (isPlaceholder(COMPANY.address)) out.push("endereço");
  }
  if (isPlaceholder(COMPANY.email)) out.push("e-mail de contato");
  if (isPlaceholder(COMPANY.whatsapp)) out.push("WhatsApp");
  return out;
}

/** E-mail público, ou null enquanto não foi preenchido. */
export const publicEmail = (): string | null => (isPlaceholder(COMPANY.email) ? null : COMPANY.email);
