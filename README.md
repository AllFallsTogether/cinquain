# Cinquain

**Cinq jeux originaux chaque jour, les mêmes pour tout le monde, tirés parmi onze.** Une partie dure environ dix minutes. Elle donne un score sur 500 et un résultat à partager.

Le site est **en anglais par défaut**, et **en français** ou **en néerlandais** au choix (Paramètres ou pied de page ; un navigateur réglé en français ou en néerlandais les choisit seul). Il propose :
- un thème clair, sombre ou automatique ;
- des sons et des vibrations ;
- un profil avec personnage personnalisable, badges, niveaux, et séries avec gels ;
- des amis et des classements complets ;
- une offre **Premium** facultative (2,99 €/mois, via Stripe).

Chaque jour, l'édition contient **un jeu par famille**. Un même jeu ne revient jamais deux jours de suite.

| Famille | Jeux |
|---|---|
| Lieux | **Boussole** (*Compass*) : donner le cap d'une ville vers une autre · **Globe** : placer une ville sur un globe 3D |
| Perception | **Nuée** (*Swarm*) : compter des points vus 2 s · **Prisme** (*Prism*) : recréer une couleur de mémoire · **Diapason** (*Pitch*) : retrouver un son à l'oreille |
| Temps | **Frise** (*Timeline*) : ordonner 5 événements · **Millésime** (*Vintage*) : retrouver l'année d'un événement |
| Grandeurs | **Échelle** (*Scale*) : placer une quantité sur une échelle logarithmique · **Duel** : dire laquelle de deux quantités est la plus grande, et de combien |
| Mémoire | **Mosaïque** (*Mosaic*) : recolorier une grille vue brièvement · **Écho** (*Echo*) : rejouer une suite de notes |

L'édition arrive **à minuit, heure locale du joueur**, partout dans le monde. Premium ajoute **3 jeux bonus par jour**, choisis parmi les jeux absents de l'édition du jour et hors classement, ainsi que l'**archive complète** (la version gratuite donne accès aux 7 derniers jours).

**Mettre le site en ligne, brancher Stripe et AdSense** : suivre [docs/11](docs/11-lancement-public-stripe-adsense.md) pas à pas.

## Démarrage

```bash
npm install
cp .env.example .env.local     # renseigner SEED_SECRET et ADMIN_PASSWORD
npm run dev                    # http://localhost:3000
```

**Accès admin** : `/admin`, mot de passe = `ADMIN_PASSWORD` du fichier **`.env.local`** (pas `.env.example`), à la racine du projet. Après toute modification de ce fichier, **arrêter et relancer** `npm run dev`. En développement, sans mot de passe défini, le mot de passe par défaut est `cinquain-admin` (désactivé en production).

Surveillance : `GET /api/health`. Nouveautés : `/nouveautes` (`lib/changelog.ts`). E-mails (mot de passe oublié) : `RESEND_API_KEY`.

Aucune base à installer : sans `DATABASE_URL`, un Postgres embarqué (PGlite) est créé dans `.data/`.

- Administration : `/admin` (mot de passe `ADMIN_PASSWORD`) — calendrier, relecture, régénération, banque de contenus.
- Pré-génération des jours à venir : `GET /api/cron/pregenerate` avec `Authorization: Bearer $CRON_SECRET`.

## Vérifier

```bash
npm test                       # tests unitaires (vitest)
npm run typecheck
npm run build && npm start     # puis :
npm run integrity -- http://localhost:3000   # 54 contrôles : anti-triche, comptes, Premium, archives, fuseaux, fuites
npm run audit                  # toutes les pages × 3 configurations : erreurs, liens, mobile, accessibilité (AXE=…)
npm run stripe:sim -- serve    # faux Stripe, puis : npm run stripe:sim -- test http://localhost:3000 (voir l'en-tête du script)
BASE=http://localhost:3000 node scripts/e2e/play.js      # partie complète, mobile (joue les jeux du jour, quels qu'ils soient)
# BONUS=1 (avec BILLING_DEMO=1) : joue aussi les 3 bonus · ARCHIVE=AAAA-MM-JJ : rejoue une édition passée
BILLING_DEMO=1 npm start  # puis : BASE=http://localhost:3000 node scripts/e2e/premium.js  # Premium démo, bonus, profil, thème, langue
```

