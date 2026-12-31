import { intlLocale, type Locale } from "./i18n";
/**
 * Horloge d'édition. L'édition du jour D est la même pour tout le monde, mais chacun la reçoit
 * à minuit **dans son propre fuseau horaire** (comme les grands jeux quotidiens) : un joueur de
 * Tokyo découvre l'édition avant un joueur de Montréal.
 * - côté navigateur, le fuseau par défaut est celui de l'appareil ;
 * - côté serveur, il vient du cookie `cq_tz` (voir lib/server/clock.ts), sinon de EDITION_TZ.
 * EDITION_TZ sert aussi de référence à l'administration.
 */
export const EDITION_TZ = process.env.NEXT_PUBLIC_EDITION_TZ || "Europe/Brussels";
/** Cookie qui transmet au serveur le fuseau de l'appareil. */
export const TZ_COOKIE = "cq_tz";

/** Fuseau IANA valide (« Europe/Brussels », « America/Montreal »…) ? */
export function validTz(tz: unknown): tz is string {
  if (typeof tz !== "string" || tz.length > 64 || !/^[A-Za-z0-9_+\-/]+$/.test(tz)) return false;
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; }
}
/** Fuseau de l'appareil (navigateur), ou EDITION_TZ côté serveur. */
export function deviceTz(): string {
  if (typeof window === "undefined") return EDITION_TZ;
  try { const z = Intl.DateTimeFormat().resolvedOptions().timeZone; return validTz(z) ? z : EDITION_TZ; } catch { return EDITION_TZ; }
}
/** Date de la toute première édition (n°1). */
export const EPOCH = process.env.NEXT_PUBLIC_EPOCH || "2026-12-01";
/** Délai de grâce après minuit pour terminer une partie classée commencée la veille. */
export const GRACE_MS = 3 * 60 * 60 * 1000;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function partsInTz(d: Date, tz = deviceTz()) {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  });
  const o: Record<string, number> = {};
  for (const p of fmt.formatToParts(d)) if (p.type !== "literal") o[p.type] = Number(p.value);
  return o as { year: number; month: number; day: number; hour: number; minute: number; second: number };
}

/** Décalage (ms) du fuseau par rapport à UTC à un instant donné. */
function tzOffset(d: Date, tz = deviceTz()) {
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

export function editionDate(now: Date = new Date(), tz = deviceTz()): string {
  const p = partsInTz(now, tz);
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

/** Instant UTC du début (minuit, dans le fuseau `tz`) d'une édition. */
export function editionStart(date: string, tz = deviceTz()): Date {
  const [y, m, d] = date.split("-").map(Number);
  let guess = Date.UTC(y, m - 1, d);
  // deux itérations suffisent à absorber les changements d'heure
  for (let i = 0; i < 2; i++) guess = Date.UTC(y, m - 1, d) - tzOffset(new Date(guess), tz);
  return new Date(guess);
}

export function editionEnd(date: string, tz = deviceTz()): Date {
  return editionStart(addDays(date, 1), tz);
}

export function msUntilNextEdition(now: Date = new Date(), tz = deviceTz()): number {
  return editionEnd(editionDate(now, tz), tz).getTime() - now.getTime();
}

/**
 * Dates « du jour » quelque part sur Terre à l'instant `now` (de UTC−12 à UTC+14).
 * Aucune édition plus récente que `latest` n'est jamais servie, quel que soit le fuseau annoncé.
 */
export function worldDates(now: Date = new Date()) {
  return { earliest: editionDate(now, "Etc/GMT+12"), latest: editionDate(now, "Etc/GMT-14") };
}

/** Une partie classée pour `date` peut-elle encore être jouée à l'instant `now`, dans le fuseau `tz` ? */
export function rankedWindowOpen(date: string, startedAt: Date | null, now: Date = new Date(), tz = deviceTz()): boolean {
  if (date > worldDates(now).latest) return false;
  const today = editionDate(now, tz);
  if (date === today) return true;
  if (startedAt && addDays(date, 1) === today) {
    const end = editionEnd(date, tz).getTime();
    return startedAt.getTime() < end && now.getTime() < end + GRACE_MS;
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
