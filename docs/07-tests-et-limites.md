# 7. Tests réalisés et limites restantes

Dernière vérification complète : **version 3** (11 jeux en rotation, DA éditoriale, personnages, mot de passe oublié), le 12/12/2026.

## 7.0 Tests ajoutés en v3

| Domaine | Méthode | Résultat |
|---|---|---|
| Rotation | `tests/v3.test.ts` : 400 jours, avec un jeu par famille, aucun jeu deux jours de suite, des bonus distincts du jour et de familles différentes, chaque jeu présent ; la composition dépend du secret | ✅ |
| Anti-répétition multi-jeux | Simulation de 730 jours qui enchaîne les journées comme en production : 0 contenu répété dans la fenêtre, sauf pour Duel (< 5 %, banque d'unités plus petite) | ✅ |
| 6 nouveaux jeux | Validité de la génération, aucune réponse dans la version publique (fréquence, suite, cases, année, rapport), notation (bornes, cas exacts, cas faux) | ✅ |
| Droits d'avatar | Options et bannières Premium ou à badge refusées sans droit | ✅ |
| Contrôle HTTP | `integrity-check`, désormais indépendant de la composition du jour : jeu absent refusé (400) et son média renvoyant 404 ; `/api/health` ; export ; « mot de passe oublié » qui ne révèle pas si un compte existe ; jeton de réinitialisation invalide refusé (410) | ✅ tous les contrôles passent |
| Parcours Playwright | `scripts/e2e/play.js` sait jouer les 11 jeux. Les journées couvertes (en dev et sur le **build de production** `next start`) sont : édition du jour Globe, Diapason, Millésime/Frise, Échelle, Écho ; bonus Boussole, Prisme, Frise/Duel (`BONUS=1`) ; archive Boussole, Prisme, Millésime/Frise, Duel, Mosaïque (`ARCHIVE=2026-12-11`) | ✅ sans erreur console |
| Mot de passe oublié | Avec curl : la demande et le lien (affiché dans la console en dev) fonctionnent, la réutilisation du lien renvoie 410, et la connexion marche avec le nouveau mot de passe et échoue avec l'ancien | ✅ |
| Base v2 existante | Les journées déjà figées gardent leurs 5 jeux historiques ; les journées non figées passent à la rotation ; `/api/health` répond ok | ✅ |
| Build | `next build`, `tsc --noEmit`, `vitest` (30 tests) | ✅ |

**Non testé en v3** :
- l'envoi réel d'un e-mail via Resend (aucune clé n'était disponible) ;
- les jeux sonores (Diapason, Écho) vérifiés à l'oreille sur un vrai téléphone : seuls le code et l'absence d'erreur ont été vérifiés ;
- le glisser-déposer du globe sur un écran tactile physique (seule l'émulation mobile Chromium a été utilisée).

## Tests de la v2


## 7.1 Ce qui a été testé (et comment)

| Domaine | Méthode | Résultat |
|---|---|---|
| Génération déterministe | `tests/games.test.ts` : même date + même secret ⇒ même contenu, pour les 5 jeux | ✅ |
| 730 jours générés | validité de chaque jeu, aucune répétition dans la fenêtre anti-répétition | ✅ |
| Aucune fuite de réponse | charges publiques sans réponse, année, coordonnée, points ni couleur (`#hex`) | ✅ (tests + `integrity-check`) |
| Notation | cas limites de chaque jeu ; Échelle : stratégie « milieu du curseur » < 0,35 ; Prisme : couleur exacte = 100, couleur au hasard < 0,3 en moyenne | ✅ |
| Couleur (CIEDE2000) | identité, symétrie, noir/blanc, seuils de la courbe de score | ✅ |
| Traductions | les contenus (questions Échelle, villes, événements Frise) diffèrent bien entre `en` et `fr` | ✅ |
| Horloge / changement de jour | minuit Europe/Paris, heure d'été, fenêtre de grâce de 3 h | ✅ (tests unitaires) |
| Contrôles HTTP | `scripts/integrity-check.mjs`, **40 contrôles** : triche (ordre, double envoi, dates futures, images Nuée/Prisme sans démarrage ou 3e affichage), bonus refusés sans Premium (402), **aucun identifiant de joueur dans les classements**, comptes (mot de passe court, mauvais mot de passe, connexion sur un 2e appareil = même progression), amis, admin et cron protégés, pseudos uniques | ✅ 40/40 |
| Parcours mobile complet (anglais) | Playwright, iPhone 13 : 5 jeux dont Prisme, résultats, partage, classement, stats, archives, profil, paramètres, Premium, bonus verrouillé, page partagée | ✅ sans erreur console |
| Parcours bureau, thème sombre | `scripts/e2e/premium.js` : thème système sombre, bascule clair/sombre persistante, passage en français, Premium démo, 3 jeux bonus + manche jouée, profil Premium (couleur, bannière, bio) enregistré, stats détaillées déverrouillées, onglets 7 jours et séries, résiliation en un clic, retour en anglais | ✅ 14/14, sans erreur console |
| Mise à jour d'une base existante | serveur démarré sur une base de la version 1 : colonnes et tables ajoutées automatiquement, journées complétées (Prisme, bonus) sans modifier les jeux déjà figés | ✅ |
| Build | `next build`, `tsc --noEmit` | ✅ |

## 7.2 Ce qui n'a pas été testé

- **Paiement Stripe réel** : le code (Checkout, webhook signé, portail) suit l'API REST de Stripe, mais sans clé il n'a pu être exercé qu'en **mode démo**. À valider en mode test Stripe avant le lancement (voir 06).
- **AdSense réel** : seul l'encart « maison » a été vu ; la balise AdSense ne s'affiche qu'avec un compte validé.
- **Changement de jour en conditions réelles**, **charge** et Postgres hébergé : tests sur PGlite uniquement.
- **Audit d'accessibilité automatisé**, **Safari iOS et Firefox réels** : seuls des profils Chromium émulés ont été utilisés.
- **Partage natif** (`navigator.share` avec image) : seul le repli copier/télécharger a été vérifié.
- Les **sons et vibrations** ont été vérifiés dans le code et sans erreur console, pas à l'oreille ni sur un téléphone physique.

## 7.3 Limites connues

**Contenu (priorité n°1)**
- Banques intégrées courtes : environ 120 événements (partagés par Frise et Millésime), 57 questions pour Échelle, 76 villes (partagées par Boussole et Globe). Compléter via `/admin/banque` (avec le bloc `en`). Plus ces banques sont grandes, plus les fenêtres anti-répétition sont longues.
- **Traductions anglaises** des contenus rédigées sans relecture native : à faire relire.
- Faits à revérifier contre leurs sources avant publication.

**Comptes et Premium**
- Réinitialisation du mot de passe par e-mail : faite en v3, mais elle demande une clé Resend en production.
- Pas de vérification de l'adresse e-mail.
- La suppression de profil résilie d'abord l'abonnement Stripe (v3). Ce n'est vérifié qu'en mode démo.
- Les jeux bonus sont des jeux absents du jour (v3). Leurs contenus ne comptent pas dans la fenêtre anti-répétition des jours suivants : un abonné peut donc revoir en bonus un contenu qui reviendra plus tard dans une édition.
- Duel peut réutiliser occasionnellement une quantité (moins de 5 % des cas simulés).

**Publicité et RGPD**
- Avant d'activer AdSense dans l'UE : plateforme de consentement (CMP) obligatoire, non fournie.
- CGV et politique de confidentialité : modèles à faire valider (éditeur, médiateur de la consommation).

**Anti-triche**
- Analyse automatique d'images ou du son WAV (fréquence de Diapason), calcul de caps ou recherche de dates : impossible à empêcher totalement. Atténuations : vues limitées, masquage des scores parfaits trop rapides, outil admin.
- Identité liée à un cookie sans compte ; limitation de débit en mémoire par instance.

**Produit**
- Pas de notifications (choix assumé, voir 08), pas de mode hors ligne.
- Diapason et Écho demandent du son (inutilisables en silence ou pour une personne sourde) ; Nuée, Prisme et Mosaïque reposent sur la vue ; Prisme n'est pas adapté aux personnes daltoniennes sévères (le score mesure la perception des couleurs).
- L'interface d'administration reste en français.
