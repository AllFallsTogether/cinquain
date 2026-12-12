import { canViewImage, isMode } from "@/lib/server/play";
import { isAdmin } from "@/lib/server/admin";
import { readPlayerId } from "@/lib/server/player";
import { getOrCreateDay } from "@/lib/server/daily";
import { renderColorPng, renderDotsPng } from "@/lib/server/png";
import { isValidDate } from "@/lib/time";
import type { NueeFull } from "@/lib/games/nuee";
import type { PrismeFull } from "@/lib/games/prisme";

/** Images à durée de vue limitée (Nuée, Prisme) : jamais servies avant le démarrage de la manche. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const date = u.searchParams.get("date"), mode = u.searchParams.get("mode"), game = u.searchParams.get("game"), round = Number(u.searchParams.get("round"));
  const pid = await readPlayerId();
  const admin = await isAdmin();
  if ((!pid && !admin) || !isValidDate(date) || !isMode(mode) || (game !== "nuee" && game !== "prisme") || !Number.isInteger(round) || round < 0 || round > 2)
    return new Response("Not found", { status: 404 });
  if (!admin && !(await canViewImage(pid!, date, mode, game, round))) return new Response("Already seen", { status: 403 });
  const day = await getOrCreateDay(date);
  const src = mode === "bonus" ? day.payload.bonus ?? {} : day.payload.games;
  const png = game === "nuee"
    ? renderDotsPng((src.nuee as NueeFull).rounds[round].dots, { dark: u.searchParams.get("theme") === "dark" })
    : renderColorPng((src.prisme as PrismeFull).rounds[round].hex);
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png", "Cache-Control": "private, no-store" } });
}
