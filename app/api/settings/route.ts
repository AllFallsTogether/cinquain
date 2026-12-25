import { cookies } from "next/headers";
import { body, handle, json } from "@/lib/server/http";
import { isLocale, LOCALE_COOKIE } from "@/lib/i18n";
import { normalizePrefs, PREFS_COOKIE } from "@/lib/prefs";
import { isHttps } from "@/lib/server/cookies";

/** Langue et préférences d'affichage : cookies lisibles par le serveur (aucun flash au chargement). */
export async function POST(req: Request) {
  return handle(async () => {
    const b = await body(req);
    const jar = await cookies();
    const opts = { sameSite: "lax" as const, secure: await isHttps(), path: "/", maxAge: 60 * 60 * 24 * 395 };
    if (isLocale(b.lang)) jar.set(LOCALE_COOKIE, b.lang, opts);
    if (b.prefs && typeof b.prefs === "object") jar.set(PREFS_COOKIE, JSON.stringify(normalizePrefs(b.prefs)), opts);
    return json({ ok: true });
  });
}
