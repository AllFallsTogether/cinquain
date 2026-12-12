import Link from "next/link";
import { getT } from "@/lib/i18n/server";
export default async function NotFound() {
  const { t } = await getT();
  return (
    <div className="col result-hero">
      <div style={{ fontSize: "4rem", animation: "wobble 2s ease-in-out infinite" }}>🧭</div>
      <p className="eyebrow">{t("Error 404", "Erreur 404")}</p>
      <h1 style={{ marginTop: 10 }}>{t("This page got lost.", "Cette page s'est perdue.")}</h1>
      <p className="muted" style={{ margin: "14px 0 24px" }}>{t("Even with a compass, we can't find it.", "Même avec une boussole, impossible de la retrouver.")}</p>
      <Link className="btn" href="/">{t("Back to today's edition", "Retour à l'édition du jour")}</Link>
    </div>
  );
}
