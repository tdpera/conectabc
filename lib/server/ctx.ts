import "server-only";
import type { Ctx } from "../core";
import { supabaseRepo } from "./repo";
import { forgetEntitlement, isEntitled } from "./entitlement";
import { normalizeCode } from "../plan";
import { adminClient, userClient } from "./supabase";
import { notificationsEnabled, sendNotification } from "./notify";

export async function currentUser() {
  const sb = await userClient();
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}

export async function serverCtx(): Promise<Ctx & { email: string | null; name: string | null; pendingCode: string | null; hasPassword: boolean }> {
  const user = await currentUser();
  let isAdmin = false;
  if (user) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (adminClient() as any).from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
    isAdmin = !!data?.is_admin;
  }
  return {
    repo: supabaseRepo,
    userId: user?.id ?? null,
    isAdmin,
    now: new Date(),
    isEntitled: (id) => isEntitled(id),
    onMembership: forgetEntitlement,
    ...(notificationsEnabled() ? { notify: sendNotification } : {}),
    pendingCode: normalizeCode(user?.user_metadata?.referral_code),
    email: user?.email ?? null,
    name: (user?.user_metadata?.name as string) ?? null,
    // Conta criada por e-mail tem senha; quem só entrou com Google ainda não.
    hasPassword: ((user?.app_metadata?.providers as string[] | undefined) ?? [user?.app_metadata?.provider ?? "email"]).includes("email"),
  };
}
