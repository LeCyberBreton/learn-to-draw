// Tests du traitement d'image : node --test test/app/
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { toGray, blur, quantile, posterize, arraysIn, free, scratch } from '../../site/js/image.js';

/** Une image 60 × 40 : moitié gauche noire, moitié droite blanche. */
const W = 60, H = 40;
const half = () => { const g = new Float32Array(W * H); for (let i = 0; i < g.length; i++) g[i] = i % W < W / 2 ? 0 : 255; return g; };

test('toGray : blanc, noir, et transparent compte comme blanc', () => {
  const g = toGray(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255, 0, 0, 0, 0]));
  assert.deepEqual([...g].map(Math.round), [255, 0, 255]);
});

test('blur garde la moyenne et adoucit le bord', () => {
  const g = half(), b = blur(g, W, H, 3);
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  assert.ok(Math.abs(mean(b) - mean(g)) < 1);
  assert.ok(b[10 * W + 29] > 0 && b[10 * W + 29] < 255);
});

test('quantile', () => {
  const a = new Float32Array(100).map((_, i) => i);
  assert.ok(Math.abs(quantile(a, 0.5) - 50) <= 1);
});

test('posterize : un sujet de ton moyen reste séparé du fond', () => {
  // 70 % de mur clair (220), 20 % de table foncée (60), 10 % de sujet moyen (150)
  const g = new Float32Array(100).map((_, i) => i < 70 ? 220 : i < 90 ? 60 : 150);
  const p = posterize(g, 3);
  assert.deepEqual([p[0], p[95], p[80]], [0, 1, 2], 'du plus clair au plus foncé');
});

test('un tableau de travail ressert, puis sa mémoire est rendue tout de suite (PERF-06)', () => {
  const room = scratch(4), a = room.take(), b = room.take();
  assert.notEqual(a, b);
  room.give(a, b);
  assert.equal(room.take(), b);
  room.give(b);
  room.clear(1);
  assert.equal(room.take(), a);
  assert.equal(b.length, 0);
  assert.doesNotThrow(() => free(b), 'déjà rendue');
});

test('les tableaux d’une vue se trouvent sans parcourir leurs valeurs (ANA-16, PERF-06)', () => {
  const a = new Uint8Array(3), b = new Float32Array(2);
  assert.deepEqual(arraysIn({ a, more: { b, mm: 3, none: null }, list: [new Uint8Array(1)] }), [a, b]);
  assert.deepEqual(arraysIn(a), [a]);
  assert.deepEqual(arraysIn(undefined), []);
});
