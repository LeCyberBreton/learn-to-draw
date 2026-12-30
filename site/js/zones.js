// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les zones d'une image chargée (ZON-01 à ZON-06, ZON-09) : des groupes de cases entières, qui réunissent des cases voisines de même
 * couleur et de même texture. Rien n'est reconnu dans l'image (PRI-02). Fonctions pures, testées sans navigateur ni hasard.
 */
import { cellName } from './cells.js';
import { LUMA, finish } from './image.js';
import { TUNING } from './tuning.js';

/** @typedef {{ cols: number, rows: number }} Grid */
/** @typedef {{ size: number, sums: number[] }} Group un groupe de cases, et la somme de leurs mesures */

/** Le nombre de lignes de l'image lues d'un trait. */
const ROWS = 24;

/** Le nombre de passages au plus pour ajuster les bords ; il en faut rarement plus de cinq. */
const PASSES = 20;

/**
 * Le nombre de zones à proposer (ZON-02, ZON-03).
 * @param {Grid} grid
 * @param {string | undefined} level une valeur de `LEVELS`, ou rien sans score (ANA-07)
 * @param {number} most le plus grand nombre pour l'âge, `zones` dans `AGES` ; 0 : jamais de zones
 * @returns {number} 0 si l'image se dessine sans zones
 */
export function zoneCount({ cols, rows }, level, most, { zones: set } = TUNING) {
  const cells = cols * rows, each = set.cells[level];
  if (!each || !most || cells < set.fewest * set.least) return 0;
  return Math.min(most, Math.floor(cells / set.least), Math.max(set.fewest, Math.round(cells / each)));
}

/** Les cases qui touchent une case par un côté. */
const beside = (i, { cols, rows }) => [i >= cols && i - cols, i % cols > 0 && i - 1, i % cols < cols - 1 && i + 1, i < cols * (rows - 1) && i + cols].filter(j => j !== false);

/**
 * Ce qui décrit chaque case : sa clarté, ses deux écarts de couleur et sa texture, puis sa place. L'unité est l'écart habituel entre les
 * cases de l'image, pour qu'une image terne se partage comme une autre.
 * @returns {Generator<void, number[][]>}
 */
function* cellMeasures({ w, h, rgba }, { cols, rows }, count, set) {
  const n = cols * rows, wide = cols * set.parts, tall = rows * set.parts;
  // Chaque case est coupée en carreaux : l'écart des points dans un carreau est la texture, à toute taille d'image.
  const reds = new Float64Array(wide * tall), greens = reds.slice(), blues = reds.slice(), squares = reds.slice(), points = reds.slice();
  for (let y = 0; y < h; y++) {
    if (y % ROWS === 0) yield;
    const row = Math.floor(y * tall / h) * wide;
    for (let x = 0, j = y * w * 4; x < w; x++, j += 4) {
      const at = row + Math.floor(x * wide / w), a = rgba[j + 3] / 255, white = 255 * (1 - a); // un pixel transparent compte comme blanc
      const r = rgba[j] * a + white, g = rgba[j + 1] * a + white, b = rgba[j + 2] * a + white, light = LUMA[0] * r + LUMA[1] * g + LUMA[2] * b;
      reds[at] += r; greens[at] += g; blues[at] += b; squares[at] += light * light; points[at]++;
    }
  }
  const measures = Array.from({ length: n }, (_, i) => {
    let red = 0, green = 0, blue = 0, spread = 0, all = 0;
    for (let v = 0; v < set.parts; v++) for (let u = 0; u < set.parts; u++) {
      const at = (Math.floor(i / cols) * set.parts + v) * wide + i % cols * set.parts + u;
      if (!points[at]) continue; // une image plus petite que la grille
      const light = (LUMA[0] * reds[at] + LUMA[1] * greens[at] + LUMA[2] * blues[at]) / points[at];
      red += reds[at]; green += greens[at]; blue += blues[at]; all += points[at];
      spread += Math.max(0, squares[at] - points[at] * light * light);
    }
    all ||= 1;
    const light = (LUMA[0] * red + LUMA[1] * green + LUMA[2] * blue) / all;
    return [light, set.color * (red / all - light), set.color * (blue / all - light), set.texture * Math.sqrt(spread / all)];
  });
  const mean = measures[0].map((_, k) => measures.reduce((sum, m) => sum + m[k], 0) / n);
  const usual = Math.sqrt(measures.reduce((sum, m) => sum + distance(m, mean), 0) / n), unit = Math.max(usual, set.flat);
  const place = set.compact / Math.sqrt(n / count);
  return measures.map((m, i) => [...m.map(v => v / unit), place * (i % cols), place * Math.floor(i / cols)]);
}

