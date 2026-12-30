// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les réglages du niveau : l'âge, l'expérience et le parcours, avec ses étapes et ses sous-étapes. Leurs textes sont dans `texts/`.
 */

/** Les tranches d'âge : ton, colonnes d'office de la grille, taille minimale d'une case en centimètres (NIV-10), nombre de tons de gris (NIV-06), durée conseillée d'une sous-étape (null : aucune affichée), minutes de travail avant la première pause proposée (MIN-03), crayons conseillés (NIV-08), nombre de zones le plus grand (ZON-03 ; 0 : jamais). */
export const AGES = {
  enfant: { tu: true, cols: 3, cell: 5, tones: 3, min: 3, rest: 10, pencils: ['HB'], zones: 0 },
  ado: { tu: true, cols: 4, cell: 3, tones: 4, min: 5, rest: 20, pencils: ['HB', '2B', '4B'], zones: 6 },
  adulte: { tu: false, cols: 5, cell: 2.5, tones: 5, min: 10, rest: 25, pencils: ['H', 'HB', '2B', '4B', '6B'], zones: 8 },
  senior: { tu: false, cols: 4, cell: 3, tones: 4, min: null, rest: 20, pencils: ['HB', '2B', '4B'], zones: 6 }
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

/** Vrai si le parcours court a des textes pour cet âge ; le parcours long en a pour tous. */
export const hasShortTexts = age => ['enfant', 'senior'].includes(age);

/**
 * L'âge auquel parlent les consignes d'une leçon commencée : celui de la personne, sauf si son parcours n'a pas de textes pour lui (NIV-12).
 * @param {string} age l'âge de la personne
 * @param {string} first l'âge au début de la leçon
 * @param {boolean} short la leçon suit le parcours court
 * @returns {string}
 */
export const guideAge = (age, first, short) => short && !hasShortTexts(age) ? first : age;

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
  nuancer: drawing ? ['textures', 'nuances'] : ['fondre', 'modeler', 'taches', 'details', 'accents']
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

/** Les sous-étapes qui s'ouvrent case par case (ETA-12) : l'étape 2, et 5d. Ailleurs, un bouton le propose. */
export const opensCells = ({ id }) => ['traits', 'encrage', 'dessin', 'details'].includes(id);

/** Les sous-étapes dont l'image montre en couleur ce qu'il faut ajouter : un bouton le cache (ETA-19). */
export const hasMap = ({ id }) => ['modeler', 'taches', 'details', 'accents'].includes(id);

/** L'étape où les tons servent, avec l'échelle de gris (NIV-07) : les ombres, ou les grandes formes du parcours court. */
export const usesTones = ({ id, tone }) => tone > 0 || ['affiner', 'petits', 'tour'].includes(id);

/** Les crayons du guide, du plus dur au plus tendre (NIV-08). */
export const PENCILS = ['2H', 'H', 'HB', 'B', '2B', '4B', '6B'];

/** Le crayon de chaque ton à poser, du plus clair au plus foncé, selon le nombre de tons. */
const SHADES = { 3: ['2B', '6B'], 4: ['HB', '2B', '6B'], 5: ['HB', '2B', '4B', '6B'] };

/** Avec un seul crayon, la pression et les couches de chaque ton (NIV-14) : une clé de `touches`, dans les textes. */
const TOUCHES = { 3: ['double', 'strong'], 4: ['light', 'firm', 'strong'], 5: ['light', 'medium', 'firm', 'strong'] };

/** Vrai pour les âges qui dessinent toujours avec un seul crayon : le choix « J'ai un seul crayon » n'a pas de sens pour eux. */
export const hasOnePencil = age => AGES[age].pencils.length === 1;

/**
 * Les crayons conseillés (NIV-08).
 * @param {string} age
 * @param {boolean} one la personne n'a qu'un crayon (NIV-14)
 * @returns {string[]} des valeurs de `PENCILS`
 */
export const pencilsOf = (age, one) => one ? ['HB'] : AGES[age].pencils;

/**
 * Comment poser un ton : avec quel crayon, ou avec quelle pression si l'on n'en a qu'un (NIV-08, NIV-14).
 * @param {string} age
 * @param {number} tones le nombre de tons
 * @param {number} tone le ton, à partir de 1 ; 0 est le blanc du papier
 * @param {boolean} one la personne n'a qu'un crayon
 * @returns {{ touch: string } | { pencil: string, again: boolean }} `again` : le même crayon que pour le ton d'avant, en appuyant plus
 */
export function shadeOf(age, tones, tone, one) {
  if (one || hasOnePencil(age)) return { touch: TOUCHES[tones][tone - 1] };
  const { pencils } = AGES[age];
  const at = k => pencils.includes(SHADES[tones][k]) ? SHADES[tones][k] : pencils.at(-1); // sinon, le plus tendre de cet âge
  return { pencil: at(tone - 1), again: tone > 1 && at(tone - 1) === at(tone - 2) };
}

/** Les étapes qui ouvrent le guide de crayons (NIV-08) : de 3 à 5. Le parcours court finit en couleurs : le guide n'y sert pas. */
export const usesPencils = ({ n, total }) => total > 3 && n > 2;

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
