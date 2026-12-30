// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le chemin de la leçon par zone (PRJ-09, PRJ-10) : placer toute l'image, avancer zone par zone, puis réunir. Fonctions pures,
 * testées sans navigateur : chacune rend un nouvel endroit et ne change pas l'ancien.
 */
import { cellFrom } from './cells.js';
import { effortOf } from './complexity.js';
import { TUNING } from './tuning.js';
import { keepIn } from './zoom.js';

/** Les étapes qui se font une zone à la fois ; les autres portent sur toute l'image. */
const BY_ZONE = ['traits', 'ombres', 'affiner'];

/** Ce qu'on voit autour d'une zone cadrée, en part de case. */
const MARGIN = 0.25;

/** @typedef {{ cells: string[], name: string, state: string, step: string }} Zone comme dans `zoneplan.js` */
/** @typedef {{ id: string, step: string }[]} Lesson de `lessonOf()` */
/**
 * @typedef {{ at: number, way: number[], zones: Zone[] | null }} Spot `at` : le rang de la sous-étape ; `way` : les zones traversées, la
 *   dernière est celle en cours ; `zones` : `null` si la leçon n'a pas de zones
 */

/** Les rangs de la première et de la dernière sous-étape qui se font zone par zone ; rien pour le parcours court. */
export function spanOf(lesson) {
  const first = lesson.findIndex(({ step }) => step === BY_ZONE[0]), last = lesson.findLastIndex(({ step }) => step === BY_ZONE.at(-1));
  return first < 0 || last < 0 ? null : { first, last };
}

/** Le rang de la zone en cours, ou -1 quand la sous-étape porte sur toute l'image. */
export function zoneOn({ at, way, zones }, lesson) {
  const span = zones && spanOf(lesson);
  return span && at >= span.first && at <= span.last ? way.at(-1) ?? -1 : -1;
}

/**
 * Le temps à annoncer pour une zone entière, déjà commencée ou non (MIN-01).
 * @param {string[]} cells ses cases
 * @param {Lesson} lesson
 * @param {number | null} min la durée d'une sous-étape sur toute l'image, `min` dans `AGES`
 * @param {{ tally?: object[] | null, cols: number }} img `tally` : de `tallySteps()`
 * @param {typeof TUNING} [tuning]
 * @returns {number} en minutes ; 0 : rien à annoncer, pour un senior (SEN-02) ou une image non mesurée
 */
export function zoneMinutes(cells, lesson, min, { tally, cols }, tuning = TUNING) {
  if (min === null || !tally) return 0;
  const { first, last } = spanOf(lesson), { round } = tuning.zones;
  const exact = min * (last - first + 1) * cells.length / tally.length * effortOf(cells, tally, cols, tuning);
  return round * Math.ceil(exact / round - 1e-9); // 15 minutes, même calculées à un cheveu au-dessus, restent 15
}

const change = (zones, i, more) => zones.map((zone, k) => k === i ? { ...zone, ...more } : zone);

/** La prochaine zone qui n'est pas faite, dans l'ordre, en reprenant au début ; -1 si toutes le sont. */
export function nextZone(zones, from) {
  for (let k = 1; k <= zones.length; k++) if (zones[(from + k) % zones.length].state !== 'done') return (from + k) % zones.length;
  return -1;
}

/** Où s'ouvre une zone : là où elle a été laissée, sinon à sa première sous-étape. */
const rankIn = ({ state, step }, lesson) => state === 'now' ? lesson.findIndex(({ id }) => id === step) : spanOf(lesson).first;

/**
 * Ouvre une zone, choisie par la personne ou proposée à la suite. Une zone à faire devient « En cours » ; une zone faite le reste.
 * @param {Spot} spot
 * @param {Lesson} lesson
 * @param {number} i
 * @returns {Spot}
 */
export function enterZone({ way, zones }, lesson, i) {
  const at = rankIn(zones[i], lesson);
  return { at, way: [...way.filter(k => k !== i), i], zones: zones[i].state === 'todo' ? change(zones, i, { state: 'now', step: lesson[at].id }) : zones };
}

/** Retient la sous-étape d'une zone en cours, pour y revenir. */
const stay = (spot, lesson) => {
  const i = zoneOn(spot, lesson);
  return i < 0 || spot.zones[i].state !== 'now' ? spot : { ...spot, zones: change(spot.zones, i, { step: lesson[spot.at].id }) };
};

