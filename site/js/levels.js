// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les réglages du niveau : l'âge et l'expérience. Leurs textes sont dans `texts/`.
 */

/** Les tranches d'âge : ton, taille de grille, nombre de tons de gris (NIV-06), durée conseillée d'une étape (null : pas de chrono), rendu final en couleurs (IMG-11), étapes. */
export const AGES = {
  enfant: { tu: true, cols: 3, tones: 3, min: 3, colored: true, steps: ['formes', 'contours', 'couleurs'] },
  ado: { tu: true, cols: 4, tones: 4, min: 5, colored: false, steps: ['grille', 'formes', 'contours', 'valeurs'] },
  adulte: { tu: false, cols: 5, tones: 5, min: 10, colored: false, steps: ['grille', 'formes', 'contours', 'valeurs'] },
  senior: { tu: false, cols: 4, tones: 4, min: null, colored: false, steps: ['grille', 'formes', 'contours', 'valeurs'] }
};

/** Les nombres de tons proposés pendant la leçon (NIV-13). */
export const TONE_COUNTS = [3, 4, 5];

/**
 * L'étape où les tons servent, avec l'échelle de gris (NIV-07) : les valeurs, ou les grandes formes pour les enfants.
 * @param {string} age
 * @returns {string}
 */
export const toneStep = age => AGES[age].steps.includes('valeurs') ? 'valeurs' : 'formes';

/**
 * L'expérience : sur quelles étapes la grille s'affiche d'office, si l'astuce en plus s'affiche,
 * et le niveau de détail des contours (1 : très simple, 5 : très détaillé).
 */
export const EXPS = {
  debutant: { gridOn: ['grille', 'formes', 'contours', 'valeurs', 'couleurs'], extra: true, detail: 2 },
  unpeu: { gridOn: ['grille', 'formes', 'contours'], extra: false, detail: 3 },
  alaise: { gridOn: ['grille'], extra: false, detail: 4 }
};
