import { body, fail, handle, json } from "@/lib/server/http";
import { isMode, submit } from "@/lib/server/play";
import { clientIp, ensurePlayerId, ipHash } from "@/lib/server/player";
import { rateLimit } from "@/lib/server/ratelimit";
import { getLocale } from "@/lib/i18n/server";
import { isGameId } from "@/lib/games";
import { isValidDate } from "@/lib/time";

export async function POST(req: Request) {
  return handle(async () => {
    const ip = await clientIp();
    if (!rateLimit(`play:${ip}`, 120, 60_000)) return fail("rate", "Too many requests, wait a moment.", 429);
    const { date, mode, game, round, answer } = await body(req);
    if (!isValidDate(date) || !isMode(mode) || !isGameId(game) || typeof round !== "number") return fail("bad", "Invalid request.");
    const pid = await ensurePlayerId();
    return json(await submit(pid, date, mode, game, round, answer, ipHash(ip, date), await getLocale()));
  });
}
