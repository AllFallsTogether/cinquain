import { readPlayerId } from "@/lib/server/player";
import { q } from "@/lib/server/db";

/** Droit d'accès et de portabilité (RGPD, art. 15 et 20) : toutes les données liées au profil, en JSON. */
export async function GET() {
  const pid = await readPlayerId();
  if (!pid) return new Response("No profile", { status: 404 });
  const [player] = await q("select nickname, avatar, bio, country, fav_game, showcase, freezes, premium_until, created_at from players where id=$1", [pid]);
  if (!player) return new Response("No profile", { status: 404 });
  const [account] = await q("select email, created_at from accounts where player_id=$1", [pid]);
  const runs = await q("select date::text as date, mode, started_at, finished_at, total, share_id from runs where player_id=$1 order by date", [pid]);
  const plays = await q("select date::text as date, mode, game, round, answers, acc, done, started_at from plays where player_id=$1 order by date, game, round", [pid]);
  const follows = await q("select p.nickname, f.created_at from follows f join players p on p.id=f.friend_id where f.player_id=$1", [pid]);
  const freezes = await q("select date::text as date from streak_freezes where player_id=$1", [pid]);
  const data = { exportedAt: new Date().toISOString(), profile: player, account: account ?? null, runs, plays, follows, streakFreezes: freezes };
  return new Response(JSON.stringify(data, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="cinquain-mes-donnees.json"`, "Cache-Control": "no-store" },
  });
}
