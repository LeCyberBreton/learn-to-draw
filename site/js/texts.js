// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les textes de l'appli, selon l'âge (ton, durée) et l'expérience (nombre d'aides).
 * Enfants et ados : tutoiement ; adultes et seniors : vouvoiement.
 */

/** Les tranches d'âge : ton, taille de grille, durée conseillée d'une étape (null : pas de chrono), étapes. */
export const AGES = {
  enfant: { label: 'Enfant', sub: '6 à 10 ans', tu: true, cols: 3, min: 3, steps: ['formes', 'contours', 'couleurs'] },
  ado: { label: 'Ado', sub: '11 à 17 ans', tu: true, cols: 4, min: 5, steps: ['grille', 'formes', 'contours', 'valeurs'] },
  adulte: { label: 'Adulte', sub: '18 ans et plus', tu: false, cols: 5, min: 10, steps: ['grille', 'formes', 'contours', 'valeurs'] },
  senior: { label: 'Senior', sub: 'Grands textes, à votre rythme', tu: false, cols: 4, min: null, steps: ['grille', 'formes', 'contours', 'valeurs'] }
};

/**
 * L'expérience : sur quelles étapes la grille s'affiche d'office, si l'astuce en plus s'affiche,
 * et le niveau de détail des contours (1 : très simple, 5 : très détaillé).
 */
export const EXPS = {
  debutant: { label: 'Jamais ou presque', sub: 'Toutes les aides', gridOn: ['grille', 'formes', 'contours', 'valeurs', 'couleurs'], extra: true, detail: 2 },
  unpeu: { label: 'Un peu', sub: 'Les aides principales', gridOn: ['grille', 'formes', 'contours'], extra: false, detail: 3 },
  alaise: { label: 'À l’aise', sub: 'Le minimum, à activer au besoin', gridOn: ['grille'], extra: false, detail: 4 }
};

/** Les textes des écrans, en deux tons : t (tutoiement) et v (vouvoiement), ou par âge. */
export const UI = {
  updateTitle: { t: 'Nouvelle version disponible', v: 'Nouvelle version disponible' },
  updateText: { t: 'Recharge pour l’utiliser. Ton niveau est gardé, mais pas la photo ouverte.', v: 'Rechargez pour l’utiliser. Votre niveau est gardé, mais pas la photo ouverte.' },
  updateNow: { t: 'Recharger', v: 'Recharger' },
  updateLater: { t: 'Plus tard', v: 'Plus tard' },
  photoTitle: { t: 'Choisis ta photo', v: 'Choisissez une photo' },
  photoTip: {
    enfant: 'Un animal, un fruit, un jouet : un seul objet, bien visible, c’est le mieux !',
    ado: 'Un sujet net sur un fond simple : un animal, un objet, un personnage, le portrait d’un ami.',
    adulte: 'Choisissez un sujet bien éclairé sur un fond simple : nature morte, paysage, portrait. Un fond chargé donne des contours confus.',
    senior: 'Une fleur, un paysage, une photo de famille. Un sujet simple, sur un fond uni, donne le meilleur résultat.'
  },
  photoNote: { t: 'Ta photo reste sur cet appareil. Prépare une feuille, un crayon et une gomme.', v: 'Votre photo reste sur cet appareil. Préparez une feuille, un crayon et une gomme.' },
  endTitle: { enfant: 'Bravo, tu as fini ton dessin ! 🎉', ado: 'Bien joué !', adulte: 'Dessin terminé', senior: 'C’est terminé, bravo' },
  endText: {
    enfant: 'Montre-le à quelqu’un que tu aimes, et recommence avec une autre photo quand tu veux.',
    ado: 'Prends ton dessin en photo et garde-la : dans un mois, compare avec le suivant. On progresse plus vite qu’on ne le croit.',
    adulte: 'Posez le dessin à côté de la photo, prenez du recul, et notez une chose réussie et une chose à améliorer. Dix minutes régulières valent mieux qu’une longue séance de temps en temps.',
    senior: 'Prenez le temps de regarder votre dessin. Chaque dessin est un pas de plus : recommencez quand vous en avez envie.'
  }
};

