import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "cq_admin";
export const DEV_ADMIN_PASSWORD = "cinquain-admin";

/** Nettoie la valeur lue dans .env (espaces, guillemets oubliés, retour chariot Windows). */
function clean(v: string | undefined) {
  if (!v) return "";
  let s = v.replace(/\r/g, "").trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) s = s.slice(1, -1);
  return s;
}

export function adminConfig() {
  const p = clean(process.env.ADMIN_PASSWORD);
  if (p) return { password: p, source: "env" as const };
  if (process.env.NODE_ENV !== "production") return { password: DEV_ADMIN_PASSWORD, source: "dev-default" as const };
  return { password: null, source: "missing" as const };
}

export function adminToken(): string | null {
  const { password } = adminConfig();
  return password ? createHmac("sha256", password).update("cinquain-admin-v1").digest("base64url") : null;
}

export function checkPassword(input: string) {
  const { password } = adminConfig();
  if (!password) return false;
  const a = Buffer.from(input.trim()), b = Buffer.from(password);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isAdmin() {
  const t = adminToken();
  const v = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!t || !v || v.length !== t.length) return false;
  return timingSafeEqual(Buffer.from(v), Buffer.from(t));
}
