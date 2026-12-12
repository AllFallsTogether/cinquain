"use client";
import Link from "next/link";
import { useApp } from "./AppProvider";

export function Footer() {
  const { t, L, setLang } = useApp();
  return (
    <footer className="site-footer">
      <div className="wrap">
        <span className="small">{t("Cinquain · five games, every day, at midnight (Paris time).", "Cinquain · cinq jeux, chaque jour, à minuit (heure de Paris).")}</span>
        <nav aria-label={t("Footer", "Pied de page")}>
          <Link href="/a-propos">{t("About", "À propos")}</Link>
          <Link href="/premium">Premium</Link>
          <Link href="/nouveautes">{t("What's new", "Nouveautés")}</Link>
          <Link href="/parametres">{t("Settings", "Paramètres")}</Link>
          <Link href="/confidentialite">{t("Privacy", "Confidentialité")}</Link>
          <Link href="/cgv">{t("Terms", "CGV")}</Link>
          <Link href="/mentions-legales">{t("Legal notice", "Mentions légales")}</Link>
          <button className="link-btn" onClick={() => setLang(L === "fr" ? "en" : "fr")}>{L === "fr" ? "English" : "Français"}</button>
        </nav>
      </div>
    </footer>
  );
}
