# 10. Long terme : publicité, mises à jour, exploitation

Ce document décrit comment faire vivre Cinquain après la mise en ligne. Ce qui est **déjà dans le code** est signalé ✅. Ce qui reste **à faire par l'éditeur** est signalé ☐.

## 10.1 Pourquoi les jeux tournent (v3)

Si l'édition était identique tous les jours, les joueurs se lasseraient. La v3 répartit donc **11 jeux** en **5 familles**. Chaque jour, on tire **un jeu par famille** ✅ :

| Famille | Jeux | Compétence |
|---|---|---|
| Lieux | Boussole, Globe | Géographie, sens de la sphère |
| Perception | Nuée, Prisme, Diapason | Œil (quantités, couleurs) et oreille (hauteur d'un son) |
| Temps | Frise, Millésime | Ordre chronologique, date précise |
| Grandeurs | Échelle, Duel | Ordres de grandeur |
| Mémoire | Mosaïque, Écho | Mémoire visuelle et sonore |

- Un même jeu ne revient **jamais deux jours de suite** (testé sur 400 jours, `tests/v3.test.ts`).
- Les 3 jeux bonus (Premium) sont des jeux **absents de l'édition du jour**, pris dans trois familles différentes. Un abonné voit donc 8 jeux différents chaque jour.
- L'accueil annonce les 3 prochaines éditions (« À venir »). Une page de jeu absente du jour indique quand il revient.
- **Ajouter un jeu** à une famille suffit à l'intégrer à la rotation, sans rien changer d'autre. Les journées déjà figées gardent leur composition.

**Idées de nouveaux jeux** pour les mises à jour (une famille chacun, sans copier un concurrent) :
- *Lieux* : « Altitude », qui demande de classer des villes par altitude.
- *Perception* : « Tempo », qui demande de retrouver le BPM d'un rythme.
- *Temps* : « Durée », qui demande combien de temps a duré un chantier ou un règne.
- *Grandeurs* : « Prix », qui demande le prix d'un objet en 1980 corrigé de l'inflation (sources à vérifier).
- *Mémoire* : « Trajet », qui demande de reproduire un chemin animé.

Une **6ᵉ famille**, *Logique* (une déduction courte et une seule solution, générée et vérifiée), pourrait être ajoutée une fois l'audience installée. Le score passerait alors sur 600, ce qui demande d'adapter les titres et les classements.

## 10.2 Calendrier de mises à jour conseillé

| Rythme | Contenu | Où |
|---|---|---|
| Chaque semaine | Ajouter 10 à 20 contenus (événements, questions, villes) et relire les 14 jours à venir | `/admin/banque`, `/admin` |
| Chaque mois | Une petite nouveauté (bannière, badge, option d'avatar, amélioration d'un jeu), annoncée sur `/nouveautes` | `lib/changelog.ts` |
| Chaque trimestre | Un **nouveau jeu** dans une famille, annoncé une semaine à l'avance (vidéo TikTok « nouveau jeu lundi ») | `lib/games/*` |
| Événements | Éditions spéciales : nouvel an, fête nationale, coupe du monde. Le contenu est choisi à la main dans l'admin (édition du JSON d'un jour) | `/admin/jour/…` |

✅ `/nouveautes` lit `lib/changelog.ts`. Ajouter une entrée en tête du tableau, en anglais et en français (et en néerlandais via le champ `nl`, sinon l'anglais s'affiche), à chaque mise en production. Le lien se trouve dans le pied de page et dans le sitemap.

**Règle d'or** : ne jamais modifier une édition passée ni le `SEED_SECRET`. Les journées figées en base restent stables, quelles que soient les évolutions du code.

## 10.3 Publicité

✅ Déjà en place :
- `AdSlot` affiche AdSense si `NEXT_PUBLIC_ADSENSE_CLIENT` et l'identifiant d'emplacement sont définis. Sinon, il affiche un encart « maison » vers Premium.
- Deux emplacements seulement : l'accueil et les résultats. Il n'y a **jamais** de pub pendant un jeu, et aucune pour les abonnés Premium.
- `/ads.txt` est généré automatiquement à partir de `NEXT_PUBLIC_ADSENSE_CLIENT` (`google.com, pub-…, DIRECT, f08c47fec0942fa0`).

