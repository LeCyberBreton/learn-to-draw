// Les tons de gris : leur nombre, leur échelle, et aucune tache trop petite pour un crayon (NIV-06, ANA-10, ANA-11).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis } from '../../site/js/analysis.js';
import { example } from '../../site/js/examples.js';
import { greyOf, laidScale, lightness, mergeSpecks, nearestTones, toneScale, toneSpots } from '../../site/js/image.js';
import { AGES, TONE_COUNTS, toneStep } from '../../site/js/levels.js';
import { openAnalysis } from '../../site/js/runner.js';
import { scaleTexts, stepTexts } from '../../site/js/texts.js';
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
  // Les gris à poser : le blanc du papier, puis des gris un peu plus clairs que leur ton (IMG-13).
  assert.deepEqual(COUNTS.map(n => laidScale(n).map(Math.round)), [[95, 65, 25], [95, 75, 48, 22], [95, 80, 60, 40, 20]]);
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
    assert.deepEqual([...greys].sort(), laidScale(tones).map(v => `rgb(${Array(3).fill(greyOf(v))})`).sort(), age);
  }
  const app = read('site/js/app.js');
  assert.equal(app.match(/openAnalysis\(\{ w, h, rgba, levels, mm, colored \}/g).length, 2, 'dans la leçon, et après un échec');
});

/** Le code d'une fonction de la page. */
const body = name => read('site/js/app.js').match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];

test('l’échelle a une pastille numérotée et nommée par ton, à chaque âge (NIV-07)', () => {
  assert.deepEqual(scaleTexts('enfant', 3), ['1. Clair', '2. Gris', '3. Foncé']);
  assert.deepEqual(scaleTexts('senior', 4), ['1. Lumière', '2. Demi-teinte claire', '3. Demi-teinte foncée', '4. Ombre']);
  assert.deepEqual(scaleTexts('adulte', 5), ['1. Lumière', '2. Gris clair', '3. Gris moyen', '4. Gris foncé', '5. Noir']);
  for (const age of Object.keys(AGES)) {
    for (const n of age === 'enfant' ? [AGES.enfant.tones] : TONE_COUNTS) assert.equal(new Set(scaleTexts(age, n)).size, n, `${age}, ${n} tons`);
  }
  // Elle est à l'étape où les tons servent : les valeurs, ou les grandes formes des enfants.
  assert.deepEqual(Object.keys(AGES).map(toneStep), ['formes', 'valeurs', 'valeurs', 'valeurs']);
  for (const [age, { steps }] of Object.entries(AGES)) assert.ok(steps.includes(toneStep(age)), age);
});

test('l’image et ses pastilles ont les mêmes gris, et le même nombre de tons (NIV-07)', () => {
  const app = read('site/js/app.js');
  assert.match(app, /const toneGreys = count => laidScale\(count\)\.map\(greyOf\);/);
  assert.match(body('showTones'), /greys = toneGreys\(tones\)[\s\S]*scaleTexts\(st\.age, tones\)/);
  assert.match(body('view'), /'valeurs'\) \{\s*const tones = toneGreys\(count\);/);
  assert.match(body('view'), /id === toneStep\(st\.age\) \? toneGreys\(count\)/, 'les grandes formes des enfants');
});

test('chaque tache a son numéro à l’endroit le plus dégagé (NIV-07)', () => {
  const w = 40, h = 30, tones = new Uint8Array(w * h);
  const put = (x, y, cw, ch, tone) => { for (let v = y; v < y + ch; v++) for (let u = x; u < x + cw; u++) tones[v * w + u] = tone; };
  put(20, 0, 20, 30, 2);
  put(25, 10, 9, 9, 1);
  put(2, 25, 3, 1, 2);
  const spots = toneSpots(tones, w, h);
  assert.equal(spots.length, 4);
  assert.deepEqual(spots.find(s => s.tone === 1), { x: 29, y: 14, tone: 1, room: 5 });
  assert.equal(spots[0].room, 10, 'le fond');
  assert.ok(spots.some(s => s.tone === 2 && s.room === 1), 'une tache fine n’a pas de place');
  // Sur une image chargée, tout ce qui est à moins de `room` du point a son ton.
  const image = BENCH.S05(), found = createAnalysis(image).tones();
  for (const { x, y, tone, room } of toneSpots(found, image.w, image.h)) {
    for (let v = y - room + 1; v < y + room; v++) for (let u = x - room + 1; u < x + room; u++) assert.equal(found[v * image.w + u], tone);
  }
  assert.deepEqual(toneSpots(new Uint8Array(1), 1, 1), [{ x: 0, y: 0, tone: 0, room: 1 }]);
  assert.match(body('draw'), /drawFramed\([^\n]*, spots\);/);
  assert.match(body('drawFramed'), /drawNumbers\(ctx, M, spots\)/);
});

test('un autre nombre de tons se calcule après coup, et chaque nombre est gardé (NIV-13, ANA-17)', async () => {
  const image = { ...BENCH.S03(), levels: 4 }, analysis = openAnalysis(image, { spawn: null, pause: async () => { } });
  const { tones } = await analysis.result(3, () => { });
  assert.equal(analysis.peek('tones', 4), tones);
  for (const n of TONE_COUNTS) assert.deepEqual(await analysis.view('tones', n), createAnalysis({ ...image, levels: n }).tones(), `${n} tons`);
  assert.equal(analysis.peek('tones', 4), tones, 'le premier nombre reste gardé');
  assert.equal(analysis.peek('tones', 5), await analysis.view('tones', 5));
});

test('le nombre de tons choisi vaut pour le projet en cours seulement (NIV-13)', () => {
  assert.deepEqual(TONE_COUNTS, COUNTS);
  for (const { tones } of Object.values(AGES)) assert.ok(TONE_COUNTS.includes(tones));
  for (const n of TONE_COUNTS) assert.match(stepTexts('valeurs', 3, 'adulte', n).tip, new RegExp(`${n} valeurs`));
  assert.match(body('prepare'), /tones: levels,/, 'une nouvelle image reprend le nombre de l’âge');
  assert.match(body('setTones'), /img\.tones = before/, 'un échec rend l’ancien nombre');
  assert.doesNotMatch(body('startLesson') + body('renderStep') + body('closeSettings'), /\.tones = /, 'les étapes et les réglages le gardent');
  // Revoir le niveau sans le changer ne ferme pas la leçon.
  assert.match(body('boot'), /st\.img\.levels !== tones/);
});
