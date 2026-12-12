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
  async function go(kind: "checkout" | "portal") {
    setBusy(true); setErr(null);
    try {
      const r = await (kind === "checkout" ? api.checkout() : api.portal());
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
        ? <button className="btn big block" disabled={busy} onClick={() => go("portal")}>{demo ? t("Cancel (demo)", "Résilier (démo)") : t("Manage my subscription", "Gérer mon abonnement")}</button>
        : <button className="btn big block" disabled={busy} onClick={() => go("checkout")}>{busy ? t("One moment…", "Un instant…") : demo ? t("Try Premium (demo)", "Essayer Premium (démo)") : t("Go Premium", "Passer Premium")}</button>}
      {err && <p className="error small" role="alert">{err} {!hasAccount && <Link href="/profil#account" style={{ color: "inherit", fontWeight: 800 }}>{t("Create an account →", "Créer un compte →")}</Link>}</p>}
      {demo && <p className="tiny" style={{ opacity: 0.75 }}>{t("Demo mode: no payment is taken (Stripe isn't configured on this server).", "Mode démo : aucun paiement n'est prélevé (Stripe n'est pas configuré sur ce serveur).")}</p>}
    </div>
  );
}
