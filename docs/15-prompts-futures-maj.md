# 15 — Banque de prompts pour les futures mises à jour

Chaque prompt ci-dessous est **prêt à coller** dans un assistant de développement ouvert sur ce dépôt. Ils sont rangés par thème.

**Comment s'en servir**
1. Choisir **un seul** prompt à la fois.
2. Le coller tel quel, en remplaçant ce qui est entre `[crochets]`.
3. Relire le résumé de l'assistant, puis tester soi-même sur `npm run dev` avant de publier.

**Le bloc commun.** Tous les prompts se terminent par ce bloc. Il est rappelé ici pour ne pas le répéter ; ajoutez-le à la fin de chaque prompt :

> **Contraintes communes.**
> - Ne prétends jamais qu'une fonctionnalité fonctionne si elle n'a pas été implémentée et testée.
> - Respecte l'architecture existante (`lib/games`, `components/games`, i18n `t(en, fr)`, anglais par défaut).
> - Respecte l'identité visuelle (docs/13) et l'accessibilité : clavier, focus visible, contrastes AA, `prefers-reduced-motion`.
> - Aucune donnée personnelle de plus que nécessaire ; mets à jour la politique de confidentialité et le registre RGPD si la collecte change.
> - Avant de conclure, lance `npx tsc --noEmit`, `npx vitest run`, `npx next build`, `node scripts/e2e/play.js`, `node scripts/e2e/keyboard.js` et `node scripts/e2e/audit.js` (axe) sur un serveur local. Corrige tout ce qui échoue, puis ajoute une entrée dans `lib/changelog.ts`.
> - Termine par la liste de ce qui est testé, et de ce qui ne l'est pas.

---

## A. Nouveaux jeux (une famille garde 2 à 4 jeux)

**A1 — Fuseau (Lieux).**
« Ajoute un jeu "Fuseau" dans la famille Lieux. Une ville et une heure à Paris sont données, et le joueur règle l'heure locale de la ville sur une horloge ronde, au quart d'heure près. Le score est de 100 à 0 selon l'écart en minutes, avec une courbe linéaire jusqu'à 3 h. Prends en compte l'heure d'été réelle à la date de l'édition (utilise `Intl.DateTimeFormat` côté serveur, jamais côté client pour la réponse). Après chaque manche, explique l'écart : fuseau, heure d'été, demi-fuseaux. Commence par 40 villes, puis ajoute la page `/jeux/fuseau`. »

**A2 — Altitude (Lieux).**
« Ajoute un jeu "Relief" : une montagne, un lac ou une ville, et le joueur estime l'altitude sur une échelle verticale. Vise 60 entrées sourcées (nom, altitude, source) dans `lib/content/relief.ts`. Le score est fondé sur l'écart relatif. L'explication donne une comparaison (par exemple : "plus haut que 3 tours Eiffel"). »

**A3 — Silhouette (Lieux).**
« Ajoute un jeu "Silhouette" : la forme d'un pays apparaît (tirée de world-atlas 50m, sans nom, à l'échelle et sans rotation), et le joueur choisit parmi 4 propositions de la même région. Les distracteurs doivent avoir une forme ou une taille proche, et le score dépend du temps de réponse (sans minuterie stressante, plafonné à 20 s). Prévois une alternative textuelle pour les lecteurs d'écran, sinon déclare l'exemption dans /accessibilite. »

