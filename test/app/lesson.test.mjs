// Les étapes et les sous-étapes : leur ordre, leurs explications et leurs réglages (ETA-07 à ETA-11, ETA-17 à ETA-19, ERR-01 à ERR-04).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { example, warmup } from '../../site/js/examples.js';
import { AGES, COURSES, EXPS, TONE_COUNTS, courseOf, hasMap, lessonOf, usesTones } from '../../site/js/levels.js';
import { darkTone } from '../../site/js/layers.js';
import { pick, scaleTexts, stepTexts } from '../../site/js/texts.js';
import { FR } from '../../site/js/texts/fr.js';
import { read } from './site_files.mjs';

const app = read('site/js/app.js'), page = read('site/index.html');
const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
const ids = (short, tones) => lessonOf(short, tones).map(s => s.id);

/** Tous les parcours affichés : l'âge, le nombre de tons, et la leçon, d'une photo puis d'un dessin. */
const PATHS = Object.keys(AGES).flatMap(age => COURSES.flatMap(course => {
  const { short, tones } = courseOf(age, course);
  return (short ? [tones] : TONE_COUNTS).flatMap(count => [false, true].map(drawing => ({ age, count, lesson: lessonOf(short, count, drawing) })));
}));

test('une photo en cinq tons a cinq étapes et quinze sous-étapes, dans l’ordre (ETA-07)', () => {
  assert.deepEqual(ids(false, 5), ['grille', 'reperes', 'contours', 'traits', 'carte', 'clair', 'moyen', 'fonce', 'noir',
    'affiner', 'fondre', 'modeler', 'taches', 'details', 'accents']);
  // Les ombres : la carte, puis une sous-étape par ton, sauf le blanc du papier.
  for (const count of TONE_COUNTS) {
    const shades = lessonOf(false, count).filter(s => s.step === 'ombres');
    assert.deepEqual(shades.map(s => s.tone), Array.from({ length: count }, (_, k) => k));
    assert.equal(ids(false, count).length, 10 + count);
    // « Foncé » se pose à l'intérieur de la carte des ombres : c'est son premier ton.
    assert.equal(shades.find(s => s.id === 'fonce').tone, darkTone(count));
  }
});

test('un dessin en cinq tons a douze sous-étapes : l’encrage, ses petits traits, et deux à la fin (ETA-07, ANA-19)', () => {
  const drawn = (short, tones) => lessonOf(short, tones, true).map(s => s.id);
  assert.deepEqual(drawn(false, 5), ['grille', 'reperes', 'contours', 'encrage', 'carte', 'clair', 'moyen', 'fonce', 'noir', 'petits', 'textures', 'nuances']);
  for (const count of TONE_COUNTS) {
    assert.equal(drawn(false, count).length, 7 + count);
    // Les mêmes étapes que pour une photo, et on peut s'arrêter aux mêmes endroits.
    const steps = drawing => [...new Set(lessonOf(false, count, drawing).map(s => `${s.step} ${s.n} ${s.total}`))];
    assert.deepEqual(steps(true), steps(false));
    assert.equal(lessonOf(false, count, true).find(s => s.canStop).step, 'ombres');
  }
  assert.deepEqual(drawn(true, 3), ids(true, 3), 'le parcours court ne change pas');
});

test('le parcours court a trois étapes, pour les enfants et les seniors qui le choisissent (ETA-07, ETA-18)', () => {
  assert.deepEqual(ids(true, 3), ['cases', 'points', 'tour', 'dessin', 'claires', 'foncees']);
  assert.equal(lessonOf(true, 3).at(-1).total, 3);
  assert.deepEqual(COURSES.map(c => Object.keys(AGES).filter(age => courseOf(age, c).short)), [['enfant'], ['enfant', 'senior']]);
  assert.deepEqual(courseOf('senior', 'court'), { short: true, tones: 3 });
  assert.deepEqual(courseOf('senior'), { short: false, tones: 4 });
  assert.deepEqual(Object.keys(FR.courses), COURSES);
  // Le choix est sur l'écran de niveau et dans les réglages, et reste gardé.
  assert.match(page.match(/<section id="s-profil"[\s\S]*?<\/section>/)[0], /id="c-course"/);
  assert.match(page.match(/<section id="s-reglages"[\s\S]*?<\/section>/)[0], /id="course-list"/);
  assert.match(body('fillSettings'), /hidden = st\.age !== 'senior'/);
  assert.match(body('saveProfile'), /course: st\.course, all: st\.all/);
  assert.match(body('loadProfile'), /COURSES\.includes\(p\.course\)/, 'un choix illisible est ignoré');
});

