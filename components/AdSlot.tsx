"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { useApp } from "./AppProvider";
import { ADSENSE_CLIENT as CLIENT, loadAdsense } from "@/lib/ads";
import { ADS_IN_APP } from "@/lib/app-mode";

/**
 * Emplacement publicitaire discret : jamais pendant une partie, jamais pour les membres Premium.
 * Sans régie configurée (NEXT_PUBLIC_ADSENSE_CLIENT), on affiche une annonce maison.
 */
export function AdSlot({ slot }: { slot?: string }) {
  const { me, t, platform } = useApp();
  const ref = useRef<HTMLModElement>(null);
  const useNetwork = !!CLIENT && !!slot;
  // Jamais de requête publicitaire pour un abonné, et une seule demande d'annonce par emplacement affiché.
  // Dans l'appli Android : ni publicité (sauf NEXT_PUBLIC_ADS_IN_APP=1), ni annonce maison pour Premium (règles Google Play).
  const inApp = platform === "android";
  const show = !me?.premium && (!inApp || (ADS_IN_APP && useNetwork));
  useEffect(() => {
    const el = ref.current;
    if (!show || !useNetwork || !el || el.dataset.requested) return;
    el.dataset.requested = "1";
    loadAdsense();
    try { ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({}); } catch { /* bloqueur de publicité */ }
  }, [show, useNetwork]);
  if (!show) return null;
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
