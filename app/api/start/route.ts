import { body, fail, handle, json } from "@/lib/server/http";
import { isMode, startRound } from "@/lib/server/play";
import { clientIp, ensurePlayerId } from "@/lib/server/player";
import { rateLimit } from "@/lib/server/ratelimit";
import { getLocale } from "@/lib/i18n/server";
import { isGameId } from "@/lib/games";
import { isValidDate } from "@/lib/time";

export async function POST(req: Request) {
  return handle(async () => {
    if (!rateLimit(`start:${await clientIp()}`, 60, 60_000)) return fail("rate", "Too many requests.", 429);
    const { date, mode, game, round } = await body(req);
    if (!isValidDate(date) || !isMode(mode) || !isGameId(game) || typeof round !== "number") return fail("bad", "Invalid request.");
    await startRound(await ensurePlayerId(), date, mode, game, round, await getLocale());
    return json({ ok: true });
  });
}
