// La feuille et la grille : cases carrées, taille minimale, complexité (PRJ-06, NIV-10, CPX-05, GRI-02).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../../site/js/complexity.js';
import { SHEETS, USUAL, cellSize, gridFor, gridRows } from '../../site/js/grid.js';
import { AGES } from '../../site/js/levels.js';
import { complexityText } from '../../site/js/texts.js';
import { FR } from '../../site/js/texts/fr.js';
import { read } from './site_files.mjs';

const TALL = { width: 3000, height: 4000 }, WIDE = { width: 4000, height: 3000 };
/** Des images de toutes les formes acceptées, jusqu'à 10 fois plus longues que larges (PERF-08). */
const SHAPES = [TALL, WIDE, ...[1, 1.41, 2, 3, 5, 10].flatMap(k => [{ width: 1000 * k, height: 1000 }, { width: 1000, height: 1000 * k }])];
const sheets = Object.keys(SHEETS), ages = Object.keys(AGES);

test('gridRows : cases carrées', () => {
  assert.equal(gridRows(800, 600, 4), 3);
  assert.equal(gridRows(600, 800, 3), 4);
});

test('A5, A4 et A3 sont proposés, A4 d’office, et repris pour chaque nouveau projet (PRJ-06)', () => {
  assert.deepEqual([sheets, USUAL], [['A5', 'A4', 'A3'], 'A4']);
  assert.deepEqual(Object.keys(FR.sheets), sheets);
  assert.match(read('site/js/app.js').match(/function newProject\([\s\S]*?\n}/)[0], /st\.sheet = USUAL/);
});

test('la grille tient sur chaque feuille, avec 1 cm de marge, même très allongée (GRI-02)', () => {
  const inside = { A5: [12.8, 19], A4: [19, 27.7], A3: [27.7, 40] };
  for (const sheet of sheets) for (const [cols, rows] of [[3, 4], [4, 3], [5, 4], [5, 1], [3, 24]]) {
    const cell = cellSize(cols, rows, sheet), [short, long] = inside[sheet], [across, down] = cols > rows ? [long, short] : [short, long];
    assert.ok(cell >= 0.5 && cell * cols <= across && cell * rows <= down, `${sheet}, ${cols} × ${rows} : ${cell}`);
    assert.equal(cell * 2 % 1, 0, 'au demi-centimètre');
  }
});

test('la complexité ajoute 0, 1 ou 2 colonnes à celles de l’âge (CPX-05)', () => {
  for (const age of ages) {
    assert.deepEqual(LEVELS.map(level => gridFor(WIDE, AGES[age], level, 'A3').cols - AGES[age].cols), [0, 1, 2, 2], age);
    assert.equal(gridFor(WIDE, AGES[age]).cols, AGES[age].cols, 'sans score, la grille de l’âge');
  }
});

test('une case n’est jamais plus petite que le minimum de l’âge, même avec moins de colonnes que d’office (NIV-10)', () => {
  assert.deepEqual(ages.map(age => AGES[age].cell), [5, 3, 2.5, 3]);
  for (const age of ages) for (const sheet of sheets) for (const level of LEVELS) for (const image of SHAPES) {
    const grid = gridFor(image, AGES[age], level, sheet), { cols, rows, cell } = grid, why = JSON.stringify([age, level, image, grid]);
    assert.equal(rows, gridRows(image.width, image.height, cols), why);
    assert.equal(cell, cellSize(cols, rows, sheet), why);
    assert.ok(cell >= AGES[age].cell || cols === 1, why); // une colonne : l'image est trop allongée pour faire mieux
    if (cols < AGES[age].cols) assert.ok(cellSize(cols + 1, gridRows(image.width, image.height, cols + 1), sheet) < AGES[age].cell, `une colonne de plus serait trop : ${why}`);
  }
  assert.deepEqual(gridFor(TALL, AGES.enfant, 'crowded', 'A5'), { sheet: 'A5', cols: 2, rows: 3, cell: 6 });
});

test('le conseil « Moyen » annonce des cases plus petites, seulement quand elles le sont (CPX-05)', () => {
  for (const age of ages) {
    assert.deepEqual(LEVELS.filter(level => complexityText(level, age, 'A4').finer), ['medium'], age);
    assert.match(complexityText('medium', age, 'A5').finer, /^Sur une feuille A5, .*cases.* plus petites/, age);
  }
  // Pour un enfant, sur une A4 en hauteur, une colonne de plus ferait des cases trop petites.
  assert.equal(gridFor(TALL, AGES.enfant, 'medium').cell, gridFor(TALL, AGES.enfant).cell);
  assert.match(read('site/js/app.js'), /\$\('result-finer'\)\.hidden = !finer \|\| cellFor\(level\) >= cellFor\('simple'\)/);
});

test('changer de feuille refait l’image et sa grille ; l’analyse n’est refaite que pour une autre feuille (PRJ-06, ANA-11, ANA-17)', () => {
  const app = read('site/js/app.js'), body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  assert.match(body('setupSheet'), /'sheet', \(\) => \{ prepare\(\); fillSheet\(\); \}/);
  assert.match(body('setupSheet'), /if \(!st\.img\.analysis\.peek\('target'\)\) \{ analyse\(\); return; \}/);
  assert.match(body('prepare'), /gridFor\([^\n]*st\.sheet\)[\s\S]*mm: w \/ \(cols \* cell \* 10\)/);
  assert.match(body('fillSheet'), /if \(!st\.img\) prepare\(\)/);
});
