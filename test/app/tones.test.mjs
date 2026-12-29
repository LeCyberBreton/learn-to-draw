// Les tons de gris : leur nombre, leur échelle, et aucune tache trop petite pour un crayon (NIV-06, ANA-10, ANA-11).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis } from '../../site/js/analysis.js';
import { example } from '../../site/js/examples.js';
import { greyOf, lightness, mergeSpecks, nearestTones, toneScale } from '../../site/js/image.js';
import { AGES } from '../../site/js/levels.js';
import { stepTexts } from '../../site/js/texts.js';
import { TUNING } from '../../site/js/tuning.js';
import { BENCH } from './bench.mjs';
import { read } from './site_files.mjs';

const COUNTS = [3, 4, 5];
const used = tones => [...new Set(tones)].sort();
const upTo = n => Array.from({ length: n }, (_, k) => k);

/** Les taches d'une vue : leur surface et leur plus grand côté, en pixels. */
function patches(tones, w, h) {
  const seen = new Uint8Array(tones.length), found = [];
  for (let s = 0; s < tones.length; s++) {
    if (seen[s]) continue;
    const queue = [s], xs = [], ys = [];
    seen[s] = 1;
    while (queue.length) {
      const i = queue.pop(), x = i % w, y = (i - x) / w;
      xs.push(x); ys.push(y);
      for (const [u, v] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        const j = v * w + u;
        if (u < 0 || v < 0 || u >= w || v >= h || seen[j] || tones[j] !== tones[s]) continue;
        seen[j] = 1; queue.push(j);
      }
    }
    const span = a => a.reduce((p, q) => Math.max(p, q)) - a.reduce((p, q) => Math.min(p, q)) + 1;
    found.push({ area: xs.length, side: Math.max(span(xs), span(ys)) });
  }
  return found;
}

test('le nombre de tons suit l’âge, et la vue en a exactement autant sur un dégradé (NIV-06)', () => {
  assert.deepEqual(Object.values(AGES).map(a => a.tones), [3, 4, 5, 4]);
  for (const levels of COUNTS) assert.deepEqual(used(createAnalysis({ ...BENCH.S01(), levels }).tones()), upTo(levels));
  // Les enfants n'ont pas l'étape des valeurs : leurs tons sont ceux des grandes formes.
  assert.ok(!AGES.enfant.steps.includes('valeurs'));
  assert.equal(TUNING.forms.tones, AGES.enfant.tones);
  assert.deepEqual(used(createAnalysis(BENCH.S01()).forms()), upTo(AGES.enfant.tones));
});

test('une image à un ou deux tons n’en reçoit pas d’autres (NIV-06)', () => {
  for (const levels of COUNTS) {
    assert.deepEqual(used(createAnalysis({ ...BENCH.S11_white(), levels }).tones()), [0], 'blanche : le ton le plus clair');
    assert.deepEqual(used(createAnalysis({ ...BENCH.S11_black(), levels }).tones()), [levels - 1], 'noire : le plus foncé');
    assert.equal(used(createAnalysis({ ...BENCH.S14(), levels }).tones()).length, 2);
  }
});

test('l’échelle est espacée également, d’au moins 12 % de l’étendue, du clair au foncé (ANA-10, NIV-07)', () => {
  const rounded = COUNTS.map(n => toneScale(n).map(Math.round));
  assert.deepEqual(rounded, [[95, 55, 15], [95, 68, 42, 15], [95, 75, 55, 35, 15]]);
  for (const n of COUNTS) toneScale(n).forEach((v, k, all) => assert.ok(!k || all[k - 1] - v >= 12));
  for (const v of [0, 5, 15, 50, 95, 100]) assert.ok(Math.abs(lightness(greyOf(v)) - v) < 0.5, `clarté ${v}`);
});

test('chaque ton est celui de la clarté la plus proche, pas un rang (ANA-10)', () => {
  const plain = { ...TUNING.tones, shadows: 1, boost: 0 };
  for (const n of COUNTS) {
    const scale = toneScale(n), g = new Float32Array(256).map((_, v) => v), tones = nearestTones(g, 16, 16, n, plain);
    tones.forEach((tone, v) => {
      const gap = k => Math.abs(scale[k] - lightness(v));
      assert.ok(gap(tone) <= Math.min(...scale.map((_, k) => gap(k))) + 0.02, `gris ${v}, ${n} tons`);
    });
  }
  // Une image claire reste claire : le ton foncé ne sert pas.
  const light = new Float32Array(100).map((_, i) => i < 50 ? 250 : 190);
  assert.deepEqual(used(nearestTones(light, 10, 10, 5)), [0, 1]);
});

