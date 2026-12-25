import { body, fail, handle, json } from "@/lib/server/http";
import { clientIp, ipHash, readPlayerId } from "@/lib/server/player";
import { rateLimitShared } from "@/lib/server/ratelimit";
import { getT } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";
import { REPORT_REASONS } from "@/lib/report";
import { randomBytes } from "node:crypto";

/** Mécanisme de notification (règlement européen sur les services numériques, art. 16) : signaler un profil public. */
export async function POST(req: Request) {
  return handle(async () => {
    const { t } = await getT();
    const ip = await clientIp();
    if (!(await rateLimitShared(`report:${ip}`, 8, 60 * 60_000))) return fail("rate", t("Too many reports, try again later.", "Trop de signalements, réessayez plus tard."), 429);
    const b = await body(req);
    const name = typeof b.name === "string" ? b.name.trim().slice(0, 40) : "";
    const reason = typeof b.reason === "string" && (REPORT_REASONS as readonly string[]).includes(b.reason) ? b.reason : null;
    const details = typeof b.details === "string" ? b.details.trim().slice(0, 1000) : "";
    if (!name || !reason) return fail("bad", t("Choose a reason.", "Choisissez un motif."));
    const [target] = await q<{ id: string }>("select id from players where lower(nickname)=lower($1)", [name]);
    if (!target) return fail("unknown", t("Profile not found.", "Profil introuvable."), 404);
    const reporter = (await readPlayerId()) ?? "anon";
    if (reporter === target.id) return fail("self", t("You can't report yourself.", "Vous ne pouvez pas vous signaler vous-même."));
    const rh = ipHash(`${reporter}|${ip}`, "report");
    const dup = await q("select 1 from reports where target_id=$1 and reporter_hash=$2 and status='open'", [target.id, rh]);
    if (!dup.length) await q("insert into reports (id, target_id, reporter_hash, reason, details) values ($1, $2, $3, $4, $5)", [randomBytes(9).toString("base64url"), target.id, rh, reason, details || null]);
    return json({ ok: true });
  });
}
