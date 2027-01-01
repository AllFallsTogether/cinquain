# 00 — Checklist finale : ce qu'il reste à faire, dans l'ordre

Le code est terminé et vérifié (état au 1er janvier 2027, voir « Vérifications » en bas).
Ce qui reste demande **ton identité, tes comptes ou ton argent** : personne d'autre ne peut le faire.
Coche au fur et à mesure. Chaque étape renvoie au document qui la détaille.

## A. Statut et informations légales en Belgique (avant toute ouverture publique)
- [ ] T'inscrire comme **indépendant** (à titre principal ou complémentaire) via un guichet d'entreprises :
      numéro d'entreprise **BCE**, identification **TVA** (régime de franchise si moins de 25 000 €/an),
      affiliation à une **caisse d'assurances sociales** — doc 11, étape 0.
- [ ] Faire valider la TVA par un comptable, surtout pour les ventes à des particuliers d'autres pays de l'UE (OSS).
- [ ] Renseigner sur Vercel : `NEXT_PUBLIC_PUBLISHER`, `NEXT_PUBLIC_PUBLISHER_STATUS`, `NEXT_PUBLIC_PUBLISHER_ADDRESS`
      (adresse géographique), `NEXT_PUBLIC_PUBLISHER_BCE`, et `NEXT_PUBLIC_PUBLISHER_VAT` seulement si tu factures la TVA — doc 12.
- [ ] Vérifier qu'aucune page n'affiche plus « [à compléter] » : mentions légales, CGV, confidentialité.
- [ ] Relire le registre RGPD (`docs/registre-rgpd.md`) et le compléter avec tes coordonnées.
- [ ] Médiation : rien à souscrire (Service de médiation pour le consommateur indiqué par défaut), mais depuis le
      1er janvier 2027 tu dois **coopérer** si un client le saisit : réponds vite aux réclamations.

## B. Mise en ligne du site — doc 06 puis doc 11, étape 3
- [ ] Base de données Neon (région UE) → `DATABASE_URL`.
- [ ] Secrets longs et aléatoires : `SEED_SECRET`, `ADMIN_PASSWORD`, `CRON_SECRET` (jamais partagés, jamais dans Git).
- [ ] Nom de domaine → `NEXT_PUBLIC_SITE_URL` (en `https://`), `NEXT_PUBLIC_CONTACT_EMAIL`.
- [ ] E-mails : compte Resend, domaine vérifié → `RESEND_API_KEY`, `MAIL_FROM`. **Indispensable avant de vendre Premium** :
      l'accusé de réception des rétractations est obligatoire (CDE art. VI.61/2).
- [ ] Après le déploiement : `https://ton-domaine/api/health` répond « ok », et l'édition du jour s'affiche.
- [ ] Faire un tour complet sur ton téléphone : jouer les 5 jeux, créer un compte, exporter ses données, supprimer le compte.

## C. Paiements Premium (Stripe) — doc 11, étape 1
- [ ] Compte Stripe activé (identité, IBAN pour les virements).
- [ ] Produit Premium 2,99 €/mois → `STRIPE_PRICE_ID` ; `STRIPE_SECRET_KEY` ; webhook → `STRIPE_WEBHOOK_SECRET`.
- [ ] Compte Stripe créé avec le pays **Belgique**.
- [ ] Un vrai achat test en mode test Stripe, puis une rétractation depuis `/retractation` (remboursement visible dans Stripe)
      et une résiliation, avant de passer en mode réel.

## D. Publicité (facultatif) — doc 11, étape 2
- [ ] Compte AdSense validé pour ton domaine, message de consentement (CMP) Google activé pour l'UE.
- [ ] `NEXT_PUBLIC_ADSENSE_CLIENT` et les deux emplacements `NEXT_PUBLIC_ADSENSE_SLOT_*`.
- [ ] Laisser `NEXT_PUBLIC_ADS_IN_APP` vide tant que la fiche Google Play dit « pas d'annonces ».

