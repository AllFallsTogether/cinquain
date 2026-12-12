import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { GAME_ORDER } from "@/lib/games/types";
import { addDays, diffDays, editionDate, EPOCH } from "@/lib/time";

export const dynamic = "force-dynamic";
export default function sitemap(): MetadataRoute.Sitemap {
  const today = editionDate();
  const n = Math.max(0, diffDays(today, EPOCH));
  return [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    ...GAME_ORDER.map((g) => ({ url: `${SITE_URL}/jeu/${g}`, changeFrequency: "daily" as const, priority: 0.8 })),
    { url: `${SITE_URL}/classement`, changeFrequency: "hourly", priority: 0.6 },
    { url: `${SITE_URL}/archives`, changeFrequency: "daily", priority: 0.6 },
    { url: `${SITE_URL}/a-propos`, priority: 0.4 },
    { url: `${SITE_URL}/nouveautes`, priority: 0.3 },
    { url: `${SITE_URL}/premium`, priority: 0.5 },
    ...Array.from({ length: n }, (_, i) => ({ url: `${SITE_URL}/archives/${addDays(today, -1 - i)}`, priority: 0.3 })),
  ];
}
