# 12. Juridique, sécurité, accessibilité : ce qui est fait, ce qu'il vous reste à faire

> Ce document ne remplace pas un avocat ou un comptable. Il liste les obligations connues pour un site
> de jeu gratuit avec publicité et abonnement, **édité depuis la Belgique** et ouvert au monde, et ce que le code
> fait déjà pour chacune. Une consultation d'une heure avec un avocat en droit du numérique avant le lancement
> public est un bon investissement.

## A. Ce qu'il vous reste à faire (dans l'ordre)

| # | Action | Où | Coût |
|---|---|---|---|
| 1 | Devenir **indépendant** (à titre principal ou complémentaire) : inscription à la **BCE** via un guichet d'entreprises agréé → numéro d'entreprise ; affiliation à une **caisse d'assurances sociales** (voir doc 11, étape 0) | Guichet d'entreprises (Partena, Xerius, Securex, UCM, Liantis…) | ≈ 110 € d'inscription, puis cotisations trimestrielles |
| 2 | **TVA** : s'identifier (déclaration de début d'activité, le guichet peut s'en charger) et choisir, si le chiffre d'affaires reste sous 25 000 €/an, le **régime de la franchise des petites entreprises** (listing clients annuel). Si les ventes à des particuliers d'autres pays de l'UE dépassent 10 000 €/an, la TVA du pays du client s'applique (guichet unique OSS) : activez alors Stripe Tax (`STRIPE_AUTOMATIC_TAX=1`). À valider avec un comptable | SPF Finances (MyMinfin) | — |
| 3 | Choisir une **adresse géographique** publique (siège ou domiciliation commerciale si vous ne voulez pas afficher votre domicile) | Centre d'affaires | 0 à 30 €/mois |
| 4 | Renseigner les variables légales dans l'hébergeur (liste ci-dessous) : les pages affichent « [à compléter] » en rouge tant qu'il en manque | Vercel → Settings → Environment Variables | — |
| 5 | Accepter les **contrats de sous-traitance (DPA)** des prestataires : Vercel, Neon, Stripe, Resend, Google AdSense (souvent acceptés automatiquement avec les conditions, vérifiez dans chaque tableau de bord) | Tableaux de bord | 0 € |
| 6 | Choisir la région **Europe (Francfort)** pour la base Neon | Neon → New project | 0 € |
| 7 | Tenir le **registre des traitements** (modèle prêt : `docs/registre-rgpd.md`) | Fichier | 0 € |
| 8 | **Déposer la marque** « Cinquain » au Benelux (OBPI, boip.int) ou dans toute l'UE (EUIPO) (voir doc 13 § 10) | boip.int / euipo.europa.eu | à partir d'environ 250 € (Benelux, 1 classe) ou 850 € (UE) : vérifiez les tarifs actuels |
| 9 | **Médiation** : rien à souscrire. Le Service de médiation pour le consommateur (guichet public belge) est indiqué par défaut. Depuis le 1er janvier 2027, il faut **coopérer** à une médiation demandée par un client, et une contribution est due par dossier recevable (250 € annoncés) : traitez les réclamations vite | mediationconsommateur.be | 0 € (sauf dossier) |
| 10 | (Recommandé) Assurance responsabilité civile professionnelle | Assureur | ≈ 100 à 300 €/an |

### Variables à renseigner

```
NEXT_PUBLIC_PUBLISHER=Prénom Nom (ou dénomination de la société)
NEXT_PUBLIC_PUBLISHER_STATUS=Indépendant (personne physique)
NEXT_PUBLIC_PUBLISHER_ADDRESS=adresse géographique complète, code postal, ville, Belgique
NEXT_PUBLIC_PUBLISHER_BCE=0123.456.789
NEXT_PUBLIC_CONTACT_EMAIL=bonjour@votredomaine
```
Facultatives : `NEXT_PUBLIC_PUBLISHER_VAT` (`BE0123456789`, seulement si vous facturez la TVA ; vide = mention de la franchise),
`NEXT_PUBLIC_PUBLISHER_RPM` (société : « RPM Liège, division Liège »), `NEXT_PUBLIC_PUBLISHER_PHONE`,
`NEXT_PUBLIC_HOST_INFO` (par défaut : Vercel Inc.), `NEXT_PUBLIC_MEDIATOR_NAME` et `…_URL` (par défaut : Service de médiation
pour le consommateur), `SECURITY_EMAIL`.
Après modification : redéployez (les variables `NEXT_PUBLIC_*` sont lues à la construction).