## E. Google Play — doc 16
- [ ] Compte développeur (frais uniques de 25 $) ; personnel ou organisation (D-U-N-S).
- [ ] Créer la clé de signature **sur ton ordinateur**, la sauvegarder à deux endroits, ne jamais la mettre dans Git.
- [ ] Construire l'AAB avec Android Studio : `.\gradlew bundleRelease` dans `android/`.
- [ ] `ANDROID_CERT_SHA256` sur Vercel (deux empreintes) → l'appli s'ouvre sans barre d'adresse.
- [ ] Fiche : textes `store/google-play/listing.md`, visuels `store/google-play/`.
- [ ] Questionnaires : sécurité des données, classification IARC, public cible (réponses prêtes dans la doc 16).
- [ ] Test interne → test fermé (12 testeurs, 14 jours, si compte personnel) → production.

## F. Lancement et croissance — docs 09 et 14
- [ ] Créer les comptes @cinquain (TikTok, Instagram, YouTube Shorts) — doc 13 pour l'identité.
- [ ] Publier les vidéos de `marketing/videos/` selon le calendrier de 8 semaines (doc 14).
- [ ] Envoyer le communiqué et le dossier (`docs/dossier/cinquain-dossier-officiel.pdf`) aux médias de la liste.
- [ ] Après le lancement : surveiller `/admin` (signalements, statistiques), répondre aux avis Google Play.

## G. Les mois suivants
- [ ] Ajouter des contenus depuis `/admin/banque` (événements, grandeurs, villes) : plus la banque est grande,
      plus les répétitions s'espacent. État actuel : 195 événements, 98 grandeurs, 133 villes (répétitions
      espacées d'environ 39, 52 et 70 jours).
- [ ] Faire relire les textes néerlandais par un néerlandophone (`lib/i18n/nl.ts`, `lib/content/*.nl.ts`,
      `lib/games/seo.nl.ts`) : ils sont complets et testés, mais n'ont pas encore été relus par un locuteur natif.
- [ ] Traduire les pages juridiques en néerlandais (prompt E0 bis, doc 15) : elles s'affichent pour l'instant
      en anglais, avec un avis en néerlandais et un lien vers la version française, qui fait foi.
- [ ] Choisir les prochaines mises à jour dans la banque de prompts (doc 15).
- [ ] Une fois par an : relever la version Android cible (doc 16, section 9).

---

## Vérifications faites sur la version finale

| Contrôle | Commande | Résultat |
|---|---|---|
| Types TypeScript | `npx tsc --noEmit` | aucune erreur |
| Tests unitaires (dont deux ans d'éditions simulées) | `npx vitest run` | 40 / 40 |
| Compilation de production | `npx next build` | réussie |
| Intégrité sur une vraie base Postgres | `node scripts/integrity-check.mjs <url>` | toutes les vérifications passent |
| Accessibilité (axe-core) et liens | `node scripts/e2e/audit.js` | 49 pages × 5 configurations (dont néerlandais à 320 px), 0 violation grave |
| Jeu au clavier seul | `npm run e2e:keyboard` | 11 jeux sur 11, focus toujours visible |
| Partie complète dans un vrai navigateur | `node scripts/e2e/play.js` (et `LANG_TEST=nl`) | aucune erreur, en anglais et en néerlandais (5 jeux + 3 bonus) |
| Mode application et PWA | `npm run e2e:app` | 24 vérifications, aucune erreur |
| Performance mobile (4G simulée, processeur ÷ 4) | `node scripts/e2e/perf.js` | LCP < 1,2 s, CLS < 0,03, JS ≈ 160 Ko |
| Paiement, webhooks et rétractation (faux Stripe + faux Resend) | `npm run stripe:sim` | 41 contrôles |
| Dépendances | `npm audit --omit=dev` | 0 vulnérabilité |
| Appli Android | `./gradlew lintRelease bundleRelease` + bundletool | 0 erreur de lint, AAB valide (API 36) |

**Non vérifiable ici, à faire par toi** : l'appli Android sur un vrai téléphone (doc 16, étape 5),
les vrais paiements Stripe en mode réel, l'approbation AdSense et l'examen Google Play.
