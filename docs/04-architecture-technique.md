# 4. Architecture technique

## 4.1 Choix de la pile

| Besoin | Choix | Justification | Alternatives écartées |
|---|---|---|---|
| Rendu, routes, API, SEO, images Open Graph | **Next.js 16 (App Router) + React 19 + TypeScript** | Une seule base de code pour les pages rendues côté serveur (référencement, métadonnées par page, URL partageables), les routes d'API qui valident les réponses, et la génération d'images de partage (`next/og`). Hébergeable partout (Vercel, conteneur, VPS). | SPA + API séparée (deux déploiements, SEO plus faible) ; Remix/Astro (équivalents, écosystème moins fourni pour les images OG). |
| Styles | **CSS sur mesure avec jetons** (variables CSS) | L'identité est éditoriale et précise ; une feuille unique de ~600 lignes, sans dépendance, est plus légère et plus distinctive qu'un framework utilitaire. | Tailwind : très bien, mais tend vers l'esthétique générique qu'on veut éviter, et n'apporte rien ici. |
| Données | **PostgreSQL**, un seul dialecte SQL : **PGlite** (Postgres compilé en WASM, fichier local) en développement et auto-hébergement ; **Postgres managé** (Neon ou Supabase) en production via `DATABASE_URL` | Zéro installation pour développer et tester ; en production, une base gratuite à démarrer et éprouvée. Pas d'ORM : 6 tables, des requêtes lisibles. | SQLite (dialecte différent de la prod) ; Supabase client (verrouillage, logique côté client inutile) ; Firebase (requêtes d'agrégats pénibles). |
| Cartographie | **d3-geo + world-atlas** (Natural Earth 110 m, domaine public) | Projection azimutale équidistante exacte, chargée à la demande (~60 Ko). | Bibliothèque de cartes tuilées (lourde, dépendance réseau). |
| Tests | **Vitest** (unitaires) + **Playwright** (parcours réels) + script d'intégrité HTTP | | |

Coût d'hébergement au démarrage : **0 €** (offres gratuites Vercel + Neon) ou **~5 €/mois** (petit VPS avec le Dockerfile fourni). Seul le nom de domaine est payant.

## 4.2 Arborescence

```
app/                    pages et routes d'API (App Router)
  page.tsx              accueil (édition du jour)
  jeu/[game]/           écran de jeu du jour
  resultats/            résultat du jour
  archives/[date]/[game] éditions passées (entraînement)
  classement/  stats/  a-propos/  confidentialite/  mentions-legales/
  r/[id]/               page publique d'un résultat partagé
  admin/                interface d'administration
  api/                  state, play, start, nuee (image), stats, profile, og, admin, cron
components/             interface (GameScreen, Results, Mark, …)
  games/                une interface par jeu
lib/
  games/                LOGIQUE des jeux (génération, notation, vérification) — sans interface
  content/              banques éditoriales (villes, événements, grandeurs)
  server/               base de données, journée, moteur de partie, stats, sécurité
  time.ts               horloge d'édition commune
  rng.ts                générateur pseudo-aléatoire déterministe
tests/                  tests unitaires
scripts/                vérification d'intégrité + parcours Playwright
docs/                   documentation
```

## 4.3 Le système quotidien

1. **Horloge par joueur** (`lib/time.ts`, `lib/server/clock.ts`, v3.1) : l'édition change à minuit **dans le fuseau du joueur**.
   - Le navigateur envoie son fuseau IANA dans le cookie `cq_tz`, posé avant l'affichage par le script du `<head>`. À défaut, le serveur utilise l'en-tête `x-vercel-ip-timezone`, puis `EDITION_TZ`.
   - Garde-fou : aucune édition postérieure à la date du jour à **UTC+14** n'est jamais servie (`worldDates().latest`), quel que soit le fuseau déclaré. Tricher sur son fuseau donne au plus quelques heures d'avance, comme pour un joueur qui habite vraiment en Océanie.
   - La pré-génération part de la date à UTC−12. `/api/health` vérifie l'édition UTC+14. L'admin ne peut plus modifier une édition commencée quelque part.
   - Changements d'heure gérés (journées de 23 h et 25 h testées).
