// Le score de complexité : ses niveaux, son indépendance de la taille et ses textes (CPX-01, CPX-02, CPX-07), et son conseil (CPX-03, CAD-06).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis } from '../../site/js/analysis.js';
import { LEVELS, adviceFor, complexityOf, levelOf, measure, reduce } from '../../site/js/complexity.js';
import { AGES } from '../../site/js/levels.js';
import { complexityText } from '../../site/js/texts.js';
import { FR } from '../../site/js/texts/fr.js';
import { TUNING } from '../../site/js/tuning.js';
import { read } from './site_files.mjs';
import { BENCH, crop, poster, shrink } from './bench.mjs';

const found = Object.fromEntries(Object.entries(BENCH).map(([name, draw]) => [name, complexityOf(draw())]));

test('chaque image du banc a le niveau attendu (CPX-02)', () => {
  for (const name of ['S01', 'S03']) assert.equal(found[name].level, 'simple', name);
  assert.ok(['busy', 'crowded'].includes(found.S02.level), 'S02');
  for (const name of ['S04', 'S05']) assert.equal(found[name].level, 'crowded', name);
  assert.ok(found.S13.score <= found.S05.score + 3, 'un quart de l’affiche');
});

test('un dégradé n’a aucun contour, un damier fin en a partout (CPX-01)', () => {
  assert.equal(found.S01.measures.contours, 0);
  assert.ok(found.S02.measures.contours > 0.2);
  assert.equal(found.S02.measures.regions, 0, 'des cases trop petites pour être des surfaces');
});

test('le score est un entier de 0 à 100, même pour une image limite (CPX-01)', () => {
  for (const [name, { score, measures }] of Object.entries(found)) {
    assert.ok(Number.isInteger(score) && score >= 0 && score <= 100, `${name} : ${score}`);
    assert.ok(Object.values(measures).every(Number.isFinite), name);
  }
  const { measures } = TUNING.complexity;
  assert.equal(Object.values(measures).reduce((sum, { weight }) => sum + weight, 0), 100);
  assert.deepEqual(Object.keys(measures), Object.keys(found.S05.measures));
});

test('la même image de 600 à 2 400 pixels a le même score, à 3 points près (CPX-01)', () => {
  const whole = poster(2400, 1800);
  for (const [name, large] of [['entière', whole], ['une moitié', crop(whole, 0, 0, 2400, 900)], ['un coin', crop(whole, 1200, 900, 1200, 900)]]) {
    const scores = [large.w, 1600, 1200, 900, 600].filter(w => w <= large.w)
      .map(w => complexityOf(w === large.w ? large : shrink(large, w, Math.round(large.h * w / large.w))).score);
    assert.ok(Math.max(...scores) - Math.min(...scores) <= 3, `${name} : ${scores}`);
  }
});

test('réduire donne la moyenne exacte de chaque surface, et laisse une petite image à sa taille (CPX-01)', () => {
  const row = { w: 3, h: 1, rgba: new Uint8ClampedArray([0, 0, 0, 255, 90, 90, 90, 255, 240, 0, 240, 0]) };
  assert.deepEqual([...reduce(row, 2).rgba], [30, 30, 30, 255, 200, 200, 200, 255], 'le pixel du milieu compte pour moitié, le transparent est blanc');
  const { w, h } = reduce(row, 480);
  assert.deepEqual([w, h], [3, 1]);
});

test('les niveaux changent aux bornes, et les bornes sont des réglages (CPX-02, ANA-08)', () => {
  const at = score => LEVELS[levelOf(score)];
  assert.deepEqual([0, 25, 26, 40, 41, 75, 76, 100].map(at), ['simple', 'simple', 'medium', 'medium', 'busy', 'busy', 'crowded', 'crowded']);
  const strict = { ...TUNING, complexity: { ...TUNING.complexity, levels: [0, 1, 2] } };
  assert.equal(complexityOf(BENCH.S01(), strict).level, 'crowded');
});

test('l’analyse donne le score, qui reste disponible une fois les vues données à la page (ANA-06)', () => {
  const analysis = createAnalysis(BENCH.S03()), { score } = analysis.result(1);
  assert.deepEqual(score, found.S03);
  analysis.release();
  assert.deepEqual(analysis.score(), score);
  assert.deepEqual(measure(BENCH.S03()), score.measures);
});

