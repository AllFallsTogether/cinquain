const R = 6371.0088;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
export const norm360 = (a: number) => ((a % 360) + 360) % 360;

/** Cap initial du plus court chemin (orthodromie), en degrés depuis le nord. */
export function greatCircleBearing(lat1: number, lon1: number, lat2: number, lon2: number) {
  const φ1 = rad(lat1), φ2 = rad(lat2), Δλ = rad(lon2 - lon1);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return norm360(deg(Math.atan2(y, x)));
}

/** Cap constant (loxodromie) : la « ligne droite » sur une carte de Mercator. */
export function rhumbBearing(lat1: number, lon1: number, lat2: number, lon2: number) {
  const φ1 = rad(lat1), φ2 = rad(lat2);
  let Δλ = rad(lon2 - lon1);
  if (Math.abs(Δλ) > Math.PI) Δλ = Δλ > 0 ? -(2 * Math.PI - Δλ) : 2 * Math.PI + Δλ;
  const Δψ = Math.log(Math.tan(Math.PI / 4 + φ2 / 2) / Math.tan(Math.PI / 4 + φ1 / 2));
  return norm360(deg(Math.atan2(Δλ, Δψ)));
}

export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const φ1 = rad(lat1), φ2 = rad(lat2), Δφ = rad(lat2 - lat1), Δλ = rad(lon2 - lon1);
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Écart angulaire minimal entre deux caps (0..180). */
export function angleDiff(a: number, b: number) {
  const d = Math.abs(norm360(a) - norm360(b));
  return d > 180 ? 360 - d : d;
}

const POINTS_FR = ["nord", "nord-nord-est", "nord-est", "est-nord-est", "est", "est-sud-est", "sud-est", "sud-sud-est",
  "sud", "sud-sud-ouest", "sud-ouest", "ouest-sud-ouest", "ouest", "ouest-nord-ouest", "nord-ouest", "nord-nord-ouest"];
const POINTS_EN = ["north", "north-northeast", "northeast", "east-northeast", "east", "east-southeast", "southeast", "south-southeast",
  "south", "south-southwest", "southwest", "west-southwest", "west", "west-northwest", "northwest", "north-northwest"];
const POINTS_NL = ["noord", "noordnoordoost", "noordoost", "oostnoordoost", "oost", "oostzuidoost", "zuidoost", "zuidzuidoost",
  "zuid", "zuidzuidwest", "zuidwest", "westzuidwest", "west", "westnoordwest", "noordwest", "noordnoordwest"];
export function compassName(bearing: number, L: "en" | "fr" | "nl" = "en") {
  return (L === "fr" ? POINTS_FR : L === "nl" ? POINTS_NL : POINTS_EN)[Math.round(norm360(bearing) / 22.5) % 16];
}
