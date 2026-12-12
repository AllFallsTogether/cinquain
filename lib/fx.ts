"use client";
/** Retours sensoriels : sons synthétisés (aucun fichier), vibrations, confettis. */
import type { Prefs } from "./prefs";

let prefs: Prefs | null = null;
export const setFxPrefs = (p: Prefs) => { prefs = p; };
let ctx: AudioContext | null = null;
function audio() {
  if (typeof window === "undefined" || prefs?.sound === false) return null;
  try { ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); return ctx; } catch { return null; }
}
function tone(freq: number, start: number, dur: number, type: OscillatorType = "triangle", vol = 0.12) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, a.currentTime + start);
  g.gain.linearRampToValueAtTime(vol, a.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + start + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + start); o.stop(a.currentTime + start + dur + 0.05);
}
export const sfx = {
  tap: () => tone(660, 0, 0.06, "sine", 0.06),
  tick: () => tone(1200, 0, 0.03, "square", 0.025),
  /** Son de validation dont la mélodie monte avec la précision. */
  result(acc: number) {
    const notes = acc >= 0.97 ? [523, 659, 784, 1047] : acc >= 0.7 ? [523, 659, 784] : acc >= 0.4 ? [440, 554] : [330, 262];
    notes.forEach((f, i) => tone(f, i * 0.09, 0.22, "triangle", 0.11));
  },
  fanfare: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, "triangle", 0.12)),
  reward: () => [880, 1175, 1568].forEach((f, i) => tone(f, i * 0.07, 0.25, "sine", 0.09)),
  flash: () => tone(220, 0, 0.12, "sine", 0.08),
  /** Note d'une touche (Écho). */
  note: (freq: number, dur = 0.32) => tone(freq, 0, dur, "sine", 0.11),
};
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
