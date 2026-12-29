// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les réglages du niveau : l'âge, l'expérience et le parcours, avec ses étapes et ses sous-étapes. Leurs textes sont dans `texts/`.
 */

/** Les tranches d'âge : ton, taille de grille, nombre de tons de gris (NIV-06), durée conseillée d'une sous-étape (null : pas de chrono). */
export const AGES = {
  enfant: { tu: true, cols: 3, tones: 3, min: 3 },
  ado: { tu: true, cols: 4, tones: 4, min: 5 },
  adulte: { tu: false, cols: 5, tones: 5, min: 10 },
  senior: { tu: false, cols: 4, tones: 4, min: null }
};

/** Les nombres de tons proposés pendant la leçon (NIV-13). */
export const TONE_COUNTS = [3, 4, 5];

/** Ce que montre l'image : une photo, d'office, ou un dessin (PRJ-19). */
export const KINDS = ['photo', 'dessin'];

/** Les parcours : cinq étapes, ou trois, en couleurs (ETA-18). */
export const COURSES = ['long', 'court'];

/**
 * Le parcours d'un âge : le court pour les enfants, et pour un senior qui le choisit (ETA-18).
 * @param {string} age
 * @param {string} [course] le choix de la personne, une valeur de `COURSES`
 * @returns {{ short: boolean, tones: number }} `tones` : le nombre de tons d'office ; le parcours court en a trois, et son
 *   rendu final est en couleurs (IMG-11)
 */
export function courseOf(age, course = 'long') {
  const short = age === 'enfant' || (age === 'senior' && course === 'court');
  return { short, tones: short ? AGES.enfant.tones : AGES[age].tones };
}

/** Les sous-étapes de chaque étape du parcours court. */
const SHORT = { formes: ['cases', 'points', 'tour'], dessin: ['dessin'], couleurs: ['claires', 'foncees'] };

/**
 * Celles du parcours long : après la carte des ombres, une par ton, sauf le blanc du papier (ETA-07). Un dessin suit son encrage,
 * et n'a que deux sous-étapes à la fin (ANA-19).
 */
const long = (tones, drawing) => ({
  placer: ['grille', 'reperes', 'contours'],
  traits: [drawing ? 'encrage' : 'traits'],
  ombres: ['carte', ...{ 3: ['clair', 'fonce'], 4: ['clair', 'fonce', 'noir'], 5: ['clair', 'moyen', 'fonce', 'noir'] }[tones]],
  affiner: [drawing ? 'petits' : 'affiner'],
  nuancer: drawing ? ['textures', 'nuances'] : ['textures', 'fondre', 'modeler', 'preciser', 'accents']
});

/**
 * Toutes les sous-étapes d'une leçon, dans l'ordre (ETA-07).
 * @param {boolean} short le parcours court
 * @param {number} tones le nombre de tons de gris
 * @param {boolean} [drawing] l'image est un dessin (PRJ-19) ; le parcours court ne change pas
 * @returns {{ id: string, step: string, n: number, total: number, sub: number, of: number, tone: number, canStop: boolean }[]}
 *   `n` sur `total` : le rang de l'étape ; `sub` sur `of` : celui de la sous-étape ; `tone` : le ton à poser, 0 s'il n'y en a pas ;
 *   `canStop` : le dessin se tient seul, on peut s'arrêter là (ETA-11)
 */
export function lessonOf(short, tones, drawing = false) {
  const steps = Object.entries(short ? SHORT : long(tones, drawing));
  return steps.flatMap(([step, ids], n) => ids.map((id, sub) => ({
    id, step, n: n + 1, total: steps.length, sub: sub + 1, of: ids.length,
    tone: step === 'ombres' ? sub : 0,
    canStop: !short && (n > 2 || (n === 2 && sub === ids.length - 1))
  })));
}

/** L'étape où les tons servent, avec l'échelle de gris (NIV-07) : les ombres, ou les grandes formes du parcours court. */
export const usesTones = ({ id, tone }) => tone > 0 || ['affiner', 'petits', 'tour'].includes(id);

/** Les âges à qui l'écran de niveau propose la lecture de chaque sous-étape (VOI-05) ; les autres l'ont dans les réglages. */
export const offersReading = age => ['enfant', 'senior'].includes(age);

/**
 * L'expérience : jusqu'à quelle étape la grille s'affiche d'office, et le niveau de détail des traits (1 : très simple, 5 : très détaillé).
 */
export const EXPS = {
  debutant: { gridTo: 5, detail: 2 },
  unpeu: { gridTo: 2, detail: 3 },
  alaise: { gridTo: 1, detail: 4 }
};