**A4 — Rythme (Perception).**
« Ajoute un jeu "Tempo" : on entend un métronome pendant 4 temps, puis le joueur tape le tempo (touche Espace ou bouton) pendant 8 temps. Le score dépend de l'écart moyen en BPM et de la régularité. L'audio passe par Web Audio sans fichier externe. Le jeu est jouable au clavier, avec un indicateur visuel pour les personnes sourdes (déclare l'adaptation). »

**A5 — Angles (Perception).**
« Ajoute un jeu "Équerre" : deux segments forment un angle affiché 2 secondes, et le joueur le reproduit en faisant tourner un segment. Le score est calculé sur l'écart en degrés, et l'explication évoque la tendance à arrondir à 90°. »

**A6 — Ère (Temps).**
« Ajoute un jeu "Contemporains" : deux personnages historiques sont proposés, et le joueur dit s'ils ont pu se croiser, puis de combien d'années ils se recoupent. Vise 80 personnages sourcés, avec leurs dates de naissance et de mort, sans personnes vivantes. L'explication présente une mini-frise des deux vies. »

**A7 — Prix (Grandeurs).**
« Ajoute un jeu "Panier" : le prix moyen d'un produit courant en France pour une année donnée (source INSEE) ; le joueur estime le prix. Le score est calculé sur l'écart relatif, et l'explication rapporte le prix à l'inflation. Cite les sources dans `lib/content/prix.ts`. »

**A8 — Population (Grandeurs).**
« Ajoute un jeu "Foule" : deux villes, et le joueur estime le rapport de population sur une échelle logarithmique. Utilise les données ONU ou INSEE avec l'année de référence affichée. »

**A9 — Suite de mots (Mémoire).**
« Ajoute un jeu "Liste" : 7 mots s'affichent un par un, et le joueur doit les retrouver dans une grille de 16. Les mots sont fournis en FR et en EN, et les distracteurs sont sémantiquement proches. Le score se calcule en bons moins faux. L'explication évoque l'effet de primauté et de récence. »

**A10 — Visages de lieux (Mémoire).**
« Ajoute un jeu "Itinéraire" : un trajet sur une grille s'anime 3 secondes, et le joueur le redessine. Il doit être jouable au clavier avec les flèches. »

---

## B. Améliorations des jeux existants

**B1.** « Boussole : ajoute après la manche une mini-animation qui compare la ligne droite sur une carte de Mercator et l'orthodromie, la même que celle de la vidéo `fr-01` (voir `scripts/marketing/compose.js`, fonction `map`), en SVG accessible avec un `<title>`. »

**B2.** « Globe : ajoute un niveau de zoom par défaut adapté à la difficulté (capitales connues : zoom 1 ; petites villes : zoom 1,5) et un bouton "recentrer". Vérifie que les épingles restent exactes à tous les zooms grâce à un test unitaire de projection. »

**B3.** « Nuée : ajoute une variante "deux couleurs, laquelle domine ?" dans la rotation des manches, sans changer le score maximum. »

**B4.** « Échelle : affiche après la réponse une graduation qui situe la vraie valeur et celle du joueur, avec une phrase "vous étiez à ×3 de la réponse". »

**B5.** « Frise : permets le glisser-déposer tactile en plus des flèches, avec les annonces ARIA "élément déplacé en position 3 sur 5". »

**B6.** « Diapason : ajoute une option "notes de musique" qui affiche la note la plus proche (La 440, etc.) pour les musiciens, désactivée par défaut. »

**B7.** « Prisme : ajoute un mode "daltonisme" qui ajuste la notation pour les protanopes et deutéranopes en utilisant l'écart dans l'espace OKLab, et documente la méthode dans /accessibilite. »

**B8.** « Écho : rends la suite plus longue d'un élément chaque manche, avec un plafond, et ajoute un retour haptique sur mobile (`navigator.vibrate`, si disponible et autorisé). »

**B9.** « Duel : ajoute un "pourquoi" après chaque question, en 1 phrase sourcée, en auditant les 100 premières questions de `lib/content` pour retirer les données obsolètes. »

**B10.** « Mosaïque : ajoute des formes non carrées (hexagones), avec la même logique de score et la navigation clavier en 6 directions. »

---

## C. Engagement et social

**C1 — Ligues hebdomadaires.** « Crée des ligues de 30 joueurs regroupés par niveau, remises à zéro chaque lundi à minuit (heure locale de chaque joueur, en utilisant la date d'édition). Les 5 premiers montent, les 5 derniers descendent. Prévois une table `leagues`, un calcul fait par le cron et une page `/ligue`. Aucun nom réel : uniquement les pseudos. »

**C2 — Défi entre amis.** « Ajoute "Défier un ami" en fin d'édition : un lien qui ouvre la même édition et affiche les deux scores à la fin. Le lien ne contient aucune donnée personnelle, seulement un identifiant de défi aléatoire. »

**C3 — Carte de score animée.** « Génère une image de partage animée (APNG ou WebP animé, moins de 1 Mo) du résultat du jour, en reprenant la grille d'emoji du partage texte actuel. »

**C4 — Statistiques "vous contre le monde".** « Après chaque jeu, affiche le centile du joueur parmi tous les joueurs du jour, calculé côté serveur et mis en cache 5 minutes. »

**C5 — Rappels.** « Ajoute des notifications web push facultatives ("Votre édition est prête"), avec un opt-in explicite. L'heure est choisie par le joueur, et le désabonnement se fait en un clic. Mets à jour la politique de confidentialité, la liste des cookies et le registre. Teste avec un faux service push en local. »

**C6 — Clubs.** « Permets de créer un club (classe, entreprise, famille) avec un code d'invitation et un classement privé. La modération passe par l'outil de signalement existant. »

**C7 — Badges saisonniers.** « Ajoute 12 badges mensuels (un par mois) liés à une famille de jeux, sans mécanique de pression : jamais de perte de progression. »

**C8 — Mode "révision".** « Après l'édition, propose de revoir les 3 réponses les plus ratées de la semaine, avec leurs explications. »

---

## D. Accessibilité (aller au-delà de "partiellement conforme")

**D1.** « Fais un audit RGAA 4.1 complet, critère par critère, sur les pages d'accueil, de jeu, de profil et Premium. Produis la grille dans `docs/rgaa-grille.md`, corrige les non-conformités, et mets à jour le taux et la date dans /accessibilite. »

**D2.** « Teste chaque jeu avec NVDA (Windows) et VoiceOver (macOS ou iOS) : décris les annonces attendues, corrige les régions `aria-live` trop bavardes, et documente ce qui a été testé, avec quelle version, et ce qui ne l'a pas été. »

**D3.** « Ajoute un mode "sans limite de temps d'affichage" pour Nuée, Prisme, Mosaïque et Écho : l'image reste visible tant qu'on appuie. Ce mode est classé hors classement, et signalé dans les scores. »

**D4.** « Ajoute un thème "contraste élevé" (AAA) avec des bordures épaisses et des couleurs de famille assombries, vérifié avec axe et une mesure des ratios. »

**D5.** « Ajoute une police "lecture facilitée" (par exemple Atkinson Hyperlegible, sous licence OFL, auto-hébergée) dans les réglages. »

**D6.** « Traduis l'interface en langage clair (FALC) pour les consignes des jeux, en option, et valide la rédaction avec les règles européennes du FALC. »

---

## E. Langues et international

**E0 — néerlandais : ✅ fait (version du 1er janvier 2027).** Interface, 11 jeux, 195 événements, 98 grandeurs, 133 villes, journal des nouveautés, page et e-mail de rétractation sont en néerlandais (`lib/i18n/nl.ts`, `lib/content/*.nl.ts`, `lib/games/seo.nl.ts`) ; `?lang=nl`, hreflang, sitemap, détection `nl-BE`. Restent en FR/EN avec un avis en néerlandais : CGU, CGV, confidentialité, mentions légales, accessibilité, sécurité.
**E0 bis — juridique en néerlandais.** « Traduis en néerlandais les pages CGU, CGV, confidentialité, mentions légales, accessibilité, sécurité et suppression de compte (branche `nl` à côté de `fr`), garde la mention « bij verschillen geldt de Franse versie », fais relire par un juriste néerlandophone, puis passe `translated` à `LegalPage`. »
**E0 ter — fiche Google Play en néerlandais : ✅ texte prêt** (`store/google-play/listing.md`, section Nederlands). Restent les captures d'écran en `?lang=nl`.

**E1.** « Ajoute l'espagnol (`es`) : sélecteur de langue, `?lang=es`, hreflang, sitemap, traductions des 11 jeux et des pages légales (avec la mention "seule la version française fait foi"). Génère les noms de villes en espagnol. »

**E2.** « Ajoute l'allemand (`de`) sur le même modèle, puis vérifie les débordements de texte à 320 px (les mots allemands sont longs). »

**E3.** « Rends les questions de culture adaptées au pays du joueur (déduit de la langue, jamais de l'IP précise) : 30 % de questions locales. Documente le choix dans la politique de confidentialité si de nouvelles données sont utilisées. »

**E4.** « Ajoute les unités impériales (miles, pieds) en option dans les réglages, en convertissant l'affichage seulement : les scores restent identiques. »

---

## F. Monétisation (toujours facultative et honnête)

**F1.** « Ajoute un abonnement annuel avec une réduction de [X] %, dans Stripe et dans la page Premium. Les CGV, le bouton de résiliation et la fonction « Se rétracter du contrat ici » doivent rester conformes, et ajoute le **rappel par e-mail au moins 15 jours avant la date limite pour annuler la reconduction** (Code de droit économique belge, art. VI.91, § 1/1, contrats de plus d'un mois). Teste avec le faux serveur Stripe (`scripts/stripe-sim`). »

**F2.** « Ajoute des cartes cadeaux Premium (1, 3 ou 12 mois) achetées en paiement unique, avec un code envoyé par e-mail et une page d'activation. Mets à jour les CGV (pas de droit de rétractation une fois le code utilisé, avec l'accord exprès de l'acheteur). »

**F3.** « Ajoute un plan "Classe" pour les enseignants (30 comptes élèves sans e-mail, gérés par l'enseignant), sans publicité et sans données des élèves au-delà du pseudo. Ajoute l'analyse d'impact (AIPD) dans le registre. »

**F4.** « Remplace AdSense par une régie respectueuse de la vie privée en option (`NEXT_PUBLIC_ADS_PROVIDER`), sans cookies tiers par défaut, et compare les revenus sur 30 jours dans `/admin`. »

**F5.** « Ajoute un "pourboire" facultatif (paiement unique de 2, 5 ou 10 €) sur la page À propos, sans avantage en jeu. »

---

## G. Contenu et éditorial

**G1.** « Crée un outil d'administration pour ajouter, modifier et désactiver les questions (Duel, Échelle, Frise, Millésime), avec un champ source obligatoire et une prévisualisation. Garde un historique des modifications. »

**G2.** « Ajoute 200 nouvelles questions sourcées réparties entre Duel, Échelle et Millésime. Vérifie chaque valeur (source + date) et refuse toute valeur sans source. Rédige-les en FR et en EN. »

**G3.** « Crée un "blog" statique (`/journal`) en MDX, avec un article par mois tiré d'un fait du jeu, le balisage JSON-LD Article et des liens vers les pages `/jeux`. »

**G4.** « Ajoute des éditions thématiques ponctuelles ("Spécial océans", "Spécial espace"), programmables dans l'admin, sans casser la rotation ni les classements. »

**G5.** « Génère automatiquement chaque matin un visuel "question du jour" (1080×1350) pour les réseaux, à partir d'une manche de l'édition. N'expose pas la réponse, et rends l'image téléchargeable dans l'admin. »

---

## H. Vidéos et campagne

**H1.** « Ajoute 5 nouveaux scénarios dans `scripts/marketing/videos.js` à partir des scripts 1 à 15 de docs/14. Enregistre les parties avec `record.js`, en vérifiant que chaque chiffre affiché correspond au verdict du jeu, puis génère les MP4 et leurs vignettes. »

**H2.** « Ajoute à `compose.js` la génération de sous-titres `.srt` pour chaque vidéo, à partir des légendes des scènes, pour l'accessibilité et le référencement des plateformes. »

**H3.** « Ajoute un format horizontal 1920×1080 (YouTube, Product Hunt), avec deux téléphones côte à côte, à partir des mêmes scénarios. »

**H4.** « Crée une bande-annonce de 45 s qui présente les 11 jeux, avec une musique synthétisée plus rythmée (voir `scripts/marketing/audio.js`). »

---

## I. Technique, performance, fiabilité

**I1.** « Mesure les Core Web Vitals des pages d'accueil et de jeu (Lighthouse en mode mobile, 3 passes). Réduis le JS de la page d'accueil de 20 % (chargement à la demande des composants de jeu), et documente l'avant/après. »

**I2.** « Ajoute la supervision : endpoint `/api/health` enrichi (base, cron, temps de réponse), alerte e-mail si le cron de minuit échoue, journal des erreurs serveur sans données personnelles. »

**I3.** « Ajoute des sauvegardes quotidiennes de la base (Neon : branches ou dumps), un test de restauration documenté, et une procédure en cas d'incident (`docs/incident.md`). »

**I4.** « Rends le site installable (PWA) : manifeste, icônes, page hors ligne qui affiche la dernière édition jouée et ses explications, sans mise en cache des réponses du jour non jouées. »

**I5.** « Ajoute des tests de bout en bout dans la CI GitHub Actions : build, tests unitaires, `play.js`, `keyboard.js` et `audit.js` sur un Postgres de service, avec les captures en artefacts. »

**I6.** « Passe la CSP en mode strict avec des nonces (sans `unsafe-inline` pour les scripts), y compris avec AdSense actif, et vérifie qu'aucune page ne casse. »

**I7.** « Ajoute un mode "édition de secours" : si la génération du jour échoue, le site sert une édition de réserve pré-générée, avec un bandeau discret. »

**I8.** « Ajoute la limitation de débit partagée (`rateLimitShared`) à toutes les routes d'écriture restantes, et un test qui simule 100 requêtes. »

---

## J. Juridique et conformité (à refaire à chaque évolution importante)

**J1.** « Relis les CGU, les CGV, la politique de confidentialité et les mentions légales par rapport au code actuel : chaque traitement, cookie et sous-traitant mentionné existe-t-il vraiment ? Chaque traitement réel est-il mentionné ? Corrige les écarts et change `termsVersion` si les CGU changent. Les comptes existants doivent alors être invités à accepter la nouvelle version. »

**J2.** « Ajoute la ré-acceptation des CGU : quand `LEGAL.termsVersion` change, les comptes voient une bannière non bloquante pendant 30 jours, puis une acceptation obligatoire à la connexion. »

**J3.** « Ajoute un export des données au format JSON lisible et un historique des consentements (date, version), conformément aux articles 15, 20 et 7 du RGPD. »

**J0.** « Vérifie les textes belges cités dans les pages juridiques (Code de droit économique VI.45, VI.47, VI.53, VI.61/2, VI.91, XII.6, livre XVI ; Code civil 1701/1 ; loi du 30 juillet 2018 ; loi du 13 juin 2005) contre leur version consolidée sur ejustice.just.fgov.be, et corrige les numéros d'articles ou les règles qui ont changé. »

**J4.** « Prépare la sortie du régime de franchise TVA des petites entreprises (au-delà de 25 000 €/an) : TVA belge et OSS (mentions, prix TTC), facturation conforme et, si le seuil est dépassé, conformité complète à l'European Accessibility Act. »

---

## K. Idées plus grandes (à cadrer avant de coder)

**K1.** « Rédige une étude de cadrage (pas de code) pour une application mobile native ou une PWA avancée : coûts, stores, notifications, paiement intégré (commissions des stores), et recommandation argumentée. »

**K2.** « Rédige une étude de cadrage pour un mode "duel en direct" à deux joueurs (WebSocket), avec la modération, la triche et le coût d'hébergement. »

**K3.** « Étudie une API publique "question du jour" pour les médias partenaires (widget intégrable), avec les quotas et les conditions d'utilisation. »

**K4.** « Étudie un partenariat avec des musées ou des offices de tourisme (éditions sponsorisées clairement signalées), avec les règles de transparence publicitaire. »
