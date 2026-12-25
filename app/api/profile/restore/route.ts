import { body, fail, handle, json } from "@/lib/server/http";
import { clientIp, isPlayerId, setPlayerCookie } from "@/lib/server/player";
import { rateLimitShared } from "@/lib/server/ratelimit";
import { getT } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";

/** Transfert de progression vers un autre appareil grâce au code personnel. */
export async function POST(req: Request) {
  return handle(async () => {
    const { t } = await getT();
    if (!(await rateLimitShared(`restore:${await clientIp()}`, 5, 10 * 60_000))) return fail("rate", t("Too many attempts, try again later.", "Trop de tentatives, réessayez plus tard."), 429);
    const { code } = await body(req);
    const c = typeof code === "string" ? code.trim() : "";
    if (!isPlayerId(c)) return fail("code", t("Invalid code.", "Code invalide."));
    const found = await q("select 1 from players where id=$1", [c]);
    if (!found.length) return fail("code", t("Unknown code.", "Code inconnu."), 404);
    // un profil protégé par un compte ne se récupère qu'avec l'e-mail et le mot de passe
    const acc = await q("select 1 from accounts where player_id=$1", [c]);
    if (acc.length) return fail("account", t("This profile is protected by an account: log in with your email and password.", "Ce profil est protégé par un compte : connectez-vous avec votre e-mail et votre mot de passe."), 403);
    await setPlayerCookie(c);
    return json({ ok: true });
  });
}
