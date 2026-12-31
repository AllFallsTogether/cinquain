# 9. Mise en ligne (interne puis publique) et plan de promotion TikTok

Ce guide se suit dans l'ordre. Comptez **1 soirée** pour la phase 1 (version interne), **2 à 3 semaines de bêta** et **1 journée** pour la phase 3 (ouverture publique).

Services utilisés (offres gratuites suffisantes au départ) : **GitHub** (code), **Vercel** (hébergement), **Neon** (base PostgreSQL), **Stripe** (paiement), un registrar pour le domaine (OVH, Gandi, Cloudflare… ≈ 10 €/an).

---

## Phase 0 — Préparer (une fois)

1. **Code sur GitHub** : dépôt `AllFallsTogether/cinquain` (branche `main`). Gardez-le **privé** : `SEED_SECRET` n'y est pas, mais il n'y a aucune raison de publier le code.
2. **Générer trois secrets**, chacun avec `openssl rand -base64 32` (ou un gestionnaire de mots de passe), et les noter dans votre gestionnaire de mots de passe :
   - `SEED_SECRET` : rend les défis futurs imprévisibles. **Ne jamais le changer après le lancement.**
   - `ADMIN_PASSWORD` : accès à `/admin`.
   - `CRON_SECRET` : protège la pré-génération automatique.
3. **Comptes** : créez-les sur vercel.com (connexion avec GitHub), neon.tech et stripe.com.

---

## Phase 1 — Version interne (staging), réservée à vous et aux testeurs

But : un site en ligne, sur une vraie base, **invisible du public**, avec un paiement en **mode test** (aucun argent réel).

### 1.1 Base de données
1. Neon → *New project* « cinquain », région **Frankfurt (eu-central-1)** (proche de la Belgique, RGPD).
2. Créez une **branche** `staging` (Neon → *Branches*) : elle aura sa propre URL. La branche `main` servira à la production.
3. Copiez l'URL de connexion **poolée** (*Pooled connection*) de la branche `staging`.

### 1.2 Projet Vercel
1. Vercel → *Add New → Project* → importer `AllFallsTogether/cinquain`. Framework détecté : Next.js. Ne rien changer au build.
2. *Settings → Environment Variables*, environnement **Preview** (= staging) :

