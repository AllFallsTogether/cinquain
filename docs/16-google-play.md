# 16 — Publier Cinquain sur Google Play

Cinquain est publié sur Android sous la forme d'une **Trusted Web Activity (TWA)** : une vraie
application Android (fichier `.aab`), installée depuis le Play Store, qui ouvre le site en plein écran
dans le moteur de Chrome, sans barre d'adresse. Le jeu, les comptes et les scores restent ceux du site :
chaque mise à jour du site met l'appli à jour, sans republier sur le store.

> Prérequis : le site doit être en ligne en HTTPS sur son domaine définitif (voir doc 06 et doc 11).
> L'appli ne fonctionne pas avec `localhost`.

---

## 1. Ce qui est prêt dans le dépôt

| Élément | Où | Vérifié |
|---|---|---|
| Projet Android (TWA) | `android/` | Compilé ici : APK de test + AAB, Android 16 (API 36), signé et vérifié avec une clé jetable |
| Liaison site ↔ appli (Digital Asset Links) | `app/.well-known/assetlinks.json/route.ts` | Renvoie le paquet et l'empreinte lus dans l'environnement |
| Manifeste d'application web | `app/manifest.ts` | Chrome : « installable », aucune erreur |
| Service worker + page hors ligne | `public/sw.js`, `public/offline.html` | Page hors ligne affichée réseau coupé ; l'API n'est jamais mise en cache |
| Mode application (règles Google Play) | `proxy.ts`, `lib/app-mode.ts` | Aucun prix, aucun bouton d'achat, aucune pub dans l'appli ; paiement web refusé (403) |
| Page publique de suppression de compte | `/supprimer-mon-compte` | En ligne, liée au pied de page et à la politique de confidentialité |
| Icônes (lanceur, adaptative, Play Store 512 px) | `android/app/src/main/res`, `store/google-play/icon-512.png` | Générées par `node scripts/brand/app-icons.js` |
| Bannière 1024 × 500 et 12 captures 1080 × 1920 (FR/EN) | `store/google-play/` | Générées par `node scripts/brand/play-store.js` à partir de vraies parties |
| Textes de la fiche (FR/EN) | `store/google-play/listing.md` | Longueurs vérifiées : `node scripts/brand/listing-check.js` |

Test automatique du mode application : `BASE=http://localhost:3100 npm run e2e:app` (24 vérifications).

