# 14 — Campagne de lancement gratuite (8 semaines, 0 € de budget média)

Objectif : faire connaître Cinquain sans acheter de publicité, en s'appuyant sur ce qui rend le produit partageable. Un rendez-vous quotidien, un score à comparer, et des faits contre-intuitifs (le plus court chemin d'Anchorage au Caire part plein nord).

Ce document complète la [stratégie de lancement](05-strategie-lancement.md) et le [plan TikTok](09-mise-en-ligne-et-promotion-tiktok.md). Les éléments visuels sont dans `public/press/` (logos, bannières, affiche) et les vidéos dans `marketing/videos/`.

> **Règle d'or :** n'affirmer que ce qui est vrai et vérifiable. Chaque chiffre d'une vidéo vient d'un calcul ou d'un verdict réel du jeu. Pas de faux avis, pas de faux comptes, pas d'achat d'abonnés, pas de « placement » non signalé. Une collaboration avec un créateur, même gratuite, se signale comme telle (« #collab », mention de partenariat), conformément à la loi française de 2023 sur l'influence commerciale.

---

## 1. Les objectifs chiffrés (à ajuster après la semaine 2)

| Indicateur | Semaine 4 | Semaine 8 | Où le lire |
|---|---|---|---|
| Joueurs uniques par jour | 300 | 1 500 | `/admin` (statistiques) |
| Part des joueurs qui reviennent le lendemain | 25 % | 30 % | `/admin` |
| Vidéos publiées (toutes plateformes) | 40 | 100 | tableau de suivi |
| Abonnés TikTok + Reels + Shorts | 1 000 | 5 000 | plateformes |
| Abonnés Premium | 10 | 60 | Stripe |

Le chiffre qui compte vraiment, c'est le **retour le lendemain**. Une vidéo virale qui n'est pas suivie de retours ne sert à rien. Quand ce taux baisse, on corrige le produit avant de pousser davantage.

---

## 2. Les comptes à ouvrir (semaine 0)

Nom identique partout, à vérifier avant tout : **@cinquain**, ou **@cinquain.jeu** / **@playcinquain** s’il est pris (mêmes choix que dans docs/13). Utiliser `public/press/social-avatar.png` comme photo de profil et les bannières `banner-*` du même dossier.

