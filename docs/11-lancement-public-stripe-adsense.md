# 11. Lancement public : Stripe, Google AdSense, mise en ligne

Ce guide se suit dans l'ordre. Il complète [06](06-deploiement.md) (technique) et [09](09-mise-en-ligne-et-promotion-tiktok.md) (calendrier et promotion).

> Ce document n'est pas un conseil juridique ou fiscal. Pour le statut, la TVA et les CGV, un expert-comptable ou la CCI de votre région peut valider vos choix en une séance.

---

## Étape 0 — Avant tout : le statut

Pour **encaisser de l'argent de manière régulière** (abonnements, publicité), il faut une activité déclarée. Le plus simple en France est la **micro-entreprise** : déclaration gratuite sur le guichet unique de l'INPI, avec un numéro **SIRET** en quelques jours.

- Stripe et AdSense demandent l'identité du titulaire et un compte bancaire **à son nom** (IBAN). Un compte dédié à l'activité est recommandé, et parfois obligatoire selon le chiffre d'affaires.
- TVA : en micro-entreprise, on est souvent en **franchise en base de TVA**. Les CGV doivent alors porter la mention « TVA non applicable, art. 293 B du CGI », et le prix de 2,99 € est le prix final. À faire confirmer.
- Compléter ensuite les **mentions légales** (`NEXT_PUBLIC_PUBLISHER`, `…_ADDRESS`, `…_DIRECTOR`, `NEXT_PUBLIC_HOST_INFO`) et relire `/cgv` et `/confidentialite`.

---

## Étape 1 — Stripe (paiements et virements vers votre banque)

Le code est **complet et testé** :
- création de l'abonnement ;
- accord exprès aux CGV avant paiement ;
- activation immédiate au retour du paiement ;
- webhook signé ;
- renouvellements, échecs de paiement, résiliation ;
- portail client ;
- résiliation automatique à la suppression du compte.

Ces 29 contrôles passent contre un faux serveur Stripe (`npm run stripe:sim`). **Il ne manque que vos clés.**

### 1.1 Créer et activer le compte
1. Créer un compte sur stripe.com, en choisissant le pays France.
2. Dans le tableau de bord, compléter **« Activer les paiements »** :
   - type d'entreprise (entreprise individuelle et SIRET pour une micro-entreprise) ;
   - identité ;
   - description de l'activité (« abonnement à un jeu en ligne ») et URL du site ;
   - **IBAN du compte qui recevra les virements**.
3. **Virements** : Stripe envoie automatiquement l'argent encaissé vers cet IBAN. Le rythme se règle dans les paramètres des virements (*Payouts*) : quotidien, hebdomadaire ou mensuel. Les frais Stripe sont déduits avant virement. Le premier virement arrive généralement après quelques jours.
4. **Informations publiques** (*Public details*) :
   - nom affiché sur les relevés bancaires (par ex. « CINQUAIN ») ;
   - e-mail de support ;
   - URL des CGV (`https://votre-domaine/cgv`) et de la politique de confidentialité.
5. **E-mails clients** : activer l'envoi des **reçus** pour les paiements réussis. La page Premium dit au joueur qu'il reçoit un reçu.

### 1.2 Créer le produit
*Catalogue de produits → Ajouter un produit* :
- Nom : « Cinquain Premium ».
- Prix **récurrent**, **2,99 EUR**, **mensuel**.
- Copier l'identifiant du prix (`price_…`) dans **`STRIPE_PRICE_ID`**.

### 1.3 Brancher le site (d'abord en **mode test**)
1. *Développeurs → Clés API* : copier la **clé secrète de test** (`sk_test_…`) dans **`STRIPE_SECRET_KEY`**.
2. *Développeurs → Webhooks → Ajouter un endpoint* :
   - URL : `https://votre-domaine/api/billing/webhook` ;
   - événements : `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed` ;
   - copier le **secret de signature** (`whsec_…`) dans **`STRIPE_WEBHOOK_SECRET`**.
3. *Paramètres → Portail client* : activer la mise à jour du moyen de paiement, l'historique des factures et la **résiliation à la fin de la période**. Le joueur garde alors Premium jusqu'au terme payé, comme l'annonce la FAQ.
4. **Retirer `BILLING_DEMO`** des variables, puis redéployer.

