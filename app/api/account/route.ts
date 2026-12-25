import { cookies } from "next/headers";
import { body, fail, handle, json } from "@/lib/server/http";
import { clientIp, ensurePlayerId, PLAYER_COOKIE, readPlayerId, setPlayerCookie } from "@/lib/server/player";
import { rateLimitShared } from "@/lib/server/ratelimit";
import { EMAIL_RE, hashPassword, verifyPassword } from "@/lib/server/auth";
import { getT } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";
import { createHash, randomBytes } from "node:crypto";
import { sendMail } from "@/lib/server/mail";
import { stripe, stripeEnabled } from "@/lib/server/stripe";
import { LEGAL, SITE_URL } from "@/lib/site";

const sha = (x: string) => createHash("sha256").update(x).digest("hex");

/** Compte facultatif (e-mail + mot de passe) : retrouve la progression sur tous les appareils. */
export async function POST(req: Request) {
  return handle(async () => {
    const { t } = await getT();
    if (!(await rateLimitShared(`account:${await clientIp()}`, 10, 10 * 60_000))) return fail("rate", t("Too many attempts, try again later.", "Trop de tentatives, réessayez plus tard."), 429);
    const { action, email, password, token, terms } = await body(req);
    const mail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const pw = typeof password === "string" ? password : "";

    if (action === "logout") {
      (await cookies()).delete(PLAYER_COOKIE);
      return json({ ok: true });
    }
    if (action === "delete") {
      const pid = await readPlayerId();
      if (pid) {
        // un abonnement en cours est résilié immédiatement : on ne facture jamais un profil supprimé
        const [pl] = await q<{ stripe_sub: string | null }>("select stripe_sub from players where id=$1", [pid]);
        if (pl?.stripe_sub && stripeEnabled()) {
          try { await stripe(`subscriptions/${pl.stripe_sub}`, undefined, "DELETE"); }
          catch (e) {
            if (/no such subscription|cancell?ed/i.test((e as Error).message)) { /* déjà résilié */ }
            else { console.error("[account] résiliation Stripe", e); return fail("billing", t("Your subscription couldn't be cancelled automatically: cancel it from “Manage subscription”, then try again.", "La résiliation automatique de l'abonnement a échoué : résiliez-le depuis « Gérer l'abonnement », puis réessayez."), 502); }
          }
        }
        await q("delete from plays where player_id=$1", [pid]);
        await q("delete from players where id=$1", [pid]);
      }
      (await cookies()).delete(PLAYER_COOKIE);
      return json({ ok: true });
    }
    if (action === "forgot") {
      // réponse identique que l'adresse existe ou non (pas d'énumération des comptes)
      if (!EMAIL_RE.test(mail)) return fail("email", t("Enter a valid email address.", "Saisissez une adresse e-mail valide."));
      const [acc] = await q<{ player_id: string }>("select player_id from accounts where lower(email)=$1", [mail]);
      if (acc) {
        const raw = randomBytes(24).toString("base64url");
        await q("delete from password_resets where player_id=$1", [acc.player_id]);
        await q("insert into password_resets (token_hash, player_id, expires_at) values ($1, $2, now() + interval '1 hour')", [sha(raw), acc.player_id]);
        const link = `${SITE_URL}/reinitialiser?token=${raw}`;
        await sendMail(mail, t("Reset your Cinquain password", "Réinitialiser votre mot de passe Cinquain"),
          t(`Hello,\n\nTo choose a new password, open this link (valid for 1 hour):\n${link}\n\nIf you didn't ask for this, ignore this email.`,
            `Bonjour,\n\nPour choisir un nouveau mot de passe, ouvrez ce lien (valable 1 heure) :\n${link}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.`));
      }
      return json({ ok: true });
    }
    if (action === "reset") {
      if (typeof token !== "string" || token.length < 20 || token.length > 100) return fail("token", t("Invalid link.", "Lien invalide."));
      if (pw.length < 8 || pw.length > 200) return fail("password", t("Password: 8 characters minimum.", "Mot de passe : 8 caractères minimum."));
      const [r] = await q<{ player_id: string }>("update password_resets set used=true where token_hash=$1 and not used and expires_at > now() returning player_id", [sha(token)]);
      if (!r) return fail("token", t("This link has expired or was already used.", "Ce lien a expiré ou a déjà servi."), 410);
      await q("update accounts set pass_hash=$2 where player_id=$1", [r.player_id, await hashPassword(pw)]);
      await setPlayerCookie(r.player_id);
      return json({ ok: true });
    }
    if (!EMAIL_RE.test(mail)) return fail("email", t("Enter a valid email address.", "Saisissez une adresse e-mail valide."));
    if (pw.length < 8 || pw.length > 200) return fail("password", t("Password: 8 characters minimum.", "Mot de passe : 8 caractères minimum."));

    if (action === "register") {
      if (terms !== true) return fail("terms", t(`Please accept the terms of use and confirm you are ${LEGAL.minAge} or older (or have a parent's consent).`, `Acceptez les conditions d'utilisation et confirmez avoir ${LEGAL.minAge} ans ou plus (ou l'accord d'un parent).`));
      const pid = await ensurePlayerId();
      const [existing] = await q<{ player_id: string }>("select player_id from accounts where lower(email)=$1", [mail]);
      if (existing) return fail("taken", t("An account already exists with this email: log in instead.", "Un compte existe déjà avec cet e-mail : connectez-vous."), 409);
      const [mine] = await q("select 1 from accounts where player_id=$1", [pid]);
      if (mine) return fail("has-account", t("This profile already has an account.", "Ce profil a déjà un compte."), 409);
      await q("insert into accounts (player_id, email, pass_hash, terms_version, terms_accepted_at) values ($1, $2, $3, $4, now())", [pid, mail, await hashPassword(pw), LEGAL.termsVersion]);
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
