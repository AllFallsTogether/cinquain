import { deflateSync } from "node:zlib";
import { NUEE_H, NUEE_W, type Dot } from "../games/nuee";
import { PRISME_H, PRISME_W } from "../games/prisme";

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(buf: Buffer) { let c = 0xffffffff; for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

function encode(W: number, H: number, px: Uint8Array): Buffer {
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) { raw[y * (W * 3 + 1)] = 0; Buffer.from(px.buffer, px.byteOffset + y * W * 3, W * 3).copy(raw, y * (W * 3 + 1) + 1); }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 6 })), chunk("IEND", Buffer.alloc(0))]);
}

/** Aplat de couleur (Prisme). */
export function renderColorPng(h: string): Buffer {
  const W = PRISME_W, H = PRISME_H, c = hex(h);
  const px = new Uint8Array(W * H * 3);
  for (let i = 0; i < W * H; i++) { px[i * 3] = c[0]; px[i * 3 + 1] = c[1]; px[i * 3 + 2] = c[2]; }
  return encode(W, H, px);
}

/** Rendu PNG anticrénelé des points (encodeur minimal, sans dépendance). */
export function renderDotsPng(dots: Dot[], opts: { dark?: boolean; highlight?: boolean } = {}): Buffer {
  const W = NUEE_W, H = NUEE_H;
  const bg = hex(opts.dark ? "#1b1a17" : "#fbf8f1");
  const colors: RGB[] = opts.dark ? [hex("#a9b4ff"), hex("#f08a4b")] : [hex("#3346a6"), hex("#e0662a")];
  const px = new Uint8Array(W * H * 3);
  for (let i = 0; i < W * H; i++) { px[i * 3] = bg[0]; px[i * 3 + 1] = bg[1]; px[i * 3 + 2] = bg[2]; }
  for (const d of dots) {
    const col = colors[d.c];
    const x0 = Math.max(0, Math.floor(d.x - d.r - 1)), x1 = Math.min(W - 1, Math.ceil(d.x + d.r + 1));
    const y0 = Math.max(0, Math.floor(d.y - d.r - 1)), y1 = Math.min(H - 1, Math.ceil(d.y + d.r + 1));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dist = Math.hypot(x + 0.5 - d.x, y + 0.5 - d.y);
      const a = Math.max(0, Math.min(1, d.r - dist + 0.5));
      if (a <= 0) continue;
      const i = (y * W + x) * 3;
      px[i] = Math.round(px[i] * (1 - a) + col[0] * a);
      px[i + 1] = Math.round(px[i + 1] * (1 - a) + col[1] * a);
      px[i + 2] = Math.round(px[i + 2] * (1 - a) + col[2] * a);
    }
  }
  return encode(W, H, px);
}