### 1.4 Tester pour de vrai (mode test)
1. Créer un compte joueur sur le site, puis ouvrir `/premium`.
2. Cocher la case CGV, cliquer sur « S'abonner » et payer avec la carte de test **4242 4242 4242 4242** (date future, n'importe quel code).
3. Vérifier :
   - au retour, « Premium est actif » s'affiche ;
   - dans Stripe, l'abonnement porte les métadonnées `player_id` et `terms_accepted_at` ;
   - le webhook répond 200.
4. « Gérer mon abonnement » ouvre le portail. Résilier, puis vérifier que Premium reste actif jusqu'à la fin de la période.
5. Tout fonctionne ? Remplacer les clés de test par les **clés live** (`sk_live_…`, nouveau webhook live, nouveau `price_…` live), puis faire un vrai paiement de 2,99 € et le rembourser depuis Stripe.

**TVA via Stripe (facultatif)** : si vous êtes assujetti à la TVA, activer Stripe Tax puis définir `STRIPE_AUTOMATIC_TAX=1`. Checkout demandera alors l'adresse de facturation et calculera la TVA.

---

## Étape 2 — Google AdSense (publicité)

> On dit « AdSense » pour **afficher** des pubs sur son site. « Google Ads » sert à **acheter** de la publicité pour faire connaître le site : c'est l'autre sens, utile plus tard pour la promotion.

Ce qui est **déjà dans le code** :
- **Balise de validation** `<meta name="google-adsense-account">` sur toutes les pages, dès que `NEXT_PUBLIC_ADSENSE_CLIENT` est défini.
- **`/ads.txt`** généré automatiquement (`google.com, pub-…, DIRECT, f08c47fec0942fa0`).
- Deux emplacements :
  - accueil ;
  - bas de la page de résultats.

  Il n'y en a **jamais** pendant un jeu, et **aucun** pour les abonnés Premium. Le script Google n'est même pas chargé pour eux.
- Lien **« Choix de confidentialité »** en pied de page : il rouvre le bandeau de consentement, car retirer son consentement doit être aussi simple que le donner.

Les tests vérifient la balise, `ads.txt`, la présence de l'emplacement sur l'accueil et son absence pendant les jeux.

**Pas encore vérifiés** : l'affichage de vraies annonces et le bandeau de consentement réel. Ils nécessitent un compte AdSense approuvé.

### 2.1 Quand postuler
Google valide les sites qui ont un **contenu original et utile**, des pages légales complètes et une navigation claire. Il n'y a pas de minimum officiel de trafic. Conseil : ouvrir au public, attendre deux à quatre semaines d'éditions et quelques visiteurs, puis postuler.

### 2.2 Étapes
1. Créer un compte AdSense avec un compte Google à votre nom. Il faut être majeur, et le compte de paiement doit être à votre nom.
2. *Sites → Ajouter un site* : votre domaine.
3. Copier votre identifiant éditeur (`pub-1234567890123456`) dans **`NEXT_PUBLIC_ADSENSE_CLIENT`**, puis redéployer.
4. Choisir la méthode de validation **« Balise meta »**, déjà en place, puis demander l'examen.
5. **Consentement (obligatoire en Europe, au Royaume-Uni et en Suisse)** : *Confidentialité et messages → Réglementations européennes* :
   - créer le message ;
   - choisir les langues (anglais et français) ;
   - le publier sur le site.

   C'est une **plateforme de consentement certifiée par Google**, gratuite. Sans elle, Google ne sert pas d'annonces personnalisées dans ces pays.
6. Une fois le site **approuvé** :
   - *Annonces → Par bloc d'annonces* ;
   - créer deux blocs **Display**, « Accueil » et « Résultats » ;
   - copier leurs identifiants dans **`NEXT_PUBLIC_ADSENSE_SLOT_HOME`** et **`NEXT_PUBLIC_ADSENSE_SLOT_RESULTS`**, puis redéployer.
7. **Laisser les « Annonces automatiques » désactivées** : elles placeraient des pubs au milieu des jeux.
8. Paiements AdSense :
   - renseigner l'adresse et l'IBAN ;
   - Google envoie un **code PIN par courrier** pour vérifier l'adresse ;
   - le premier paiement intervient au-delà d'un seuil de 70 € environ.
