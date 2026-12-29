// L'analyse sur le banc d'images : résultats stables, sans erreur, et contours conservés (TST-03, TST-05, ANA-04).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createAnalysis } from '../../site/js/analysis.js';
import { toGray } from '../../site/js/image.js';
import { openPhoto, refusal } from '../../site/js/photo.js';
import { BENCH, DISCS, TWINS, large, shrink } from './bench.mjs';
import { fidelity, keptShare, tolerance, visibleContours } from './fidelity.mjs';
import { FIDELITY, PRINTS, SCORES } from './references.mjs';
import { read } from './site_files.mjs';

/** L'analyse de l'application, au détail moyen. */
const analyse = image => createAnalysis(image).result(3);
/** La même, pour un dessin (PRJ-19). */
const analyseDrawing = image => createAnalysis({ ...image, drawing: true }).result(3);
/** La première analyse de chaque image du banc, faite une seule fois pour tous les tests. */
const results = new Map();
const first = name => {
  if (!results.has(name)) results.set(name, analyse(BENCH[name]()));
  return results.get(name);
};

/** Une empreinte courte d'un tableau d'octets. */
const print = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 16);
const has = (values, wanted) => values.some(v => v === wanted);

test('chaque image, ses tons et son score sont ceux de la référence (TST-03)', () => {
  const prints = {}, scores = {};
  for (const [name, draw] of Object.entries(BENCH)) {
    const image = draw(), { forms, tones, score } = first(name);
    scores[name] = score.score;
    prints[name] = [image.rgba, forms, tones].map(print).join(' ');
  }
  assert.deepEqual(prints, PRINTS);
  assert.deepEqual(scores, SCORES);
});

test('deux analyses de la même image sont identiques, et ne la modifient pas (ANA-04)', () => {
  for (const [name, draw] of Object.entries(BENCH)) {
    const image = draw();
    assert.deepEqual(analyse(image), first(name), name);
    assert.deepEqual(image, draw(), name);
  }
  for (const file of ['image', 'analysis', 'complexity', 'tuning']) assert.doesNotMatch(read(`site/js/${file}.js`), /Math\.random|crypto|Date\b|performance/, 'ni hasard ni horloge');
});

test('S03 : chaque disque se détache du fond', () => {
  const image = BENCH.S03(), { tones } = analyse(image);
  for (const [x, y] of DISCS.at) assert.notEqual(tones[y * image.w + x], tones[0], `disque en ${x}, ${y}`);
});

test('S11 : une image limite ne provoque pas d’erreur, ou est refusée avec un message', () => {
  for (const name of ['S11_white', 'S11_black']) {
    const { forms, lines, tones } = first(name);
    assert.ok(lines.every(rank => !rank), `${name} : aucun trait`);
    for (const view of [forms, tones]) assert.ok(view.every(v => v === view[0]), `${name} : un seul ton`);
  }
  for (const name of ['S11_dot', 'S11_strip']) {
    const image = BENCH[name]();
    assert.equal(refusal(image.w, image.h), 'shape', name);
    assert.doesNotThrow(() => analyse(image), name);
  }
});

test('S12 : une image de 24 mégapixels est lue, réduite et analysée (ANA-01)', async () => {
  const image = large();
  let closed = false;
  const { canvas, width, height } = await openPhoto({}, 1200, {
    measure: async () => ({ width: image.w, height: image.h }),
    decode: async () => ({ width: image.w, height: image.h, close: () => { closed = true; } }),
    draw: (bitmap, w, h) => shrink(image, w, h)
  });
  assert.deepEqual([width, height, canvas.w, canvas.h, closed], [6000, 4000, 1200, 800, true]);
  const { lines, tones } = analyse(canvas);
  assert.ok(has(lines, 1));
  for (const tone of [0, 1, 2]) assert.ok(has(tones, tone), `ton ${tone}`);
});

test('S14 : les deux couleurs ont la même clarté, et le détecteur voit pourtant leur limite', () => {
  const linear = v => v <= 0.04045 * 255 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4;
  const lightness = ([r, g, b]) => 116 * Math.cbrt(0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)) - 16;
  const [a, b] = TWINS;
  assert.ok(Math.abs(lightness(a) - lightness(b)) < 0.5);
  const [ga, gb] = toGray(new Uint8ClampedArray([...a, 255, ...b, 255]));
  assert.ok(Math.abs(ga - gb) < 0.5);
  const image = BENCH.S14(), contours = visibleContours(image);
  const columns = new Set([...contours.keys()].filter(i => contours[i]).map(i => i % image.w));
  assert.deepEqual([...columns], [image.w / 2]);
});

test('la mesure donne 100 à une copie juste, 0 à une page vide ou décalée, et la moitié à une moitié (TST-05)', () => {
  const image = BENCH.S03(), { w, h } = image, wanted = visibleContours(image);
  const moved = by => wanted.map((_, i) => i % w >= by ? wanted[i - by] : 0);
  assert.equal(keptShare(wanted, wanted, w, h), 100);
  assert.equal(keptShare(wanted, moved(tolerance(w, h)), w, h), 100);
  assert.equal(keptShare(wanted, new Uint8Array(w * h), w, h), 0);

  // Un seul bord vertical : un trait trop loin ne compte pas, une moitié de trait compte pour moitié.
  const edge = visibleContours(BENCH.S14());
  const right = by => edge.map((_, i) => i % w >= by ? edge[i - by] : 0);
  assert.equal(keptShare(edge, right(tolerance(w, h) + 1), w, h), 0);
  assert.ok(Math.abs(keptShare(edge, edge.map((v, i) => i < w * h / 2 ? v : 0), w, h) - 50) < 1);
});

test('la longueur à tracer est celle des traits et des limites entre les tons (TST-05)', () => {
  const image = BENCH.S11_white(), { w, h } = image;
  const none = new Uint8Array(w * h), halves = none.map((_, i) => i % w < w / 2 ? 0 : 1);
  const stroke = none.map((_, i) => Math.abs(i % w - 100) <= 1 ? 1 : 0);
  assert.equal(fidelity(image, none, none).length, 0);
  assert.equal(fidelity(image, none, halves).length, h / w);
  assert.equal(fidelity(image, stroke, none).length, h / w);
});

test('la leçon garde autant de contours que la référence, pour la même longueur à tracer (TST-05)', () => {
  const now = {};
  for (const name of Object.keys(FIDELITY)) {
    const [id, drawing] = name.split(' '), image = BENCH[id]();
    const { lines, tones } = drawing ? analyseDrawing(image) : first(id), { kept, length } = fidelity(image, lines, tones);
    now[name] = { kept: Math.round(kept * 10) / 10, length: Math.round(length * 10) / 10 };
  }
  // Un petit écart est permis : les traits passent par des angles, que chaque version de Node peut arrondir autrement.
  for (const [name, { kept, length }] of Object.entries(FIDELITY)) {
    const why = `${name} a changé. Valeurs actuelles : ${JSON.stringify(now)}`;
    assert.ok(Math.abs(now[name].kept - kept) <= 0.5, why);
    assert.ok(Math.abs(now[name].length - length) <= 0.2, why);
  }
});
