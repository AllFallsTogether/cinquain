# 13. Identité de marque — Cinquain

> Document de référence pour tout ce qui porte le nom Cinquain : site, vidéos, réseaux sociaux, presse, partenariats.
> Les fichiers graphiques sont dans `public/press/` (servis sur `/presse`) et se régénèrent avec `node scripts/brand/render.js`.

## 1. L'idée en une phrase

**Cinquain, c'est le rendez-vous quotidien de l'esprit curieux : cinq jeux courts et originaux, les mêmes pour le monde entier, chaque nuit à minuit chez vous.**

Un *cinquain* est un poème de cinq vers (2, 4, 6, 8 et 2 syllabes). Le jeu reprend cette forme : cinq défis, un par famille, qui forment ensemble « le poème du jour ». Le nom est court, prononçable en français comme en anglais (*sin-kin* / *saint-kain*), disponible comme marque de jeu et porteur d'une histoire qu'on raconte en dix secondes.

## 2. Plateforme de marque

| | |
|---|---|
| **Mission** | Offrir chaque jour dix minutes de jeu intelligent, partagées par tout le monde, partout. |
| **Vision** | Devenir le rituel matinal de millions de personnes : on se lève, on fait son Cinquain, on compare avec ses proches. |
| **Promesse** | Court · Varié · Équitable · Sain. |
| **Preuves** | 11 jeux originaux en 5 familles ; 10 minutes ; mêmes défis pour tous ; aucune réponse envoyée avant de répondre ; pas d'avantage payant ; pas de fil sans fin ; jouable au clavier. |
| **Ennemi** | Le défilement sans fin, les jeux « pay-to-win », les notifications culpabilisantes. |
| **Signature FR** | **Cinq jeux. Un jour. Les mêmes pour tous.** |
| **Signature EN** | **Five games. One day. Everyone plays the same.** |
| **Accroches secondaires** | « Dix minutes pour faire travailler toute sa tête. » · « Le poème du jour se joue. » · « Votre minuit, partout dans le monde. » · « Pas de pub pendant le jeu. Jamais. » |

### Positionnement

Les jeux de mots quotidiens sont nombreux ; les jeux qui font travailler **l'orientation, la perception, le temps, les ordres de grandeur et la mémoire** dans un même rendez-vous ne le sont pas. Cinquain se place entre le supplément jeux du week-end d'un grand quotidien (élégance, rituel) et l'instrument de mesure (précision, équité). On ne copie personne : aucune grille de lettres, aucune mécanique empruntée.

### Publics prioritaires

1. **Les ritualistes du matin** (25-45 ans) : jouent déjà à un jeu quotidien, partagent leur score dans un groupe familial ou de collègues.
2. **Les curieux de géographie et d'histoire** : regardent des vidéos de cartes, de « savais-tu que », de quiz.
3. **Les enseignants et parents** : cherchent un exercice court, gratuit, sans compte, sans publicité pendant le jeu.
4. **Les créateurs de contenu** : formats « je joue en direct », « mon père contre moi », « 500/500 ? ».

## 3. Personnalité et ton

| Nous sommes | Nous ne sommes pas |
|---|---|
| Curieux, précis, malicieux | Scolaires, pédants |
| Chaleureux, complices | Familiers à l'excès, sarcastiques |
| Élégants, sobres | Clinquants, criards |
| Justes (on montre la source) | Approximatifs |

**Règles d'écriture**
- Phrases courtes. Un chiffre vaut mieux qu'un adjectif (« 183 km d'écart » plutôt que « pas mal »).
- Sur le site : vouvoiement. Sur TikTok, Instagram et en vidéo : tutoiement autorisé, toujours bienveillant.
- On célèbre l'erreur intéressante (« la Terre est ronde, votre carte mentale non ») plus que le score parfait.
- Jamais de pression : pas de « dernière chance », pas de compte à rebours anxiogène, pas de culpabilisation de série perdue.
- Les titres de score font partie de la marque : Brouillon, Vers libre, Rime, Strophe, Ode, Sonnet, **Chef-d'œuvre**.

**Vocabulaire maison**
- *L'édition n° 42* (et non « le niveau » ou « la partie »).
- *Les cinq vers* : les cinq barres du logo, qui s'allument jeu après jeu.
- *Les familles* : Lieux, Perception, Temps, Grandeurs, Mémoire.
- *Le Cinquain du jour* : l'ensemble de l'édition ; hashtag **#CinquainDuJour**.

## 4. Logo

Cinq barres arrondies dont les longueurs suivent les vers d'un cinquain (2-4-6-8-2), une couleur par famille, dans un carré aux angles doux.
**Le logo est aussi l'indicateur de progression** : dans l'en-tête du site, chaque barre s'allume quand le jeu correspondant est terminé ; sur l'image de partage, la longueur des barres devient proportionnelle au score. Aucune autre marque de jeu ne fait de son logo un tableau de bord : c'est notre signe distinctif, à mettre en avant dans les vidéos.

