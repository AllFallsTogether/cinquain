"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useApp } from "./AppProvider";
import { useToast } from "./Toast";
import { REPORT_REASONS, reasonLabel, type ReportReason } from "@/lib/report";

/** Bouton « Signaler » d'un profil public, avec une boîte de dialogue native (focus et Échap gérés par le navigateur). */
export function ReportButton({ name }: { name: string }) {
  const { t, L } = useApp();
  const toast = useToast();
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<ReportReason | "">("");
  const [details, setDetails] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function send() {
    if (!reason) { setErr(t("Choose a reason.", "Choisissez un motif.")); return; }
    setBusy(true); setErr(null);
    const r = await fetch("/api/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, reason, details }) });
    const d = await r.json().catch(() => null);
    setBusy(false);
    if (!r.ok) { setErr(d?.error?.message ?? t("Something went wrong.", "Une erreur est survenue.")); return; }
    ref.current?.close(); setReason(""); setDetails("");
    toast(t("Thanks — the report has been sent to the moderation team.", "Merci — le signalement a été transmis à la modération."));
  }
  return (
    <>
      <button className="link-btn small muted" onClick={() => ref.current?.showModal()}>{t("Report", "Signaler")}</button>
      <dialog ref={ref} className="dialog" aria-labelledby="report-title">
        <form method="dialog" onSubmit={(e) => { e.preventDefault(); send(); }} className="stack" style={{ gap: 12 }}>
          <h2 id="report-title">{t("Report this profile", "Signaler ce profil")}</h2>
          <fieldset className="stack" style={{ gap: 6, border: 0, padding: 0 }}>
            <legend className="small muted" style={{ marginBottom: 6 }}>{t("Reason", "Motif")}</legend>
            {REPORT_REASONS.map((r) => (
              <label key={r} className="row small" style={{ gap: 8 }}>
                <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} /> {reasonLabel(r, L)}
              </label>
            ))}
          </fieldset>
          <div className="field">
            <label htmlFor="report-details">{t("Details (optional)", "Précisions (facultatif)")}</label>
            <textarea id="report-details" className="input" rows={3} maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} />
          </div>
          <p className="tiny muted">{t("Reports are reviewed by a person. Abusive reports may be ignored. ", "Les signalements sont examinés par une personne. Les signalements abusifs peuvent être ignorés. ")}<Link href="/cgu">{t("Moderation rules", "Règles de modération")}</Link></p>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="row" style={{ gap: 10, justifyContent: "flex-end" }}>
            <button type="button" className="btn ghost small" onClick={() => ref.current?.close()}>{t("Cancel", "Annuler")}</button>
            <button className="btn small" disabled={busy}>{t("Send report", "Envoyer")}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
