import { tr } from "@/lib/i18n";
import type { MetadataRoute } from "next";
import { getLocale } from "@/lib/i18n/server";

/** Manifeste de l'application web : installation (écran d'accueil) et base de l'appli Android (TWA). */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const L = await getLocale();
  return {
    id: "/",
    name: tr(L, "Cinquain — five daily games", "Cinquain — cinq jeux par jour"),
    short_name: "Cinquain",
    description: tr(L, "Five short, original games every day at your midnight: places, perception, time, magnitudes, memory.",
      "Cinq jeux courts et originaux chaque jour, à minuit chez vous : lieux, perception, temps, grandeurs, mémoire."),
    lang: L,
    dir: "ltr",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f5f4f0",
    theme_color: "#f5f4f0",
    categories: ["games", "education", "entertainment"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    shortcuts: [
      { name: tr(L, "Play today's edition", "Jouer l'édition du jour"), short_name: tr(L, "Play", "Jouer"), url: "/?source=pwa", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: tr(L, "Leaderboard", "Classement"), url: "/classement", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
    prefer_related_applications: false,
  };
}
