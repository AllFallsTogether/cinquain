/** Petite courbe SVG (0–max), sans dépendance. */
export function Spark({ values, max = 100, color = "var(--g, var(--ink))", label }: { values: number[]; max?: number; color?: string; label?: string }) {
  if (values.length < 2) return <div className="tiny muted" style={{ height: 70, display: "grid", placeItems: "center" }}>{label ?? "—"}</div>;
  const W = 300, H = 70, step = W / (values.length - 1);
  const pts = values.map((v, i) => `${(i * step).toFixed(1)},${(H - 4 - (Math.min(v, max) / max) * (H - 8)).toFixed(1)}`);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;
  const ay = H - 4 - (avg / max) * (H - 8);
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label}>
      <line x1="0" x2={W} y1={ay} y2={ay} stroke="var(--line-soft)" strokeDasharray="4 4" strokeWidth="1.5" />
      <polyline points={`0,${H} ${pts.join(" ")} ${W},${H}`} fill={color} opacity="0.14" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="spark-line" />
      {pts.slice(-1).map((p) => { const [x, y] = p.split(","); return <circle key={p} cx={x} cy={y} r="4.5" fill={color} stroke="var(--ink)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />; })}
    </svg>
  );
}
