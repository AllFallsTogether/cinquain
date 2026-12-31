# Registre des activités de traitement — Cinquain

> Registre simplifié (RGPD, art. 30). Complétez les champs entre crochets, datez chaque mise à jour et conservez ce fichier.
> Autorité de contrôle compétente : Autorité de protection des données (APD), rue de la Presse 35, 1000 Bruxelles — autoriteprotectiondonnees.be.

**Responsable du traitement** : [Nom / dénomination], [adresse], [e-mail de contact]
**Délégué à la protection des données** : non désigné (non obligatoire au vu de l'activité)
**Dernière mise à jour** : [date]

| # | Traitement | Finalité | Base légale | Personnes | Données | Destinataires / sous-traitants | Hors UE | Durée | Sécurité |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Jeu quotidien | Fournir les éditions, calculer scores, séries, classements | Contrat (CGU) | Joueurs | Identifiant aléatoire, réponses, scores, fuseau, préférences | Vercel (hébergement), Neon (base) | Vercel : États-Unis (DPF + CCT) | 13 mois après la dernière partie sans compte ; 3 ans avec compte | HTTPS, cookies HttpOnly, empreinte d'IP salée |
| 2 | Comptes | Synchroniser la progression entre appareils | Contrat | Joueurs avec compte | E-mail, empreinte du mot de passe, date et version des CGU | Vercel, Neon, Resend (e-mails) | Resend : États-Unis (CCT) | Jusqu'à suppression ou 3 ans d'inactivité | scrypt, jetons hachés, limitation des tentatives |
| 3 | Profil public | Afficher pseudo, avatar, bio, pays, scores | Contrat (choix de la personne) | Joueurs | Données de profil | Public (visiteurs) | — | Comme le profil | Filtre de mots, signalement, modération |
| 4 | Abonnement Premium | Vendre, facturer, gérer la résiliation | Contrat ; obligation légale (comptabilité) | Abonnés | Références Stripe, date de fin, horodatage de l'accord | Stripe Payments Europe | Selon Stripe | Durée de l'abonnement ; pièces comptables 7 ans (CDE art. III.86), 10 ans pour l'administration fiscale (Stripe) | Webhook signé, aucune donnée bancaire chez nous |
| 5 | Sécurité et anti-triche | Protéger les comptes et la loyauté des classements | Intérêt légitime | Visiteurs | Empreinte d'IP journalière, compteurs de tentatives | Vercel, Neon | Vercel : États-Unis | 48 h (compteurs) | Hachage salé |
| 6 | Modération (DSA) | Traiter les signalements de profils | Obligation légale | Signalants, signalés | Profil visé, motif, précisions, empreinte du signalant | Éditeur | — | 12 mois après décision | Accès administrateur uniquement |
| 7 | Publicité | Financer le jeu gratuit | Consentement (UE/RU/CH) | Joueurs gratuits | Cookies et identifiants Google | Google Ireland | Google : États-Unis (DPF) | 13 mois maximum | Plateforme de consentement certifiée |
| 8 | Rétractation en ligne | Recevoir et prouver la rétractation, rembourser | Obligation légale (CDE art. VI.61/2) | Abonnés | Nom, e-mail, contrat, date et heure, remboursement | Stripe (remboursement), Resend (accusé de réception) | Resend : États-Unis (CCT) | 7 ans | Accès administrateur uniquement |
| 9 | Contact | Répondre aux messages | Intérêt légitime | Personnes qui écrivent | E-mail, contenu du message | Messagerie de l'éditeur | Selon la messagerie | 3 ans après le dernier échange | — |

**Violations de données** : en cas d'incident présentant un risque, notification à l'APD sous 72 h (formulaire de notification de fuite de données sur autoriteprotectiondonnees.be) et information des personnes concernées si le risque est élevé. Consigner chaque incident ci-dessous, même sans notification.

| Date | Incident | Données concernées | Mesures | Notifié ? |
|---|---|---|---|---|
| | | | | |