9. Vérifier `https://votre-domaine/ads.txt`. L'état « Autorisé » peut mettre quelques jours à apparaître dans AdSense.

**À ne jamais faire** : cliquer sur ses propres annonces, demander aux joueurs de cliquer, ou placer une annonce là où on clique sans le vouloir. Ces pratiques entraînent la fermeture du compte.

---

## Étape 3 — Mettre le site en ligne

Recommandé : **Vercel Pro + Neon**. L'offre gratuite de Vercel est interdite en usage commercial, voir 06.

1. **Domaine** : acheter `cinquain.fr` ou `.com` (environ 10 €/an, chez OVH, Gandi ou un autre registraire). Vérifier d'abord que le nom est libre sur le site de l'INPI.
2. **Base de données** : créer un projet sur neon.tech et copier l'URL de connexion **poolée**, qui donne `DATABASE_URL`. Le site a été testé sur un vrai PostgreSQL 16 : 54/54 contrôles passent.
3. **Vercel** :
   - *Add New → Project* ;
   - importer le dépôt GitHub `AllFallsTogether/cinquain` ;
   - renseigner les variables :

| Variable | Valeur |
|---|---|
| `SEED_SECRET` | `openssl rand -base64 32` (ou un long mot de passe aléatoire), **à ne jamais changer** |
| `ADMIN_PASSWORD` | mot de passe fort |
| `CRON_SECRET` | autre mot de passe aléatoire |
| `DATABASE_URL` | URL Neon |
| `NEXT_PUBLIC_SITE_URL` | `https://votre-domaine` |
| `NEXT_PUBLIC_EPOCH` | date de l'édition n°1, par exemple le jour de l'ouverture publique |
| `NEXT_PUBLIC_PUBLISHER`, `…_ADDRESS`, `…_DIRECTOR`, `NEXT_PUBLIC_HOST_INFO`, `NEXT_PUBLIC_CONTACT_EMAIL` | mentions légales |
| `RESEND_API_KEY`, `MAIL_FROM` | e-mails de mot de passe oublié (voir 06) |
| `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET` | étape 1 |
| `NEXT_PUBLIC_ADSENSE_*` | étape 2 (plus tard) |

4. **Déployer**, puis *Settings → Domains* pour ajouter votre domaine et suivre les instructions DNS. Le HTTPS est automatique.
5. **Contrôles** :
   - ouvrir `https://votre-domaine/api/health`, qui doit renvoyer `"ok": true` ;
   - puis, depuis votre PC, dans le dossier du projet :
   ```bash
   node scripts/integrity-check.mjs https://votre-domaine
   ```
6. **Admin** : ouvrir `/admin`, générer et relire les 21 premiers jours.
7. **Surveillance** : créer une alerte gratuite (UptimeRobot, Better Stack) sur `/api/health`.
8. **Référencement** : déclarer le site dans Google Search Console (méthode DNS), puis soumettre `https://votre-domaine/sitemap.xml`.

**Heure des éditions** : chaque joueur reçoit l'édition à **minuit chez lui**, quel que soit son pays. Les joueurs les plus à l'est (Asie, Océanie) la découvrent donc en premier. Rien à régler. La pré-génération planifiée couvre déjà les fuseaux de UTC−12 à UTC+14.

---

## Étape 4 — Checklist « ouverture au public »

- [ ] Micro-entreprise déclarée, mentions légales et CGV complétées (mention TVA)
- [ ] Domaine branché, HTTPS actif, `/api/health` au vert, surveillance en place
- [ ] Stripe en **live** : un vrai paiement fait puis remboursé, webhook à 200, `BILLING_DEMO` absent
- [ ] « Mot de passe oublié » testé avec une vraie adresse (Resend)
- [ ] 21 jours d'éditions relus dans `/admin`, traductions anglaises relues
- [ ] `integrity-check` au vert sur le domaine
- [ ] AdSense : demande envoyée après quelques semaines, message de consentement publié, annonces automatiques désactivées
- [ ] Search Console et sitemap
- [ ] Plan TikTok prêt (doc 09)
