import { handle, json, fail } from "@/lib/server/http";
import { ensureDays } from "@/lib/server/daily";
import { worldDates } from "@/lib/time";
import { purgeExpired } from "@/lib/server/retention";

/** Appelée chaque jour par un planificateur (Vercel Cron, cron système…) : fige les 14 prochains jours (à partir de l'édition la plus ancienne encore en cours sur Terre). */
export async function GET(req: Request) {
  return handle(async () => {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return fail("auth", "Non autorisé.", 401);
    const generated = await ensureDays(worldDates().earliest, 15);
    // conservation des données : suppression des profils inactifs et des traces techniques expirées
    const purged = await purgeExpired().catch((e) => { console.error("[cron] purge", e); return null; });
    return json({ generated, purged });
  });
}
