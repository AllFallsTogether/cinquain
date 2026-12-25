import Link from "next/link";
import type { LeaderRow } from "@/lib/server/stats";
import type { Locale } from "@/lib/i18n";
import { makeT } from "@/lib/i18n";
import { fmtInt } from "@/lib/format";
import { Avatar } from "./Avatar";

const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function Who({ r, L }: { r: LeaderRow; L: Locale }) {
  const t = makeT(L);
  const inner = <><Avatar a={r.avatar} size={34} premium={r.premium} /><span className="nm">{r.name}</span>{r.me && <span className="chip tiny">{t("you", "vous")}</span>}{r.friend && <span className="tiny" title={t("Friend", "Ami")}>🤝</span>}</>;
  return <div className="who">{r.handle ? <Link href={`/u/${encodeURIComponent(r.handle)}`} className="who">{inner}</Link> : inner}</div>;
}

/** Podium + tableau + ligne « moi » si hors du top. */
export function LeaderBoard({ data, L, unit, empty, showTime }: { data: { top: LeaderRow[]; me: LeaderRow | null; count: number }; L: Locale; unit?: string; empty: string; showTime?: boolean }) {
  const t = makeT(L);
  if (!data.top.length) return <div className="panel center" style={{ padding: 30 }}><div style={{ fontSize: "2rem" }}>🏁</div><p style={{ fontWeight: 700, marginTop: 8 }}>{empty}</p></div>;
  const podium = data.top.slice(0, 3);
  const order = podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium.length === 2 ? [podium[1], podium[0]] : [podium[0]];
  const rest = data.top.length > 3 ? data.top.slice(3) : [];
  const meOutside = data.me && !data.top.some((r) => r.me) ? data.me : null;
  return (
    <div>
      {podium.length === 3 && (
        <div className="podium" aria-label={t("Podium", "Podium")}>
          {order.map((r) => (
            <div className="p" key={r.rank + r.name}>
              <Avatar a={r.avatar} size={r.rank === 1 ? 64 : 50} premium={r.premium} />
              <span className="nm">{r.handle ? <Link href={`/u/${encodeURIComponent(r.handle)}`}>{r.name}</Link> : r.name}</span>
              <span className="sc num">{fmtInt(r.score, L)}{unit && <small className="tiny muted"> {unit}</small>}</span>
              <div className="block">{r.rank === 1 ? "🥇" : r.rank === 2 ? "🥈" : "🥉"}</div>
            </div>
          ))}
        </div>
      )}
      <div className="table-scroll" tabIndex={0} role="region" aria-label={t("Leaderboard", "Classement")}><table className="table">
        <thead><tr><th>#</th><th>{t("Player", "Joueur")}</th><th className="hide-sm">{showTime ? t("Time", "Temps") : ""}</th><th className="r">{t("Score", "Score")}</th></tr></thead>
        <tbody>
          {(podium.length === 3 ? rest : data.top).map((r, i) => <Row key={i} r={r} i={i} L={L} showTime={showTime} unit={unit} />)}
          {meOutside && <><tr aria-hidden><td colSpan={4} className="center muted" style={{ background: "transparent", border: 0 }}>⋯</td></tr><Row r={meOutside} i={0} L={L} showTime={showTime} unit={unit} /></>}
        </tbody>
      </table></div>
      <p className="tiny muted" style={{ marginTop: 8, fontWeight: 700 }}>{t(`${data.count} ranked`, `${data.count} classés`)}{data.me ? ` · ${t("your rank", "votre rang")} : #${data.me.rank}` : ""}</p>
    </div>
  );
}

function Row({ r, i, L, showTime, unit }: { r: LeaderRow; i: number; L: Locale; showTime?: boolean; unit?: string }) {
  return (
    <tr data-me={r.me} data-friend={r.friend} style={{ ["--i" as any]: i }}>
      <td className="rank">{r.rank}</td>
      <td style={{ maxWidth: 0, width: "60%" }}><Who r={r} L={L} />{r.sub && <div className="tiny muted" style={{ marginLeft: 44, fontWeight: 600 }}>{r.sub}</div>}</td>
      <td className="hide-sm tiny muted">{showTime && r.seconds ? fmtTime(r.seconds) : ""}</td>
      <td className="r num" style={{ fontWeight: 800 }}>{fmtInt(r.score, L)}{unit && <span className="tiny muted"> {unit}</span>}</td>
    </tr>
  );
}
