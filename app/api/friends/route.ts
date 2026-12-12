import { body, fail, handle, json } from "@/lib/server/http";
import { clientIp, ensurePlayerId } from "@/lib/server/player";
import { rateLimit } from "@/lib/server/ratelimit";
import { getT } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";

/** Suivre un joueur par son pseudo (classement entre amis). */
export async function POST(req: Request) {
  return handle(async () => {
    const { t } = await getT();
    if (!rateLimit(`friends:${await clientIp()}`, 30, 60_000)) return fail("rate", t("Too many requests.", "Trop de requêtes."), 429);
    const { action, name } = await body(req);
    const pid = await ensurePlayerId();
    const nick = typeof name === "string" ? name.trim() : "";
    const [target] = await q<{ id: string; nickname: string }>("select id, nickname from players where lower(nickname)=lower($1)", [nick]);
    if (!target) return fail("unknown", t("No player with this name.", "Aucun joueur avec ce pseudo."), 404);
    if (target.id === pid) return fail("self", t("That's you!", "C'est vous !"));
    if (action === "unfollow") {
      await q("delete from follows where player_id=$1 and friend_id=$2", [pid, target.id]);
      return json({ ok: true, following: false });
    }
    const [{ n }] = await q<{ n: string }>("select count(*)::text as n from follows where player_id=$1", [pid]);
    if (Number(n) >= 200) return fail("limit", t("You follow too many players.", "Vous suivez trop de joueurs."));
    await q("insert into follows (player_id, friend_id) values ($1, $2) on conflict do nothing", [pid, target.id]);
    return json({ ok: true, following: true, name: target.nickname });
  });
}