## B. Ce que le site fait déjà

### Mentions et contrats
| Obligation | Texte | Où dans le site |
|---|---|---|
| Informations sur l'entreprise : nom, adresse géographique, e-mail, numéro d'entreprise, TVA, hébergeur | Code de droit économique (CDE), art. III.17, VI.45 et XII.6 | `/mentions-legales` |
| Conditions d'utilisation : règles, modération, âge, propriété intellectuelle | Droit commun, DSA art. 14 | `/cgu` |
| CGV : prix TTC, durée, reconduction, résiliation, rétractation + **formulaire type**, garantie de conformité, médiation | CDE art. VI.45, VI.47, VI.53 ; Code civil art. 1701/1 et s. ; CDE livre XVI | `/cgv` |
| Accord exprès pour l'exécution immédiate, horodaté (la loi permettrait d'exclure la rétractation ; Cinquain rembourse quand même au prorata) | CDE art. VI.53, 13° | Case obligatoire avant paiement (enregistrée dans les métadonnées Stripe) |
| **Fonction de rétractation en ligne** « Se rétracter du contrat ici » → déclaration (nom, contrat, e-mail) → bouton « Confirmer la rétractation » → **accusé de réception** par e-mail avec contenu, date et heure ; résiliation et remboursement automatiques dans les 14 jours | CDE art. VI.61/2 (loi du 19 juillet 2026, directive (UE) 2023/2673) | `/retractation`, liens dans le pied de page, sur `/premium` et dans les CGV ; file `/admin/retractations` ; testé par `npm run stripe:sim` |
| **Résiliation** facile, sans frais, à tout moment | Engagement des CGV (art. 5) ; reconduction tacite encadrée par le CDE, art. VI.91 | « Résilier ou gérer mon abonnement » sur `/premium` (portail Stripe) |
| Rappel avant reconduction tacite | CDE art. VI.91, § 1/1 (à partir du 1er mai 2027) : contrats à durée déterminée **de plus d'un mois** | Non requis pour l'abonnement mensuel. **À ajouter si vous créez une formule annuelle** (prompt F1 de la doc 15) |
| Acceptation des CGU et âge minimum (13 ans, ou accord parental) à la création du compte, avec version et date enregistrées | RGPD art. 8, loi belge du 30 juillet 2018, art. 7 | Case obligatoire, colonnes `terms_version` et `terms_accepted_at` |
| Plus de lien vers la plateforme européenne RLL (fermée le 20 juillet 2025) | Règlement (UE) 2024/3228 | Aucun lien affiché |
| Droit applicable : droit belge, sans priver le consommateur des règles impératives de son pays | Règlement Rome I, art. 6 | `/cgv` art. 10, `/cgu` |

### Données personnelles (RGPD)
- Politique complète : responsable, finalités, **bases légales**, **durées**, destinataires, transferts hors UE, droits, mineurs, sécurité (`/confidentialite`).
- **Durées appliquées automatiquement** chaque nuit par la tâche planifiée (`lib/server/retention.ts`) : profil sans compte inactif 13 mois, compte inactif 3 ans, liens de réinitialisation, compteurs anti-abus 48 h, signalements traités 12 mois.
- Droit d'accès / portabilité : bouton « Télécharger mes données » (JSON). Droit à l'effacement : « Supprimer mon profil » efface **aussi les réponses de jeu** (corrigé : elles restaient en base) et résilie Premium.
- Aucune IP en clair : empreinte salée renouvelée chaque jour. Mots de passe : scrypt. Jetons : hachés.
- Cookies : uniquement techniques ou de préférence (exemptés de consentement) ; publicité Google seulement après consentement via la plateforme certifiée de Google (UE, Royaume-Uni, Suisse), lien « Choix de confidentialité » permanent.

