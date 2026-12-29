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
  /** Les contours (IMG-02) ; le détail va de 1 (très simple) à 5 (très détaillé). */
  lines: {
    blur: 1 / 500,    // rayon du flou pour chaque cran de détail en moins à partir de 7
    share: 0.08,      // part des pixels de bord retenus comme traits forts, avant le détail
    perDetail: 0.07,  // part ajoutée par cran de détail
    least: 4,         // force minimale d'un trait fort
    weak: 0.45,       // force d'un trait faible, gardé s'il touche un trait fort, en part du trait fort
    speck: 1 / 75,    // longueur d'un trait isolé retiré, pour chaque cran de détail en moins à partir de 6
    width: 1 / 450    // épaisseur ajoutée de chaque côté du trait, pour l'écran
  },
  /** Les tons de gris (ANA-10, ANA-11) ; leur nombre dépend de l'âge (NIV-06). Une clarté va de 0 (noir) à 100 (blanc). */
  tones: {
    lightest: 95,     // clarté du ton le plus clair ; les autres sont espacés également (NIV-07)
    darkest: 15,      // clarté du ton le plus foncé
    shadows: 0.8,     // éclaircissement des ombres : 1 n'y change rien, plus bas les éclaircit davantage
    local: { radius: 1 / 40, texture: 10 }, // contraste local : rayon du voisinage, et écart de clarté au-delà duquel c'est un bord
    boost: 0.5,       // part de l'écart au voisinage qui est ajoutée
    settle: 1 / 250,  // rayon du voisinage dont chaque pixel prend le ton le plus fréquent, contre les points isolés
    speck: 3          // taille minimale d'une tache sur la feuille, en millimètres
  }
};
