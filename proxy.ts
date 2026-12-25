import { NextResponse, type NextRequest } from "next/server";

/**
 * 1. Protection CSRF en profondeur : les cookies sont déjà SameSite=Lax, mais on refuse en plus
 *    toute requête d'écriture vers l'API venant d'un autre site (en-têtes Origin / Sec-Fetch-Site).
 *    Exceptions : le webhook Stripe et la tâche planifiée, appelés de serveur à serveur.
 * 2. Langue des pages : `?lang=fr` ou `?lang=en` force la langue (et la mémorise) — ce sont les URL
 *    que les moteurs de recherche indexent pour chaque langue (balises hreflang). Sans cookie
 *    ni paramètre, la langue du navigateur (Accept-Language) choisit le français ou l'anglais.
 */
const OPEN = [/^\/api\/billing\/webhook/, /^\/api\/cron\//];
const LANG_COOKIE = "cq_lang";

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
  const param = req.nextUrl.searchParams.get("lang");
  const forced = param === "fr" || param === "en" ? param : null;
  const cookie = req.cookies.get(LANG_COOKIE)?.value;
  const accept = (req.headers.get("accept-language") || "").toLowerCase();
  const guessed = !cookie && !forced && /^\s*fr\b/.test(accept) ? "fr" : null;
  const lang = forced ?? guessed;

  let res: NextResponse;
  if (lang && lang !== cookie) {
    // la langue choisie est transmise au rendu serveur via l'en-tête Cookie de la requête
    const headers = new Headers(req.headers);
    const others = (req.headers.get("cookie") || "").split(/;\s*/).filter((c) => c && !c.startsWith(`${LANG_COOKIE}=`));
    headers.set("cookie", [...others, `${LANG_COOKIE}=${lang}`].join("; "));
    res = NextResponse.next({ request: { headers } });
    if (forced) res.cookies.set(LANG_COOKIE, forced, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 395, secure: req.nextUrl.protocol === "https:" });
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
  matcher: ["/((?!_next/static|_next/image|favicon|icon|apple-icon|manifest|robots.txt|sitemap.xml|ads.txt|\\.well-known|press/).*)"],
};
