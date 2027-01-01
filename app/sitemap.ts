import type { MetadataRoute } from "next";
import { FREE_ARCHIVE_DAYS, SITE_URL } from "@/lib/site";
import { GAME_ORDER } from "@/lib/games/types";
import { addDays, diffDays, editionDate, EPOCH } from "@/lib/time";

export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  const today = editionDate();
  const n = Math.max(0, diffDays(today, EPOCH));
  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/jeux`, changeFrequency: "weekly", priority: 0.8 },
    ...GAME_ORDER.map((g) => ({ url: `${SITE_URL}/jeux/${g}`, changeFrequency: "daily" as const, priority: 0.7 })),
    ...["fr", "nl"].flatMap((l) => ["/", "/jeux", ...GAME_ORDER.map((g) => `/jeux/${g}`), "/a-propos", "/premium"].map((p) => ({ url: `${SITE_URL}${p}?lang=${l}`, priority: 0.6 }))),
    { url: `${SITE_URL}/presse`, priority: 0.3 },
    { url: `${SITE_URL}/classement`, changeFrequency: "hourly", priority: 0.6 },
    { url: `${SITE_URL}/archives`, changeFrequency: "daily", priority: 0.6 },
    { url: `${SITE_URL}/a-propos`, priority: 0.4 },
    { url: `${SITE_URL}/nouveautes`, priority: 0.3 },
    { url: `${SITE_URL}/premium`, priority: 0.5 },
    ...["/cgu", "/cgv", "/confidentialite", "/mentions-legales", "/accessibilite", "/securite", "/supprimer-mon-compte"].map((p) => ({ url: `${SITE_URL}${p}`, priority: 0.1 })),
    // seules les archives gratuites sont indexées (les plus anciennes demandent Premium)
    ...Array.from({ length: Math.min(n, FREE_ARCHIVE_DAYS) }, (_, i) => ({ url: `${SITE_URL}/archives/${addDays(today, -1 - i)}`, priority: 0.3 })),
  ];
}