test('les ombres sont éclaircies, et un faible écart local ressort sans halo le long d’un bord net (ANA-10)', () => {
  const grey = new Float32Array(100).fill(greyOf(20));
  assert.equal(nearestTones(grey, 10, 10, 5, { ...TUNING.tones, shadows: 1 })[0], 4);
  assert.equal(nearestTones(grey, 10, 10, 5)[0], 3);
  const w = 200, h = 100, local = { radius: 1 / 20, texture: 10 };
  const row = (light, set) => nearestTones(new Float32Array(w * h).map((_, i) => greyOf(light(i % w))), w, h, 5, { ...TUNING.tones, shadows: 1, local, ...set }).subarray(50 * w, 51 * w);
  const spot = x => Math.abs(x - 100) < 5 ? 60 : 67;
  assert.equal(new Set(row(spot, { boost: 0 })).size, 2, 'témoin : 67 et 60 sont de part et d’autre de 65');
  const faint = x => Math.abs(x - 100) < 5 ? 66 : 72;
  assert.equal(new Set(row(faint, { boost: 0 })).size, 1);
  assert.equal(new Set(row(faint, { boost: 1 })).size, 2);
  assert.deepEqual(used(row(x => x < 100 ? 90 : 35, {})), [0, 3], 'pas d’autre ton près du bord');
});

test('une tache de moins de 3 mm prend le ton de sa voisine, une plus grande reste (ANA-11)', () => {
  const w = 60, h = 40, tones = new Uint8Array(w * h).map((_, i) => i % w < 30 ? 0 : 2);
  const put = (x, y, cw, ch, tone) => { for (let v = y; v < y + ch; v++) for (let u = x; u < x + cw; u++) tones[v * w + u] = tone; };
  put(10, 30, 8, 6, 1);
  const wanted = tones.slice();
  put(5, 5, 5, 5, 1); put(6, 6, 2, 2, 2); // une petite tache dans une autre
  put(45, 10, 5, 4, 1);
  put(28, 20, 1, 9, 1); // fine et courte
  const before = tones.slice();
  assert.deepEqual(mergeSpecks(tones, w, h, 3, 6), wanted);
  assert.deepEqual(tones, before, 'le tableau reçu ne change pas');
  assert.deepEqual(mergeSpecks(new Uint8Array(4), 2, 2, 3, 6), new Uint8Array(4), 'une image plus petite qu’une tache');
});

test('sur le banc d’images, aucune tache ne mesure moins de 3 mm sur la feuille (ANA-11)', () => {
  for (const name of ['S02', 'S04', 'S05', 'S13', 'S15']) for (const levels of COUNTS) {
    const image = { ...BENCH[name](), levels }, { w, h, mm, forms, tones } = createAnalysis(image).result(3);
    assert.ok(Math.abs(mm - Math.max(w, h) / 277) < 1e-9);
    for (const [view, found] of Object.entries({ forms: patches(forms, w, h), tones: patches(tones, w, h) })) {
      if (found.length === 1) continue;
      assert.ok(found.every(p => p.side >= 3 * mm && p.area >= Math.PI * (1.5 * mm) ** 2), `${name}, ${levels} tons, ${view}`);
    }
  }
  // Une feuille plus petite garde moins de taches.
  const count = mm => { const image = { ...BENCH.S05(), mm }; return patches(createAnalysis(image).tones(), image.w, image.h).length; };
  assert.ok(count(480 / 190) < count(480 / 277));
});

test('la leçon annonce, montre et peint le nombre de tons de l’âge (NIV-06)', () => {
  for (const [age, { steps, tones }] of Object.entries(AGES)) {
    const at = steps.indexOf('valeurs');
    if (at < 0) continue;
    assert.match(stepTexts('valeurs', at, age).tip, new RegExp(`${tones} (?:tons|valeurs)`), age);
    const greys = new Set(example('valeurs', tones).match(/rgb\([^)]*\)/g));
    assert.deepEqual([...greys].sort(), toneScale(tones).map(v => `rgb(${Array(3).fill(greyOf(v))})`).sort(), age);
  }
  const app = read('site/js/app.js');
  assert.match(app, /toneScale\(levels\)\.map\(greyOf\)/);
  assert.equal(app.match(/openAnalysis\(\{ w, h, rgba, levels, mm \}/g).length, 2, 'dans la leçon, et après un échec');
});