test('chaque sous-étape a un titre, quatre textes et un exemple, à chaque âge (ETA-08, ETA-17)', () => {
  const used = new Set();
  for (const { age, count, lesson } of PATHS) lesson.forEach((sub, at) => {
    const { title, act, why, stuck, check } = stepTexts(lesson, at, age, count);
    used.add(sub.id);
    for (const s of [title, act, why, check]) assert.ok(s && typeof s === 'string', `${sub.id}/${age}`);
    assert.match(check, /\?$/, `${sub.id}/${age} : une question`);
    if (sub.tone) assert.ok(scaleTexts(age, count)[sub.tone].endsWith(title), 'le nom du ton à poser');
    assert.ok(stuck.length, sub.id);
    assert.match(example(sub, count), /<svg [^>]*aria-label="[^"]+">[^]+<\/svg>/);
    assert.doesNotMatch(example(sub, count), /undefined|NaN/, sub.id);
  });
  assert.deepEqual([...used].sort(), Object.keys(FR.subs).sort(), 'aucun texte ne reste sans sous-étape');
  assert.deepEqual([...new Set(PATHS.flatMap(p => p.lesson.map(s => s.step)))].sort(), Object.keys(FR.steps).sort());
  // Le contrôle est un conseil : rien ne bloque la suite.
  assert.doesNotMatch(app, /\$\('b-next'\)\.(?:disabled|hidden)/);
});

test('chaque sous-étape a un à trois conseils, de 160 caractères au plus : le problème, puis la réparation (ERR-01, ERR-02)', () => {
  for (const { age, count, lesson } of PATHS) lesson.forEach((sub, at) => {
    for (const one of [false, true]) { // avec plusieurs crayons, puis avec un seul (NIV-14)
      const { stuck } = stepTexts(lesson, at, age, count, one);
      assert.ok(stuck.length >= 1 && stuck.length <= 3, sub.id);
      for (const tip of stuck) {
        assert.ok(tip.length <= 160, `${tip.length} : ${tip}`);
        assert.match(tip, /^[^?]+ \? .+[.!]$/, tip);
      }
    }
  });
});

test('les conseils s’ouvrent un par un, et le droit à l’erreur est rappelé (ERR-03, ERR-04)', () => {
  assert.match(body('showTips'), /tip\.hidden = k > 0 && !all/);
  assert.match(body('showTones'), /count\('tips', stuck\.length - 1\)/);
  assert.match(FR.ui.stuckCalm.v, /tromper et recommencer/);
  assert.match(page, /data-t="stuckTitle"[\s\S]*?data-t="stuckCalm"[\s\S]*?<\/details>/);
});

test('seul le geste est ouvert ; « Tout afficher » ouvre le reste et reste gardé (ETA-17)', () => {
  const card = page.match(/<div class="card tip">[\s\S]*?<div class="nav">/)[0];
  const order = [...card.matchAll(/id="(st-act|st-why|st-stuck|st-check)"/g)].map(m => m[1]);
  assert.deepEqual(order, ['st-act', 'st-why', 'st-stuck', 'st-check'], 'toujours dans le même ordre');
  assert.equal(card.match(/<details class="more">/g).length, 3, 'fermés d’office');
  assert.doesNotMatch(card.split('<details')[0], /st-why|st-stuck|st-check/);
  assert.match(body('renderStep'), /more\.open = st\.all/);
  assert.match(body('loadProfile'), /st\.all = p\.all === true/);
});

test('la position dit l’étape et la sous-étape (ETA-10)', () => {
  const lesson = lessonOf(false, 5), count = at => stepTexts(lesson, at, 'adulte', 5).count;
  assert.equal(count(5), 'Étape 3 sur 5, sous-étape 2 sur 5');
  assert.equal(count(3), 'Étape 2 sur 5', 'une étape sans découpage');
  assert.match(page, /<h2 tabindex="-1" id="st-title"><small id="st-count">/, 'dans le titre, que les lecteurs d’écran annoncent');
});

test('on peut s’arrêter dès la fin de l’étape 3, puis après chaque sous-étape (ETA-11)', () => {
  for (const count of TONE_COUNTS) {
    const lesson = lessonOf(false, count), from = lesson.findIndex(s => s.canStop);
    assert.deepEqual([lesson[from].id, lesson[from + 1].step], [lesson.filter(s => s.step === 'ombres').at(-1).id, 'affiner']);
    assert.ok(lesson.slice(from).every(s => s.canStop));
  }
  assert.ok(lessonOf(true, 3).every(s => !s.canStop), 'le parcours court finit avec son étape 3');
  assert.match(app, /\$\('b-stop'\)\.addEventListener\('click', \(\) => \{[^}]*go\('s-fin'\);\s*\}\)/);
});

