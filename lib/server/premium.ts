import "server-only";
import { q } from "./db";

export async function premiumUntil(playerId: string | null): Promise<Date | null> {
  if (!playerId) return null;
  const [r] = await q<{ premium_until: Date | null }>("select premium_until from players where id=$1", [playerId]);
  return r?.premium_until ? new Date(r.premium_until) : null;
}
export async function isPremium(playerId: string | null) {
  const u = await premiumUntil(playerId);
  return !!u && u.getTime() > Date.now();
}
export async function grantPremium(playerId: string, until: Date) {
  await q("update players set premium_until = greatest(coalesce(premium_until, now()), $2::timestamptz) where id=$1", [playerId, until.toISOString()]);
}
