// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le calibrage du score : comparer les niveaux calculés aux avis d'une personne, et en tirer des bornes (ANA-08).
 * Fonctions pures, testées sans navigateur. Une ligne est une photo mesurée : `{ measures, opinion }`, où `opinion` est une
 * valeur de `LEVELS`, ou rien. Elle ne porte ni image ni nom de fichier.
 */
import { LEVELS, rate } from '../../site/js/complexity.js';

/**
 * Compare les niveaux calculés aux avis ; une photo sans avis ne compte pas.
 * @param {{ measures: object, opinion?: string }[]} rows
 * @param {object} set les réglages du score
 * @returns {{ total: number, same: number, near: number, table: number[][] }} `near` : à un niveau d'écart ; `table[avis][calculé]` :
 *   le nombre de photos, dans l'ordre de `LEVELS`
 */
export function compare(rows, set) {
  const table = LEVELS.map(() => LEVELS.map(() => 0));
  for (const { measures, opinion } of rows) if (opinion) table[LEVELS.indexOf(opinion)][LEVELS.indexOf(rate(measures, set).level)]++;
  const count = gap => table.flatMap((line, a) => line.filter((_, b) => Math.abs(a - b) === gap)).reduce((sum, n) => sum + n, 0);
  return { total: table.flat().reduce((sum, n) => sum + n, 0), same: count(0), near: count(1), table };
}

/**
 * Les bornes des niveaux qui suivent le mieux les avis, sans toucher aux poids : le plus petit écart total, en niveaux. À
 * égalité, les plus proches des bornes actuelles : trop peu de photos ne les déplacent donc pas sans raison.
 * @param {{ measures: object, opinion?: string }[]} rows
 * @param {object} set les réglages du score
 * @returns {number[]} trois bornes croissantes
 */
export function suggestLevels(rows, set) {
  // missed[k][s] : l'écart total des photos de score s ou moins, si elles étaient toutes du niveau k.
  const missed = LEVELS.map(() => new Array(101).fill(0));
  for (const { measures, opinion } of rows) {
    if (opinion) missed.forEach((line, k) => { line[rate(measures, set).score] += Math.abs(LEVELS.indexOf(opinion) - k); });
  }
  for (const line of missed) for (let s = 1; s <= 100; s++) line[s] += line[s - 1];
  let best = null, least = [Infinity, Infinity];
  for (let a = 0; a <= 97; a++) for (let b = a + 1; b <= 98; b++) for (let c = b + 1; c <= 99; c++) {
    const gap = missed[0][a] + missed[1][b] - missed[1][a] + missed[2][c] - missed[2][b] + missed[3][100] - missed[3][c];
    if (gap > least[0]) continue;
    const moved = [a, b, c].reduce((sum, limit, k) => sum + Math.abs(limit - set.levels[k]), 0);
    if (gap < least[0] || moved < least[1]) { best = [a, b, c]; least = [gap, moved]; }
  }
  return best;
}

/**
 * Ce qui empêche d'employer des réglages.
 * @param {object} set
 * @returns {string} une phrase ; vide si tout convient
 */
export function problem({ measures, levels }) {
  const all = Object.values(measures);
  if (![...all.flatMap(m => [m.weight, m.from, m.to]), ...levels].every(Number.isFinite)) return 'Il manque un nombre.';
  if (all.some(m => m.weight < 0)) return 'Un poids ne peut pas être négatif.';
  const sum = Math.round(1000 * all.reduce((total, m) => total + m.weight, 0)) / 1000;
  if (sum !== 100) return `La somme des poids doit faire 100 ; elle fait ${sum.toLocaleString('fr')}.`;
  if (all.some(m => m.from >= m.to)) return 'Pour chaque mesure, « ne compte pas sous » doit être plus petit que « compte en entier à partir de ».';
  if (!levels.every((limit, k) => Number.isInteger(limit) && limit > (levels[k - 1] ?? -1) && limit < 100)) return 'Les bornes des niveaux doivent être trois entiers croissants, de 0 à 99.';
  return '';
}

/**
 * Le tableau à exporter, lisible par un tableur français. Il ne contient que des nombres et des niveaux.
 * @param {{ measures: object, opinion?: string }[]} rows
 * @param {object} set les réglages du score
 * @param {Record<string, string>} names le nom de chaque niveau
 * @returns {string}
 */
export function toCsv(rows, set, names) {
  const keys = Object.keys(set.measures), decimal = v => String(Number(v.toFixed(5))).replace('.', ',');
  const lines = rows.map(({ measures, opinion }, k) => {
    const { score, level } = rate(measures, set);
    return [k + 1, ...keys.map(key => decimal(measures[key])), score, names[level], opinion ? names[opinion] : ''];
  });
  return [['photo', ...keys, 'score', 'niveau', 'avis'], ...lines].map(line => line.join(';')).join('\r\n') + '\r\n';
}

/**
 * Les réglages, écrits comme dans `tuning.js`.
 * @param {object} set
 * @returns {string}
 */
export const settingsText = ({ measures, levels }) => ['measures: {',
  Object.entries(measures).map(([name, m]) => `  ${name}: { weight: ${m.weight}, from: ${m.from}, to: ${m.to} }`).join(',\n'),
  '},', `levels: [${levels.join(', ')}]`].join('\n');
