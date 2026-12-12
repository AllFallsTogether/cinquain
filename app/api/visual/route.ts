import { canViewImage, isMode } from "@/lib/server/play";
import { isAdmin } from "@/lib/server/admin";
import { readPlayerId } from "@/lib/server/player";
import { dayBonusOrder, dayOrder, getOrCreateDay } from "@/lib/server/daily";
import { renderColorPng, renderDotsPng } from "@/lib/server/png";
import { renderToneWav } from "@/lib/server/wav";
import { isValidDate } from "@/lib/time";
import type { NueeFull } from "@/lib/games/nuee";
import type { PrismeFull } from "@/lib/games/prisme";
import type { DiapasonFull } from "@/lib/games/diapason";
import type { EchoFull } from "@/lib/games/echo";
import type { MosaiqueFull } from "@/lib/games/mosaique";
import type { GameId } from "@/lib/games";

const LIMITED = ["nuee", "prisme", "diapason", "echo", "mosaique"] as const;
type Limited = (typeof LIMITED)[number];
const NO_STORE = { "Cache-Control": "private, no-store" };

/**
 * Contenus à durée de vue (ou d'écoute) limitée : jamais servis avant le démarrage de la manche,
 * deux fois au plus dans les 20 secondes qui suivent, puis librement une fois la manche jouée.
 */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const date = u.searchParams.get("date"), mode = u.searchParams.get("mode"), game = u.searchParams.get("game") as Limited, round = Number(u.searchParams.get("round"));
  const pid = await readPlayerId();
  const admin = await isAdmin();
  if ((!pid && !admin) || !isValidDate(date) || !isMode(mode) || !LIMITED.includes(game) || !Number.isInteger(round) || round < 0 || round > 2)
    return new Response("Not found", { status: 404 });
  const day = await getOrCreateDay(date);
  const order: GameId[] = mode === "bonus" ? dayBonusOrder(day.payload) : dayOrder(day.payload);
  if (!order.includes(game)) return new Response("Not found", { status: 404 });
  if (!admin && !(await canViewImage(pid!, date, mode, game, round))) return new Response("Already seen", { status: 403 });
  const src = (mode === "bonus" ? day.payload.bonus ?? {} : day.payload.games) as Record<string, any>;
  switch (game) {
    case "nuee": {
      const png = renderDotsPng((src.nuee as NueeFull).rounds[round].dots, { dark: u.searchParams.get("theme") === "dark" });
      return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", ...NO_STORE } });
    }
    case "prisme":
      return new Response(new Uint8Array(renderColorPng((src.prisme as PrismeFull).rounds[round].hex)), { headers: { "Content-Type": "image/png", ...NO_STORE } });
    case "diapason": {
      const r = (src.diapason as DiapasonFull).rounds[round];
      return new Response(new Uint8Array(renderToneWav(r.hz, r.seconds, r.wave)), { headers: { "Content-Type": "audio/wav", ...NO_STORE } });
    }
    case "echo": {
      const r = (src.echo as EchoFull).rounds[round];
      return Response.json({ seq: r.seq, stepMs: r.stepMs }, { headers: NO_STORE });
    }
    case "mosaique": {
      const r = (src.mosaique as MosaiqueFull).rounds[round];
      return Response.json({ cells: r.cells, size: r.size }, { headers: NO_STORE });
    }
  }
}
