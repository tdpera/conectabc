/** Exclusão de conta: guardamos só o hash do e-mail (nunca o e-mail) para não dar um segundo mês grátis. */
export async function emailHash(email: string): Promise<string> {
  const bytes = new TextEncoder().encode(email.trim().toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Texto que a pessoa digita para confirmar a exclusão. */
export const DELETE_CONFIRM_WORD = "EXCLUIR";
