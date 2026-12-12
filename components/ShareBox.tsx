"use client";
import { useState } from "react";
import { IconCopy, IconDownload, IconShare } from "./Icons";
import { Toast } from "./Toast";
import { useT } from "./AppProvider";
import { sfx } from "@/lib/fx";

export function ShareBox({ text, url, image }: { text: string; url: string; image?: string }) {
  const { t } = useT();
  const [toast, setToast] = useState<string | null>(null);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); sfx.reward(); setToast(t("Copied! Paste it anywhere.", "Copié ! Collez-le où vous voulez.")); }
    catch { setToast(t("Couldn't copy: select the text manually.", "Copie impossible : sélectionnez le texte manuellement.")); }
  };
  const share = async () => {
    try {
      if (image && navigator.canShare) {
        const blob = await fetch(image).then((r) => r.blob());
        const file = new File([blob], "cinquain.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); return; }
      }
      await navigator.share({ text });
    } catch (e) {
      if ((e as Error).name !== "AbortError") copy();
    }
  };
  return (
    <div className="stack" style={{ ["--gap" as any]: "14px" }}>
      {image && <img src={image} alt={t("Share image preview", "Aperçu de l'image de partage")} loading="lazy" style={{ borderRadius: 16, border: "2px solid var(--ink)", boxShadow: "var(--pop)" }} />}
      <pre className="share-preview" style={{ margin: 0 }} aria-label={t("Share text", "Texte de partage")}>{text}</pre>
      <div className="row wrap-row" style={{ gap: 10 }}>
        {canShare && <button className="btn big" onClick={share}><IconShare /> {t("Share", "Partager")}</button>}
        <button className={canShare ? "btn ghost" : "btn big"} onClick={copy}><IconCopy /> {t("Copy result", "Copier le résultat")}</button>
        {image && <a className="btn ghost" href={image} download="cinquain.png"><IconDownload /> Image</a>}
      </div>
      <p className="tiny muted">{t("The link opens a public page with your score — no answers — so friends can play the same edition and try to beat you.", "Le lien ouvre une page publique avec votre score — sans réponse — pour que vos amis jouent la même édition et tentent de vous battre.")}</p>
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
      <span className="sr-only">{url}</span>
    </div>
  );
}
