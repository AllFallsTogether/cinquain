import { body, fail, handle, json } from "@/lib/server/http";
import { isAdmin } from "@/lib/server/admin";
import { q } from "@/lib/server/db";
import { dayOrder, ensureDays, generateGame, getOrCreateDay, MAX_FUTURE_DAYS, readDay, verifyPayload, type DayPayload } from "@/lib/server/daily";
import { GAMES, isGameId } from "@/lib/games";
import { addDays, editionDate, isValidDate, worldDates } from "@/lib/time";

async function playsCount(date: string) {
  const rows = await q<{ game: string; n: string }>("select game, count(distinct player_id)::text as n from plays where date=$1::date and mode='daily' group by game", [date]);
  return Object.fromEntries(rows.map((r) => [r.game, Number(r.n)]));
}

export async function GET(req: Request) {
  return handle(async () => {
    if (!(await isAdmin())) return fail("auth", "Non autorisé.", 401);
    const u = new URL(req.url);
    const date = u.searchParams.get("date");
    if (date) {
      if (!isValidDate(date)) return fail("date", "Date invalide.");
      const day = await readDay(date);
      if (!day) return json({ date, exists: false });
      return json({ ...day, exists: true, warnings: verifyPayload(day.payload), plays: await playsCount(date) });
    }
    const from = u.searchParams.get("from") || addDays(editionDate(), -7);
    const days = Math.min(Number(u.searchParams.get("days") || 45), 120);
    const rows = await q<{ date: string; number: number; status: string; payload: DayPayload; notes: string | null }>(
      "select date::text as date, number, status, payload, notes from days where date >= $1::date and date < $2::date order by date", [from, addDays(from, days)]);
    const players = await q<{ date: string; n: string }>("select date::text as date, count(*)::text as n from runs where mode='daily' and finished_at is not null and date >= $1::date and date < $2::date group by date", [from, addDays(from, days)]);
    return json({
      today: editionDate(), from, days,
      items: Array.from({ length: days }, (_, i) => {
        const d = addDays(from, i), r = rows.find((x) => x.date === d);
        return r ? { date: d, number: r.number, status: r.status, notes: r.notes, warnings: verifyPayload(r.payload).length, players: Number(players.find((p) => p.date === d)?.n ?? 0) }
          : { date: d, number: null, status: "absent", warnings: 0, players: 0 };
      }),
    });
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    if (!(await isAdmin())) return fail("auth", "Non autorisé.", 401);
    const b = await body(req);
    const today = editionDate();
    switch (b.action) {
      case "generate": {
        const from = isValidDate(b.from) ? b.from : today;
        const count = Math.max(1, Math.min(Number(b.count) || 14, MAX_FUTURE_DAYS));
        return json({ generated: await ensureDays(from, count) });
      }
      case "reroll":
      case "save": {
        const { date, game } = b;
        if (!isValidDate(date) || !isGameId(game)) return fail("bad", "Requête invalide.");
        if (date < worldDates().earliest) return fail("past", "On ne modifie pas une édition terminée partout dans le monde.", 409);
        if (date > addDays(today, MAX_FUTURE_DAYS)) return fail("far", "Trop loin dans le futur.", 409);
        const plays = await playsCount(date);
        if (plays[game]) return fail("played", `${plays[game]} joueur(s) ont déjà commencé ce jeu : modification bloquée.`, 409);
        const day = await getOrCreateDay(date);
        if (!dayOrder(day.payload).includes(game)) return fail("lineup", "Ce jeu ne fait pas partie de cette édition.", 409);
        let full: unknown;
        if (b.action === "reroll") full = await generateGame(date, game, `reroll-${Date.now()}`);
        else {
          full = b.payload;
          try {
            const mod = GAMES[game];
            const n = mod.rounds(full);
            mod.toPublic(full);
            for (let r = 0; r < n; r++) mod.reveal(full, r);
          } catch (e) { return fail("shape", `Structure invalide : ${(e as Error).message}`); }
          const w = GAMES[game].verify(full);
          if (w.length && !b.force) return fail("verify", `Contrôles non passés : ${w.join(" · ")}`, 422);
        }
        const payload: DayPayload = { ...day.payload, games: { ...day.payload.games, [game]: full }, used: { ...day.payload.used, [game]: GAMES[game].usedItems(full) } };
        await q("update days set payload=$2::jsonb, status='edited', updated_at=now() where date=$1::date", [date, JSON.stringify(payload)]);
        return json({ ok: true, warnings: verifyPayload(payload) });
      }
      case "status": {
        const { date, status, notes } = b;
        if (!isValidDate(date) || !["auto", "reviewed", "edited"].includes(String(status))) return fail("bad", "Requête invalide.");
        await q("update days set status=$2, notes=$3, updated_at=now() where date=$1::date", [date, status, typeof notes === "string" ? notes.slice(0, 2000) : null]);
        return json({ ok: true });
      }
      case "hide-run": {
        const { date, name } = b;
        if (!isValidDate(date) || typeof name !== "string") return fail("bad", "Requête invalide.");
        await q("update runs set hidden = not hidden where date=$1::date and mode='daily' and player_id in (select id from players where nickname=$2)", [date, name]);
        return json({ ok: true });
      }
      default:
        return fail("action", "Action inconnue.");
    }
  });
}
