import type { Metadata } from "next";
import { alts } from "@/lib/i18n/seo";
import Link from "next/link";
import { CONTACT_EMAIL, LEGAL } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { formatDateLong } from "@/lib/time";
import { LegalPage } from "@/components/Legal";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Accessibility", "Accessibilité"), alternates: await alts("/accessibilite") };
}

export default async function Page() {
  const { L } = await getT();
  const fr = L === "fr";
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  return (
    <LegalPage fr={fr} updated={formatDateLong(LEGAL.termsVersion, L)} title={fr ? "Déclaration d'accessibilité" : "Accessibility statement"}
      lede={fr ? "Un jeu quotidien doit pouvoir se jouer par tout le monde : au clavier, au lecteur d'écran, en gros caractères, sans animation." : "A daily game should be playable by everyone: by keyboard, with a screen reader, in large print, without motion."}>
      <h2>{fr ? "État de conformité" : "Compliance status"}</h2>
      <p>{fr ? "Cinquain vise le niveau AA des règles WCAG 2.2 (équivalent du RGAA 4.1). Le site est partiellement conforme : il est testé automatiquement à chaque version (axe-core, sur toutes les pages, en clair, en sombre et sur mobile), et à la main au clavier, mais n'a pas encore fait l'objet d'un audit par un organisme indépendant." : "Cinquain aims for WCAG 2.2 level AA. The site is partially compliant: every release is tested automatically (axe-core, on every page, light, dark and mobile) and by hand with a keyboard, but no independent audit has been carried out yet."}</p>
      <h2>{fr ? "Ce qui est en place" : "What's in place"}</h2>
      <ul>
        <li>{fr ? "Tous les jeux se jouent au clavier : boutons, curseurs, réordonnancement par boutons Monter/Descendre, globe pilotable aux flèches avec un réticule et la touche Entrée." : "Every game works with a keyboard: buttons, sliders, Up/Down buttons to reorder, a globe you steer with arrow keys, a crosshair and Enter."}</li>
        <li>{fr ? "Lien d'évitement, titres hiérarchisés, langue de la page déclarée, libellés de formulaires, annonces des verdicts aux lecteurs d'écran, focus toujours visible." : "Skip link, structured headings, page language declared, form labels, verdicts announced to screen readers, focus always visible."}</li>
        <li>{fr ? <>Réglages dans <Link href="/parametres">Paramètres</Link> : taille du texte (jusqu'à 125 %), lecture facilitée (espacements, sans italique), contraste renforcé, thème sombre, animations désactivables, sons et vibrations désactivables.</> : <>Settings in <Link href="/parametres">Settings</Link>: text size (up to 125%), easy reading (spacing, no italics), high contrast, dark theme, animations, sounds and vibrations can be turned off.</>}</li>
        <li>{fr ? "Contrastes vérifiés (4,5:1 minimum pour le texte), en clair comme en sombre. Les informations ne passent jamais par la couleur seule : chaque score est aussi un nombre." : "Contrast checked (at least 4.5:1 for text), light and dark. Information is never conveyed by colour alone: every score is also a number."}</li>
        <li>{fr ? "Le site reste utilisable sur un écran de 320 px de large (équivalent d'un zoom à 400 %), sans défilement horizontal." : "The site remains usable on a 320 px wide screen (equivalent to 400% zoom), without horizontal scrolling."}</li>
      </ul>
      <h2>{fr ? "Contenus non accessibles" : "Content not accessible"}</h2>
      <ul>
        <li>{fr ? "Diapason (retrouver la hauteur d'un son) repose sur l'audition et Prisme (mémoire d'une couleur) sur la vision des couleurs : ce sont l'objet même de ces jeux (dérogation pour contenu dont la nature sensorielle est essentielle). Ils n'apparaissent qu'un jour sur plusieurs et ne bloquent jamais la suite de l'édition ; une alternative est à l'étude." : "Diapason (matching a pitch) relies on hearing and Prisme (remembering a colour) on colour vision: that is the very point of these games (exemption for content whose sensory nature is essential). They appear only some days and never block the rest of the edition; an alternative is being studied."}</li>
        <li>{fr ? "Flash, Nuée, Mosaïque, Prisme et Écho montrent brièvement ce qu'il faut mémoriser ou estimer : cette limite est l'objet du jeu. Aucune réponse n'est en revanche chronométrée : prendre son temps pour répondre ne coûte aucun point." : "Flash, Nuée, Mosaïque, Prisme and Écho briefly show what you must remember or estimate: that limit is the game itself. Answers, however, are never timed: taking your time to answer costs no points."}</li>
        <li>{fr ? "Les publicités fournies par Google (joueurs gratuits, hors des jeux) ne sont pas sous notre contrôle." : "Ads served by Google (free players, outside games) are not under our control."}</li>
      </ul>
      <h2>{fr ? "Retour d'information et contact" : "Feedback and contact"}</h2>
      <p>{fr ? "Une difficulté pour jouer ? Écrivez à " : "Trouble playing? Email "}{mail}{fr ? " : nous répondons sous 7 jours et cherchons une solution, y compris une version alternative du contenu." : ": we answer within 7 days and look for a solution, including an alternative version of the content."}</p>
      <h2>{fr ? "Voies de recours" : "Remedies"}</h2>
      <p>{fr ? "Si vous n'obtenez pas de réponse satisfaisante, vous pouvez vous adresser à Unia, l'institution publique belge de lutte contre les discriminations, y compris liées au handicap (unia.be, signalement en ligne gratuit), ou à l'organisme équivalent de votre pays." : "If you don't get a satisfactory answer, you can contact Unia, the Belgian public body against discrimination, including on grounds of disability (unia.be, free online report), or the equivalent body in your country."}</p>
      <h2>{fr ? "Technologies et méthode" : "Technologies and method"}</h2>
      <p className="small">{fr ? "HTML, CSS, JavaScript, SVG, Web Audio. Tests : axe-core via Playwright (Chromium) sur toutes les pages en clair, en sombre et sur mobile ; parties complètes jouées au clavier seul ; affichage à 320 px de large. Un test avec des personnes utilisant NVDA et VoiceOver est prévu avant la fin de l'année de lancement." : "HTML, CSS, JavaScript, SVG, Web Audio. Tests: axe-core via Playwright (Chromium) on every page, light, dark and mobile; full games played with the keyboard only; layout at 320 px wide. Testing with NVDA and VoiceOver users is planned during the launch year."}</p>
    </LegalPage>
  );
}
