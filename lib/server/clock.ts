import "server-only";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { editionDate, EDITION_TZ, TZ_COOKIE, validTz } from "../time";

/**
 * Fuseau horaire du joueur pour cette requête : cookie `cq_tz` (posé par le navigateur à partir
 * du fuseau de l'appareil), sinon l'en-tête de géolocalisation de l'hébergeur (Vercel), sinon EDITION_TZ.
 * Le fuseau est déclaratif : il ne permet jamais d'obtenir une édition qui n'a pas encore commencé
 * quelque part sur Terre (voir worldDates / rankedWindowOpen).
 */
export const playerTz = cache(async (): Promise<string> => {
  try {
    const c = (await cookies()).get(TZ_COOKIE)?.value;
    if (c && validTz(c)) return c;
    const h = (await headers()).get("x-vercel-ip-timezone");
    if (h && validTz(h)) return h;
  } catch { /* hors requête (tâches planifiées, tests) */ }
  return EDITION_TZ;
});

/** Date de l'édition du jour pour ce joueur. */
export async function today(): Promise<string> {
  return editionDate(new Date(), await playerTz());
}
