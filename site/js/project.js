// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le projet gardé sur l'appareil : ce qu'il contient, sa relecture et sa copie de la photo (SUI-02, DON-02, DON-06, DON-08).
 * Fonctions pures, testées sans navigateur.
 */
import { cellName } from './cells.js';
import { LEVELS } from './complexity.js';
import { SHEETS } from './grid.js';
import { AGES, EXPS, TONE_COUNTS, hasShortTexts, lessonOf } from './levels.js';
import { readZones } from './zoneplan.js';
import { isSpot } from './zoneway.js';

/** Le numéro du format. Il augmente quand un champ change ; `UPGRADES` dit alors comment lire l'ancien (DON-02). */
export const FORMAT = 3;

/** Pour chaque ancien format, la fonction qui en fait le suivant. */
const UPGRADES = {
  1: old => ({ ...old, format: 2, zones: null }), // les zones (PRJ-08)
  2: old => ({ ...old, format: 3, way: [], shaded: false }) // la leçon par zone (PRJ-09)
};

/**
 * La copie de la photo : son plus grand côté, en pixels, et sa qualité JPEG. Assez pour que la case agrandie garde ses petits
 * éléments (ETA-16) ; les mesures sont dans documentation/application/architecture.md.
 */
export const COPY_SIDE = 3200, COPY_QUALITY = 0.85;

/** Les nombres permis pour le détail des traits. */
const DETAILS = [1, 2, 3, 4, 5];
/** Au-delà, aucune grille ni aucune image de travail de l'application. */
const MOST_CELLS = 100, MOST_PIXELS = 1600 * 1600;

/**
 * Le projet à garder : de quoi rouvrir la même leçon au même endroit. Ni nom de fichier, ni date.
 * @param {object} st l'état de l'application, dont la leçon est commencée
 * @returns {object} sans fonction ni image
 */
export function projectOf({ img, lesson, at, way = [], detail, cells, cell, done }) {
  const { age, exp, sheet, cols, rows, cell: size, width, height, w, h, levels, colored, drawing, tones, score, zones = null, zoned = false, shaded = false } = img;
  return {
    format: FORMAT, age, exp, sheet, cols, rows, size, width, height, w, h, levels, colored, drawing, tones,
    score: score ? { score: score.score, level: score.level, measures: { ...score.measures } } : null,
    step: lesson[at].id, detail, cells, cell: cell && { c: cell.c, r: cell.r },
    zones: zoned && zones ? zones.map(({ cells: names, name, state, step }) => ({ cells: [...names], name, state, step })) : null, way: [...way], shaded,
    done: Object.fromEntries(Object.entries(done).filter(([, names]) => names.size).map(([id, names]) => [id, [...names]]))
  };
}

const isCount = (v, most) => Number.isInteger(v) && v > 0 && v <= most;
const isBoolean = v => typeof v === 'boolean';
const isObject = v => typeof v === 'object' && v !== null;

