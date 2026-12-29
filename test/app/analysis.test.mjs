// Les gris préparés et le résultat de l'analyse (ANA-05, ANA-06, ANA-08, ANA-09, ANA-17).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { SCHEMA, createAnalysis, prepareGreys } from '../../site/js/analysis.js';
import { greyMix, settle, smooth, stretch, toGray } from '../../site/js/image.js';
import { TUNING } from '../../site/js/tuning.js';
import { BENCH } from './bench.mjs';

const W = 160, H = 120;

/** Une image dont chaque pixel vient de `color(x, y)`. */
function picture(color) {
  const rgba = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) rgba.set([...color(i % W, (i / W) | 0), 255], i * 4);
  return { w: W, h: H, rgba };
}

/** Un léger grain, toujours le même : -1, 0 ou 1. */
const grain = (x, y) => (x * 7 + y * 13 + (x * y) % 5) % 3 - 1;

/** Les couleurs de l'image d'exemple : mur, table, et poire, claire au centre et plus foncée au bord. */
const WALL = [211, 200, 189], TABLE = [145, 103, 69], PEAR = [231, 226, 121], RIM = [197, 190, 78];
const pear = picture((x, y) => {
  const d = (x - 60) ** 2 + (y - 60) ** 2;
  if (d < 30 ** 2) return PEAR.map((v, c) => v + (RIM[c] - v) * d / 30 ** 2);
  return y > 80 ? TABLE : WALL;
});

test('une image peu contrastée utilise toute l’étendue (ANA-09)', () => {
  const flat = picture(x => { const v = 100 + 40 * x / W; return [v, v, v]; });
  const greys = prepareGreys(flat), low = greys.reduce((a, b) => Math.min(a, b)), high = greys.reduce((a, b) => Math.max(a, b));
  assert.ok(low < 8 && low >= 0, String(low));
  assert.ok(high > 247 && high <= 255, String(high));
});

test('une image unie, même avec un peu de bruit, ne provoque pas d’erreur et reste unie (ANA-09)', () => {
  for (const image of [picture(() => [128, 128, 128]), picture((x, y) => { const v = 128 + 2 * grain(x, y); return [v, v, v]; })]) {
    const greys = prepareGreys(image);
    assert.ok(greys.every(v => Math.abs(v - 128) < 4));
    assert.ok(createAnalysis(image).lines(3).every(v => v === 0), 'aucun trait');
  }
});

test('deux couleurs de même clarté reçoivent deux gris différents (ANA-09, S14)', () => {
  const image = BENCH.S14(), greys = prepareGreys(image);
  assert.ok(Math.abs(greys[0] - greys[image.w - 1]) > 100);
});

test('la poire se sépare du mur, même là où elle est aussi claire que lui (ANA-09)', () => {
  const natural = toGray(new Uint8ClampedArray([...WALL, 255, ...PEAR, 255, ...RIM, 255]));
  assert.ok(natural[1] > natural[0] && natural[2] < natural[0], 'en clarté naturelle, la poire passe par le gris du mur');
  const tones = createAnalysis(pear).tones(), at = (x, y) => tones[y * W + x];
  for (const x of [35, 45, 60, 75, 85]) assert.notEqual(at(x, 60), at(140, 60), `poire en ${x}`);
});

test('le mélange garde l’ordre du clair et du foncé (ANA-09)', () => {
  const yellow = [240, 220, 60], blue = [40, 60, 200];
  const image = picture(x => x < W / 2 ? yellow : blue), mix = greyMix(image.rgba, W, H);
  const [light, dark] = toGray(new Uint8ClampedArray([...yellow, 255, ...blue, 255]), mix);
  assert.ok(light > dark + 40);
  assert.ok(Math.abs(mix[0] + mix[1] + mix[2] - 1) < 1e-9);
  assert.ok(mix.every(v => v >= 0));
});

test('le lissage atténue une texture et garde net un bord net (ANA-09)', () => {
  const g = new Float32Array(W * H).map((_, i) => (i % W < W / 2 ? 60 : 190) + 8 * grain(i % W, (i / W) | 0));
  const s = smooth(g, W, H, { radius: 3 / W, texture: 20 });
  const spread = (a, x0, x1) => {
    const v = [...a].filter((_, i) => i % W >= x0 && i % W < x1), mean = v.reduce((p, q) => p + q, 0) / v.length;
    return Math.sqrt(v.reduce((p, q) => p + (q - mean) ** 2, 0) / v.length);
  };
  assert.ok(spread(s, 10, 60) < spread(g, 10, 60) / 3, 'la texture');
  const row = 60 * W, step = s[row + W / 2] - s[row + W / 2 - 1];
  assert.ok(step > 0.85 * 130, `le bord passe en un pixel : ${step}`);
});

test('les points isolés prennent le ton voisin, un bord droit ne bouge pas (IMG-03)', () => {
  const clean = new Uint8Array(W * H).map((_, i) => i % W < W / 2 ? 0 : 2), dusty = clean.slice();
  for (const [x, y] of [[20, 20], [40, 90], [120, 30]]) dusty[y * W + x] = 1;
  assert.deepEqual(settle(dusty, W, H, 3, 2 / W), clean);
});

test('le résultat se copie, porte son format et ses réglages (ANA-06)', () => {
  const result = createAnalysis({ ...pear, levels: 4, mm: 2 }).result(3);
  assert.deepEqual([result.levels, result.mm], [4, 2]);
  assert.deepEqual(structuredClone(result), result);
  assert.equal(result.schema, SCHEMA);
  assert.deepEqual(result.tuning, TUNING);
  assert.notEqual(result.tuning, TUNING, 'une copie : la modifier ne change pas les réglages');
  for (const view of ['forms', 'lines', 'tones']) assert.equal(result[view].length, W * H, view);
});

test('une vue déjà calculée n’est pas recalculée (ANA-17)', () => {
  let reads = 0;
  const image = { w: W, h: H, get rgba() { reads++; return pear.rgba; } }, analysis = createAnalysis(image);
  assert.equal(reads, 0, 'rien avant la première demande');
  const first = analysis.result(3), after = reads;
  assert.ok(after > 0);
  for (const view of ['forms', 'lines', 'tones']) assert.equal(analysis.result(3)[view], first[view], view);
  assert.notEqual(analysis.lines(5), first.lines);
  assert.equal(analysis.lines(3), first.lines, 'le détail précédent reste gardé');
  assert.equal(reads, after, 'les gris ne sont préparés qu’une fois');
});

test('changer un réglage suffit à changer le résultat (ANA-08)', () => {
  const ramp = BENCH.S01(), tuning = { ...TUNING, tones: { ...TUNING.tones, shadows: 0.3 }, forms: { ...TUNING.forms, tones: 4 } };
  const { forms, tones } = createAnalysis(ramp, tuning).result(3);
  assert.equal(new Set(forms).size, 4);
  const dark = a => a.filter(tone => tone === 4).length;
  assert.ok(dark(tones) < dark(createAnalysis(ramp).tones()) / 2, 'des ombres plus éclaircies');
});

test('étirer ne modifie pas l’image reçue (ANA-05)', () => {
  const g = new Float32Array([50, 100, 150]), before = g.slice();
  for (const out of [stretch(g), smooth(g, 3, 1), smooth(g, 3, 1, { radius: 1, texture: 20 })]) assert.notEqual(out, g);
  assert.deepEqual(g, before);
});
