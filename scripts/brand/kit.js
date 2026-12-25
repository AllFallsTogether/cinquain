// Éléments communs de la marque pour les rendus hors site (kit presse, visuels réseaux, vidéos).
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const F = (pkg, file) => 'file://' + path.join(ROOT, 'node_modules', pkg, 'files', file);

const C = {
  paper: '#f5f4f0', card: '#ffffff', ink: '#17181c', ink2: '#3b3d45', muted: '#6b6d76', line: '#e4e2dc',
  night: '#111216', nightCard: '#1d1f25', nightInk: '#eeeef0',
  // une couleur par famille (le premier jeu de chaque famille) : Lieux, Perception, Temps, Grandeurs, Mémoire
  fam: ['#2b8361', '#4b62d6', '#cf9616', '#cc4624', '#c2477f'],
  famDark: ['#49b98b', '#7d90f0', '#e5b23d', '#f0805f', '#e0709f'],
  games: { boussole: '#2b8361', globe: '#308074', nuee: '#4b62d6', prisme: '#8e54c8', diapason: '#3478b8', frise: '#cf9616', millesime: '#986b27', echelle: '#cc4624', duel: '#d04339', mosaique: '#c2477f', echo: '#b04a9e' },
};

const FONTS = `
@font-face { font-family: "Fraunces Variable"; font-weight: 100 900; font-style: normal; src: url(${F('@fontsource-variable/fraunces', 'fraunces-latin-full-normal.woff2')}) format("woff2"); }
@font-face { font-family: "Fraunces Variable"; font-weight: 100 900; font-style: italic; src: url(${F('@fontsource-variable/fraunces', 'fraunces-latin-full-italic.woff2')}) format("woff2"); }
@font-face { font-family: "Instrument Sans Variable"; font-weight: 400 700; src: url(${F('@fontsource-variable/instrument-sans', 'instrument-sans-latin-wght-normal.woff2')}) format("woff2"); }
:root { --display: "Fraunces Variable", Georgia, serif; --sans: "Instrument Sans Variable", system-ui, sans-serif; }
* { box-sizing: border-box; margin: 0; padding: 0; }
.display { font-family: var(--display); font-variation-settings: "SOFT" 30, "WONK" 0; letter-spacing: -0.02em; }
.accent { font-style: italic; font-variation-settings: "SOFT" 100, "WONK" 1; }
`;

/** Le logo : cinq vers d'un cinquain (2, 4, 6, 8, 2 syllabes), une couleur par famille. */
function mark(size = 120, { dark = false, frame = true, colors } = {}) {
  const cols = colors || (dark ? C.famDark : C.fam);
  const L = [2, 4, 6, 8, 2], h = 3.6, gap = 1.6, total = 5 * h + 4 * gap;
  const bars = L.map((n, i) => `<rect x="6" y="${(30 - total) / 2 + i * (h + gap)}" width="${(n / 8) * 18}" height="${h}" rx="${h / 2}" fill="${cols[i]}"/>`).join('');
  const box = frame ? `<rect x="0.8" y="0.8" width="28.4" height="28.4" rx="7" fill="${dark ? C.nightCard : C.card}" stroke="${dark ? C.nightInk : C.ink}" stroke-width="1.4"/>` : '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 30 30" xmlns="http://www.w3.org/2000/svg">${box}${bars}</svg>`;
}

function page(body, { w, h, bg = C.paper, css = '' }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS} html,body{width:${w}px;height:${h}px;overflow:hidden;background:${bg};font-family:var(--sans);color:${C.ink}} ${css}</style></head><body>${body}</body></html>`;
}

module.exports = { C, FONTS, mark, page, ROOT };
