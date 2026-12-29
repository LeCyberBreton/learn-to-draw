// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La grille à tracer sur la feuille : fonctions pures, testées sans navigateur (PRJ-06, NIV-10, CPX-05).
 * Les longueurs sont en centimètres.
 */

/** Les feuilles proposées, petit côté puis grand côté. */
export const SHEETS = { A5: [14.8, 21], A4: [21, 29.7], A3: [29.7, 42] };

/** La feuille d'office. */
export const USUAL = 'A4';

/** La marge de chaque côté de la feuille. */
const MARGIN = 1;

/** Les colonnes ajoutées à celles de l'âge, selon le niveau de complexité (CPX-05). */
const EXTRA = { simple: 0, medium: 1, busy: 2, crowded: 2 };

/**
 * Le nombre de lignes de la grille pour un nombre de colonnes, avec des cases carrées.
 * @param {number} w
 * @param {number} h
 * @param {number} cols
 * @returns {number}
 */
export const gridRows = (w, h, cols) => Math.max(1, Math.round(cols * h / w));

/**
 * La taille d'une case de la grille sur une feuille, tournée comme l'image.
 * @param {number} cols
 * @param {number} rows
 * @param {string} [sheet] une clé de `SHEETS`
 * @returns {number} au demi-centimètre inférieur
 */
export function cellSize(cols, rows, sheet = USUAL) {
  const [short, long] = SHEETS[sheet].map(side => side - 2 * MARGIN), [across, down] = cols > rows ? [long, short] : [short, long];
  return Math.max(0.5, Math.floor(Math.min(across / cols, down / rows) * 2) / 2);
}

/**
 * La grille d'une image : les colonnes de l'âge, plus celles de la complexité, tant que les cases ne sont pas trop petites.
 * @param {{ width: number, height: number }} image ses dimensions d'origine : la même grille sur téléphone et sur tablette
 * @param {{ cols: number, cell: number }} age les colonnes d'office, et la taille de case minimale
 * @param {string} [level] une valeur de `LEVELS` ; sans score, la grille est celle de l'âge
 * @param {string} [sheet] une clé de `SHEETS`
 * @returns {{ sheet: string, cols: number, rows: number, cell: number }} `cell` : la taille d'une case
 */
export function gridFor({ width, height }, age, level = 'simple', sheet = USUAL) {
  for (let cols = age.cols + EXTRA[level]; ; cols--) {
    const rows = gridRows(width, height, cols), cell = cellSize(cols, rows, sheet);
    if (cell >= age.cell || cols === 1) return { sheet, cols, rows, cell };
  }
}
