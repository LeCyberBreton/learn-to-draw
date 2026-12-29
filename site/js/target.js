// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le rendu final : le dessin à atteindre, au crayon gris ou aux crayons de couleur (IMG-11). Un calcul classique, sans IA.
 * Rien n'y est plus fin qu'un trait de crayon (IMG-14). Fonctions pures, sans hasard, par morceaux comme dans `image.js`.
 */
import { finish, greyOf, lightness, part, scratch, smoothSteps } from './image.js';
import { TUNING } from './tuning.js';

/** Un flou gaussien change un point en une tache : la largeur de cette tache à mi-hauteur, en écarts types. */
const HALF_WIDTH = 2 * Math.sqrt(2 * Math.log(2));

/**
 * Efface ce qui est plus fin que `size` pixels : un point devient une tache de cette largeur. Le tableau reçu est modifié.
 * Un vrai flou gaussien, et non `blur()` : `size` fait quelques pixels, et un rayon entier serait trop grossier.
 */
function* thickenSteps(a, w, h, size, room) {
  const sigma = size / HALF_WIDTH, r = Math.ceil(sigma * 3), weights = [];
  let total = 0;
  for (let k = 0; k <= r; k++) { weights.push(Math.exp(-k * k / (2 * sigma * sigma))); total += k ? 2 * weights[k] : 1; }
  const spare = room.take();
  const pass = (src, dst, len, lines, step, stride) => {
    for (let l = 0; l < lines; l++) for (let i = 0, o = l * stride; i < len; i++) {
      let sum = src[o + i * step] * weights[0];
      for (let k = 1; k <= r; k++) sum += weights[k] * (src[o + Math.max(0, i - k) * step] + src[o + Math.min(len - 1, i + k) * step]);
      dst[o + i * step] = sum / total;
    }
  };
  pass(a, spare, w, h, 1, w);
  yield 0.5;
  pass(spare, a, h, w, w, 1);
  room.give(spare);
  yield 1;
  return a;
}

/** Un nombre de 0 à 1 qui dépend seulement de deux entiers : le même grain à chaque calcul (ANA-04). */
function scatter(x, y) {
  let t = Math.imul(x, 0x27D4EB2F) ^ Math.imul(y, 0x165667B1);
  t = Math.imul(t ^ (t >>> 15), 0x2C1B3C6D);
  return ((t ^ (t >>> 13)) >>> 0) / 2 ** 32;
}

/**
 * Le grain des hachures, de -1 à 1 : des traits de crayon en biais, larges de `size` pixels.
 * @returns {(x: number, y: number) => number}
 */
function hatching(size, long) {
  const across = Math.SQRT1_2 / size, along = across / long;
  const ease = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const u = (x - y) * across, v = (x + y) * along, i = Math.floor(u), j = Math.floor(v), s = ease(u - i), t = ease(v - j);
    const near = scatter(i, j) + (scatter(i, j + 1) - scatter(i, j)) * t;
    const next = scatter(i + 1, j) + (scatter(i + 1, j + 1) - scatter(i + 1, j)) * t;
    return 2 * (near + (next - near) * s) - 1;
  };
}

/**
 * Le dessin à atteindre au crayon gris : les gris de la photo, sans détail trop fin, avec des écarts un peu renforcés et
 * le grain des hachures. Le papier reste sans grain.
 * @param {Float32Array} greys les gris étirés, avant lissage
 * @param {number} w
 * @param {number} h
 * @param {number} mm un millimètre de la feuille, en pixels
 * @param {typeof TUNING} [tuning]
 * @returns {Uint8Array} un gris de 0 à 255 par pixel
 */
export const pencil = (greys, w, h, mm, tuning = TUNING) => finish(pencilSteps(greys, w, h, mm, tuning));

/** `pencil()` par morceaux ; `room` : de `scratch()`. */
export function* pencilSteps(greys, w, h, mm, { target: set, tones } = TUNING, room = scratch(greys.length)) {
  const table = Float32Array.from({ length: 1021 }, (_, k) => lightness(k / 4));
  const light = room.take();
  for (let i = 0; i < light.length; i++) light[i] = table[Math.round(greys[i] * 4)];
  yield 0.1;
  const around = yield* part(smoothSteps(light, w, h, tones.local, room), 0.1, 0.5);
  for (let i = 0; i < light.length; i++) light[i] += set.boost * (light[i] - around[i]);
  room.give(around);
  room.clear(1); // la suite n'en prend qu'un
  yield 0.65;
  yield* part(thickenSteps(light, w, h, set.pen * mm, room), 0.65, 0.2);
  const grain = hatching(set.pen * mm, set.long), out = new Uint8Array(light.length);
  const shades = Uint8Array.from({ length: 1001 }, (_, k) => greyOf(k / 10)), { lightest, darkest } = tones;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const v = Math.min(lightest, Math.max(darkest, light[i])), covered = (lightest - v) / (lightest - darkest);
    out[i] = shades[Math.round(10 * (v + set.grain * Math.sqrt(covered) * grain(x, y)))];
  }
  room.give(light);
  yield 1;
  return out;
}

/**
 * Le dessin à atteindre aux crayons de couleur, pour les enfants : les couleurs de la photo, sans détail trop fin, où le
 * papier se voit un peu entre les traits.
 * @param {Uint8ClampedArray} rgba
 * @param {number} w
 * @param {number} h
 * @param {number} mm un millimètre de la feuille, en pixels
 * @param {typeof TUNING} [tuning]
 * @returns {Uint8ClampedArray} trois octets par pixel : rouge, vert, bleu (ANA-16)
 */
export const crayon = (rgba, w, h, mm, tuning = TUNING) => finish(crayonSteps(rgba, w, h, mm, tuning));

/** `crayon()` par morceaux ; `room` : de `scratch()`. */
export function* crayonSteps(rgba, w, h, mm, { target: set } = TUNING, room = scratch(w * h)) {
  const grain = hatching(set.pen * mm, set.long), out = new Uint8ClampedArray(w * h * 3), layer = room.take();
  for (let c = 0; c < 3; c++) {
    for (let i = 0; i < layer.length; i++) layer[i] = rgba[i * 4 + c];
    yield* part(thickenSteps(layer, w, h, set.pen * mm, room), c / 3, 0.2);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      out[i * 3 + c] = layer[i] + (255 - layer[i]) * set.paper * (1 + grain(x, y)) / 2;
    }
    yield (c + 1) / 3;
  }
  room.give(layer);
  return out;
}
