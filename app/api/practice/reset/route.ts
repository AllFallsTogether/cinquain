import { body, fail, handle, json } from "@/lib/server/http";
import { resetPractice } from "@/lib/server/play";
import { readPlayerId } from "@/lib/server/player";
import { isValidDate } from "@/lib/time";

export async function POST(req: Request) {
  return handle(async () => {
    const { date } = await body(req);
    const pid = await readPlayerId();
    if (!pid || !isValidDate(date)) return fail("bad", "Requête invalide.");
    await resetPractice(pid, date);
    return json({ ok: true });
  });
}
