# 7. Tests réalisés et limites restantes

Dernière vérification complète : version 2 (anglais par défaut, Prisme, profils, Premium), le 12/12/2026.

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
- Banques intégrées courtes : Frise ≈ 117 événements, Échelle 57 questions, Boussole 76 villes. Compléter via `/admin/banque` (avec le bloc `en`).
- **Traductions anglaises** des contenus rédigées sans relecture native : à faire relire.
- Faits à revérifier contre leurs sources avant publication.

**Comptes et Premium**
- Pas de réinitialisation de mot de passe par e-mail (aucun envoi d'e-mail n'est branché) : un joueur qui oublie son mot de passe doit écrire au contact. Le code d'appareil reste disponible comme secours.
- Pas de vérification de l'adresse e-mail.
- La suppression de profil n'annule pas un abonnement Stripe actif (c'est indiqué à l'écran) ; il faut résilier d'abord.
- Les jeux bonus réutilisent 3 des 5 mécaniques avec d'autres contenus ; ils puisent dans les mêmes banques et accélèrent donc leur épuisement.

**Publicité et RGPD**
- Avant d'activer AdSense dans l'UE : plateforme de consentement (CMP) obligatoire, non fournie.
- CGV et politique de confidentialité : modèles à faire valider (éditeur, médiateur de la consommation).

**Anti-triche**
- Analyse automatique d'images, calcul de caps ou recherche de dates : impossible à empêcher totalement. Atténuations : vues limitées, masquage des scores parfaits trop rapides, outil admin.
- Identité liée à un cookie sans compte ; limitation de débit en mémoire par instance.

**Produit**
- Pas de notifications (choix assumé, voir 08), pas de mode hors ligne.
- Nuée et Prisme reposent sur la vue ; Prisme n'est pas adapté aux personnes daltoniennes sévères (le score mesure la perception des couleurs).
- L'interface d'administration reste en français.
