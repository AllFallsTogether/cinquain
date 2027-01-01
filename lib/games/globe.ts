import { tr } from "../i18n";
import { CITIES, type City } from "../content/cities";
import type { Locale } from "../i18n";
import { cityName } from "./boussole";
import { distanceKm } from "./geo";
import { clamp01, type GameModule } from "./types";

export interface GlobeFull { rounds: City[] }
export interface GlobePublic { rounds: { name: string; country: string }[] }
export interface GlobeAnswer { lat: number; lon: number }
export interface GlobeReveal { lat: number; lon: number; context: string }

/** Score plein à moins de 75 km, nul au-delà de 2 000 km. */
export const globeAccuracy = (km: number) => clamp01(1 - Math.max(0, km - 75) / 1925);

export const globe: GameModule<GlobeFull, GlobePublic, GlobeAnswer, GlobeReveal> = {
  id: "globe",
  rounds: (f) => f.rounds.length,
  generate({ rng, recentlyUsed, extraBank }) {
    const pool = [...CITIES, ...(extraBank as City[])];
    const fresh = pool.filter((c) => !recentlyUsed.has(`globe:${c.id}`));
    const source = rng.shuffle(fresh.length >= 12 ? fresh : pool);
    const chosen: City[] = [];
    // trois villes éloignées les unes des autres (régions différentes du globe)
    for (const minKm of [3500, 2000, 0]) {
      for (const c of source) {
        if (chosen.length === 3) break;
        if (!chosen.includes(c) && chosen.every((x) => distanceKm(x.lat, x.lon, c.lat, c.lon) >= minKm)) chosen.push(c);
      }
    }
    return { rounds: chosen.slice(0, 3) };
  },
  toPublic: (f, L = "en") => ({ rounds: f.rounds.map((c) => cityName(c, L)) }),
  parseAnswer(_f, _r, raw) {
    const a = raw as GlobeAnswer;
    const lat = Number(a?.lat), lon = Number(a?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    return { lat: Math.round(lat * 100) / 100, lon: Math.round(lon * 100) / 100 };
  },
  evaluate(f, round, a) {
    const c = f.rounds[round];
    const km = distanceKm(c.lat, c.lon, a.lat, a.lon);
    return { done: true, acc: globeAccuracy(km), feedback: { km: Math.round(km) } };
  },
  reveal(f, round, L = "en") {
    const c = f.rounds[round];
    const n = cityName(c, L);
    const lat = `${Math.abs(c.lat).toFixed(1)}° ${c.lat >= 0 ? "N" : "S"}`;
    const lon = `${Math.abs(c.lon).toFixed(1)}° ${c.lon >= 0 ? "E" : (tr(L, "W", "O"))}`;
    const where = n.country && n.country !== n.name ? `${n.name} (${n.country})` : n.name;
    const context = L === "fr"
      ? `${where} se trouve à ${lat}, ${lon}. Un degré de latitude vaut environ 111 km.`
      : L === "nl" ? `${where} ligt op ${lat}, ${lon}. Eén breedtegraad is ongeveer 111 km.`
      : `${where} lies at ${lat}, ${lon}. One degree of latitude is about 111 km.`;
    return { lat: c.lat, lon: c.lon, context };
  },
  verify(f) {
    const w: string[] = [];
    if (f.rounds.length !== 3) w.push("Globe doit compter 3 manches.");
    f.rounds.forEach((c, i) => { if (Math.abs(c.lat) > 90 || Math.abs(c.lon) > 180) w.push(`Globe manche ${i + 1} : coordonnées invalides.`); });
    return w;
  },
  usedItems: (f) => f.rounds.map((c) => `globe:${c.id}`),
};
