// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'analyse d'une image : ses gris préparés, puis chaque vue, calculée une seule fois (ANA-06, ANA-17).
 * Sans navigateur ni hasard : la même image et les mêmes réglages donnent le même résultat (ANA-04).
 * Tout se calcule par morceaux, pour montrer l'avancement et pouvoir s'arrêter (ANA-03) ; `runner.js` les enchaîne.
 */
import { edgeSteps, finish, greyMix, mergeSpeckSteps, nearestToneSteps, part, settleSteps, shapeSteps, smoothSteps, stretch, toGray } from './image.js';
import { TUNING } from './tuning.js';

/** Le numéro du format rendu par `result()` : il augmente quand ce format change. */
export const SCHEMA = 2;

/** La part de chaque calcul dans la durée d'une analyse, mesurée à 1 200 pixels : la barre avance à peu près régulièrement. */
const SHARES = { greys: 0.2, forms: 0.15, lines: 0.2, tones: 0.45 };

/**
 * Les gris de l'analyse : un mélange adapté aux couleurs, étiré sur toute l'étendue, puis lissé sans toucher aux bords (ANA-09).
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @param {typeof TUNING} [tuning]
 * @returns {Float32Array}
 */
export const prepareGreys = (image, tuning = TUNING) => finish(greySteps(image, tuning));

/** `prepareGreys()` par morceaux. */
function* greySteps({ w, h, rgba }, tuning) {
  const mix = greyMix(rgba, w, h, tuning.greys);
  yield 0.15;
  let greys = toGray(rgba, mix);
  yield 0.2;
  greys = stretch(greys, tuning.greys);
  yield 0.3;
  return yield* part(smoothSteps(greys, w, h, tuning.smooth), 0.3, 0.7);
}

/**
 * Ouvre l'analyse d'une image. Rien n'est calculé avant la première demande ; un autre réglage demande une autre analyse.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray, levels?: number, mm?: number }} image `levels` : le nombre de tons
 *   (NIV-06) ; `mm` : un millimètre de la feuille, en pixels. D'office : cinq tons, sur toute la longueur d'une feuille A4.
 * @param {typeof TUNING} [tuning]
 */
export function createAnalysis(image, tuning = TUNING) {
  const { w, h, levels = 5, mm = Math.max(w, h) / 277 } = image, speck = tuning.tones.speck * mm, done = new Map();
  /** Calcule par morceaux, ou reprend ce qui l'est déjà. */
  function* once(key, compute) {
    if (!done.has(key)) done.set(key, yield* compute());
    return done.get(key);
  }
  function* greys() {
    const found = yield* once('greys', () => greySteps(image, tuning));
    image = null; // les couleurs ne servent plus (ANA-16)
    return found;
  }

  /** Les vues par morceaux. Les traits dépendent du détail, les valeurs du nombre de tons ; les gris servent à toutes. */
  const views = {
    *forms() {
      const g = yield* greys();
      return yield* once('forms', function* () {
        const { tones, blur } = tuning.forms, raw = yield* part(shapeSteps(g, w, h, tones, blur), 0, 0.7);
        return yield* part(mergeSpeckSteps(raw, w, h, tones, speck), 0.7, 0.3);
      });
    },
    *lines(detail) {
      const g = yield* greys();
      return yield* once(`lines${detail}`, () => edgeSteps(g, w, h, detail, tuning.lines));
    },
    *tones(count = levels) {
      const g = yield* greys();
      return yield* once(`tones${count}`, function* () {
        let found = yield* part(nearestToneSteps(g, w, h, count, tuning.tones), 0, 0.4);
        found = yield* part(settleSteps(found, w, h, count, tuning.tones.settle), 0.4, 0.4);
        return yield* part(mergeSpeckSteps(found, w, h, count, speck), 0.8, 0.2);
      });
    },
    *result(detail) {
      const found = {};
      let from = 0;
      for (const [name, share] of Object.entries(SHARES)) {
        found[name] = yield* part(name === 'greys' ? greys() : views[name](name === 'lines' ? detail : undefined), from, share);
        yield from += share;
      }
      const { forms, lines, tones } = found;
      return { schema: SCHEMA, tuning: structuredClone(tuning), w, h, levels, mm, detail, forms, lines, tones };
    }
  };
  const byName = new Map(Object.entries(views));

  return {
    /**
     * Une vue, ou le résultat entier, par morceaux : chacun rend la part déjà faite, de 0 à 1.
     * @param {'forms'|'lines'|'tones'|'result'} view
     * @param {number} [setting] le détail pour `lines` et `result`, le nombre de tons pour `tones`
     */
    steps(view, setting) {
      const compute = byName.get(view); // le nom peut venir d'un message : seules ces quatre vues existent
      if (typeof compute !== 'function') throw new Error('view');
      return compute(setting);
    },
    /** Les grandes formes : le ton de chaque pixel, de 0 (le plus clair) au plus foncé. */
    forms: () => finish(views.forms()),
    /** Les traits, pour un détail de 1 à 5 : 1 sur un trait, 0 ailleurs. */
    lines: detail => finish(views.lines(detail)),
    /** Les valeurs : le ton de chaque pixel, de 0 (le plus clair) au plus foncé ; `levels` tons d'office (NIV-13). */
    tones: count => finish(views.tones(count)),
    /** Le résultat entier, sans fonction : il peut se copier vers un autre fil ou s'enregistrer. */
    result: detail => finish(views.result(detail)),
    /** Oublie les vues, données à la page ; les gris restent, pour en calculer d'autres. */
    release() {
      for (const key of [...done.keys()]) if (key !== 'greys') done.delete(key);
    }
  };
}
