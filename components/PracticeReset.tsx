"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { useT } from "./AppProvider";
export function PracticeReset({ date }: { date: string }) {
  const router = useRouter();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  return (
    <button className="btn ghost" disabled={busy} onClick={async () => {
      if (!confirm(t("Erase your practice run for this edition and start again?", "Effacer votre partie d'entraînement pour cette édition et recommencer ?"))) return;
      setBusy(true); await api.resetPractice(date).catch(() => {}); router.refresh(); setBusy(false);
    }}>{t("Restart practice", "Recommencer l'entraînement")}</button>
  );
}
