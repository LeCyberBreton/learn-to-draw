// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le score de complexité : cette image est-elle trop chargée pour être dessinée telle quelle (CPX-01, CPX-02) ? Il parle
 * de l'image, jamais de la personne (CPX-07). Fonctions pures, testables sans navigateur.
 */
import { cellFrom } from './cells.js';
import { blur, finish, greyMix, nearestTones, settle, stretch, toGray } from './image.js';
import { TUNING } from './tuning.js';

/** @typedef {{ contours: number, greys: number, regions: number, texture: number, spread: number }} Measures */

/** Les niveaux, du plus simple au plus chargé ; leurs noms et leurs descriptions sont dans les textes. */
export const LEVELS = ['simple', 'medium', 'busy', 'crowded'];

/**
 * Réduit l'image à une taille fixe : chaque point est la moyenne exacte de la surface qu'il remplace, même un morceau de pixel.
 * La même image donne ainsi presque les mêmes points à toutes les tailles. Une petite image n'est pas agrandie.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @param {number} grid le plus grand côté, en points
 * @returns {{ w: number, h: number, rgba: Uint8ClampedArray }} sans transparence : un pixel transparent compte comme blanc
 */
export function reduce({ w, h, rgba }, grid) {
  const scale = Math.min(1, grid / Math.max(w, h)), gw = Math.max(1, Math.round(w * scale)), gh = Math.max(1, Math.round(h * scale));
  const out = new Uint8ClampedArray(gw * gh * 4), sums = new Float64Array(gw * 3), kx = w / gw, ky = h / gh;
  for (let y = 0; y < gh; y++) {
    const top = y * ky, bottom = Math.min(h, top + ky);
    sums.fill(0);
    for (let v = Math.floor(top); v < bottom; v++) {
      const tall = Math.min(bottom, v + 1) - Math.max(top, v);
      for (let x = 0; x < gw; x++) {
        const left = x * kx, right = Math.min(w, left + kx);
        for (let u = Math.floor(left); u < right; u++) {
          const j = (v * w + u) * 4, part = tall * (Math.min(right, u + 1) - Math.max(left, u)), a = rgba[j + 3] / 255, white = 255 * (1 - a);
          for (let c = 0; c < 3; c++) sums[3 * x + c] += part * (rgba[j + c] * a + white);
        }
      }
    }
    for (let x = 0; x < gw; x++) {
      const k = (y * gw + x) * 4;
      for (let c = 0; c < 3; c++) out[k + c] = sums[3 * x + c] / (kx * ky);
      out[k + 3] = 255;
    }
  }
  return { w: gw, h: gh, rgba: out };
}

/** Les points de contour : la pente du gris y dépasse un seuil fixe, et celle des deux points voisins dans son sens. */
function contours(soft, w, h, least) {
  const slope = new Float32Array(w * h), across = new Int32Array(w * h), out = new Uint8Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, a = soft[i - w - 1], b = soft[i - w + 1], c = soft[i + w - 1], d = soft[i + w + 1];
    const dx = (b + 2 * soft[i + 1] + d - a - 2 * soft[i - 1] - c) / 8, dy = (c + 2 * soft[i + w] + d - a - 2 * soft[i - w] - b) / 8;
    slope[i] = Math.sqrt(dx * dx + dy * dy);
    // Le voisin dans le sens de la pente : à côté, dessous ou en biais (limites à 22,5 et 67,5 degrés).
    const ax = Math.abs(dx), ay = Math.abs(dy);
    across[i] = ay < 0.4142 * ax ? 1 : ax < 0.4142 * ay ? w : dx * dy > 0 ? w + 1 : w - 1;
  }
  for (let i = 0; i < out.length; i++) if (slope[i] >= least && slope[i] > slope[i - across[i]] && slope[i] >= slope[i + across[i]]) out[i] = 1;
  return out;
}

