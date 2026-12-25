import { body, fail, handle, json } from "@/lib/server/http";
import { isAdmin } from "@/lib/server/admin";
import { q } from "@/lib/server/db";

/** File de modération : signalements ouverts (l'e-mail est masqué, seul l'identifiant du signalement circule). */
export async function GET() {
  return handle(async () => {
    if (!(await isAdmin())) return fail("auth", "Non autorisé.", 401);
    const rows = await q<{ id: string; reason: string; details: string | null; created_at: string; nickname: string | null; bio: string | null; banned: boolean; email: string | null; n: string }>(
      `select r.id, r.reason, r.details, r.created_at, p.nickname, p.bio, p.banned,
        (select email from accounts a where a.player_id = p.id) as email,
        (select count(*)::text from reports x where x.target_id = r.target_id and x.status = 'open') as n
       from reports r join players p on p.id = r.target_id
       where r.status = 'open' order by r.created_at desc limit 200`);
    return json({ reports: rows.map((r) => ({ ...r, email: r.email ? r.email.replace(/^(.).*(@.*)$/, "$1…$2") : null, n: Number(r.n) })) });
  });
}

/**
 * Décision sur un signalement :
 * dismiss = rien à reprocher ; reset = pseudo, bio et avatar effacés ;
 * ban = reset + profil suspendu (plus de modification publique) et scores masqués des classements.
 */
export async function POST(req: Request) {
  return handle(async () => {
    if (!(await isAdmin())) return fail("auth", "Non autorisé.", 401);
    const { id, action } = await body(req);
    if (typeof id !== "string" || !["dismiss", "reset", "ban"].includes(String(action))) return fail("bad", "Requête invalide.");
    const [r] = await q<{ target_id: string }>("select target_id from reports where id=$1", [id]);
    if (!r) return fail("unknown", "Signalement introuvable.", 404);
    if (action === "reset" || action === "ban") await q("update players set nickname=null, bio=null, avatar='{}'::jsonb, showcase='[]'::jsonb where id=$1", [r.target_id]);
    if (action === "ban") {
      await q("update players set banned=true where id=$1", [r.target_id]);
      await q("update runs set hidden=true where player_id=$1", [r.target_id]);
    }
    await q("update reports set status=$2 where target_id=$1 and status='open'", [r.target_id, action === "dismiss" ? "dismissed" : "actioned"]);
    return json({ ok: true });
  });
}
