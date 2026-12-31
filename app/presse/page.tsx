import { appPlatform } from "@/lib/server/appmode";
import type { Metadata } from "next";
import Link from "next/link";
import { alts } from "@/lib/i18n/seo";
import { getT } from "@/lib/i18n/server";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
import { GAME_ORDER } from "@/lib/games/types";
import { gameMeta } from "@/lib/games/meta";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Press kit", "Espace presse"), description: t("Logos, visuals, facts and contact for journalists, creators and partners.", "Logos, visuels, chiffres clés et contact pour les journalistes, créateurs et partenaires."), alternates: await alts("/presse") };
}

const FILES: [string, string, string][] = [
  ["cinquain-mark.svg", "Logo (SVG)", "Logo (SVG)"],
  ["cinquain-mark.png", "Logo 1024 px", "Logo 1024 px"],
  ["cinquain-mark-dark.png", "Logo, dark backgrounds", "Logo, fonds sombres"],
  ["cinquain-logo.png", "Horizontal logo", "Logo horizontal"],
  ["cinquain-logo-dark.png", "Horizontal logo, dark", "Logo horizontal, sombre"],
  ["cinquain-logo-transparent.png", "Horizontal logo, transparent", "Logo horizontal, transparent"],
  ["social-avatar.png", "Profile picture", "Photo de profil"],
  ["banner-x-1500x500.png", "X / Twitter banner", "Bannière X / Twitter"],
  ["banner-youtube-2560x1440.png", "YouTube banner", "Bannière YouTube"],
  ["banner-linkedin-1584x396.png", "LinkedIn banner", "Bannière LinkedIn"],
  ["poster-a4.png", "A4 poster", "Affiche A4"],
  ["announce-square-1080.png", "Square announcement", "Visuel carré d'annonce"],
];

export default async function Page() {
  const { t, L } = await getT();
  const fr = L === "fr";
  const inApp = (await appPlatform()) === "android";
  return (
    <div className="col">
      <section className="hero" style={{ paddingBottom: 12 }}>
        <span className="eyebrow">{t("Press", "Presse")}</span>
        <h1>{t("Press kit", "Espace presse")}</h1>
        <p className="lede">{t("Everything you need to write about Cinquain, film it or partner with us.", "Tout ce qu'il faut pour parler de Cinquain, le filmer ou travailler avec nous.")}</p>
      </section>
      <div className="prose">
        <h2>{t("In one sentence", "En une phrase")}</h2>
        <p><b>{SITE_NAME}</b> {t("is a free daily game: five short original challenges — places, perception, time, magnitudes, memory — drawn each night from eleven games, the same for every player in the world, released at midnight in each player's time zone.", "est un jeu quotidien gratuit : cinq courts défis originaux — lieux, perception, temps, grandeurs, mémoire — tirés chaque nuit parmi onze jeux, identiques pour tous les joueurs du monde, publiés à minuit dans le fuseau de chacun.")}</p>
        <h2>{t("Key facts", "Chiffres clés")}</h2>
        <ul>
          <li>{t("11 original games in 5 families; 5 played each day; about 10 minutes.", "11 jeux originaux en 5 familles ; 5 joués chaque jour ; environ 10 minutes.")}</li>
          <li>{t("A score out of 500 and a poetic title, from “Draft” to “Masterpiece”.", "Un score sur 500 et un titre poétique, de « Brouillon » à « Chef-d'œuvre ».")}</li>
          <li>{t("Free, no sign-up, in English and French, on any browser. Fully playable with a keyboard.", "Gratuit, sans inscription, en français et en anglais, sur tout navigateur. Entièrement jouable au clavier.")}</li>
          <li>{inApp
            ? t("Optional Premium: no ads, bonus games, full archive. No pay-to-win.", "Premium facultatif : sans publicité, jeux bonus, archive complète. Aucun avantage payant au classement.")
            : t("Optional Premium (€2.99/month): no ads, bonus games, full archive. No pay-to-win.", "Premium facultatif (2,99 €/mois) : sans publicité, jeux bonus, archive complète. Aucun avantage payant au classement.")}</li>
          <li>{t("The logo is the game: five bars for the five lines of a cinquain poem (2-4-6-8-2 syllables); each bar lights up when you finish a game.", "Le logo est le jeu : cinq barres pour les cinq vers d'un cinquain (2-4-6-8-2 syllabes) ; chaque barre s'allume quand vous terminez un jeu.")}</li>
        </ul>
        <h2>{t("The games", "Les jeux")}</h2>
        <p>{GAME_ORDER.map((g, i) => <span key={g}>{i > 0 && " · "}<Link href={`/jeux/${g}`}>{gameMeta(g, L).name}</Link></span>)}</p>
        <h2>{t("Downloads", "Téléchargements")}</h2>
        <p className="small">{t("Free to use for articles, videos and posts about Cinquain. Please don't alter the logo's colours or proportions.", "Libres d'utilisation pour les articles, vidéos et publications qui parlent de Cinquain. Merci de ne pas modifier les couleurs ni les proportions du logo.")}</p>
      </div>
      <div className="press-grid">
        {FILES.map(([f, en, frl]) => (
          <a key={f} href={`/press/${f}`} download className="press-item card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/press/${f}`} alt="" loading="lazy" />
            <span className="small"><b>{fr ? frl : en}</b><br /><span className="muted">{f}</span></span>
          </a>
        ))}
      </div>
      <div className="prose">
        <h2>{t("Colours and type", "Couleurs et typographie")}</h2>
        <p>{t("Paper #F5F4F0 · Ink #17181C · Places #2B8361 · Perception #4B62D6 · Time #CF9616 · Magnitudes #CC4624 · Memory #C2477F. Typefaces: Fraunces (titles) and Instrument Sans (text), both under the SIL Open Font License.", "Papier #F5F4F0 · Encre #17181C · Lieux #2B8361 · Perception #4B62D6 · Temps #CF9616 · Grandeurs #CC4624 · Mémoire #C2477F. Polices : Fraunces (titres) et Instrument Sans (texte), toutes deux sous licence SIL Open Font License.")}</p>
        <h2>{t("Creators", "Créateurs et créatrices")}</h2>
        <p>{t("You can stream or film Cinquain freely, including monetised videos. Please avoid revealing a day's answers before midnight in most of your audience's time zones — or say so in the title.", "Vous pouvez diffuser ou filmer Cinquain librement, y compris dans des vidéos monétisées. Évitez simplement de dévoiler les réponses du jour avant minuit pour la majorité de votre public — ou signalez-le dans le titre.")}</p>
        <h2>Contact</h2>
        <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> — {t("interviews, partnerships, school use, translations.", "interviews, partenariats, usage scolaire, traductions.")}</p>
      </div>
    </div>
  );
}
