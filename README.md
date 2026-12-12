# Cinquain

**Cinq jeux originaux, chaque jour, les mêmes pour tout le monde.** Environ dix minutes, un score sur 500, un résultat à partager.

Site en **anglais par défaut**, en **français** au choix (Paramètres ou pied de page). Thème clair/sombre/auto, sons, vibrations, profils personnalisables, badges, niveaux, séries avec gels, amis, classements complets, et une offre **Premium** optionnelle (2,99 €/mois, Stripe).

| Jeu | Compétence | En bref |
|---|---|---|
| 🧭 Boussole / *Compass* | géographie, sens de la sphère | Indiquer le cap d'une ville vers une autre (grand cercle) |
| ✳️ Nuée / *Swarm* | estimation visuelle | Combien de points ? Deux secondes pour regarder |
| 📜 Frise / *Timeline* | chronologie | Remettre cinq événements dans l'ordre |
| 📏 Échelle / *Scale* | ordres de grandeur | Placer une quantité sur une échelle logarithmique |
| 🔺 Prisme / *Prism* | mémoire des couleurs | Une couleur s'affiche 1,5 à 3 s : la recréer de mémoire |

Premium : 3 jeux bonus par jour (Boussole, Nuée, Prisme) hors classement.

## Démarrage

```bash
npm install
cp .env.example .env.local     # renseigner SEED_SECRET et ADMIN_PASSWORD
npm run dev                    # http://localhost:3000
```

**Accès admin** : `/admin`, mot de passe = `ADMIN_PASSWORD` du fichier **`.env.local`** (pas `.env.example`), à la racine du projet. Après toute modification de ce fichier, **arrêter et relancer** `npm run dev`. En développement, sans mot de passe défini, le mot de passe par défaut est `cinquain-admin` (désactivé en production).

Aucune base à installer : sans `DATABASE_URL`, un Postgres embarqué (PGlite) est créé dans `.data/`.

- Administration : `/admin` (mot de passe `ADMIN_PASSWORD`) — calendrier, relecture, régénération, banque de contenus.
- Pré-génération des jours à venir : `GET /api/cron/pregenerate` avec `Authorization: Bearer $CRON_SECRET`.

## Vérifier

```bash
npm test                       # tests unitaires (vitest)
npm run typecheck
npm run build && npm start     # puis :
npm run integrity -- http://localhost:3000   # 40 contrôles (anti-triche, comptes, Premium, fuites)
BASE=http://localhost:3000 node scripts/e2e/play.js      # partie complète, mobile
BILLING_DEMO=1 npm start  # puis : BASE=http://localhost:3000 node scripts/e2e/premium.js  # Premium démo, bonus, profil, thème, langue
```

## Structure

```
app/            pages (App Router) et routes API (app/api/*)
components/     interface : écran de jeu, résultats, partage, admin, un composant par jeu (components/games)
lib/games/      logique pure des jeux : génération, version publique, notation, révélation
lib/content/    banques de contenus intégrées (villes, événements, quantités)
lib/server/     base de données, système quotidien, parties, statistiques, comptes, Premium/Stripe, sécurité, images
lib/i18n/       langues (anglais par défaut, français) ; *.en.ts dans lib/content = traductions des contenus
lib/progression.ts  niveaux, XP, badges, options d'avatar ; lib/fx.ts : sons, vibrations, confettis
lib/time.ts     horloge des éditions (Europe/Paris)
tests/          tests unitaires
scripts/        contrôle d'intégrité et parcours Playwright
docs/           livrables
```

Ajouter un jeu : un module `lib/games/<jeu>.ts` qui implémente `GameModule`, une entrée dans `lib/games/index.ts` et `meta.ts`, un composant dans `components/games/`. Voir [docs/04](docs/04-architecture-technique.md).

## Documentation

1. [Étude concurrentielle et positionnement](docs/01-etude-concurrentielle.md)
2. [Concept, 13 mécaniques, sélection argumentée des 5 jeux, scores et gamification](docs/02-concept-et-jeux.md)
3. [Identité visuelle](docs/03-identite-visuelle.md)
4. [Architecture technique, système quotidien, sécurité](docs/04-architecture-technique.md)
5. [Stratégie de lancement et calendrier sur 30 jours](docs/05-strategie-lancement.md)
6. [Installation et déploiement](docs/06-deploiement.md)
7. [Tests réalisés et limites restantes](docs/07-tests-et-limites.md)
8. [Engagement, rétention, Premium et publicité](docs/08-engagement-monetisation.md)
9. [Mise en ligne (interne puis publique) et promotion TikTok](docs/09-mise-en-ligne-et-promotion-tiktok.md)
