import type { Avatar as A } from "@/lib/progression";

export function Avatar({ a, size = 40, premium, title }: { a: A; size?: number; premium?: boolean; title?: string }) {
  return (
    <span className="avatar" data-frame={a.frame} title={title} aria-hidden={title ? undefined : true}
      style={{ width: size, height: size, ["--a" as any]: a.color, ["--s" as any]: `${size}px` }}>
      <span className="glyph">{a.glyph}</span>
      {premium && size >= 36 && <span className="pro" aria-label="Premium">✦</span>}
    </span>
  );
}
