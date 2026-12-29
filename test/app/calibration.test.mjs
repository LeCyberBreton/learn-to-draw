// La page de calibrage du score : comparaison aux avis, bornes proposées, tableau exporté et fichiers servis (ANA-08).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, complexityOf, pointsOf, rate } from '../../site/js/complexity.js';
import { TUNING } from '../../site/js/tuning.js';
import { compare, problem, settingsText, suggestLevels, toCsv } from '../../tools/calibration/calibration.js';
import { PAGE, answer } from '../../tools/calibration/files.mjs';
import { BENCH } from './bench.mjs';
import { read } from './site_files.mjs';

const set = TUNING.complexity;
/** Une photo fictive dont le score vaut `score` : toutes ses mesures sont à la même part de leur étendue. */
const photo = (score, opinion) => ({
  measures: Object.fromEntries(Object.entries(set.measures).map(([name, { from, to }]) => [name, from + (to - from) * score / 100])), opinion
});

test('le score se refait depuis les mesures, sans l’image', () => {
  for (const draw of [BENCH.S03, BENCH.S05]) {
    const { score, level, measures } = complexityOf(draw());
    assert.deepEqual(rate(measures), { score, level });
    assert.equal(Math.round(Object.values(pointsOf(measures)).reduce((a, b) => a + b)), score);
  }
  assert.deepEqual([0, 25, 26, 63, 100].map(score => rate(photo(score).measures).score), [0, 25, 26, 63, 100]);
});

test('la comparaison compte les accords et les écarts, sans les photos sans avis', () => {
  const { total, same, near, table } = compare([photo(10, 'simple'), photo(40, 'busy'), photo(90, 'simple'), photo(60)], set);
  assert.deepEqual([total, same, near], [3, 1, 1]);
  assert.deepEqual(table, [[1, 0, 0, 1], [0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]], 'l’avis en ligne, le calcul en colonne');
});

test('les bornes proposées suivent les avis, et ne bougent pas sans raison', () => {
  assert.deepEqual(suggestLevels([], set), set.levels);
  assert.deepEqual(suggestLevels([photo(10, 'simple'), photo(40, 'medium'), photo(60, 'busy'), photo(90, 'crowded')], set), set.levels);
  const shifted = [photo(30, 'simple'), photo(35, 'simple'), photo(45, 'medium'), photo(58, 'medium'), photo(62, 'busy'), photo(95, 'crowded')];
  const levels = suggestLevels(shifted, set);
  assert.deepEqual(levels, [35, 58, 75]);
  assert.equal(compare(shifted, { ...set, levels }).same, shifted.length);
  assert.equal(problem({ ...set, levels: suggestLevels([photo(0, 'crowded'), photo(100, 'simple')], set) }), '', 'toujours des réglages valables');
});

test('des réglages impossibles sont refusés', () => {
  const changed = (name, change) => ({ ...set, measures: { ...set.measures, [name]: { ...set.measures[name], ...change } } });
  assert.equal(problem(set), '');
  assert.match(problem(changed('greys', { weight: 20 })), /elle fait 105/);
  assert.match(problem(changed('greys', { weight: NaN })), /manque/);
  assert.match(problem(changed('greys', { weight: -5 })), /négatif/);
  assert.match(problem(changed('greys', { from: 4 })), /plus petit/);
  for (const levels of [[50, 25, 75], [25, 50, 100], [25, 25, 75], [25.5, 50, 75]]) assert.match(problem({ ...set, levels }), /croissants/);
});

test('le tableau exporté n’a que des nombres et des niveaux', () => {
  const names = Object.fromEntries(LEVELS.map(level => [level, level]));
  // Une ligne de la page porte aussi des éléments, et pourrait porter un nom : rien de tout cela ne sort.
  const [head, first, second, end] = toCsv([{ ...photo(40, 'busy'), name: 'martin.jpg', card: {} }, photo(90)], set, names).split('\r\n');
  assert.equal(head, 'photo;contours;greys;regions;texture;spread;score;niveau;avis');
  assert.equal(first, '1;0,042;2,12;27;3,8;0,38;40;medium;busy');
  assert.match(second, /^2;.*;90;crowded;$/);
  assert.equal(end, '');
});

test('les réglages s’écrivent comme dans tuning.js', () => {
  const lines = settingsText(set).split('\n').map(line => line.trim().replace(/,$/, '')).filter(line => !/^[{}]|\{$/.test(line));
  assert.equal(lines.length, 6);
  for (const line of lines) assert.ok(read('site/js/tuning.js').includes(line), line);
});

test('le serveur local ne donne que la page et les modules du site', () => {
  assert.equal(answer('GET', '/').headers.Location, PAGE);
  for (const path of [PAGE, '/tools/calibration/page.js', '/site/js/texts/fr.js']) assert.equal(answer('GET', path).status, 200, path);
  for (const path of ['/package.json', '/.git/config', '/site/js/', '/tools/calibration/../../package.json', '/site/js/..%2f..%2fpackage.json',
    '/tools/calibration/serve.mjs', '//example.com/', '']) assert.equal(answer('GET', path).status, 404, path);
  assert.equal(answer('POST', PAGE).status, 405);
  assert.match(answer('GET', PAGE).headers['Content-Security-Policy'], /default-src 'none'.*connect-src 'none'/);
});

test('la page n’est jamais publiée, et ne lit pas le nom des fichiers', () => {
  assert.match(read('wrangler.jsonc'), /"directory":\s*"\.\/site"/);
  assert.doesNotMatch(read('tools/calibration/page.js'), /file\.name|webkitRelativePath|localStorage|indexedDB|innerHTML/);
});