## Structure

```
app/            pages (App Router) et routes API (app/api/*)
components/     interface : écran de jeu, résultats, partage, admin, un composant par jeu (components/games)
lib/games/      logique pure des jeux : génération, version publique, notation, révélation
lib/content/    banques de contenus intégrées (villes, événements, quantités)
lib/server/     base de données, système quotidien, parties, statistiques, comptes, Premium/Stripe, sécurité, images
lib/i18n/       langues (anglais par défaut, français, néerlandais : nl.ts, indexé par le texte anglais) ; *.en.ts et *.nl.ts dans lib/content = traductions des contenus
lib/progression.ts  niveaux, XP, badges, options d'avatar ; lib/fx.ts : sons, vibrations, confettis
lib/time.ts     horloge des éditions (minuit heure locale du joueur ; lib/server/clock.ts côté serveur)
tests/          tests unitaires
scripts/        contrôle d'intégrité et parcours Playwright
docs/           livrables
```

Ajouter un jeu : un module `lib/games/<jeu>.ts` qui implémente `GameModule`, son identifiant dans une famille (`FAMILIES`, `lib/games/types.ts`), une entrée dans `lib/games/index.ts` et `meta.ts`, et un composant dans `components/games/`. La rotation l’intègre automatiquement. Voir [docs/04](docs/04-architecture-technique.md).

## Documentation

**Commencer ici : [checklist finale](docs/00-checklist-finale.md)**, tout ce qu'il reste à faire pour lancer, dans l'ordre.

1. [Étude concurrentielle et positionnement](docs/01-etude-concurrentielle.md)
2. [Concept, 13 mécaniques, sélection argumentée des 5 jeux, scores et gamification](docs/02-concept-et-jeux.md)
3. [Identité visuelle](docs/03-identite-visuelle.md)
4. [Architecture technique, système quotidien, sécurité](docs/04-architecture-technique.md)
5. [Stratégie de lancement et calendrier sur 30 jours](docs/05-strategie-lancement.md)
6. [Installation et déploiement](docs/06-deploiement.md)
7. [Tests réalisés et limites restantes](docs/07-tests-et-limites.md)
8. [Engagement, rétention, Premium et publicité](docs/08-engagement-monetisation.md)
9. [Mise en ligne (interne puis publique) et promotion TikTok](docs/09-mise-en-ligne-et-promotion-tiktok.md)
10. [Long terme : publicité, mises à jour, exploitation](docs/10-long-terme-pubs-maj.md)
11. [**Lancement public : Stripe, Google AdSense, mise en ligne (pas à pas)**](docs/11-lancement-public-stripe-adsense.md)
12. [**Juridique, sécurité, accessibilité : ce qui est fait, ce qu'il vous reste à faire**](docs/12-juridique-securite-accessibilite.md) · [registre RGPD](docs/registre-rgpd.md)
13. [Identité de marque](docs/13-identite-de-marque.md) — kit presse dans `public/press/` (`npm run brand`)
14. [**Campagne de lancement gratuite sur 8 semaines**](docs/14-campagne-promotion-gratuite.md) — 7 vidéos prêtes dans `marketing/videos/`
15. [**Banque de 68 prompts pour les futures mises à jour**](docs/15-prompts-futures-maj.md)
16. [**Publier sur Google Play**](docs/16-google-play.md) — appli Android (`android/`), fiche du store (`store/google-play/`)

**Dossier officiel de lancement (PDF, 10 pages)** : [docs/dossier/cinquain-dossier-officiel.pdf](docs/dossier/cinquain-dossier-officiel.pdf) (`npm run dossier`).
