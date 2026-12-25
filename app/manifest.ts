import type { MetadataRoute } from "next";
import { getLocale } from "@/lib/i18n/server";

/** Manifeste de l'application web : installation (écran d'accueil) et base de l'appli Android (TWA). */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const fr = (await getLocale()) === "fr";
  return {
    id: "/",
    name: fr ? "Cinquain — cinq jeux par jour" : "Cinquain — five daily games",
    short_name: "Cinquain",
    description: fr
      ? "Cinq jeux courts et originaux chaque jour, à minuit chez vous : lieux, perception, temps, grandeurs, mémoire."
      : "Five short, original games every day at your midnight: places, perception, time, magnitudes, memory.",
    lang: fr ? "fr" : "en",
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
      { name: fr ? "Jouer l'édition du jour" : "Play today's edition", short_name: fr ? "Jouer" : "Play", url: "/?source=pwa", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: fr ? "Classement" : "Leaderboard", url: "/classement", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
    prefer_related_applications: false,
  };
}
