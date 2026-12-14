import { q } from "@/lib/server/db";
import { ensureDays, readDay } from "@/lib/server/daily";
import { addDays, diffDays, worldDates } from "@/lib/time";

export const dynamic = "force-dynamic";

/**
 * Surveillance (UptimeRobot, Better Stack…) : 200 si la base répond et que l'édition du jour
 * est prête ; 503 sinon. Indique aussi si les 7 prochains jours sont pré-générés.
 */
export async function GET() {
  const t0 = Date.now();
  try {
    await q("select 1");
    // l'édition la plus récente déjà ouverte quelque part sur Terre (UTC+14) doit exister
    const { earliest, latest } = worldDates();
    const today = latest;
    // les éditions en cours sur Terre (2 ou 3 dates) sont générées si besoin, dans l'ordre
    if (!(await readDay(latest))) await ensureDays(earliest, diffDays(latest, earliest) + 1);
    const ready = !!(await readDay(today));
    const ahead = (await q<{ n: string }>("select count(*)::text as n from days where date > $1::date and date <= $2::date", [today, addDays(today, 7)]))[0]?.n ?? "0";
    const ok = ready;
    return Response.json({ ok, db: true, today, todayReady: ready, daysAhead: Number(ahead), ms: Date.now() - t0 }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return Response.json({ ok: false, db: false, error: (e as Error).message.slice(0, 120) }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
