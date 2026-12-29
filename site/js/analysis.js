// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'analyse d'une image : ses gris préparés, puis chaque vue, calculée une seule fois (ANA-06, ANA-17).
 * Sans navigateur ni hasard : la même image et les mêmes réglages donnent le même résultat (ANA-04).
 */
import { edges, greyMix, posterize, settle, shapes, smooth, stretch, toGray } from './image.js';
import { TUNING } from './tuning.js';

/** Le numéro du format rendu par `result()` : il augmente quand ce format change. */
export const SCHEMA = 1;

/**
 * Les gris de l'analyse : un mélange adapté aux couleurs, étiré sur toute l'étendue, puis lissé sans toucher aux bords (ANA-09).
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @param {typeof TUNING} [tuning]
 * @returns {Float32Array}
 */
export function prepareGreys({ w, h, rgba }, tuning = TUNING) {
  const greys = stretch(toGray(rgba, greyMix(rgba, w, h, tuning.greys)), tuning.greys);
  return smooth(greys, w, h, tuning.smooth);
}

/**
 * Ouvre l'analyse d'une image. Rien n'est calculé avant la première demande ; un autre réglage demande une autre analyse.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @param {typeof TUNING} [tuning]
 */
export function createAnalysis(image, tuning = TUNING) {
  const { w, h } = image, done = new Map();
  const once = (key, compute) => {
    if (!done.has(key)) done.set(key, compute());
    return done.get(key);
  };
  const greys = () => once('greys', () => prepareGreys(image, tuning));

  /** Les grandes formes : le ton de chaque pixel, de 0 (le plus foncé) au plus clair. */
  const forms = () => once('forms', () => shapes(greys(), w, h, tuning.forms.tones, tuning.forms.blur));
  /** Les traits, pour un détail de 1 à 5 : 1 sur un trait, 0 ailleurs. */
  const lines = detail => once(`lines${detail}`, () => edges(greys(), w, h, detail, tuning.lines));
  /** Les valeurs : le ton de chaque pixel, de 0 (le plus foncé) au plus clair. */
  const tones = () => once('tones', () => settle(posterize(greys(), tuning.tones.count), w, h, tuning.tones.count, tuning.tones.settle));

  return {
    forms, lines, tones,
    /** Le résultat entier, sans fonction : il peut se copier vers un autre fil ou s'enregistrer. */
    result: detail => ({ schema: SCHEMA, tuning: structuredClone(tuning), w, h, detail, forms: forms(), lines: lines(detail), tones: tones() })
  };
}
