// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'analyse d'une image : ses gris préparés, puis chaque vue, calculée une seule fois (ANA-06, ANA-17).
 * Sans navigateur ni hasard : la même image et les mêmes réglages donnent le même résultat (ANA-04).
 * Tout se calcule par morceaux, pour montrer l'avancement et pouvoir s'arrêter (ANA-03) ; `runner.js` les enchaîne.
 */
import { finish, flatTones, free, greyMix, greyRange, lightCounts, mergeSpeckSteps, nearestToneSteps, part, scratch, settleSteps, shapeSteps, smooth, smoothSteps, stretch, toGray } from './image.js';
import { gridRows } from './grid.js';
import { envelope, formBorders, massBorders, shadowMap } from './guides.js';
import { inkOver, inkSteps } from './ink.js';
import { coarseSteps, darkTone, finishSteps } from './layers.js';
import { LINE, drawLines, outlineSteps, shrinkColors } from './outlines.js';
import { crayonSteps, pencilSteps } from './target.js';
import { complexitySteps, isBusyCell, tallySteps } from './complexity.js';
import { addNear } from './cells.js';
import { TUNING, closeTuning } from './tuning.js';

/** Le numéro du format rendu par `result()` : il augmente quand ce format change. */
export const SCHEMA = 7;

/** La part de chaque calcul dans la durée d'une analyse, mesurée à 1 200 pixels : la barre avance à peu près régulièrement.
    Les tons, qui prennent le plus de mémoire, passent avant les autres vues (ANA-16). */
const SHARES = { target: 0.23, layers: 0.45, forms: 0.1, lines: 0.2, guides: 0.02 };

/** Ce que `release()` garde. */
const KEPT = ['score', 'greys', 'colors', 'fine', 'outline', 'model', 'scale', 'busy', 'tally'];

/**
 * Les gris de l'analyse : un mélange adapté aux couleurs, étiré sur toute l'étendue, puis lissé sans toucher aux bords (ANA-09).
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray }} image
 * @param {typeof TUNING} [tuning]
 * @returns {Float32Array}
 */
export const prepareGreys = (image, tuning = TUNING) => smooth(finish(stretchedSteps(image, tuning)), image.w, image.h, tuning.smooth);

/**
 * Les gris étirés, avant le lissage : ils gardent les textures, dont le rendu final a besoin. `keep` reçoit le mélange et l'étendue ;
 * une case agrandie reprend ceux de la page, `scale`, pour que ses gris soient les mêmes (ETA-16).
 */
function* stretchedSteps({ w, h, rgba }, tuning, scale = null, keep = () => { }) {
  const mix = scale?.mix ?? greyMix(rgba, w, h, tuning.greys);
  yield 0.5;
  const greys = toGray(rgba, mix), { low, range } = scale ?? greyRange(greys, tuning.greys);
  yield 0.7;
  keep({ mix, low, range });
  return stretch(greys, tuning.greys, { low, range }, greys);
}

/**
 * Ouvre l'analyse d'une image. Rien n'est calculé avant la première demande ; un autre réglage demande une autre analyse.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray, levels?: number, mm?: number, colored?: boolean, drawing?: boolean, cols?: number, rows?: number, score?: object, page?: object, own?: boolean }} image `levels` : le
 *   nombre de tons (NIV-06) ; `mm` : un millimètre de la feuille, en pixels ; `colored` : le rendu final est en couleurs (IMG-11).
 *   `colored` vaut pour le parcours court, dont l'enveloppe suit les grandes formes ; `cols` et `rows` : la grille (ANA-22).
 *   `drawing` : un dessin et non une photo (PRJ-19) : ses traits suivent l'encre (ANA-19), ses tons ne sont pas accentués (ANA-20).
 *   `score` : celui de l'image avant l'ajustement à la grille, s'il est déjà connu (CPX-01).
 *   `page` : l'image est une case agrandie et ses alentours (ETA-16) : `{ ratio, cell, scale, outline }`, le grand côté de la page face à
 *   celui de cette image, la case en pixels, et les vues `scale` et `outline` de la page, celle-ci passée par `cropOutline()`.
 *   `own` : les pixels ne servent qu'à cette analyse, qui les efface dès qu'elle n'en a plus besoin (PERF-06).
 *   D'office : une photo, cinq tons, sur toute la longueur d'une feuille A4, au crayon gris, avec cinq colonnes.
 * @param {typeof TUNING} [tuning]
 * @param {[string, object][]} [kept] ce que `save()` a rendu, pour reprendre l'analyse de la même image ; avec les gris, `rgba` ne sert plus
 */
