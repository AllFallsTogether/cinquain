"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Mark } from "./Mark";
import { Avatar } from "./Avatar";
import { useApp } from "./AppProvider";
import { IconArchive, IconGear, IconHome, IconStats, IconTrophy, IconUser } from "./Icons";

export function Header() {
  const path = usePathname();
  /** Mode concentration : pas de barre du bas pendant un jeu (elle masquerait les commandes). */
  const inGame = /^\/(jeu|bonus)\/[^/]+$|^\/archives\/[^/]+\/[^/]+$/.test(path ?? "");
  const { t, today, me, platform } = useApp();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 4);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const doneCount = today ? Object.values(today.done).filter(Boolean).length : 0;
  const LINKS = [
    { href: "/", label: t("Today", "Aujourd'hui"), Icon: IconHome, exact: true },
    { href: "/classement", label: t("Leaderboard", "Classement"), Icon: IconTrophy },
    { href: "/archives", label: t("Archive", "Archives"), Icon: IconArchive },
    { href: "/stats", label: t("Stats", "Stats"), Icon: IconStats },
    { href: "/profil", label: t("Profile", "Profil"), Icon: IconUser },
  ];
  const active = (l: (typeof LINKS)[number]) => (l.exact ? path === l.href : path.startsWith(l.href));
  const pending = doneCount < 5;
  return (
    <>
      <header className="site-header" data-scrolled={scrolled}>
        <div className="wrap bar">
          <Link href="/" className="brand" aria-label={t(`Cinquain — home. ${doneCount} of 5 games done today.`, `Cinquain — accueil. ${doneCount} jeu(x) sur 5 terminé(s) aujourd'hui.`)}>
            <Mark size={34} done={today?.done ?? {}} order={today?.order} />
            <span className="brand-name">Cinquain</span>
          </Link>
          <nav className="nav" aria-label={t("Main navigation", "Navigation principale")}>
            {LINKS.slice(1, 4).map((l) => (
              <Link key={l.href} href={l.href} aria-current={active(l) ? "page" : undefined}><l.Icon /><span>{l.label}</span></Link>
            ))}
          </nav>
          <div className="head-actions">
            {me && me.streak > 0 && (
              <Link href="/stats" className="streak-chip" data-hot={me.playedToday} title={t("Your streak", "Votre série")}>
                <span className="flame" aria-hidden>🔥</span>{me.streak}
              </Link>
            )}
            {!me?.premium && platform !== "android" && <Link href="/premium" className="chip gold hide-sm" style={{ textDecoration: "none" }}>✦ Premium</Link>}
            <Link href="/parametres" className="icon-btn hide-sm" aria-label={t("Settings", "Paramètres")} title={t("Settings", "Paramètres")}><IconGear width={20} height={20} /></Link>
            <Link href="/profil" aria-label={t("My profile", "Mon profil")} style={{ textDecoration: "none" }}>
              {me ? <Avatar a={me.avatar} size={38} premium={me.premium} /> : <span className="icon-btn"><IconUser width={20} height={20} /></span>}
            </Link>
          </div>
        </div>
      </header>
      {!inGame && <nav className="bottom-nav" aria-label={t("Main navigation", "Navigation principale")}>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} aria-current={active(l) ? "page" : undefined}>
            <l.Icon /><span>{l.label}</span>
            {l.exact && pending && path !== "/" && <span className="dot" aria-hidden />}
          </Link>
        ))}
      </nav>}
    </>
  );
}
