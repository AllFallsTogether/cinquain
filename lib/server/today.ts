import { today as todayFor } from "@/lib/server/clock";
import "server-only";
import type { Locale } from "../i18n";
import { editionDate } from "../time";
import { getState } from "./play";
import { readPlayerId } from "./player";

/** État de l'édition du jour pour le joueur courant (lecture seule, tolérante aux pannes). */
export async function todayState(L: Locale) {
  // lecture du cookie hors du try : Next doit pouvoir détecter le rendu dynamique
  const pid = await readPlayerId();
  try { return await getState(pid, (await todayFor()), "daily", L); }
  catch (e) { console.error("[today]", e); return null; }
}
export function progressSummary(s: NonNullable<Awaited<ReturnType<typeof todayState>>>) {
  return { date: s.date, total: s.total, order: s.order, done: Object.fromEntries(s.order.map((g) => [g, s.progress[g].done])) };
}