| Variable | Valeur |
|---|---|
| `DATABASE_URL` | URL poolée de la branche Neon `staging` |
| `SEED_SECRET` | un secret **différent** de la production (sinon les testeurs verraient les vrais défis futurs) |
| `ADMIN_PASSWORD` | votre mot de passe admin |
| `CRON_SECRET` | secret |
| `NEXT_PUBLIC_SITE_URL` | l'URL de staging (voir 1.3) |
| `NEXT_PUBLIC_EPOCH` | la date du jour (édition #1 de la bêta) |
| `STRIPE_SECRET_KEY` | clé **test** `sk_test_…` (voir 1.4) |
| `STRIPE_PRICE_ID` | prix **test** `price_…` |
| `STRIPE_WEBHOOK_SECRET` | secret du webhook **test** |

3. Créez une branche Git `staging` (`git checkout -b staging && git push -u origin staging`). Chaque push sur `staging` produit un déploiement *Preview*.
4. *Settings → Domains* : ajoutez par exemple `staging.votre-domaine.fr` rattaché à la branche `staging` (ou gardez l'URL `…vercel.app`).

### 1.3 Rendre la version interne privée
- *Settings → Deployment Protection* → **Vercel Authentication** activé pour les *Preview Deployments* : seules les personnes invitées dans votre équipe Vercel y accèdent.
- Pour des bêta-testeurs sans compte Vercel : *Password Protection* (option payante de Vercel) **ou** *Shareable Links* sur un déploiement précis.
- Les déploiements de prévisualisation Vercel ne sont pas destinés à l'indexation ; la protection ci-dessus garantit en plus que personne d'extérieur ne les voit.

### 1.4 Stripe en mode test
1. Stripe → passez en **mode test** (interrupteur en haut).
2. *Catalogue de produits → Ajouter un produit* : « Cinquain Premium », prix **récurrent mensuel 2,99 € TTC**. Copiez l'ID `price_…`.
3. *Développeurs → Clés API* : copiez la clé secrète `sk_test_…`.
4. *Développeurs → Webhooks → Ajouter un endpoint* : `https://<url-staging>/api/billing/webhook`, événements `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`. Copiez le secret `whsec_…`.
   - Si la protection Vercel bloque Stripe : *Deployment Protection → Protection Bypass for Automation*, puis ajoutez le paramètre de contournement à l'URL du webhook comme indiqué par Vercel.
5. *Paramètres → Billing → Portail client* : activez-le, avec la résiliation autorisée.
6. Redéployez (*Deployments → … → Redeploy*) pour prendre en compte les variables.

### 1.5 Vérifier la version interne
1. Ouvrez `https://<staging>/admin`, connectez-vous, cliquez **Générer 14 jours**, relisez au moins 3 journées.
   - Le cron automatique (`vercel.json`) ne tourne qu'en production : en staging, générez depuis l'admin.
2. Lancez le contrôle d'intégrité depuis votre ordinateur. Si la protection Vercel est active, faites-le pendant une courte fenêtre sans protection, ou sur un déploiement accessible :
   ```bash
   node scripts/integrity-check.mjs https://<staging>
   ```
3. Jouez une partie complète sur téléphone **et** sur ordinateur, en anglais puis en français, en thème clair puis sombre.
4. Créez un compte, souscrivez Premium avec la carte test `4242 4242 4242 4242` (date future quelconque, CVC 123). Vérifiez que le badge Premium et les jeux bonus apparaissent, puis résiliez depuis `/premium`.
5. Vérifiez dans Stripe → Webhooks que les événements sont en **200**.

### 1.6 Bêta privée (2 à 3 semaines)
- **10 à 30 testeurs** (amis, famille, un Discord) : moitié mobile, moitié ordinateur, au moins 3 iPhone.
- Donnez-leur une consigne simple : « Jouez chaque jour pendant 2 semaines, notez ce qui bloque ou ennuie. » Ajoutez un formulaire (Google Forms ou Tally) avec 5 questions :
  1. Jeu préféré et jeu le moins aimé ?
  2. Une consigne pas claire ?
  3. Bug rencontré (capture) ?
  4. Avez-vous partagé un résultat ? Pourquoi (pas) ?
  5. Paieriez-vous 2,99 €/mois ? Pour quoi ?
- **À mesurer** dans l'admin et la base : combien reviennent à J+1, J+7 et J+14 ; part des parties terminées ; jeu le plus abandonné.
- **Pendant la bêta** :
  - corriger les bugs ;
  - enrichir les banques (objectif : 300 événements Frise et 150 questions Échelle, avec traduction `en`) ;
  - faire relire les traductions anglaises.
- **Critère de passage** : aucun bug bloquant depuis 5 jours, rétention J7 ≥ 25 %, au moins 21 jours d'éditions relues d'avance.

---

## Phase 2 — Préparer la production (la semaine avant)

| ☐ | Action |
|---|---|
| ☐ | **Domaine** acheté (vérifier la marque « Cinquain » dans les registres Benelux (boip.int) et européen (TMview, EUIPO) et la disponibilité des pseudos @cinquain sur TikTok, Instagram et X) |
| ☐ | **Statut** : indépendant (principal ou complémentaire) ou société, pour encaisser les abonnements (obligatoire pour Stripe en live) : numéro d'entreprise BCE, TVA, caisse d'assurances sociales (doc 11, étape 0) |
| ☐ | **Mentions légales** : `NEXT_PUBLIC_PUBLISHER`, `…_ADDRESS`, `…_BCE`, `NEXT_PUBLIC_HOST_INFO` (Vercel Inc., adresse à recopier depuis vercel.com/legal) |
| ☐ | **CGV** (`/cgv`) relues ; fonction « Se rétracter du contrat ici » testée (`/retractation`) ; e-mails Resend actifs (l'accusé de réception de rétractation est obligatoire) |
| ☐ | **Stripe live** : compte activé (identité, IBAN), produit et prix recréés en mode live, webhook live, portail client live |
| ☐ | **Publicité** : seulement si vous activez AdSense, avec une CMP certifiée. Sinon, laissez l'encart Premium « maison » (recommandé au lancement : un site sans pub tierce est plus agréable) |
| ☐ | **Adresse de contact** fonctionnelle (`NEXT_PUBLIC_CONTACT_EMAIL`) |
| ☐ | 21 jours d'éditions **générées et relues** sur la base de production |

---

## Phase 3 — Mise en ligne publique

### 3.1 Production
1. Neon : utilisez la branche `main`, copiez son URL poolée.
2. Vercel → *Environment Variables*, environnement **Production** :
   - `DATABASE_URL` (Neon `main`) ;
   - `SEED_SECRET` (le **définitif**), `ADMIN_PASSWORD`, `CRON_SECRET` ;
   - `NEXT_PUBLIC_SITE_URL=https://votre-domaine.fr` ;
   - `NEXT_PUBLIC_EPOCH` = date de l'édition #1 publique ;
   - `NEXT_PUBLIC_CONTACT_EMAIL` et les mentions légales ;
   - `STRIPE_SECRET_KEY` (`sk_live_…`), `STRIPE_PRICE_ID` (live), `STRIPE_WEBHOOK_SECRET` (live).
   - **Ne pas** définir `BILLING_DEMO`.
3. *Settings → Domains* : ajoutez `votre-domaine.fr` et `www.votre-domaine.fr` (redirection vers l'un des deux), puis suivez les instructions DNS de Vercel chez votre registrar. Le certificat HTTPS est automatique.
4. Fusionnez `staging` dans `main` et poussez : Vercel déploie en production.
5. Ouvrez `/admin`, générez 30 jours et **relisez-les**. Le cron de `vercel.json` complète ensuite chaque nuit.
6. Lancez `node scripts/integrity-check.mjs https://votre-domaine.fr`. Il crée quelques joueurs de test : masquez-les ensuite depuis l'admin, ou lancez-le avant l'annonce.
7. Faites un **vrai abonnement** avec votre propre carte, vérifiez Premium, résiliez, et remboursez-vous depuis Stripe.

### 3.2 Référencement et suivi
- **Google Search Console** : ajoutez le domaine, soumettez `https://votre-domaine.fr/sitemap.xml`.
- **Bing Webmaster Tools** : importez depuis Search Console.
- **Mesure d'audience** : Vercel Analytics (sans cookie) ou Plausible. Si vous ajoutez Google Analytics, il faut la CMP.
- **Sauvegardes** : Neon conserve un historique de restauration (*point-in-time restore*). Vérifiez la durée selon votre offre et faites aussi un export manuel (`pg_dump`) chaque semaine au début.
- **Alertes** : Vercel → *Observability* pour les erreurs 500 ; Stripe → e-mails sur les échecs de webhook.

### 3.3 Jour J
- Matin : vérifiez que l'édition du jour est relue, que `/premium` fonctionne et que le partage marche.
- Publiez la première vidéo TikTok (voir plus bas), un post LinkedIn ou X, et un message à la communauté de bêta (« c'est ouvert, partagez votre score »).
- Pendant 72 h : surveillez les erreurs et répondez à **tous** les commentaires.

### 3.4 Routine après le lancement
| Fréquence | Tâche |
|---|---|
| Chaque jour (5 min) | Ouvrir l'édition du jour, vérifier les erreurs, répondre aux messages |
| Chaque semaine (1 h) | Relire les 7 prochains jours ; ajouter 35 événements et 21 questions aux banques ; regarder la rétention |
| Chaque mois | Bilan : joueurs quotidiens, rétention J7/J30, conversion Premium, désabonnements ; mise à jour des dépendances (`npm outdated`) |

---

## Plan de promotion TikTok

### Le principe
TikTok récompense les vidéos qui retiennent l'attention **dans la première seconde** et qui **font participer** (commentaires, duos, reprises). Un jeu quotidien a un avantage énorme : **chaque vidéo est un défi que le spectateur peut tenter tout de suite**. On ne montre pas « notre site », on **défie** les gens.

Aucun plan ne garantit la viralité. Ce qui marche : la **régularité** (1 à 2 vidéos par jour pendant 60 jours), **tester beaucoup de formats** et **doubler ceux qui marchent**.

### Positionnement du compte
- **Nom** : @cinquain.game (ou @cinquain).
- **Bio** : « 5 mini-jeux par jour. Les mêmes pour tout le monde. Tu bats mon score ? 👇 », avec le lien du site.
- **Langue** :
  - démarrer en **français** (communauté de départ, plus facile à animer) ;
  - ouvrir un 2e compte **anglais** au mois 2 si les formats marchent : mêmes vidéos, sous-titres et voix refaits ;
  - le site est déjà en anglais par défaut.
- **Ton** : complice, joueur, un peu taquin. Jamais méprisant envers ceux qui se trompent : on rit **avec** eux.

### Les 8 formats récurrents

| # | Format | Accroche (1re seconde) | Déroulé (15–35 s) | Appel à l'action |
|---|---|---|---|---|
| 1 | **« Tu vois combien de points ? »** (Nuée) | Écran noir + « Tu as 2 secondes. » | L'image de points apparaît 2 s, compte à rebours, « Écris ton chiffre en commentaire », réponse révélée **à la fin de la vidéo suivante** ou en commentaire épinglé | « Commente AVANT de regarder la réponse » |
| 2 | **« Retiens cette couleur »** (Prisme) | Flash d'une couleur plein écran, 1,5 s | Trois nuances presque identiques : « C'était laquelle ? A, B ou C ? » | « Réponds A, B ou C » : déclenche énormément de commentaires |
| 3 | **« Dans quelle direction est… ? »** (Boussole) | « Depuis Paris, Tokyo c'est vers l'est, non ? » | Mauvaise intuition (est), puis la vraie route qui passe au-dessus de la Sibérie (nord-est), animée sur un globe | « Teste avec ta ville » |
| 4 | **« Remets dans l'ordre »** (Frise) | « 90 % des gens se trompent : lequel est le plus ancien ? » | 3 événements surprenants, pause, réponse : « Oxford est plus ancienne que les Aztèques » | « Ton score sur 3 en commentaire » |
| 5 | **« Devine l'ordre de grandeur »** (Échelle) | « Combien de litres de sang ton cœur pompe par jour ? » | 3 propositions très éloignées (70 / 7 000 / 700 000), suspense, réponse | « Tu étais loin ? » |
| 6 | **Réactions de joueurs** | Visage qui se décompose : « 486 la veille… 212 aujourd'hui » | Face caméra : ton score du jour, le jeu raté, un fou rire | « Fais mieux que moi : lien en bio » |
| 7 | **Duel / défi entre amis** | « J'ai défié ma mère sur le jeu du jour » | 2 personnes jouent en parallèle, écran partagé, révélation des scores | « Tag la personne que tu veux battre » |
| 8 | **Coulisses du créateur** | « J'ai créé un jeu en ligne seul. Jour 1 : 3 joueurs. » | Journal de bord : chiffres réels, bugs, retours, nouveautés | « Suis l'aventure » (très efficace sur TikTok FR) |

Règles de production :
- **Format vertical 9:16**, sous-titres incrustés **gros** (lus sans le son), durée 15–30 s.
- **Premier plan = la question**, pas le logo. Le logo et l'URL viennent à la fin, 1 s.
- Son tendance à faible volume derrière + voix ou texte. Les sons du site (ticks, carillon) se reconnaissent : utilisez-les comme **signature sonore**.
- Captures : enregistrement d'écran du téléphone (mode sombre, animations activées) ; Paramètres → thème selon l'ambiance.
- Toujours **épingler un commentaire** : « Le défi du jour est sur cinquain…, lien en bio. Score ? »
- Répondre aux commentaires **en vidéo** (fonction « Répondre avec une vidéo ») : TikTok le met en avant et cela fait une vidéo gratuite.

### Calendrier des 30 premiers jours

Rythme : **1 vidéo par jour** au minimum, à heure fixe. Testez 12 h 30 et 19 h, puis gardez la meilleure.

| Semaine | Objectif | Contenu |
|---|---|---|
| **S-1** (avant l'ouverture) | Créer le compte et le « stock » | Tournez 10 vidéos d'avance (formats 1 à 5). Publiez 3 vidéos teaser « Je lance un jeu quotidien dans 7 jours ». Interagissez 15 min/jour avec des comptes de quiz, culture G et énigmes (commentaires sincères) |
| **S1** | Lancement | J1 : format 8 « Aujourd'hui je lance mon site ». J2–J7 : un format différent chaque jour (1, 2, 3, 4, 5, 6) pour voir lequel accroche |
| **S2** | Doubler ce qui marche | Regardez la **rétention moyenne** et les **commentaires** par vidéo (TikTok Studio). Gardez les 2 meilleurs formats et faites-en 5 vidéos sur 7. 1 vidéo « coulisses » avec les vrais chiffres de la semaine 1 |
| **S3** | Faire jouer la communauté | Lancez « **Le défi du dimanche** » : la vidéo publie la question du jour, les meilleurs scores en commentaire sont cités dans la vidéo suivante. Premiers duos et collages invités |
| **S4** | Collaborations | Contactez 10 créateurs « quiz / culture G / énigmes » de 5 k à 100 k abonnés (voir plus bas). Bilan du mois en vidéo (« 30 jours, X joueurs, voici ce que j'ai appris ») |

### Collaborations avec des créateurs
- **Cible** : créateurs de quiz, de géographie, de « culture G », d'énigmes, de professeurs vulgarisateurs. Mieux vaut **5 à 50 k abonnés** très engagés que des gros comptes.
- **Proposition simple** : « Je vous offre Premium à vie et je vous crée une édition spéciale à votre nom ("Défi de @…"), que vous jouez en vidéo contre votre communauté. »
- Si contrepartie (cadeau, argent) : **mention obligatoire « collaboration commerciale »** (loi française sur les influenceurs de juin 2023, et fonction « Contenu de marque » de TikTok).
- Budget indicatif : 0 € (échange de visibilité) à 50–200 € par vidéo pour un micro-créateur.

### Publicité payante (facultatif, après 4 semaines)
- Ne payez **que pour pousser une vidéo qui marche déjà** (Spark Ads : promotion d'un post existant).
- Test : 5–10 €/jour pendant 7 jours sur la meilleure vidéo, ciblage Belgique et France 18–45 ans, centres d'intérêt jeux et quiz.
- Mesure : coût par visite et, surtout, **combien reviennent le lendemain**. Une visite sans retour ne vaut rien pour un jeu quotidien.

### Relais hors TikTok (même contenu, coût nul)
- **Instagram Reels** et **YouTube Shorts** : reposter les mêmes vidéos, sans filigrane TikTok (exportez l'original).
- **Reddit** : r/belgium et r/belgique, puis r/france (sobre, une fois chacun), puis r/WebGames et r/dailygames pour l'anglais. Présentez-vous en créateur, demandez des retours.
- **Le partage du site lui-même** : chaque résultat partagé (grille d'emojis + lien) est une publicité gratuite. Encouragez-le dans les vidéos (« partage ta grille »).

### Indicateurs à suivre chaque semaine
| Indicateur | Où | Signal |
|---|---|---|
| Taux de visionnage complet, rétention à 3 s | TikTok Studio | < 40 % à 3 s : l'accroche est à refaire |
| Commentaires / vues | TikTok Studio | > 1 % = format participatif qui marche |
| Clics sur le lien en bio | TikTok Studio (compte Business) | Intérêt réel pour le site |
| Nouveaux joueurs / jour | Admin, Analytics | Effet réel |
| Rétention J1 et J7 des nouveaux joueurs | Base de données | Qualité de l'audience |

### Ce qu'il ne faut pas faire
- Pas de faux concours, de faux témoignages, ni de faux « 1 million de joueurs ».
- Pas d'achat d'abonnés ou de vues : l'algorithme le détecte et coupe la portée.
- Pas de réutilisation de musiques non autorisées hors de la bibliothèque TikTok, surtout en compte Business.
- Ne pas montrer les réponses du **jour même** avant la fin de la journée : ça gâche le jeu des autres. Utilisez des éditions passées ou des questions dédiées aux vidéos.

## Mise à jour v3 : formats TikTok pour les nouveaux jeux

La rotation donne une **raison de publier chaque jour** : « Le jeu du jour est… ». Le soir, l'accueil annonce aussi les éditions des jours suivants.

| Format | Jeu | Accroche | Pourquoi ça marche |
|---|---|---|---|
| « Chante la note » | Diapason | Le son joue 2 s. Le créateur tente de le fredonner, puis l'accordeur montre l'écart en cents | Défi sonore ; les duos et les réactions fonctionnent très bien |
| « Pose l'épingle » | Globe | « Où est Ulan Bator ? » Le globe tourne, l'épingle tombe, et l'écran affiche « 412 km » | Ce format très visuel provoque des commentaires du type « j'aurais fait mieux » |
| « Tu retiens combien de notes ? » | Écho | Une suite de 8 notes. « Commente ton score » | Format de défi, facile à rejouer |
| « Quelle année ? » | Millésime | 3 événements, et un compte à rebours avant chaque réponse | Fonctionne en série (« partie 2 demain ») |
| « Lequel est le plus grand ? » | Duel | « Le poids de la tour Eiffel ou celui de toutes les fourmis de Paris ? » | Les comparaisons absurdes se partagent |
| « Nouveau jeu lundi » | — | Teasing d'un futur jeu, flouté | Crée un rendez-vous, voir [10](10-long-terme-pubs-maj.md#102-calendrier-de-mises-à-jour-conseillé) |
