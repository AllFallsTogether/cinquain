"use client";
import { useEffect } from "react";
import type { AppPlatform } from "@/lib/app-mode";

/**
 * L'appli Android (Trusted Web Activity) partage les cookies de Chrome : sans ce garde-fou, le mode
 * « appli » (cookie cq_app) suivrait le joueur dans un onglet Chrome ordinaire, et inversement.
 * Chaque onglet retient donc lui-même s'il est l'appli (sessionStorage, propre à l'onglet) : ouvert
 * par l'appli (?source=android ou référent android-app://) ou non. Si le cookie ne correspond pas,
 * on le corrige (requête HEAD sur ?source=…) puis on recharge, une seule fois par onglet.
 */
export function AppModeSync({ platform }: { platform: AppPlatform }) {
  useEffect(() => {
    let twa: boolean;
    try {
      const src = new URLSearchParams(location.search).get("source");
      if (src === "android" || document.referrer.startsWith("android-app://")) sessionStorage.setItem("cq_twa", "1");
      else if (src === "web") sessionStorage.removeItem("cq_twa");
      twa = sessionStorage.getItem("cq_twa") === "1";
      if (twa === (platform === "android")) { sessionStorage.removeItem("cq_app_sync"); return; }
      if (sessionStorage.getItem("cq_app_sync")) return; // cookies refusés : pas de boucle de rechargement
      sessionStorage.setItem("cq_app_sync", "1");
    } catch { return; }
    fetch(`/?source=${twa ? "android" : "web"}`, { method: "HEAD", credentials: "same-origin", cache: "no-store" })
      .then(() => location.reload())
      .catch(() => {});
  }, [platform]);
  return null;
}
