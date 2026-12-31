# 8. Engagement, rétention et monétisation

Objectif : faire de Cinquain un rituel quotidien **dont on a envie**, pas une habitude qu'on subit. Ce document recense les mécanismes psychologiques utilisés, ceux que nous avons **refusés**, et le modèle économique Free / Premium.

## 8.1 Les leviers utilisés (et où ils sont dans le produit)

| Levier (référence) | Principe | Mise en œuvre dans Cinquain |
|---|---|---|
| **Boucle d'habitude** — modèle *Hook* (N. Eyal) : déclencheur → action → récompense variable → investissement | Un rendez-vous fixe, une action courte, une récompense qui varie, un investissement qui donne envie de revenir | Nouvelle édition à minuit + compte à rebours ; 10 minutes de jeu ; score et anecdote différents chaque jour ; série, niveau, badges et profil qui s'accumulent |
| **Récompenses variables** (Skinner, renforcement intermittent) | L'incertitude du résultat rend chaque essai excitant | Score de 0 à 100 par manche, verdicts gradués (*Perfect!*, *Sharp*, *Close-ish*…), titre final (Brouillon → Chef-d'œuvre), sons et confettis proportionnés au score |
| **Aversion à la perte / effet de dotation** (Kahneman & Tversky) | On tient davantage à garder ce qu'on a qu'à gagner l'équivalent | Série de jours (🔥) visible dans l'en-tête et sur l'accueil ; rappel doux « Gardez votre série de N jours » |
| **Gel de série** (pardon de l'échec) | Une seule absence ne doit pas tout détruire, sinon le joueur abandonne après la première rupture | 1 gel 🧊 gagné tous les 7 jours d'affilée (2 max, 3 en Premium), appliqué automatiquement |
| **Effet de progression dotée et gradient d'objectif** (Nunes & Drèze ; Hull) | On accélère quand l'objectif est proche et qu'on a déjà avancé | Barre d'XP et niveaux nommés, badges avec jauge (« 4/7 »), anneau de progression des 5 jeux, logo qui se colore jeu après jeu |
| **Effet Zeigarnik** | Une tâche inachevée reste en tête | Pastille rouge sur « Today » tant qu'il reste des jeux ; « Encore 3 : vous êtes lancé » ; reprise exacte d'une partie interrompue |
| **Quasi-réussite** (*near miss*) | Frôler la cible motive à réessayer | « Just one swap away from perfect! », « Almost indistinguishable! » quand l'écart est faible |
| **Preuve sociale et comparaison** (Cialdini ; Festinger) | On se situe par rapport aux autres | Joueurs du jour en direct, percentile (« mieux que 72 % »), moyenne par jeu, classement amis, podium |
| **Règle pic-fin** (Kahneman) | On se souvient du sommet et de la fin d'une expérience | Écran de résultats soigné : compteur animé, tampon du titre, confettis, badges débloqués, carte de partage |
| **Rareté naturelle** | Une seule édition par jour : la rareté est réelle, pas fabriquée | Pas de « rejouer » sur l'édition du jour ; archives en entraînement seulement |
| **Partage et curiosité** | Le résultat se raconte | Grille d'emojis sans réponse, image Open Graph, page publique « À vous de jouer » |
| **Investissement personnel** (IKEA effect) | Ce qu'on a personnalisé a plus de valeur | Avatar, cadre, bannière, bio, vitrine de 3 badges, profil public |
| **Feedback sensoriel** | Le plaisir passe aussi par les sens | Sons synthétisés, vibrations, animations ; tout est désactivable dans Paramètres (et respecte « réduire les animations ») |

## 8.2 Ce que nous avons volontairement refusé

Certaines techniques « très addictives » relèvent des **dark patterns**. Elles sont interdites ou risquées en droit européen et français, et elles abîment la confiance (désinstallations, avis négatifs, risque de signalement) :

| Refusé | Pourquoi |
|---|---|
| Fausse rareté / faux compte à rebours sur l'offre (« plus que 2 h ! ») | Pratique commerciale trompeuse (directive 2005/29/CE, Code de droit économique belge, art. VI.93 et suivants) |
| Culpabilisation (*confirmshaming* : « Non merci, je préfère perdre ma série ») | Listé comme dark pattern par le Comité européen de la protection des données et la Commission européenne ; règlement DSA, art. 25 |
| Résiliation difficile | La loi française impose une résiliation en ligne « en trois clics » (depuis juin 2023). Chez nous : **un clic** depuis /premium |
| Avantage payant au classement (*pay-to-win*) | Les jeux bonus Premium ne comptent pas au classement principal |
| Défilement infini, jeu illimité | Le rituel se termine après 5 jeux : c'est ce qui le rend désirable demain |
| Notifications push insistantes | Non implémentées ; si elles le sont un jour : opt-in, une seule par jour au maximum, désactivable |
| Boîtes à butin et monnaie virtuelle | Aucune mécanique de hasard payant |

Ces choix sont aussi expliqués publiquement dans la page **À propos** (« Sain par conception »).

## 8.3 Modèle Free / Premium

| | **Free — 0 €** | **Premium — 2,99 € / mois** (optionnel) |
|---|---|---|
| Jeux quotidiens | Les 5 jeux du jour | + **3 jeux bonus** par jour (Boussole, Nuée, Prisme, contenus différents) |
| Résultats | Score, titre, verdicts, partage | idem |
| Classement | Général, par jeu, 7 j / 30 j / tout, séries, amis | idem |
| Statistiques | Série, records, moyennes par jeu, 14 derniers jours | + **détaillées** : tendances, distribution, jours/heures, carte d'activité 26 semaines |
| Historique | 5 dernières éditions | **complet** |
| Comparaison | — | **Statistiques comparatives** : vous vs communauté par jeu, percentile, moyennes des amis |
| Profil | 5 couleurs, 10 symboles, 2 cadres, 2 bannières | **Personnalisation complète** : 12 couleurs, 28 symboles, 6 cadres, 8 bannières, bio, badge ✦ |
| Publicité | Encarts discrets (accueil, résultats), **jamais pendant un jeu** | **Aucune publicité** |
| Gels de série | 2 max | 3 max |

Le contrôle Premium se fait **côté serveur** : jeux bonus (`402` sinon), options d'avatar et bio refusées par l'API, statistiques détaillées rendues uniquement pour les abonnés.

### Paiement (Stripe, sans SDK)
- `POST /api/billing/checkout` crée une session Stripe Checkout (abonnement). Un compte gratuit (e-mail + mot de passe) est exigé pour que l'abonnement suive le joueur sur tous ses appareils.
- `POST /api/billing/webhook` vérifie la signature (`Stripe-Signature`, HMAC-SHA256, tolérance de 5 min) et l'idempotence (table `billing_events`), puis met à jour `premium_until`. Événements traités : `checkout.session.completed` et `customer.subscription.*` (création, renouvellement, résiliation). Deux jours de marge sont ajoutés à la fin de période pour absorber les retards de paiement.
- `POST /api/billing/portal` ouvre le portail client Stripe (carte, factures, **résiliation**).
- **Mode démo** : sans `STRIPE_SECRET_KEY` en développement, ou avec `BILLING_DEMO=1`, « Essayer Premium » active 30 jours sans paiement et « Résilier » coupe immédiatement. Utile pour tester et faire des démonstrations. **À ne jamais activer en production réelle.**

Configuration : voir [06-deploiement.md](06-deploiement.md#paiement-stripe).

### Publicité
- `AdSlot` affiche un bloc Google AdSense si `NEXT_PUBLIC_ADSENSE_CLIENT` et l'identifiant d'emplacement sont définis ; sinon une « maison » qui présente Premium (aucun cookie tiers).
- Emplacements : accueil, résultats. Jamais dans l'écran de jeu. Masqué pour Premium.
- **Obligatoire avant d'activer AdSense dans l'UE** : une plateforme de consentement certifiée (CMP, TCF v2.2), par exemple celle de Google (« Messages de confidentialité »). Elle n'est pas fournie dans le code.

## 8.4 Indicateurs à suivre

| Indicateur | Cible indicative à 3 mois |
|---|---|
| Rétention J1 / J7 / J30 | 40 % / 25 % / 15 % |
| Joueurs ayant une série ≥ 7 jours | 20 % des actifs quotidiens |
| Taux de partage du résultat | 10 % des parties terminées |
| Conversion Premium | 1 à 3 % des actifs mensuels |
| Résiliation Premium mensuelle | < 8 % |
| Revenu publicitaire | ≈ 1 à 3 € RPM sur les pages accueil/résultats (très variable) |

Suivre aussi un indicateur **de santé** : la part de joueurs qui terminent en moins de 15 min. Si le temps passé explose, c'est un signal à surveiller, pas une victoire.

## Mise à jour v3

- **Bonus Premium** : 3 jeux **qui ne sont pas dans l'édition du jour** (et non plus des variantes des mêmes jeux). L'abonné joue donc 8 jeux différents par jour.
- **Profil** : personnage composable. Les options de base sont gratuites ; davantage de coiffures, couleurs, yeux, bouches et accessoires sont réservés à Premium.
- **Bannières** : 16 au total, dont 4 gratuites, 8 Premium et 4 à gagner avec un badge.
- **Nouveauté visible** : l'accueil annonce les 3 prochaines éditions, et une page `/nouveautes` liste les mises à jour.
- **Stratégie long terme** (pubs, calendrier des mises à jour, nouveaux jeux, exploitation) : voir [10](10-long-terme-pubs-maj.md).

## Mise à jour v3.1

- **Archives** : 7 jours gratuits, archive complète en Premium. C'est un levier de conversion naturel : on découvre le jeu, puis on a envie de rattraper les éditions manquées.
- **Paiement** : l'accord exprès aux CGV et à l'exécution immédiate est demandé avant le paiement, et horodaté dans les métadonnées Stripe.
- **Pas à pas Stripe, AdSense et mise en ligne** : voir [11](11-lancement-public-stripe-adsense.md).
