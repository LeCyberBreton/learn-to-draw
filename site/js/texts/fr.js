// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Tous les textes en français, la langue de référence pour les clés (I18N-02).
 *
 * Un texte est soit unique, soit décliné : par âge (`enfant`, `ado`, `adulte`, `senior`), ou par ton,
 * `t` pour tutoyer (enfants et ados) et `v` pour vouvoyer (adultes et seniors). L'âge passe avant le ton.
 * `{nom}` est un emplacement, rempli par `texts.js`. Seule balise permise : <b>, dans `install`.
 * Typographie : apostrophe ’, guillemets « », espace avant « : ; ! ? ».
 */
export const FR = {
  locale: 'fr',

  /** Les textes des écrans. */
  ui: {
    // La page. index.html et manifest.webmanifest répètent ceux-ci, lus sans JavaScript ; un test les compare.
    appName: 'Apprendre à dessiner',
    appShortName: 'Dessiner',
    appDescription: 'Une photo devient une leçon de dessin sur papier, pas à pas. Gratuit, sans pub, hors connexion.',
    pageDescription: 'Transformer une photo en leçon de dessin sur papier, pas à pas. Gratuit, sans pub, hors connexion.',

    // En-tête et mise à jour
    settings: 'Réglages',
    installButton: 'Installer',
    updateTitle: 'Nouvelle version disponible',
    updateText: { t: 'Recharge pour l’utiliser. Ton niveau est gardé, mais pas la photo ouverte.', v: 'Rechargez pour l’utiliser. Votre niveau est gardé, mais pas la photo ouverte.' },
    updateNow: 'Recharger',
    updateLater: 'Plus tard',

    // Accueil
    homeTitle: { t: 'On dessine ?', v: 'Que souhaitez-vous faire ?' },
    homeText: {
      enfant: 'Choisis une photo. Elle devient une leçon de dessin !',
      t: 'Choisis une photo : elle devient une leçon de dessin sur papier, pas à pas.',
      v: 'Choisissez une photo : elle devient une leçon de dessin sur papier, pas à pas.'
    },
    newProject: 'Nouveau projet',
    reopen: 'Reprendre',
    reopenAt: { t: 'Ton projet est gardé. {place}, « {title} ».', v: 'Votre projet est gardé. {place}, « {title} ».' },
    reopenZone: { enfant: 'Ton projet est gardé. {zone}, « {title} ».', t: 'Ton projet est gardé. {zone}. {place}, « {title} ».', v: 'Votre projet est gardé. {zone}. {place}, « {title} ».' },
    reopenFailed: {
      enfant: 'Ton projet ne s’ouvre pas. Ferme l’appli, puis réessaie.',
      t: 'Le projet gardé n’a pas pu être ouvert : le navigateur a refusé. Ferme l’application, puis réessaie.',
      v: 'Le projet gardé n’a pas pu être ouvert : le navigateur a refusé. Fermez l’application, puis réessayez.'
    },

    // Réglages
    levelTitle: 'Niveau',
    levelNow: 'Âge : {age}. Expérience : {exp}.',
    levelChange: 'Changer de niveau',
    levelKept: {
      enfant: 'Ton dessin garde ses cases et ses étapes. Seules les aides changent.',
      t: 'Ce dessin garde sa feuille, sa grille, ses gris et ses étapes. Ton nouveau niveau servira au prochain projet.',
      v: 'Ce dessin garde sa feuille, sa grille, ses gris et ses étapes. Votre nouveau niveau servira au prochain projet.'
    },
    courseLabel: 'Parcours',
    helpTitle: 'Explications',
    helpText: {
      enfant: 'Choisis si toutes les aides sont ouvertes.',
      t: 'Pendant la leçon, « Pourquoi ? », « Si ça coince » et « Avant de continuer » s’ouvrent quand tu les touches.',
      v: 'Pendant la leçon, « Pourquoi ? », « Si ça coince » et « Avant de continuer » s’ouvrent quand vous les touchez.'
    },
    helpAll: 'Tout afficher',

    // Crayons
    pencilsTitle: 'Mes crayons',
    pencilsText: {
      enfant: 'Quel crayon fait quel gris ? Regarde ici.',
      t: 'Quel crayon prendre pour chaque gris, et comment faire avec un seul.',
      v: 'Quel crayon prendre pour chaque gris, et comment faire avec un seul.'
    },
    pencilsIntro: {
      enfant: 'H veut dire dur et pâle. B veut dire tendre et foncé.',
      t: 'H veut dire dur et pâle, B veut dire tendre et foncé. Plus le chiffre est grand, plus c’est marqué : un 6B est plus foncé qu’un 2B.',
      v: 'H veut dire dur et pâle, B veut dire tendre et foncé. Plus le chiffre est grand, plus c’est marqué : un 6B est plus foncé qu’un 2B.'
    },
    pencilOne: 'J’ai un seul crayon',
    pencilOneText: {
      enfant: 'Un seul crayon HB suffit ! Appuie plus ou moins fort.',
      t: 'Un HB suffit. Les consignes te disent alors comment appuyer et combien de couches poser. Ton gris le plus foncé sera moins noir que sur l’image : c’est normal.',
      v: 'Un HB suffit. Les consignes vous disent alors comment appuyer et combien de couches poser. Votre gris le plus foncé sera moins noir que sur l’image : c’est normal.'
    },
    pencilTones: 'Pour chaque gris',
    pencilList: 'Du plus dur au plus tendre',
    pencilListText: {
      enfant: 'Les autres crayons ne sont pas obligatoires.',
      t: 'Pas besoin de les avoir tous : ceux marqués « conseillé » suffisent.',
      v: 'Il n’est pas nécessaire de les avoir tous : ceux marqués « conseillé » suffisent.'
    },
    pencilAdvised: 'conseillé',
    pencilPaper: { t: 'Laisse le blanc du papier.', v: 'Laissez le blanc du papier.' },
    pencilTake: { t: 'Prends un crayon {pencil}.', v: 'Prenez un crayon {pencil}.' },
    pencilAgain: { t: 'Garde le crayon {pencil} et appuie plus.', v: 'Gardez le crayon {pencil} et appuyez plus.' },

    // Lecture à voix haute
    readTitle: 'Lecture à voix haute',
    readText: {
      enfant: 'L’appli peut te lire chaque étape. Tu gardes les yeux sur ton dessin.',
      t: 'L’application peut te lire chaque nouvelle étape, avec la voix de ton appareil. Tu gardes les yeux sur ta feuille.',
      v: 'L’application peut vous lire chaque nouvelle étape, avec la voix de votre appareil. Vous gardez les yeux sur la feuille.'
    },
    readAuto: 'Lire chaque étape',
    readScreen: {
      enfant: 'Un lecteur d’écran te parle déjà ? Laisse ce choix éteint.',
      t: 'Si tu utilises déjà un lecteur d’écran, laisse ce choix éteint : les deux voix parleraient en même temps.',
      v: 'Si vous utilisez déjà un lecteur d’écran, laissez ce choix éteint : les deux voix parleraient en même temps.'
    },
    voiceMissing: 'Pour écouter, il manque une voix française',
    voiceHelp: {
      enfant: 'Demande à un adulte. Il cherche « synthèse vocale » dans les réglages de l’appareil.',
      t: 'Ouvre les réglages de ton appareil et cherche « synthèse vocale ». Ajoute une voix française qui marche sans connexion, puis rouvre l’application. S’il n’y en a toujours pas, essaie un autre navigateur. La leçon fonctionne aussi sans voix.',
      v: 'Ouvrez les réglages de votre appareil et cherchez « synthèse vocale ». Ajoutez une voix française qui fonctionne sans connexion, puis rouvrez l’application. S’il n’y en a toujours pas, essayez un autre navigateur. La leçon fonctionne aussi sans voix.'
    },
    listen: 'Écouter',
    listenPause: 'Pause',
    listenResume: 'Reprendre',
    listenAgain: 'Réécouter',
    listenSlow: 'Plus lentement',
    // Écran allumé
    sleepTitle: 'L’écran peut s’éteindre pendant la leçon',
    sleepIos: {
      enfant: 'Demande à un adulte. Il cherche « verrouillage automatique » dans les réglages.',
      t: 'Pour qu’il reste allumé plus longtemps, ouvre les réglages de ton appareil et cherche « verrouillage automatique ». Le mode économie d’énergie l’éteint aussi plus vite.',
      v: 'Pour qu’il reste allumé plus longtemps, ouvrez les réglages de votre appareil et cherchez « verrouillage automatique ». Le mode économie d’énergie l’éteint aussi plus vite.'
    },
    sleepAndroid: {
      enfant: 'Demande à un adulte. Il cherche « mise en veille » dans les paramètres.',
      t: 'Pour qu’il reste allumé plus longtemps, ouvre les paramètres de ton appareil et cherche « mise en veille ». Le mode économie d’énergie peut aussi l’éteindre plus vite.',
      v: 'Pour qu’il reste allumé plus longtemps, ouvrez les paramètres de votre appareil et cherchez « mise en veille ». Le mode économie d’énergie peut aussi l’éteindre plus vite.'
    },
    sleepDesktop: {
      enfant: 'Demande à un adulte. Il cherche « veille » dans les réglages de l’ordinateur.',
      t: 'Pour qu’il reste allumé plus longtemps, ouvre les réglages de ton ordinateur et cherche « veille ».',
      v: 'Pour qu’il reste allumé plus longtemps, ouvrez les réglages de votre ordinateur et cherchez « veille ».'
    },

    // Chronomètre et pauses
    sessionTools: 'Pause et chronomètre',
    watchButton: 'Chronomètre',
    watchMinutes: 'Temps passé : {minutes} min {seconds} s',
    watchHours: 'Temps passé : {hours} h {minutes} min',
    restOffer: {
      enfant: 'Tu dessines depuis un moment. On fait une pause ?',
      ado: 'Tu dessines depuis un bon moment. Une pause ?',
      adulte: 'Vous dessinez depuis un bon moment. Une pause repose les yeux et la main.',
      senior: 'Vous pouvez faire une pause, si vous le souhaitez.'
    },
    restStart: 'Faire une pause',
    restSkip: 'Continuer',
    restTitle: 'C’est la pause',
    restText: {
      enfant: 'Pose ton crayon et bouge un peu. Ta leçon t’attend ici.',
      t: 'Pose ton crayon, étire tes doigts et regarde au loin. Ta leçon t’attend ici, au même endroit.',
      v: 'Posez le crayon, étirez les doigts et regardez au loin. Votre leçon vous attend ici, au même endroit.'
    },
    restKeep: {
      enfant: 'Ne ferme pas l’appli : elle oublierait ta photo.',
      t: 'Ne ferme pas l’application : elle n’enregistre pas ta photo.',
      v: 'Ne fermez pas l’application : elle n’enregistre pas votre photo.'
    },
    restEnd: 'Reprendre',
    restHome: 'Revenir à l’accueil',

    // Garder un projet
    cancel: 'Annuler',
    keepButton: 'Reprendre plus tard',
    keepTitle: { t: 'Garder ton projet ?', v: 'Garder votre projet ?' },
    keepText: {
      enfant: 'L’appli garde ta photo et ta place sur cet appareil. Pour effacer : Réglages, puis « Vie privée ».',
      t: 'La partie de la photo que tu dessines et ta place dans la leçon seront enregistrées sur cet appareil. Rien n’est envoyé. Tu peux tout effacer quand tu veux : Réglages, puis « Vie privée ».',
      v: 'La partie de la photo que vous dessinez et votre place dans la leçon seront enregistrées sur cet appareil. Rien n’est envoyé. Vous pouvez tout effacer quand vous voulez : Réglages, puis « Vie privée ».'
    },
    keepShared: {
      enfant: 'Une autre personne sur cet appareil pourra voir ta photo.',
      t: 'Il n’y a pas de mot de passe : une personne qui utilise le même navigateur pourra ouvrir ton projet.',
      v: 'Il n’y a pas de mot de passe : une personne qui utilise le même navigateur pourra ouvrir votre projet.'
    },
    keepZones: { t: 'Tes zones et leurs noms seront gardés aussi.', v: 'Vos zones et leurs noms seront gardés aussi.' },
    keepOver: {
      enfant: 'Attention, un autre projet est déjà gardé. Il sera effacé.',
      t: 'Un autre projet est déjà gardé. Celui-ci le remplacera, et l’autre sera effacé.',
      v: 'Un autre projet est déjà gardé. Celui-ci le remplacera, et l’autre sera effacé.'
    },
    keepYes: 'Garder',
    keepBusy: 'Enregistrement…',
    keepDone: {
      enfant: 'Projet gardé ! Ta place se met à jour toute seule.',
      t: 'Projet gardé sur cet appareil. Ta place se met à jour toute seule.',
      v: 'Projet gardé sur cet appareil. Votre place se met à jour toute seule.'
    },
    keepFull: {
      enfant: 'Il n’y a plus assez de place sur l’appareil. Ta leçon continue, mais elle n’est pas gardée.',
      t: 'Le projet n’est pas gardé : il manque de la place sur cet appareil. Libère de la place, puis réessaie. Ta leçon continue.',
      v: 'Le projet n’est pas gardé : il manque de la place sur cet appareil. Libérez de la place, puis réessayez. Votre leçon continue.'
    },
    keepBlocked: {
      enfant: 'Ton projet n’a pas pu être gardé. Ta leçon continue.',
      t: 'Le projet n’est pas gardé : le navigateur a refusé, par exemple en navigation privée. Ta leçon continue.',
      v: 'Le projet n’est pas gardé : le navigateur a refusé, par exemple en navigation privée. Votre leçon continue.'
    },
    keepLate: {
      enfant: 'Ta place n’a pas pu être gardée. Continue, l’appli va réessayer.',
      t: 'Ta place n’a pas pu être mise à jour. L’application réessaie à ton prochain geste.',
      v: 'Votre place n’a pas pu être mise à jour. L’application réessaie à votre prochain geste.'
    },
    keepGone: {
      enfant: 'Ton projet n’est plus gardé. Il a été effacé ou remplacé ailleurs.',
      t: 'Ton projet n’est plus gardé : il a été effacé ou remplacé dans une autre fenêtre.',
      v: 'Votre projet n’est plus gardé : il a été effacé ou remplacé dans une autre fenêtre.'
    },
    keepMoved: {
      enfant: 'Ton projet a avancé dans une autre fenêtre. Ici, ta place n’est plus gardée.',
      t: 'Ton projet a avancé dans une autre fenêtre. Ici, ta place n’est plus gardée.',
      v: 'Votre projet a avancé dans une autre fenêtre. Ici, votre place n’est plus gardée.'
    },
    projectTitle: 'Projet gardé',
    projectNone: 'Aucun projet gardé.',
    projectOne: { t: 'Un projet est gardé, avec ta photo.', v: 'Un projet est gardé, avec votre photo.' },
    projectBroken: {
      enfant: 'Le projet gardé est abîmé. Tu peux l’effacer.',
      t: 'Le projet gardé est illisible. Tu peux l’effacer.',
      v: 'Le projet gardé est illisible. Vous pouvez l’effacer.'
    },
    projectNewer: {
      enfant: 'Le projet gardé vient d’une appli plus récente. Ferme l’appli, puis rouvre-la avec Internet.',
      t: 'Le projet gardé vient d’une version plus récente de l’application. Ferme-la, puis rouvre-la avec une connexion, ou efface le projet.',
      v: 'Le projet gardé vient d’une version plus récente de l’application. Fermez-la, puis rouvrez-la avec une connexion, ou effacez le projet.'
    },
    projectSafe: 'Le navigateur a promis de garder ces données.',
    projectUnsafe: 'Le navigateur ne promet pas de garder ces données.',
    projectRisk: {
      enfant: 'Si tu ne viens pas pendant longtemps, le projet peut disparaître.',
      t: 'Un navigateur peut quand même effacer les données d’un site peu utilisé.',
      v: 'Un navigateur peut quand même effacer les données d’un site peu utilisé.'
    },
    projectErase: 'Effacer le projet gardé',
    eraseTitle: 'Effacer le projet gardé ?',
    eraseText: {
      enfant: 'Ta place et la photo gardée seront effacées. On ne peut pas revenir en arrière.',
      t: 'La photo gardée et ta place dans la leçon disparaissent tout de suite de cet appareil. On ne peut pas revenir en arrière. L’original reste dans ta galerie.',
      v: 'La photo gardée et votre place dans la leçon disparaissent tout de suite de cet appareil. On ne peut pas revenir en arrière. L’original reste dans votre galerie.'
    },
    eraseYes: 'Effacer',
    eraseFailed: {
      enfant: 'Le projet n’a pas pu être effacé. Demande à un adulte.',
      t: 'Le projet n’a pas pu être effacé. Réessaie, ou suis « Tout effacer », dans « Vie privée ».',
      v: 'Le projet n’a pas pu être effacé. Réessayez, ou suivez « Tout effacer », dans « Vie privée ».'
    },
    endProject: {
      enfant: 'Ton projet est encore gardé, avec ta photo.',
      t: 'Ton projet est encore gardé sur cet appareil, avec ta photo.',
      v: 'Votre projet est encore gardé sur cet appareil, avec votre photo.'
    },

    // Hors connexion
    offlineTitle: 'Hors connexion',
    offlineYes: 'Prêt hors connexion : oui.',
    offlineNo: 'Prêt hors connexion : non ({files} sur {total}).',
    offlineNone: 'Prêt hors connexion : non.',
    offlineHelp: {
      enfant: 'Garde Internet allumé, puis rouvre les réglages.',
      t: 'Reste connecté un instant, puis rouvre les réglages. En navigation privée, l’application peut ne pas être gardée.',
      v: 'Restez connecté un instant, puis rouvrez les réglages. En navigation privée, l’application peut ne pas être gardée.'
    },
    offlineNotice: 'Hors connexion : tout fonctionne.',
    offlineClose: 'Fermer',

    // Vie privée
    privacyTitle: 'Vie privée',
    privacyIntro: 'Ce qui est gardé, où, et comment l’effacer.',
    privacyOpen: 'En savoir plus',
    privacyKeptTitle: 'Ce qui est gardé',
    privacyKept: {
      enfant: 'L’appli retient ton âge, tes réglages et ton nombre de dessins. Elle garde aussi ses propres fichiers, pour marcher sans Internet.',
      t: 'Deux choses : ton niveau (tranche d’âge et expérience), avec le nombre de leçons terminées et tes réglages d’affichage, de lecture et de crayons, et les fichiers de l’application, pour marcher sans connexion.',
      v: 'Deux choses : votre niveau (tranche d’âge, expérience et parcours), avec le nombre de leçons terminées et vos réglages d’affichage, de lecture et de crayons, et les fichiers de l’application, pour fonctionner sans connexion.'
    },
    privacyWhereTitle: 'Où',
    privacyWhere: {
      enfant: 'Tout est sur cet appareil. Personne d’autre ne le reçoit.',
      t: 'Dans ce navigateur, sur cet appareil. Une personne qui utilise le même navigateur voit donc ton niveau.',
      v: 'Dans ce navigateur, sur cet appareil. Une personne qui utilise le même navigateur voit donc votre niveau.'
    },
    privacyPhotoTitle: { t: 'Tes photos', v: 'Vos photos' },
    privacyPhoto: {
      enfant: 'L’appli ne garde pas tes photos. Quand tu la fermes, elle les oublie.',
      t: 'Elles ne sont ni envoyées ni enregistrées par l’application. Elle oublie la photo ouverte quand tu la fermes ; l’original reste dans ta galerie.',
      v: 'Elles ne sont ni envoyées ni enregistrées par l’application. Elle oublie la photo ouverte quand vous la fermez ; l’original reste dans votre galerie.'
    },
    privacyProject: {
      enfant: 'Si tu choisis « Reprendre plus tard », l’appli garde ta photo ici. Rien ne part sur Internet.',
      t: 'Une exception : si tu choisis « Reprendre plus tard », la partie de la photo que tu dessines et ta place dans la leçon restent sur cet appareil, jusqu’à ce que tu les effaces. Un seul projet est gardé, sans mot de passe. Il n’est jamais envoyé. « Tout effacer », plus bas, l’efface aussi.',
      v: 'Une exception : si vous choisissez « Reprendre plus tard », la partie de la photo que vous dessinez et votre place dans la leçon restent sur cet appareil, jusqu’à ce que vous les effaciez. Un seul projet est gardé, sans mot de passe. Il n’est jamais envoyé. « Tout effacer », plus bas, l’efface aussi.'
    },
    privacyZones: {
      enfant: 'L’appli garde aussi tes zones et leurs noms.',
      t: 'Le projet gardé contient aussi tes zones et les noms que tu leur donnes.',
      v: 'Le projet gardé contient aussi vos zones et les noms que vous leur donnez.'
    },
    privacyDrawings: {
      enfant: 'L’appli garde les dessins que tu ajoutes dans « Mes dessins ». Tu peux les effacer un par un.',
      t: 'Autre exception : la photo de ton dessin, si tu l’ajoutes dans « Mes dessins », avec sa date et son modèle. Elle reste sur cet appareil, sans mot de passe, jusqu’à ce que tu l’effaces.',
      v: 'Autre exception : la photo de votre dessin, si vous l’ajoutez dans « Mes dessins », avec sa date et son modèle. Elle reste sur cet appareil, sans mot de passe, jusqu’à ce que vous l’effaciez.'
    },
    privacyNetTitle: 'Ce qui passe par Internet',
    privacyNet: {
      enfant: 'Internet sert à charger l’appli. Tes photos n’y passent jamais.',
      t: 'Les fichiers de l’application. Pour les livrer, l’hébergeur du site, Cloudflare, reçoit l’adresse IP de ta connexion, comme pour tout site. Il n’y a ni compte, ni traceur, ni mesure d’audience.',
      v: 'Les fichiers de l’application. Pour les livrer, l’hébergeur du site, Cloudflare, reçoit l’adresse IP de votre connexion, comme pour tout site. Il n’y a ni compte, ni traceur, ni mesure d’audience.'
    },
    privacyReports: {
      enfant: 'Si le chargement rate, ton navigateur peut le signaler. Le message va à Cloudflare, qui met l’appli en ligne.',
      t: 'Si un fichier se charge mal, certains navigateurs, comme Chrome et Edge, peuvent aussi envoyer un rapport d’erreur à Cloudflare, qui le demande lui-même. Il contient notamment l’adresse du fichier et le type d’erreur, jamais ta photo ni ton niveau. Cloudflare indique en tirer la région et le fournisseur d’accès, puis oublier l’adresse IP.',
      v: 'Si un fichier se charge mal, certains navigateurs, comme Chrome et Edge, peuvent aussi envoyer un rapport d’erreur à Cloudflare, qui le demande lui-même. Il contient notamment l’adresse du fichier et le type d’erreur, jamais votre photo ni votre niveau. Cloudflare indique en tirer la région et le fournisseur d’accès, puis oublier l’adresse IP.'
    },
    privacyEraseTitle: 'Tout effacer',
    privacyErase: {
      enfant: 'Demande à un adulte. Il efface les données de {site} dans les réglages du navigateur.',
      t: 'Ouvre les réglages de ton navigateur, puis cherche les données des sites, souvent dans « Confidentialité ». Supprime celles de {site}. Enlever l’icône de l’application ne suffit pas toujours.',
      v: 'Ouvrez les réglages de votre navigateur, puis cherchez les données des sites, souvent dans « Confidentialité ». Supprimez celles de {site}. Enlever l’icône de l’application ne suffit pas toujours.'
    },
    privacyErased: {
      enfant: 'Après, l’appli te redemande ton âge. Il faut Internet pour la rouvrir.',
      t: 'Ensuite, l’application te redemande ton niveau, et il faut une connexion pour la rouvrir la première fois.',
      v: 'Ensuite, l’application vous redemande votre niveau, et il faut une connexion pour la rouvrir la première fois.'
    },

    // Niveau
    ageTitle: 'Qui dessine aujourd’hui ?',
    ageHelp: {
      enfant: 'Ton âge change les textes et la durée des étapes.',
      t: 'Ton âge règle le ton, la taille des textes et la durée des étapes.',
      v: 'L’âge règle le ton, la taille des textes et la durée des étapes.'
    },
    ageLabel: 'Âge',
    expTitle: { t: 'Tu as déjà dessiné ?', v: 'Avez-vous déjà dessiné ?' },
    expHelp: 'L’expérience règle le nombre d’aides affichées.',
    expLabel: 'Expérience',
    levelDone: 'Continuer',
    privacyNote: {
      enfant: 'Tes photos restent sur ton appareil. C’est gratuit, sans pub et sans compte.',
      t: 'Tout reste sur ton appareil : aucune photo n’est envoyée. Gratuit, sans pub, sans compte.',
      v: 'Tout reste sur votre appareil : aucune photo n’est envoyée. Gratuit, sans publicité, sans compte.'
    },

    // Photo
    photoTitle: { t: 'Choisis ta photo', v: 'Choisissez une photo' },
    photoTip: {
      enfant: 'Choisis une image simple, avec un seul sujet. Un animal, un fruit ou un jouet, par exemple !',
      ado: 'Un sujet net sur un fond simple : un animal, un objet, un personnage, le portrait d’un ami.',
      adulte: 'Choisissez un sujet bien éclairé sur un fond simple : un objet, un paysage, un portrait. Un fond chargé donne des traits confus.',
      senior: 'Une fleur, un paysage, une photo de famille. Un sujet simple, sur un fond uni, donne le meilleur résultat.'
    },
    photoAdult: 'Un adulte doit être d’accord avec le choix de l’image.', // montré aux enfants seulement (ENF-04)
    kindTitle: { t: 'C’est une photo ou un dessin ?', v: 'Est-ce une photo ou un dessin ?' },
    photoNote: { t: 'Ta photo reste sur cet appareil. Prépare une feuille, un crayon et une gomme.', v: 'Votre photo reste sur cet appareil. Préparez une feuille, un crayon et une gomme.' },
    photoChoose: 'Choisir une photo',
    photoSample: 'Essayer avec l’image d’exemple',
    photoOpening: { t: 'Ta photo s’ouvre…', v: 'Ouverture de la photo…' },

    // Recadrage
    cropTitle: { t: 'Choisis ce que tu dessines', v: 'Choisissez ce que vous dessinez' },
    cropTip: {
      enfant: 'Glisse les ronds pour garder juste ton sujet. Ou touche un rond, puis les flèches.',
      t: 'Garde seulement ton sujet : déplace le cadre, ou tire un rond. Tu peux aussi toucher un rond, puis les flèches.',
      v: 'Gardez seulement votre sujet : déplacez le cadre, ou tirez un rond. Vous pouvez aussi toucher un rond, puis les flèches.'
    },
    cropLabel: 'Cadre',
    cropPartAll: 'tout le cadre',
    cropPartNw: 'le coin en haut à gauche',
    cropPartNe: 'le coin en haut à droite',
    cropPartSw: 'le coin en bas à gauche',
    cropPartSe: 'le coin en bas à droite',
    cropPart: 'Les flèches déplacent {part}.',
    cropLeft: 'Vers la gauche',
    cropUp: 'Vers le haut',
    cropDown: 'Vers le bas',
    cropRight: 'Vers la droite',
    cropOut: 'Réduire l’image',
    cropIn: 'Agrandir l’image',
    cropTurnLeft: 'Tourner l’image vers la gauche',
    cropTurnRight: 'Tourner l’image vers la droite',
    cropTurned1: 'L’image est tournée d’un quart de tour vers la droite.',
    cropTurned2: 'L’image est tournée d’un demi-tour.',
    cropTurned3: 'L’image est tournée d’un quart de tour vers la gauche.',
    cropFormat: 'Forme du cadre',
    cropFree: 'Libre',
    cropSheet: 'Feuille',
    cropSquare: 'Carré',
    cropPhoto: { enfant: 'Allongé', t: '3\u00a0:\u00a02', v: '3\u00a0:\u00a02' },
    cropWide: { enfant: 'Très allongé', t: '2\u00a0:\u00a01', v: '2\u00a0:\u00a01' },
    cropAcross: 'En largeur',
    cropTall: 'En hauteur',
    cropReset: { enfant: 'Recommencer', t: 'Réinitialiser', v: 'Réinitialiser' },
    cropFull: 'Le cadre garde toute l’image.',
    cropNow: 'Le cadre garde {w}\u00a0% de la largeur et {h}\u00a0% de la hauteur. Il commence à {x}\u00a0% de la gauche et {y}\u00a0% du haut.',
    cropDone: 'Valider le cadre',
    cropWhole: 'Garder toute l’image',

    // Analyse
    analysisTitle: { t: 'Ta leçon se prépare', v: 'Préparation de la leçon' },
    analysisText: {
      enfant: 'L’appli cherche les formes de ton image. Ça ne prend pas longtemps !',
      t: 'L’application cherche les formes et les ombres de ton image. Ça prend quelques secondes.',
      v: 'L’application cherche les formes et les ombres de votre image. Cela prend quelques secondes.'
    },
    analysisNow: 'Avancement : {percent}\u00a0%',
    analysisCancel: 'Annuler',
    failTitle: 'Un problème est survenu',
    failNote: {
      enfant: 'Dans la leçon, tu verras peut-être seulement ton image.',
      t: 'Si tu commences quand même, certaines étapes montreront peut-être seulement ton image.',
      v: 'Si vous commencez quand même, certaines étapes montreront peut-être seulement votre image.'
    },
    failGo: 'Commencer quand même',
    failCrop: 'Changer le cadre',

    // Résultat
    resultTitle: { t: 'Ton image est prête', v: 'Votre image est prête' },
    resultLevel: 'Niveau de l’image : {name}',
    resultGo: 'Continuer',
    resultAnyway: 'Continuer quand même',
    resultCrop: 'Recadrer',
    resultPart: 'Recadrer sur une partie',
    resultSimpler: 'Choisir une image plus simple',

    // Feuille
    sheetTitle: { t: 'Choisis ta feuille', v: 'Choisissez votre feuille' },
    sheetTip: {
      enfant: 'Regarde les cases sur ton image. Sur une grande feuille, les détails sont plus faciles.',
      t: 'Prends le format que tu as. Les cases à tracer s’adaptent à la feuille et à l’image.',
      v: 'Prenez le format que vous avez. Les cases à tracer s’adaptent à la feuille et à l’image.'
    },
    sheetLandscape: 'Feuille {sheet} en largeur : {columns} et {rows}. Chaque case fait {size} cm.',
    sheetPortrait: 'Feuille {sheet} en hauteur : {columns} et {rows}. Chaque case fait {size} cm.',
    sheetView: { t: 'Ton image, avec les cases à tracer', v: 'Votre image, avec les cases à tracer' },

    // Rendu final
    goalTitle: 'Le dessin à atteindre',
    goalText: {
      enfant: 'Voici un modèle pour t’aider. Ton dessin sera différent, et c’est très bien\u00a0!',
      ado: 'C’est un modèle à viser, pas le résultat promis. Ton dessin sera différent, et c’est normal : il aura ton style.',
      adulte: 'C’est un modèle à viser, pas le résultat promis. Il montre où mènent les étapes ; votre dessin aura son propre caractère.',
      senior: 'C’est un modèle pour vous guider, pas le résultat promis. Votre dessin sera différent, et c’est très bien ainsi. Avancez à votre rythme.'
    },
    goalLabel: { t: 'Ta photo, comme dessinée au crayon : le modèle à viser', v: 'Votre photo, comme dessinée au crayon : le modèle à viser' },
    warmupTitle: { t: 'Échauffement d’une minute', adulte: 'Échauffement d’une minute, facultatif', senior: 'Échauffement facultatif' },
    warmupText: {
      enfant: 'Sur une autre feuille, trace des lignes, puis des ovales. Fais d’abord le geste dans l’air !',
      ado: 'Sur une feuille de brouillon, relie des points par des lignes, d’un seul geste. Puis enchaîne des ovales entre deux lignes. Bouge tout le bras, pas seulement le poignet.',
      adulte: 'Sur une feuille de brouillon, reliez des points par des lignes, chacune d’un seul geste. Enchaînez ensuite des ovales entre deux lignes. Bougez tout le bras, pas seulement le poignet : vos premiers traits seront plus sûrs.',
      senior: 'Sur une feuille de brouillon, tracez quelques lignes, puis quelques ovales. Bougez doucement tout le bras, et arrêtez-vous quand vous voulez. Ils n’ont pas besoin d’être réguliers.'
    },
    goalStart: 'Commencer',
    goalEnlarge: 'Agrandir',
    goalClose: 'Fermer',

    // Zones
    zonesTitle: { t: 'Ton dessin, zone par zone', v: 'Votre dessin, zone par zone' },
    zonesText: {
      enfant: 'Une zone, c’est quelques cases à dessiner ensemble. Touche une case, puis la zone d’à côté.',
      t: 'Ton image est chargée : la voici partagée en zones, à dessiner l’une après l’autre. Un visage est coupé ? Touche une case, puis la zone voisine où la mettre.',
      v: 'Votre image est chargée : la voici partagée en zones, à dessiner l’une après l’autre. Un visage est coupé ? Touchez une case, puis la zone voisine où la mettre.'
    },
    zonesLabel: { t: 'Ta photo, partagée en zones numérotées', v: 'Votre photo, partagée en zones numérotées' },
    zonesKeys: {
      enfant: 'Au clavier, les flèches choisissent une case. Un chiffre la change de zone.',
      t: 'Zones sur l’image. Au clavier, les flèches choisissent une case, et un chiffre la met dans la zone voisine de ce numéro.',
      v: 'Zones sur l’image. Au clavier, les flèches choisissent une case, et un chiffre la met dans la zone voisine de ce numéro.'
    },
    zonesLost: 'Les zones gardées étaient illisibles. En voici de nouvelles.',
    zoneNumber: 'Zone {n}',
    zoneNamed: 'Zone {n} ({name})',
    zonePlace: 'Zone {n} sur {total}',
    zonePlaceNamed: 'Zone {n} sur {total} ({name})',
    zonePick: { t: 'Touche une case pour la changer de zone.', v: 'Touchez une case pour la changer de zone.' },
    zoneCell: {
      t: 'Case {cell}, dans {zone}. Tu peux la mettre dans {others}.',
      v: 'Case {cell}, dans {zone}. Vous pouvez la mettre dans {others}.'
    },
    zoneNowhere: {
      t: 'Case {cell}, dans {zone}. Elle ne touche aucune zone où aller : choisis une autre case.',
      v: 'Case {cell}, dans {zone}. Elle ne touche aucune zone où aller : choisissez une autre case.'
    },
    zoneStarted: 'Case {cell}, dans {zone}. Cette zone est commencée : elle ne change plus.',
    zoneMoved: 'Case {cell} mise dans {zone}.',
    zoneGone: 'Case {cell} mise dans {zone}. L’ancienne zone est vide : elle disparaît.',
    zoneRenamed: 'Nom changé : {zone}.',
    zoneUndone: 'Dernier changement annulé.',
    zoneRestored: 'Les zones proposées sont revenues.',
    zoneTools: 'Choisir une case',
    zoneMoves: 'Zone où mettre la case',
    zoneChanges: 'Changements',
    zoneUndo: 'Annuler',
    zoneRestore: 'Revenir aux zones proposées',
    zoneList: 'Les zones',
    zoneRename: 'Nommer',
    zoneRenameOne: 'Nommer {zone}',
    zoneDraw: 'Dessiner',
    zoneDrawOne: 'Dessiner {zone}',
    zoneSee: 'Revoir',
    zoneSeeOne: 'Revoir {zone}',
    zoneTodo: 'À faire',
    zoneNow: 'En cours',
    zoneDone: 'Faite',
    zonesKeep: 'Garder ces zones',
    zonesNone: 'Sans zones',
    zonesButton: 'Zones',
    zoneNameTitle: 'Un nom pour {zone}',
    zoneNameText: { t: 'Choisis un nom, ou écris le tien. Sans nom, la zone garde son numéro.', v: 'Choisissez un nom, ou écrivez le vôtre. Sans nom, la zone garde son numéro.' },
    zoneNameList: 'Noms proposés',
    zoneNameLabel: 'Nom de la zone',
    zoneNameDone: 'Valider',

    // Zoom
    zoomTools: 'Zoom',
    zoomKeys: {
      enfant: 'Au clavier, + et − changent la taille. Les flèches déplacent l’image.',
      t: 'Image à agrandir. Au clavier : + et − pour la taille, les flèches pour la position, 0 pour recentrer.',
      v: 'Image à agrandir. Au clavier : + et − pour la taille, les flèches pour la position, 0 pour recentrer.'
    },
    zoomReset: 'Recentrer',
    zoomCell: 'Case au centre : {cell}',

    // Case par case
    cellsButton: { enfant: 'Une seule case', t: 'Case par case', v: 'Case par case' },
    cellLabel: { t: 'Une case de ta photo, en grand', v: 'Une case de votre photo, en grand' },
    cellKeys: { enfant: 'Au clavier, les flèches changent de case.', t: 'Case agrandie. Au clavier, les flèches changent de case.', v: 'Case agrandie. Au clavier, les flèches changent de case.' },
    cellTools: 'Changer de case',
    cellLeft: 'Case de gauche',
    cellUp: 'Case du haut',
    cellDown: 'Case du bas',
    cellRight: 'Case de droite',
    cellNow: 'Case {cell}. Fait : {done} sur {total}.',
    cellOut: 'Case {cell}, hors de la zone. Fait : {done} sur {total}.',
    cellDone: 'Case faite',
    cellNext: 'Case suivante',
    cellPasses: {
      enfant: 'Les points bleus montrent où les traits touchent le bord.',
      t: 'Les points bleus montrent où les traits entrent et sortent : place-les d’abord sur le bord de ta case.',
      v: 'Les points bleus montrent où les traits entrent et sortent : placez-les d’abord sur le bord de votre case.'
    },
    cellBusy: {
      enfant: 'Il y a beaucoup de détails ici. Coupe ta case en quatre, tout doucement.',
      t: 'Cette case est chargée : trace une croix légère en son milieu, et dessine un quart à la fois.',
      v: 'Cette case est chargée : tracez une croix légère en son milieu, et dessinez un quart à la fois.'
    },
    cellWait: 'La case devient plus nette…',
    cellPlain: { enfant: 'Cette case reste un peu floue. Tu peux quand même la dessiner.', t: 'Cette case n’a pas pu être affinée : elle vient de l’image entière. Tu peux continuer.', v: 'Cette case n’a pas pu être affinée : elle vient de l’image entière. Vous pouvez continuer.' },

    // Leçon
    stepsLabel: 'Étapes',
    stepCount: 'Étape {n} sur {total}',
    subCount: 'Étape {n} sur {total}, sous-étape {sub} sur {of}',
    zoneOnly: {
      enfant: 'Dessine seulement cette zone. Le reste est en pâle.',
      t: 'Dessine seulement cette zone : le reste, en pâle, aura son tour.',
      v: 'Dessinez seulement cette zone : le reste, en pâle, aura son tour.'
    },
    zoneTogether: {
      enfant: 'Toutes les zones sont faites, bravo ! Pose ta feuille et regarde-la de loin.',
      t: 'Toutes les zones sont faites. Pose ta feuille, recule de deux pas et compare l’ensemble avec le dessin à atteindre. Un bord de zone se voit ? Adoucis-le.',
      v: 'Toutes les zones sont faites. Posez votre feuille, reculez de deux pas et comparez l’ensemble avec le dessin à atteindre. Un bord de zone se voit ? Adoucissez-le.'
    },
    zoneNext: 'Zone suivante',
    zoneAll: 'Toute l’image',
    tonesKept: {
      enfant: 'Le nombre de gris ne change plus.',
      t: 'Le nombre de gris ne change plus : il est le même dans toutes les zones.',
      v: 'Le nombre de gris ne change plus : il est le même dans toutes les zones.'
    },
    whyTitle: 'Pourquoi ?',
    stuckTitle: 'Si ça coince',
    stuckCalm: { t: 'Tu peux te tromper et recommencer.', v: 'Vous pouvez vous tromper et recommencer autant de fois que vous voulez.' },
    checkTitle: 'Avant de continuer',
    warmTitle: 'Exercice facultatif',
    warmText: {
      t: 'Dans la marge, fais un petit dégradé, du blanc au foncé.',
      v: 'Dans la marge, faites un petit dégradé, du blanc au foncé, sans marche visible.'
    },
    mapButton: 'Carte d’aide',
    mapDarken: 'Rayures bleues : foncer',
    mapLighten: 'Points orange : éclaircir à la gomme',
    mapAdd: 'Violet : foncer',
    mapReopen: 'Rayures orange : éclaircir à la gomme',
    stepTerm: '{name} : {meaning}',
    duration: { t: '⏱ Environ {minutes}', adulte: '⏱ Environ {minutes}, pauses comprises', senior: 'À votre rythme, sans chronomètre' },
    zoneTime: 'Environ {minutes}',
    zoneDuration: { t: '⏱ Environ {minutes} pour toute la zone', v: '⏱ Environ {minutes} pour toute la zone, pauses comprises' },
    paperLandscape: {
      enfant: 'Pose ta feuille {sheet} en largeur. Trace {columns} et {rows}, en cases de {size} cm.',
      t: 'Sur une feuille {sheet} à l’horizontale, trace {columns} et {rows}, avec des cases de {size} cm.',
      v: 'Sur une feuille {sheet} à l’horizontale, tracez {columns} et {rows}, avec des cases de {size} cm.'
    },
    paperPortrait: {
      enfant: 'Pose ta feuille {sheet} en hauteur. Trace {columns} et {rows}, en cases de {size} cm.',
      t: 'Sur une feuille {sheet} à la verticale, trace {columns} et {rows}, avec des cases de {size} cm.',
      v: 'Sur une feuille {sheet} à la verticale, tracez {columns} et {rows}, avec des cases de {size} cm.'
    },
    viewLabel: { t: 'Ta photo, transformée pour cette étape', v: 'Votre photo, transformée pour cette étape' },
    gridButton: { enfant: 'Cases', t: 'Grille', v: 'Grille' },
    flipButton: 'À l’envers',
    mirrorButton: 'Miroir',
    mirrorNote: {
      enfant: 'C’est un miroir : ne dessine pas dans ce sens ! Compare avec ton dessin vu dans un vrai miroir.',
      t: 'Le modèle est retourné, comme dans un miroir. Ne dessine pas dans ce sens : regarde ton dessin dans un vrai miroir, puis compare.',
      v: 'Le modèle est retourné, comme dans un miroir. Ne dessinez pas dans ce sens : regardez votre dessin dans un vrai miroir, puis comparez.'
    },
    originalButton: 'Photo',
    detailLabel: 'Détails',
    scaleLabel: 'Les gris de l’image, du plus clair au plus foncé',
    scaleItem: '{n}. {name}',
    toneLabel: 'Nombre de gris',
    back: 'Retour',
    otherPhoto: 'Autre photo',
    nextStep: 'Étape suivante',
    finish: 'Terminer',
    stopHere: 'Terminer ici',

    // Fin
    endTitle: { enfant: 'Bravo, tu as fini ton dessin ! 🎉', ado: 'Bien joué !', adulte: 'Dessin terminé', senior: 'C’est terminé, bravo' },
    endText: {
      enfant: 'Montre-le à quelqu’un que tu aimes. Recommence avec une autre photo quand tu veux.',
      ado: 'Prends ton dessin en photo et garde-la : dans un mois, compare avec le suivant. On progresse plus vite qu’on ne le croit.',
      adulte: 'Posez le dessin à côté de la photo, prenez du recul, et notez une chose réussie et une chose à améliorer. Dix minutes régulières valent mieux qu’une longue séance de temps en temps.',
      senior: 'Prenez le temps de regarder votre dessin. Chaque dessin est un pas de plus : recommencez quand vous en avez envie.'
    },
    lessText: {
      enfant: 'Tu as déjà fini plusieurs dessins. Veux-tu essayer avec moins d’aides ?',
      ado: 'Tu as terminé plusieurs leçons. Veux-tu essayer avec moins d’aides ? La grille s’affichera moins souvent toute seule, et les traits seront plus détaillés. Un bouton suffit pour remettre la grille.',
      adulte: 'Vous avez terminé plusieurs leçons. Voulez-vous essayer avec moins d’aides ? La grille s’affichera moins souvent d’elle-même, et les traits seront plus détaillés. Un bouton suffit pour remettre la grille.',
      senior: 'Vous avez terminé plusieurs leçons. Si vous le souhaitez, la prochaine aura moins d’aides : la grille s’affichera moins souvent d’elle-même, et les traits seront plus détaillés. Un bouton suffit pour remettre la grille.'
    },
    lessYes: 'Essayer avec moins d’aides',
    lessNo: 'Garder mes aides',
    lessDone: {
      enfant: 'C’est noté ! Tu peux changer d’avis dans les réglages.',
      t: 'C’est noté pour la prochaine leçon. Tu peux revenir en arrière dans les réglages, avec ton niveau.',
      v: 'C’est noté pour la prochaine leçon. Vous pouvez revenir en arrière dans les réglages, avec votre niveau.'
    },
    lessKept: { t: 'C’est noté : tes aides restent les mêmes.', v: 'C’est noté : vos aides restent les mêmes.' },
    albumOffer: {
      enfant: 'Prends ton dessin en photo pour le revoir plus tard. La photo reste sur cet appareil.',
      t: 'Garde une photo de ton dessin, à côté du modèle. Elle reste sur cet appareil, sans mot de passe, et s’efface dans « Mes dessins », à l’accueil.',
      v: 'Gardez une photo de votre dessin, à côté du modèle. Elle reste sur cet appareil, sans mot de passe, et s’efface dans « Mes dessins », à l’accueil.'
    },
    albumAdd: 'Ajouter mon dessin',
    albumDone: { enfant: 'Ton dessin est gardé dans « Mes dessins » !', t: 'Ton dessin est gardé dans « Mes dessins », à l’accueil.', v: 'Votre dessin est gardé dans « Mes dessins », à l’accueil.' },
    albumFull: {
      enfant: 'Il n’y a plus de place pour ce dessin. Efface un ancien dessin, ou demande à un adulte.',
      t: 'Il n’y a plus assez de place sur l’appareil : rien n’a été ajouté. Efface un ancien dessin, puis réessaie.',
      v: 'Il n’y a plus assez de place sur l’appareil : rien n’a été ajouté. Effacez un ancien dessin, puis réessayez.'
    },
    albumBlocked: {
      enfant: 'L’appli ne peut pas garder de dessin ici. Demande à un adulte.',
      t: 'Le navigateur refuse l’accès aux dessins gardés, peut-être à cause de la navigation privée.',
      v: 'Le navigateur refuse l’accès aux dessins gardés, peut-être à cause de la navigation privée.'
    },
    albumUnreadable: 'Ce dessin ne s’ouvre plus.',

    // Mes dessins
    drawingsTitle: 'Mes dessins',
    drawingsText: {
      enfant: 'Tes dessins restent sur cet appareil. Ceux qui l’utilisent peuvent les voir.',
      t: 'Tes dessins restent sur cet appareil, sans mot de passe. Touche un dessin pour le revoir ou l’effacer.',
      v: 'Vos dessins restent sur cet appareil, sans mot de passe. Touchez un dessin pour le revoir ou l’effacer.'
    },
    drawingsNone: { t: 'Aucun dessin pour l’instant. Prends-en un en photo pour commencer.', v: 'Aucun dessin pour l’instant. Prenez-en un en photo pour commencer.' },
    drawingRank: 'Dessin {n}',
    drawingMine: { t: 'Ton dessin', v: 'Votre dessin' },
    drawingModel: 'Le modèle',
    drawingErase: 'Effacer ce dessin',
    drawingEraseTitle: 'Effacer ce dessin ?',
    drawingEraseText: {
      enfant: 'Le dessin du {day} va disparaître. Tu ne pourras pas le retrouver ici.',
      t: 'Le dessin du {day} et son modèle disparaîtront de cet appareil. Tu ne pourras pas revenir en arrière.',
      v: 'Le dessin du {day} et son modèle disparaîtront de cet appareil. Vous ne pourrez pas revenir en arrière.'
    },
    drawingErased: 'Le dessin est effacé.',
    copyTitle: 'Copie de mes dessins',
    copyText: {
      enfant: 'Demande à un adulte. Il peut ranger une copie de tes dessins dans un fichier.',
      t: 'Enregistre une copie de tous tes dessins dans un fichier, au cas où tu changes d’appareil. Il contient tes photos, sans mot de passe : range-le dans un endroit sûr.',
      v: 'Enregistrez une copie de tous vos dessins dans un fichier, au cas où vous changez d’appareil. Il contient vos photos, sans mot de passe : rangez-le dans un endroit sûr.'
    },
    copySave: 'Enregistrer une copie',
    copyBusy: 'Préparation du fichier…',
    copyShared: { enfant: 'C’est prêt : {drawings} dans le fichier.', t: 'La copie contient {drawings}.', v: 'La copie contient {drawings}.' },
    copySaved: { enfant: 'C’est prêt ! Le fichier est dans les téléchargements, avec {drawings}.', t: 'La copie contient {drawings}. Cherche-la dans tes téléchargements.', v: 'La copie contient {drawings}. Cherchez-la dans vos téléchargements.' },
    copyFailed: {
      enfant: 'La copie n’a pas marché. Tes dessins sont toujours là.',
      t: 'La copie n’a pas pu être faite, peut-être faute de place. Tes dessins sont toujours là.',
      v: 'La copie n’a pas pu être faite, peut-être faute de place. Vos dessins sont toujours là.'
    },
    copyOpenText: {
      enfant: 'Tu as déjà une copie ? Un adulte peut l’ouvrir ici.',
      t: 'Tu as déjà une copie ? Ouvre-la : ses dessins s’ajoutent à ceux de cet appareil, sans rien remplacer.',
      v: 'Vous avez déjà une copie ? Ouvrez-la : ses dessins s’ajoutent à ceux de cet appareil, sans rien remplacer.'
    },
    copyOpen: 'Ouvrir une copie',
    copyChecking: 'Vérification du fichier…',
    copyAdded: 'C’est fait : {drawings} en plus dans la liste.',
    copyAlready: 'Tous les dessins de cette copie sont déjà là.',
    copyFull: {
      enfant: 'Il n’y a plus de place. L’appli a ajouté {drawings}, pas les autres.',
      t: 'Il n’y a plus assez de place : la copie a ajouté {drawings}, pas les suivants. Libère de la place, puis ouvre-la de nouveau.',
      v: 'Il n’y a plus assez de place : la copie a ajouté {drawings}, pas les suivants. Libérez de la place, puis ouvrez-la de nouveau.'
    },
    copyBad: {
      enfant: 'Ce fichier ne s’ouvre pas. Rien n’a changé dans tes dessins.',
      t: 'Ce fichier n’est pas une copie de dessins, ou il est abîmé. Rien n’a été ajouté. Choisis le fichier tel que l’appli l’a enregistré.',
      v: 'Ce fichier n’est pas une copie de dessins, ou il est abîmé. Rien n’a été ajouté. Choisissez le fichier tel que l’appli l’a enregistré.'
    },
    copyNewer: {
      enfant: 'Cette copie vient d’une appli plus récente. Il faut d’abord mettre l’appli à jour.',
      t: 'Cette copie vient d’une version plus récente de l’appli. Mets l’appli à jour, puis réessaie. Rien n’a été ajouté.',
      v: 'Cette copie vient d’une version plus récente de l’appli. Mettez l’appli à jour, puis réessayez. Rien n’a été ajouté.'
    },
    copyReadme: {
      enfant: 'Ce fichier contient une copie de tes dessins. Ouvre le dossier « images » pour les voir.',
      t: 'Ce fichier est une copie des dessins gardés par l’application Apprendre à dessiner. Le dossier « images » contient les photos des dessins et leurs modèles, qui s’ouvrent comme toute image. Le fichier donnees.json donne la date de chaque dessin.',
      v: 'Ce fichier est une copie des dessins gardés par l’application Apprendre à dessiner. Le dossier « images » contient les photos des dessins et leurs modèles, qui s’ouvrent comme toute image. Le fichier donnees.json donne la date de chaque dessin.'
    },
    reviewSteps: 'Revoir les étapes',
    newPhoto: 'Nouvelle photo',

    // Installation
    installTitle: 'Installer l’application',
    installText: {
      t: 'Une icône sur ton écran d’accueil, qui marche même sans connexion.',
      v: 'Une icône sur votre écran d’accueil, qui marche même sans connexion.'
    },
    installDone: 'J’ai compris'
  },

  /** Les messages d'erreur, par âge : ce qui s'est passé, pourquoi, et quoi faire (UX-05). */
  errors: {
    photo: {
      enfant: { what: 'Cette image ne s’ouvre pas.', why: 'Elle est peut-être abîmée.', fix: 'Choisis une autre photo.' },
      ado: {
        what: 'Impossible d’ouvrir cette image.',
        why: 'Le fichier est abîmé, ou son format n’est pas reconnu.',
        fix: 'Essaie une autre photo, en JPEG ou en PNG.'
      },
      adulte: {
        what: 'Cette image n’a pas pu être ouverte.',
        why: 'Le fichier est peut-être abîmé, ou dans un format que le navigateur ne lit pas.',
        fix: 'Choisissez une autre photo, de préférence en JPEG ou en PNG.'
      },
      senior: {
        what: 'Cette photo ne s’ouvre pas.',
        why: 'Vous n’y êtes pour rien : le fichier est peut-être abîmé, ou d’un type que l’appli ne connaît pas.',
        fix: 'Choisissez une autre photo, ou essayez avec l’image d’exemple.'
      }
    },
    large: {
      enfant: { what: 'Cette image est peut-être trop grande.', why: 'Ou bien elle est abîmée.', fix: 'Choisis une autre photo.' },
      ado: {
        what: 'Impossible d’ouvrir cette grande image.',
        why: 'Ton appareil n’a pas assez de mémoire, ou le fichier est abîmé.',
        fix: 'Essaie une image plus petite, par exemple une capture d’écran de ta photo.'
      },
      adulte: {
        what: 'Cette grande image n’a pas pu être ouverte.',
        why: 'L’appareil n’a pas assez de mémoire pour la lire, ou le fichier est abîmé.',
        fix: 'Choisissez une image plus petite, par exemple une capture d’écran de la photo.'
      },
      senior: {
        what: 'Cette grande photo ne s’ouvre pas.',
        why: 'Vous n’y êtes pour rien : elle est trop lourde pour l’appareil, ou le fichier est abîmé.',
        fix: 'Choisissez une photo plus petite, ou essayez avec l’image d’exemple.'
      }
    },
    analysis: {
      enfant: { what: 'L’appli n’a pas réussi à préparer ton image.', why: 'Ton appareil est peut-être trop occupé.', fix: 'Essaie une autre photo, ou commence quand même.' },
      ado: {
        what: 'Impossible de préparer cette image.',
        why: 'Ton appareil manque peut-être de mémoire.',
        fix: 'Essaie une autre photo, ou commence la leçon quand même.'
      },
      adulte: {
        what: 'Cette image n’a pas pu être préparée.',
        why: 'L’appareil manque peut-être de mémoire.',
        fix: 'Choisissez une autre photo, ou commencez la leçon quand même.'
      },
      senior: {
        what: 'Cette image n’a pas pu être préparée.',
        why: 'Vous n’y êtes pour rien : l’appareil manque peut-être de mémoire.',
        fix: 'Choisissez une autre photo, ou commencez la leçon quand même.'
      }
    },
    shape: {
      enfant: { what: 'Cette image ne va pas.', why: 'Elle est trop petite, ou trop longue.', fix: 'Choisis une autre photo.' },
      ado: {
        what: 'Impossible de dessiner à partir de cette image.',
        why: 'Elle est trop petite, ou trop longue et étroite pour la grille.',
        fix: 'Essaie une autre photo.'
      },
      adulte: {
        what: 'Cette image ne convient pas pour une leçon.',
        why: 'Elle est trop petite, ou trop longue et étroite pour y placer la grille.',
        fix: 'Choisissez une autre photo.'
      },
      senior: {
        what: 'Cette image ne convient pas.',
        why: 'Vous n’y êtes pour rien : elle est trop petite, ou trop longue et étroite.',
        fix: 'Choisissez une autre photo, ou essayez avec l’image d’exemple.'
      }
    }
  },

  /**
   * Les termes de dessin (NIV-09) : le mot employé à chaque âge, et son explication, affichée aux adultes
   * et aux seniors à la sous-étape où il apparaît d'abord (SEN-03). Les textes emploient le mot tel qu'il est ici.
   */
  terms: {
    grille: {
      name: { enfant: 'Cases', t: 'Grille', v: 'Grille' },
      meaning: 'le quadrillage posé sur l’image, à recopier sur la feuille pour tout placer au bon endroit.'
    },
    proportions: {
      name: { t: 'Taille des parties', adulte: 'Proportions', senior: 'Taille des parties' },
      meaning: 'la taille de chaque partie du sujet par rapport aux autres.'
    },
    enveloppe: {
      name: { t: 'Forme d’ensemble', adulte: 'Enveloppe', senior: 'Forme d’ensemble' },
      meaning: 'la forme simple qui contient tout le sujet.'
    },
    formes: {
      name: { enfant: 'Grandes formes', ado: 'Grandes masses', v: 'Grandes formes' },
      meaning: 'les grandes taches claires et foncées de l’image, sans les détails.'
    },
    contours: {
      name: { enfant: 'Traits', t: 'Contours', v: 'Contours' },
      meaning: 'les traits qui bordent les formes.'
    },
    hachures: {
      name: { enfant: 'Traits serrés', ado: 'Hachures', adulte: 'Hachures', senior: 'Traits serrés' },
      meaning: 'des traits serrés, côte à côte, qui donnent un gris.'
    },
    valeurs: {
      name: { enfant: 'Clair et foncé', ado: 'Valeurs', adulte: 'Valeurs', senior: 'Tons' },
      meaning: 'les degrés de clarté d’une image, du blanc au noir.'
    },
    demiteinte: {
      name: { enfant: 'Gris', t: 'Demi-teinte', v: 'Demi-teinte' },
      meaning: 'un gris entre la lumière et l’ombre.'
    }
  },

  /** Les noms des tons de l'échelle de gris, du plus clair au plus foncé, selon leur nombre (NIV-07). Les enfants en ont toujours 3. */
  scale: {
    3: { enfant: ['Clair', 'Gris', 'Foncé'], t: ['Lumière', 'Demi-teinte', 'Ombre'], v: ['Lumière', 'Demi-teinte', 'Ombre'] },
    4: {
      t: ['Lumière', 'Demi-teinte claire', 'Demi-teinte foncée', 'Ombre'],
      v: ['Lumière', 'Demi-teinte claire', 'Demi-teinte foncée', 'Ombre']
    },
    5: {
      t: ['Lumière', 'Gris clair', 'Gris moyen', 'Gris foncé', 'Noir'],
      v: ['Lumière', 'Gris clair', 'Gris moyen', 'Gris foncé', 'Noir']
    }
  },

  /** Les niveaux de complexité (CPX-02) et leur conseil (CPX-03) : ils décrivent l'image, jamais la personne ni son dessin (CPX-07). */
  complexity: {
    simple: {
      name: 'Simple',
      about: { enfant: 'Cette image a peu de détails.', t: 'Peu de détails, et des formes faciles à repérer.', v: 'Peu de détails, et des formes faciles à repérer.' }
    },
    medium: {
      name: 'Moyen',
      about: { enfant: 'Cette image a quelques détails.', t: 'Quelques détails, et des formes qui se distinguent bien.', v: 'Quelques détails, et des formes qui se distinguent bien.' },
      advice: 'Elle se dessine bien telle quelle.',
      finer: {
        enfant: 'Sur une feuille {sheet}, tu auras des cases plus petites. Elles aident pour les détails.',
        t: 'Sur une feuille {sheet}, les cases à tracer seront un peu plus petites, pour bien placer les détails.',
        v: 'Sur une feuille {sheet}, les cases à tracer seront un peu plus petites, pour bien placer les détails.'
      }
    },
    busy: {
      name: 'Chargé',
      about: { enfant: 'Cette image a beaucoup de détails.', t: 'Beaucoup de détails, sur une grande partie de l’image.', v: 'Beaucoup de détails, sur une grande partie de l’image.' },
      advice: {
        enfant: 'Une seule partie sera plus facile. Ou prends une image plus simple !',
        t: 'Une partie de l’image sera plus facile à dessiner : garde seulement ton sujet.',
        v: 'Une partie de l’image sera plus facile à dessiner : gardez seulement votre sujet.'
      }
    },
    crowded: {
      name: 'Très chargé',
      about: { enfant: 'Cette image a des détails presque partout.', t: 'Des détails presque partout, et peu d’endroits calmes.', v: 'Des détails presque partout, et peu d’endroits calmes.' },
      advice: {
        enfant: 'Tout dessiner serait très long. Garde une partie, ou prends une image plus simple !',
        t: 'La dessiner en entier serait décourageant. Garde plutôt une partie, comme un visage ou un objet.',
        v: 'La dessiner en entier serait décourageant. Gardez plutôt une partie, comme un visage ou un objet.'
      }
    }
  },

  /** Les crayons du guide et leur usage (NIV-08). Seules les duretés sont nommées, jamais une marque (NIV-15). */
  pencils: {
    '2H': { enfant: 'Très dur. Son trait est tout pâle.', t: 'Très dur, trait pâle. Pour la grille, sans appuyer : il peut creuser le papier.', v: 'Très dur, trait pâle. Pour la grille, sans appuyer : il peut creuser le papier.' },
    H: { enfant: 'Dur. Il fait des traits fins et clairs.', t: 'Dur, trait fin et clair. Pour la grille et les premiers traits.', v: 'Dur, trait fin et clair. Pour la grille et les premiers traits.' },
    HB: { enfant: 'Ni dur ni tendre. Il sait tout faire !', t: 'Ni dur ni tendre : il sait tout faire. Pour les traits et les gris clairs.', v: 'Ni dur ni tendre : il sait tout faire. Pour les traits et les gris clairs.' },
    B: { enfant: 'Un peu tendre. Son trait est plus foncé.', t: 'Un peu tendre. Pour les traits plus appuyés et les gris moyens.', v: 'Un peu tendre. Pour les traits plus appuyés et les gris moyens.' },
    '2B': { enfant: 'Tendre. Il fait de jolis gris.', t: 'Tendre. Pour les gris moyens, en couches légères.', v: 'Tendre. Pour les gris moyens, en couches légères.' },
    '4B': { enfant: 'Très tendre. Il est bien foncé, mais il salit les doigts.', t: 'Très tendre. Pour les ombres. Il s’étale vite : glisse une feuille sous ta main.', v: 'Très tendre. Pour les ombres. Il s’étale vite : glissez une feuille sous votre main.' },
    '6B': { enfant: 'Le plus tendre. Il fait du noir.', t: 'Le plus tendre des sept. Pour les creux les plus sombres seulement.', v: 'Le plus tendre des sept. Pour les creux les plus sombres seulement.' }
  },

  /** Avec un seul crayon, la pression et les couches d'un gris, du plus léger au plus appuyé (NIV-14). */
  touches: {
    light: { t: 'Effleure la feuille, en une seule couche.', v: 'Effleurez la feuille, en une seule couche.' },
    double: { enfant: 'Appuie tout doucement, en deux couches.', t: 'Appuie peu, en deux couches.', v: 'Appuyez peu, en deux couches.' },
    medium: { t: 'Appuie un peu plus, et ajoute une couche.', v: 'Appuyez un peu plus, et ajoutez une couche.' },
    firm: { t: 'Appuie moyennement, et ajoute deux couches.', v: 'Appuyez moyennement, et ajoutez deux couches.' },
    strong: { enfant: 'Appuie plus fort, en plusieurs couches.', t: 'Appuie fort, en plusieurs couches, sans écraser le papier.', v: 'Appuyez fort, en plusieurs couches, sans écraser le papier.' }
  },

  /** Les quantités, une forme par catégorie d'`Intl.PluralRules` ; `other` est la forme par défaut. */
  plurals: {
    minutes: { one: '{n} minute', other: '{n} minutes' },
    columns: { one: '{n} colonne', other: '{n} colonnes' },
    rows: { one: '{n} ligne', other: '{n} lignes' },
    cells: { one: '{n} case', other: '{n} cases' },
    tips: { one: 'Voir {n} autre conseil', other: 'Voir {n} autres conseils' },
    kept: { one: '{n} fichier gardé', other: '{n} fichiers gardés' },
    drawings: { one: '{n} dessin', other: '{n} dessins' },
    already: { one: '{n} dessin était déjà là.', other: '{n} dessins étaient déjà là.' },
    missed: { one: '{n} dessin ne s’ouvre plus et n’y est pas.', other: '{n} dessins ne s’ouvrent plus et n’y sont pas.' }
  },

  /** Les tranches d'âge. */
  ages: {
    enfant: { label: 'Enfant', sub: '6 à 10 ans' },
    ado: { label: 'Ado', sub: '11 à 17 ans' },
    adulte: { label: 'Adulte', sub: '18 ans et plus' },
    senior: { label: 'Senior', sub: 'Grands textes, à votre rythme' }
  },

  /** Les parcours proposés aux seniors (ETA-18). */
  courses: {
    long: { label: 'Complet', sub: 'Cinq étapes, au crayon gris' },
    court: { label: 'Court', sub: 'Trois étapes simples, en couleurs' }
  },

  /** Les noms proposés pour une zone (ZON-08). */
  zoneNames: ['Visage', 'Personnage', 'Animal', 'Objet', 'Décor', 'Ciel', 'Sol'],

  /** Ce que montre l'image (PRJ-19). */
  kinds: {
    photo: { label: 'Photo', sub: 'Un animal, un objet, un paysage' },
    dessin: { label: 'Dessin', sub: 'Un manga, une BD, un dessin animé' }
  },

  /** Les feuilles proposées (PRJ-06). */
  sheets: {
    A5: { label: 'A5', sub: 'Petite : 14,8\u00a0×\u00a021\u00a0cm' },
    A4: { label: 'A4', sub: 'La plus courante : 21\u00a0×\u00a029,7\u00a0cm' },
    A3: { label: 'A3', sub: 'Grande : 29,7\u00a0×\u00a042\u00a0cm' }
  },

  /** Les niveaux d'expérience. */
  exps: {
    debutant: { label: 'Jamais ou presque', sub: 'Toutes les aides' },
    unpeu: { label: 'Un peu', sub: 'Les aides principales' },
    alaise: { label: 'À l’aise', sub: 'Le minimum, à activer au besoin' }
  },

  /** Les étapes de la barre, dans les deux parcours. */
  steps: {
    placer: 'Placer', traits: 'Traits importants', ombres: 'Ombres', affiner: 'Affiner', nuancer: 'Nuancer',
    formes: 'Les grandes formes', dessin: 'Les traits', couleurs: 'Les couleurs'
  },

  /**
   * Chaque sous-étape (ETA-17) : titre, geste, pourquoi, un à trois conseils (« Si ça coince » : le problème, puis la réparation,
   * ERR-02) et contrôle. `stuckOne` : les conseils pour qui n'a qu'un crayon (NIV-14). Sans titre : le nom du ton à poser. Le parcours long est pour les ados et plus ; le court, pour les
   * enfants et les seniors.
   */
  subs: {
    // Parcours long
    grille: {
      title: 'La grille',
      act: {
        t: 'Trace sur ta feuille la même grille qu’à l’écran, à peine visible, avec ses lettres et ses numéros.',
        v: 'Tracez sur la feuille la même grille qu’à l’écran, à peine visible, avec ses lettres et ses numéros.'
      },
      why: {
        t: 'Tu ne copies plus « un chat », tu copies ce qu’il y a dans la case B2 : c’est bien plus facile.',
        adulte: 'La grille aide à respecter les proportions, difficiles à juger à l’œil : chaque case sert de repère.',
        senior: 'On regarde une seule case à la fois : c’est plus simple et plus reposant.'
      },
      stuck: [
        { t: 'Une case est plus grande que les autres ? Mesure-les à la règle : une seule erreur décale tout.', v: 'Une case est plus grande que les autres ? Mesurez-les à la règle : une seule erreur décale tout.' },
        { t: 'Le trait est trop foncé ? Tiens ton crayon loin de la pointe : la grille sera gommée.', v: 'Le trait est trop foncé ? Tenez le crayon loin de la pointe : la grille sera gommée.' }
      ],
      check: 'Les cases ont-elles toutes la même taille ?'
    },
    reperes: {
      title: { t: 'Les points et la forme d’ensemble', adulte: 'Les repères et l’enveloppe', senior: 'Les points et la forme d’ensemble' },
      act: {
        t: 'Pose les points bleus sur les lignes de ta grille, puis relie-les par des lignes droites.',
        v: 'Posez les points bleus sur les lignes de la grille, puis reliez-les par des lignes droites.'
      },
      why: 'Quelques points bien placés suffisent pour que tout le reste tombe au bon endroit.',
      stuck: [
        { t: 'Un point est difficile à placer ? Trouve sa case, puis regarde s’il est au milieu ou plus près d’un coin.', v: 'Un point est difficile à placer ? Trouvez sa case, puis regardez s’il est au milieu ou plus près d’un coin.' },
        { t: 'Il n’y a aucun point ? Cette image n’a pas de limite assez nette : passe à la suite.', v: 'Il n’y a aucun point ? Cette image n’a pas de limite assez nette : passez à la suite.' }
      ],
      check: 'Chaque point est-il sur la bonne ligne de la grille ?'
    },
    contours: {
      title: 'Les formes',
      act: {
        t: 'Suis les traits violets : arrondis tes lignes droites et sépare les éléments qui se touchent.',
        v: 'Suivez les traits violets : arrondissez vos lignes droites et séparez les éléments qui se touchent.'
      },
      why: {
        t: 'Si les grandes masses sont bien placées, le dessin sera juste. Si elles sont fausses, aucun détail ne le sauvera.',
        adulte: 'Des contours justes pour les grandes formes d’abord : les détails trouveront ensuite leur place.',
        senior: 'Commencer par les grandes formes rend la suite plus facile : les détails trouveront leur place.'
      },
      stuck: [
        { t: 'Il y a trop de traits ? Baisse « Détails », sous l’image : il en reste moins.', v: 'Il y a trop de traits ? Baissez « Détails », sous l’image : il en reste moins.' },
        { t: 'Tu dessines ce que tu sais, pas ce que tu vois ? Touche « À l’envers » et retourne ta feuille.', v: 'Vous dessinez ce que vous savez, pas ce que vous voyez ? Touchez « À l’envers » et retournez la feuille.' }
      ],
      check: 'Chaque élément a-t-il sa propre forme ?'
    },
    traits: {
      title: 'Les traits importants',
      act: { t: 'Ajoute les bords droits violets, du plus long au plus court.', v: 'Ajoutez les bords droits violets, du plus long au plus court.' },
      why: 'Un toit, un mur ou un poteau bien droit donne tout de suite de la solidité au dessin.',
      stuck: [
        { t: 'Ton trait penche ? Marque ses deux bouts, regarde celui d’arrivée, puis trace d’un seul geste.', v: 'Le trait penche ? Marquez ses deux bouts, regardez celui d’arrivée, puis tracez d’un seul geste.' },
        { t: 'Rien n’est violet ? Cette image n’a pas de grand bord droit : passe à la suite.', v: 'Rien n’est violet ? Cette image n’a pas de grand bord droit : passez à la suite.' }
      ],
      check: 'Devine-t-on déjà le sujet ?'
    },
    carte: {
      title: 'La carte des ombres',
      act: { t: 'Entoure en pointillé les parties sombres, comme les lignes bleues.', v: 'Entourez en pointillé les parties sombres, comme les lignes bleues.' },
      why: {
        t: 'Tu sauras où foncer avant de prendre un risque.',
        adulte: 'Vous séparez les valeurs claires des valeurs foncées avant de prendre un risque.',
        senior: 'Vous saurez où foncer avant de prendre un risque.'
      },
      stuck: [
        { t: 'Tu hésites ? Plisse les yeux : les détails disparaissent, les ombres restent.', v: 'Vous hésitez ? Plissez les yeux : les détails disparaissent, les ombres restent.' },
        { t: 'La grille se voit trop ? Éclaircis-la à la gomme maintenant : le gris la fixerait.', v: 'La grille se voit trop ? Éclaircissez-la à la gomme maintenant : le gris la fixerait.' }
      ],
      check: 'Les mêmes parties ressortent-elles, yeux plissés ?'
    },
    clair: {
      act: {
        t: 'Couvre de hachures légères tout ce qui n’est pas blanc sur l’image.',
        adulte: 'Couvrez de hachures légères tout ce qui n’est pas blanc sur l’image.',
        senior: 'Couvrez de traits serrés et légers tout ce qui n’est pas blanc sur l’image.'
      },
      why: 'Le blanc du papier fait la lumière, et il est difficile à retrouver une fois couvert.',
      stuck: [
        { t: 'Ton gris est irrégulier ? Repasse sans appuyer, toujours dans le même sens.', v: 'Le gris est irrégulier ? Repassez sans appuyer, toujours dans le même sens.' },
        { t: 'Tu as couvert un blanc ? Tapote-le avec la gomme, sans frotter.', v: 'Un blanc est couvert ? Tapotez-le avec la gomme, sans frotter.' }
      ],
      check: 'Les blancs du papier sont-ils préservés ?'
    },
    moyen: {
      act: { t: 'Repasse sur tout ce qui est moyen ou foncé.', v: 'Repassez sur tout ce qui est moyen ou foncé.' },
      why: 'Plusieurs couches légères valent mieux qu’une seule appuyée : foncer reste facile, éclaircir l’est moins.',
      stuck: [
        { t: 'Tes deux gris se ressemblent ? Ajoute une couche, ou prends un crayon plus gras.', v: 'Les deux gris se ressemblent ? Ajoutez une couche, ou prenez un crayon plus gras.' }
      ],
      stuckOne: [
        { t: 'Tes deux gris se ressemblent ? Ajoute une couche sur le plus foncé des deux.', v: 'Les deux gris se ressemblent ? Ajoutez une couche sur le plus foncé des deux.' }
      ],
      check: 'Le blanc, le gris clair et le gris moyen se distinguent-ils ?'
    },
    fonce: {
      act: { t: 'Repasse à l’intérieur de la carte des ombres, jusqu’aux pointillés.', v: 'Repassez à l’intérieur de la carte des ombres, jusqu’aux pointillés.' },
      why: 'C’est l’écart entre le clair et le foncé qui détache les éléments.',
      stuck: [
        { t: 'Le papier brille et ne prend plus le crayon ? Arrête d’appuyer : prends un crayon plus gras.', v: 'Le papier brille et ne prend plus le crayon ? N’appuyez plus : prenez un crayon plus gras.' },
        { t: 'Tu as dépassé les pointillés ? Reprends le bord avec un coin de gomme.', v: 'Le gris dépasse les pointillés ? Reprenez le bord avec un coin de gomme.' }
      ],
      stuckOne: [
        { t: 'Le papier brille et ne prend plus le crayon ? Arrête d’appuyer : éclaircis plutôt les gris voisins à la gomme.', v: 'Le papier brille et ne prend plus le crayon ? N’appuyez plus : éclaircissez plutôt les gris voisins à la gomme.' },
        { t: 'Tu as dépassé les pointillés ? Reprends le bord avec un coin de gomme.', v: 'Le gris dépasse les pointillés ? Reprenez le bord avec un coin de gomme.' }
      ],
      check: 'Les éléments voisins se détachent-ils ?'
    },
    noir: {
      act: { t: 'Appuie seulement dans les creux les plus sombres.', v: 'Appuyez seulement dans les creux les plus sombres.' },
      why: 'Quelques touches très foncées donnent de la profondeur à tout le reste.',
      stuck: [
        { t: 'Tout devient noir ? Tapote avec la gomme et garde le plus foncé pour les creux.', v: 'Tout devient noir ? Tapotez avec la gomme et gardez le plus foncé pour les creux.' },
        { t: 'Aucune zone n’est aussi foncée ? Ton image est claire : passe à la suite.', v: 'Aucune zone n’est aussi foncée ? Votre image est claire : passez à la suite.' }
      ],
      check: 'Le plus foncé reste-t-il rare ?'
    },
    affiner: {
      title: 'Affiner',
      act: {
        t: 'Découpe le bord des ombres comme sur l’image, et ouvre les lumières à la gomme.',
        v: 'Découpez le bord des ombres comme sur l’image, et ouvrez les lumières à la gomme.'
      },
      why: 'C’est la forme exacte des ombres qui fait reconnaître le sujet.',
      stuck: [
        { t: 'Tu ne sais pas où commencer ? Choisis une case et compare-la à la même case de l’image.', v: 'Vous ne savez pas où commencer ? Choisissez une case et comparez-la à la même case de l’image.' },
        { t: 'La gomme étale le gris ? Nettoie-la sur un papier, puis tapote au lieu de frotter.', v: 'La gomme étale le gris ? Nettoyez-la sur un papier, puis tapotez au lieu de frotter.' }
      ],
      check: 'De loin, le dessin ressemble-t-il au modèle ?'
    },
    fondre: {
      title: 'Fondre les gris',
      act: { t: 'Adoucis la marche entre deux gris d’une même forme, sans franchir son bord.', v: 'Adoucissez la marche entre deux gris d’une même forme, sans franchir son bord.' },
      why: 'Sur une surface ronde, la lumière baisse peu à peu, sans marche.',
      stuck: [
        { t: 'La marche se voit encore ? Repasse dessus en petits cercles, sans appuyer.', v: 'La marche se voit encore ? Repassez dessus en petits cercles, sans appuyer.' },
        { t: 'Le gris sort de la forme ? Redessine le bord avec un coin de gomme.', v: 'Le gris sort de la forme ? Redessinez le bord avec un coin de gomme.' }
      ],
      check: 'Les marches entre les gris ont-elles disparu ?'
    },
    modeler: {
      title: 'Modeler',
      act: {
        t: 'Fonce les zones bleues en couches légères. Éclaircis les zones orange à la gomme.',
        v: 'Foncez les zones bleues en couches légères. Éclaircissez les zones orange à la gomme.'
      },
      why: 'Les grandes ombres donnent le volume, bien avant les détails.',
      stuck: [
        { t: 'Tu veux voir le résultat à obtenir ? Touche « Carte d’aide » pour la cacher.', v: 'Vous voulez voir le résultat à obtenir ? Touchez « Carte d’aide » pour la cacher.' },
        { t: 'Une zone devient trop foncée ? Tapote-la avec la gomme, puis reprends plus léger.', v: 'Une zone devient trop foncée ? Tapotez-la avec la gomme, puis reprenez plus léger.' }
      ],
      check: 'De loin, voit-on le côté clair et le côté sombre ?'
    },
    taches: {
      title: 'Les petites ombres',
      act: { t: 'Pose les petites ombres violettes avec une mine arrondie, sans appuyer.', v: 'Posez les petites ombres violettes avec une mine arrondie, sans appuyer.' },
      why: 'Ces taches donnent leur forme aux yeux, aux plis et aux feuilles, avant les traits fins.',
      stuck: [
        { t: 'Il y a trop de taches ? Pose les plus grandes, près de ton sujet, et laisse les autres.', v: 'Il y a trop de taches ? Posez les plus grandes, près du sujet, et laissez les autres.' },
        { t: 'Tu veux voir le résultat à obtenir ? Touche « Carte d’aide » pour cacher le violet.', v: 'Vous voulez voir le résultat à obtenir ? Touchez « Carte d’aide » pour cacher le violet.' }
      ],
      check: 'Yeux plissés, chaque forme se reconnaît-elle ?'
    },
    details: {
      title: 'Les petits traits',
      act: { t: 'Taille ton crayon, puis ajoute les petits traits violets, une case à la fois.', v: 'Taillez votre crayon, puis ajoutez les petits traits violets, une case à la fois.' },
      why: 'Quelques traits fins suffisent : l’œil imagine le reste.',
      stuck: [
        { t: 'Tu copies chaque poil ou chaque feuille ? Fais les plus longs, et laisse le reste.', v: 'Vous copiez chaque poil ou chaque feuille ? Faites les plus longs, et laissez le reste.' },
        { t: 'Rien n’est violet dans la case ? Elle est déjà finie : passe à la suivante.', v: 'Rien n’est violet dans la case ? Elle est déjà finie : passez à la suivante.' },
        { t: 'Tu te perds dans l’image ? Touche « Case par case », sous l’image, et cache le reste de ton dessin.', v: 'Vous vous perdez dans l’image ? Touchez « Case par case », sous l’image, et cachez le reste du dessin.' }
      ],
      check: 'Les petits traits suivent-ils la forme ?'
    },
    accents: {
      title: 'Les lumières et les accents',
      act: {
        t: 'Ouvre les lumières orange avec un coin de gomme, puis appuie sur les derniers noirs, en violet.',
        v: 'Ouvrez les lumières orange avec un coin de gomme, puis appuyez sur les derniers noirs, en violet.'
      },
      why: 'Le regard va là où le clair touche le foncé.',
      stuck: [
        { t: 'Il y a trop de lumières ? Choisis les plus claires, sur ton sujet : elles suffisent.', v: 'Il y a trop de lumières ? Choisissez les plus claires, sur le sujet : elles suffisent.' },
        { t: 'Tu ne sais pas quand t’arrêter ? Recule de trois pas : si rien ne te gêne, c’est fini.', v: 'Vous ne savez pas quand vous arrêter ? Reculez de trois pas : si rien ne vous gêne, c’est fini.' }
      ],
      check: 'Le regard va-t-il d’abord vers le sujet ?'
    },

    // Parcours long, pour un dessin : à la place des traits importants, d'« Affiner » et des cinq derniers paliers
    encrage: {
      title: 'Les lignes d’encre',
      act: {
        t: 'Repasse d’un trait net sur les lignes d’encre, en violet ici. Ajoute ensuite les limites entre deux couleurs.',
        v: 'Repassez d’un trait net sur les lignes d’encre, en violet ici. Ajoutez ensuite les limites entre deux couleurs.'
      },
      why: 'Les lignes d’encre portent tout le dessin : bien placées, elles font déjà reconnaître le sujet.',
      stuck: [
        { t: 'Ton trait tremble ? Va plus vite, en bougeant tout le bras et pas seulement les doigts.', v: 'Le trait tremble ? Allez plus vite, en bougeant tout le bras et pas seulement les doigts.' },
        { t: 'Il y a trop de lignes ? Baisse « Détails », sous l’image : les plus longues restent.', v: 'Il y a trop de lignes ? Baissez « Détails », sous l’image : les plus longues restent.' }
      ],
      check: 'Reconnaît-on déjà le sujet ?'
    },
    petits: {
      title: 'Affiner',
      act: {
        t: 'Ajoute les petits traits violets, puis reprends le bord des ombres comme sur l’image.',
        v: 'Ajoutez les petits traits violets, puis reprenez le bord des ombres comme sur l’image.'
      },
      why: 'Les petits traits des yeux, des mains et des plis donnent son expression au dessin.',
      stuck: [
        { t: 'Tu te perds dans les petits traits ? Choisis une case et termine-la avant la suivante.', v: 'Vous vous perdez dans les petits traits ? Choisissez une case et terminez-la avant la suivante.' },
        { t: 'Rien n’est violet ? L’image n’a pas de petits traits : reprends seulement le bord des ombres.', v: 'Rien n’est violet ? L’image n’a pas de petits traits : reprenez seulement le bord des ombres.' }
      ],
      check: 'De loin, le dessin ressemble-t-il au modèle ?'
    },
    textures: {
      title: 'Les textures',
      act: { t: 'Suggère les feuilles, l’herbe ou les poils par de petits traits.', v: 'Suggérez les feuilles, l’herbe ou les poils par de petits traits.' },
      why: 'Quelques traits suffisent : l’œil imagine le reste.',
      stuck: [
        { t: 'Tu copies chaque feuille ? Fais-en quelques-unes au bord des ombres, et laisse le reste.', v: 'Vous copiez chaque feuille ? Faites-en quelques-unes au bord des ombres, et laissez le reste.' },
        { t: 'Presque rien ne change sur l’image ? Ton sujet est lisse : passe à la suite.', v: 'Presque rien ne change sur l’image ? Votre sujet est lisse : passez à la suite.' }
      ],
      check: 'Les petits traits suivent-ils la forme ?'
    },
    nuances: {
      title: 'Les nuances',
      act: {
        t: 'Adoucis le passage entre deux gris là où le modèle est doux. Garde un bord net là où il est net.',
        v: 'Adoucissez le passage entre deux gris là où le modèle est doux. Gardez un bord net là où il est net.'
      },
      why: 'Une ombre au bord net est un choix de l’artiste : elle compte autant qu’une ombre douce.',
      stuck: [
        { t: 'Tu ne sais pas où adoucir ? Compare une case à la même case du modèle.', v: 'Vous ne savez pas où adoucir ? Comparez une case à la même case du modèle.' },
        { t: 'Rien n’est doux sur le modèle ? Ses couleurs sont unies : égalise seulement tes gris.', v: 'Rien n’est doux sur le modèle ? Ses couleurs sont unies : égalisez seulement vos gris.' }
      ],
      check: 'Côte à côte, le dessin et le modèle ont-ils les mêmes gris ?'
    },

    // Parcours court
    cases: {
      title: { enfant: 'Les cases', senior: 'La grille' },
      act: {
        enfant: 'Trace les mêmes cases que sur l’écran. Appuie tout doucement.',
        senior: 'Prenez une règle et tracez légèrement la même grille qu’à l’écran, avec ses lettres et ses numéros.'
      },
      why: { enfant: 'Les cases t’aident à tout mettre au bon endroit.', senior: 'On regarde une seule case à la fois : c’est plus simple et plus reposant.' },
      stuck: [
        { enfant: 'Tes cases sont de travers ? Prends une règle et recommence.', senior: 'Un trait n’est pas droit ? Ce n’est pas grave : la grille sera gommée.' }
      ],
      check: 'Les cases ont-elles toutes la même taille ?'
    },
    points: {
      title: 'Les points à relier',
      act: {
        enfant: 'Pose les points bleus dans tes cases. Relie-les comme sur l’image.',
        senior: 'Posez les points bleus dans les cases, en suivant les numéros. Reliez-les ensuite comme sur l’image.'
      },
      why: { enfant: 'Avec quelques points, ton dessin a déjà la bonne taille.', senior: 'Quelques points bien placés, et le reste du dessin tombe au bon endroit.' },
      stuck: [
        { enfant: 'Tu as perdu un point ? Cherche sa case, puis son numéro.', senior: 'Un point est difficile à placer ? Trouvez sa case, puis le coin le plus proche.' },
        { enfant: 'Il n’y a aucun point ? Passe à la suite.', senior: 'Il n’y a aucun point ? Cette image n’a pas de limite assez nette : passez à la suite.' }
      ],
      check: 'Chaque point est-il dans la bonne case ?'
    },
    tour: {
      title: 'Le tour des formes',
      act: {
        enfant: 'Dessine le bord des grosses taches. Arrondis tes lignes droites.',
        senior: 'Dessinez le bord des grandes taches de l’image, en arrondissant vos lignes droites.'
      },
      why: { enfant: 'Les artistes commencent toujours par les grandes formes.', senior: 'Commencer par les grandes formes rend la suite plus facile.' },
      stuck: [
        { enfant: 'Tu vois trop de choses ? Plisse les yeux.', senior: 'Vous voyez trop de détails ? Plissez les yeux : il ne reste que les grandes taches.' }
      ],
      check: 'Les grosses taches ont-elles chacune leur bord ?'
    },
    dessin: {
      title: 'Les traits',
      act: {
        enfant: 'Regarde une case de l’image. Ajoute ses traits violets dans ta case.',
        senior: 'Regardez une seule case à la fois, et ajoutez ses traits violets au même endroit.'
      },
      why: { enfant: 'Un œil, c’est juste des lignes et des ronds !', senior: 'Case par case, le dessin se construit sans effort de mémoire.' },
      stuck: [
        { enfant: 'C’est dur à copier ? Mets l’image à l’envers, ça aide vraiment !', senior: 'Une ligne est difficile ? Repérez où elle entre dans la case et où elle en sort, puis reliez.' },
        { enfant: 'Il y a trop de traits ? Baisse « Détails ».', senior: 'Il y a trop de traits ? Baissez « Détails », sous l’image.' }
      ],
      check: 'Devine-t-on déjà le sujet ?'
    },
    claires: {
      title: 'Les couleurs claires',
      act: {
        enfant: 'Gomme tes cases. Colorie seulement ce qui est clair.',
        senior: 'Gommez doucement la grille, puis coloriez seulement les parties claires.'
      },
      why: { enfant: 'Le foncé cache le clair, mais pas l’inverse.', senior: 'Une couleur foncée couvre une couleur claire, mais pas l’inverse.' },
      stuck: [
        { enfant: 'Tu as débordé ? Le foncé le cachera.', senior: 'La couleur dépasse un peu ? Le foncé la cachera à la prochaine étape.' }
      ],
      check: 'Les parties foncées sont-elles encore blanches ?'
    },
    foncees: {
      title: 'Les couleurs foncées',
      act: {
        enfant: 'Colorie ce qui est foncé. Garde les vraies couleurs, ou invente !',
        senior: 'Coloriez les parties foncées, en couches légères. Gardez les couleurs de la photo, ou choisissez les vôtres.'
      },
      why: { enfant: 'Un chat bleu, c’est très joli aussi !', senior: 'Le foncé fait ressortir les couleurs claires.' },
      stuck: [
        { enfant: 'Ta couleur est trop pâle ? Repasse une deuxième fois.', senior: 'La couleur est trop pâle ? Repassez une deuxième fois, sans appuyer.' }
      ],
      check: { enfant: 'Ton dessin te plaît-il ?', senior: 'Le dessin vous plaît-il ?' }
    }
  },

  /** Les exemples dessinés : leur description pour les lecteurs d'écran, et les mots écrits dedans. */
  examples: {
    echauffement: { label: 'Quatre lignes qui relient des points, puis quatre ovales entre deux lignes' },
    grille: { label: 'Une grille de 3 cases sur 3, avec lettres et numéros, et une forme placée dedans' },
    points: { label: 'Des points reliés par des lignes droites, sur une grille' },
    formes: { label: 'Une poire faite de deux ronds, dans un cadre en pointillés' },
    traits: { label: 'Des traits légers et hésitants, puis un seul trait appuyé', light: 'd’abord léger…', firm: '…puis un trait sûr' },
    carte: { label: 'Une boule dont la partie sombre est entourée en pointillé' },
    tons: { label: 'Une boule ombrée jusqu’au gris à poser, avec une pastille par gris' },
    lumiere: { label: 'Une boule ombrée, avec une lumière ouverte à la gomme et un creux très foncé' },
    textures: { label: 'Des touffes de petits traits qui suivent une colline' },
    fondre: { label: 'Deux gris séparés par une marche, puis les mêmes gris fondus' },
    modeler: { label: 'Une boule avec des rayures bleues où foncer et des points orange où éclaircir' },
    taches: { label: 'Un visage simple, avec de petites ombres violettes sur les yeux, le nez et la bouche' },
    details: { label: 'Une grille dont une seule case reçoit de petits traits violets' },
    couleurs: { label: 'Des taches de couleur et un crayon' }
  },

  /** Les étapes d'installation, par type d'appareil et par ton. */
  install: {
    ios: {
      t: [
        'Dans Safari, touche <b>Partager</b>, le carré avec une flèche.',
        'Fais défiler et touche <b>Sur l’écran d’accueil</b>.',
        'Touche <b>Ajouter</b>, en haut à droite.'
      ],
      v: [
        'Dans Safari, touchez le bouton <b>Partager</b> (un carré avec une flèche vers le haut).',
        'Faites défiler et touchez <b>Sur l’écran d’accueil</b>.',
        'Touchez <b>Ajouter</b>, en haut à droite.'
      ]
    },
    android: {
      t: [
        'Touche le menu <b>⋮</b>, en haut à droite.',
        'Touche <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>.',
        'Confirme avec <b>Installer</b>.'
      ],
      v: [
        'Touchez le menu <b>⋮</b>, en haut à droite.',
        'Touchez <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>.',
        'Confirmez avec <b>Installer</b>.'
      ]
    },
    desktop: {
      t: [
        'Ouvre cette page dans Chrome ou Edge.',
        'Clique sur l’icône d’installation, à droite de l’adresse.',
        'Ou ouvre cette page sur ton téléphone, puis touche <b>Installer</b>.'
      ],
      v: [
        'Ouvrez cette page dans Chrome ou Edge.',
        'Cliquez sur l’icône d’installation, à droite de la barre d’adresse.',
        'Ou ouvrez cette page sur votre téléphone, puis touchez <b>Installer</b>.'
      ]
    }
  }
};