/** Recopie un projet champ par champ ; une valeur inattendue est une erreur. */
function checked(p) {
  const need = ok => { if (!ok) throw new Error('project'); };
  const { id, age, exp, sheet, cols, rows, size, width, height, w, h, levels, colored, drawing, tones, score, step, detail, cells, cell, done, zones, way, shaded } = p;
  need(typeof id === 'string' && /^[0-9a-f]{32}$/.test(id));
  need(Object.hasOwn(AGES, age) && Object.hasOwn(EXPS, exp) && Object.hasOwn(SHEETS, sheet));
  need(isCount(cols, MOST_CELLS) && isCount(rows, MOST_CELLS) && Number.isFinite(size) && size > 0);
  need(isCount(width, 1e6) && isCount(height, 1e6) && isCount(w, MOST_PIXELS) && isCount(h, MOST_PIXELS) && w * h <= MOST_PIXELS);
  need(TONE_COUNTS.includes(levels) && TONE_COUNTS.includes(tones) && isBoolean(colored) && isBoolean(drawing) && isBoolean(shaded));
  need(!colored || hasShortTexts(age)); // sinon, aucune consigne à montrer
  need(DETAILS.includes(detail) && (cells === null || isBoolean(cells)) && isObject(done));
  const lesson = lessonOf(colored, tones, drawing), steps = lesson.map(s => s.id), every = TONE_COUNTS.flatMap(n => lessonOf(colored, n, drawing).map(s => s.id));
  need(steps.includes(step));
  const inGrid = c => isObject(c) && Number.isInteger(c.c) && Number.isInteger(c.r) && c.c >= 0 && c.r >= 0 && c.c < cols && c.r < rows;
  need(cell === null || inGrid(cell));
  const names = new Set(Array.from({ length: cols * rows }, (_, i) => cellName({ c: i % cols, r: Math.floor(i / cols) })));
  for (const [key, list] of Object.entries(done)) need(every.includes(key) && Array.isArray(list) && list.every(name => names.has(name)));
  if (score !== null) need(isObject(score) && Number.isFinite(score.score) && LEVELS.includes(score.level) && isObject(score.measures) && Object.values(score.measures).every(Number.isFinite));
  // Abîmées, ou si l'on ne peut pas y revenir, les zones sont à proposer de nouveau.
  const plan = zones === null || colored ? null : readZones(zones, { cols, rows }) ?? [];
  const fits = plan?.length > 0 && isSpot({ at: steps.indexOf(step), way, zones: plan }, lesson);
  return {
    id, format: FORMAT, age, exp, sheet, cols, rows, size, width, height, w, h, levels, colored, drawing, tones,
    score: score && { score: score.score, level: score.level, measures: { ...score.measures } },
    step, detail, cells, cell: cell && { c: cell.c, r: cell.r },
    zones: plan && (fits ? plan : []), way: fits ? [...way] : [], shaded,
    done: Object.fromEntries(Object.entries(done).map(([key, list]) => [key, [...new Set(list)]]))
  };
}

/**
 * Relit un projet gardé, même par une version précédente. Rien n'en est repris sans être vérifié (DON-02).
 * @param {unknown} saved
 * @param {{ format?: number, upgrades?: Record<number, (old: object) => object> }} [options]
 * @returns {{ state: 'kept', project: object } | { state: 'broken' | 'newer' }} `newer` : gardé par une version plus récente
 */
export function readProject(saved, { format = FORMAT, upgrades = UPGRADES } = {}) {
  try {
    if (!Number.isInteger(saved.format) || saved.format < 1) return { state: 'broken' };
    if (saved.format > format) return { state: 'newer' };
    let project = saved;
    for (let n = saved.format; n < format; n++) project = upgrades[n](project);
    return { state: 'kept', project: checked(project) };
  } catch (e) { return { state: 'broken' }; }
}

/**
 * Relit les images d'un projet.
 * @param {unknown} saved
 * @param {{ id: string, w: number, h: number }} project de `readProject()`
 * @returns {{ rgba: Uint8ClampedArray, copy: Uint8Array | null } | null} rien si elles sont abîmées ou d'un autre projet
 */
export function readImages(saved, { id, w, h }) {
  const { id: owner, rgba, copy } = saved ?? {};
  if (owner !== id || !(rgba instanceof Uint8ClampedArray) || rgba.length !== w * h * 4) return null;
  return copy === null || copy instanceof Uint8Array ? { rgba, copy } : null;
}

/**
 * Où en est un projet gardé, sans ses images : de quoi le dire à l'accueil (UX-02).
 * @param {{ colored: boolean, tones: number, drawing: boolean, step: string }} project de `readProject()`
 * @returns {{ lesson: ReturnType<typeof lessonOf>, at: number }}
 */
export function placeIn({ colored, tones, drawing, step }) {
  const lesson = lessonOf(colored, tones, drawing);
  return { lesson, at: lesson.findIndex(s => s.id === step) };
}

