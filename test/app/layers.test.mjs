// Les couches de gris et les repères de construction (ANA-22, ETA-07, ETA-19).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis } from '../../site/js/analysis.js';
import { envelope, shadowMap } from '../../site/js/guides.js';
import { greyOf, laidScale, lightness } from '../../site/js/image.js';
import { HELP, added, darkTone, detailGreys, finishSteps, helpMap, spreadSteps, widen } from '../../site/js/layers.js';
import { finish } from '../../site/js/image.js';
import { TUNING } from '../../site/js/tuning.js';
import { BENCH } from './bench.mjs';
import { read } from './site_files.mjs';

const NAMES = ['S01', 'S03', 'S05', 'S14', 'S15'];
const open = name => { const image = BENCH[name](); return { ...image, analysis: createAnalysis(image) }; };
/** La même, faite une seule fois : chaque vue n'y est calculée qu'une fois. */
const opened = new Map();
const shared = name => opened.get(name) ?? opened.set(name, open(name)).get(name);
/** L'écart moyen de clarté entre deux vues. */
const gap = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(lightness(v) - lightness(b[i])), 0) / a.length;

test('chaque palier se rapproche du rendu final (ETA-07)', () => {
  for (const name of NAMES) {
    const { analysis } = shared(name), target = analysis.target(), { blend, model, patches } = analysis.layers(5), details = detailGreys(patches, target);
    const left = [blend, model, patches, details].map(view => gap(view, target));
    assert.ok(left.every((v, k) => !k || v <= left[k - 1]) && left[0] > left[2], `${name} : ${left}`);
  }
});

test('les taches de l’étape 3 ont moins de bords à suivre, et restent proches de celles de l’étape 4 (ETA-07)', () => {
  const { w, h, analysis } = shared('S05'), { tones, coarse } = analysis.layers(5);
  const cuts = view => view.reduce((n, v, i) => n + (i % w + 1 < w && view[i + 1] !== v) + (i + w < w * h && view[i + w] !== v), 0);
  assert.ok(cuts(coarse) < 0.7 * cuts(tones));
  assert.ok(coarse.filter((v, i) => Math.abs(v - tones[i]) > 1).length < 0.05 * w * h);
});

test('une texture ajoute du crayon, jamais plus foncé que le modèle ni que le ton suivant (ETA-07)', () => {
  for (const name of NAMES) {
    const analysis = createAnalysis({ ...BENCH[name](), drawing: true }), target = analysis.target(), { tones, texture } = analysis.layers(5), laid = laidScale(5).map(greyOf);
    texture.forEach((v, i) => assert.ok(v === laid[tones[i]] || (v < laid[tones[i]] && v >= target[i] - 1), `${name}, ${i}`));
  }
});

test('les petites ombres puis les petits traits ne font qu’ajouter du crayon : rien de posé ne disparaît (ETA-07)', () => {
  for (const name of NAMES) {
    const { analysis } = shared(name), target = analysis.target(), { model, patches } = analysis.layers(5), details = detailGreys(patches, target);
    patches.forEach((v, i) => assert.ok(v <= model[i] && details[i] <= v, `${name}, ${i}`));
    assert.ok(!added(model, patches).includes(HELP.lighten) && !added(patches, details).includes(HELP.lighten), name);
  }
});

test('une tache large vient avec les petites ombres, un trait fin avec les petits traits (ETA-07)', () => {
  // Une feuille claire où 1 mm fait 5 pixels : une tache de 4 mm à gauche, un trait de 0,6 mm à droite.
  const w = 200, h = 60, mm = 5, inside = (i, from, size) => i % w >= from && i % w < from + size;
  const target = new Uint8Array(w * h).map((_, i) => inside(i, 40, 20) ? 90 : inside(i, 140, 3) ? 90 : 220), tones = new Uint8Array(w * h).fill(1);
  const { model, patches } = finish(finishSteps(tones, target, w, h, 5, mm)), details = detailGreys(patches, target), at = view => [50, 141].map(x => view[30 * w + x]);
  const [wide, thin] = at(patches), [, line] = at(details);
  assert.ok(wide < 100 && thin > 150, `${wide}, ${thin}`);
  assert.equal(line, 90);
  assert.equal(added(patches, details)[30 * w + 50], HELP.none, 'la tache est déjà finie');
  assert.equal(added(patches, details)[30 * w + 141], HELP.darken);
  assert.ok(model.every((v, i) => v >= patches[i]));
});

test('un gris se fond dans une forme sans franchir son bord (ETA-07)', () => {
  const w = 90, h = 30, at = (view, x) => view[15 * w + x];
  // Le modèle a un bord net en 60 ; le gris posé a une marche en 30 et une autre sur ce bord.
  const model = new Uint8Array(w * h).map((_, i) => i % w < 60 ? 180 : 60);
  const a = new Float32Array(w * h).map((_, i) => i % w < 30 ? 80 : i % w < 60 ? 60 : 25);
  finish(spreadSteps(a, model, w, h, 8, TUNING.layers.hold, TUNING.layers.grain));
  assert.ok(at(a, 29) - at(a, 30) < 3, 'la marche a disparu');
  assert.ok(at(a, 59) - at(a, 60) > 30, 'le bord reste');
});

