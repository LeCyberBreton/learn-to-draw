// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les couches de gris de la leçon, de la première ombre au rendu final (ETA-07) : chaque sous-étape repart de la précédente.
 * Un calcul classique, sans IA : fonctions pures, sans hasard, par morceaux comme dans `image.js`. Une vue est un gris par pixel.
 */
import { finish, greyOf, laidScale, lightness, mergeSpeckSteps, part, scratch, settleSteps } from './image.js';
import { TUNING } from './tuning.js';

/** La clarté de chaque gris, et le gris de chaque clarté, au dixième. */
const LIGHT = Float32Array.from({ length: 256 }, (_, v) => lightness(v));
const GREY = Uint8Array.from({ length: 1001 }, (_, k) => greyOf(k / 10));
const grey = light => GREY[Math.round(10 * Math.min(100, Math.max(0, light)))];

/**
 * Le premier ton de la carte des ombres : le gris foncé, avant les noirs (ANA-22).
 * @param {number} count le nombre de tons
 * @returns {number}
 */
export const darkTone = count => Math.ceil(count / 2);

/**
 * Étale chaque valeur sur ses voisines, sans franchir les bords du modèle : plus son gris change, moins la valeur passe.
 * Quatre allers-retours, dans le tableau reçu : aucune copie (ANA-16).
 * @param {Float32Array} a modifié
 * @param {Uint8Array} model le rendu final, qui donne les bords
 * @param {number} size la distance, en pixels
 * @param {number} hold le poids d'un bord ; 0 : les bords ne comptent pas
 * @param {number} grain l'écart de gris qui ne compte pas comme un bord
 */
export function* spreadSteps(a, model, w, h, size, hold, grain) {
  for (let pass = 0; pass < 2; pass++) {
    const keep = Math.SQRT2 / Math.max(0.1, size / (1 + pass));
    const share = Float32Array.from({ length: 256 }, (_, gap) => Math.exp(-keep * (1 + hold * Math.max(0, gap - grain))));
    const pull = (i, from) => { a[i] += share[Math.abs(model[i] - model[from])] * (a[from] - a[i]); };
    for (let y = 0; y < h; y++) {
      for (let i = y * w + 1; i < (y + 1) * w; i++) pull(i, i - 1);
      for (let i = (y + 1) * w - 2; i >= y * w; i--) pull(i, i + 1);
    }
    yield pass / 2 + 0.25;
    for (let i = w; i < a.length; i++) pull(i, i - w);
    for (let i = a.length - w - 1; i >= 0; i--) pull(i, i + w);
    yield pass / 2 + 0.5;
  }
  return a;
}

/**
 * Les tons de l'étape 3 : ceux de l'étape 4, en grandes taches faciles à remplir. `room` : de `scratch()`.
 * @returns {Generator<number, Uint8Array>}
 */
export function* coarseSteps(tones, w, h, count, mm, { layers: set } = TUNING, room = scratch(tones.length)) {
  const wide = yield* part(settleSteps(tones, w, h, count, set.round * mm / Math.max(w, h), room), 0, 0.8);
  room.clear();
  return yield* part(mergeSpeckSteps(wide, w, h, count, set.patch * mm), 0.8, 0.2);
}

/**
 * Les paliers de l'étape 5, avant le rendu final : les textures (5a), les gris fondus (5b), puis les grandes ombres modelées (5c).
 * @param {Uint8Array} tones le ton de chaque pixel, à la fin de l'étape 4
 * @param {Uint8Array} target le rendu final
 * @param {number} count le nombre de tons
 * @param {number} mm un millimètre de la feuille, en pixels
 * @param {boolean} [drawing] un dessin passe des textures au rendu final : les deux autres paliers ne sont pas calculés
 * @returns {Generator<number, { texture: Uint8Array, blend?: Uint8Array, model?: Uint8Array }>}
 */