/** Marque la zone en cours comme faite, à sa dernière sous-étape. */
export function finishZone(spot, lesson) {
  const i = zoneOn(spot, lesson);
  return i < 0 || spot.at !== spanOf(lesson).last ? spot : { ...spot, zones: change(spot.zones, i, { state: 'done', step: '' }) };
}

/**
 * La suite de la leçon. Après la dernière sous-étape d'une zone vient la zone suivante, puis toute l'image quand elles sont toutes faites.
 * @param {Spot} spot
 * @param {Lesson} lesson
 * @returns {Spot | null} rien à la fin de la leçon
 */
export function stepOn(spot, lesson) {
  const span = spot.zones && spanOf(lesson);
  if (span && [span.first - 1, span.last].includes(spot.at)) {
    const done = finishZone(spot, lesson), i = nextZone(done.zones, zoneOn(spot, lesson));
    // Sans zone à faire, le retour depuis l'étape 5 mène à la dernière.
    return i < 0 ? { ...done, at: span.last + 1, way: done.way.length ? done.way : [done.zones.length - 1] } : enterZone(done, lesson, i);
  }
  return spot.at < lesson.length - 1 ? stay({ ...spot, at: spot.at + 1 }, lesson) : null;
}

/**
 * La sous-étape d'avant (UX-03). Depuis la première d'une zone : la zone d'où l'on vient, puis l'étape 1.
 * @param {Spot} spot
 * @param {Lesson} lesson
 * @returns {Spot | null} rien au début de la leçon
 */
export function stepBack(spot, lesson) {
  const { at, way, zones } = spot, span = zones && spanOf(lesson);
  if (at === 0) return null;
  if (!span || at !== span.first) return stay({ ...spot, at: at - 1 }, lesson);
  const before = way.slice(0, -1);
  if (!before.length) return { ...spot, at: at - 1, way: [] };
  const zone = zones[before.at(-1)];
  return { ...spot, at: zone.state === 'done' ? span.last : rankIn(zone, lesson), way: before };
}

/**
 * Accepter les zones pendant la leçon : ce qui est déjà dessiné sur toute l'image compte pour chaque zone.
 * @param {Spot} spot
 * @param {Lesson} lesson
 * @returns {Spot}
 */
export function joinZones({ at, zones }, lesson) {
  const { first, last } = spanOf(lesson), way = [];
  if (at < first) return { at, way, zones };
  if (at > last) return { at, way: zones.map((_, i) => i), zones: zones.map(zone => ({ ...zone, state: 'done', step: '' })) };
  const caught = at === first ? zones : zones.map(zone => zone.state === 'done' ? zone : { ...zone, state: 'now', step: lesson[Math.max(at, rankIn(zone, lesson))].id });
  const i = nextZone(caught, -1);
  return i < 0 ? { at, way: [zones.length - 1], zones: caught } : enterZone({ way, zones: caught }, lesson, i);
}

/** Les mêmes zones traversées après un changement de zones : une zone commencée garde ses cases, mais son numéro peut changer (PRJ-08). */
export const followWay = (way, before, after) => way.map(i => after.findIndex(({ cells }) => cells.includes(before[i].cells[0])));

/**
 * Vérifie qu'un projet gardé peut reprendre à cet endroit.
 * @param {{ at: number, way: unknown, zones: Zone[] }} spot
 * @param {Lesson} lesson
 */
export function isSpot({ at, way, zones }, lesson) {
  const { first, last } = spanOf(lesson), known = lesson.slice(first, last + 1).map(({ id }) => id);
  return Array.isArray(way) && new Set(way).size === way.length && way.every(i => Number.isInteger(i) && zones[i] && zones[i].state !== 'todo')
    && (at < first) === (way.length === 0) && zones.every(({ state, step }) => state === 'now' ? known.includes(step) : step === '');
}

/**
 * Le regard qui cadre une zone (ZON-10), avec un peu de ses voisines.
 * @param {Zone} zone
 * @param {number} cols
 * @param {number} rows
 * @param {number} most le plus grand zoom
 */
export function lookAt({ cells }, cols, rows, most) {
  const all = cells.map(cellFrom), range = list => [Math.min(...list), Math.max(...list) + 1];
  const [left, right] = range(all.map(({ c }) => c)), [top, bottom] = range(all.map(({ r }) => r));
  const zoom = Math.min(cols / (right - left + 2 * MARGIN), rows / (bottom - top + 2 * MARGIN));
  return keepIn({ zoom, x: (left + right) / 2 / cols, y: (top + bottom) / 2 / rows }, most);
}