/** Le texte de chaque étape, par âge : titre, consigne, pourquoi, astuce (débutants). */
export const STEPS = {
  grille: {
    ado: {
      title: 'Trace ta grille',
      tip: 'Sur ta feuille, trace au crayon léger la même grille que sur l’écran. Écris les lettres et les numéros comme ici, puis repère dans quelles cases tombent les bords de ton sujet.',
      why: 'La grille découpe un dessin difficile en petits morceaux faciles : tu ne copies plus « un chat », tu copies ce qu’il y a dans la case B2.',
      extra: 'Appuie à peine : la grille sera gommée à la fin.'
    },
    adulte: {
      title: 'Tracez la grille',
      tip: 'Au crayon léger (HB ou 2H), reportez sur la feuille la même grille qu’à l’écran, avec la taille de case indiquée. Notez lettres et numéros, puis marquez d’un petit trait l’endroit où le sujet touche chaque ligne.',
      why: 'La méthode du quadrillage corrige les proportions, l’erreur la plus fréquente des débutants : chaque case sert de repère de mesure.',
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
      tip: 'Trace sur ta feuille les mêmes cases qu’à l’écran. Puis dessine les grosses taches que tu vois : des ronds, des carrés, des triangles. Pas de détails !',
      why: 'Les artistes commencent toujours par les grandes formes. Les petits détails viennent après.',
      extra: 'Appuie tout doucement avec ton crayon, comme une plume.'
    },
    ado: {
      title: 'Les grandes masses',
      tip: 'L’image est floutée exprès : il ne reste que les grandes taches claires et foncées. Dessine leur contour en formes simples, sans aucun détail, case par case.',
      why: 'Si les grandes formes sont bien placées, le dessin sera juste. Si elles sont fausses, aucun détail ne le sauvera.',
      extra: 'Plisse les yeux devant ta photo : tu verras la même chose qu’ici.'
    },
    adulte: {
      title: 'L’enveloppe et les grandes formes',
      tip: 'Commencez par l’enveloppe : la forme simple qui contient tout le sujet. Découpez-la ensuite en formes moyennes (ovales, rectangles, triangles) en suivant les taches de l’image floutée.',
      why: 'Aller du grand au petit évite que le dessin grandisse ou rétrécisse en route. Le flou supprime les détails pour que vous voyiez des formes, pas des objets.',
      extra: 'Tenez le crayon loin de la pointe et tracez avec le coude, pas avec le poignet.'
    },
    senior: {
      title: 'Les grandes formes',
      tip: 'Regardez les grandes taches de l’image. Dessinez seulement leur contour, avec des formes simples : rond, ovale, rectangle. Ne cherchez pas les détails pour l’instant.',
      why: 'Commencer par le plus grand rend la suite plus facile : les détails trouveront leur place tout seuls.',
      extra: 'Un trait léger s’efface facilement. Vous avez le droit de recommencer autant que vous voulez.'
    }
  },
  contours: {
    enfant: {
      title: 'Les traits',
      tip: 'Maintenant, suis les traits noirs de l’image. Regarde une case, puis dessine ce qu’il y a dans la même case sur ta feuille.',
      why: 'Dessine ce que tu vois, pas ce que tu crois : un œil, c’est juste des lignes et des ronds !',
      extra: 'Tu peux mettre l’image à l’envers : c’est un jeu rigolo, et ça aide vraiment.'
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
      why: 'Cette méthode empêche de dessiner des symboles appris au lieu de la forme observée, le défaut numéro un selon les enseignants. Le mode « À l’envers » (exercice de Betty Edwards) produit le même effet.',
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
      tip: 'L’image n’a plus que 3 tons : blanc, gris, foncé. Laisse le blanc, hachure légèrement le gris, appuie plus fort pour le foncé.',
      why: 'Trois valeurs suffisent pour donner du volume. C’est ce qui fait passer un dessin de « plat » à « réaliste ».',
      extra: 'Gomme la grille avant d’ombrer, sinon elle restera visible sous les hachures.'
    },
    adulte: {
      title: 'Les valeurs',
      tip: 'L’image est réduite à 3 valeurs : lumière, demi-teinte, ombre. Ombrez d’abord toute la zone grise d’un ton uniforme, puis renforcez les ombres. Le papier blanc fait la lumière.',
      why: 'Les peintres simplifient en 3 valeurs avant de nuancer : c’est le moyen le plus sûr d’obtenir un volume crédible.',
      extra: 'Comparez souvent : posez le dessin à côté de l’écran et regardez les deux de loin, en plissant les yeux.'
    },
    senior: {
      title: 'Les ombres',
      tip: 'Il n’y a plus que trois tons. Laissez le blanc tel quel, grisez doucement les zones grises, et foncez un peu plus les zones sombres.',
      why: 'Quelques ombres suffisent pour donner du relief. Pas besoin d’être précis.',
      extra: 'Gommez d’abord la grille, doucement, avant d’ombrer.'
    }
  },
  couleurs: {
    enfant: {
      title: 'Les couleurs',
      tip: 'Bravo ! Gomme doucement la grille, puis colorie ton dessin. Tu peux garder les couleurs de la photo ou inventer les tiennes.',
      why: 'Un artiste a le droit de tout inventer : un chat bleu, c’est très joli aussi !',
      extra: 'Colorie d’abord les grandes zones, puis les petites.'
    }
  }
};

/**
 * Le texte qui convient au ton : par âge s'il existe, sinon tutoiement ou vouvoiement.
 * @param {{[k: string]: string}} entry
 * @param {string} age
 * @returns {string}
 */
export function pick(entry, age) {
  return entry[age] ?? entry[AGES[age].tu ? 't' : 'v'];
}

/**
 * La durée conseillée d'une étape.
 * @param {string} age
 * @returns {string}
 */
export function durationText(age) {
  const m = AGES[age].min;
  if (m == null) return 'À votre rythme, sans chronomètre';
  return AGES[age].tu ? `⏱ Environ ${m} minutes` : `⏱ Environ ${m} minutes, pauses comprises`;
}

/**
 * La grille à tracer sur une feuille A4 : orientation, cases et taille d'une case.
 * @param {number} cols
 * @param {number} rows
 * @param {string} age
 * @returns {string}
 */
export function paperText(cols, rows, age) {
  const land = cols > rows;
  const W = land ? 27.7 : 19, H = land ? 19 : 27.7; // A4 moins 1 cm de marge de chaque côté
  const cm = Math.floor(Math.min(W / cols, H / rows) * 2) / 2;
  const c = String(cm).replace('.', ',');
  const verb = AGES[age].tu ? 'trace' : 'tracez';
  return `Sur une feuille A4 ${land ? 'à l’horizontale' : 'à la verticale'}, ${verb} ${cols} colonnes et ${rows} lignes, avec des cases de ${c} cm.`;
}