test('le score se calcule seul, puis l’analyse reprend celui de l’image entière (CPX-05)', () => {
  const image = BENCH.S05(), alone = createAnalysis(image), parts = [...alone.steps('score')];
  assert.ok(parts.length >= 3 && parts.every((part, k) => part > (parts[k - 1] ?? 0) && part < 1), 'la barre avance');
  alone.release();
  assert.deepEqual(alone.score(), found.S05);
  assert.deepEqual(createAnalysis({ ...image, score: found.S03 }).result(1).score, found.S03);
});

test('chaque niveau a un nom et une description, à chaque âge (CPX-02)', () => {
  assert.deepEqual(Object.keys(FR.complexity), LEVELS);
  for (const age of Object.keys(AGES)) for (const key of ['name', 'about']) {
    assert.equal(new Set(LEVELS.map(level => complexityText(level, age)[key])).size, LEVELS.length, `${key}/${age}`);
  }
});

test('un niveau décrit l’image, sans chiffre et sans s’adresser à la personne (CPX-07)', () => {
  for (const age of Object.keys(AGES)) for (const level of LEVELS) {
    const { name, about } = complexityText(level, age);
    assert.doesNotMatch(`${name}. ${about}`, /\d|(?<!\p{L})(?:tu|toi|ton|ta|tes|vous|votre|vos|score|note|niveau|réussi\p{L}*|difficile|facile pour)(?!\p{L})/iu, `${level}/${age}`);
  }
});

test('le conseil met en premier « Recadrer sur une partie » dès que l’image est chargée (CPX-03)', () => {
  const plain = { part: false, anyway: false, simpler: false };
  assert.deepEqual(LEVELS.map(level => adviceFor(level, true)), [plain, plain,
    { part: true, anyway: false, simpler: true }, { part: true, anyway: true, simpler: true }]);
  // L'image d'exemple ne se recadre pas : continuer reste l'action par défaut.
  for (const level of LEVELS) assert.equal(adviceFor(level, false).part, false, level);
  assert.ok(adviceFor(found.S05.level, true).part, 'l’affiche chargée');
});

test('le conseil a un texte à chaque âge, sauf pour une image simple, et ne juge jamais la personne (CPX-03, CPX-07)', () => {
  for (const age of Object.keys(AGES)) {
    const advice = Object.fromEntries(LEVELS.map(level => [level, complexityText(level, age).advice]));
    assert.equal(advice.simple, '');
    for (const level of ['medium', 'busy', 'crowded']) {
      assert.ok(advice[level], `${level}/${age}`);
      assert.doesNotMatch(advice[level], /\d|(?<!\p{L})(?:tu|toi|vous|score|note|niveau|réussi\p{L}*|capable)(?!\p{L})/iu, `${level}/${age}`);
    }
    for (const level of ['busy', 'crowded']) {
      assert.match(advice[level], /partie/, `${level}/${age}`);
      assert.equal(/image plus simple/.test(advice[level]), age === 'enfant', `${level}/${age}`);
    }
  }
});

test('le résultat s’ouvre avant la feuille, sans montrer le score, et la photo reste ouverte pour la recadrer (CPX-03, CPX-07, CAD-06)', () => {
  const app = read('site/js/app.js'), body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  assert.match(body('rateImage'), /fillResult\(\);\s+go\('s-resultat'\)/);
  for (const name of ['rateImage', 'analyse']) assert.doesNotMatch(body(name), /closePhoto/, 'le cadre est gardé');
  assert.doesNotMatch(body('startLesson') + body('leaveStep'), /closePhoto|dropImage|otherPhoto/, 'la photo reste ouverte pendant la leçon (UX-03)');
  assert.match(body('otherPhoto'), /dropImage\(\);\s+closePhoto\(\)/, 'elle est libérée quand on en choisit une autre');
  assert.match(body('newProject'), /otherPhoto\(\)/, 'ou avec un nouveau projet');
  assert.doesNotMatch(body('fillResult').replace('{ level } = source.score,', ''), /\bscore\b/);
  assert.match(body('setupResult'), /'b-result-go'[^\n]*go\('s-feuille'\); fillSheet\(\)[\s\S]*'b-result-crop'[^\n]*go\('s-cadre'\); cropper\.resize\(\)/);
});

test('les enfants sont invités à prendre une image simple, avec l’accord d’un adulte (ENF-04)', () => {
  assert.match(FR.ui.photoTip.enfant, /image simple/);
  assert.match(FR.ui.photoAdult, /adulte/);
  assert.match(read('site/index.html'), /id="photo-adult" data-t="photoAdult" hidden/);
  assert.match(read('site/js/app.js'), /\$\('photo-adult'\)\.hidden = st\.age !== 'enfant'/);
});