2. **Génération déterministe** : chaque jeu est produit par `generate()` à partir d'une graine `SEED_SECRET | date | jeu`. Le secret rend les journées futures imprévisibles même si le code est public.
3. **Gel en base** : la première demande d'une journée (ou le planificateur, ou l'admin) génère les cinq jeux et les enregistre dans `days` (`insert … on conflict do nothing`, puis relecture). Ensuite, **tout le monde lit la même version figée**, même si la banque de contenus change ou si le code évolue.
4. **Anti-répétition** : chaque journée enregistre les contenus utilisés ; la génération exclut ceux des N derniers jours, N étant proportionnel à la taille de chaque banque.
5. **Programmation à l'avance** : `GET /api/cron/pregenerate` (appel quotidien) fige les 14 prochains jours ; l'admin peut aller jusqu'à 90 jours, relire, régénérer un jeu ou l'éditer.
6. **Changement de journée** : une partie classée commencée avant minuit peut être terminée pendant **3 heures** ; ensuite, l'édition passe en archive (entraînement). L'écran de jeu signale la fermeture et propose l'entraînement.

## 4.4 Contrat d'un jeu

Chaque jeu implémente `GameModule` (`lib/games/types.ts`) :

```ts
generate(ctx)            // contenu complet, réponses comprises (serveur seulement)
toPublic(full)           // version envoyée au navigateur, SANS réponse
parseAnswer(full, r, x)  // validation stricte de la réponse brute
evaluate(full, r, a, previous) // { done, acc ∈ [0,1], feedback }
reveal(full, r)          // révélation, envoyée seulement après la manche
verify(full)             // contrôles éditoriaux (pour l'admin et les tests)
usedItems(full)          // identifiants pour l'anti-répétition
needsStart?              // manche à durée de vue limitée (Nuée)
```

**Ajouter un jeu** : créer `lib/games/monjeu.ts` (contrat ci-dessus), l'enregistrer dans `lib/games/index.ts` et `GAME_META`, créer `components/games/MonJeu.tsx` (props `GameUIProps`). Le moteur de partie, la persistance, les scores, le classement, le partage et l'admin fonctionnent sans autre modification. Les journées déjà figées ne sont pas affectées.

## 4.5 Intégrité et anti-triche

| Menace | Protection |
|---|---|
| Lire les réponses dans le code ou le réseau | Les réponses ne quittent le serveur qu'après la réponse du joueur (`toPublic` / `reveal`). Testé automatiquement (aucune clé `bearing`, `weights`, `year`, `answer`, `dots`… dans les données publiques). |
| Compter les points de Nuée dans les données | Les points sont rendus **en PNG côté serveur** ; l'image n'est servie qu'après un démarrage enregistré, dans les 20 s, deux fois au plus ; un rechargement ne la remontre pas. |
| Deviner l'Échelle par le milieu du curseur | Bornes de 6 décades décalées aléatoirement : viser le milieu rapporte en moyenne < 35/100 (testé sur 900 questions). |
| Rejouer une manche, sauter une manche, répondre deux fois en parallèle | Validation serveur de l'ordre ; verrou optimiste en SQL (`where not done and jsonb_array_length(answers) = n`). Testé. |
| Réponse malformée | `parseAnswer` strict (types, bornes, identifiants). |
| Modifier son score | Le score n'est jamais envoyé par le client : il est recalculé côté serveur. |
| Multiplier les identités pour connaître les réponses puis jouer « parfait » | Empreinte d'IP salée et journalière : au-delà de 5 parties terminées depuis un même réseau, exclusion du classement ; parties ≥ 450 points en moins de 90 s masquées ; l'admin peut masquer un joueur. |
| Abus d'API | Limiteur de débit par IP, corps de requête limité à 20 Ko. |
| Accès admin | Mot de passe en variable d'environnement, cookie HMAC `httpOnly` `SameSite=Strict`, comparaison à temps constant, limitation des tentatives ; admin désactivée en production sans mot de passe. |

## 4.6 Identité du joueur, sans compte

