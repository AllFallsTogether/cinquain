"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/client";
import { confetti, sfx } from "@/lib/fx";
import { useApp } from "./AppProvider";
import { useToast } from "./Toast";

export function PremiumCta({ premium, demo, hasAccount }: { premium: boolean; demo: boolean; hasAccount: boolean }) {
  const { t, refreshMe } = useApp();
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  async function go(kind: "checkout" | "portal") {
    setBusy(true); setErr(null);
    try {
      const r = await (kind === "checkout" ? api.checkout(consent) : api.portal());
      if (r.url) { window.location.href = r.url; return; }
      if (kind === "checkout") { confetti(180); sfx.fanfare(); toast(t("Welcome to Premium ✦", "Bienvenue dans Premium ✦"), true); }
      else toast(t("Subscription cancelled.", "Abonnement résilié."));
      refreshMe(); router.refresh();
    } catch (e) { setErr(e instanceof ApiError ? e.message : String(e)); }
    setBusy(false);
  }
  return (
    <div style={{ display: "grid", gap: 8 }}>
      {premium
        ? <button className="btn big block" disabled={busy} onClick={() => go("portal")}>{demo ? t("Cancel (demo)", "Résilier (démo)") : t("Cancel or manage my subscription", "Résilier ou gérer mon abonnement")}</button>
        : <>
          <label className="consent small">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>{t("I accept the ", "J'accepte les ")}<Link href="/cgv" target="_blank">{t("terms of sale", "CGV")}</Link>{t(" and ask for Premium to start right away. If I withdraw within 14 days, the unused part is refunded.", " et demande que Premium démarre immédiatement. En cas de rétractation sous 14 jours, la part non utilisée m'est remboursée.")}</span>
          </label>
          <button className="btn big block" disabled={busy || !consent} onClick={() => go("checkout")}>{busy ? t("One moment…", "Un instant…") : demo ? t("Try Premium (demo)", "Essayer Premium (démo)") : t("Subscribe — €2.99/month", "S'abonner — 2,99 €/mois")}</button>
        </>}
      {err && <p className="error small" role="alert">{err} {!hasAccount && <Link href="/profil#account" style={{ color: "inherit", fontWeight: 800 }}>{t("Create an account →", "Créer un compte →")}</Link>}</p>}
      {demo && <p className="tiny" style={{ opacity: 0.75 }}>{t("Demo mode: no payment is taken (Stripe isn't configured on this server).", "Mode démo : aucun paiement n'est prélevé (Stripe n'est pas configuré sur ce serveur).")}</p>}
    </div>
  );
}
