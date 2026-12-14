/**
 * Google AdSense. NEXT_PUBLIC_ADSENSE_CLIENT accepte « ca-pub-123… » ou « pub-123… ».
 * Le script n'est chargé que sur les pages qui ont un emplacement (jamais pendant un jeu)
 * et jamais pour les membres Premium. Le bandeau de consentement (CMP « Confidentialité et
 * messages » de Google, certifié TCF) est servi par ce même script, une fois activé dans AdSense.
 */
const raw = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "").trim();
export const ADSENSE_CLIENT = /^(ca-)?pub-\d{10,20}$/.test(raw) ? (raw.startsWith("ca-") ? raw : `ca-${raw}`) : "";

export function loadAdsense(): boolean {
  if (!ADSENSE_CLIENT || typeof document === "undefined") return false;
  if (!document.querySelector("script[data-adsense]")) {
    const s = document.createElement("script");
    s.async = true; s.dataset.adsense = "1"; s.crossOrigin = "anonymous";
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
    document.head.appendChild(s);
  }
  return true;
}

/** Rouvre le choix de consentement (obligatoire : retirer son consentement doit être aussi simple que le donner). */
export function showConsentChoices() {
  if (!loadAdsense()) return;
  const w = window as any;
  w.googlefc = w.googlefc || {};
  w.googlefc.callbackQueue = w.googlefc.callbackQueue || [];
  w.googlefc.callbackQueue.push({ CONSENT_API_READY: () => w.googlefc.showRevocationMessage?.() });
}