/** Le carré de l'écart entre deux mesures. */
const distance = (a, b) => a.reduce((sum, v, k) => sum + (v - b[k]) * (v - b[k]), 0);

/** Ce que coûte la réunion de deux groupes : l'écart qu'elle ajoute entre les cases et la moyenne de leur groupe (méthode de Ward). */
const joinCost = (a, b) => a.size * b.size / (a.size + b.size) * distance(a.sums.map(v => v / a.size), b.sums.map(v => v / b.size));

/**
 * Réunit les cases deux groupes à la fois, les plus semblables d'abord.
 * @returns {number[] | null} le groupe de chaque case ; rien si le nombre voulu n'est pas atteint
 */
function joinCells(measures, grid, count, set) {
  const n = measures.length, of = measures.map((_, i) => i), groups = new Map(measures.map((sums, i) => [i, { size: 1, sums }]));
  while (groups.size > count) {
    // Les groupes trop petits passent d'abord : il n'en reste donc aucun à la fin (ZON-04).
    const small = [...groups.values()].some(({ size }) => size < set.least);
    let best = null, least = Infinity;
    for (let i = 0; i < n; i++) for (const j of beside(i, grid)) {
      if (j < i || of[i] === of[j]) continue;
      const a = groups.get(of[i]), b = groups.get(of[j]);
      if ((small && Math.min(a.size, b.size) >= set.least) || 2 * (a.size + b.size) > n) continue;
      const cost = joinCost(a, b);
      if (cost < least) { least = cost; best = [of[i], of[j]]; }
    }
    if (!best) return null;
    const [kept, gone] = best, a = groups.get(kept), b = groups.get(gone);
    groups.set(kept, { size: a.size + b.size, sums: a.sums.map((v, k) => v + b.sums[k]) });
    groups.delete(gone);
    for (let i = 0; i < n; i++) if (of[i] === gone) of[i] = kept;
  }
  return [...groups.values()].some(({ size }) => size < set.least) ? null : of;
}

/** Vrai si les cases d'un groupe se touchent encore sans l'une d'elles (ZON-01). */
function holdsWithout(of, cell, grid) {
  const rest = new Set(of.flatMap((zone, i) => zone === of[cell] && i !== cell ? [i] : [])), queue = [rest.values().next().value];
  rest.delete(queue[0]);
  for (const i of queue) for (const j of beside(i, grid)) if (rest.delete(j)) queue.push(j);
  return rest.size === 0;
}

/** Passe une case du bord à la zone voisine quand elle lui ressemble plus, tant qu'il y a à gagner et que ZON-01 à ZON-06 tiennent. */
function adjust(of, measures, grid, set) {
  const n = of.length, groups = new Map();
  const change = (zone, m, by) => {
    const { size, sums } = groups.get(zone) ?? { size: 0, sums: m.map(() => 0) };
    groups.set(zone, { size: size + by, sums: sums.map((v, k) => v + by * m[k]) });
  };
  of.forEach((zone, i) => change(zone, measures[i], 1));
  for (let pass = 0, moved = true; moved && pass < PASSES; pass++) {
    moved = false;
    for (let i = 0; i < n; i++) {
      const from = groups.get(of[i]), alone = { size: 1, sums: measures[i] };
      if (from.size <= set.least) continue;
      const rest = { size: from.size - 1, sums: from.sums.map((v, k) => v - measures[i][k]) };
      let best = null, least = joinCost(rest, alone) - 1e-9; // un gain infime ne ferait que tourner en rond
      for (const j of beside(i, grid)) {
        const to = groups.get(of[j]);
        if (of[j] === of[i] || 2 * (to.size + 1) > n) continue;
        const cost = joinCost(to, alone);
        if (cost < least) { least = cost; best = of[j]; }
      }
      if (best === null || !holdsWithout(of, i, grid)) continue;
      change(of[i], measures[i], -1);
      change(best, measures[i], 1);
      of[i] = best;
      moved = true;
    }
  }
  return of;
}