☐ Avant d'activer AdSense :
1. Avoir du trafic et du contenu original (Google refuse les sites vides). Compter environ 1 mois après le lancement.
2. Soumettre le site dans AdSense et attendre la validation.
3. **Activer une CMP certifiée TCF v2.2** : c'est obligatoire dans l'UE et au Royaume-Uni. Le plus simple est « Confidentialité et messages » dans AdSense, qui ne demande aucun code supplémentaire. Elle n'est **pas fournie** dans le code et n'a **pas été testée**.
4. Renseigner `NEXT_PUBLIC_ADSENSE_CLIENT`, `NEXT_PUBLIC_ADSENSE_SLOT_HOME` et `NEXT_PUBLIC_ADSENSE_SLOT_RESULTS`, puis redéployer et vérifier `https://votre-domaine/ads.txt`.
5. Mettre à jour la politique de confidentialité (cookies publicitaires, partenaires).

**Ordre de grandeur** : un RPM de 1 à 3 € pour 1 000 pages vues en France, très variable. Avec 2 pages à pub par visite, 10 000 joueurs par jour représentent environ 20 à 60 € par jour. Premium à 2,99 € avec 1 % de conversion représente environ 300 € par mois. Ces chiffres sont des **hypothèses**, pas des mesures.

## 10.4 Monétisation par la personnalisation

✅ Profil v3 :
- **Personnage** composable : peau, cheveux, couleur des cheveux, yeux, bouche, accessoire.
- Ou le **symbole** de la v2.
- Les options gratuites suffisent pour un avatar correct. Les plus travaillées sont réservées à Premium.

✅ **16 bannières** :
- 4 gratuites ;
- 8 Premium ;
- 4 **à gagner** avec un badge (Topographie avec « Sept jours », Encre avec « Habitué », Or avec « Chef-d'œuvre », Orbite avec « Touche-à-tout »).

Les bannières à gagner donnent une raison de jouer en plus de payer. Le contrôle se fait côté serveur : l'API refuse une option non débloquée (402).

Pistes ☐ :
- une bannière saisonnière par mois, offerte pendant le mois puis Premium ;
- un cadre « fondateur » pour les 1 000 premiers comptes ;
- un pack d'accessoires par saison.

Ne **jamais** vendre d'avantage de score : le classement doit rester juste.

## 10.5 Exploitation

✅ Surveillance :
- `GET /api/health` renvoie `200` avec `{ ok, db, todayReady, daysAhead }`, ou `503` si la base est inaccessible.
- La brancher sur un service de surveillance gratuit (UptimeRobot, Better Stack…), interrogé toutes les 5 minutes. Créer aussi une alerte si `daysAhead` passe sous 3, ce qui signifie que la pré-génération ne tourne plus.

✅ Pré-génération :
- `GET /api/cron/pregenerate` fige les 14 prochains jours.
- L'appeler chaque jour : Vercel Cron, ou `crontab`, voir 06.

✅ Comptes :
- « Mot de passe oublié » envoie un lien valable 1 h et utilisable une seule fois, via Resend (`RESEND_API_KEY`, `MAIL_FROM`). La réponse est identique, que le compte existe ou non.
- La suppression d'un profil résilie d'abord l'abonnement Stripe.
- L'export RGPD se fait au format JSON depuis le profil (`/api/account/export`).

☐ À prévoir quand l'audience grandit :
- **Postgres managé** (`DATABASE_URL`) dès le lancement public, avec une sauvegarde quotidienne (`pg_dump`).
- **Limitation de débit partagée** : elle est aujourd'hui en mémoire, une par instance. Avec plusieurs instances, utiliser Redis ou Upstash.
- **Analytics respectueuses** (Plausible, Umami), sans cookie, donc sans consentement à demander. Elles servent à suivre les indicateurs de 08.
- **Vérification de l'e-mail** à l'inscription, qui n'est pas encore faite.
- **Notifications** (rappel quotidien par e-mail, au choix du joueur). Ce n'est pas fait : c'est un choix assumé pour l'instant.
- **Application** : le site fonctionne sur mobile. Une PWA installable serait l'étape suivante, avant toute application native.

## 10.6 Feuille de route indicative

| Quand | Version | Contenu |
|---|---|---|
| Lancement | v3 | 11 jeux en rotation, Premium, profils et personnages, réinitialisation du mot de passe |
| M+1 | v3.1 | AdSense et CMP, analytics, 200 contenus de plus, bannière saisonnière |
| M+2 | v3.2 | Vérification de l'e-mail, rappel quotidien (opt-in), PWA |
| M+3 | v4 | 1 à 2 nouveaux jeux, ligues d'amis privées |
| M+6 | v5 | Famille « Logique », éditions spéciales, éventuellement une API partenaires (presse) |