test('la carte d’aide dit où foncer et où éclaircir, par grandes zones (ETA-19)', () => {
  const w = 60, h = 20, from = new Uint8Array(w * h).fill(150), to = from.map((_, i) => i % w < 20 ? 90 : i % w < 40 ? 150 : 210);
  to[10 * w + 30] = 0; // un point seul ne se voit pas
  const help = helpMap(from, to, w, h, 1);
  assert.deepEqual([5, 30, 55].map(x => help[10 * w + x]), [HELP.darken, HELP.none, HELP.lighten]);
  assert.equal(new Set(help.subarray(10 * w + 20, 10 * w + 40)).size, 1);
});

test('la carte des ombres entoure les parties sombres (ANA-22)', () => {
  const w = 100, h = 80, tones = new Uint8Array(w * h).map((_, i) => (i % w - 50) ** 2 + ((i / w | 0) - 40) ** 2 < 400 ? 3 : 1);
  const { points, ends } = shadowMap(tones, w, h, darkTone(5), 1);
  assert.equal(ends.length, 1);
  for (let k = 0; k < points.length; k += 2) assert.ok(Math.abs(Math.hypot(points[k] - 50.5, points[k + 1] - 40.5) - 20) < 2);
  assert.equal(shadowMap(new Uint8Array(w * h), w, h, 3, 1).ends.length, 0);
});

/** Un cercle de rayon 60 au milieu d'une feuille de 200 × 200, en 4 × 4 cases, où 1 mm fait 1 pixel. */
const SHEET = { w: 200, h: 200, cols: 4, rows: 4, mm: 1 };
const CIRCLE = Float32Array.from({ length: 2 * 181 }, (_, k) => 100 + 60 * (k % 2 ? Math.sin : Math.cos)((k >> 1) * Math.PI / 90 + 0.3));

test('un point marque chaque endroit où l’enveloppe coupe la grille (ANA-22)', () => {
  const { points, dots } = envelope([CIRCLE], SHEET), onGrid = v => Math.abs(v / 50 - Math.round(v / 50)) < 1e-4;
  // Le cercle coupe trois lignes dans chaque sens ; les lignes du milieu, deux fois ; les autres aussi.
  assert.equal(dots.length / 2, 12);
  for (let k = 0; k < dots.length; k += 2) assert.ok(onGrid(dots[k]) || onGrid(dots[k + 1]));
  assert.ok(points.length / 2 < 40, 'des lignes droites');
  for (let k = 0; k < points.length; k += 2) assert.ok(Math.abs(Math.hypot(points[k] - 100, points[k + 1] - 100) - 60) < 0.1, 'sur la vraie limite');
});

test('les points numérotés sont espacés, et chaque angle a le sien (ANA-22)', () => {
  const { points, dots } = envelope([CIRCLE], { ...SHEET, numbered: true }), list = Array.from({ length: dots.length / 2 }, (_, k) => [dots[2 * k], dots[2 * k + 1]]);
  assert.ok(list.length >= 5 && list.length <= 13);
  list.forEach(([x, y], k) => list.slice(k + 1).forEach(([u, v]) => assert.ok(Math.hypot(x - u, y - v) >= TUNING.guides.spaced)));
  for (let k = 0; k < points.length; k += 2) assert.ok(list.some(([x, y]) => x === points[k] && y === points[k + 1]));
});

test('une image sans limite n’a pas de repère, et ne provoque pas d’erreur (ANA-22, ANA-07)', () => {
  for (const name of ['S11_white', 'S11_dot', 'S11_strip']) for (const colored of [false, true]) {
    const analysis = createAnalysis({ ...BENCH[name](), colored }), { points, ends, dots } = analysis.guides();
    if (name !== 'S11_strip') assert.deepEqual([points.length, ends.length, dots.length], [0, 0, 0], name);
    assert.doesNotThrow(() => analysis.layers(3), name);
  }
});

test('élargir une marque en fait un carré (ETA-09)', () => {
  const marks = new Uint8Array(49), out = (marks[24] = 1, widen(marks, 7, 7, 2));
  assert.equal(out.reduce((a, b) => a + b), 25);
  marks.fill(0)[0] = 1;
  assert.equal(widen(marks, 7, 7, 2).reduce((a, b) => a + b), 9, 'au bord de l’image');
});

test('les couches sont les mêmes à chaque calcul, sans hasard ni horloge (ANA-04)', () => {
  for (const file of ['layers', 'guides']) assert.doesNotMatch(read(`site/js/${file}.js`), /Math\.random|crypto|Date\b|performance/);
  const [a, b] = [open('S05'), open('S05')].map(({ analysis }) => [analysis.layers(4), analysis.guides()]);
  assert.deepEqual(a, b);
});