**Non testé ici** : l'appli n'a pas pu être lancée sur un téléphone ou un émulateur (pas de virtualisation
dans l'environnement de construction). Faites l'essai de l'étape 5 avant d'envoyer l'appli en test.

---

## 2. Compte développeur Google Play

1. Créez le compte sur [play.google.com/console](https://play.google.com/console) (frais uniques de 25 $).
2. **Type de compte** :
   - *Personnel* : plus simple, mais un compte personnel créé après le 13 novembre 2023 doit faire un
     **test fermé avec au moins 12 testeurs inscrits pendant 14 jours d'affilée** avant de pouvoir publier
     en production ([règle Google](https://support.google.com/googleplay/android-developer/answer/14151465)).
   - *Organisation* (société ou entreprise inscrite à la BCE, avec un numéro D-U-N-S) : pas d'obligation de test fermé,
     et le nom de l'éditeur affiché est celui de l'entreprise. Recommandé si l'entreprise existe déjà (doc 11).
3. Validez l'identité (pièce d'identité) et, pour une organisation, le D-U-N-S.

---

## 3. Créer la clé de signature (sur votre ordinateur, jamais dans Git)

Sous Windows, dans PowerShell, depuis le dossier du projet (Java 17 ou plus doit être installé — par
exemple avec Android Studio, qui inclut Java) :

```bash
keytool -genkeypair -v -keystore cinquain-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

- Choisissez un mot de passe solide et **sauvegardez le fichier `.jks` et le mot de passe** dans un gestionnaire
  de mots de passe et sur une clé USB. Sans eux, plus aucune mise à jour possible de l'appli (sauf
  procédure de réinitialisation auprès de Google).
- Ne mettez pas ce fichier dans OneDrive partagé ni dans le dépôt : `android/.gitignore` refuse déjà
  `*.jks`, `*.keystore` et `keystore.properties`.

Créez ensuite `android/keystore.properties` (ignoré par Git) :

```
storeFile=C:/Users/VOUS/chemin/vers/cinquain-upload.jks
storePassword=VOTRE_MOT_DE_PASSE
keyAlias=upload
keyPassword=VOTRE_MOT_DE_PASSE
```

---

## 4. Construire l'AAB

1. Installez [Android Studio](https://developer.android.com/studio) (il installe le SDK Android et Java).
2. Ouvrez le dossier `android/` dans Android Studio et laissez-le synchroniser (la première fois, il
   télécharge Gradle et les dépendances).
3. Si le site n'est pas sur `cinquain.app`, changez `cinquainHost` dans `android/gradle.properties`.
4. Dans le terminal d'Android Studio :

```bash
.\gradlew bundleRelease
```

Résultat : `android/app/build/outputs/bundle/release/app-release.aab`.

À chaque nouvelle version envoyée sur le store, augmentez `versionCode` (1, 2, 3…) et `versionName`
dans `android/app/build.gradle`. Ce n'est utile que si l'appli Android elle-même change : les mises à jour
du site n'en ont pas besoin.

---

## 5. Relier le site à l'appli (sinon : barre d'adresse visible)

1. Récupérez l'empreinte SHA-256 de votre clé d'importation :

```bash
keytool -list -v -keystore cinquain-upload.jks -alias upload
```

2. Après le premier envoi dans la Play Console, Google re-signe l'appli avec sa propre clé
   (*Play App Signing*). Récupérez aussi son empreinte : Play Console → *Test et publication* →
   *Configuration* → *Intégrité de l'application* → *Signature de l'application* → « Empreinte du certificat SHA-256 ».
3. Sur Vercel → *Settings* → *Environment Variables*, ajoutez puis redéployez :
   - `ANDROID_PACKAGE` = `app.cinquain.twa`
   - `ANDROID_CERT_SHA256` = les deux empreintes, séparées par une virgule
4. Vérifiez : `https://cinquain.app/.well-known/assetlinks.json` doit afficher les deux empreintes, et
   l'[outil de test de Google](https://developers.google.com/digital-asset-links/tools/generator) doit répondre « Success ».
5. Essai sur un téléphone Android avec Chrome : installez l'appli depuis le test interne (étape 7).
   Elle doit s'ouvrir **sans barre d'adresse**. Si une barre apparaît, l'empreinte ou le domaine ne correspond pas.

---

## 6. Remplir la Play Console

### Fiche du Play Store
Textes : `store/google-play/listing.md`. Visuels :

| Champ | Fichier |
|---|---|
| Icône de l'appli (512 × 512, PNG 32 bits) | `store/google-play/icon-512.png` |
| Image de présentation (1024 × 500) | `feature-graphic-fr.png` / `feature-graphic-en.png` |
| Captures téléphone (2 à 8) | `screenshot-fr-1…6.png` / `screenshot-en-1…6.png` |

Catégorie : **Jeux → Réflexion**. Adresse e-mail de contact : celle de `NEXT_PUBLIC_CONTACT_EMAIL`.
Site web : votre domaine. Règles de confidentialité : `https://cinquain.app/confidentialite`.

### Contenu de l'application (*Règles et programmes → Contenu de l'application*)

**Accès à l'application** : « Toutes les fonctionnalités sont disponibles sans accès spécial » (on joue sans compte).

**Annonces** : « Non, mon application ne contient pas d'annonces » (elles sont coupées dans l'appli ;
si vous mettez un jour `NEXT_PUBLIC_ADS_IN_APP=1`, changez cette réponse **avant**).

**Classification du contenu (questionnaire IARC)** : catégorie *Jeux de réflexion / culture générale*.
Réponses : pas de violence, de peur, de sexualité, de langage grossier, de drogue, de jeux d'argent ni de
contenu acheté au hasard. **Interaction entre utilisateurs : oui** (pseudos et biographies publics, suivi
d'autres joueurs), avec signalement et modération. Classement attendu : tout public (PEGI 3 / Everyone),
avec éventuellement la mention « Interaction entre utilisateurs ». Le résultat dépend du questionnaire officiel.

**Public cible** : 13–15, 16–17 et 18 ans et plus. Ne cochez pas « moins de 13 ans » : cela soumettrait
l'appli au programme Familles (exigences supplémentaires). Les CGU réservent la création de compte aux 13 ans
et plus (âge belge, art. 7 de la loi du 30 juillet 2018) (ou plus jeunes avec l'accord d'un parent) ; jouer ne demande aucun compte.

**Sécurité des données** (d'après ce que le code collecte réellement) :

| Question | Réponse |
|---|---|
| Collecte ou partage de données ? | Oui (collecte) |
| Chiffrement en transit | Oui (HTTPS uniquement) |
| Suppression à la demande | Oui — dans l'appli (Profil → Supprimer mon profil) et via `https://cinquain.app/supprimer-mon-compte` |
| Partage avec des tiers | Non (les hébergeurs et prestataires agissent pour notre compte : ce n'est pas un « partage » au sens de Google) |

Données collectées :

| Type (libellé Google) | Facultatif ? | Finalité |
|---|---|---|
| Informations personnelles → Adresse e-mail | Facultatif (compte) | Fonctionnalités de l'appli, gestion du compte |
| Informations personnelles → Nom (pseudo public) | Facultatif | Fonctionnalités de l'appli |
| Informations personnelles → ID utilisateur (identifiant aléatoire de joueur) | Obligatoire | Fonctionnalités de l'appli |
| Activité dans les applis → Interactions (parties, scores) | Obligatoire | Fonctionnalités de l'appli |
| Activité dans les applis → Autre contenu généré par l'utilisateur (biographie, signalements) | Facultatif | Fonctionnalités de l'appli |

Ne déclarez pas : position (le fuseau horaire sert seulement à changer d'édition à minuit), contacts,
photos, identifiant publicitaire, historique d'achat dans l'appli (aucun achat n'est possible dans l'appli).
Si vous ajoutez des statistiques d'audience ou des pubs, mettez ce formulaire à jour avant la version suivante.

**Suppression du compte** : URL `https://cinquain.app/supprimer-mon-compte`.

**Applications d'actualité, santé, finance, etc.** : non concernée. **Application gouvernementale** : non.

---

## 7. Tests puis production

1. **Test interne** (jusqu'à 100 testeurs, disponible en quelques minutes) : envoyez l'AAB et faites l'essai de l'étape 5.
2. **Test fermé** (obligatoire pour un compte personnel) : au moins 12 testeurs inscrits pendant 14 jours
   d'affilée. Liste de testeurs par e-mail (groupe Google) : amis, famille, premiers joueurs du site
   (proposez-le dans la newsletter ou sur les réseaux, doc 14). Demandez-leur d'ouvrir l'appli plusieurs
   fois ; Google pose ensuite des questions sur ce test au moment de demander l'accès à la production.
3. **Production** : déploiement progressif conseillé (20 %, puis 50 %, puis 100 %). L'examen de Google
   prend souvent quelques jours.

---

## 8. Premium dans l'appli : la règle et la suite

Les règles de Google Play imposent que les contenus numériques vendus **dans** une appli du Play Store
passent par **Google Play Billing**, et interdisent d'y renvoyer vers un autre moyen de paiement
([règles de paiement](https://support.google.com/googleplay/android-developer/answer/9858738)).
C'est pourquoi, en l'état :

- l'appli n'affiche ni prix, ni bouton d'abonnement, ni lien vers Stripe ;
- le serveur refuse le paiement web depuis l'appli (code 403) ;
- un joueur déjà abonné sur le site garde Premium dans l'appli en se connectant à son compte.

Pour vendre Premium dans l'appli, il faudra brancher Play Billing via la
[Digital Goods API](https://developer.chrome.com/docs/android/trusted-web-activity/receive-payments-play-billing)
(prompt prêt ci-dessous). Dans l'Espace économique européen, Google propose aussi un
[programme de facturation alternative](https://support.google.com/googleplay/android-developer/answer/12348241),
sur inscription ; son ouverture aux applis TWA est à vérifier avant d'y compter.

### Prompt prêt à l'emploi — Google Play Billing

> Branche Google Play Billing sur l'appli Android de Cinquain (TWA, dossier `android/`, mode appli détecté par le cookie `cq_app`).
> 1) Android : ajoute `com.google.androidbrowserhelper:billing` (dernière version) et déclare `PaymentActivity` et `PaymentService` comme dans la documentation Chrome « Receive payments via Google Play Billing ».
> 2) Play Console : crée l'abonnement `premium_monthly` (même prix que sur le web), avec offre de base mensuelle.
> 3) Site : dans `lib/app-mode.ts` / `PremiumCta`, si `platform === "android"` et `window.getDigitalGoodsService` existe, affiche le prix renvoyé par `getDetails(["premium_monthly"])` et achète via `PaymentRequest` (méthode `https://play.google.com/billing`). N'affiche jamais de lien Stripe dans l'appli.
> 4) Serveur : nouvelle route `POST /api/billing/play` qui reçoit le `purchaseToken`, le vérifie avec l'API Google Play Developer (`purchases.subscriptionsv2.get`, compte de service en variable d'environnement), accorde Premium (`grantPremium`) jusqu'à `expiryTime`, puis **acquitte** l'achat (`acknowledge`) sous 3 jours. Ajoute les notifications en temps réel (Pub/Sub) pour les renouvellements, résiliations et remboursements.
> 5) CGV et confidentialité : ajoute Google Play comme moyen de paiement dans l'appli et le traitement correspondant ; mets à jour le formulaire « Sécurité des données » (historique d'achat).
> 6) Tests : comptes testeurs de licence, achat, renouvellement accéléré, résiliation, restauration sur un 2e appareil ; ne déclare la fonction prête qu'après ces tests.

---

## 9. Après la publication

- Mettez le lien du Play Store sur le site (page Presse, pied de page) et dans la campagne (doc 14).
  Cela ne pose pas de problème côté Google : c'est le site qui renvoie vers l'appli, pas l'inverse.
- Chaque année, Google relève la version Android cible minimale : à partir du 31 août 2026, les nouvelles
  applis et mises à jour doivent cibler **Android 16 (API 36)**, ce que fait déjà ce projet
  ([exigence](https://support.google.com/googleplay/android-developer/answer/11926878)). L'année suivante,
  passez `compileSdk` et `targetSdk` à la nouvelle version, recompilez et envoyez une mise à jour.
- Répondez aux avis dans la Play Console ; surveillez *Android Vitals* (plantages, lenteurs).
- Pour régénérer les visuels après un changement de design :

```bash
node scripts/brand/app-icons.js
```

```bash
BASE=http://localhost:3100 REC=dossier_des_enregistrements node scripts/brand/play-store.js
```
