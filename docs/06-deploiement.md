# 6. Installation et déploiement

## Développement local

```bash
npm install
cp .env.example .env.local   # renseigner au minimum SEED_SECRET et ADMIN_PASSWORD
npm run dev                  # http://localhost:3000 — base PGlite créée dans .data/pglite
```

Sans `DATABASE_URL`, la base est un Postgres embarqué (PGlite) stocké dans `.data/pglite` : rien à installer.

### Accès à l'administration
- Le mot de passe se met dans **`.env.local`** à la racine (`ADMIN_PASSWORD=monmotdepasse`, sans espace autour du `=`). Les guillemets et espaces parasites sont tolérés.
- Next.js ne relit ce fichier **qu'au démarrage** : relancer `npm run dev` (ou `npm start`) après modification.
- En développement, sans `ADMIN_PASSWORD`, le mot de passe est `cinquain-admin`. L'écran de connexion indique quelle source est utilisée.
- Correction apportée : les cookies (admin et joueur) n'étaient marqués `Secure` qu'en fonction du mode production ; en `npm start` sur `http://` (local ou réseau), Safari et Chrome les refusaient, d'où une connexion impossible et des statistiques vides. Ils sont désormais `Secure` uniquement si la requête arrive en HTTPS.

## Vérifications

```bash
npm test                     # tests unitaires (génération sur 2 ans, notation, horloge)
npm run typecheck
npm run build && npm start   # puis, dans un autre terminal :
node scripts/integrity-check.mjs http://localhost:3000   # 54 contrôles
node scripts/e2e/audit.js     # toutes les pages × 3 configurations (BASE=…, AXE=chemin/axe.min.js pour l'accessibilité)
node scripts/e2e/play.js     # partie complète dans Chromium (BASE=…, DESKTOP=1, DARK=1, OUT=dossier)
```

## Option A — Vercel Pro + Neon (recommandé, environ 20 $/mois)

> **Important** : l'offre gratuite *Hobby* de Vercel est réservée à un usage **personnel et non commercial** (conditions d'utilisation de Vercel, section 4). Un site avec publicités et abonnement payant est commercial : il faut l'offre **Pro** (environ 20 $ par mois et par membre). Pour démarrer à moindre coût, voir l'option B. Les tests internes, avant ouverture au public, peuvent se faire sur Hobby.
> La base Neon gratuite (1 Go, 100 heures de calcul par mois) suffit au lancement ; passer à l'offre payante si la base est suspendue faute de quota (le tableau de bord Neon l'indique).

1. Créer une base sur Neon (ou Supabase) et copier l'URL de connexion *poolée*.
2. Importer le dépôt dans Vercel. Variables d'environnement :
   - `DATABASE_URL` (URL Neon), `SEED_SECRET` (`openssl rand -base64 32`, **à ne jamais changer**), `ADMIN_PASSWORD`, `CRON_SECRET`, `NEXT_PUBLIC_SITE_URL=https://votre-domaine`, et les `NEXT_PUBLIC_PUBLISHER*` des mentions légales.
3. Déployer. Le schéma SQL est créé automatiquement au premier appel.
4. Le fichier `vercel.json` programme `GET /api/cron/pregenerate` chaque nuit (Vercel envoie automatiquement `Authorization: Bearer $CRON_SECRET`).
5. Ouvrir `/admin`, générer et relire les 14 à 30 premiers jours.
6. Brancher le domaine.

## Paiement Stripe

1. Dans Stripe : créer un **produit** « Cinquain Premium » avec un **prix récurrent** 2,99 € / mois (TTC) ; copier l'identifiant `price_…`.
2. Variables : `STRIPE_SECRET_KEY=sk_live_…` (ou `sk_test_…`), `STRIPE_PRICE_ID=price_…`.
3. Webhook : Stripe → Développeurs → Webhooks → endpoint `https://votre-domaine/api/billing/webhook`, événements `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`. Copier le secret de signature dans `STRIPE_WEBHOOK_SECRET=whsec_…`.
4. Activer le **portail client** (Paramètres → Billing → Customer portal) avec la résiliation autorisée.
5. Tester en mode test (`sk_test_…`, carte `4242 4242 4242 4242`), puis passer en clés live.
6. Ne pas définir `BILLING_DEMO` en production.

## Publicité (facultatif)

`NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-…`, `NEXT_PUBLIC_ADSENSE_SLOT_HOME`, `NEXT_PUBLIC_ADSENSE_SLOT_RESULTS`. Sans ces variables, les encarts présentent Premium. **Dans l'UE, activer d'abord une plateforme de consentement (CMP) certifiée** — par exemple les « Messages de confidentialité » de Google AdSense.

## Option B — Conteneur sur un VPS (~5 €/mois)

```bash
docker build -t cinquain .
docker run -d --name cinquain -p 3000:3000 -v cinquain-data:/data \
  -e SEED_SECRET=… -e ADMIN_PASSWORD=… -e CRON_SECRET=… \
  -e NEXT_PUBLIC_SITE_URL=https://votre-domaine cinquain
```

Mettre un proxy HTTPS devant (Caddy ou Traefik) ; il doit transmettre `X-Forwarded-For` (utilisé pour la limitation de débit et le filtrage du classement). Programmer la pré-génération :

```bash
17 3 * * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://votre-domaine/api/cron/pregenerate
```

Avec PGlite, une seule instance doit accéder au volume `/data` ; pour plusieurs instances, utiliser `DATABASE_URL`. Sauvegarde : copie du volume (PGlite) ou `pg_dump` (Postgres).

## E-mails, surveillance, publicité (v3)

- **E-mails** (mot de passe oublié) : créer un compte [Resend](https://resend.com) et vérifier le domaine (enregistrements DNS fournis par Resend). Renseigner ensuite `RESEND_API_KEY` et `MAIL_FROM`. Sans clé en production, aucun e-mail ne part et le lien n'est pas envoyé. En développement, le lien s'affiche dans la console du serveur.
- **Surveillance** : surveiller `https://votre-domaine/api/health`, qui renvoie 200 si tout va bien et 503 si la base est en panne. Le champ `daysAhead` indique combien de jours sont déjà générés.
- **Publicité** : `/ads.txt` est servi automatiquement dès que `NEXT_PUBLIC_ADSENSE_CLIENT` est défini. La CMP est obligatoire, voir [10](10-long-terme-pubs-maj.md#103-publicité).

## Checklist avant ouverture publique

- [ ] `SEED_SECRET`, `ADMIN_PASSWORD`, `CRON_SECRET` forts et confidentiels.
- [ ] `NEXT_PUBLIC_EPOCH` = date de la première édition publique (numérotation N°1).
- [ ] Informations légales complétées (éditeur, adresse, numéro d'entreprise BCE, TVA, hébergeur).
- [ ] 21 jours d'éditions générés **et relus** dans l'admin.
- [ ] Vérification du domaine et de la marque « Cinquain ».
- [ ] `node scripts/integrity-check.mjs https://votre-domaine` au vert.
- [ ] Stripe en clés live, webhook vérifié (un abonnement test puis résiliation), `BILLING_DEMO` absent.
- [ ] CGV (`/cgv`) relues et complétées ; CMP active si AdSense.
- [ ] Traductions anglaises des contenus relues par un anglophone.
- [ ] `RESEND_API_KEY` et `MAIL_FROM` renseignés ; tester « Mot de passe oublié » sur un vrai compte.
- [ ] `/api/health` surveillé (alerte si 503 ou si `daysAhead` < 3).
- [ ] Les 21 jours relus couvrent les nouveaux jeux (aperçus dans `/admin`).
