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

    // Réglages
    levelTitle: 'Niveau',
    levelNow: 'Âge : {age}. Expérience : {exp}.',
    levelChange: 'Changer de niveau',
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
      enfant: 'L’appli retient ton âge et si tu as déjà dessiné. Elle garde aussi ses propres fichiers, pour marcher sans Internet.',
      t: 'Deux choses : ton niveau (tranche d’âge et expérience), et les fichiers de l’application, pour marcher sans connexion.',
      v: 'Deux choses : votre niveau (tranche d’âge et expérience), et les fichiers de l’application, pour fonctionner sans connexion.'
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
      enfant: 'Choisis un seul sujet, bien visible. Un animal, un fruit ou un jouet, par exemple !',
      ado: 'Un sujet net sur un fond simple : un animal, un objet, un personnage, le portrait d’un ami.',
      adulte: 'Choisissez un sujet bien éclairé sur un fond simple : un objet, un paysage, un portrait. Un fond chargé donne des traits confus.',
      senior: 'Une fleur, un paysage, une photo de famille. Un sujet simple, sur un fond uni, donne le meilleur résultat.'
    },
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

    // Rendu final
    goalTitle: 'Le dessin à atteindre',
    goalText: {
      enfant: 'Voici un modèle pour t’aider. Ton dessin sera différent, et c’est très bien\u00a0!',
      ado: 'C’est un modèle à viser, pas le résultat promis. Ton dessin sera différent, et c’est normal : il aura ton style.',
      adulte: 'C’est un modèle à viser, pas le résultat promis. Il montre où mènent les étapes ; votre dessin aura son propre caractère.',
      senior: 'C’est un modèle pour vous guider, pas le résultat promis. Votre dessin sera différent, et c’est très bien ainsi. Avancez à votre rythme.'
    },
    goalLabel: { t: 'Ta photo, comme dessinée au crayon : le modèle à viser', v: 'Votre photo, comme dessinée au crayon : le modèle à viser' },
    goalStart: 'Commencer',
    goalEnlarge: 'Agrandir',
    goalClose: 'Fermer',

    // Leçon
    stepsLabel: 'Étapes',
    stepCount: 'Étape {n} sur {total}',
    stepWhy: { enfant: '{why}', t: 'Pourquoi ? {why}', v: 'Pourquoi ? {why}' },
    stepExtra: 'Astuce : {extra}',
    stepTerm: '{name} : {meaning}',
    duration: { t: '⏱ Environ {minutes}', adulte: '⏱ Environ {minutes}, pauses comprises', senior: 'À votre rythme, sans chronomètre' },
    paperLandscape: {
      enfant: 'Pose ta feuille A4 en largeur. Trace {columns} et {rows}, en cases de {size} cm.',
      t: 'Sur une feuille A4 à l’horizontale, trace {columns} et {rows}, avec des cases de {size} cm.',
      v: 'Sur une feuille A4 à l’horizontale, tracez {columns} et {rows}, avec des cases de {size} cm.'
    },
    paperPortrait: {
      enfant: 'Pose ta feuille A4 en hauteur. Trace {columns} et {rows}, en cases de {size} cm.',
      t: 'Sur une feuille A4 à la verticale, trace {columns} et {rows}, avec des cases de {size} cm.',
      v: 'Sur une feuille A4 à la verticale, tracez {columns} et {rows}, avec des cases de {size} cm.'
    },
    viewLabel: { t: 'Ta photo, transformée pour cette étape', v: 'Votre photo, transformée pour cette étape' },
    gridButton: { enfant: 'Cases', t: 'Grille', v: 'Grille' },
    flipButton: 'À l’envers',
    originalButton: 'Photo',
    detailLabel: 'Détails',
    scaleLabel: 'Les gris de l’image, du plus clair au plus foncé',
    scaleItem: '{n}. {name}',
    toneLabel: 'Nombre de gris',
    back: 'Retour',
    otherPhoto: 'Autre photo',
    nextStep: 'Étape suivante',
    finish: 'Terminer',

    // Fin
    endTitle: { enfant: 'Bravo, tu as fini ton dessin ! 🎉', ado: 'Bien joué !', adulte: 'Dessin terminé', senior: 'C’est terminé, bravo' },
    endText: {
      enfant: 'Montre-le à quelqu’un que tu aimes. Recommence avec une autre photo quand tu veux.',
      ado: 'Prends ton dessin en photo et garde-la : dans un mois, compare avec le suivant. On progresse plus vite qu’on ne le croit.',
      adulte: 'Posez le dessin à côté de la photo, prenez du recul, et notez une chose réussie et une chose à améliorer. Dix minutes régulières valent mieux qu’une longue séance de temps en temps.',
      senior: 'Prenez le temps de regarder votre dessin. Chaque dessin est un pas de plus : recommencez quand vous en avez envie.'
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
   * et aux seniors à l'étape où il apparaît d'abord (SEN-03). Les textes emploient le mot tel qu'il est ici.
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

  /** Les quantités, une forme par catégorie d'`Intl.PluralRules` ; `other` est la forme par défaut. */
  plurals: {
    minutes: { one: '{n} minute', other: '{n} minutes' },
    columns: { one: '{n} colonne', other: '{n} colonnes' },
    rows: { one: '{n} ligne', other: '{n} lignes' },
    kept: { one: '{n} fichier gardé', other: '{n} fichiers gardés' }
  },

  /** Les tranches d'âge. */
  ages: {
    enfant: { label: 'Enfant', sub: '6 à 10 ans' },
    ado: { label: 'Ado', sub: '11 à 17 ans' },
    adulte: { label: 'Adulte', sub: '18 ans et plus' },
    senior: { label: 'Senior', sub: 'Grands textes, à votre rythme' }
  },

  /** Les niveaux d'expérience. */
  exps: {
    debutant: { label: 'Jamais ou presque', sub: 'Toutes les aides' },
    unpeu: { label: 'Un peu', sub: 'Les aides principales' },
    alaise: { label: 'À l’aise', sub: 'Le minimum, à activer au besoin' }
  },

  /** Chaque étape, par âge : titre, consigne, pourquoi, astuce (débutants). */
  steps: {
    grille: {
      ado: {
        title: 'Trace ta grille',
        tip: 'Sur ta feuille, trace au crayon léger la même grille que sur l’écran. Écris les lettres et les numéros comme ici, puis repère dans quelles cases tombent les bords de ton sujet.',
        why: 'La grille découpe un dessin difficile en petits morceaux faciles : tu ne copies plus « un chat », tu copies ce qu’il y a dans la case B2.',
        extra: 'Appuie à peine : la grille sera gommée à la fin.'
      },
      adulte: {
        title: 'Tracez la grille',
        tip: 'Avec un crayon au trait pâle (HB, ou 2H encore plus pâle), reportez sur la feuille la même grille qu’à l’écran, avec la taille de case indiquée. Notez lettres et numéros, puis marquez d’un petit trait l’endroit où le sujet touche chaque ligne.',
        why: 'La grille aide à respecter les proportions, difficiles à juger à l’œil : chaque case sert de repère de mesure.',
        extra: 'Vérifiez le nombre de cases avant de commencer : une case oubliée décale tout le dessin.'
      },
      senior: {
        title: 'Tracer la grille',
        tip: 'Prenez une règle et un crayon. Tracez légèrement sur la feuille la même grille qu’à l’écran, avec la taille de case indiquée. Écrivez les lettres et les numéros, comme sur l’image.',
        why: 'La grille aide à bien placer chaque partie du dessin. On regarde une seule case à la fois : c’est plus simple et plus reposant.',
        extra: 'Rien ne presse. Si un trait n’est pas droit, ce n’est pas grave : il sera gommé.'
      }
    },
    formes: {
      enfant: {
        title: 'Les grandes formes',
        tip: 'Dessine les grosses taches : des ronds, des carrés, des triangles. Pas de détails !',
        why: 'Les artistes commencent toujours par les grandes formes. Les petits détails viennent après.',
        extra: 'Appuie tout doucement avec ton crayon, comme une plume.'
      },
      ado: {
        title: 'Les grandes masses',
        tip: 'L’image est floutée exprès : il ne reste que les grandes taches claires et foncées. Dessine leur contour en formes simples, sans aucun détail, case par case.',
        why: 'Si les grandes masses sont bien placées, le dessin sera juste. Si elles sont fausses, aucun détail ne le sauvera.',
        extra: 'Plisse les yeux devant ta photo : tu verras la même chose qu’ici.'
      },
      adulte: {
        title: 'L’enveloppe et les grandes formes',
        tip: 'Commencez par l’enveloppe du sujet. Découpez-la ensuite en grandes formes (ovales, rectangles, triangles) en suivant les taches de l’image floutée.',
        why: 'Aller du grand au petit évite que le dessin grandisse ou rétrécisse en route. Le flou supprime les détails pour que vous voyiez des formes, pas des objets.',
        extra: 'Tenez le crayon loin de la pointe et tracez avec le coude, pas avec le poignet.'
      },
      senior: {
        title: 'Les grandes formes',
        tip: 'Regardez les grandes taches de l’image. Dessinez-les avec des formes simples : rond, ovale, rectangle. Ne cherchez pas les détails pour l’instant.',
        why: 'Commencer par le plus grand rend la suite plus facile : les détails trouveront leur place tout seuls.',
        extra: 'Un trait léger s’efface facilement. Vous avez le droit de recommencer autant que vous voulez.'
      }
    },
    contours: {
      enfant: {
        title: 'Les traits',
        tip: 'Regarde une case de l’image. Dessine les mêmes traits dans la même case de ta feuille.',
        why: 'Dessine ce que tu vois vraiment. Un œil, c’est juste des lignes et des ronds !',
        extra: 'Essaie de mettre l’image à l’envers. C’est rigolo, et ça aide vraiment !'
      },
      ado: {
        title: 'Les contours',
        tip: 'Recopie les lignes case par case. Regarde où chaque ligne entre et sort de la case, place ces points sur ta feuille, puis relie-les.',
        why: 'Ton cerveau aime remplacer ce qu’il voit par des symboles (l’œil en amande, la maison type). En suivant les lignes case par case, tu dessines ce qui est vraiment là.',
        extra: 'Bloqué ? Mets l’image à l’envers et retourne ta feuille : tu ne reconnais plus le sujet, donc tu copies mieux.'
      },
      adulte: {
        title: 'Les contours',
        tip: 'Reportez les lignes case par case : notez où chaque ligne coupe les bords de la case, puis reliez ces points. Réglez le curseur « Détails » si l’image a trop ou pas assez de traits.',
        why: 'Cette méthode aide à dessiner la forme observée, et non le symbole que l’on a appris (l’œil en amande, par exemple). Le mode « À l’envers » (exercice de Betty Edwards) produit le même effet.',
        extra: 'Tracez d’abord léger, en traits longs. Vous appuierez à la fin, sur les traits justes seulement.'
      },
      senior: {
        title: 'Les contours',
        tip: 'Regardez une seule case à la fois. Repérez où la ligne commence et où elle finit, puis tracez-la au même endroit sur votre feuille.',
        why: 'En avançant case par case, le dessin se construit sans effort de mémoire.',
        extra: 'Faites une pause quand vous voulez : l’appli vous attend, il n’y a pas de chronomètre.'
      }
    },
    valeurs: {
      ado: {
        title: 'Les ombres',
        tip: 'Il reste au plus {levels} tons, du blanc au très foncé. Laisse le blanc. Couvre tout le reste de petits traits serrés (des hachures), puis repasse sur les zones plus foncées, un ton après l’autre.',
        why: 'Quelques valeurs suffisent pour donner du relief. C’est ce qui fait passer un dessin de « plat » à « réaliste ».',
        extra: 'Gomme la grille avant d’ombrer, sinon elle restera visible sous les hachures.'
      },
      adulte: {
        title: 'Les valeurs',
        tip: 'L’image est réduite à {levels} valeurs au plus, du blanc au noir. Ombrez d’abord tout ce qui n’est pas blanc d’un gris pâle uniforme, puis repassez sur les zones plus foncées, une valeur après l’autre. Le papier blanc fait la lumière.',
        why: 'Les peintres simplifient en quelques valeurs avant de nuancer : c’est le moyen le plus sûr d’obtenir un relief crédible.',
        extra: 'Comparez souvent : posez le dessin à côté de l’écran et regardez les deux de loin, en plissant les yeux.'
      },
      senior: {
        title: 'Les ombres',
        tip: 'Il reste au plus {levels} tons. Laissez le blanc tel quel, et grisez doucement tout le reste. Repassez ensuite sur les zones plus foncées, sans vous presser.',
        why: 'Quelques ombres suffisent pour donner du relief. Pas besoin d’être précis.',
        extra: 'Gommez d’abord la grille, doucement, avant d’ombrer.'
      }
    },
    couleurs: {
      enfant: {
        title: 'Les couleurs',
        tip: 'Gomme doucement les cases, puis colorie ton dessin. Garde les couleurs de la photo, ou invente les tiennes !',
        why: 'Un artiste a le droit de tout inventer. Un chat bleu, c’est très joli aussi !',
        extra: 'Colorie d’abord les grandes zones, puis les petites.'
      }
    }
  },

  /** Les exemples dessinés : leur description pour les lecteurs d'écran, et les mots écrits dedans. */
  examples: {
    grille: { label: 'Une grille de 3 cases sur 3, avec lettres et numéros, et une forme placée dedans' },
    formes: { label: 'Une poire faite de deux ronds, dans un cadre en pointillés' },
    contours: { label: 'Des traits légers et hésitants, puis un seul trait appuyé', light: 'd’abord léger…', firm: '…puis un trait sûr' },
    valeurs: { label: 'Une boule ombrée avec quelques tons seulement, du blanc au très foncé' },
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
