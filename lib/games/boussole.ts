import { CITIES, type City } from "../content/cities";
import { CITIES_EN } from "../content/cities.en";
import { cityNl } from "../content/cities.nl";
import type { Locale } from "../i18n";
import { angleDiff, compassName, distanceKm, greatCircleBearing, rhumbBearing } from "./geo";
import { clamp01, type GameModule } from "./types";

export interface BoussoleRound {
  from: City; to: City;
  bearing: number; rhumb: number; distance: number; kind: "proche" | "lointain" | "piege";
}
export interface BoussoleFull { rounds: BoussoleRound[] }
export interface BoussolePublic { rounds: { from: Pick<City, "name" | "country">; to: Pick<City, "name" | "country">; kind: string }[] }
export interface BoussoleReveal {
  bearing: number; rhumb: number; distance: number; cardinal: string; context: string;
  from: { lat: number; lon: number }; to: { lat: number; lon: number };
}

const KINDS: { kind: BoussoleRound["kind"]; ok: (d: number, gap: number) => boolean }[] = [
  { kind: "proche", ok: (d, gap) => d > 700 && d < 3200 && gap < 12 },
  { kind: "lointain", ok: (d, gap) => d > 4500 && d < 13000 && gap >= 6 && gap < 25 },
  { kind: "piege", ok: (d, gap) => d > 5500 && d < 14500 && gap >= 30 },
];

export function makeRound(from: City, to: City, kind: BoussoleRound["kind"]): BoussoleRound {
  const bearing = greatCircleBearing(from.lat, from.lon, to.lat, to.lon);
  const rhumb = rhumbBearing(from.lat, from.lon, to.lat, to.lon);
  return { from, to, kind, bearing: Math.round(bearing * 10) / 10, rhumb: Math.round(rhumb * 10) / 10, distance: Math.round(distanceKm(from.lat, from.lon, to.lat, to.lon)) };
}

function pairId(a: City, b: City) { return `boussole:${a.id}>${b.id}`; }

/** Nom localisé d'une ville (banque intégrée, ou champs « en » d'un contenu ajouté). */
export function cityName(c: City, L: Locale) {
  if (L === "fr") return { name: c.name, country: c.country };
  const nl = L === "nl" ? cityNl(c.id) : undefined;
  if (nl) return { name: nl[0], country: nl[1] };
  const en = CITIES_EN[c.id];
  return { name: en?.[0] ?? c.en?.name ?? c.name, country: en?.[1] ?? c.en?.country ?? c.country };
}

export function contextFor(r: BoussoleRound, L: Locale = "fr"): string {
  const gap = angleDiff(r.bearing, r.rhumb);
  if (L === "en") {
    const km = r.distance.toLocaleString("en-GB");
    const to = cityName(r.to, L).name, from = cityName(r.from, L).name;
    const base = `${to} is ${km} km from ${from} as the crow flies. The shortest route sets off ${compassName(r.bearing, "en")} (${Math.round(r.bearing)}°).`;
    if (gap >= 20) return `${base} On a classic flat map, the straight line would point at ${Math.round(r.rhumb)}° (${compassName(r.rhumb, "en")}): ${Math.round(gap)}° off. On a sphere the shortest path curves and passes much closer to the ${r.from.lat >= 0 ? "North" : "South"} Pole than the map suggests.`;
    if (gap >= 6) return `${base} A flat map would have fooled you by about ${Math.round(gap)}°: over long distances, a round Earth bends straight lines.`;
    return `${base} Here the flat map barely lies: ${gap < 1 ? "less than a degree" : `${Math.round(gap)} degree${gap < 1.5 ? "" : "s"}`} of difference.`;
  }
  if (L === "nl") {
    const km = r.distance.toLocaleString("nl-BE");
    const to = cityName(r.to, L).name, from = cityName(r.from, L).name;
    const base = `${to} ligt hemelsbreed ${km} km van ${from}. De kortste route vertrekt naar het ${compassName(r.bearing, "nl")} (${Math.round(r.bearing)}°).`;
    if (gap >= 20) return `${base} Op een klassieke platte kaart zou de rechte lijn naar ${Math.round(r.rhumb)}° wijzen (${compassName(r.rhumb, "nl")}): ${Math.round(gap)}° verschil. Op een bol buigt de kortste weg af en komt hij veel dichter bij de ${r.from.lat >= 0 ? "Noordpool" : "Zuidpool"} dan de kaart doet vermoeden.`;
    if (gap >= 6) return `${base} Een platte kaart had je ongeveer ${Math.round(gap)}° misleid: over lange afstanden buigt een ronde aarde rechte lijnen.`;
    return `${base} Hier liegt de platte kaart nauwelijks: ${gap < 1 ? "minder dan een graad" : `${Math.round(gap)} graden`} verschil.`;
  }
  const km = r.distance.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0");
  const card = compassName(r.bearing, "fr");
  const base = `${r.to.name} est à ${km} km de ${r.from.name} à vol d'oiseau. Le plus court chemin part vers ${/^[eo]/.test(card) ? "l'" : "le "}${card} (${Math.round(r.bearing)}°).`;
  if (gap >= 20) {
    const towardPole = r.from.lat >= 0 ? "du pôle Nord" : "du pôle Sud";
    return `${base} Sur une carte classique, la ligne droite viserait ${Math.round(r.rhumb)}° (${compassName(r.rhumb, "fr")}) : un écart de ${Math.round(gap)}°. Sur une sphère, le chemin le plus court s'incurve et passe bien plus près ${towardPole} que ce que suggère la carte.`;
  }
  if (gap >= 6) return `${base} La carte classique vous aurait trompé d'environ ${Math.round(gap)}° : sur de longues distances, la Terre ronde tord les lignes droites.`;
  return `${base} Ici la carte classique ne ment presque pas : écart de ${gap < 1 ? "moins d'un" : Math.round(gap)} degré${gap < 2 ? "" : "s"}.`;
}

