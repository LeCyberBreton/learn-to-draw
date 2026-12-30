// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les réglages de l'analyse, tous au même endroit (ANA-08) : en changer un ne modifie aucun autre fichier du site.
 * Une taille est une part du grand côté de l'image ; un écart de gris ou de couleur va de 0 à 255.
 */

export const TUNING = {
  /** Les gris : le mélange de rouge, de vert et de bleu, puis l'étendue (ANA-09). */
  greys: {
    parts: 10,        // finesse des mélanges essayés : des dixièmes de rouge, de vert et de bleu
    spacing: 1 / 160, // distance entre deux points comparés
    ignored: 10,      // écart de couleur en dessous duquel deux points comptent comme semblables
    enough: 80,       // écart de gris qui suffit à séparer deux couleurs : au-delà, rien à gagner
    natural: 0.1,     // poids de la clarté naturelle : plus haut, le mélange s'en éloigne moins
    low: 0.01,        // part des pixels les plus foncés, ramenés au noir
    high: 0.99,       // au-delà de cette part, les pixels les plus clairs sont ramenés au blanc
    range: 12         // étendue en dessous de laquelle l'image est unie : l'étirer montrerait surtout du bruit
  },
  /** Le lissage qui garde les bords nets (ANA-09). */
  smooth: {
    radius: 1 / 160,  // rayon du voisinage regardé
    texture: 20       // écart de gris d'une texture : bien en dessous, il est lissé ; bien au-dessus, c'est un bord
  },
  /** Les grandes formes (IMG-01). */
  forms: {
    blur: 1 / 70,     // rayon du flou, qui efface les détails
    tones: 3          // nombre de tons
  },
  /** Les traits (IMG-02) ; le détail va de 1 (très simple) à 5 (très détaillé). « mm » : en millimètres sur la feuille. */
  lines: {
    grid: 480,        // plus grand côté de l'image réduite où les traits sont cherchés, en points
    gain: 3,          // étirement le plus fort d'une image terne
    // Les limites des surfaces, par la couleur et la texture (ANA-12, ANA-13).
    median: 2,        // rayon de la médiane qui efface les éléments fins, en mm
    spread: 3,        // rayon sur lequel la texture est mesurée, en mm
    grain: 1,         // poids de la texture face aux couleurs
    reach: 1.5,       // distance de chaque côté d'une limite où l'écart est mesuré, en mm
    texture: 2,       // part de la texture retirée du contraste d'une limite
    masked: 1.5,      // part de la texture commune aux deux surfaces, retirée en plus
    blurred: 1.5,     // force la plus grande d'une limite floue, en nombre de fois l'écart mesuré sur la limite même
    wide: 40,         // côté d'une surface à partir duquel sa taille ne compte plus, en mm
    size: 0.3,        // poids de la taille : plus haut, les petites surfaces disparaissent plus tôt
    full: 10,         // épaisseur à partir de laquelle une surface n'est plus découpée, en mm
    ragged: 0.5,      // poids de cette épaisseur : plus haut, les surfaces très découpées disparaissent plus tôt
    visible: [40, 30, 22, 18, 15], // force minimale d'une limite, pour chaque détail
    budget: [5, 6.5, 8, 13, 19],   // longueur la plus grande des limites, pour chaque détail, en grands côtés de l'image
    // Les bords droits (ANA-18).
    slope: 6,         // pente minimale d'un bord, en écart de couleur par point
    above: 0.7,       // part de la texture que la pente doit dépasser en plus : l'herbe n'est pas une suite de bords droits
    aligned: 0.92,    // cosinus de l'angle permis entre deux directions semblables : 23 degrés
    straight: 14,     // longueur minimale d'un bord droit, en mm
    width: 1.6,       // largeur permise autour d'un bord droit, en points
    bend: 0.25,       // courbure permise, en points
    sway: 0.008,      // courbure permise en plus, par point de longueur
    snap: 1.2,        // distance d'une limite à un bord droit en dessous de laquelle elle se pose dessus, en mm
    strong: [2400, 1500, 900, 600, 400], // longueur en mm fois pente, minimale pour chaque détail
    extra: [1, 1.5, 2, 3, 4.5],          // longueur la plus grande des bords droits en plus, pour chaque détail
    // Le tri (ANA-21).
    apart: 3,         // deux traits plus proches n'en font qu'un, en mm
    smooth: 1.3,      // lissage des dentelures, en mm
    join: 4,          // passages de lissage entre un bord droit et la suite du trait
    pen: 1 / 450      // épaisseur ajoutée de chaque côté du trait, pour l'écran
  },
  /** L'encrage d'un dessin (ANA-19), en mm sur la feuille ; un écart de clarté va de 0 à 255. */
  ink: {
    grid: 960,        // plus grand côté de l'image réduite où l'encre est cherchée, en points : une ligne est plus fine qu'une surface
    width: 2.4,       // largeur la plus grande d'une ligne ; au-delà, c'est une surface
    dark: 50,         // écart avec le fond qui commence une ligne
    faint: 25,        // écart où elle continue
    spur: 1.5,        // longueur en dessous de laquelle un bout accroché à une ligne est retiré
    speck: 2,         // longueur en dessous de laquelle un trait est retiré
    long: 12,         // longueur en dessous de laquelle un trait attend l'étape 4
    smooth: 0.5,      // lissage
    near: 2,          // distance en dessous de laquelle une limite et une ligne d'encre n'en font qu'une
    strong: [2400, 1200, 600, 200, 0], // longueur en mm fois écart, minimale pour chaque détail
    budget: [6, 9, 13, 20, 30],        // longueur la plus grande de l'encrage, pour chaque détail, en grands côtés de l'image
    fine: [900, 500, 250, 100, 0],     // la force minimale d'un petit trait, comme une bouche ou un pli
    extra: [1, 2, 4, 7, 12]            // la longueur la plus grande des petits traits
  },
  /** Les tons de gris (ANA-10, ANA-11) ; leur nombre dépend de l'âge (NIV-06). Une clarté va de 0 (noir) à 100 (blanc). */
  tones: {
    lightest: 95,     // clarté du ton le plus clair ; les autres sont espacés également (NIV-07)
    darkest: 15,      // clarté du ton le plus foncé
    lift: 0.25,       // éclaircissement des gris à poser, sauf le blanc, en part de l'écart entre deux tons : il reste à foncer, pas à gommer (IMG-13)
    shadows: 0.8,     // éclaircissement des ombres : 1 n'y change rien, plus bas les éclaircit davantage
    local: { radius: 1 / 40, texture: 10 }, // contraste local : rayon du voisinage, et écart de clarté au-delà duquel c'est un bord
    boost: 0.5,       // part de l'écart au voisinage qui est ajoutée
    settle: 1 / 250,  // rayon du voisinage dont chaque pixel prend le ton le plus fréquent, contre les points isolés
    speck: 3,         // taille minimale d'une tache sur la feuille, en millimètres
    flat: 5           // dessin : écart de clarté autour d'un aplat qui en fait encore partie (ANA-20)
  },
  /** Le rendu final : le dessin à atteindre (IMG-11, IMG-13, IMG-14). */
  target: {
    pen: 0.7,         // largeur d'un trait de crayon sur la feuille, en mm : rien n'est plus fin
    long: 5,          // longueur d'une hachure, en largeurs de trait
    boost: 0.5,       // part de l'écart au voisinage qui est ajoutée, comme pour les tons
    grain: 4,         // écart de clarté le plus fort entre deux hachures
    paper: 0.25       // part du papier qui se voit au plus entre deux traits de crayon de couleur
  },
  /** Les repères de construction (ANA-22), en mm sur la feuille. */
  guides: {
    gap: 4,           // écart permis entre une ligne droite de l'enveloppe et la vraie limite
    easy: 10,         // le même écart quand les points sont numérotés : il y en a moins
    apart: 7,         // deux points plus proches n'en font qu'un
    spaced: 24,       // le même écart entre deux points numérotés : leurs numéros ne se touchent pas
    short: 35,        // longueur en dessous de laquelle une limite n'a pas de points numérotés
    most: 16          // nombre de points numérotés à partir duquel aucune autre limite n'est ajoutée
  },
  /** Les couches de gris de la leçon (ETA-07) ; les tailles sont en mm sur la feuille, les écarts en clarté de 0 à 100. */
  layers: {
    round: 2.5,       // rayon qui arrondit les taches de l'étape 3
    halves: 1 / 140,  // flou, en part du grand côté, avant de séparer les couleurs claires des foncées (parcours court)
    patch: 9,         // taille minimale d'une de ces taches
    near: 3,          // voisinage auquel une texture se compare
    deep: 0.7,        // part de l'écart entre deux tons qu'un trait de texture fonce au plus
    blend: 3,         // distance sur laquelle deux gris se fondent
    model: 14,        // distance sur laquelle une grande ombre se modèle
    light: 0.8,       // part de l'écart qui se fonce pendant le modelé : le reste vient avec les petites ombres (IMG-13)
    hold: 0.6,        // poids d'un bord du modèle : plus haut, les gris le franchissent moins
    grain: 8,         // écart de gris (0 à 255) entre deux hachures, qui n'est pas un bord
    visible: 7,       // écart à partir duquel la carte d'aide se colore
    blunt: 2,         // largeur d'une mine arrondie : les petites ombres n'ont rien de plus fin, les petits traits le reste
    over: 6,          // de combien une petite ombre peut dépasser le modèle, là où elle couvre une lumière fine
    added: 5,         // écart à partir duquel un ajout se colore, aux trois derniers paliers ; en dessous, il se voit à peine
    reopen: 9,        // écart à partir duquel une lumière est à ouvrir à la gomme, aux accents : les plus utiles seulement
    stripe: 0.6,      // largeur d'une rayure, là où éclaircir à la gomme
    accent: 9         // ce qui reste à foncer dans les noirs pour la dernière sous-étape
  },
  /** La case agrandie (ETA-14, ETA-16) : ses gris sont ceux de la page, seule la taille des détails gardés change. */
  close: {
    finer: 2.5,       // combien de fois plus petits sont les détails gardés, par rapport à la page
    lines: 5,         // la même chose pour les traits : un œil ou une bouche se dessine
    budget: 0.5,      // part de la longueur de traits permise sur la page, face à la taille de la partie agrandie
    grid: 360,        // plus grand côté de l'image réduite où les traits de la case sont cherchés, en points
    ink: 480,         // le même côté pour l'encrage d'un dessin
    apart: 1.2,       // un trait plus proche d'un trait de la page n'est pas nouveau, en mm sur la feuille
    least: 2          // longueur en dessous de laquelle un nouveau trait est retiré, en mm
  },
  /** Le score de complexité (CPX-01, CPX-02). */
  complexity: {
    grid: 480,        // plus grand côté de l'image réduite où tout se mesure, en points
    blur: 1,          // rayon du flou qui retire le bruit, en points
    slope: 8,         // pente minimale d'un contour, en écart de gris par point
    classes: 16,      // nombre de classes de gris pour mesurer leur variété
    tones: 5,         // nombre de tons où les surfaces sont comptées
    region: 0.002,    // part de l'image que couvre une surface ; autour de cette taille, elle compte en partie
    cells: 8,         // nombre de cases sur le grand côté, pour voir où sont les détails
    full: 0.05,       // part de contours d'une case chargée ; autour de cette part, elle compte en partie
    /** Le poids de chaque mesure dans le score, de somme 100 ; elle ne compte pas sous « from », et compte en entier à partir de « to ». */
    measures: {
      contours: { weight: 30, from: 0.01, to: 0.09 }, // part des points de contour
      greys: { weight: 15, from: 1, to: 3.8 },        // variété des gris, en bits
      regions: { weight: 20, from: 5, to: 60 },       // nombre de surfaces
      texture: { weight: 20, from: 1, to: 8 },        // écart moyen d'un point avec ses voisins
      spread: { weight: 15, from: 0.1, to: 0.8 }      // part des cases chargées
    },
    levels: [25, 40, 75] // le score le plus haut des trois premiers niveaux ; le deuxième sépare « continuer » de « recadrer » (CPX-03)
  },
  /** Les zones d'une image chargée (ZON-01 à ZON-06) ; leur plus grand nombre dépend de l'âge (`levels.js`). */
  zones: {
    fewest: 4,        // nombre de zones le plus petit
    least: 3,         // nombre de cases le plus petit d'une zone
    cells: { busy: 9, crowded: 7 }, // cases par zone, à peu près, pour chaque niveau qui a des zones
    parts: 4,         // carreaux sur le côté d'une case, où la texture se mesure
    color: 1.5,       // poids d'un écart de couleur face à un écart de clarté
    texture: 1,       // poids de la texture face à la clarté
    flat: 6,          // écart entre les cases en dessous duquel l'image est unie : seule la place compte alors
    compact: 2,       // poids de la place : plus haut, les zones sont plus rondes et suivent moins l'image
    effort: { calm: 0.5, crowded: 2 }, // facteur de durée d'une zone très calme et d'une zone très chargée (CPX-04)
    round: 5          // la durée annoncée est arrondie à ce nombre de minutes, au-dessus (MIN-01)
  }
};

/**
 * Les réglages d'une case agrandie : une taille en part du grand côté garde sa valeur sur la feuille, et les détails gardés sont
 * plus petits (ETA-16).
 * @param {typeof TUNING} tuning
 * @param {number} ratio le grand côté de la page face à celui de la partie agrandie
 */
export function closeTuning(tuning, ratio) {
  const { smooth, tones, lines, ink, close } = tuning, finer = ratio / close.finer, less = list => list.map(v => v * close.budget);
  return {
    ...tuning,
    smooth: { ...smooth, radius: smooth.radius * finer },
    lines: { ...lines, grid: close.grid, budget: less(lines.budget), extra: less(lines.extra) },
    ink: { ...ink, grid: close.ink, budget: less(ink.budget), extra: less(ink.extra) },
    tones: { ...tones, local: { ...tones.local, radius: tones.local.radius * ratio }, settle: tones.settle * finer, speck: tones.speck / close.finer }
  };
}
