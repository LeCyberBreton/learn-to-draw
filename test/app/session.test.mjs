// La séance : chronomètre facultatif et pauses proposées, jamais imposées ni sonores (MIN-02 à MIN-06, SEN-02).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AGES } from '../../site/js/levels.js';
import { depthOf, previous } from '../../site/js/screens.js';
import { ASLEEP_MS, BEAT_MS, createSession } from '../../site/js/session.js';
import { pick, watchText } from '../../site/js/texts.js';
import { FR } from '../../site/js/texts/fr.js';
import { files, nameFrom, read, site } from './site_files.mjs';

const app = read('site/js/app.js'), page = read('site/index.html'), css = read('site/css/app.css');
const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
const screen = id => page.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))[0];
const MINUTE = 60000;

/** Une séance dont l'horloge avance à la main, seconde par seconde. */
function start(t, { first = 10 } = {}) {
  t.mock.timers.enable({ apis: ['setInterval'] });
  let now = 5000, wake;
  const it = { shown: true, free: true, first };
  const doc = { hidden: false, addEventListener: (type, fn) => { assert.equal(type, 'visibilitychange'); wake = fn; } };
  const session = createSession(doc, {
    shown: () => it.shown, free: () => it.free, first: () => it.first, clock: () => now, onChange: state => { it.state = state; }
  });
  it.work = ms => { for (let left = ms; left > 0; left -= BEAT_MS) { now += BEAT_MS; t.mock.timers.tick(BEAT_MS); } };
  it.sleep = ms => { now += ms; t.mock.timers.tick(BEAT_MS); };
  it.show = on => { it.shown = on; session.sync(); };
  it.hide = hidden => { doc.hidden = hidden; wake(); };
  session.begin();
  return Object.assign(it, session);
}

test('la première pause est proposée après la durée de l’âge, et le message reste jusqu’à la réponse (MIN-03, ACC-10)', t => {
  assert.deepEqual(Object.fromEntries(Object.entries(AGES).map(([age, { rest }]) => [age, rest])), { enfant: 10, ado: 20, adulte: 25, senior: 20 });
  const it = start(t);
  it.work(10 * MINUTE - BEAT_MS);
  assert.equal(it.state.offer, false);
  it.work(BEAT_MS);
  assert.equal(it.state.offer, true);
  it.free = false;
  it.show(false);
  it.show(true);
  it.work(30 * MINUTE);
  assert.equal(it.state.offer, true);
});

test('le message attend la fin de la lecture ou d’un autre message (MIN-03)', t => {
  const it = start(t);
  it.free = false;
  it.work(11 * MINUTE);
  assert.equal(it.state.offer, false);
  it.free = true;
  it.work(BEAT_MS);
  assert.equal(it.state.offer, true);
});

test('après un refus, le message revient après la moitié de la durée ; après une pause, le compte repart de zéro (MIN-05)', t => {
  const it = start(t, { first: 25 });
  it.work(26 * MINUTE);
  for (const _ of [1, 2]) {
    it.skip();
    assert.equal(it.state.offer, false);
    it.work(12.5 * MINUTE - BEAT_MS);
    assert.equal(it.state.offer, false);
    it.work(BEAT_MS);
    assert.equal(it.state.offer, true);
  }
  it.rest();
  it.work(25 * MINUTE - BEAT_MS);
  assert.equal(it.state.offer, false);
  it.work(BEAT_MS);
  assert.equal(it.state.offer, true);
});

test('le chronomètre est éteint d’office, compte le temps passé et s’arrête d’un appui (MIN-02)', t => {
  const it = start(t);
  it.work(MINUTE);
  assert.equal(it.state.time, null);
  it.toggle();
  assert.equal(it.state.time, 0, 'il part de zéro');
  it.work(MINUTE);
  assert.equal(it.state.time, MINUTE);
  it.toggle();
  assert.equal(it.state.time, null);
  it.toggle();
  it.work(BEAT_MS);
  it.begin();
  assert.equal(it.state.time, null, 'une autre leçon l’éteint');
});

