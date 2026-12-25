"use client";
import { useEffect } from "react";

/** Enregistre le service worker (public/sw.js) en production : installation et page hors ligne. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SW === "0") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => { /* navigation privée, etc. */ });
  }, []);
  return null;
}
