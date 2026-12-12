import { handle, json, fail } from "@/lib/server/http";
import { ensureDays } from "@/lib/server/daily";
import { editionDate } from "@/lib/time";

/** Appelée chaque jour par un planificateur (Vercel Cron, cron système…) : fige les 14 prochains jours. */
export async function GET(req: Request) {
  return handle(async () => {
    const secret = process.env.CRON_SECRET;
    if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return fail("auth", "Non autorisé.", 401);
    return json({ generated: await ensureDays(editionDate(), 14) });
  });
}
