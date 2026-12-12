import { HAIR_COLORS, SKINS, type Avatar as A, type Face } from "@/lib/progression";

/** Personnage vectoriel : tête, cheveux, yeux, bouche, accessoire — dessinés à partir d'index fixes. */
export function FaceSvg({ f, bg }: { f: Face; bg?: string }) {
  const skin = SKINS[f.skin], hc = HAIR_COLORS[f.hairColor], ink = "#1f1a17";
  const back = [null,
    null,
    <path key="b" d="M22 48c-3 20 2 34 8 38h40c6-4 11-18 8-38z" fill={hc} />, // long
    null, null,
    <path key="b" d="M24 50c-4 18 0 30 4 34l8-6 28 0 8 6c4-4 8-16 4-34z" fill={hc} />, // carré
    null, null,
    <circle key="b" cx="50" cy="22" r="11" fill={hc} />, // chignon
  ][f.hair];
  const front = [null,
    <path key="h" d="M28 46c0-16 10-24 22-24s22 8 22 24c-6-8-14-11-22-11s-16 3-22 11z" fill={hc} />, // court
    <path key="h" d="M27 50c0-18 10-27 23-27s23 9 23 27c-3-7-9-12-15-13-6 3-17 6-31 13z" fill={hc} />, // long (frange)
    <path key="h" d="M26 46c-2-12 4-22 12-22 2-6 22-6 24 0 8 0 14 10 12 22-4-4-6-10-8-12-10 4-22 4-32 0-2 2-4 8-8 12z" fill={hc} />, // bouclé
    <path key="h" d="M44 20h12l-2 16h-8z" fill={hc} />, // crête
    <path key="h" d="M27 50c0-18 10-27 23-27s23 9 23 27c-8-10-16-12-23-12s-15 2-23 12z" fill={hc} />, // carré
    <path key="h" d="M28 40c4-14 40-14 44 0-14-5-30-5-44 0z" fill={hc} opacity=".55" />, // ras
    <g key="h"><path d="M26 44c2-14 12-22 24-22s22 8 24 22l-4 2c-6-10-34-10-40 0z" fill={hc} /><path d="M24 46h52" stroke={hc} strokeWidth="5" strokeLinecap="round" /></g>, // casquette
    <path key="h" d="M28 46c0-16 10-24 22-24s22 8 22 24c-6-8-14-11-22-11s-16 3-22 11z" fill={hc} />, // chignon (devant)
  ][f.hair];
  const eyes = [
    <g key="e" fill={ink}><circle cx="41" cy="52" r="2.6" /><circle cx="59" cy="52" r="2.6" /></g>,
    <g key="e" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round"><path d="M37 53q4-4 8 0M55 53q4-4 8 0" /></g>,
    <g key="e" fill={ink}><ellipse cx="41" cy="52" rx="2.2" ry="3.2" /><ellipse cx="59" cy="52" rx="2.2" ry="3.2" /><circle cx="41.8" cy="51" r=".8" fill="#fff" /><circle cx="59.8" cy="51" r=".8" fill="#fff" /></g>,
    <g key="e" stroke={ink} strokeWidth="2.2" strokeLinecap="round"><path d="M37 52h8M55 52h8" /></g>,
    <g key="e" fill={ink}><circle cx="41" cy="52" r="2.6" /><path d="M55 53q4-4 8 0" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" /></g>,
  ][f.eyes];
  const mouth = [
    <path key="m" d="M44 64q6 5 12 0" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />,
    <path key="m" d="M45 64h10" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />,
    <path key="m" d="M43 62q7 9 14 0z" fill={ink} />,
    <circle key="m" cx="50" cy="65" r="2.6" fill="none" stroke={ink} strokeWidth="2" />,
    <path key="m" d="M44 65q3-3 6 0t6 0" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" />,
  ][f.mouth];
  const acc = [null,
    <g key="a" fill="none" stroke={ink} strokeWidth="1.8"><circle cx="41" cy="52" r="6" /><circle cx="59" cy="52" r="6" /><path d="M47 52h6" /></g>,
    <g key="a"><rect x="33" y="47" width="15" height="9" rx="3" fill={ink} /><rect x="52" y="47" width="15" height="9" rx="3" fill={ink} /><path d="M48 50h4" stroke={ink} strokeWidth="2" /></g>,
    <g key="a" fill="#e88a8a" opacity=".55"><circle cx="35" cy="60" r="4" /><circle cx="65" cy="60" r="4" /></g>,
    <path key="a" d="M50 22l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6-4.5-4 6-1z" fill="#e0b14a" />,
    <g key="a" stroke={ink} strokeWidth="2" strokeLinecap="round"><path d="M40 70q10 6 20 0" fill="none" /><path d="M38 68l4 3M62 68l-4 3" /></g>,
  ][f.acc];
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden>
      {bg && <rect width="100" height="100" fill={bg} />}
      {back}
      <path d="M22 100c2-16 14-22 28-22s26 6 28 22z" fill={bg ? "color-mix(in srgb, " + bg + " 55%, #fff)" : "#ddd"} />
      <rect x="44" y="70" width="12" height="10" fill={skin} />
      <ellipse cx="50" cy="52" rx="21" ry="23" fill={skin} />
      <circle cx="29" cy="54" r="4" fill={skin} /><circle cx="71" cy="54" r="4" fill={skin} />
      {front}{eyes}{mouth}{acc}
    </svg>
  );
}

export function Avatar({ a, size = 40, premium, title }: { a: A; size?: number; premium?: boolean; title?: string }) {
  const face = a.kind === "face";
  return (
    <span className={`avatar${face ? " face" : ""}`} data-frame={a.frame} title={title} aria-hidden={title ? undefined : true}
      style={{ width: size, height: size, ["--a" as any]: a.color, ["--s" as any]: `${size}px` }}>
      {face ? <span className="face-clip"><FaceSvg f={a.face} bg={a.color} /></span> : <span className="glyph">{a.glyph}</span>}
      {premium && size >= 36 && <span className="pro" aria-label="Premium">✦</span>}
    </span>
  );
}
