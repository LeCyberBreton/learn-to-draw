// L'écran allumé pendant la leçon : demandé, rendu, redemandé, et jamais bloquant (PRJ-16).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { IDLE_MS, keepAwake } from '../../site/js/awake.js';
import { read } from './site_files.mjs';

/** Un verrou du navigateur. */
function sentinel() {
  let onRelease;
  return {
    released: false,
    addEventListener(type, fn) { assert.equal(type, 'release'); onRelease = fn; },
    async release() { if (!this.released) { this.released = true; onRelease?.(); } }
  };
}

/** Une page et son navigateur ; `answer` accorde ou refuse chaque demande. */
function start(t, { lesson = true, supported = true, answer = async () => sentinel() } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const listeners = {}, it = { lesson, answer, asked: 0, locks: [], refused: null };
  const page = { hidden: false, addEventListener: (type, fn) => { listeners[type] = fn; } };
  const wakeLock = supported ? {
    async request(type) {
      assert.equal(type, 'screen');
      it.asked++;
      const lock = await it.answer();
      it.locks.push(lock);
      return lock;
    }
  } : undefined;
  const awake = keepAwake(page, wakeLock, () => it.lesson, refused => { it.refused = refused; });
  const settle = () => new Promise(resolve => setImmediate(resolve));
  it.held = () => it.locks.filter(l => !l.released).length;
  it.fire = async type => { listeners[type](); await settle(); };
  it.show = async on => { it.lesson = on; awake.sync(); await settle(); };
  it.sync = awake.sync;
  it.settle = settle;
  it.hide = async hidden => {
    page.hidden = hidden;
    if (hidden) for (const l of it.locks) await l.release(); // le navigateur le fait de lui-même
    await it.fire('visibilitychange');
  };
  it.wait = async ms => { t.mock.timers.tick(ms); await settle(); };
  return it;
}

const refuse = async () => { throw new Error('refusé'); };

test('l’écran reste allumé pendant la leçon seulement (PRJ-16)', async t => {
  const it = start(t, { lesson: false });
  await it.fire('click');
  assert.equal(it.asked, 0);
  await it.show(true);
  assert.deepEqual([it.held(), it.refused], [1, false]);
  await it.show(true); // une autre sous-étape
  assert.equal(it.asked, 1);
  await it.show(false);
  assert.equal(it.held(), 0);
});

test('il est redemandé au retour dans l’application (PRJ-16)', async t => {
  const it = start(t);
  await it.settle();
  await it.hide(true);
  assert.deepEqual([it.held(), it.asked], [0, 1]);
  await it.hide(false);
  assert.deepEqual([it.held(), it.asked], [1, 2]);
});

test('la veille normale revient après une heure sans geste, et chaque geste relance l’heure (PRJ-16)', async t => {
  assert.equal(IDLE_MS, 3600000);
  const it = start(t);
  await it.settle();
  for (const type of ['pointerdown', 'click', 'keydown', 'wheel']) {
    await it.wait(IDLE_MS - 1);
    await it.fire(type);
    assert.equal(it.held(), 1, type);
  }
  await it.wait(IDLE_MS);
  assert.equal(it.held(), 0);
  await it.show(true);
  assert.equal(it.held(), 0, 'sans geste, rien n’est redemandé');
  await it.fire('pointerdown');
  assert.equal(it.held(), 1);
});

test('sans cette fonction du navigateur, le conseil s’affiche et rien d’autre ne change (PRJ-16, PLT-02)', async t => {
  const it = start(t, { supported: false, lesson: false });
  await it.settle();
  assert.equal(it.refused, null, 'pas de conseil hors de la leçon');
  await it.show(true);
  assert.equal(it.refused, true);
  await it.show(false);
});

test('après un refus, le geste suivant redemande et le conseil disparaît (PRJ-16)', async t => {
  const it = start(t, { answer: refuse });
  await it.settle();
  assert.deepEqual([it.refused, it.asked], [true, 1], 'aucune demande en boucle');
  it.answer = async () => sentinel();
  await it.fire('click');
  assert.deepEqual([it.refused, it.held()], [false, 1]);
});

test('quitter la leçon pendant la demande ne laisse pas l’écran allumé', async t => {
  let grant;
  const it = start(t, { answer: () => new Promise(resolve => { grant = resolve; }) });
  await it.show(false);
  grant(sentinel());
  await it.settle();
  assert.equal(it.held(), 0);
});

test('un geste pendant une demande refusée en fait une seule autre', async t => {
  let fail;
  const it = start(t, { answer: () => new Promise((_, reject) => { fail = reject; }) });
  it.sync();
  it.answer = async () => sentinel();
  fail(new Error('page cachée'));
  await it.settle();
  assert.deepEqual([it.asked, it.held(), it.refused], [2, 1, false]);
});

test('un verrou repris par l’appareil est redemandé au geste suivant', async t => {
  const it = start(t);
  await it.settle();
  await it.locks[0].release();
  await it.fire('pointerdown');
  assert.deepEqual([it.asked, it.held()], [2, 1]);
});

test('la page suit la leçon, et le conseil est caché d’avance (PRJ-16)', () => {
  const app = read('site/js/app.js');
  assert.match(app, /keepAwake\(document, navigator\.wakeLock, \(\) => st\.screen === 's-lecon'/);
  assert.match(app.match(/function show\([\s\S]*?\n}/)[0], /st\.screen = id;[\s\S]*awake\.sync\(\)/);
  assert.match(read('site/index.html'), /<section id="s-lecon"[\s\S]*id="sleep-help" hidden[\s\S]*<!-- 15\. Pause/);
});
