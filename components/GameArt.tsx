import type { GameId } from "@/lib/games/types";

/**
 * Illustrations au trait (une par jeu, sur les tuiles) et trois vignettes « comment jouer ».
 * Style sobre : un seul trait fin à la couleur du jeu, des aplats très légers, animations discrètes.
 */
const S = { stroke: "var(--g)", strokeWidth: 2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, fill: "none" };
const SOFT = "color-mix(in srgb, var(--g) 16%, transparent)";

export function GameArt({ id }: { id: GameId }) {
  return <svg viewBox="0 0 100 100" className="art" aria-hidden>{art(id)}</svg>;
}

function art(id: GameId) {
  switch (id) {
    case "boussole": return (<>
      <circle cx="50" cy="50" r="38" {...S} /><circle cx="50" cy="50" r="30" {...S} strokeOpacity=".3" strokeDasharray="1 5" />
      {[0, 90, 180, 270].map((a) => <line key={a} x1="50" y1="13" x2="50" y2="19" transform={`rotate(${a} 50 50)`} {...S} />)}
      <g className="art-needle"><path d="M50 20 56 50 50 80 44 50z" {...S} fill={SOFT} /><path d="M44 50h12L50 20z" fill="var(--g)" /></g>
    </>);
    case "globe": return (<>
      <circle cx="50" cy="50" r="38" {...S} fill={SOFT} />
      <g className="art-spin"><ellipse cx="50" cy="50" rx="16" ry="38" {...S} strokeOpacity=".55" /><path d="M12 50h76M18 32h64M18 68h64" {...S} strokeOpacity=".4" /></g>
      <path d="M62 30c-1.6-4-6.2-6.5-6.2-10.8a6.2 6.2 0 0 1 12.4 0c0 4.3-4.6 6.8-6.2 10.8z" fill="var(--g)" className="art-marker" />
    </>);
    case "nuee": {
      const pts = [[22, 24], [38, 18], [58, 22], [76, 30], [28, 42], [46, 36], [64, 44], [82, 50], [18, 60], [36, 56], [54, 60], [72, 66], [30, 76], [48, 80], [66, 82], [84, 72]];
      return <>{pts.map(([x, y], i) => <circle key={i} className="art-dot" style={{ ["--d" as any]: i * 137 }} cx={x} cy={y} r={i % 3 ? 3.5 : 5} fill={i % 4 === 0 ? "var(--g)" : SOFT} stroke="var(--g)" strokeWidth={1.4} />)}</>;
    }
    case "prisme": return (<>
      <line x1="4" y1="58" x2="38" y2="52" {...S} strokeOpacity=".5" />
      {[0, 1, 2, 3, 4].map((i) => <line key={i} className="art-beam" style={{ ["--d" as any]: i * 180 }} x1="60" y1="50" x2="96" y2={30 + i * 10} {...S} strokeOpacity={1 - i * 0.16} />)}
      <path d="M48 16 72 70H24z" {...S} fill={SOFT} />
    </>);
    case "diapason": return (<>
      <path d="M8 50h10l6-18 8 36 8-48 8 44 7-28 6 14h31" {...S} className="art-wave" />
      <circle cx="50" cy="50" r="40" {...S} strokeOpacity=".2" />
    </>);
    case "frise": return (<>
      <line x1="8" y1="50" x2="92" y2="50" {...S} />
      {[16, 33, 50, 67, 84].map((x, i) => (
        <g key={x} className="art-bead" style={{ ["--d" as any]: i * 160 }}>
          <line x1={x} y1="50" x2={x} y2={i % 2 ? 66 : 34} {...S} strokeOpacity=".5" />
          <rect x={x - 7} y={i % 2 ? 66 : 22} width="14" height="11" rx="2.5" {...S} fill={i === 2 ? "var(--g)" : SOFT} />
          <circle cx={x} cy="50" r="3" fill="var(--g)" />
        </g>
      ))}
    </>);
    case "millesime": return (<>
      <rect x="20" y="22" width="60" height="58" rx="6" {...S} fill={SOFT} /><path d="M20 36h60M34 16v12M66 16v12" {...S} />
      <text x="50" y="66" textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--g)" fontFamily="var(--display)" className="art-count">1969</text>
    </>);
    case "echelle": return (<>
      <line x1="8" y1="62" x2="92" y2="62" {...S} />
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={14 + i * 12} y1="62" x2={14 + i * 12} y2={i % 2 ? 56 : 50} {...S} strokeOpacity=".6" />)}
      <g className="art-marker"><path d="M22 26h12l-6 18z" fill="var(--g)" /><circle cx="28" cy="22" r="4" {...S} /></g>
    </>);
    case "duel": return (<>
      <path d="M50 18v64M30 82h40M20 34h60" {...S} />
      <g className="art-tilt"><path d="M20 34 10 56h20z" {...S} fill={SOFT} /><path d="M80 34 70 56h20z" {...S} fill="var(--g)" /></g>
    </>);
    case "mosaique": {
      const on = [0, 6, 9, 12, 15];
      return <>{Array.from({ length: 16 }, (_, i) => <rect key={i} x={14 + (i % 4) * 19} y={14 + Math.floor(i / 4) * 19} width="15" height="15" rx="3" {...S} strokeOpacity=".45" fill={on.includes(i) ? "var(--g)" : "none"} className={on.includes(i) ? "art-dot" : undefined} style={{ ["--d" as any]: i * 90 }} />)}</>;
    }
    case "echo": return (<>
      {[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={50 + Math.cos(a) * 28} cy={50 + Math.sin(a) * 28} r="10" {...S} fill={i === 1 ? "var(--g)" : SOFT} className="art-dot" style={{ ["--d" as any]: i * 200 }} />; })}
      <circle cx="50" cy="50" r="5" fill="var(--g)" />
    </>);
  }
}

