import { today as todayFor } from "@/lib/server/clock";
import { handle, json, fail } from "@/lib/server/http";
import { getState, isMode } from "@/lib/server/play";
import { readPlayerId } from "@/lib/server/player";
import { getLocale } from "@/lib/i18n/server";
import { editionDate, isValidDate } from "@/lib/time";

export async function GET(req: Request) {
  return handle(async () => {
    const u = new URL(req.url);
    const date = u.searchParams.get("date") || (await todayFor());
    if (!isValidDate(date)) return fail("date", "Invalid date.");
    const m = u.searchParams.get("mode");
    return json(await getState(await readPlayerId(), date, isMode(m) ? m : undefined, await getLocale()));
  });
}