| Fichier | Usage |
|---|---|
| `cinquain-mark.svg` / `.png` | Icône, favicon, avatar |
| `cinquain-mark-dark.png` / `.svg` | Fonds sombres |
| `cinquain-logo.png`, `-dark`, `-transparent` | Logo horizontal (icône + nom) |
| `social-avatar.png` | Photo de profil des réseaux (fond encre) |

**Zone de protection** : une hauteur de barre tout autour. **Taille minimale** : 16 px (icône), 90 px de large (logo horizontal).
**Interdits** : changer l'ordre ou les couleurs des barres, les aligner à droite, ajouter une ombre ou un dégradé, déformer, écrire « CinQuain » ou « Cinquain! ».

## 5. Couleurs

| Rôle | Clair | Sombre |
|---|---|---|
| Papier (fond) | `#F5F4F0` | `#111216` |
| Carte | `#FFFFFF` | `#1D1F25` |
| Encre (texte) | `#17181C` | `#EEEEF0` |
| **Lieux** (Boussole, Globe) | `#2B8361` | `#49B98B` |
| **Perception** (Nuée, Prisme, Diapason) | `#4B62D6` | `#7D90F0` |
| **Temps** (Frise, Millésime) | `#CF9616` | `#E5B23D` |
| **Grandeurs** (Échelle, Duel) | `#CC4624` | `#F0805F` |
| **Mémoire** (Mosaïque, Écho) | `#C2477F` | `#E0709F` |

Chaque jeu a en plus sa propre teinte dans sa famille (voir `app/globals.css`). Les couleurs sont vérifiées en contraste (4,5:1 minimum pour le texte) en clair et en sombre. **La couleur n'est jamais la seule information** : chaque score est aussi un nombre.

## 6. Typographie

| Rôle | Police | Réglages |
|---|---|---|
| Titres, chiffres, accroches | **Fraunces** (variable) | graisse 600, `SOFT 30`. Accent en *italique* `SOFT 100, WONK 1`, en couleur de famille. |
| Texte, interface, sous-titres vidéo | **Instrument Sans** (variable) | 400 à 700 |

Toutes deux sous licence SIL Open Font License : utilisables librement en vidéo, en impression et en ligne.

## 7. Mouvement et son

- **Mouvement** : ressorts courts (200-400 ms), barres qui se remplissent, aiguille qui se cale. Jamais de tremblement ni de clignotement rapide (épilepsie). Toujours désactivable.
- **Son** : carillons et marimba en gamme pentatonique (aucune combinaison ne sonne faux), musique d'ambiance générative facultative. En vidéo : la même palette sonore, jamais de son de casino.

## 8. Formats sociaux

| Réseau | Format | Fichier de départ |
|---|---|---|
| TikTok, Reels, Shorts | 1080 × 1920, 15-45 s, sous-titres incrustés | `marketing/videos/*.mp4` |
| Instagram (carré) | 1080 × 1080 | `announce-square-1080.png` |
| X / Twitter | bannière 1500 × 500 | `banner-x-1500x500.png` |
| YouTube | bannière 2560 × 1440 (zone sûre centrale 1546 × 423) | `banner-youtube-2560x1440.png` |
| LinkedIn | 1584 × 396 | `banner-linkedin-1584x396.png` |
| Affiche (écoles, cafés, médiathèques) | A4 | `poster-a4.png` |

**Handles à réserver dès aujourd'hui** (même si vous ne les utilisez pas tout de suite) : `@cinquain` ou `@cinquain.jeu` / `@playcinquain` sur TikTok, Instagram, YouTube, X, Threads, Bluesky, Reddit (r/cinquain), Discord.

## 9. Architecture de marque

- **Cinquain** : le produit et la marque grand public.
- **Cinquain Premium** : l'abonnement (jamais « Cinquain Pro » ni « Gold »).
- **L'éditeur** : votre structure juridique (nom libre, ex. « Atelier Cinq »), visible uniquement dans les mentions légales et les contrats. La marque ne met en avant ni un outil ni une technologie : on parle des jeux, de leurs joueurs et de la personne qui les crée.

## 10. Protection de la marque (à faire avant la promotion)

1. **Recherche d'antériorité** dans le registre Benelux ([boip.int](https://www.boip.int)) et sur [TMview](https://www.tmdn.org/tmview) pour « Cinquain » en classes 9 (logiciels, applications), 41 (divertissement, jeux en ligne) et 35 (publicité).
2. **Dépôt Benelux** en ligne auprès de l'OBPI (protège la Belgique, les Pays-Bas et le Luxembourg), ou directement une **marque de l'Union européenne** (EUIPO) pour couvrir la France et toute l'UE. Vérifiez les tarifs actuels sur chaque site avant de déposer.
3. **Noms de domaine** : la version principale (`.app`, `.be` ou `.com` selon la disponibilité, avec `.fr` en redirection) et les variantes courantes, redirigées vers le site.
4. **Logo** : déposé avec la marque (dépôt semi-figuratif) une fois la charte figée.
