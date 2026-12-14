"use client";
/** Retours sensoriels : sons synthétisés (aucun fichier), vibrations, confettis. */
import type { Prefs } from "./prefs";

let prefs: Prefs | null = null;
export const setFxPrefs = (p: Prefs) => { prefs = p; };
let ctx: AudioContext | null = null;
let master: GainNode | null = null, sfxBus: GainNode | null = null, musicBus: GainNode | null = null, dryBus: GainNode | null = null;

/** Chaîne audio : effets et musique → léger écho (espace) → filtre doux → sortie. Tout est synthétisé, aucun fichier. */
function audio(kind: "sfx" | "music" = "sfx") {
  if (typeof window === "undefined") return null;
  if (kind === "sfx" && prefs?.sound === false) return null;
  if (kind === "music" && !prefs?.music) return null;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.9;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 6500;
      const delay = ctx.createDelay(1); delay.delayTime.value = 0.19;
      const fb = ctx.createGain(); fb.gain.value = 0.22;
      const wet = ctx.createGain(); wet.gain.value = 0.16;
      master.connect(lp).connect(ctx.destination);
      master.connect(delay); delay.connect(fb).connect(delay); delay.connect(wet).connect(lp);
      sfxBus = ctx.createGain(); sfxBus.connect(master);
      dryBus = ctx.createGain(); dryBus.connect(lp); // sans écho : notes dont la hauteur doit rester nette
      musicBus = ctx.createGain(); musicBus.gain.value = 0; musicBus.connect(master);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  } catch { return null; }
}

type Voice = "bell" | "marimba" | "soft" | "pluck";
/** Une note : timbre doux (cloche, marimba…), enveloppe percussive. */
function note(freq: number, start: number, dur: number, voice: Voice = "marimba", vol = 0.1, bus: "sfx" | "music" | "dry" = "sfx") {
  const a = audio(bus === "music" ? "music" : "sfx"); if (!a) return;
  const out = bus === "music" ? musicBus! : bus === "dry" ? dryBus! : sfxBus!;
  const t = a.currentTime + start;
  const g = a.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + (voice === "soft" ? 0.03 : 0.006));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out);
  // fondamentale + partiel caractéristique du timbre
  const partials: [number, number][] = voice === "bell" ? [[1, 1], [2.76, 0.35], [5.4, 0.12]] : voice === "marimba" ? [[1, 1], [3.99, 0.18]] : voice === "pluck" ? [[1, 1], [2, 0.3]] : [[1, 1], [2, 0.08]];
  for (const [mult, amp] of partials) {
    const o = a.createOscillator(), pg = a.createGain();
    o.type = "sine"; o.frequency.value = freq * mult; pg.gain.value = amp;
    if (mult > 1) { pg.gain.setValueAtTime(amp, t); pg.gain.exponentialRampToValueAtTime(0.0001, t + dur * (voice === "bell" ? 0.6 : 0.25)); }
    o.connect(pg).connect(g); o.start(t); o.stop(t + dur + 0.05);
  }
}
/** Glissando court (épingle qui tombe, carte posée). */
function glide(from: number, to: number, dur: number, vol = 0.08) {
  const a = audio(); if (!a) return;
  const t = a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = "sine"; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.08);
  o.connect(g).connect(sfxBus!); o.start(t); o.stop(t + dur + 0.1);
}
let lastTick = 0;
const N = (semis: number) => 440 * Math.pow(2, (semis - 9) / 12) / 2; // demi-tons depuis do2 (≈ 130,8 Hz)