/**
 * La solution de secours (ZON-06) : des rectangles de tailles proches, obtenus en coupant la grille, puis chaque partie, en deux.
 * @param {Grid} grid 12 cases au moins
 * @param {number} count
 * @returns {number[]} le bloc de chaque case
 */
export function blocksOf({ cols, rows }, count, { zones: set } = TUNING) {
  const known = new Map();
  /** Le meilleur partage d'un rectangle : son défaut, et sa coupe s'il en a une. */
  const best = (w, h, parts) => {
    const key = `${w} ${h} ${parts}`;
    if (known.has(key)) return known.get(key);
    let found = { cost: Infinity };
    if (parts === 1) { if (w * h >= set.least) found = { cost: (w * h) ** 2 + (w - h) ** 2 }; } // des tailles proches, et des blocs presque carrés
    else for (let first = 1; first < parts; first++) for (const across of [true, false]) for (let at = 1; at < (across ? w : h); at++) {
      const cost = across ? best(at, h, first).cost + best(w - at, h, parts - first).cost : best(w, at, first).cost + best(w, h - at, parts - first).cost;
      if (cost < found.cost) found = { cost, first, across, at };
    }
    known.set(key, found);
    return found;
  };
  const of = Array(cols * rows).fill(0);
  let last = 0;
  const cut = (x, y, w, h, parts) => {
    const { first, across, at } = best(w, h, parts);
    if (parts === 1) {
      for (let r = y; r < y + h; r++) of.fill(last, r * cols + x, r * cols + x + w);
      last++;
    } else if (across) { cut(x, y, at, h, first); cut(x + at, y, w - at, h, parts - first); }
    else { cut(x, y, w, at, first); cut(x, y + at, w, h - at, parts - first); }
  };
  cut(0, 0, cols, rows, count);
  return of;
}

/** Les zones, numérotées du centre vers les bords (ZON-05). Tout se compare en nombres entiers : l'arrondi ne change jamais l'ordre. */
function inOrder(of, { cols, rows }) {
  const zones = new Map();
  of.forEach((zone, i) => {
    const c = i % cols, r = Math.floor(i / cols), found = zones.get(zone) ?? { cells: [], far: 0 };
    found.cells.push(cellName({ c, r }));
    found.far += (2 * c + 1 - cols) ** 2 + (2 * r + 1 - rows) ** 2; // le carré de la distance au centre, en demi-cases
    zones.set(zone, found);
  });
  // `zones` suit déjà le sens de la lecture, et le tri garde l'ordre des égalités.
  return [...zones.values()].sort((a, b) => a.far * b.cells.length - b.far * a.cells.length || b.cells.length - a.cells.length).map(({ cells }) => cells);
}

/**
 * Partage une image en zones (ZON-01 à ZON-06). La même image et la même grille donnent toujours les mêmes (ZON-09).
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image l'image de la leçon, ajustée à la grille
 * @param {Grid} grid
 * @param {number} count de `zoneCount()`
 * @param {typeof TUNING} [tuning]
 * @returns {string[][]} dans l'ordre de travail, les noms des cases de chaque zone, comme « B2 »
 */
export const zonesOf = (image, grid, count, tuning = TUNING) => finish(zoneSteps(image, grid, count, tuning));

/** `zonesOf()` par morceaux courts, sans dire leur part. */
export function* zoneSteps(image, grid, count, tuning = TUNING) {
  if (!count) return [];
  const set = tuning.zones, measures = yield* cellMeasures(image, grid, count, set);
  yield;
  const joined = joinCells(measures, grid, count, set);
  yield;
  return inOrder(joined ? adjust(joined, measures, grid, set) : blocksOf(grid, count, tuning), grid);
}
