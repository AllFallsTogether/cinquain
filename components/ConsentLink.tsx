"use client";
import { showConsentChoices } from "@/lib/ads";
import { useApp } from "./AppProvider";

export function ConsentLink() {
  const { t } = useApp();
  return <button className="link-btn" onClick={showConsentChoices}>{t("open privacy choices", "ouvrir les choix de confidentialité")}</button>;
}