Un identifiant aléatoire de 192 bits dans un cookie `httpOnly` (13 mois). Il porte la progression, la série et les scores. Un **code personnel** (page « Mes stats ») permet de transférer sa progression sur un autre appareil. L'architecture est prête pour de vrais comptes : il suffira de lier `players.id` à une identité (e-mail magique, OAuth) sans toucher au reste.

## 4.7 Données

```
days(date PK, number, payload jsonb, status, notes)          — éditions figées
players(id PK, nickname unique insensible à la casse)
runs(player_id, date, mode, started_at, finished_at, total, share_id, ip_hash, hidden)
plays(player_id, date, mode, game, round, started_at, image_views, answers jsonb, done, acc)
bank_items(id, game, data jsonb, active)                      — contenus ajoutés par l'admin
```

`mode` vaut `daily` (classé) ou `practice` (entraînement, archives).

## 4.8 Performance, SEO, partage

- Pages rendues côté serveur avec l'état du joueur : pas d'écran de chargement à l'arrivée.
- La carte du monde n'est chargée qu'au moment de la révélation de Boussole.
- Statistiques communautaires mises en cache 30 s.
- Métadonnées par page, `sitemap.xml` (accueil, jeux, archives), `robots.txt` (exclut admin, API, résultats personnels), manifeste PWA, icône SVG.
- Images Open Graph générées : `/api/og/site` et `/api/og/r/[id]` (carte de score 1200×630).
- URL partageables : `/jeu/boussole`, `/archives/2026-12-11`, `/r/kLG6S8qT`, `/classement?date=…`.

## 4.9 Administration

`/admin` (mot de passe) :
- **Calendrier** : 45 jours, statut (auto / relu / modifié / non généré), alertes de contrôle, nombre de joueurs ; génération de 14 ou 45 jours.
- **Journée** : aperçu de chaque jeu **avec les réponses** (y compris les images de Nuée), alertes `verify()`, *Régénérer* un jeu, *Éditer* son JSON (contrôles stricts : structure + `verify`), *Marquer comme relue*, notes éditoriales. Toute modification est bloquée dès qu'un joueur a commencé le jeu concerné, et les éditions passées sont intouchables.
- **Banque de contenus** : ajout validé d'événements (Frise), de questions (Échelle) et de villes (Boussole), activation/désactivation, date de dernière utilisation de chaque contenu.

## Mise à jour v2