/**
 * Ce que vaut une quantité face à un seuil : 0 jusqu'à la moitié du seuil, 1 à partir d'une fois et demie, en partie entre les
 * deux. Un point de plus ou de moins, dans la même image à une autre taille, ne fait donc pas basculer le score.
 */
const share = (amount, limit) => Math.min(1, Math.max(0, amount / limit - 0.5));

/**
 * Le nombre de taches d'un seul ton, celles d'environ `least` points comptant en partie.
 * @param {(points: Int32Array, amount: number) => void} [onRegion] reçoit les points de chaque tache comptée, et ce qu'elle compte
 */
function countRegions(tones, w, least, onRegion = () => { }) {
  const seen = new Uint8Array(tones.length), queue = new Int32Array(tones.length);
  let found = 0;
  for (let s = 0; s < tones.length; s++) {
    if (seen[s]) continue;
    let last = 0;
    const visit = j => { if (!seen[j] && tones[j] === tones[s]) { seen[j] = 1; queue[last++] = j; } };
    visit(s);
    for (let at = 0; at < last; at++) {
      const i = queue[at], x = i % w;
      if (x > 0) visit(i - 1);
      if (x < w - 1) visit(i + 1);
      if (i >= w) visit(i - w);
      if (i + w < tones.length) visit(i + w);
    }
    const amount = share(last, least);
    found += amount;
    if (amount) onRegion(queue.subarray(0, last), amount);
  }
  return found;
}

/** La courbure du gris à un point qui n'est pas au bord : l'écart avec ses voisins. */
const bendAt = (soft, i, w) => Math.abs(4 * soft[i] - soft[i - 1] - soft[i + 1] - soft[i - w] - soft[i + w]);

/** La variété des gris, en bits, d'un histogramme de `n` points. */
const varietyOf = (hist, n) => hist.reduce((sum, k) => k ? sum - k / n * Math.log2(k / n) : sum, 0);

/** L'image réduite, ses gris et ses contours, par morceaux. `small` : une image plus petite que la trame a moins de points pour la même longueur de trait ; ses parts y sont ramenées. */
function* surveySteps(image, tuning) {
  const set = tuning.complexity, { w, h, rgba } = reduce(image, set.grid);
  yield 0.2;
  const greys = stretch(toGray(rgba, greyMix(rgba, w, h, tuning.greys)), tuning.greys), soft = blur(greys, w, h, set.blur);
  return { w, h, greys, soft, small: Math.min(1, Math.max(w, h) / set.grid), lines: contours(soft, w, h, set.slope) };
}

/** Le ton de chaque point, pour compter les surfaces. */
const surfaces = ({ w, h, greys }, tuning) => settle(nearestTones(greys, w, h, tuning.complexity.tones, tuning.tones), w, h, tuning.complexity.tones, tuning.tones.settle);

/**
 * Les cinq mesures du score, sur l'image réduite, par morceaux : chacun rend la part déjà faite.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @param {typeof TUNING} [tuning]
 * @returns {Generator<number, Measures>} `contours` : part des points
 *   de contour ; `greys` : variété des gris, en bits ; `regions` : nombre de surfaces ; `texture` : écart moyen d'un point avec
 *   ses voisins ; `spread` : part des cases chargées
 */
export function* measureSteps(image, tuning = TUNING) {
  const set = tuning.complexity, survey = yield* surveySteps(image, tuning), { w, h, greys, soft, small, lines } = survey, n = w * h, size = Math.max(w, h);
  yield 0.5;

  const hist = new Float64Array(set.classes);
  for (let i = 0; i < n; i++) hist[Math.min(set.classes - 1, Math.floor(greys[i] * set.classes / 256))]++;

  let bend = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) bend += bendAt(soft, y * w + x, w);

  const most = Math.min(set.cells, size), cols = Math.max(1, Math.round(most * w / size)), rows = Math.max(1, Math.round(most * h / size));
  const inside = new Float64Array(cols * rows), area = new Float64Array(cols * rows);
  let length = 0;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const cell = Math.floor(y * rows / h) * cols + Math.floor(x * cols / w);
    area[cell]++;
    inside[cell] += lines[i];
    length += lines[i];
  }

  yield 0.7;
  return {
    contours: small * length / n,
    greys: varietyOf(hist, n),
    regions: countRegions(surfaces(survey, tuning), w, set.region * n),
    texture: small * bend / n,
    spread: inside.reduce((sum, k, cell) => sum + share(small * k, set.full * area[cell]), 0) / (cols * rows)
  };
}