export const boussole: GameModule<BoussoleFull, BoussolePublic, number, BoussoleReveal> = {
  id: "boussole",
  rounds: (f) => f.rounds.length,
  generate({ rng, recentlyUsed, extraBank }) {
    const pool = [...CITIES, ...(extraBank as City[])];
    const rounds: BoussoleRound[] = [];
    const usedCities = new Set<string>();
    for (const { kind, ok } of KINDS) {
      let found: BoussoleRound | null = null;
      for (let attempt = 0; attempt < 8000 && !found; attempt++) {
        const a = rng.pick(pool), b = rng.pick(pool);
        if (a.id === b.id || usedCities.has(a.id) || usedCities.has(b.id)) continue;
        // anti-répétition stricte, puis assouplie si le stock est épuisé
        if (attempt < 6000 && (recentlyUsed.has(pairId(a, b)) || recentlyUsed.has(pairId(b, a)))) continue;
        const r = makeRound(a, b, kind);
        if (ok(r.distance, angleDiff(r.bearing, r.rhumb))) found = r;
      }
      if (!found) throw new Error(`Boussole : impossible de trouver une paire « ${kind} »`);
      usedCities.add(found.from.id); usedCities.add(found.to.id);
      rounds.push(found);
    }
    return { rounds };
  },
  toPublic: (f, L = "en") => ({ rounds: f.rounds.map((r) => ({ from: cityName(r.from, L), to: cityName(r.to, L), kind: r.kind })) }),
  parseAnswer(_f, _r, raw) {
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0 || n >= 360.0001) return null;
    return Math.round(n * 10) / 10;
  },
  evaluate(f, round, answer) {
    const err = angleDiff(answer, f.rounds[round].bearing);
    return { done: true, acc: clamp01(1 - Math.max(0, err - 2) / 88) };
  },
  reveal(f, round, L = "en") {
    const r = f.rounds[round];
    return { bearing: r.bearing, rhumb: r.rhumb, distance: r.distance, cardinal: compassName(r.bearing, L), context: contextFor(r, L), from: { lat: r.from.lat, lon: r.from.lon }, to: { lat: r.to.lat, lon: r.to.lon } };
  },
  verify(f) {
    const w: string[] = [];
    if (f.rounds.length !== 3) w.push("Boussole doit compter 3 manches.");
    f.rounds.forEach((r, i) => {
      const fresh = makeRound(r.from, r.to, r.kind);
      if (Math.abs(angleDiff(fresh.bearing, r.bearing)) > 0.2) w.push(`Manche ${i + 1} : cap incohérent avec les coordonnées.`);
      if (r.distance < 500) w.push(`Manche ${i + 1} : villes trop proches.`);
    });
    return w;
  },
  usedItems: (f) => f.rounds.map((r) => pairId(r.from, r.to)),
};
