/** Pays proposés dans le profil (codes ISO 3166-1 alpha-2). */
export const COUNTRIES = ["FR", "BE", "CH", "CA", "LU", "MC", "GB", "IE", "US", "DE", "ES", "IT", "PT", "NL", "AT", "SE", "NO", "DK", "FI", "PL", "CZ", "GR", "RO", "MA", "DZ", "TN", "SN", "CI", "CM", "MG", "BR", "AR", "MX", "CL", "CO", "JP", "KR", "CN", "IN", "AU", "NZ", "ZA", "EG", "TR", "IL", "UA"];
export const flag = (cc: string) => (/^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65)) : "");
export function countryName(cc: string, L: "en" | "fr") {
  try { return new Intl.DisplayNames([L === "fr" ? "fr" : "en"], { type: "region" }).of(cc) ?? cc; } catch { return cc; }
}
