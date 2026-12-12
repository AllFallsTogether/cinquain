import type { GameId } from "@/lib/games/types";

/** Illustrations animées : une par jeu (tuiles), et trois vignettes « comment jouer ». */
const INK = "var(--ink)";

export function GameArt({ id }: { id: GameId }) {
  const s = { stroke: "#1b1712", strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  if (id === "boussole") return (
    <svg viewBox="0 0 100 100" className="art" aria-hidden>
      <circle cx="50" cy="50" r="40" fill="#fff" {...s} />
      <circle cx="50" cy="50" r="31" fill="none" stroke="#1b1712" strokeOpacity=".2" strokeWidth="2" strokeDasharray="2 5" />
      {[0, 90, 180, 270].map((a) => <line key={a} x1="50" y1="13" x2="50" y2="20" transform={`rotate(${a} 50 50)`} {...s} />)}
      <g className="art-needle"><path d="M50 18 57 50 50 82 43 50z" fill="#ee5a3c" {...s} /><path d="M43 50h14L50 82z" fill="#fff" {...s} /></g>
      <circle cx="50" cy="50" r="5" fill="#f4b316" {...s} />
    </svg>
  );
  if (id === "nuee") {
    const pts = [[22, 24], [38, 18], [58, 22], [76, 30], [28, 42], [46, 36], [64, 44], [82, 50], [18, 60], [36, 56], [54, 60], [72, 66], [30, 76], [48, 80], [66, 82], [84, 72]];
    return (
      <svg viewBox="0 0 100 100" className="art" aria-hidden>
        {pts.map(([x, y], i) => <circle key={i} className="art-dot" style={{ ["--d" as any]: i * 137 }} cx={x} cy={y} r={i % 3 ? 5 : 7} fill={i % 4 === 0 ? "#f4b316" : "#fff"} {...s} strokeWidth={2.5} />)}
      </svg>
    );
  }
  if (id === "frise") return (
    <svg viewBox="0 0 100 100" className="art" aria-hidden>
      <rect x="6" y="46" width="88" height="8" rx="4" fill="#fff" {...s} />
      {[14, 32, 50, 68, 86].map((x, i) => (
        <g key={x} className="art-bead" style={{ ["--d" as any]: i * 160 }}>
          <line x1={x} y1={i % 2 ? 54 : 46} x2={x} y2={i % 2 ? 72 : 28} {...s} />
          <rect x={x - 8} y={i % 2 ? 70 : 18} width="16" height="12" rx="3" fill={i === 2 ? "#ee5a3c" : "#fff"} {...s} />
          <circle cx={x} cy="50" r="5" fill="#1b1712" />
        </g>
      ))}
    </svg>
  );
  if (id === "echelle") return (
    <svg viewBox="0 0 100 100" className="art" aria-hidden>
      <rect x="6" y="52" width="88" height="20" rx="6" fill="#fff" {...s} />
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={14 + i * 12} y1="52" x2={14 + i * 12} y2={i % 2 ? 60 : 66} {...s} />)}
      <g className="art-marker"><path d="M22 22h12l-6 22z" fill="#f4b316" {...s} /><circle cx="28" cy="20" r="5" fill="#fff" {...s} /></g>
    </svg>
  );
  return (
    <svg viewBox="0 0 100 100" className="art" aria-hidden>
      <line x1="2" y1="58" x2="36" y2="52" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      {["#ee5a3c", "#f4b316", "#1f9d6b", "#4461f2", "#fff"].map((c, i) => (
        <line key={c} className="art-beam" style={{ ["--d" as any]: i * 180 }} x1="60" y1="50" x2="98" y2={30 + i * 10} stroke={c} strokeWidth="5" strokeLinecap="round" />
      ))}
      <path d="M48 14 74 70H22z" fill="#fff" fillOpacity=".9" {...s} />
    </svg>
  );
}