/**
 * L'inverse de `projectOf()` : l'état d'une leçon reprise (PRJ-15). Il reste à ouvrir l'analyse de `img`.
 * @param {object} project de `readProject()`
 * @param {{ rgba: Uint8ClampedArray, copy: Uint8Array | null }} images de `readImages()`
 * @returns {{ img: object, lesson: object[], at: number, way: number[], detail: number, cells: boolean | null, cell: { c: number, r: number } | null,
 *   done: Record<string, Set<string>> }}
 */
export function lessonFrom(project, { rgba, copy }) {
  const { age, exp, sheet, cols, rows, size, width, height, w, h, levels, colored, drawing, tones, score, detail, cells, cell, done, zones, way, shaded } = project;
  const side = copy && jpegSize(copy); // une copie illisible ne sert pas : les cases viennent alors de l'image de la leçon
  return {
    img: {
      age, exp, sheet, cols, rows, cell: size, width, height, w, h, levels, colored, drawing, tones, score, rgba, copy, zones, zoned: zones !== null, shaded,
      mm: w / (cols * size * 10), begun: true, resumed: true,
      // La copie montre toute la page : une case s'y relit comme dans la photo d'origine (ETA-16).
      file: side && new Blob([copy], { type: 'image/jpeg' }), origin: side && { frame: { x: 0, y: 0, ...side }, size: side, turns: 0 }
    },
    ...placeIn(project), way, detail, cells, cell,
    done: Object.fromEntries(Object.entries(done).map(([id, names]) => [id, new Set(names)]))
  };
}

/** Un numéro au hasard, pour ne pas confondre deux projets ouverts dans deux onglets. */
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');

/**
 * Un JPEG sans aucune note : position, appareil, date, commentaire (DON-08). Le navigateur n'en met pas, ou presque ; ici, c'est sûr.
 * @param {Uint8Array} bytes
 * @returns {Uint8Array | null} rien si ce n'est pas un JPEG entier
 */
export function bareJpeg(bytes) {
  if (bytes[0] !== 0xFF || bytes[1] !== 0xD8) return null;
  const parts = [bytes.subarray(0, 2)];
  for (let at = 2; at + 4 <= bytes.length && bytes[at] === 0xFF;) {
    const kind = bytes[at + 1];
    if (kind === 0xDA) { // l'image elle-même, jusqu'à la fin
      parts.push(bytes.subarray(at));
      const out = new Uint8Array(parts.reduce((n, part) => n + part.length, 0));
      let to = 0;
      for (const part of parts) { out.set(part, to); to += part.length; }
      return out;
    }
    const end = at + 2 + (bytes[at + 2] << 8 | bytes[at + 3]);
    // Restent l'en-tête JFIF (E0) et la marque de couleur (EE), nécessaires pour relire l'image.
    const isNote = kind === 0xFE || (kind >= 0xE1 && kind <= 0xEF && kind !== 0xEE);
    if (!isNote) parts.push(bytes.subarray(at, end));
    at = end;
  }
  return null;
}

/**
 * La taille d'un JPEG, lue dans son en-tête, sans le décoder.
 * @param {Uint8Array} bytes
 * @returns {{ w: number, h: number } | null}
 */
export function jpegSize(bytes) {
  if (bytes[0] !== 0xFF || bytes[1] !== 0xD8) return null;
  for (let at = 2; at + 9 <= bytes.length && bytes[at] === 0xFF; at += 2 + (bytes[at + 2] << 8 | bytes[at + 3])) {
    const kind = bytes[at + 1];
    if (kind < 0xC0 || kind > 0xCF || [0xC4, 0xC8, 0xCC].includes(kind)) continue; // seuls ces segments disent la taille
    const h = bytes[at + 5] << 8 | bytes[at + 6], w = bytes[at + 7] << 8 | bytes[at + 8];
    return w && h ? { w, h } : null;
  }
  return null;
}
