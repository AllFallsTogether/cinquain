import { NextResponse, type NextRequest } from "next/server";

/**
 * 1. Protection CSRF en profondeur : les cookies sont déjà SameSite=Lax, mais on refuse en plus
 *    toute requête d'écriture vers l'API venant d'un autre site (en-têtes Origin / Sec-Fetch-Site).
 *    Exceptions : le webhook Stripe et la tâche planifiée, appelés de serveur à serveur.
 * 2. Langue des pages : `?lang=fr`, `?lang=nl` ou `?lang=en` force la langue (et la mémorise) — ce sont les URL
 *    que les moteurs de recherche indexent pour chaque langue (balises hreflang). Sans cookie
 *    ni paramètre, la langue du navigateur (Accept-Language) choisit le français, le néerlandais ou l'anglais.
 * 3. Application Android (Trusted Web Activity) : l'appli ouvre `/?source=android` et Chrome envoie
 *    le référent `android-app://…`. On le mémorise (cookie cq_app) pour appliquer les règles de
 *    Google Play : pas d'achat de contenu numérique hors Google Play dans l'appli (lib/app-mode.ts).
 */
const OPEN = [/^\/api\/billing\/webhook/, /^\/api\/cron\//];
const LANG_COOKIE = "cq_lang";
const APP_COOKIE = "cq_app";

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (path.startsWith("/api/")) return api(req, path);
  return page(req, path);
}

function api(req: NextRequest, path: string) {
  const m = req.method;
  if (m === "GET" || m === "HEAD" || m === "OPTIONS") return NextResponse.next();
  if (OPEN.some((r) => r.test(path))) return NextResponse.next();
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return deny();
  const origin = req.headers.get("origin");
  if (origin) {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    let oh = "";
    try { oh = new URL(origin).host; } catch { return deny(); }
    if (!host || oh !== host) return deny();
  }
  return NextResponse.next();
}

function page(req: NextRequest, path: string) {
  void path;
  const param = req.nextUrl.searchParams.get("lang");
  const forced = param === "fr" || param === "en" || param === "nl" ? param : null;
  const cookie = req.cookies.get(LANG_COOKIE)?.value;
  const accept = (req.headers.get("accept-language") || "").toLowerCase();
  // première langue du navigateur : fr-BE → français, nl-BE → néerlandais, le reste → anglais
  const first = accept.split(",")[0]?.trim() ?? "";
  const guessed = !cookie && !forced ? (/^fr\b/.test(first) ? "fr" : /^nl\b/.test(first) ? "nl" : null) : null;
  const lang = forced ?? guessed;

  const src = req.nextUrl.searchParams.get("source");
  const fromApp = src === "android" || (req.headers.get("referer") || "").startsWith("android-app://");
  const leaveApp = src === "web";
  const appCookie = req.cookies.get(APP_COOKIE)?.value;
  const setApp = fromApp && appCookie !== "android" ? "android" : leaveApp && appCookie ? "" : null;

  const secure = req.nextUrl.protocol === "https:";
  let res: NextResponse;
  if ((lang && lang !== cookie) || setApp !== null) {
    // les choix sont transmis au rendu serveur via l'en-tête Cookie de la requête
    const headers = new Headers(req.headers);
    const jar = (req.headers.get("cookie") || "").split(/;\s*/).filter((c) => c && !(lang && c.startsWith(`${LANG_COOKIE}=`)) && !(setApp !== null && c.startsWith(`${APP_COOKIE}=`)));
    if (lang) jar.push(`${LANG_COOKIE}=${lang}`);
    if (setApp) jar.push(`${APP_COOKIE}=${setApp}`);
    headers.set("cookie", jar.join("; "));
    res = NextResponse.next({ request: { headers } });
    if (forced) res.cookies.set(LANG_COOKIE, forced, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 395, secure });
    if (setApp) res.cookies.set(APP_COOKIE, setApp, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 395, secure, httpOnly: true });
    else if (setApp === "") res.cookies.delete(APP_COOKIE);
  } else res = NextResponse.next();

  // les versions linguistiques (hreflang) sont déclarées dans le <head> de chaque page (lib/i18n/seo.ts)
  res.headers.append("Vary", "Accept-Language, Cookie");
  return res;
}

function deny() {
  return NextResponse.json({ error: { code: "origin", message: "Cross-site request refused." } }, { status: 403 });
}

export const config = {
  // tout sauf les fichiers statiques et les images générées
  matcher: ["/((?!_next/static|_next/image|favicon|icon|apple-icon|manifest|sw.js|offline|icons/|robots.txt|sitemap.xml|ads.txt|\\.well-known|press/).*)"],
};
