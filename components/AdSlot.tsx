"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useApp } from "./AppProvider";

const CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

/**
 * Emplacement publicitaire discret : jamais pendant une partie, jamais pour les membres Premium.
 * Sans régie configurée (NEXT_PUBLIC_ADSENSE_CLIENT), on affiche une annonce maison.
 */
export function AdSlot({ slot }: { slot?: string }) {
  const { me, t } = useApp();
  const ref = useRef<HTMLModElement>(null);
  const useNetwork = !!CLIENT && !!slot;
  useEffect(() => {
    if (!useNetwork || me?.premium) return;
    if (!document.querySelector("script[data-adsense]")) {
      const s = document.createElement("script");
      s.async = true; s.dataset.adsense = "1"; s.crossOrigin = "anonymous";
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`;
      document.head.appendChild(s);
    }
    try { ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({}); } catch { /* */ }
  }, [useNetwork, me?.premium]);
  if (me?.premium) return null;
  return (
    <aside className="ad-slot" aria-label={t("Advertisement", "Publicité")}>
      <span className="ad-label">{t("Advertisement", "Publicité")}</span>
      {useNetwork ? (
        <ins ref={ref} className="adsbygoogle" style={{ display: "block", minHeight: 90 }} data-ad-client={CLIENT} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
      ) : (
        <div className="row between wrap-row">
          <span className="small"><b>{t("Enjoying Cinquain?", "Cinquain vous plaît ?")}</b> {t("Go ad-free, unlock bonus challenges and detailed stats.", "Sans pub, avec défis bonus et statistiques détaillées.")}</span>
          <Link href="/premium" className="btn small gold">✦ Premium</Link>
        </div>
      )}
    </aside>
  );
}
