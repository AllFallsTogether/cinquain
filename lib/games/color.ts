/** Outils couleur partagés client/serveur : conversions et distance perceptuelle CIEDE2000. */
export type RGB = [number, number, number];

export const toHex = ([r, g, b]: RGB) => "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
export const fromHex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const isHex = (h: unknown): h is string => typeof h === "string" && /^#[0-9a-f]{6}$/i.test(h);

export function hslToRgb(h: number, s: number, l: number): RGB {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))];
}
export function hsvToRgb(h: number, s: number, v: number): RGB {
  s /= 100; v /= 100;
  const f = (n: number) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [Math.round(255 * f(5)), Math.round(255 * f(3)), Math.round(255 * f(1))];
}
export function rgbToHsv([r, g, b]: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [((h * 60) + 360) % 360, max ? (d / max) * 100 : 0, max * 100];
}
export function rgbToHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [((h * 60) + 360) % 360, d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0, l * 100];
}

function rgbToLab([r, g, b]: RGB): [number, number, number] {
  const lin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const R = lin(r), G = lin(g), B = lin(b);
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  const Y = R * 0.2126 + G * 0.7152 + B * 0.0722;
  const Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}

/** Distance perceptuelle CIEDE2000 (≈ 1 : à peine perceptible ; > 40 : couleurs sans rapport). */
export function deltaE(a: RGB, b: RGB): number {
  const [L1, a1, b1] = rgbToLab(a), [L2, a2, b2] = rgbToLab(b);
  const rad = Math.PI / 180;
  const C1 = Math.hypot(a1, b1), C2 = Math.hypot(a2, b2), Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)));
  const a1p = a1 * (1 + G), a2p = a2 * (1 + G);
  const C1p = Math.hypot(a1p, b1), C2p = Math.hypot(a2p, b2);
  const h = (x: number, y: number) => { if (!x && !y) return 0; const v = Math.atan2(y, x) / rad; return v < 0 ? v + 360 : v; };
  const h1p = h(a1p, b1), h2p = h(a2p, b2);
  const dLp = L2 - L1, dCp = C2p - C1p;
  let dhp = 0;
  if (C1p * C2p) { dhp = h2p - h1p; if (dhp > 180) dhp -= 360; else if (dhp < -180) dhp += 360; }
  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * rad);
  const Lpm = (L1 + L2) / 2, Cpm = (C1p + C2p) / 2;
  let hpm = h1p + h2p;
  if (C1p * C2p) { hpm = Math.abs(h1p - h2p) > 180 ? (h1p + h2p + (h1p + h2p < 360 ? 360 : -360)) / 2 : (h1p + h2p) / 2; }
  const T = 1 - 0.17 * Math.cos((hpm - 30) * rad) + 0.24 * Math.cos(2 * hpm * rad) + 0.32 * Math.cos((3 * hpm + 6) * rad) - 0.2 * Math.cos((4 * hpm - 63) * rad);
  const dTheta = 30 * Math.exp(-(((hpm - 275) / 25) ** 2));
  const Rc = 2 * Math.sqrt(Cpm ** 7 / (Cpm ** 7 + 25 ** 7));
  const Sl = 1 + (0.015 * (Lpm - 50) ** 2) / Math.sqrt(20 + (Lpm - 50) ** 2);
  const Sc = 1 + 0.045 * Cpm, Sh = 1 + 0.015 * Cpm * T;
  const Rt = -Math.sin(2 * dTheta * rad) * Rc;
  return Math.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh));
}

/** Précision 0..1 à partir de l'écart perceptuel. */
export const colorAccuracy = (dE: number) => Math.max(0, Math.min(1, Math.exp(-Math.pow(Math.max(0, dE - 2) / 22, 1.3))));

/** Nom approximatif d'une couleur, pour la révélation. */
const NL_COLOR: Record<string, string> = { "off-white": "gebroken wit", "near black": "bijna zwart", grey: "grijs", red: "rood", orange: "oranje", amber: "amber", yellow: "geel", lime: "limoengroen",
  green: "groen", teal: "blauwgroen", cyan: "cyaan", blue: "blauw", indigo: "indigo", violet: "violet", magenta: "magenta", pink: "roze", light: "licht", deep: "diep", muted: "zacht", vivid: "fel" };
export function colorName(rgb: RGB, L: "en" | "fr" | "nl" = "en"): string {
  if (L === "nl") {
    // en néerlandais l'adjectif se soude au nom : lichtblauw, diepgroen, felrood
    const en = colorName(rgb, "en");
    return NL_COLOR[en] ?? en.split(" ").map((w) => NL_COLOR[w] ?? w).join("");
  }
  const [h, s, l] = rgbToHsl(rgb);
  const fr = L === "fr";
  if (s < 12) return l > 85 ? (fr ? "blanc cassé" : "off-white") : l < 18 ? (fr ? "presque noir" : "near black") : (fr ? "gris" : "grey");
  const hues: [number, string, string][] = [[12, "red", "rouge"], [35, "orange", "orange"], [52, "amber", "ambre"], [68, "yellow", "jaune"], [90, "lime", "vert-jaune"],
    [150, "green", "vert"], [178, "teal", "turquoise"], [200, "cyan", "cyan"], [235, "blue", "bleu"], [265, "indigo", "indigo"], [290, "violet", "violet"],
    [330, "magenta", "magenta"], [350, "pink", "rose"], [361, "red", "rouge"]];
  const base = hues.find(([max]) => h < max)!;
  const name = fr ? base[2] : base[1];
  const mod = l > 72 ? (fr ? "clair" : "light") : l < 30 ? (fr ? "profond" : "deep") : s < 35 ? (fr ? "doux" : "muted") : s > 75 ? (fr ? "vif" : "vivid") : "";
  if (!mod) return name;
  return fr ? `${name} ${mod}` : `${mod} ${name}`;
}
