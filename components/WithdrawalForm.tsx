"use client";
import { useRef, useState } from "react";
import { useApp } from "./AppProvider";

type Done = { id: string; at: string; status: "auto" | "pending"; refundCents: number | null; currency: string | null; mailed: boolean };

/**
 * Fonction de rétractation en deux étapes (Code de droit économique, art. VI.61/2) :
 * 1. déclaration (nom, contrat, e-mail pour l'accusé de réception), 2. bouton « Confirmer la rétractation ».
 */
export function WithdrawalForm({ name: n0, email: e0, contract: c0 }: { name: string; email: string; contract: string }) {
  const { t, L } = useApp();
  const [name, setName] = useState(n0), [email, setEmail] = useState(e0), [contract, setContract] = useState(c0);
  const [step, setStep] = useState<"form" | "confirm">("form");
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [done, setDone] = useState<Done | null>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  async function confirm() {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/billing/withdraw", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, email, contract, confirm: true }) });
      const j = await r.json();
      if (!r.ok) { setErr(j.error?.message ?? t("Something went wrong. Email us instead.", "Une erreur est survenue. Écrivez-nous plutôt.")); setStep("form"); return; }
      setDone(j);
    } catch { setErr(t("Network error. Try again, or email us.", "Erreur réseau. Réessayez, ou écrivez-nous.")); }
    finally { setBusy(false); }
  }

  if (done) {
    const when = new Date(done.at).toLocaleString(L === "fr" ? "fr-BE" : L === "nl" ? "nl-BE" : "en-GB", { dateStyle: "full", timeStyle: "short" });
    const money = done.refundCents != null && done.currency ? `${(done.refundCents / 100).toFixed(2).replace(".", L === "en" ? "." : ",")} ${done.currency.toUpperCase()}` : null;
    return (
      <div className="unlock" role="status" data-testid="withdrawal-done">
        <span className="big-ico">✓</span>
        <div className="stack" style={{ gap: 6 }}>
          <b>{t("Your withdrawal has been received.", "Votre rétractation est bien reçue.")}</b>
          <span className="small">{t("Sent on", "Envoyée le")} {when} · {t("reference", "référence")} <code>{done.id.slice(0, 8)}</code></span>
          <span className="small">{done.status === "auto"
            ? <>{t("Your subscription is cancelled with immediate effect.", "Votre abonnement est résilié dès maintenant.")}{money && <> {t("Refund:", "Remboursement :")} <b>{money}</b>{t(", to your original payment method.", ", sur le moyen de paiement utilisé.")}</>}</>
            : t("We will process it and any refund within 14 days.", "Nous la traitons, ainsi que le remboursement éventuel, dans les 14 jours.")}</span>
          <span className="small">{done.mailed
            ? t(`An acknowledgement with the content of your statement has been emailed to ${email}.`, `Un accusé de réception reprenant votre déclaration a été envoyé à ${email}.`)
            : t("We could not send the acknowledgement email: keep this page (or a screenshot) as proof.", "L'accusé de réception n'a pas pu être envoyé par e-mail : gardez cette page (ou une capture) comme preuve.")}</span>
        </div>
      </div>
    );
  }

  if (step === "confirm") return (
    <div className="card pad stack" style={{ gap: 12 }}>
      <h2 style={{ margin: 0 }}>{t("Check and confirm", "Vérifiez et confirmez")}</h2>
      <p className="small">{t("I withdraw from the following contract:", "Je me rétracte du contrat suivant :")} <b>{contract}</b></p>
      <p className="small">{t("Name:", "Nom :")} <b>{name}</b> · {t("Acknowledgement sent to:", "Accusé de réception envoyé à :")} <b>{email}</b></p>
      {err && <p className="error" role="alert">{err}</p>}
      <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
        <button ref={confirmRef} className="btn" disabled={busy} onClick={confirm} data-testid="withdraw-confirm">{busy ? t("Sending…", "Envoi…") : t("Confirm withdrawal", "Confirmer la rétractation")}</button>
        <button className="btn ghost" disabled={busy} onClick={() => setStep("form")}>{t("Edit", "Modifier")}</button>
      </div>
    </div>
  );

  return (
    <form className="card pad stack" style={{ gap: 12 }} onSubmit={(e) => { e.preventDefault(); setErr(""); setStep("confirm"); setTimeout(() => confirmRef.current?.focus(), 0); }}>
      <div className="field">
        <label htmlFor="wd-name">{t("Your name", "Votre nom")}</label>
        <input id="wd-name" className="input" required minLength={2} maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="wd-contract">{t("Contract", "Contrat")}</label>
        <input id="wd-contract" className="input" required minLength={3} maxLength={300} value={contract} onChange={(e) => setContract(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="wd-email">{t("Email for the acknowledgement of receipt", "E-mail pour l'accusé de réception")}</label>
        <input id="wd-email" className="input" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {err && <p className="error" role="alert">{err}</p>}
      <div><button className="btn" type="submit" data-testid="withdraw-next">{t("Continue", "Continuer")}</button></div>
    </form>
  );
}
