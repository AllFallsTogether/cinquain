// Bande-son des vidéos, synthétisée (aucun échantillon sous droits) : nappe d'accords + carillons pentatoniques,
// et bruitages placés sur la ligne de temps (tic, carillon de révélation, souffle de transition, fanfare).
const fs = require('fs');

const SR = 44100;
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
// Do majeur : Cmaj7 – Am7 – Fmaj7 – G6 (la même progression que la musique du site)
const CHORDS = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]];
const PENTA = [72, 74, 76, 79, 81, 84, 86, 88];

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/**
 * @param {number} dur durée en secondes
 * @param {{t:number, kind:'tick'|'chime'|'whoosh'|'fanfare'|'pop'|'bar'}[]} events
 * @param {{bpm?:number, seed?:number, energy?:number}} o
 */
function soundtrack(dur, events = [], o = {}) {
  const n = Math.ceil(dur * SR), L = new Float32Array(n), R = new Float32Array(n);
  const bpm = o.bpm || 96, beat = 60 / bpm, bar = beat * 4, rand = rng(o.seed || 7), energy = o.energy ?? 1;
  const add = (t0, len, fn, pan = 0, gain = 1) => {
    const i0 = Math.max(0, Math.floor(t0 * SR)), i1 = Math.min(n, Math.floor((t0 + len) * SR));
    const gl = gain * Math.sqrt((1 - pan) / 2), gr = gain * Math.sqrt((1 + pan) / 2);
    for (let i = i0; i < i1; i++) { const t = i / SR - t0; const v = fn(t); L[i] += v * gl; R[i] += v * gr; }
  };
  // nappe : accords tenus, attaque et relâche douces
  for (let b = 0; b * bar < dur; b++) {
    const ch = CHORDS[b % 4], t0 = b * bar;
    for (const m of ch) {
      const f = midi(m);
      add(t0, bar + 1.2, (t) => {
        const env = Math.min(1, t / 0.6) * Math.min(1, Math.max(0, (bar + 1.2 - t) / 1.2));
        return env * 0.045 * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.003 * t) + 0.12 * Math.sin(2 * Math.PI * f * 3 * t));
      }, (m % 5) / 5 - 0.4);
    }
    // basse
    const fb = midi(ch[0] - 12);
    add(t0, bar, (t) => Math.min(1, t / 0.05) * Math.exp(-t * 1.2) * 0.12 * Math.sin(2 * Math.PI * fb * t));
  }
  // carillons : croches pentatoniques, densité selon l'énergie
  for (let k = 0; k * beat / 2 < dur - 0.5; k++) {
    if (k * beat / 2 < 0.4 || rand() > 0.42 * energy) continue;
    const f = midi(PENTA[Math.floor(rand() * PENTA.length)]), t0 = k * beat / 2;
    add(t0, 1.6, (t) => Math.exp(-t * 3.2) * 0.07 * (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 4.01 * t) * Math.exp(-t * 9)), rand() * 1.2 - 0.6);
  }
  // bruitages
  const noise = rng(99);
  for (const e of events) {
    if (e.kind === 'tick') add(e.t, 0.08, (t) => Math.exp(-t * 60) * 0.25 * Math.sin(2 * Math.PI * 1800 * t));
    if (e.kind === 'pop') add(e.t, 0.2, (t) => Math.exp(-t * 25) * 0.25 * Math.sin(2 * Math.PI * (500 + 900 * Math.exp(-t * 30)) * t));
    if (e.kind === 'bar') { const f = midi(PENTA[(e.i || 0) % 5] - 12 + 12); add(e.t, 1.2, (t) => Math.exp(-t * 4) * 0.16 * (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 8))); }
    if (e.kind === 'chime') for (const [j, m] of [76, 81, 88].entries()) add(e.t + j * 0.07, 2.2, (t) => Math.exp(-t * 2.2) * 0.12 * (Math.sin(2 * Math.PI * midi(m) * t) + 0.2 * Math.sin(2 * Math.PI * midi(m) * 3.98 * t)), j * 0.4 - 0.4);
    if (e.kind === 'fanfare') for (const [j, m] of [72, 76, 79, 84].entries()) add(e.t + j * 0.11, 2.6, (t) => Math.exp(-t * 1.8) * 0.12 * (Math.sin(2 * Math.PI * midi(m) * t) + 0.3 * Math.sin(2 * Math.PI * midi(m) * 2 * t)), j * 0.3 - 0.45);
    if (e.kind === 'whoosh') { let lp = 0; add(e.t, 0.55, (t) => { const x = noise() * 2 - 1; const k = 0.02 + 0.25 * Math.sin(Math.PI * t / 0.55); lp += k * (x - lp); return lp * 0.5 * Math.sin(Math.PI * t / 0.55); }); }
  }
  // fondu de sortie, limiteur doux
  const fade = Math.min(1.5, dur / 4);
  const pcm = Buffer.alloc(n * 4);
  for (let i = 0; i < n; i++) {
    const t = i / SR, g = Math.min(1, t / 0.3) * Math.min(1, (dur - t) / fade);
    const l = Math.tanh(L[i] * g * 1.4), r = Math.tanh(R[i] * g * 1.4);
    pcm.writeInt16LE(Math.round(l * 30000), i * 4); pcm.writeInt16LE(Math.round(r * 30000), i * 4 + 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}

module.exports = { soundtrack, writeWav: (file, ...a) => fs.writeFileSync(file, soundtrack(...a)) };