- **Langues** : `lib/i18n` (anglais par défaut, cookie `cq_lang`). Textes d'interface bilingues en ligne (`t("English", "Français")`) ; contenus traduits dans `lib/content/*.en.ts`, avec repli sur le champ `en` des contenus ajoutés par l'admin. Les modules de jeu reçoivent la langue dans `toPublic(full, L)` et `reveal(full, round, L)`.
- **Préférences** : cookie `cq_prefs` (thème, animations, son, vibrations, contraste) lu au rendu serveur ; un petit script résout le thème « auto » avant l'affichage.
- **Cookies** : `Secure` seulement si la requête arrive en HTTPS (`x-forwarded-proto`), pour fonctionner aussi en `http://` local (`lib/server/cookies.ts`).
- **Modes de partie** : `daily | practice | bonus`. Le bonus (Premium) est stocké dans la même journée figée (`payload.bonus`), généré avec un sel distinct ; `upgradeDay` complète les journées anciennes sans toucher aux jeux déjà joués.
- **Images à vue limitée** : `/api/visual` (Nuée et Prisme) — servie seulement après `/api/start`, dans une fenêtre de 20 s, 2 fois au plus.
- **Progression** : `lib/progression.ts` (XP, niveaux, badges, options d'avatar), `lib/server/streak.ts` (séries et gels), `lib/server/stats.ts` (classements jour/jeu/période/séries/amis, statistiques joueur, comparaison).
- **Sécurité des identifiants** : l'identifiant joueur (`cq_pid`) est un jeton d'accès ; il n'apparaît **jamais** dans les classements ni les profils publics (les liens utilisent le pseudo).
- **Comptes** : e-mail + mot de passe (scrypt), liés au joueur ; la connexion sur un autre appareil y place le même identifiant.
- **Premium** : `players.premium_until` ; Stripe en REST (`lib/server/stripe.ts`), webhook signé et idempotent (`billing_events`).
- **Tables ajoutées** : `accounts`, `follows`, `streak_freezes`, `billing_events` ; colonnes de profil sur `players`. Migrations automatiques (`add column if not exists`).

## Mise à jour v3

- **Rotation** : `lib/games/lineup.ts`.
  - `lineupFor(secret, date)` tire un jeu par famille (`FAMILIES` dans `lib/games/types.ts`). Une famille de 2 jeux alterne strictement, avec une phase tirée au sort ; une famille de 3 jeux suit une permutation par cycle, sans répétition à la jonction.
  - `bonusFor` prend 3 jeux absents du jour, dans des familles différentes.
  - Le résultat dépend du secret : la composition future n'est pas devinable.
- **Charge utile v3** : `{ version: 3, order, bonusOrder, games, used, bonus }`.
  - Les journées figées avant la v3 gardent leur composition historique (`LEGACY_ORDER`).
  - `upgradeDay` complète l'ordre et les bonus sans toucher aux jeux déjà joués.
  - Toutes les routes passent par `dayOrder(day)` et `gamesFor(day, mode)`.
  - Un jeu absent du jour est refusé par `/api/start`, `/api/answer` et `/api/visual`.
- **Anti-répétition entre jeux** :
  - `recentlyUsed` regroupe les contenus de tous les jeux sur la fenêtre, plus ceux déjà pris le même jour (pour les bonus).
  - Frise et Millésime partagent la banque d'événements, Globe et Boussole celle des villes. Duel tire ses paires d'une banque d'unités distincte.
  - `BANK_OF` relie chaque jeu à sa banque admin.
- **Contenus à durée limitée** : `/api/visual` sert les images PNG de Nuée et Prisme, le son WAV de Diapason (`lib/server/wav.ts`), et la grille ou la suite de Mosaïque et Écho (JSON). Les mêmes règles s'appliquent : manche démarrée, fenêtre de 20 s, 2 accès au plus.
- **Globe 3D** : `components/games/GlobeView.tsx`, en projection orthographique d3-geo avec `land-110m` de world-atlas (Natural Earth, domaine public).
- **Nouvelles routes** :

  | Route | Rôle |
  |---|---|
  | `/api/health` | Surveillance |
  | `/api/account/export` | Export RGPD |
  | `/api/account` `forgot` / `reset` | Mot de passe oublié |
  | `/reinitialiser` | Page de réinitialisation |
  | `/nouveautes` | Journal des nouveautés |
  | `/ads.txt` | Déclaration du compte publicitaire |

- **Nouvelle table** : `password_resets`. Le jeton est stocké sous forme de hachage SHA-256 ; il est valable 1 h et à usage unique.
- **E-mail** : `lib/server/mail.ts` (API HTTP de Resend, sans SDK).
- **Avatars** : `Avatar` est de type `glyph` ou `face`. `normalizeAvatar` garde les anciens avatars en `glyph`. `avatarAllowed` et `bannerAvailable` vérifient côté serveur les droits Premium et badges.

## Mise à jour v3.1

- **Postgres en production** : avec le pilote `postgres`, une chaîne JSON passée à `$n::jsonb` était stockée comme une *chaîne* JSON, ce qui faisait planter l'état du jour. `lib/sql.ts` réécrit les paramètres en `$n::text::jsonb`. Ce défaut n'existait pas avec PGlite ; il a été trouvé en testant sur un vrai PostgreSQL 16.
- **Paiement** : `lib/server/billing.ts`.
  - `applySubscription` aligne Premium sur l'abonnement, que l'appel vienne du webhook ou du retour de paiement.
  - `syncCheckoutSession` active Premium au retour de Checkout, après vérification auprès de Stripe que la session appartient au joueur et qu'elle est payée.
  - Le webhook relit l'abonnement chez Stripe à chaque événement : l'ordre d'arrivée des événements n'a plus d'importance. Il traite aussi `invoice.paid` et `invoice.payment_failed`.
- **Archives** : `archiveLocked()` dans `lib/server/play.ts`. Le contenu n'est même pas servi hors de la fenêtre gratuite (402 `premium-archive`).
- **Publicité** : `lib/ads.ts` (identifiant normalisé, chargement unique du script, rappel du choix de consentement).