/** Trois vignettes animées qui montrent le geste à faire, avant la première manche. */
export function HowTo({ id, steps }: { id: GameId; steps: [string, string, string] }) {
  return (
    <div className="howto">
      {steps.map((label, i) => (
        <div key={i} className="step" style={{ ["--i" as any]: i }}>
          <span className="n">{i + 1}</span>
          <div className="viz">{demo(id, i)}</div>
          <p>{label}</p>
        </div>
      ))}
    </div>
  );
}

function demo(id: GameId, step: number) {
  const s = { stroke: INK, strokeWidth: 2.5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const card = "var(--card)";
  if (id === "boussole") {
    if (step === 0) return (
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill={card} {...s} /><path d="M20 40c12-8 22 4 34-2s18-12 26-4M18 62c14 6 26-6 40 0s16 6 24 2" fill="none" {...s} strokeOpacity=".35" />
        <g style={{ animation: "drop .6s var(--spring) infinite alternate" }}><path d="M38 30a8 8 0 1 1 16 0c0 7-8 14-8 14s-8-7-8-14z" fill="var(--g)" {...s} /><circle cx="46" cy="30" r="3" fill={card} /></g>
        <text x="50" y="80" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--ink)">PARIS</text></svg>
    );
    if (step === 1) return (
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill={card} {...s} />
        <text x="50" y="22" textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--g)">N</text>
        <g className="demo-needle"><line x1="50" y1="50" x2="50" y2="20" {...s} strokeWidth={4} stroke="var(--g)" /><circle cx="50" cy="50" r="5" fill={card} {...s} /></g>
        <text x="84" y="30" textAnchor="middle" fontSize="9" fontWeight="800" fill="var(--ink)">TOKYO</text></svg>
    );
    return (
      <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="var(--tint)" {...s} />
        <path d="M24 66 Q46 10 78 44" fill="none" stroke="var(--g)" strokeWidth="3.5" strokeDasharray="3 5" style={{ animation: "slide-stripes 1s linear infinite" }} />
        <path d="M24 66 L78 44" fill="none" {...s} strokeOpacity=".3" strokeDasharray="2 4" />
        <circle cx="24" cy="66" r="4" fill="var(--ink)" /><circle cx="78" cy="44" r="5" fill="var(--g)" {...s} /></svg>
    );
  }
  if (id === "nuee") {
    const dots = [[22, 30], [36, 24], [52, 30], [70, 26], [28, 48], [46, 44], [62, 50], [78, 44], [24, 66], [40, 64], [56, 70], [74, 66], [34, 82], [62, 84]];
    if (step === 0) return <svg viewBox="0 0 100 100"><rect x="8" y="12" width="84" height="80" rx="10" fill={card} {...s} />{dots.map(([x, y], i) => <circle key={i} className="art-dot" style={{ ["--d" as any]: i * 120 }} cx={x} cy={y} r="4.5" fill="var(--g)" />)}</svg>;
    if (step === 1) return (
      <svg viewBox="0 0 100 100"><rect x="8" y="12" width="84" height="80" rx="10" fill={card} {...s} />
        <g className="demo-flash">{dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill="var(--g)" />)}</g>
        <rect className="demo-timer" x="10" y="84" width="80" height="6" rx="3" fill="var(--g)" /></svg>
    );
    return (
      <svg viewBox="0 0 100 100"><rect x="18" y="34" width="64" height="34" rx="9" fill={card} {...s} />
        <text x="50" y="58" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--ink)">≈ 14</text>
        <rect x="70" y="42" width="2.5" height="18" fill="var(--g)" style={{ animation: "demo-flash 1s steps(1) infinite" }} /></svg>
    );
  }
  if (id === "frise") {
    const c = (y: number, label: string, fill = card, cls?: string) => (
      <g className={cls}><rect x="16" y={y} width="68" height="22" rx="6" fill={fill} {...s} /><text x="50" y={y + 15} textAnchor="middle" fontSize="10" fontWeight="800" fill="var(--ink)">{label}</text></g>
    );
    if (step === 0) return <svg viewBox="0 0 100 100">{c(14, "🚀 1969")}{c(40, "🏛 -44")}{c(66, "📜 1215")}</svg>;
    if (step === 1) return <svg viewBox="0 0 100 100">{c(14, "🏛 ?", card, "demo-card-a")}{c(44, "🚀 ?", "var(--g)", "demo-card-b")}{c(74, "📜 ?")}</svg>;
    return (
      <svg viewBox="0 0 100 100"><line x1="10" y1="12" x2="10" y2="90" {...s} strokeWidth={4} />
        {[["-44", 14], ["1215", 40], ["1969", 66]].map(([y, top]) => (
          <g key={y as string}><circle cx="10" cy={(top as number) + 11} r="5" fill="var(--g)" {...s} /><rect x="20" y={top as number} width="64" height="22" rx="6" fill={card} {...s} /><text x="52" y={(top as number) + 15} textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--ink)">{y}</text></g>
        ))}</svg>
    );
  }
  if (id === "echelle") {
    if (step === 0) return (
      <svg viewBox="0 0 100 100"><path d="M16 22h68a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H44l-14 14v-14H16a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8z" fill={card} {...s} />
        <text x="50" y="54" textAnchor="middle" fontSize="28" fontWeight="800" fill="var(--g)" style={{ animation: "wobble 2s ease-in-out infinite", transformOrigin: "50px 45px" }}>🐜?</text></svg>
    );
    const track = (
      <>
        <rect x="10" y="50" width="80" height="10" rx="5" fill={card} {...s} />
        {[10, 30, 50, 70, 90].map((x, i) => <g key={x}><line x1={x} y1="46" x2={x} y2="64" {...s} strokeOpacity=".4" /><text x={x} y="78" textAnchor="middle" fontSize="8" fontWeight="700" fill="var(--muted)">{["1", "10", "100", "1k", "10k"][i]}</text></g>)}
      </>
    );
    if (step === 1) return <svg viewBox="0 0 100 100">{track}<g className="demo-thumb"><circle cx="18" cy="55" r="9" fill="var(--g)" {...s} /></g><text x="50" y="30" textAnchor="middle" fontSize="12" fontWeight="800" fill="var(--ink)">×10 ×10 ×10</text></svg>;
    return <svg viewBox="0 0 100 100">{track}<circle cx="58" cy="55" r="9" fill="var(--g)" {...s} /><rect x="68" y="30" width="4" height="34" rx="2" fill="var(--ink)" style={{ animation: "drop .8s var(--spring) infinite alternate" }} /><text x="66" y="24" textAnchor="middle" fontSize="11" fontWeight="800" fill="var(--ink)">×2 !</text></svg>;
  }
  if (step === 0) return <svg viewBox="0 0 100 100"><rect x="14" y="16" width="72" height="68" rx="12" fill="#c35b8f" {...s} style={{ animation: "pop-in .8s var(--spring) infinite alternate" }} /></svg>;
  if (step === 1) return (
    <svg viewBox="0 0 100 100"><rect x="14" y="16" width="72" height="68" rx="12" fill={card} {...s} /><rect className="demo-hide" x="14" y="16" width="72" height="68" rx="12" fill="#c35b8f" {...s} />
      <path d="M30 50c10-14 30-14 40 0-10 14-30 14-40 0z" fill="none" {...s} /><circle cx="50" cy="50" r="6" fill="var(--ink)" /></svg>
  );
  return (
    <svg viewBox="0 0 100 100"><defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stopColor="#f00" /><stop offset=".33" stopColor="#0f0" /><stop offset=".66" stopColor="#00f" /><stop offset="1" stopColor="#f0f" /></linearGradient></defs>
      <rect x="12" y="12" width="76" height="44" rx="8" className="demo-mix" fill="#9aa3ad" {...s} />
      <rect x="12" y="66" width="76" height="12" rx="6" fill="url(#hg)" {...s} />
      <g className="demo-thumb"><circle cx="22" cy="72" r="7" fill="#fff" {...s} /></g></svg>
  );
}