/** Trois vignettes animées qui montrent le geste à faire, avant la première manche. */
export function HowTo({ id, steps }: { id: GameId; steps: [string, string, string] }) {
  return (
    <div className="howto">
      {steps.map((label, i) => (
        <div key={i} className="step" style={{ ["--i" as any]: i }}>
          <span className="n">{i + 1}</span>
          <div className="viz"><svg viewBox="0 0 100 100">{demo(id, i)}</svg></div>
          <p>{label}</p>
        </div>
      ))}
    </div>
  );
}

const card = "var(--card)";
const L = { stroke: "var(--ink)", strokeWidth: 1.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const frame = <rect x="8" y="10" width="84" height="80" rx="10" fill={card} {...L} strokeOpacity=".25" />;
const T = (x: number, y: number, s: string, size = 11, fill = "var(--ink)") => <text x={x} y={y} textAnchor="middle" fontSize={size} fontWeight="600" fill={fill}>{s}</text>;

function demo(id: GameId, step: number) {
  switch (id) {
    case "boussole":
      if (step === 0) return <>{frame}<g style={{ animation: "drop .6s var(--spring) infinite alternate" }}><path d="M42 30a8 8 0 1 1 16 0c0 7-8 14-8 14s-8-7-8-14z" fill="var(--g)" /><circle cx="50" cy="30" r="3" fill={card} /></g>{T(50, 72, "PARIS")}</>;
      if (step === 1) return <><circle cx="50" cy="50" r="38" fill={card} {...L} strokeOpacity=".3" />{T(50, 22, "N", 10, "var(--g)")}<g className="demo-needle"><line x1="50" y1="50" x2="50" y2="20" stroke="var(--g)" strokeWidth={3} strokeLinecap="round" /><circle cx="50" cy="50" r="4" fill="var(--g)" /></g>{T(84, 30, "TOKYO", 8)}</>;
      return <><circle cx="50" cy="50" r="38" fill="var(--tint)" {...L} strokeOpacity=".3" /><path d="M24 66 Q46 10 78 44" fill="none" stroke="var(--g)" strokeWidth="2.5" strokeDasharray="3 5" style={{ animation: "slide-stripes 1s linear infinite" }} /><path d="M24 66 L78 44" fill="none" {...L} strokeOpacity=".3" strokeDasharray="2 4" /><circle cx="24" cy="66" r="3.5" fill="var(--ink)" /><circle cx="78" cy="44" r="4" fill="var(--g)" /></>;
    case "globe":
      if (step === 0) return <>{frame}{T(50, 46, "Nairobi", 14)}{T(50, 64, "Kenya", 9, "var(--muted)")}</>;
      if (step === 1) return <><circle cx="50" cy="50" r="36" fill="var(--tint)" {...L} strokeOpacity=".3" /><g className="art-spin"><ellipse cx="50" cy="50" rx="14" ry="36" fill="none" stroke="var(--g)" strokeOpacity=".5" strokeWidth="1.5" /><path d="M14 50h72" stroke="var(--g)" strokeOpacity=".4" strokeWidth="1.5" /></g><path d="M30 80c8 4 32 4 40 0" fill="none" {...L} strokeOpacity=".5" style={{ animation: "demo-thumb 1.6s var(--ease) infinite alternate" }} /></>;
      return <><circle cx="50" cy="50" r="36" fill="var(--tint)" {...L} strokeOpacity=".3" /><g style={{ animation: "drop .6s var(--spring) infinite alternate" }}><path d="M56 52c-1.8-4.5-7-7.4-7-12.2a7 7 0 0 1 14 0c0 4.8-5.2 7.7-7 12.2z" fill="var(--g)" /></g></>;
    case "nuee": {
      const dots = [[22, 30], [36, 24], [52, 30], [70, 26], [28, 48], [46, 44], [62, 50], [78, 44], [24, 66], [40, 64], [56, 70], [74, 66], [34, 80], [62, 82]];
      if (step === 0) return <>{frame}{dots.map(([x, y], i) => <circle key={i} className="art-dot" style={{ ["--d" as any]: i * 120 }} cx={x} cy={y} r="4" fill="var(--g)" />)}</>;
      if (step === 1) return <>{frame}<g className="demo-flash">{dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="var(--g)" />)}</g><rect className="demo-timer" x="10" y="84" width="80" height="4" rx="2" fill="var(--g)" /></>;
      return <><rect x="18" y="34" width="64" height="34" rx="8" fill={card} {...L} strokeOpacity=".3" />{T(50, 57, "≈ 14", 18)}<rect x="70" y="42" width="2" height="18" fill="var(--g)" style={{ animation: "demo-flash 1s steps(1) infinite" }} /></>;
    }
    case "prisme":
      if (step === 0) return <rect x="14" y="16" width="72" height="68" rx="10" fill="#c35b8f" style={{ animation: "pop-in .8s var(--spring) infinite alternate" }} />;
      if (step === 1) return <><rect x="14" y="16" width="72" height="68" rx="10" fill={card} {...L} strokeOpacity=".3" /><rect className="demo-hide" x="14" y="16" width="72" height="68" rx="10" fill="#c35b8f" /><path d="M30 50c10-14 30-14 40 0-10 14-30 14-40 0z" fill="none" {...L} /><circle cx="50" cy="50" r="5" fill="var(--ink)" /></>;
      return <><defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stopColor="#e05050" /><stop offset=".33" stopColor="#50c060" /><stop offset=".66" stopColor="#5070e0" /><stop offset="1" stopColor="#d050d0" /></linearGradient></defs><rect x="12" y="12" width="76" height="44" rx="8" className="demo-mix" fill="#9aa3ad" /><rect x="12" y="66" width="76" height="10" rx="5" fill="url(#hg)" /><g className="demo-thumb"><circle cx="22" cy="71" r="6" fill="#fff" {...L} /></g></>;
    case "diapason":
      if (step === 0) return <><circle cx="50" cy="50" r="26" fill="var(--g)" className="listen-demo" /><path d="M40 44v12h6l8 6V38l-8 6z" fill="var(--on-g)" /><path d="M60 42a10 10 0 0 1 0 16" fill="none" stroke="var(--on-g)" strokeWidth="2.5" strokeLinecap="round" /></>;
      if (step === 1) return <><rect x="10" y="48" width="80" height="6" rx="3" fill="var(--tint)" {...L} strokeOpacity=".3" /><g className="demo-thumb"><circle cx="20" cy="51" r="7" fill="var(--g)" /></g><path d="M14 30c6-10 10 10 16 0s10 10 16 0 10 10 16 0 10 10 16 0" fill="none" stroke="var(--g)" strokeWidth="2" className="art-wave" /></>;
      return <>{T(30, 44, "440", 16)}{T(70, 44, "452", 16, "var(--g)")}{T(30, 60, "Hz", 9, "var(--muted)")}{T(70, 60, "Hz", 9, "var(--muted)")}{T(50, 82, "+0,5", 10, "var(--muted)")}</>;
    case "frise": {
      const c = (y: number, label: string, fill = card, cls?: string) => <g className={cls}><rect x="16" y={y} width="68" height="20" rx="5" fill={fill} {...L} strokeOpacity=".3" />{T(50, y + 14, label, 10)}</g>;
      if (step === 0) return <>{c(14, "1969")}{c(40, "-44")}{c(66, "1215")}</>;
      if (step === 1) return <>{c(14, "?", card, "demo-card-a")}{c(44, "?", "var(--tint)", "demo-card-b")}{c(74, "?")}</>;
      return <><line x1="10" y1="12" x2="10" y2="90" stroke="var(--g)" strokeWidth={2} />{[["-44", 14], ["1215", 40], ["1969", 66]].map(([y, top]) => <g key={y as string}><circle cx="10" cy={(top as number) + 10} r="3.5" fill="var(--g)" /><rect x="20" y={top as number} width="64" height="20" rx="5" fill={card} {...L} strokeOpacity=".3" />{T(52, (top as number) + 14, y as string)}</g>)}</>;
    }
    case "millesime":
      if (step === 0) return <>{frame}{T(50, 46, "Apollo 11", 13)}{T(50, 64, "?", 16, "var(--g)")}</>;
      if (step === 1) return <><rect x="10" y="48" width="80" height="6" rx="3" fill="var(--tint)" {...L} strokeOpacity=".3" /><g className="demo-thumb"><circle cx="20" cy="51" r="7" fill="var(--g)" /></g>{T(50, 30, "1950 … 2000", 11)}</>;
      return <>{T(50, 44, "1969", 20, "var(--g)")}{T(50, 66, "±1", 11, "var(--muted)")}</>;
    case "echelle": {
      if (step === 0) return <>{frame}{T(50, 50, "?", 30, "var(--g)")}</>;
      const track = <><rect x="10" y="50" width="80" height="6" rx="3" fill={card} {...L} strokeOpacity=".3" />{[10, 30, 50, 70, 90].map((x, i) => <g key={x}><line x1={x} y1="44" x2={x} y2="62" {...L} strokeOpacity=".3" />{T(x, 76, ["1", "10", "100", "1k", "10k"][i], 8, "var(--muted)")}</g>)}</>;
      if (step === 1) return <>{track}<g className="demo-thumb"><circle cx="18" cy="53" r="7" fill="var(--g)" /></g>{T(50, 30, "×10 ×10 ×10")}</>;
      return <>{track}<circle cx="58" cy="53" r="7" fill="var(--g)" /><rect x="68" y="34" width="2.5" height="30" rx="1" fill="var(--ink)" style={{ animation: "drop .8s var(--spring) infinite alternate" }} />{T(68, 26, "×2")}</>;
    }
    case "duel":
      if (step === 0) return <><rect x="8" y="24" width="38" height="52" rx="7" fill={card} {...L} strokeOpacity=".3" /><rect x="54" y="24" width="38" height="52" rx="7" fill={card} {...L} strokeOpacity=".3" />{T(27, 54, "A", 18, "var(--g)")}{T(73, 54, "B", 18, "var(--g)")}</>;
      if (step === 1) return <><rect x="8" y="24" width="38" height="52" rx="7" fill={card} {...L} strokeOpacity=".3" /><rect x="54" y="24" width="38" height="52" rx="7" fill="var(--tint)" stroke="var(--g)" strokeWidth="2.5" style={{ animation: "pop-in .8s var(--spring) infinite alternate" }} />{T(27, 54, "A", 18, "var(--muted)")}{T(73, 54, "B", 18, "var(--g)")}</>;
      return <>{["×2", "×5", "×20", "×20+"].map((b, i) => <g key={b}><rect x={6 + i * 23} y="40" width="20" height="20" rx="5" fill={i === 1 ? "var(--g)" : card} {...L} strokeOpacity=".3" />{T(16 + i * 23, 54, b, 7, i === 1 ? "var(--on-g)" : "var(--ink)")}</g>)}</>;
    case "mosaique": {
      const on = [0, 5, 10, 11];
      const grid = (lit: boolean, cls?: string) => Array.from({ length: 16 }, (_, i) => <rect key={i} x={18 + (i % 4) * 17} y={18 + Math.floor(i / 4) * 17} width="14" height="14" rx="2.5" fill={lit && on.includes(i) ? "var(--g)" : "var(--paper-2)"} className={lit && on.includes(i) ? cls : undefined} />);
      if (step === 0) return <>{grid(true)}</>;
      if (step === 1) return <>{grid(true, "demo-hide")}</>;
      return <>{grid(false)}{on.map((i, k) => <rect key={i} x={18 + (i % 4) * 17} y={18 + Math.floor(i / 4) * 17} width="14" height="14" rx="2.5" fill="var(--g)" className="art-dot" style={{ ["--d" as any]: k * 250 }} />)}</>;
    }
    case "echo": {
      const pads = (lit: number | null) => [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={14 + i * 18} cy="50" r="7.5" fill={lit === i ? "var(--g)" : "var(--tint)"} stroke="var(--g)" strokeOpacity=".4" strokeWidth="1.2" className={lit === i ? "art-dot" : undefined} />);
      if (step === 0) return <>{pads(2)}{T(50, 80, "2 → 4 → 1", 10, "var(--muted)")}</>;
      if (step === 1) return <>{pads(null)}{T(50, 28, "…", 16, "var(--muted)")}</>;
      return <>{pads(4)}<circle cx="86" cy="64" r="4" fill="var(--ink)" style={{ animation: "drop .6s var(--spring) infinite alternate" }} /></>;
    }
  }
}
