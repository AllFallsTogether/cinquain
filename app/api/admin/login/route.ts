import { cookies } from "next/headers";
import { body, fail, handle, json } from "@/lib/server/http";
import { ADMIN_COOKIE, adminConfig, adminToken, checkPassword } from "@/lib/server/admin";
import { cookieOptions } from "@/lib/server/cookies";
import { clientIp } from "@/lib/server/player";
import { rateLimitShared } from "@/lib/server/ratelimit";

/** Indique comment le mot de passe est configuré (jamais sa valeur). */
export async function GET() {
  const { source } = adminConfig();
  return json({ source });
}

export async function POST(req: Request) {
  return handle(async () => {
    const { source } = adminConfig();
    if (source === "missing") return fail("not-configured", "ADMIN_PASSWORD n'est pas défini. Ajoutez-le dans .env.local (ou dans les variables de l'hébergeur), puis redémarrez le serveur.", 503);
    if (!(await rateLimitShared(`admin-login:${await clientIp()}`, 10, 10 * 60_000))) return fail("rate", "Trop de tentatives : réessayez dans 10 minutes.", 429);
    const { password } = await body(req);
    if (typeof password !== "string" || !checkPassword(password)) {
      const hint = source === "dev-default"
        ? " Aucun ADMIN_PASSWORD n'est lu par le serveur : le mot de passe de développement est « cinquain-admin ». Vérifiez que la variable est bien dans .env.local (pas .env.example) et redémarrez « npm run dev »."
        : " Après avoir modifié .env.local, redémarrez le serveur.";
      return fail("auth", "Mot de passe incorrect." + hint, 401);
    }
    (await cookies()).set(ADMIN_COOKIE, adminToken()!, await cookieOptions(60 * 60 * 12, "strict"));
    return json({ ok: true });
  });
}
export async function DELETE() {
  (await cookies()).delete(ADMIN_COOKIE);
  return json({ ok: true });
}
