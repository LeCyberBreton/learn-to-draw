// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les réglages du niveau : l'âge et l'expérience. Leurs textes sont dans `texts/`.
 */

/** Les tranches d'âge : ton, taille de grille, nombre de tons de gris (NIV-06), durée conseillée d'une étape (null : pas de chrono), étapes. */
export const AGES = {
  enfant: { tu: true, cols: 3, tones: 3, min: 3, steps: ['formes', 'contours', 'couleurs'] },
  ado: { tu: true, cols: 4, tones: 4, min: 5, steps: ['grille', 'formes', 'contours', 'valeurs'] },
  adulte: { tu: false, cols: 5, tones: 5, min: 10, steps: ['grille', 'formes', 'contours', 'valeurs'] },
  senior: { tu: false, cols: 4, tones: 4, min: null, steps: ['grille', 'formes', 'contours', 'valeurs'] }
};

/**
 * L'expérience : sur quelles étapes la grille s'affiche d'office, si l'astuce en plus s'affiche,
 * et le niveau de détail des contours (1 : très simple, 5 : très détaillé).
 */
export const EXPS = {
  debutant: { gridOn: ['grille', 'formes', 'contours', 'valeurs', 'couleurs'], extra: true, detail: 2 },
  unpeu: { gridOn: ['grille', 'formes', 'contours'], extra: false, detail: 3 },
  alaise: { gridOn: ['grille'], extra: false, detail: 4 }
};