/** @typedef {{ area: number, contours: number, texture: number, regions: number, full: number, hist: number[] }} Tally ce qu'une case de la grille apporte aux mesures */

/**
 * Ce que chaque case de la grille apporte aux mesures du score, par morceaux (CPX-04). Une zone est la somme de ses cases : la
 * changer ne demande donc pas de remesurer l'image.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image l'image de la leçon, ajustée à la grille
 * @param {{ cols: number, rows: number }} grid
 * @param {typeof TUNING} [tuning]
 * @returns {Generator<number, Tally[]>} dans le sens de la lecture
 */
export function* tallySteps(image, { cols, rows }, tuning = TUNING) {
  const set = tuning.complexity, survey = yield* surveySteps(image, tuning), { w, h, greys, soft, small, lines } = survey, n = w * h;
  yield 0.5;
  const cells = Array.from({ length: cols * rows }, () => ({ area: 0, contours: 0, texture: 0, regions: 0, full: 0, hist: Array(set.classes).fill(0) }));
  const at = i => cells[Math.floor(Math.floor(i / w) * rows / h) * cols + Math.floor(i % w * cols / w)];
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const cell = at(i);
    cell.area++;
    cell.contours += small * lines[i];
    cell.hist[Math.min(set.classes - 1, Math.floor(greys[i] * set.classes / 256))]++;
    if (x > 0 && y > 0 && x < w - 1 && y < h - 1) cell.texture += small * bendAt(soft, i, w);
  }
  yield 0.7;
  // Une surface à cheval sur plusieurs cases compte dans chacune, selon la part qui s'y trouve.
  countRegions(surfaces(survey, tuning), w, set.region * n, (points, amount) => { for (const i of points) at(i).regions += amount / points.length; });
  for (const cell of cells) cell.full = cell.area ? share(cell.contours, set.full * cell.area) : 0; // une image plus petite que la grille
  return cells;
}

/**
 * Les mesures du score limitées à quelques cases (CPX-04). Les surfaces sont ramenées à toute l'image, pour garder les mêmes bornes.
 * @param {Tally[]} cells celles de la zone
 * @param {number} whole le nombre de points de toute l'image
 * @returns {Measures}
 */
export function gather(cells, whole) {
  const sum = key => cells.reduce((all, cell) => all + cell[key], 0), area = sum('area') || 1;
  return {
    contours: sum('contours') / area,
    greys: varietyOf(cells[0].hist.map((_, k) => cells.reduce((all, { hist }) => all + hist[k], 0)), area),
    regions: sum('regions') * whole / area,
    texture: sum('texture') / area,
    spread: sum('full') / cells.length
  };
}

/**
 * Le facteur de difficulté d'une zone (CPX-04) : de `calm` à `crowded`, 1 au milieu du score. Il sert à la durée, et n'est jamais montré (CPX-07).
 * @param {string[]} names les cases de la zone, comme « B2 »
 * @param {Tally[]} tally de `tallySteps()`
 * @param {number} cols
 * @param {typeof TUNING} [tuning]
 * @returns {number}
 */
export function effortOf(names, tally, cols, { complexity, zones: { effort: { calm, crowded } } } = TUNING) {
  const cells = names.map(cellFrom).map(({ c, r }) => tally[r * cols + c]), { score } = rate(gather(cells, tally.reduce((all, { area }) => all + area, 0)), complexity);
  return calm * (crowded / calm) ** (score / 100);
}

