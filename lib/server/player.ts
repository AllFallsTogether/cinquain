import "server-only";
import { cookies, headers } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { q } from "./db";
import { cookieOptions } from "./cookies";

export const PLAYER_COOKIE = "cq_pid";
const ID_RE = /^[A-Za-z0-9_-]{32}$/;

/** Lecture seule (composants serveur). */
export async function readPlayerId(): Promise<string | null> {
  const v = (await cookies()).get(PLAYER_COOKIE)?.value;
  return v && ID_RE.test(v) ? v : null;
}

/** Lecture ou création (route handlers uniquement : pose un cookie). */
export async function ensurePlayerId(): Promise<string> {
  const jar = await cookies();
  let id = await readPlayerId();
  if (!id) {
    id = randomBytes(24).toString("base64url");
    jar.set(PLAYER_COOKIE, id, await cookieOptions(60 * 60 * 24 * 400));
  }
  await q("insert into players (id) values ($1) on conflict (id) do nothing", [id]);
  return id;
}

export async function setPlayerCookie(id: string) {
  (await cookies()).set(PLAYER_COOKIE, id, await cookieOptions(60 * 60 * 24 * 400));
}
export const isPlayerId = (s: unknown): s is string => typeof s === "string" && ID_RE.test(s);

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim();
}

/** Empreinte d'IP salée et journalière : jamais d'IP en clair en base. */
export function ipHash(ip: string, date: string) {
  return createHash("sha256").update(`${process.env.SEED_SECRET || "dev"}|${date}|${ip}`).digest("base64url").slice(0, 16);
}