test('seul le temps où une sous-étape est affichée compte (MIN-02, MIN-04)', t => {
  const it = start(t);
  it.toggle();
  it.work(9 * MINUTE);
  it.show(false); // la pause, les réglages
  it.work(20 * MINUTE);
  it.show(true);
  it.hide(true); // une autre application
  it.work(20 * MINUTE);
  it.hide(false);
  it.sleep(ASLEEP_MS); // l'appareil s'est endormi sans prévenir
  assert.deepEqual(it.state, { offer: false, time: 9 * MINUTE });
  it.work(MINUTE);
  assert.deepEqual(it.state, { offer: true, time: 10 * MINUTE });
});

test('le temps s’écrit en minutes et secondes, puis en heures (MIN-02)', () => {
  assert.equal(watchText(0, 'ado'), 'Temps passé : 0 min 0 s');
  assert.equal(watchText(12 * MINUTE + 5999, 'adulte'), 'Temps passé : 12 min 5 s');
  assert.equal(watchText(62 * MINUTE, 'adulte'), 'Temps passé : 1 h 2 min');
});

test('le message ne cache pas la consigne et ne prend pas le focus (MIN-03)', () => {
  const lesson = screen('s-lecon');
  assert.match(lesson, /<div class="rest" role="status">\s*<div class="card" id="rest" hidden>/);
  // Collé en bas, il ne monte jamais plus bas que sa place : elle doit rester avant la consigne.
  assert.ok(lesson.indexOf('id="rest"') < lesson.indexOf('id="lesson-tools"') && lesson.indexOf('id="rest"') < lesson.indexOf('id="lesson-say"'));
  assert.match(css, /\n\.rest \{ position: sticky; bottom:/);
  assert.doesNotMatch(body('showSession'), /focus\(|go\(|scroll/);
  assert.match(body('setupSession'), /free: \(\) => !reader\.isReading\(\) && !openDialog\(\) && \$\('offline'\)\.hidden/);
});

test('« Faire une pause » est dans le message et dans les outils, « Continuer » toujours à côté (MIN-04, MIN-05)', () => {
  const lesson = screen('s-lecon'), offer = lesson.match(/id="rest"[\s\S]*?<\/div>/)[0], tools = lesson.match(/id="session"[\s\S]*?<\/div>/)[0];
  for (const part of [offer, tools]) assert.match(part, /data-rest>[\s\S]*data-t="restStart"/);
  assert.match(offer, /id="b-rest-skip"[\s\S]*data-t="restSkip"/);
  assert.match(tools, /id="t-watch" aria-pressed="false"[\s\S]*id="watch" role="timer" hidden/);
});

test('« Reprendre » et le retour de l’appareil rendent la leçon sans rien remettre d’office (MIN-04, UX-03)', () => {
  assert.match(screen('s-pause'), /id="b-rest-end"[\s\S]*data-t="restEnd"/);
  assert.match(body('endRest'), /go\('s-lecon'\);\s*draw\(\)/);
  assert.doesNotMatch(body('startRest') + body('endRest'), /renderStep|openLesson|setLook|closeCell|localStorage/);
  const place = { screen: 's-pause', at: 3, known: true, hasImage: true, goal: true };
  assert.deepEqual(previous(place), { ...place, screen: 's-lecon' });
  assert.equal(depthOf(place), depthOf({ ...place, screen: 's-lecon' }) + 1);
});

test('rien ne presse les seniors (SEN-02)', () => {
  assert.match(pick(FR.ui.restOffer, 'senior'), /si vous le souhaitez/);
  for (const age of Object.keys(AGES)) for (const key of ['restOffer', 'restText', 'restKeep']) assert.doesNotMatch(pick(FR.ui[key], age), /\d|minute/, `${key}/${age}`);
});

/** Ce qui ferait du bruit, vibrerait ou demanderait une autorisation. La lecture à voix haute, voulue par la personne, est à part. */
const LOUD = /\b(?:Notification|showNotification|PushManager|pushManager|requestPermission|vibrate|setAppBadge|Audio|AudioContext|webkitAudioContext|OscillatorNode)\b|<(?:audio|video)\b/;

test('ni son, ni vibration, ni notification dans tout le site (MIN-06)', () => {
  for (const f of files(site).filter(f => /\.(?:js|html)$/.test(f))) assert.doesNotMatch(readFileSync(f, 'utf8'), LOUD, nameFrom(site, f));
  for (const s of ["new Notification('x')", 'navigator.vibrate(200)', "new Audio('x.mp3')", '<audio src="x">']) assert.match(s, LOUD);
});
