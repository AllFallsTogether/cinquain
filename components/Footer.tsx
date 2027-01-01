"use client";
import Link from "next/link";
import { useApp } from "./AppProvider";
import { LOCALES, LOCALE_NAMES } from "@/lib/i18n";
import { ADSENSE_CLIENT, showConsentChoices } from "@/lib/ads";

export function Footer() {
  const { t, L, setLang, me } = useApp();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span className="small">{t("Cinquain · five games, every day, at midnight your time.", "Cinquain · cinq jeux, chaque jour, à minuit chez vous.")}</span>
        <nav aria-label={t("Footer", "Pied de page")}>
          <Link href="/jeux">{t("The games", "Les jeux")}</Link>
          <Link href="/a-propos">{t("About", "À propos")}</Link>
          <Link href="/premium">Premium</Link>
          <Link href="/nouveautes">{t("What's new", "Nouveautés")}</Link>
          <Link href="/parametres">{t("Settings", "Paramètres")}</Link>
          <Link href="/confidentialite">{t("Privacy", "Confidentialité")}</Link>
          {ADSENSE_CLIENT && !me?.premium && <button className="link-btn" onClick={showConsentChoices}>{t("Privacy choices", "Choix de confidentialité")}</button>}
          <Link href="/cgu">{t("Terms of use", "CGU")}</Link>
          <Link href="/cgv">{t("Terms of sale", "CGV")}</Link>
          <Link href="/retractation">{t("Withdraw from contract here", "Se rétracter du contrat ici")}</Link>
          <Link href="/accessibilite">{t("Accessibility", "Accessibilité")}</Link>
          <Link href="/supprimer-mon-compte">{t("Delete my account", "Supprimer mon compte")}</Link>
          <Link href="/presse">{t("Press", "Presse")}</Link>
          <Link href="/mentions-legales">{t("Legal notice", "Mentions légales")}</Link>
          {LOCALES.filter((x) => x !== L).map((x) => <button key={x} className="link-btn" lang={x} onClick={() => setLang(x)}>{LOCALE_NAMES[x]}</button>)}
        </nav>
      </div>
    </footer>
  );
}