### Règlement sur les services numériques (DSA)
Cinquain héberge un peu de contenu public (pseudo, bio). Obligations remplies pour une petite plateforme :
- point de contact unique (art. 11-12) : l'adresse de contact, indiquée dans les mentions légales ;
- règles de modération dans les CGU (art. 14) ;
- **mécanisme de signalement** (art. 16) : bouton « Signaler » sur chaque profil public, motifs, précisions, anti-doublon, limite de fréquence ;
- **file de modération** dans l'administration (`/admin/signalements`) : classer sans suite, réinitialiser le profil, suspendre (scores masqués des classements) ;
- exposé des motifs (art. 17) : prévenez la personne par e-mail après une décision (rappel affiché dans la file).

### Accessibilité
- Objectif WCAG 2.2 AA ; déclaration publiée (`/accessibilite`) avec état « partiellement conforme » et voie de recours (Unia, et l'organisme équivalent du pays de l'utilisateur).
- Les **11 jeux se jouent au clavier seul** : vérifié par `scripts/e2e/keyboard.js` (parties complètes sans souris, contrôle du focus visible).
- Réglages : taille du texte (100/112,5/125 %), lecture facilitée, contraste renforcé, animations, sons, vibrations.
- Audit axe-core automatique de toutes les pages en clair, sombre, mobile et à 320 px de large avec le plus grand texte (`npm run audit` avec `AXE=…`).
- Directive européenne sur l'accessibilité (EAA, en vigueur depuis le 28 juin 2025) : les **microentreprises qui fournissent des services** (moins de 10 personnes et moins de 2 M€ de chiffre d'affaires) en sont exemptées ; la déclaration et les efforts restent un atout (écoles, médiathèques, presse) et vous préparent à la croissance.

### Sécurité
| Mesure | Détail |
|---|---|
| HTTPS forcé | HSTS 2 ans + `upgrade-insecure-requests` quand le site est en HTTPS |
| Politique de sécurité du contenu (CSP) | tout vient du site ; avec AdSense, scripts et cadres Google en HTTPS uniquement ; `object-src 'none'`, `base-uri`, `form-action`, `frame-ancestors 'none'` |
| Anti-clickjacking | `X-Frame-Options: DENY` + `frame-ancestors 'none'` |
| Anti-CSRF | cookies SameSite=Lax + refus de toute écriture API venant d'un autre site (`proxy.ts`), sauf webhook Stripe et tâche planifiée (authentifiés autrement) |
| Force brute | limiteur **partagé en base** pour connexion, mot de passe oublié, restauration, administration, signalements (en plus du limiteur mémoire) |
| Comptes | un profil protégé par un compte ne peut plus être récupéré avec le seul code d'appareil |
| Paiement | webhook signé (HMAC, tolérance 5 min), idempotent, abonnement relu chez Stripe |
| Triche | aucune réponse envoyée avant de répondre, contrôle serveur de chaque réponse, résultats impossibles masqués |
| Signalement de failles | `/securite` et `/.well-known/security.txt` (RFC 9116) |
| Dépendances | `npm audit` : 0 vulnérabilité connue au 25 décembre 2026 |

**Limites connues, à garder en tête**
- Le CSP autorise les scripts en ligne (`'unsafe-inline'`) pour le script de thème et l'hydratation de Next.js. Passer à des *nonces* demanderait un rendu entièrement dynamique ; à envisager si le site devient une cible.
- Le code d'appareil (transfert sans compte) est un secret permanent : il est masqué par défaut et l'interface invite à ne jamais le partager. Créer un compte reste recommandé.
- Aucun test d'intrusion professionnel n'a été réalisé.
