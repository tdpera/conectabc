/** Migração 0007 e a cascata da exclusão no Postgres real (PGlite). */
import { beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";

const A = "00000000-0000-0000-0000-00000000000a";
const B = "00000000-0000-0000-0000-00000000000b";
const STUB = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}'::jsonb);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function auth.role() returns text language sql stable as $$ select current_user::text $$;
grant usage on schema auth to anon, authenticated, service_role;
`;
let db: PGlite;
async function as(role: string, sql: string) {
  await db.exec(`set role ${role};`);
  try {
    return await db.query(sql);
  } finally {
    await db.exec("reset role");
  }
}
const count = async (t: string, col: string, id: string) => (await db.query<{ n: number }>(`select count(*)::int as n from public.${t} where ${col} = '${id}'`)).rows[0].n;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(STUB);
  for (const f of ["0001_schema", "0002_rls", "0003_functions", "0004_grants", "0005_memberships", "0006_notifications", "0007_account_deletion", "0008_notification_prefs"]) {
    await db.exec(readFileSync(path.join(__dirname, `../supabase/migrations/${f}.sql`), "utf8").replace(/create extension[^;]+;/i, ""));
  }
  await db.exec(`insert into auth.users (id, email) values ('${A}', 'a@teste.com'), ('${B}', 'b@teste.com')`);
  await db.exec(`insert into public.businesses (id, owner_id, name, category, city) values
    ('10000000-0000-0000-0000-00000000000a', '${A}', 'Negócio A', 'cafes', 'BC'),
    ('10000000-0000-0000-0000-00000000000b', '${B}', 'Negócio B', 'bares', 'BC')`);
  await db.exec(`insert into public.messages (sender_id, recipient_id, sender_business_id, recipient_business_id, body) values
    ('${A}', '${B}', '10000000-0000-0000-0000-00000000000a', '10000000-0000-0000-0000-00000000000b', 'Oi'),
    ('${B}', '${A}', '10000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-00000000000a', 'Olá')`);
  await db.exec(`insert into public.partnerships (requester_id, recipient_id, requester_business_id, recipient_business_id, type, intro) values
    ('${B}', '${A}', '10000000-0000-0000-0000-00000000000b', '10000000-0000-0000-0000-00000000000a', 'indicacao', 'Vamos indicar clientes um para o outro?')`);
  await db.exec(`insert into public.subscriptions (user_id, status) values ('${A}', 'trialing')`);
  await db.exec("set role service_role");
  await db.query(`select public.claim_membership('${A}', null, true)`);
  await db.exec("reset role");
}, 60000);

describe("exclusão de conta no banco", () => {
  it("apagar o login apaga perfil, negócio, conversas, parcerias, assinatura e vaga", async () => {
    expect(await count("profiles", "id", A)).toBe(1);
    await db.exec(`delete from auth.users where id = '${A}'`);
    expect(await count("profiles", "id", A)).toBe(0);
    expect(await count("businesses", "owner_id", A)).toBe(0);
    expect(await count("messages", "sender_id", A) + await count("messages", "recipient_id", A)).toBe(0);
    expect(await count("partnerships", "recipient_id", A)).toBe(0);
    expect(await count("subscriptions", "user_id", A)).toBe(0);
    expect(await count("memberships", "user_id", A)).toBe(0);
    // o outro negócio continua lá, e a vaga usada não volta
    expect(await count("businesses", "owner_id", B)).toBe(1);
    expect((await db.query<{ used: number }>("select used from public.founder_offer")).rows[0].used).toBe(1);
  });
  it("registro de contas excluídas: só o servidor", async () => {
    await as("service_role", `insert into public.deleted_accounts (email_hash, used_founder) values ('abc', true)`);
    expect((await as("service_role", "select used_founder from public.deleted_accounts")).rows).toEqual([{ used_founder: true }]);
    await expect(as("authenticated", "select * from public.deleted_accounts")).rejects.toThrow(/permission denied/);
    await expect(as("anon", `insert into public.deleted_accounts (email_hash) values ('x')`)).rejects.toThrow(/permission denied/);
  });
});