test('l’échauffement est replié avant la première étape, décrit, et sans durée pour les seniors (ETA-06, SEN-02)', () => {
  const screen = page.match(/<section id="s-modele"[\s\S]*?<\/section>/)[0];
  assert.match(screen, /data-t="goalText"[\s\S]*<details class="card" id="warmup">[\s\S]*data-t="warmupTitle"[\s\S]*id="warmup-ex"[\s\S]*data-t="warmupText"[\s\S]*id="b-goal-go"/);
  assert.match(warmup(), /^<svg [^>]*aria-label="[^"]+">[^]+<\/svg>$/);
  assert.doesNotMatch(warmup(), /undefined|NaN/);
  assert.match(body('startLesson'), /\$\('warmup'\)\.open = false/);
  for (const key of ['warmupTitle', 'warmupText']) assert.doesNotMatch(pick(FR.ui[key], 'senior'), /minute|seconde|chrono/i, key);
  for (const age of Object.keys(AGES)) assert.match(pick(FR.ui.warmupText, age), /lignes[\s\S]*ovales/, age);
});

test('la grille d’office suit l’expérience, étape par étape (NIV-05)', () => {
  assert.deepEqual(Object.values(EXPS).map(e => e.gridTo), [5, 2, 1]);
  assert.match(body('renderStep'), /st\.grid = n <= EXPS\[st\.exp\]\.gridTo/);
});

test('l’échelle de gris est là où les tons se posent (NIV-07)', () => {
  const at = (short, tones) => lessonOf(short, tones).filter(usesTones).map(s => s.id);
  assert.deepEqual(at(false, 5), ['clair', 'moyen', 'fonce', 'noir', 'affiner']);
  assert.deepEqual(lessonOf(false, 5, true).filter(usesTones).map(s => s.id), ['clair', 'moyen', 'fonce', 'noir', 'petits'], 'un dessin');
  assert.deepEqual(at(true, 3), ['tour']);
});

test('les derniers paliers ont un exercice et une carte d’aide, avec motifs et légende (ETA-19)', () => {
  assert.match(body('renderStep'), /\$\('warm'\)\.hidden = id !== 'fondre'/);
  assert.match(body('renderStep'), /\$\('t-map'\)\.hidden = !hasMap\(now\(\)\)/);
  assert.match(body('draw'), /\$\('legend'\)\.hidden = !hasMap\(now\(\)\) \|\| !st\.map/);
  // Chaque image colorée a sa légende, et aucune autre.
  const legend = [...page.match(/id="legend"[\s\S]*?<\/ul>/)[0].matchAll(/data-on="([^"]+)"[\s\S]*?data-t="(\w+)"/g)].map(m => [m[1].split(' '), m[2]]);
  const keys = id => legend.filter(([on]) => on.includes(id)).map(([, key]) => key);
  for (const drawing of [false, true]) for (const sub of lessonOf(false, 5, drawing)) assert.equal(keys(sub.id).length > 0, hasMap(sub), sub.id);
  assert.deepEqual(['modeler', 'taches', 'details', 'accents'].map(keys), [['mapDarken', 'mapLighten'], ['mapAdd'], ['mapAdd'], ['mapAdd', 'mapReopen']]);
  // Les couleurs du dessin sont celles de la légende.
  const css = read('site/css/app.css');
  for (const [name, variable] of [['DARKEN', '--cool'], ['LIGHTEN', '--warm'], ['NEW', '--new']]) {
    const [r, g, b] = read('site/js/paint.js').match(new RegExp(`${name} = \\[(\\d+), (\\d+), (\\d+)\\]`)).slice(1).map(Number);
    assert.ok(css.includes(`${variable}: #${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`), name);
  }
});

test('changer le nombre de tons garde la place dans la leçon (NIV-13)', () => {
  assert.match(body('countTones'), /s\.step === step && s\.sub === Math\.min\(sub, s\.of\)/);
  for (const from of TONE_COUNTS) for (const to of TONE_COUNTS) for (const { step, sub } of lessonOf(false, from).filter(s => s.step === 'ombres')) {
    assert.ok(lessonOf(false, to).some(s => s.step === step && s.sub === Math.min(sub, s.of)), `${from} puis ${to}`);
  }
});