export function createAnalysis(image, set = TUNING, kept = []) {
  const { page = null, own = false } = image, tuning = page ? closeTuning(set, page.ratio) : set;
  const { w, h, levels = 5, mm = Math.max(w, h) / 277, colored = false, drawing = false, cols = 5, rows = gridRows(w, h, cols), score = null } = image, speck = tuning.tones.speck * mm, done = new Map([...score ? [['score', score]] : [], ...kept]);
  const room = scratch(w * h); // vidé dès que la suite n'en a plus besoin, et à la fin de chaque demande
  /** Calcule par morceaux, ou reprend ce qui l'est déjà. */
  function* once(key, compute) {
    if (!done.has(key)) done.set(key, yield* compute());
    return done.get(key);
  }
  /** Le score se calcule seul : la grille en dépend (CPX-05), donc aussi le reste de l'analyse. */
  const rating = () => once('score', () => complexitySteps(image, tuning));
  /**
   * Ce qui reste d'une demande à l'autre : le score, les gris, et les couleurs en petit pour les traits. Le rendu final se calcule en
   * même temps : il part des couleurs entières ou des gris non lissés, qui ne sont pas gardés (ANA-16).
   */
  const greys = () => once('greys', function* () {
    if (page) done.set('busy', isBusyCell(image, page.cell, page.ratio, page.scale, tuning)); else yield* part(rating(), 0, 0.05);
    yield 0.05;
    // Seule une image assez chargée pour avoir des zones se mesure case par case (CPX-04).
    if (!page && !colored && tuning.zones.cells[done.get('score').level]) done.set('tally', yield* part(tallySteps(image, { cols, rows }, tuning), 0.05, 0.05));
    let scale = page?.scale;
    const raw = yield* part(stretchedSteps(image, tuning, scale, found => { scale ??= found; }), 0.1, 0.1);
    const small = shrinkColors(image, tuning, page?.scale);
    done.set('colors', small);
    if (drawing) done.set('fine', shrinkColors(image, { ...tuning, lines: { ...tuning.lines, grid: tuning.ink.grid } }, page?.scale));
    if (colored) done.set('target', yield* part(crayonSteps(image.rgba, w, h, mm, tuning, room), 0.2, 0.4));
    if (own) free(image.rgba);
    image = null; // les couleurs entières ne servent plus
    if (!colored) {
      done.set('target', yield* part(pencilSteps(raw, w, h, mm, tuning, room), 0.2, 0.4));
      done.set('model', done.get('target').slice()); // la page reçoit l'autre ; les couches d'un autre nombre de tons en ont besoin
    }
    const smoothed = yield* part(smoothSteps(raw, w, h, tuning.smooth, room), 0.6, 0.4);
    room.give(raw);
    room.clear();
    if (!page) done.set('scale', { ...scale, from: small.from, gain: small.gain, hist: drawing ? lightCounts(smoothed) : null });
    return smoothed;
  });

  /** Les parties foncées du rendu en couleurs, coloriées en dernier : 1, sinon 0. */
  function* darkSteps(view) {
    const target = yield* view;
    const luma = new Float32Array(w * h).map((_, i) => 0.299 * target[3 * i] + 0.587 * target[3 * i + 1] + 0.114 * target[3 * i + 2]);
    const halves = yield* part(shapeSteps(luma, w, h, 2, tuning.layers.halves), 0, 0.8);
    return yield* part(mergeSpeckSteps(halves, w, h, 2, tuning.layers.patch * mm), 0.8, 0.2);
  }

  /** Les traits, avec le détail qui montre chacun. */
  const outline = () => once('outline', function* () {
    const small = done.get('colors'), fine = done.get('fine');
    const join = found => page ? addNear(page.outline, found, mm / w, drawing && !colored ? LINE.small : LINE.near, tuning) : found;
    const found = yield* part(outlineSteps(small, mm / (page ? tuning.close.lines : 1) * small.w / w, tuning.lines), 0, drawing ? 0.6 : 1);
    done.delete('colors'); // les traits trouvés les remplacent (ANA-16)
    if (!drawing) return join(found);
    const size = mm / (page ? tuning.close.finer : 1) * fine.w / w, ink = yield* part(inkSteps(fine, size, tuning.ink), 0.6, 0.4);
    done.delete('fine');
    return join(inkOver(found, ink, size, tuning.ink));
  });

  /** Les vues par morceaux. Les traits dépendent du détail, les valeurs du nombre de tons. Un autre détail ne fait que redessiner. */
  const views = {
    score: rating,
    /** Pour ouvrir une case agrandie : les gris de la page, et ses traits. */
    *scale() { yield* greys(); return done.get('scale'); },
    *outline() { yield* greys(); return yield* outline(); },
    /** Dans une case agrandie : est-elle chargée (ETA-14) ? */
    *busy() { yield* greys(); return done.get('busy'); },
    /** Ce que chaque case apporte au score, pour la durée des zones (CPX-04) ; `null` si l'image n'est pas assez chargée. */
    *tally() { yield* greys(); return done.get('tally') ?? null; },
    *target() {
      yield* greys();
      if (!done.has('target')) throw new Error('target'); // déjà donné à la page, qui le garde
      return done.get('target');
    },
    *forms() {
      const g = yield* greys();
      return yield* once('forms', function* () {
        const { tones, blur } = tuning.forms, raw = yield* part(shapeSteps(g, w, h, tones, blur), 0, 0.7);
        return yield* part(mergeSpeckSteps(raw, w, h, tones, speck), 0.7, 0.3);
      });
    },
    *lines(detail) {
      yield* greys();
      return yield* once(`lines${detail}`, function* () {
        return drawLines(yield* outline(), w, h, detail, tuning.lines);
      });
    },
    *tones(count = levels) {
      const g = yield* greys();
      return yield* once(`tones${count}`, function* () {
        let found = drawing ? flatTones(g, count, tuning.tones, page?.scale.hist) : yield* part(nearestToneSteps(g, w, h, count, tuning.tones, room), 0, 0.4);
        room.clear(2); // le calcul suivant en prend deux
        found = yield* part(settleSteps(found, w, h, count, tuning.tones.settle, room), 0.4, 0.4);
        room.clear();
        return yield* part(mergeSpeckSteps(found, w, h, count, speck), 0.8, 0.2);
      });
    },
    /** Tout ce que le nombre de tons change, de l'étape 3 au palier 5c ; le parcours court a ses tons, et ses parties foncées, coloriées en dernier. */
    *layers(count = levels) {
      const tones = yield* part(views.tones(count), 0, colored ? 0.8 : 0.4);
      if (colored) return { tones, dark: yield* once('dark', () => part(darkSteps(views.target()), 0.8, 0.2)) };
      return yield* once(`layers${count}`, function* () {
        if (page) return { tones, ...yield* part(finishSteps(tones, done.get('model'), w, h, count, mm, drawing, tuning, room), 0.4, 0.6) }; // les grandes taches sont celles de la page
        const coarse = yield* part(coarseSteps(tones, w, h, count, mm, tuning, room), 0.4, 0.25);
        const { points, ends } = shadowMap(coarse, w, h, darkTone(count), mm);
        return { tones, coarse, points, ends, ...yield* part(finishSteps(tones, done.get('model'), w, h, count, mm, drawing, tuning, room), 0.65, 0.35) };
      });
    },
    *guides() {
      yield* greys();
      const paths = colored ? formBorders(yield* views.forms(), w, h, mm) : massBorders(yield* outline(), w, h);
      return yield* once('guides', function* () { return envelope(paths, { w, h, cols, rows, mm, numbered: colored }, tuning); });
    },
    *result(detail) {
      const found = {};
      let from = 0;
      for (const [name, share] of Object.entries(SHARES)) {
        found[name] = yield* part(views[name](name === 'lines' ? detail : undefined), from, share);
        yield from += share;
      }
      const { forms, lines, layers, guides, target } = found;
      return { schema: SCHEMA, tuning: structuredClone(tuning), w, h, levels, mm, colored, drawing, cols, rows, detail, score: done.get('score'), forms, lines, tones: layers.tones, layers, guides, target };
    }
  };
  const byName = new Map(Object.entries(views));
  /** Un calcul, puis les tableaux de travail libérés : ils ne restent pas pendant la leçon (PERF-06). */
  function* emptied(steps) { const found = yield* steps; room.clear(); return found; }

  return {
    /**
     * Une vue, ou le résultat entier, par morceaux : chacun rend la part déjà faite, de 0 à 1.
     * @param {'score'|'target'|'forms'|'lines'|'tones'|'layers'|'guides'|'scale'|'outline'|'busy'|'tally'|'result'} view
     * @param {number} [setting] le détail pour `lines` et `result`, le nombre de tons pour `tones` et `layers`
     */
    steps(view, setting) {
      const compute = byName.get(view); // le nom peut venir d'un message : seules ces vues existent
      if (typeof compute !== 'function') throw new Error('view');
      return emptied(compute(setting));
    },
    /** Le score de complexité, son niveau et ses mesures (`complexityOf()`). */
    score: () => finish(views.score()),
    /** Le rendu final (IMG-11) : un gris par pixel, ou trois octets de couleur avec `colored`. Rendu avant `release()` seulement. */
    target: () => finish(views.target()),
    /** Les grandes formes : le ton de chaque pixel, de 0 (le plus clair) au plus foncé. */
    forms: () => finish(views.forms()),
    /** Les traits, pour un détail de 1 à 5 : leur rang (`LINE`) sur un trait, 0 ailleurs. */
    lines: detail => finish(views.lines(detail)),
    /** Les valeurs : le ton de chaque pixel, de 0 (le plus clair) au plus foncé ; `levels` tons d'office (NIV-13). */
    tones: count => finish(views.tones(count)),
    /** Les couches de gris (`layers.js`) et la carte des ombres, pour un nombre de tons : `tones` en fait partie. */
    layers: count => finish(views.layers(count)),
    /** Les repères de l'enveloppe (`envelope()`). */
    guides: () => finish(views.guides()),
    /** Le résultat entier, sans fonction : il peut se copier vers un autre fil ou s'enregistrer. */
    result: detail => finish(views.result(detail)),
    /** Ce que `release()` garde, pour une autre analyse de la même image. */
    save: () => [...done].filter(([key]) => KEPT.includes(key)),
    /** Oublie les vues, données à la page ; les gris et la liste des traits restent, pour en calculer d'autres. */
    release() {
      for (const key of [...done.keys()]) if (!KEPT.includes(key)) done.delete(key);
    }
  };
}
