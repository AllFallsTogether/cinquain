import { tr } from "@/lib/i18n";
import { ADSENSE_CLIENT } from "@/lib/ads";
import { playerTz } from "@/lib/server/clock";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/instrument-sans/index.css";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AppProvider } from "@/components/AppProvider";
import { progressSummary, todayState } from "@/lib/server/today";
import { meSummary, readPrefs } from "@/lib/server/me";
import { readPlayerId } from "@/lib/server/player";
import { getLocale } from "@/lib/i18n/server";
import { NL } from "@/lib/i18n/nl";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { appPlatform } from "@/lib/server/appmode";

export async function generateMetadata(): Promise<Metadata> {
  const L = await getLocale();
  const fr = L === "fr";
  const title = tr(L, `${SITE_NAME} — five daily games`, `${SITE_NAME} — cinq jeux par jour`);
  const description = fr
    ? "Géographie, perception, histoire, ordres de grandeur et mémoire : cinq jeux originaux tirés chaque nuit parmi onze, identiques pour tous. Gratuit, sans inscription."
    : "Geography, perception, history, orders of magnitude and memory: five original games drawn every night from eleven, the same for everyone. Free, no sign-up.";
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${SITE_NAME}` },
    description, applicationName: SITE_NAME,
    openGraph: { type: "website", siteName: SITE_NAME, locale: L === "fr" ? "fr_BE" : L === "nl" ? "nl_BE" : "en_GB", title, description: SITE_TAGLINE[L], images: [{ url: "/api/og/site", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image" },
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
    icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }], apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }] },
    // Validation du site par AdSense (méthode « balise meta »), seulement si un compte est configuré.
    ...(ADSENSE_CLIENT ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
  };
}
export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f5f4f0" }, { media: "(prefers-color-scheme: dark)", color: "#111216" }],
  width: "device-width", initialScale: 1, viewportFit: "cover",
};

/** Applique le thème avant le premier rendu (aucun flash), même en mode « système ». */
const THEME_SCRIPT = `(function(){try{var d=document.documentElement,t=d.getAttribute('data-pref-theme');if(t==='system'){d.setAttribute('data-theme',matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}}catch(e){}try{var z=Intl.DateTimeFormat().resolvedOptions().timeZone;if(z&&document.cookie.indexOf('cq_tz='+z)<0)document.cookie='cq_tz='+z+';path=/;max-age=31536000;samesite=lax'}catch(e){}})()`;
/* Ce script applique le thème avant le premier rendu et transmet au serveur le fuseau horaire de l'appareil (cookie cq_tz). */

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const L = await getLocale();
  const prefs = await readPrefs();
  const pid = await readPlayerId();
  const [s, me, tz, platform] = await Promise.all([todayState(L), meSummary(pid, L), playerTz(), appPlatform()]);
  return (
    <html lang={L} data-pref-theme={prefs.theme} data-theme={prefs.theme === "system" ? undefined : prefs.theme}
      data-motion={prefs.motion === "reduced" ? "reduced" : "full"} data-contrast={prefs.contrast ? "high" : "normal"} data-text={prefs.text} data-readable={prefs.readable ? "on" : "off"} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body>
        <AppProvider L={L} nl={L === "nl" ? NL : undefined} prefs={prefs} me={me} today={s ? progressSummary(s) : null} serverTz={tz} platform={platform}>
          <a href="#content" className="sr-only">{tr(L, "Skip to content", "Aller au contenu")}</a>
          <Header />
          <main id="content">{children}</main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