export function* finishSteps(tones, target, w, h, count, mm, drawing = false, { layers: set, target: { grain } } = TUNING, room = scratch(tones.length)) {
  const laid = laidScale(count), deep = set.deep * (laid[1] - laid[2]), n = tones.length;
  const work = room.take();
  for (let i = 0; i < n; i++) work[i] = LIGHT[target[i]];
  yield* part(spreadSteps(work, target, w, h, set.near * mm, 0, 0), 0, 0.3);
  const texture = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const wanted = LIGHT[target[i]], now = laid[tones[i]];
    // Un petit trait là où le modèle est plus foncé que son voisinage et que le gris posé : jamais plus foncé que lui (IMG-13).
    work[i] = wanted < work[i] - grain - 1 && wanted < now ? Math.max(wanted, now - deep) : now;
    texture[i] = grey(work[i]);
  }
  if (drawing) { room.give(work); yield 1; return { texture }; }
  const blend = new Uint8Array(n), model = new Uint8Array(n);
  yield* part(spreadSteps(work, target, w, h, set.blend * mm, set.hold, set.grain), 0.35, 0.25);
  for (let i = 0; i < n; i++) { blend[i] = grey(work[i]); work[i] = LIGHT[target[i]] - work[i]; }
  yield* part(spreadSteps(work, target, w, h, set.model * mm, set.hold, set.grain), 0.65, 0.3);
  for (let i = 0; i < n; i++) model[i] = grey(LIGHT[blend[i]] + work[i] * (work[i] < 0 ? set.light : 1));
  room.give(work);
  yield 1;
  return { texture, blend, model };
}

/**
 * Le palier 5d : le modèle, sans ses noirs les plus forts ni ses petits blancs, gardés pour les accents (5e).
 * @param {Uint8Array} model les ombres modelées (5c)
 * @param {Uint8Array} target le rendu final
 * @returns {Uint8Array}
 */
export function preciseGreys(model, target, { layers: set, tones: { darkest } } = TUNING) {
  return target.map((v, i) => {
    const now = LIGHT[model[i]]; // ce qui est déjà plus foncé le reste : un crayon n'éclaircit pas
    return grey(Math.max(Math.min(darkest + set.accent, now), Math.min(LIGHT[v], now + set.accent)));
  });
}

/** Ce que dit la carte d'aide à chaque endroit (ETA-19). */
export const HELP = { none: 0, darken: 1, lighten: 2 };

/**
 * La carte d'aide de la sous-étape 5c : où foncer, et où éclaircir à la gomme, par grandes zones.
 * @param {Uint8Array} from les gris fondus (5b)
 * @param {Uint8Array} to les ombres modelées (5c)
 * @param {number} mm un millimètre de la feuille, en pixels
 * @returns {Uint8Array} une valeur de `HELP` par pixel
 */
export const helpMap = (from, to, w, h, mm, set = TUNING) => finish(helpMapSteps(from, to, w, h, mm, set));

/** `helpMap()` par morceaux. */
export function* helpMapSteps(from, to, w, h, mm, { layers: { visible, patch } } = TUNING) {
  const help = new Uint8Array(from.length);
  for (let i = 0; i < help.length; i++) {
    if (i % (1 << 16) === 0) yield;
    const gap = LIGHT[to[i]] - LIGHT[from[i]];
    help[i] = gap <= -visible ? HELP.darken : gap >= visible ? HELP.lighten : HELP.none;
  }
  yield;
  return yield* mergeSpeckSteps(help, w, h, 3, patch * mm, 1 << 15);
}

/**
 * Élargit ce qui est marqué dans une vue, de `r` pixels de chaque côté.
 * @param {ArrayLike<number>} marks 0 : rien
 * @returns {Uint8Array} 1 sur une marque élargie, 0 ailleurs
 */
export const widen = (marks, w, h, r) => finish(widenSteps(marks, w, h, r));

/** `widen()` par morceaux. */
export function* widenSteps(marks, w, h, r) {
  const across = new Uint8Array(w * h), out = new Uint8Array(w * h);
  function* pass(src, dst, len, lines, step, stride) {
    for (let l = 0; l < lines; l++) {
      if (l % 64 === 0) yield;
      for (let i = 0, o = l * stride, end = -1; i < len + r; i++) {
        if (i < len && src[o + i * step]) end = i + 2 * r;
        if (i >= r && i <= end) dst[o + (i - r) * step] = 1;
      }
    }
  }
  yield* pass(marks, across, w, h, 1, w);
  yield* pass(across, out, h, w, w, 1);
  return out;
}
