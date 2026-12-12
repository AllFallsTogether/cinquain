import "server-only";
import type { Wave } from "../games/diapason";

/** Son synthétisé côté serveur (WAV PCM 16 bits mono), avec fondu d'entrée et de sortie. */
export function renderToneWav(hz: number, seconds: number, wave: Wave, rate = 22050): Buffer {
  const n = Math.round(seconds * rate);
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  const fade = Math.min(0.03 * rate, n / 4);
  for (let i = 0; i < n; i++) {
    const ph = (i * hz) / rate;
    const frac = ph - Math.floor(ph);
    let v = wave === "sine" ? Math.sin(2 * Math.PI * ph)
      : wave === "triangle" ? 1 - 4 * Math.abs(frac - 0.5)
      : frac < 0.5 ? 0.6 : -0.6;
    const env = Math.min(1, i / fade, (n - 1 - i) / fade);
    buf.writeInt16LE(Math.round(v * env * 0.5 * 32767), 44 + i * 2);
  }
  return buf;
}
