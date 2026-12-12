"use client";
import Link from "next/link";
import { useT } from "@/components/AppProvider";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  const { t } = useT();
  return (
    <div className="col result-hero">
      <p className="eyebrow">{t("Oops", "Oups")}</p>
      <h1 style={{ marginTop: 10 }}>{t("Something went wrong.", "Quelque chose s'est mal passé.")}</h1>
      <p className="muted" style={{ margin: "14px 0 24px" }}>{t("Your progress is saved. Try again in a moment.", "Votre progression est enregistrée. Réessayez dans un instant.")}</p>
      <div className="actions"><button className="btn" onClick={reset}>{t("Try again", "Réessayer")}</button><Link className="btn ghost" href="/">{t("Home", "Accueil")}</Link></div>
    </div>
  );
}
