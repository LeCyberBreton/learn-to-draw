// Moins d'aides au fil des leçons : le compte, la proposition, et l'accord de la personne (ETA-05, ETA-20).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, isCounted, nextExp, offersLess, readCount } from '../../site/js/growth.js';
import { EXPS } from '../../site/js/levels.js';
import { read } from './site_files.mjs';

const app = read('site/js/app.js'), page = read('site/index.html');
const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];

test('chaque expérience mène à une autre avec moins d’aides, jusqu’à la dernière (ETA-05)', () => {
  assert.deepEqual(Object.keys(EXPS).map(nextExp), ['unpeu', 'alaise', null]);
  for (const exp of ['debutant', 'unpeu']) assert.ok(EXPS[nextExp(exp)].gridTo < EXPS[exp].gridTo, exp);
});

test('la proposition vient après trois leçons, jamais à « À l’aise » (ETA-05)', () => {
  assert.equal(LESSONS, 3);
  assert.deepEqual([0, 2, 3, 7].map(n => offersLess('debutant', n)), [false, false, true, true]);
  assert.equal(offersLess('alaise', 50), false);
});

test('une leçon compte une seule fois, et l’image d’exemple jamais (ETA-20)', () => {
  const file = new Blob([]);
  assert.equal(isCounted({ file }), true);
  assert.equal(isCounted({ file, counted: true }), false);
  assert.equal(isCounted({ file: null }), false);
  // « Étape suivante » à la fin et « Terminer ici » passent tous les deux par le compte.
  assert.equal(app.match(/countLesson\(\);\s*go\('s-fin'\)/g).length, 2);
  assert.equal(app.match(/go\('s-fin'\)/g).length, 2);
});

test('un compte illisible repart de zéro', () => {
  assert.deepEqual([undefined, null, '4', -1, 1.5, NaN, {}, 1e300].map(readCount), Array(8).fill(0));
  assert.equal(readCount(4), 4);
});

test('rien ne change sans un appui, et répondre remet le compte à zéro (ETA-05)', () => {
  assert.doesNotMatch(body('countLesson'), /st\.exp\s*=/);
  assert.match(body('answerLess'), /st\.lessons = 0;/);
  assert.match(page, /id="end-less" hidden>[\s\S]*?id="b-less"[\s\S]*?id="b-same"/);
});
