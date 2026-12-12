import { intlLocale, type Locale } from "./i18n";
/**
 * Horloge d'édition : tous les joueurs partagent le même calendrier,
 * basé sur un fuseau de référence unique (par défaut Europe/Paris).
 * Une « édition » change à minuit dans ce fuseau, quel que soit le fuseau du joueur.
 */
export const EDITION_TZ = process.env.NEXT_PUBLIC_EDITION_TZ || "Europe/Paris";
/** Date de la toute première édition (n°1). */
export const EPOCH = process.env.NEXT_PUBLIC_EPOCH || "2026-12-01";
/** Délai de grâce après minuit pour terminer une partie classée commencée la veille. */
export const GRACE_MS = 3 * 60 * 60 * 1000;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function partsInTz(d: Date, tz = EDITION_TZ) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  });
  const o: Record<string, number> = {};
  for (const p of fmt.formatToParts(d)) if (p.type !== "literal") o[p.type] = Number(p.value);
  return o as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

/** Décalage (ms) du fuseau par rapport à UTC à un instant donné. */
function tzOffset(d: Date, tz = EDITION_TZ) {
  const p = partsInTz(d, tz);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(d.getTime() / 1000) * 1000;
}

export function isValidDate(s: unknown): s is string {
  if (typeof s !== "string" || !DATE_RE.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function editionDate(now: Date = new Date()): string {
  const p = partsInTz(now);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string): number {
  const ta = Date.parse(a + "T00:00:00Z"), tb = Date.parse(b + "T00:00:00Z");
  return Math.round((ta - tb) / 86400000);
}

export function editionNumber(date: string): number {
  return diffDays(date, EPOCH) + 1;
}

/** Instant UTC du début (minuit, fuseau de référence) d'une édition. */
export function editionStart(date: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  let guess = Date.UTC(y, m - 1, d);
  // deux itérations suffisent à absorber les changements d'heure
  for (let i = 0; i < 2; i++) guess = Date.UTC(y, m - 1, d) - tzOffset(new Date(guess));
  return new Date(guess);
}

export function editionEnd(date: string): Date {
  return editionStart(addDays(date, 1));
}

export function msUntilNextEdition(now: Date = new Date()): number {
  return editionEnd(editionDate(now)).getTime() - now.getTime();
}

/** Une partie classée pour `date` peut-elle encore être jouée à l'instant `now` ? */
export function rankedWindowOpen(date: string, startedAt: Date | null, now: Date = new Date()): boolean {
  const today = editionDate(now);
  if (date === today) return true;
  if (startedAt && addDays(date, 1) === today) {
    return startedAt.getTime() < editionEnd(date).getTime() && now.getTime() < editionEnd(date).getTime() + GRACE_MS;
  }
  return false;
}


const utc = (date: string) => { const [y, m, d] = date.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
export function formatDateShort(date: string, L: Locale = "en") {
  return utc(date).toLocaleDateString(intlLocale(L), { day: "numeric", month: "short", timeZone: "UTC" });
}
export function formatDateLong(date: string, L: Locale = "en") {
  return utc(date).toLocaleDateString(intlLocale(L), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
export function formatMonth(date: string, L: Locale = "en") {
  return utc(date).toLocaleDateString(intlLocale(L), { month: "long", year: "numeric", timeZone: "UTC" });
}
export function weekday(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0 = dimanche
}
