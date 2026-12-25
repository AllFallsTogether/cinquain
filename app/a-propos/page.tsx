import Link from "next/link";
import { alts } from "@/lib/i18n/seo";
import type { Metadata } from "next";
import { gameMeta } from "@/lib/games/meta";
import { GAME_ORDER } from "@/lib/games/types";
import { GameArt } from "@/components/GameArt";
import { getT } from "@/lib/i18n/server";
import { CONTACT_EMAIL } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("About", "À propos"), description: t("The Cinquain project: five original daily games, how they work and how they're scored.", "Le projet Cinquain : cinq jeux quotidiens originaux, leur fonctionnement, leur notation."), alternates: await alts("/a-propos") };
}

export default async function Page() {
  const { t, L } = await getT();
  return (
    <div className="wrap">
      <section className="hero" style={{ paddingBottom: 12 }}>
        <span className="eyebrow">{t("About", "À propos")}</span>
        <h1>{t("A cinquain is a five-line poem.", "Un cinquain est un poème de cinq vers.")}</h1>
        <p className="lede">{t("Here, it's five games: short, varied, and the same for everyone.", "Ici, ce sont cinq jeux : courts, variés, et les mêmes pour tout le monde.")}</p>
      </section>
      <div className="prose">
        <h2>{t("How it works", "Le principe")}</h2>
        <p>{t("Every night at midnight, in your own time zone, a new edition goes live: five games, one from each family — Places, Perception, Time, Magnitudes, Memory — drawn from eleven, so no two days feel the same and the same game never comes back two days in a row. Every player gets exactly the same challenges, wherever they are — players further east simply get them first. A run takes about ten minutes. No sign-up needed.", "Chaque nuit à minuit, dans votre fuseau horaire, une nouvelle édition est publiée : cinq jeux, un par famille — Lieux, Perception, Temps, Grandeurs, Mémoire — tirés parmi onze. Aucun jour ne ressemble au précédent, et un même jeu ne revient jamais deux jours de suite. Tous les joueurs reçoivent exactement les mêmes défis, où qu'ils soient : ceux qui vivent plus à l'est les découvrent simplement plus tôt. Une partie prend une dizaine de minutes. Aucune inscription n'est nécessaire.")}</p>
        <h2>{t("The eleven games", "Les onze jeux")}</h2>
      </div>
      <div className="tiles" style={{ marginTop: 10 }}>
        {GAME_ORDER.map((g, i) => { const m = gameMeta(g, L); return (
          <Link key={g} href={`/jeux/${g}`} className="tile" data-game={g} style={{ ["--i" as any]: i }}>
            <div className="t-top"><span className="t-skill">{m.skill}</span></div>
            <div><div className="t-name">{m.name}</div><p className="t-tag" style={{ marginTop: 6 }}>{m.rules.join(" ")}</p></div>
            <GameArt id={g} />
          </Link>
        ); })}
      </div>
      <div className="prose" style={{ marginTop: 28 }}>
        <h2>{t("Scoring", "La notation")}</h2>
        <p>{t("Each game is scored out of 100, for a total of 500. Multi-round games average their rounds.", "Chaque jeu est noté sur 100, pour un total de 500. Les jeux à plusieurs manches font la moyenne de leurs manches.")}</p>
        <ul>
          <li><b>{gameMeta("boussole", L).name}</b> : {t("100 if you're within 2° of the true bearing, then the score falls steadily to 0 at 90° off.", "100 si l'écart avec le vrai cap est de 2° ou moins, puis le score baisse régulièrement jusqu'à 0 à 90° d'écart.")}</li>
          <li><b>{gameMeta("nuee", L).name}</b> {t("and", "et")} <b>{gameMeta("echelle", L).name}</b> : {t("error is measured as a ratio (being off by ×2 up or down costs the same). 0 points beyond ×2.5 for Swarm and ×10 for Scale.", "l'écart est mesuré en proportion (se tromper d'un facteur 2 vers le haut ou vers le bas coûte autant). 0 point au-delà d'un facteur 2,5 pour Nuée et d'un facteur 10 pour Échelle.")}</li>
          <li><b>{gameMeta("frise", L).name}</b> : {t("10 points per correctly ordered pair of events (10 pairs).", "10 points par paire d'événements correctement ordonnée (10 paires possibles).")}</li>
          <li><b>{gameMeta("globe", L).name}</b> : {t("100 within 75 km of the city, 0 beyond 2,000 km.", "100 à moins de 75 km de la ville, 0 au-delà de 2 000 km.")}</li>
          <li><b>{gameMeta("diapason", L).name}</b> : {t("measured in cents (a semitone = 100 cents): 100 within ±15 cents, 0 beyond 400.", "mesuré en cents (un demi-ton = 100 cents) : 100 à ± 15 cents, 0 au-delà de 400.")}</li>
          <li><b>{gameMeta("millesime", L).name}</b> : {t("the tolerance follows the era: a year or so for recent history, a century for antiquity.", "la tolérance suit l'époque : environ un an pour l'histoire récente, un siècle pour l'Antiquité.")}</li>
          <li><b>{gameMeta("duel", L).name}</b> : {t("half the points for the right side, the rest for the right factor (partial credit for a neighbouring one).", "la moitié des points pour le bon côté, le reste pour le bon facteur (en partie s'il est voisin).")}</li>
          <li><b>{gameMeta("mosaique", L).name}</b> : {t("correct cells minus wrong cells, over the number of lit cells.", "cases justes moins cases fausses, rapportées au nombre de cases allumées.")}</li>
          <li><b>{gameMeta("echo", L).name}</b> : {t("100 for the exact sequence; otherwise, the longest run of notes in the right order, minus a small penalty.", "100 pour la suite exacte ; sinon, la plus longue suite de notes dans le bon ordre, moins une petite pénalité.")}</li>
          <li><b>{gameMeta("prisme", L).name}</b> : {t("the distance between the colour you rebuilt and the one you saw is measured with CIEDE2000, the standard of how humans perceive colour difference. Nearly invisible differences score 100.", "l'écart entre la couleur reconstituée et celle aperçue est mesuré avec CIEDE2000, la référence de la perception humaine des couleurs. Une différence quasi invisible vaut 100.")}</li>
        </ul>
        <p>{t("Your total earns a title: Draft, Free verse, Rhyme, Stanza, Ode, Sonnet or Masterpiece.", "Votre total vous vaut un titre : Brouillon, Vers libre, Rime, Strophe, Ode, Sonnet ou Chef-d'œuvre.")}</p>
        <h2>{t("Fair play", "L'équité")}</h2>
        <p>{t("Answers never leave the server before you've answered, and every answer is checked server-side. Swarm and Prism images can only be glimpsed briefly. Editions are prepared and reviewed in advance. If you start just before midnight, you have three hours to finish.", "Les réponses ne quittent jamais le serveur avant que vous ayez répondu, et chaque réponse est vérifiée côté serveur. Les images de Nuée et Prisme ne s'affichent que brièvement. Les éditions sont préparées et relues à l'avance. Si vous commencez juste avant minuit, vous avez trois heures pour terminer.")}</p>
        <h2>{t("Healthy by design", "Sain par conception")}</h2>
        <p>{t("Cinquain is meant to be a pleasant daily ritual, not a time sink: five games a day, then it's over. No endless feed, no pay-to-win, no guilt-trip notifications. Streak freezes forgive the odd missed day.", "Cinquain se veut un rituel quotidien agréable, pas un gouffre à temps : cinq jeux par jour, puis c'est fini. Pas de fil sans fin, pas d'avantage payant, pas de notifications culpabilisantes. Les gels de série pardonnent un jour manqué.")}</p>
        <h2>{t("Content", "Les contenus")}</h2>
        <p>{t("Timeline dates and Scale values come from public sources cited after each question. Compass uses city-centre coordinates and great-circle bearings. Map data: Natural Earth (public domain). Spotted a mistake? Write to us and we'll fix it fast.", "Les dates de Frise et les valeurs d'Échelle proviennent de sources publiques citées après chaque question. Boussole utilise les coordonnées des centres-villes et des caps calculés sur la sphère. Fond de carte : Natural Earth (domaine public). Une erreur ? Écrivez-nous, nous corrigeons vite.")}</p>
        <h2 id="contact">Contact</h2>
        <p>{t("An idea, a mistake, a partnership:", "Une idée, une erreur, un partenariat :")} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
      </div>
    </div>
  );
}
