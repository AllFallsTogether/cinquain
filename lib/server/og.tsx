import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { GAMES_META } from "../games/meta";
import { GAME_ORDER, type GameId } from "../games/types";

const COLORS: Record<GameId, string> = { boussole: "#1f9d6b", nuee: "#4461f2", frise: "#f4b316", echelle: "#ee5a3c", prisme: "#b04fd8" };
const LENGTHS = [2, 4, 6, 8, 2];
let fonts: Promise<any[]> | null = null;
function loadFonts() {
  const f = (n: string) => readFile(path.join(process.cwd(), "assets/fonts", n));
  fonts ??= Promise.all([
    f("fraunces-latin-600-normal.woff").then((data) => ({ name: "Fraunces", data, weight: 600, style: "normal" })),
    f("fraunces-latin-600-italic.woff").then((data) => ({ name: "Fraunces", data, weight: 600, style: "italic" })),
    f("instrument-sans-latin-400-normal.woff").then((data) => ({ name: "Instrument", data, weight: 400, style: "normal" })),
    f("instrument-sans-latin-600-normal.woff").then((data) => ({ name: "Instrument", data, weight: 600, style: "normal" })),
  ]);
  return fonts;
}

function Bars({ scores, width }: { scores?: Partial<Record<GameId, number>>; width: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {GAME_ORDER.map((g, i) => {
        const full = (LENGTHS[i] / 8) * width;
        const s = scores ? scores[g] ?? 0 : 100;
        return (
          <div key={g} style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ display: "flex", width: full, height: 30, borderRadius: 15, background: "#efe6d4", border: "3px solid #1b1712" }}>
              <div style={{ width: Math.max(30, (full * s) / 100), height: 30, borderRadius: 15, background: COLORS[g], opacity: s || !scores ? 1 : 0 }} />
            </div>
            {scores && <div style={{ display: "flex", fontFamily: "Instrument", fontSize: 26, color: "#4b443a", gap: 10 }}><span style={{ fontWeight: 600, color: "#1b1712" }}>{String(s)}</span><span>{GAMES_META[g].en.name}</span></div>}
          </div>
        );
      })}
    </div>
  );
}

export async function resultImage(o: { number: number; total: number; title: string; who: string; scores: Partial<Record<GameId, number>> }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f7f1e5", padding: 70, fontFamily: "Instrument", color: "#1b1712" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560 }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 40 }}><span>Cinquain</span><span style={{ color: "#7d7466", marginLeft: 14 }}>{`#${o.number}`}</span></div>
            <div style={{ fontSize: 26, color: "#7d7466", marginTop: 6 }}>{o.who}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "baseline", fontFamily: "Fraunces", lineHeight: 1 }}>
              <span style={{ fontSize: 190, letterSpacing: -8 }}>{String(o.total)}</span><span style={{ fontSize: 56, color: "#7d7466", marginLeft: 10 }}>/500</span>
            </div>
            <div style={{ display: "flex", fontFamily: "Fraunces", fontStyle: "italic", fontSize: 48, marginTop: 8 }}>{`“${o.title}”`}</div>
          </div>
          <div style={{ fontSize: 24, color: "#4b443a" }}>Five daily games. Everyone plays the same.</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", marginLeft: 20 }}><Bars scores={o.scores} width={300} /></div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await loadFonts(), headers: { "Cache-Control": "public, max-age=3600" } },
  );
}

export async function siteImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "#f7f1e5", padding: 80, color: "#1b1712" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 700 }}>
          <div style={{ fontFamily: "Fraunces", fontSize: 120, letterSpacing: -4, lineHeight: 1 }}>Cinquain</div>
          <div style={{ fontFamily: "Fraunces", fontStyle: "italic", fontSize: 46, marginTop: 24, lineHeight: 1.15 }}>Five daily games. Everyone plays the same.</div>
          <div style={{ fontFamily: "Instrument", fontSize: 28, color: "#4b443a", marginTop: 28 }}>Direction · Perception · History · Magnitudes · Colour</div>
        </div>
        <div style={{ display: "flex", marginLeft: 40 }}><Bars width={260} /></div>
      </div>
    ),
    { width: 1200, height: 630, fonts: await loadFonts(), headers: { "Cache-Control": "public, max-age=86400" } },
  );
}