/**
 * Vrai si une case agrandie est chargée : elle reçoit alors une sous-grille (ETA-14). La part de contours et son seuil sont ceux du
 * score, à la même échelle : agrandir la case n'y change presque rien.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image la case et ses alentours
 * @param {{ x: number, y: number, w: number, h: number }} cell la case, en pixels de cette image
 * @param {number} ratio le grand côté de la page face à celui de cette image
 * @param {{ mix: number[], low: number, range: number }} scale les gris de la page
 * @param {typeof TUNING} [tuning]
 */
export function isBusyCell(image, cell, ratio, { mix, ...scale }, { greys, complexity: set } = TUNING) {
  const { w, h, rgba } = reduce(image, set.grid / ratio), k = w / image.w;
  const lines = contours(blur(stretch(toGray(rgba, mix), greys, scale), w, h, set.blur), w, h, set.slope);
  let length = 0, area = 0;
  for (let y = Math.round(cell.y * k); y < Math.min(h, Math.round((cell.y + cell.h) * k)); y++) {
    for (let x = Math.round(cell.x * k); x < Math.min(w, Math.round((cell.x + cell.w) * k)); x++) { area++; length += lines[y * w + x]; }
  }
  return length >= set.full * area;
}

/** `measureSteps()` d'un trait. */
export const measure = (image, tuning = TUNING) => finish(measureSteps(image, tuning));

/**
 * Le rang du niveau d'un score dans `LEVELS` (CPX-02).
 * @param {number} score
 * @param {typeof TUNING.complexity} [set]
 * @returns {number}
 */
export const levelOf = (score, { levels } = TUNING.complexity) => levels.filter(last => score > last).length;

/**
 * Ce que l'écran du résultat propose pour un niveau (CPX-03). La personne peut toujours continuer.
 * @param {string} level une valeur de `LEVELS`
 * @param {boolean} canCrop la photo peut être recadrée ; l'image d'exemple, non (CAD-01)
 * @returns {{ part: boolean, anyway: boolean, simpler: boolean }} `part` : garder une partie est l'action par défaut ;
 *   `anyway` : continuer se dit « quand même » ; `simpler` : une image plus simple aiderait
 */
export function adviceFor(level, canCrop) {
  const simpler = LEVELS.indexOf(level) >= LEVELS.indexOf('busy');
  return { part: simpler && canCrop, anyway: level === 'crowded', simpler };
}

/**
 * Les points que chaque mesure apporte au score : de 0 à son poids.
 * @param {Measures} measures
 * @param {typeof TUNING.complexity} [set]
 * @returns {Measures}
 */
export const pointsOf = (measures, set = TUNING.complexity) => Object.fromEntries(Object.entries(set.measures)
  .map(([name, { weight, from, to }]) => [name, weight * Math.min(1, Math.max(0, (measures[name] - from) / (to - from)))]));

/**
 * Le score et le niveau tirés de mesures déjà faites : changer un poids ou une borne ne demande pas de remesurer l'image.
 * @param {Measures} measures
 * @param {typeof TUNING.complexity} [set]
 * @returns {{ score: number, level: string }} `level` : une valeur de `LEVELS`
 */
export function rate(measures, set = TUNING.complexity) {
  const score = Math.round(Object.values(pointsOf(measures, set)).reduce((sum, points) => sum + points, 0));
  return { score, level: LEVELS[levelOf(score, set)] };
}

/**
 * Le score d'une image, de 0 (très simple) à 100 (très chargée), son niveau et ses mesures (CPX-01, CPX-02).
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @param {typeof TUNING} [tuning]
 * @returns {{ score: number, level: string, measures: Measures }} `level` : une valeur de `LEVELS`
 */
export function complexityOf(image, tuning = TUNING) {
  return finish(complexitySteps(image, tuning));
}

/** `complexityOf()` par morceaux. */
export function* complexitySteps(image, tuning = TUNING) {
  const measures = yield* measureSteps(image, tuning);
  return { ...rate(measures, tuning.complexity), measures };
}