| Plateforme | Pourquoi | Rythme |
|---|---|---|
| TikTok | La découverte se fait sans abonnés, et le format « question → réponse » y marche très bien | 1 à 2 vidéos/jour |
| Instagram Reels | Mêmes vidéos, public un peu plus âgé | 1/jour (même vidéo que TikTok) |
| YouTube Shorts | Bonne longévité des vidéos, référencement Google | 1/jour (même vidéo) |
| X / Bluesky / Threads | Partage des scores (grille d'emoji générée par le site) | 1 publication/jour : le « défi du jour » |
| Reddit | Communautés passionnées de jeux et de géographie | 1 publication soignée/semaine, jamais de spam |
| Discord | Fidéliser les meilleurs joueurs | Serveur ouvert en semaine 3 |

Bio type : « 5 petits jeux par jour, à minuit chez vous. Lieux, perception, temps, grandeurs, mémoire. Gratuit. → cinquain.app »

---

## 3. Les vidéos déjà prêtes (`marketing/videos/`)

Les vidéos sont au format vertical 1080×1920 (H.264, son AAC), avec une vignette `.jpg`. Les parties montrées sont de vraies parties filmées sur le site. La musique et les bruitages sont synthétisés pour l'occasion : aucun droit d'auteur tiers n'est en jeu.

| Fichier | Accroche | Durée | Langue |
|---|---|---|---|
| `fr-01-anchorage-le-caire.mp4` | « Anchorage → Le Caire. Tu vises où ? » La carte dit ouest-sud-ouest (256°), le vrai chemin part plein nord (359°) | ≈ 20 s | FR |
| `fr-02-globe.mp4` | « Place Panama sur un globe » | ≈ 18 s | FR |
| `fr-03-nuee.mp4` | « Combien de points ? Tu as 2 secondes » | ≈ 22 s | FR |
| `fr-04-cinq-familles.mp4` | Présentation : un jeu par famille, chaque jour | ≈ 18 s | FR |
| `fr-05-et-toi.mp4` | « Combien de communes en France ? » puis « Galilée et les lunes de Jupiter : en quelle année ? » | ≈ 18 s | FR |
| `en-01-anchorage-cairo.mp4` | Version anglaise de la n° 1 | ≈ 20 s | EN |
| `en-02-five-families.mp4` | Version anglaise de la n° 4 | ≈ 18 s | EN |

**Les régénérer**, après une évolution du site ou pour une nouvelle date :

```bash
npm run build && npm start
```

```bash
BASE=http://localhost:3000 OUT=marketing/raw/fr node scripts/marketing/record.js boussole@2026-12-22 globe@2026-12-21 nuee@2026-12-21@learn frise@2026-12-22 echelle@2026-12-22 mosaique@2026-12-22 millesime@2026-12-21 prisme@2026-12-22
```

```bash
REC=marketing/raw OUT=marketing/videos node scripts/marketing/compose.js
```

Les scénarios (textes, découpage, temps) sont dans `scripts/marketing/videos.js` : on y ajoute une vidéo en copiant un bloc. Il faut ensuite vérifier dans les verdicts du jeu que les temps choisis montrent bien ce que dit la légende.

**Légende à coller sous chaque vidéo** (adapter le premier mot) :
> Anchorage → Le Caire : tu aurais visé où ? 🧭 Le plus court chemin part plein nord. 5 jeux par jour sur cinquain.app (gratuit) #geographie #culturegenerale #jeu #quiz #carte

**Ne pas acheter de « boost » au début.** Publier, mesurer, et ne garder que les formats qui retiennent les gens au-delà de 3 secondes.

---

## 4. Les 30 prochains scripts vidéo (à tourner avec l'outil ou au téléphone)

Toutes les vidéos suivent le même schéma : **question à l'écran (1 s) → le spectateur réfléchit (2 s) → révélation surprenante → « et toi ? »**. On filme l'écran avec `record.js`, ou au téléphone avec l'enregistreur d'écran intégré.

**Boussole et Globe : les « pièges de la carte »** (calculez toujours le cap avec la formule du cap initial, comme le fait le jeu)

1. Paris → Los Angeles : le chemin part au nord-ouest (314°) et survole le Groenland.
2. Paris → Tokyo : on part vers le nord-est, pas vers l'est.
3. Londres → San Francisco : le vol passe au-dessus du Groenland.
4. « Quelle ville est la plus au nord : Rome ou New York ? » (Rome, de peu).
5. « Madrid ou New York ? » (presque la même latitude).
6. Le Globe en mode « je zoome trop tard » : une partie ratée, puis réussie.

**Nuée et Prisme : les « pièges de la perception »**

7. Les points regroupés paraissent moins nombreux (effet de groupement, montré dans le verdict).
8. « Ta mémoire des couleurs dérive vers les teintes typiques » : une couleur montrée 2 s, et ce que les gens refont.
9. Deux nuées de même taille, l'une regroupée, l'autre non : laquelle a le plus de points ?

**Frise, Millésime, Échelle, Duel : les « faits qui surprennent »**

10. « Cléopâtre a vécu plus près de nous que de la construction de la grande pyramide. »
11. « Combien d'espèces d'oiseaux connaît-on ? » (environ 11 000).
12. « Combien d'étoiles dans la Voie lactée ? » (entre 100 et 400 milliards selon les estimations).
13. Duel : « plus d'os dans un pied ou dans une main ? »
14. Duel : « plus de dents chez l'adulte ou de touches sur un piano ? »
15. « Remets ces 5 inventions dans l'ordre. »

> Chaque fait doit provenir du jeu, dont les questions sont sourcées dans `lib/content`, ou d'une source vérifiée et citée en commentaire épinglé.

**Formats de communauté**

16. « Mon score du jour : 412/500. Battez-moi. » Montrer la grille de partage.
17. « J'ai joué 30 jours d'affilée : voici ma série. »
18. Réagir en duo (fonction « Répondre en vidéo » de TikTok) aux commentaires qui donnent leur réponse.
19. « Le jeu le plus dur de la semaine, d'après vos scores » (moyennes lues dans `/admin`).
20. « Les 3 villes que personne ne sait placer. »
21. Un « classement des abonnés » hebdomadaire, en ne publiant que les pseudos avec l'accord des joueurs.

**Formats « coulisses »** (créateur indépendant, sans révéler d'outil)

22. « Pourquoi 5 jeux et pas 10 : la forme du cinquain. »
23. « Comment on calcule votre score (et pourquoi il est juste). »
24. « Ce qui change à minuit chez vous. »
25. « Une nouvelle question, du brouillon à l'écran. »

**Saisonniers**

26. Rentrée : « Tes enfants battent-ils ton score ? »
27. Vacances : « La géo avant de partir. »
28. Nouvel an : « Votre année en 5 jeux. »
29. Journée mondiale de la Terre (22 avril) : spécial Globe.
30. Jour de la Terre ronde (fun) : « La carte vous ment, voici comment. »

---

## 5. Calendrier sur 8 semaines

| Semaine | Thème | Actions |
|---|---|---|
| 0 (avant) | Préparation | Ouvrir les comptes, publier 3 vidéos « socle » (n° 1, 4 et 5) sans annonce, préparer 10 vidéos d'avance, inviter 20 proches en avant-première |
| 1 | Lancement discret | 2 vidéos/jour sur TikTok, Reels et Shorts ; partager son score chaque jour sur X/Bluesky ; corriger les retours des proches |
| 2 | Géographie | Scripts 1 à 6 ; publication Reddit r/geography (format « Saviez-vous… », lien seulement si demandé) ; mesurer le retour le lendemain |
| 3 | Communauté | Ouvrir le Discord (salons #score-du-jour, #suggestions, #bugs) ; lancer le défi du lundi |
| 4 | Presse et créateurs | Envoyer le communiqué (section 7) à 30 médias et newsletters ; contacter 40 créateurs (section 8) |
| 5 | Lancements « tech » | Product Hunt (mardi), puis Show HN le jeudi (section 6) |
| 6 | Écoles et associations | Kit enseignant (section 9), contact de 20 établissements et bibliothèques |
| 7 | Saisonnier et collaborations | Défis à thème avec 2 ou 3 créateurs partenaires ; vidéos « classement des abonnés » |
| 8 | Bilan | Garder les 3 formats qui marchent le mieux, abandonner les autres ; planifier les 8 semaines suivantes |

**La routine quotidienne (20 minutes)**
- Jouer l'édition du jour et poster le score avec la grille.
- Publier une vidéo, puis répondre aux commentaires dans l'heure.
- Noter dans le tableau : vues, rétention à 3 s, nombre de joueurs du jour.

---

## 6. Lancements sur les plateformes communautaires

**Product Hunt** (gratuit)
- Accroche, en anglais : « Cinquain — five tiny daily games for places, perception, time, magnitudes and memory ».
- Visuels : `public/press/announce-square-1080.png`, puis 4 captures d'écran et la vidéo `en-02-five-families.mp4`.
- Premier commentaire du créateur : l'histoire (pourquoi 5, pourquoi un minuit local), ce qui est gratuit et ce qui est Premium, et une demande de retours honnêtes.
- **Ne jamais demander de votes** : c'est contraire aux règles de la plateforme. On demande plutôt des avis.

**Show HN** (Hacker News)
- Titre : « Show HN: Cinquain – five daily mini-games (compass on a round Earth, dot estimation, timelines) ».
- Texte court : ce que c'est, le choix technique intéressant (édition générée de façon déterministe, à minuit local, sans application à installer), et la promesse de répondre à toutes les questions.
- Rester disponible 4 heures après la publication.

**Reddit** : lire les règles de chaque communauté avant de publier.
- r/geography, r/MapPorn : le fait Anchorage-Le Caire en image, avec la carte.
- r/WebGames, r/incremental_games (selon les règles), r/dailygames.
- **r/belgium** (en anglais) et **r/belgique** en premier : le jeu est belge, c'est un vrai angle (« un jeu quotidien fait en Belgique, avec l'Atomium, Merckx et Lemaître dans les questions »).
- r/france, r/Quebec, r/Switzerland : uniquement là où l'auto-promotion est autorisée (souvent le fil hebdomadaire).

---

## 7. Communiqué de presse (à adapter)

> **Cinquain, cinq petits jeux par jour pour exercer le sens de l'orientation, l'estimation et la mémoire**
>
> *[Ville], le [date].* Cinquain est un nouveau site de jeux quotidiens conçu en Belgique, gratuit et sans installation. Chaque jour, à minuit dans le fuseau horaire de chaque joueur, une édition de cinq jeux courts est publiée : un par famille (Lieux, Perception, Temps, Grandeurs, Mémoire), choisis parmi onze. On y vise une ville sur une Terre ronde, on estime une nuée de points vue deux secondes, on remet l'Histoire dans l'ordre. Chaque réponse est suivie d'une explication courte.
>
> « Les cartes plates nous trompent sans qu'on s'en rende compte : d'Anchorage, le plus court chemin vers Le Caire part plein nord », explique [prénom nom], créateur de Cinquain. « Le jeu montre l'écart entre notre intuition et la réalité, en dix minutes par jour. »
>
> Cinquain est jouable sans compte. Une offre Premium facultative ([prix] €/mois) ouvre les archives complètes, des défis bonus et supprime la publicité.
>
> Kit presse : [domaine]/presse — Contact : [e-mail presse]

**À qui l'envoyer** (la Belgique d'abord : « jeu belge » est un angle que la presse nationale reprend volontiers)
- Belgique francophone : RTBF (sites et émissions radio de La Première, Tipik), Le Soir, La Libre, DH, Sudinfo, L'Avenir, Moustique, 7sur7, BX1 pour Bruxelles ; et les rubriques locales de ta ville.
- Belgique néerlandophone, une fois le site traduit (voir doc 15, prompt « néerlandais ») : VRT NWS, De Standaard, HLN, Bruzz.
- France : rubriques « appli/site du jour » des médias tech (Numerama, Frandroid, Presse-citron, Korben).
- Newsletters culture générale et géographie, émissions radio « bons plans ».
- Blogs d'enseignants.

Un e-mail personnel par contact, jamais d'envoi groupé visible.

---

## 8. Créateurs de contenu (micro-influence gratuite)

Viser des créateurs de **5 000 à 100 000 abonnés** qui parlent de géographie, de culture générale, de quiz, de cartes ou de « brain games ». Les plus gros répondent rarement.

**Message type (DM ou e-mail)**
> Bonjour [prénom], j'aime beaucoup [vidéo précise]. J'ai créé Cinquain, cinq mini-jeux quotidiens (dont un où l'on vise une ville sur une Terre ronde : Anchorage → Le Caire part plein nord !). Je pense que ça pourrait plaire à ta communauté. Je peux t'offrir un an de Premium et créer une édition « défi » à ton nom pour un live ou une vidéo. Aucune obligation, et si tu en parles, merci de mentionner la collaboration. Bonne journée ! [prénom]

**Règles**
- Signaler toute contrepartie : un Premium offert est un avantage en nature. En Belgique, une publicité non signalée est une pratique commerciale déloyale (Code de droit économique) ; suivre aussi les recommandations du Jury d'éthique publicitaire (JEP) sur le marketing d'influence. Pour un créateur établi en France, la loi française de 2023 sur l'influence commerciale s'applique en plus.
- Ne pas imposer de texte.
- Remercier publiquement.

---

## 9. Écoles, bibliothèques, associations

Un argument honnête : Cinquain fait travailler la géographie (caps, latitudes), les ordres de grandeur, la chronologie et l'estimation. Les explications sont courtes et non moralisatrices.

**En Belgique** : proposer le jeu aux enseignants de géographie, d'histoire et de mathématiques du secondaire (Fédération Wallonie-Bruxelles, plateforme de ressources e-classe), aux bibliothèques publiques et aux « classes ouvertes » des musées scientifiques.

**Kit enseignant (PDF à faire)**
- Une fiche par famille de jeux, avec un exemple et la notion travaillée (orthodromie, échelle logarithmique, chronologie).
- Défi de classe : jouer l'édition du jour au tableau en 5 minutes.

**Rappels importants**
- Âge minimum pour créer un compte : 13 ans (droit belge), ou accord parental. Le jeu sans compte ne collecte que le minimum (voir la [politique de confidentialité](../app/confidentialite/page.tsx)).
- En classe, privilégier le jeu sans compte.

---

## 10. Référencement naturel (déjà en place, à entretenir)

**Déjà fait**
- Une page par jeu (`/jeux/boussole`, etc.) avec règles, calcul du score, conseils et FAQ, balisée en JSON-LD.
- Versions française et anglaise avec `hreflang`, sitemap et `robots.txt`.
- Page presse et logo téléchargeable.

**À faire chaque mois**
- Écrire **un article** sur un fait tiré du jeu (« Pourquoi les avions survolent le Groenland »), avec un lien vers le jeu concerné.
- Demander un lien aux sites qui ont parlé du jeu.
- Contrôler la Search Console : pages indexées et requêtes qui amènent des joueurs.

---

## 11. Ce qu'on ne fait pas

- Acheter des abonnés, des vues ou des avis.
- Publier de faux témoignages, ou laisser croire qu'un joueur existe s'il n'existe pas.
- Envoyer des e-mails sans consentement : la prospection B2C exige un accord préalable.
- Utiliser une musique protégée dans les vidéos. Utiliser la bande-son fournie ou la bibliothèque libre de droits de la plateforme.
- Reprendre le nom, le logo ou le visuel d'un autre jeu.
