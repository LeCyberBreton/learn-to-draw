// La durée d'une zone : sa difficulté, puis le temps annoncé (CPX-04, MIN-01, SEN-02).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis } from '../../site/js/analysis.js';
import { cellName } from '../../site/js/cells.js';
import { complexityOf, effortOf, gather, measure, rate, tallySteps } from '../../site/js/complexity.js';
import { finish } from '../../site/js/image.js';
import { AGES, lessonOf } from '../../site/js/levels.js';
import { TUNING } from '../../site/js/tuning.js';
import { zoneMinutes } from '../../site/js/zoneway.js';
import { BENCH, poster, shrink } from './bench.mjs';
import { read } from './site_files.mjs';

const app = read('site/js/app.js'), body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
const GRID = { cols: 8, rows: 6 }, tallyOf = (image, grid = GRID) => finish(tallySteps(image, grid));
const names = (c0, r0, w, h) => Array.from({ length: w * h }, (_, i) => cellName({ c: c0 + i % w, r: r0 + Math.floor(i / w) }));
const pointsOf = tally => tally.reduce((sum, { area }) => sum + area, 0);

/** L'affiche chargée à gauche, un gris uni à droite. */
function half() {
  const image = BENCH.S05();
  for (let y = 0; y < image.h; y++) for (let x = image.w / 2; x < image.w; x++) image.rgba.set([150, 150, 150], (y * image.w + x) * 4);
  return image;
}

test('toutes les cases réunies redonnent les mesures de l’image entière (CPX-04)', () => {
  for (const name of ['S02', 'S04', 'S05', 'S13']) {
    const tally = tallyOf(BENCH[name]()), all = gather(tally, pointsOf(tally)), whole = measure(BENCH[name]());
    for (const key of ['contours', 'greys', 'regions', 'texture']) assert.ok(Math.abs(all[key] - whole[key]) < 1e-6 * (1 + whole[key]), `${name} : ${key}`);
    assert.ok(Math.abs(rate(all).score - complexityOf(BENCH[name]()).score) <= 3, `${name} : les cases chargées suivent la grille de la leçon`);
  }
});

test('une zone calme a un facteur de 0,5, une zone chargée de 2 au plus (CPX-04)', () => {
  const tally = tallyOf(half()), busy = effortOf(names(0, 0, 3, 6), tally, 8), calm = effortOf(names(5, 0, 3, 6), tally, 8);
  assert.ok(calm < 0.55 && busy > 1.2, `${calm} et ${busy}`);
  for (const name of Object.keys(BENCH)) {
    const cells = tallyOf(BENCH[name]());
    for (const zone of [names(0, 0, 8, 6), names(2, 1, 3, 3), ['A1']]) { const effort = effortOf(zone, cells, 8); assert.ok(effort >= 0.5 && effort <= 2, `${name} : ${effort}`); }
  }
  assert.equal(effortOf(['A1'], tallyOf(BENCH.S03()), 8), 0.5);
  const { measures } = TUNING.complexity, full = { area: 1, contours: 1, texture: 99, regions: 99, full: 1, hist: [1] };
  const most = Array.from({ length: 16 }, (_, k) => ({ ...full, hist: Array.from({ length: 16 }, (_, i) => Number(i === k)) }));
  assert.ok(measures.greys.to <= 4);
  assert.equal(effortOf(names(0, 0, 4, 4), most, 4), 2);
});

test('la difficulté dépend peu de la taille de l’image (CPX-04, ANA-04)', () => {
  const whole = poster(1600, 1200), zone = names(2, 1, 3, 3), [one, other] = [whole, shrink(whole, 1200, 900)].map(image => effortOf(zone, tallyOf(image), 8));
  assert.ok(Math.abs(one - other) < 0.08, `${one} et ${other}`);
});

/** Des cases dont toutes les mesures valent la moitié de leurs bornes : un score de 50, donc un facteur de 1. */
const even = n => {
  const { contours, regions, texture, spread, greys } = TUNING.complexity.measures, mid = ({ from, to }) => (from + to) / 2;
  const tuning = { ...TUNING, complexity: { ...TUNING.complexity, measures: { ...TUNING.complexity.measures, greys: { ...greys, from: -1, to: 1 } } } };
  const cell = { area: 1, contours: mid(contours), texture: mid(texture), regions: mid(regions) / n, full: mid(spread), hist: [1] };
  return { tuning, tally: Array(n).fill(cell) };
};

test('le temps suit l’âge, les sous-étapes, la part des cases et la difficulté, arrondi aux 5 minutes supérieures (MIN-01)', () => {
  const { tuning, tally } = even(60), img = { tally, cols: 6 }, lesson = lessonOf(false, 5), zone = n => names(0, 0, 6, 10).slice(0, n);
  assert.equal(effortOf(zone(10), tally, 6, tuning), 1);
  const minutes = (n, min = 10, steps = lesson, set = tuning) => zoneMinutes(zone(n), steps, min, img, set);
  assert.deepEqual([minutes(10), minutes(3), minutes(30)], [15, 5, 35], '11,7 puis 3,5 et 35 minutes');
  const harder = { ...tuning, zones: { ...tuning.zones, effort: { calm: 1.5, crowded: 1.5 } } };
  assert.equal(minutes(10, 10, lesson, harder), 20, 'l’exemple de la spécification : 17 minutes et demie');
  assert.equal(minutes(20, AGES.ado.min), 15, '11,7 minutes');
  assert.equal(minutes(30, 10, lessonOf(false, 3)), 25, 'moins de tons, moins de sous-étapes');
});

test('rien n’est annoncé aux seniors, ni pour une image non mesurée (SEN-02, MIN-01)', () => {
  const { tally } = even(12), lesson = lessonOf(false, 4);
  assert.equal(zoneMinutes(['A1'], lesson, AGES.senior.min, { tally, cols: 4 }), 0);
  assert.equal(zoneMinutes(['A1'], lesson, 10, { tally: null, cols: 4 }), 0);
  assert.match(body('showZones'), /minutes \? \[make\('p', \{ textContent: zoneTimeText\(minutes, age\) \}\)\] : \[\]/);
  assert.match(body('showTones'), /showDuration\(\)/, 'elle change aussi avec le nombre de tons');
});

test('l’analyse mesure les cases d’une image chargée, et les garde pour la page (CPX-04, ANA-16)', () => {
  const analysis = createAnalysis({ ...BENCH.S05(), cols: 8, rows: 6 });
  analysis.result(1);
  analysis.release();
  assert.deepEqual(finish(analysis.steps('tally')), tallyOf(BENCH.S05()));
  assert.equal(finish(createAnalysis(BENCH.S01()).steps('tally')), null, 'une image simple n’a pas de zones');
  assert.equal(finish(createAnalysis({ ...BENCH.S05(), colored: true }).steps('tally')), null, 'le parcours court non plus');
  assert.match(body('proposeZones'), /view\('tally'\)\.catch/);
});
