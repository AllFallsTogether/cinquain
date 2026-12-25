import "server-only";
import { createHash } from "node:crypto";
import { q } from "./db";

/** Limiteur en mémoire (par instance) : premier filtre, gratuit, contre les abus grossiers. */
const buckets = new Map<string, number[]>();
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const arr = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) { buckets.set(key, arr); return false; }
  arr.push(now); buckets.set(key, arr);
  if (buckets.size > 50_000) for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  return true;
}

/**
 * Limiteur partagé par toutes les instances (table rate_limits), pour les actions sensibles :
 * connexion, mot de passe oublié, restauration, administration. Sur un hébergement
 * serverless chaque instance a sa propre mémoire : seul ce limiteur protège vraiment
 * contre une attaque par force brute. La clé est hachée (aucune IP en clair en base).
 */
export async function rateLimitShared(key: string, max: number, windowMs: number): Promise<boolean> {
  if (!rateLimit(key, max, windowMs)) return false;
  const k = createHash("sha256").update(`${process.env.SEED_SECRET || "dev"}|rl|${key}`).digest("base64url").slice(0, 24);
  const win = Math.floor(Date.now() / windowMs) * windowMs; // début de la fenêtre, en ms
  try {
    const [r] = await q<{ n: number }>(
      "insert into rate_limits (k, win, n) values ($1, $2, 1) on conflict (k, win) do update set n = rate_limits.n + 1 returning n",
      [k, win],
    );
    if (Math.random() < 0.02) await q("delete from rate_limits where win < $1", [Date.now() - 86_400_000]).catch(() => {});
    return Number(r?.n ?? 0) <= max;
  } catch (e) {
    console.error("[ratelimit]", e);
    return true; // la base est indisponible : le limiteur mémoire a déjà filtré
  }
}