export const sfx = {
  tap: () => note(N(12 + 7), 0, 0.09, "pluck", 0.05),
  /** Cran de curseur ou de cadran : très discret, limité à ~30 par seconde. */
  tick: () => { const n = performance.now(); if (n - lastTick < 33) return; lastTick = n; note(N(24 + 7), 0, 0.035, "pluck", 0.018); },
  /** Pose d'un élément (épingle, carte, case). */
  place: () => glide(N(19 + 12), N(12 + 7), 0.09, 0.07),
  /** Réponse validée : mélodie qui monte avec la précision. */
  result(acc: number) {
    const notes = acc >= 0.97 ? [12, 16, 19, 24] : acc >= 0.7 ? [12, 16, 19] : acc >= 0.4 ? [12, 14] : [7, 3];
    notes.forEach((s, i) => note(N(s + 12), i * 0.085, 0.55, acc >= 0.4 ? "marimba" : "soft", 0.1));
    if (acc >= 0.97) note(N(36), 0.36, 1.2, "bell", 0.05);
  },
  /** Fin d'un jeu. */
  gameDone: () => [12, 19, 24].forEach((s, i) => note(N(s + 12), i * 0.11, 0.8, "marimba", 0.09)),
  /** Édition complète : courte phrase, pas une fanfare de casino. */
  fanfare: () => { [[12, 0], [16, 0.12], [19, 0.24], [24, 0.36], [21, 0.6], [24, 0.72]].forEach(([s, t]) => note(N(s + 12), t, 0.9, "marimba", 0.1)); note(N(36), 0.72, 1.8, "bell", 0.05); },
  reward: () => [24, 28, 31].forEach((s, i) => note(N(s + 12), i * 0.07, 1.1, "bell", 0.06)),
  flash: () => note(N(7), 0, 0.25, "soft", 0.07),
  /** Note d'une touche (Écho) : sinus pur, pour que la hauteur reste nette. */
  note: (freq: number, dur = 0.32) => note(freq, 0, dur, "soft", 0.12, "dry"),
};

/**
 * Musique d'ambiance facultative (désactivée par défaut) : nappes lentes et quelques notes de cloche,
 * générées à la volée dans une gamme pentatonique. Jamais pendant un jeu (voir MusicDirector).
 */
export const music = (() => {
  let timer: ReturnType<typeof setInterval> | null = null, step = 0;
  const CHORDS = [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]]; // Imaj7 – vi7 – IVmaj7 – V
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
  const bar = () => {
    const a = audio("music"); if (!a) return;
    const chord = CHORDS[Math.floor(step / 2) % CHORDS.length];
    if (step % 2 === 0) chord.forEach((s, i) => note(N(s), i * 0.04, 5.2, "soft", 0.035, "music"));
    if (Math.random() < 0.7) note(N(PENTA[(Math.random() * PENTA.length) | 0] + 24), 0.2 + Math.random() * 1.2, 2.4, "bell", 0.03, "music");
    step++;
  };
  return {
    start() {
      const a = audio("music"); if (!a || timer) return;
      musicBus!.gain.cancelScheduledValues(a.currentTime); musicBus!.gain.setTargetAtTime(1, a.currentTime, 0.8);
      bar(); timer = setInterval(bar, 2600);
    },
    stop() {
      if (timer) clearInterval(timer); timer = null;
      if (ctx && musicBus) { musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(0, ctx.currentTime, 0.4); }
    },
    get playing() { return !!timer; },
  };
})();

export function haptic(pattern: number | number[] = 12) {
  if (prefs?.haptics === false || typeof navigator === "undefined") return;
  try { navigator.vibrate?.(pattern); } catch { /* */ }
}

const PALETTE = ["#1f9d6b", "#4461f2", "#f4b316", "#ee5a3c", "#b04fd8", "#1b1712"];
/** Confettis sur canvas, très légers ; désactivés si le mouvement est réduit. */
export function confetti(amount = 120) {
  if (typeof document === "undefined") return;
  if (document.documentElement.dataset.motion === "reduced" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  c.className = "confetti"; document.body.appendChild(c);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  const g = c.getContext("2d")!; g.scale(dpr, dpr);
  const parts = Array.from({ length: amount }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, s: 6 + Math.random() * 8,
    r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: PALETTE[(Math.random() * PALETTE.length) | 0], shape: Math.random() < 0.4 ? 1 : 0,
  }));
  let frame = 0;
  const step = () => {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.strokeStyle = "#1b1712"; g.lineWidth = 1.5;
      if (p.shape) { g.beginPath(); g.arc(0, 0, p.s / 2, 0, Math.PI * 2); g.fill(); g.stroke(); }
      else { g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.strokeRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      g.restore();
    }
    if (++frame < 160) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
}
