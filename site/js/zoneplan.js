// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les zones telles que la personne les veut (PRJ-07, PRJ-08, ZON-08) : déplacer une case, nommer une zone, relire des zones gardées.
 * Fonctions pures, testées sans navigateur : chacune rend de nouvelles zones et ne change pas les anciennes. Le calcul est dans `zones.js`.
 */
import { cellFrom, cellName, neighbour } from './cells.js';

/** L'état d'une zone : à faire, en cours, faite (PRJ-09). */
export const STATES = ['todo', 'now', 'done'];

/** Le nombre de caractères d'un nom, au plus. */
export const NAME_MOST = 30;

/** @typedef {{ cells: string[], name: string, state: string, step: string }} Zone `cells` : les noms de ses cases ; `name` : vide si la personne n'en a pas donné ; `step` : la sous-étape d'une zone en cours, sinon vide */
/** @typedef {{ cols: number, rows: number }} Grid */
/** @typedef {{ c: number, r: number }} Cell */

/** Les quatre côtés d'une case. */
const SIDES = [[0, -1], [-1, 0], [1, 0], [0, 1]];

/**
 * Les zones proposées, encore sans nom et à faire.
 * @param {string[][]} proposed de `zonesOf()`
 * @returns {Zone[]}
 */
export const planOf = proposed => proposed.map(cells => ({ cells: [...cells], name: '', state: 'todo', step: '' }));

/** Le rang de la zone d'une case. */
export const zoneAt = (zones, cell) => zones.findIndex(({ cells }) => cells.includes(cellName(cell)));

/** Le rang de la zone de l'autre côté de chaque bord d'une case ; -1 hors de la grille. */
const around = (zones, cell, { cols, rows }) => SIDES.map(([dx, dy]) => {
  const next = neighbour(cell, dx, dy, cols, rows);
  return next ? zoneAt(zones, next) : -1;
});

/**
 * Les zones où une case peut aller : celles qu'elle touche par un côté. Une zone commencée ne change plus (PRJ-08).
 * @param {Zone[]} zones
 * @param {Cell} cell
 * @param {Grid} grid
 * @returns {number[]} leurs rangs, dans l'ordre
 */
export function doorsOf(zones, cell, grid) {
  const from = zoneAt(zones, cell);
  if (zones[from].state !== 'todo') return [];
  return [...new Set(around(zones, cell, grid))].filter(i => i >= 0 && i !== from && zones[i].state === 'todo').sort((a, b) => a - b);
}

/**
 * Met une case dans une autre zone. Une zone vidée disparaît, et les numéros se suivent.
 * @param {Zone[]} zones
 * @param {Cell} cell
 * @param {number} to un rang de `doorsOf()`
 * @returns {Zone[]}
 */
export function moveCell(zones, cell, to) {
  const name = cellName(cell);
  return zones.map((zone, i) => ({ ...zone, cells: [...zone.cells.filter(other => other !== name), ...i === to ? [name] : []] })).filter(({ cells }) => cells.length);
}

/** Un nom de 30 caractères au plus, sur une ligne, sans blanc autour (ZON-08). */
export function cleanName(name) {
  let out = '';
  for (const char of name.replace(/[\s\p{C}]+/gu, ' ').trim()) { // caractère entier par caractère entier
    if (out.length + char.length > NAME_MOST) break;
    out += char;
  }
  return out.trim();
}

/** Nomme une zone ; un nom vide lui rend son numéro. */
export const nameZone = (zones, i, name) => zones.map((zone, k) => k === i ? { ...zone, name: cleanName(name) } : zone);

/** Vrai si une zone est commencée : on ne revient plus aux zones proposées. */
export const isStarted = zones => zones.some(({ state }) => state !== 'todo');

/** Vrai si les zones sont les mêmes, noms compris, quel que soit l'ordre de leurs cases. */
export function isSamePlan(one, other) {
  const plain = zones => JSON.stringify(zones.map(({ cells, name, state }) => [[...cells].sort(), name, state]));
  return plain(one) === plain(other);
}

/** Les cases d'une zone, colonne par colonne : « B2, B3, C2 » (ACC-09). */
export const sortedCells = ({ cells }) => [...cells].sort((a, b) => a.charCodeAt(0) - b.charCodeAt(0) || a.slice(1) - b.slice(1));

/**
 * Relit des zones gardées. Rien n'en est repris sans être vérifié.
 * @param {unknown} saved
 * @param {Grid} grid
 * @returns {Zone[] | null} rien si elles ne couvrent pas exactement la grille
 */
export function readZones(saved, { cols, rows }) {
  if (!Array.isArray(saved)) return null;
  const left = new Set(Array.from({ length: cols * rows }, (_, i) => cellName({ c: i % cols, r: Math.floor(i / cols) })));
  const zones = [];
  for (const zone of saved) {
    const { cells, name, state, step } = zone ?? {};
    if (!Array.isArray(cells) || !cells.length || !cells.every(cell => left.delete(cell))) return null; // inconnue, ou déjà prise
    if (typeof name !== 'string' || typeof step !== 'string' || !STATES.includes(state)) return null;
    zones.push({ cells: [...cells], name: cleanName(name), state, step });
  }
  return left.size ? null : zones;
}

/** Les bords d'une seule zone, comme `outlineOf()`. */
export function borderOf({ cells }, { cols, rows }) {
  return cells.map(cellFrom).flatMap(({ c, r }) => SIDES.filter(([dx, dy]) => {
    const next = neighbour({ c, r }, dx, dy, cols, rows);
    return !next || !cells.includes(cellName(next));
  }).map(([dx, dy]) => dx ? [c + (dx > 0), r, c + (dx > 0), r + 1] : [c, r + (dy > 0), c + 1, r + (dy > 0)]));
}

/**
 * Où tracer les bords et les numéros (ZON-07). Une zone en deux morceaux a son numéro sur chacun.
 * @param {Zone[]} zones
 * @param {Grid} grid
 * @returns {{ edges: number[][], marks: { cell: Cell, zone: number }[] }} `edges` : [x, y, x, y], en cases
 */
export function outlineOf(zones, grid) {
  const { cols, rows } = grid, edges = [], marks = [], seen = new Set();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const zone = zoneAt(zones, { c, r }), [up, left, right, down] = around(zones, { c, r }, grid);
    if (up !== zone) edges.push([c, r, c + 1, r]);
    if (left !== zone) edges.push([c, r, c, r + 1]);
    if (right < 0) edges.push([c + 1, r, c + 1, r + 1]);
    if (down < 0) edges.push([c, r + 1, c + 1, r + 1]);
    if (seen.has(cellName({ c, r }))) continue;
    const piece = [{ c, r }];
    seen.add(cellName({ c, r }));
    for (const cell of piece) for (const [dx, dy] of SIDES) {
      const next = neighbour(cell, dx, dy, cols, rows);
      if (!next || seen.has(cellName(next)) || zoneAt(zones, next) !== zone) continue;
      seen.add(cellName(next));
      piece.push(next);
    }
    // La case la plus proche du milieu du morceau : elle est toujours dedans.
    const x = piece.reduce((sum, cell) => sum + cell.c, 0) / piece.length, y = piece.reduce((sum, cell) => sum + cell.r, 0) / piece.length;
    const far = cell => (cell.c - x) ** 2 + (cell.r - y) ** 2;
    marks.push({ zone, cell: piece.reduce((best, cell) => far(cell) < far(best) - 1e-9 ? cell : best) });
  }
  return { edges, marks };
}
