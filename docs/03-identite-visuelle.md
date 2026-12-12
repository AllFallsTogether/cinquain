# 3. Identité visuelle

## Intention

Une **page de jeux imprimée** plutôt qu'une application : papier chaud, encre, typographie éditoriale, cinq couleurs franches mais sourdes. On veut l'élégance d'un supplément week-end de quotidien et la précision d'un instrument (cadran, balance, curseur). Aucun dégradé décoratif, aucun effet de verre, aucune ombre lourde : la hiérarchie vient de la typographie et de l'espace.

## Logo

Cinq barres horizontales dont les longueurs suivent les vers d'un cinquain (2, 4, 6, 8, 2 syllabes). Chaque barre porte la couleur d'un jeu. **Le logo est aussi l'indicateur de progression** : dans l'en-tête, une barre s'allume quand le jeu correspondant est terminé. Sur la page de résultat et l'image de partage, la longueur de chaque barre devient proportionnelle au score. Fichiers : `components/Mark.tsx`, `app/icon.svg`.

## Typographie

| Rôle | Police | Pourquoi |
|---|---|---|
| Titres, chiffres, scores | **Fraunces** (variable, axes `opsz`, `SOFT`, `WONK`) | Serif expressive à « encre molle » ; l'italique `WONK` sert les accents (« les mêmes pour tout le monde », les titres de score). Chiffres tabulaires pour les scores. |
| Interface et texte | **Instrument Sans** (variable) | Grotesque nette et légèrement condensée, plus de caractère que les polices d'interface habituelles, excellente lisibilité mobile. |

Polices auto-hébergées (paquets `@fontsource`), licence SIL OFL : pas d'appel à un service tiers, pas de flash de police.

## Palette

| Jeton | Clair | Sombre | Usage |
|---|---|---|---|
| `--paper` | `#F5F1E8` | `#131210` | Fond |
| `--surface` | `#FFFDF8` | `#1C1B18` | Cartes |
| `--ink` | `#1A1916` | `#F1ECE2` | Texte, boutons principaux |
| `--muted` | `#77726A` | `#9A9387` | Texte secondaire |
| `--line` | `#E3DCCD` | `#2F2C26` | Filets |
| Boussole | `#1D6B66` sarcelle | `#5FB8AE` | |
| Nuée | `#3346A6` indigo | `#8F9CF0` | |
| Frise | `#B4761A` ocre | `#E0A74A` | |
| Échelle | `#C64A2B` vermillon | `#F07F5E` | |
| Balance | `#6B4C9A` violet | `#B597E0` | |

Chaque jeu dispose aussi d'une teinte très claire (`--tint-*`) pour les fonds de verdict et d'icône. Le thème sombre suit automatiquement le réglage du système. Les formes de Balance réutilisent les couleurs des autres jeux : la palette reste fermée.

## Composants

Boutons « pilule » de 48 px de haut (cible tactile confortable), un seul bouton plein par écran ; cartes à rayon 22 px et filet fin ; puces ; verdict de manche teinté de la couleur du jeu, barre de précision animée ; tableaux sobres. Toutes les icônes sont dessinées sur une grille de 24 px, trait 1,75 px (`components/Icons.tsx`).

## Mouvement

Trois animations seulement, courtes (≤ 0,9 s) et utiles : apparition du verdict (`rise`), remplissage de la barre de précision (`grow`), apparition du score final (`pop`). La carte de Boussole apparaît en fondu à l'intérieur du cadran. `prefers-reduced-motion` est respecté.

## Personnalité par jeu

Chaque jeu possède sa couleur, son icône et un objet central dessiné sur mesure : le **cadran** (Boussole), le **cadre photographique** (Nuée), la **ligne de temps** verticale (Frise), la **règle logarithmique** (Échelle), les **balances** (Balance). Le gabarit commun (titre, compétence, manches, verdict) garantit la cohérence.

## Ton éditorial

Cultivé, précis, un brin malicieux, jamais condescendant. Vouvoiement. On célèbre l'erreur intéressante (« Pas loin », « À côté ») et on explique toujours.

## Mise à jour v2 : direction artistique « Atelier »

Retour utilisateur : le site manquait de vie. La DA évolue vers un **atelier de jeux imprimés, ludique et tactile** :

- **Matière** : papier chaud avec trame de points, encre noire en traits de 2 px, **ombres portées franches** décalées (effet sticker/sérigraphie) au lieu d'ombres floues.
- **Couleurs des jeux**, plus saturées : Boussole `#1F9D6B` (vert), Nuée `#4461F2` (bleu), Frise `#F4B316` (jaune), Échelle `#EE5A3C` (corail), Prisme `#B04FD8` (violet). Or `#F4B316` pour Premium et les récompenses.
- **Typographie** : Fraunces variable avec les axes SOFT et WONK pour des titres expressifs ; Instrument Sans pour le texte.
- **Tuiles de jeu** colorées avec une illustration animée propre à chaque jeu (aiguille qui oscille, points qui scintillent, cartes qui glissent, curseur qui glisse, prisme qui change de teinte).
- **Consignes visuelles** : chaque jeu s'ouvre sur une démonstration animée en 3 étapes (au lieu d'un paragraphe), puis des règles courtes.
- **Mouvement** : entrées en cascade, compteurs qui défilent, tampon du titre, confettis, anneau de progression, pastilles qui pulsent ; sons synthétisés et vibrations. Tout respecte `prefers-reduced-motion` et l'interrupteur « Animations » des Paramètres.
- **Thèmes** clair, sombre et auto (choix dans Paramètres, mémorisé dans un cookie, sans flash au chargement), plus un mode contraste renforcé.
- **Mobile** : barre de navigation en bas (masquée pendant les jeux pour ne pas gêner les commandes).

## Mise à jour v3 : direction « éditoriale », plus sobre

Retour utilisateur : le style « atelier » faisait trop éducatif, trop « enfant ». La v3 garde la structure, mais adopte un ton de **magazine / journal du matin**, pour tous les âges :

- **Traits** : 1 px dans une teinte d'encre adoucie (`--edge`) au lieu de 2 px noirs. Les ombres sont douces et diffuses (`--pop`) au lieu d'être décalées.
- **Couleurs des familles désaturées**, en clair comme en sombre. Chaque jeu hérite de la couleur de sa famille, avec ses propres nuances.
- **Typographie** : Fraunces sans l'axe WONK, avec des graisses plus légères. Instrument Sans est inchangé.
- **Retraits** : la trame de points, les tampons tournés, l'icône 💡, les animations « wobble » et les rotations du verdict. Les illustrations de tuiles sont plus petites, faites de traits fins, à 45 % d'opacité.
- **Tuiles** : fond de carte en dégradé léger, avec un filet coloré en haut.
- **Avatars** : petits personnages au trait simple, cohérents avec le reste.
- Les confettis et les sons restent, mais sont plus discrets. Ils respectent toujours `prefers-reduced-motion` et les réglages.
