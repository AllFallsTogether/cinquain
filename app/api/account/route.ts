import { cookies } from "next/headers";
import { body, fail, handle, json } from "@/lib/server/http";
import { clientIp, ensurePlayerId, PLAYER_COOKIE, readPlayerId, setPlayerCookie } from "@/lib/server/player";
import { rateLimit } from "@/lib/server/ratelimit";
import { EMAIL_RE, hashPassword, verifyPassword } from "@/lib/server/auth";
import { getT } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";

/** Compte facultatif (e-mail + mot de passe) : retrouve la progression sur tous les appareils. */
export async function POST(req: Request) {
  return handle(async () => {
    const { t } = await getT();
    if (!rateLimit(`account:${await clientIp()}`, 10, 10 * 60_000)) return fail("rate", t("Too many attempts, try again later.", "Trop de tentatives, réessayez plus tard."), 429);
    const { action, email, password } = await body(req);
    const mail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const pw = typeof password === "string" ? password : "";

    if (action === "logout") {
      (await cookies()).delete(PLAYER_COOKIE);
      return json({ ok: true });
    }
    if (action === "delete") {
      const pid = await readPlayerId();
      if (pid) await q("delete from players where id=$1", [pid]);
      (await cookies()).delete(PLAYER_COOKIE);
      return json({ ok: true });
    }
    if (!EMAIL_RE.test(mail)) return fail("email", t("Enter a valid email address.", "Saisissez une adresse e-mail valide."));
    if (pw.length < 8 || pw.length > 200) return fail("password", t("Password: 8 characters minimum.", "Mot de passe : 8 caractères minimum."));

    if (action === "register") {
      const pid = await ensurePlayerId();
      const [existing] = await q<{ player_id: string }>("select player_id from accounts where lower(email)=$1", [mail]);
      if (existing) return fail("taken", t("An account already exists with this email: log in instead.", "Un compte existe déjà avec cet e-mail : connectez-vous."), 409);
      const [mine] = await q("select 1 from accounts where player_id=$1", [pid]);
      if (mine) return fail("has-account", t("This profile already has an account.", "Ce profil a déjà un compte."), 409);
      await q("insert into accounts (player_id, email, pass_hash) values ($1, $2, $3)", [pid, mail, await hashPassword(pw)]);
      return json({ ok: true });
    }
    if (action === "login") {
      const [acc] = await q<{ player_id: string; pass_hash: string }>("select player_id, pass_hash from accounts where lower(email)=$1", [mail]);
      if (!acc || !(await verifyPassword(pw, acc.pass_hash))) return fail("auth", t("Wrong email or password.", "E-mail ou mot de passe incorrect."), 401);
      await setPlayerCookie(acc.player_id);
      return json({ ok: true });
    }
    return fail("bad", "Invalid request.");
  });
}
