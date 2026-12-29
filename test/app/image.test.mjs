// Tests du traitement d'image : node --test test/app/
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { toGray, blur, sobel, quantile, edges, posterize, dropSpecks, gridRows, cellSize } from '../../site/js/image.js';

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

test('sobel trouve le bord vertical', () => {
  const { mag: m } = sobel(half(), W, H);
  assert.ok(m[10 * W + 30] > 0);
  assert.equal(m[10 * W + 10], 0);
});

test('quantile', () => {
  const a = new Float32Array(100).map((_, i) => i);
  assert.ok(Math.abs(quantile(a, 0.5) - 50) <= 1);
});

test('edges : un trait le long du bord, rien ailleurs', () => {
  const e = edges(half(), W, H, 3);
  for (let y = 5; y < H - 5; y++) assert.equal(e[y * W + 5], 0);
  assert.ok([27, 28, 29, 30, 31, 32].some(x => e[20 * W + x] === 1));
});

test('posterize : un sujet de ton moyen reste séparé du fond', () => {
  // 70 % de mur clair (220), 20 % de table foncée (60), 10 % de sujet moyen (150)
  const g = new Float32Array(100).map((_, i) => i < 70 ? 220 : i < 90 ? 60 : 150);
  const p = posterize(g, 3);
  assert.deepEqual([p[0], p[95], p[80]], [0, 1, 2], 'du plus clair au plus foncé');
});

test('dropSpecks retire les petites taches', () => {
  const m = new Uint8Array(100); m[0] = 1; for (let i = 50; i < 60; i++) m[i] = 1;
  dropSpecks(m, 10, 10, 3);
  assert.equal(m[0], 0); assert.equal(m[55], 1);
});

test('gridRows : cases carrées', () => {
  assert.equal(gridRows(800, 600, 4), 3);
  assert.equal(gridRows(600, 800, 3), 4);
});

test('cellSize : la grille tient sur une A4, même très allongée (GRI-02)', () => {
  for (const [cols, rows] of [[3, 4], [4, 3], [5, 4], [5, 1], [3, 24]]) {
    const cell = cellSize(cols, rows), [across, down] = cols > rows ? [27.7, 19] : [19, 27.7];
    assert.ok(cell >= 0.5 && cell * cols <= across && cell * rows <= down, `${cols} × ${rows} : ${cell}`);
  }
});
