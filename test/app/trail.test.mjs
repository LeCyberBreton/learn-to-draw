// Le bouton « retour » de l'appareil : l'écran d'avant, sans perdre la leçon (UX-03).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { depthOf, previous } from '../../site/js/screens.js';
import { followBack } from '../../site/js/trail.js';
import { read } from './site_files.mjs';

const app = read('site/js/app.js'), page = read('site/index.html');
const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];

/** Les écrans traversés par des retours, jusqu'à la sortie. */
function way(place) {
  const seen = [];
  for (let p = previous(place); p; p = previous(p)) seen.push(p.screen + (p.screen === 's-lecon' ? p.at : ''));
  return seen;
}

/** Une photo analysée, dont la leçon est commencée. */
const photo = { known: true, cropping: true, scored: true, hasImage: true, goal: true, at: 0 };
const START = ['s-cadre', 's-photo', 's-accueil'];

test('pendant la leçon, le retour suit les sous-étapes, puis le rendu final, sans sauter d’écran (UX-03)', () => {
  assert.deepEqual(way({ ...photo, screen: 's-lecon', at: 2 }), ['s-lecon1', 's-lecon0', 's-modele', 's-feuille', 's-resultat', ...START]);
  assert.deepEqual(way({ ...photo, screen: 's-fin', at: 1 }).slice(0, 3), ['s-lecon1', 's-lecon0', 's-modele']);
  assert.equal(previous({ ...photo, goal: false, screen: 's-lecon' }).screen, 's-feuille', 'le rendu final n’a pas pu être calculé');
});

test('les zones ramènent au rendu final, ou à la leçon si elle est commencée (UX-03, PRJ-08)', () => {
  assert.deepEqual(way({ ...photo, screen: 's-zones' }).slice(0, 2), ['s-modele', 's-feuille']);
  assert.deepEqual(way({ ...photo, begun: true, at: 1, screen: 's-zones' }).slice(0, 3), ['s-lecon1', 's-lecon0', 's-modele']);
  assert.match(body('leaveZones'), /go\(st\.img\.begun \? 's-lecon' : 's-modele'\)/);
});

test('un dessin gardé ramène à la liste, puis à l’accueil (UX-03, SUI-01)', () => {
  assert.deepEqual(way({ known: true, screen: 's-dessin' }), ['s-dessins', 's-accueil']);
  assert.match(body('goBack'), /'s-dessins': goHome, 's-dessin': album\.openList/);
});

test('un projet repris ramène à l’accueil : il n’a plus ni feuille ni cadre à choisir (UX-03, DON-06)', () => {
  const kept = { known: true, hasImage: true, goal: true, resumed: true };
  assert.deepEqual(way({ ...kept, screen: 's-lecon', at: 1 }), ['s-lecon0', 's-modele', 's-accueil']);
  assert.deepEqual(way({ ...kept, goal: false, screen: 's-lecon', at: 0 }), ['s-accueil']);
  for (const screen of ['s-analyse', 's-echec']) assert.deepEqual(way({ ...kept, screen, at: 3 }), ['s-accueil']);
});

test('le retour annule l’analyse et revient là d’où elle est partie (UX-03, ANA-03)', () => {
  for (const screen of ['s-analyse', 's-echec']) {
    assert.deepEqual(way({ ...photo, scored: false, hasImage: false, screen }), START);
    assert.equal(previous({ ...photo, screen }).screen, 's-feuille');
    assert.deepEqual(way({ known: true, screen }), ['s-photo', 's-accueil'], 'image d’exemple');
  }
});

test('sans score, la feuille ramène au recadrage ou au choix de photo (ANA-07)', () => {
  assert.deepEqual(way({ ...photo, scored: false, screen: 's-feuille' }), START);
  assert.deepEqual(way({ ...photo, scored: false, cropping: false, screen: 's-feuille' }), ['s-photo', 's-accueil']);
});

test('le recadrage rouvert depuis le résultat ne tourne pas en rond (CAD-06)', () => {
  assert.deepEqual(way({ ...photo, screen: 's-cadre' }), ['s-resultat', ...START]);
});

test('les réglages, la vie privée et les crayons ramènent d’où ils viennent (NIV-03)', () => {
  const lesson = { ...photo, at: 1, from: 's-lecon' };
  assert.equal(previous({ ...lesson, screen: 's-reglages' }).screen, 's-lecon');
  assert.equal(previous({ ...lesson, screen: 's-crayons', pencilsFrom: 's-lecon' }).screen, 's-lecon');
  assert.equal(previous({ ...lesson, screen: 's-vieprivee', privacyFrom: 's-reglages' }).screen, 's-reglages');
  assert.equal(previous({ ...lesson, screen: 's-profil' }).screen, 's-reglages');
  assert.equal(previous({ ...lesson, from: 's-modele', hasImage: false, screen: 's-reglages' }).screen, 's-feuille');
});

test('le retour quitte l’application depuis l’accueil, et depuis le niveau au premier lancement (UX-03)', () => {
  assert.equal(depthOf({ screen: 's-accueil', known: true }), 0);
  assert.equal(depthOf({ screen: 's-profil', known: false }), 0);
  assert.equal(depthOf({ screen: 's-vieprivee', known: false, privacyFrom: 's-profil' }), 1);
});

test('chaque écran a son retour, le même que son bouton « Retour »', () => {
  const table = body('goBack'), ids = [...page.matchAll(/<section id="([^"]+)"/g)].map(m => m[1]);
  for (const id of ids.filter(id => id !== 's-accueil')) assert.ok(table.includes(`'${id}': `), id);
  for (const [id, name] of [['b-settings-back', 'closeSettings'], ['b-privacy-back', 'closePrivacy'], ['b-pencils-back', 'closePencils'], ['b-home', 'leavePhoto'],
    ['b-crop-back', 'leaveCrop'], ['b-cancel', 'leaveAnalysis'], ['b-sheet-back', 'leaveSheet'], ['b-goal-back', 'leaveGoal'], ['b-zones-back', 'leaveZones']]) {
    assert.ok(app.includes(`$('${id}').addEventListener('click', ${name})`), id);
    assert.ok(table.includes(`: ${name}`), name);
  }
});

test('une fenêtre ouverte se ferme d’abord (UX-03)', () => {
  assert.match(body('goBack'), /if \(dialog\) \{ dialog\.close\(\); return; \}/);
  assert.match(body('setupBack'), /depthOf\(place\(\)\) \+ \(openDialog\(\) \? 1 : 0\)[\s\S]*addEventListener\('close', trail\.sync\)/);
  assert.equal((app + read('site/js/install.js') + read('site/js/album.js')).match(/\.showModal\(\);\s*(?:(?:draw\(\); )?trail\.sync|onOpen)\(\)/g).length, page.match(/<dialog/g).length);
});

/** Un historique de navigateur : les traversées arrivent plus tard, comme dans la réalité. */
function browser(entries = [null], at = entries.length - 1) {
  const pops = [];
  let listener;
  const history = {
    get state() { return entries[at]; },
    pushState(state) { entries.splice(++at, Infinity, state); },
    go(n) { pops.push(n); }
  };
  const travel = n => { at += n; listener({ state: entries[at] }); };
  const settle = () => { while (pops.length) travel(pops.shift()); };
  return { page: { history, addEventListener: (type, fn) => { assert.equal(type, 'popstate'); listener = fn; } }, press: n => { travel(n); settle(); }, settle, entries, rank: () => at };
}

/** Une application réduite à une profondeur. */
function start(web, depth = 0) {
  const it = { depth, backs: 0 };
  const trail = followBack(web.page, () => it.depth, () => { it.backs++; it.depth--; });
  it.show = n => { it.depth = n; trail.sync(); };
  trail.sync();
  return it;
}

test('plusieurs retours de suite, sans toucher la page, remontent un écran à la fois (UX-03)', () => {
  const web = browser(), it = start(web);
  for (const n of [1, 2, 3]) it.show(n);
  for (const n of [2, 1, 0]) {
    web.press(-1);
    assert.deepEqual([it.depth, web.rank()], [n, n]);
  }
  assert.equal(it.backs, 3);
});

test('un bouton de l’écran ramène l’historique au même rang, sans second retour', () => {
  const web = browser(), it = start(web);
  it.show(3);
  assert.equal(web.rank(), 3);
  it.show(1);
  it.show(0); // avant la réponse du navigateur
  web.settle();
  assert.deepEqual([it.depth, it.backs, web.rank()], [0, 0, 0]);
});

test('un appui long remonte plusieurs écrans, et « suivant » ne change rien', () => {
  const web = browser(), it = start(web);
  it.show(4);
  web.press(-3);
  assert.deepEqual([it.depth, it.backs, web.rank()], [1, 3, 1]);
  web.press(2);
  assert.deepEqual([it.depth, it.backs, web.rank()], [1, 3, 1]);
});

test('le retour n’ajoute jamais de page : le navigateur sauterait toute l’application', () => {
  const web = browser();
  let depth = 2;
  const trail = followBack(web.page, () => depth, () => { /* l'écran ne change pas */ });
  trail.sync();
  web.page.history.pushState = () => assert.fail('page ajoutée sans geste');
  web.press(-1);
  assert.equal(web.rank(), 1);
  depth = 1;
  web.press(-1);
});

test('après un rechargement, l’historique repart de l’accueil ; il ne garde qu’un rang (UX-03)', () => {
  const web = browser([null, { depth: 1 }, { depth: 2 }]), it = start(web);
  web.settle();
  assert.deepEqual([it.depth, it.backs, web.rank()], [0, 0, 0]);
  it.show(1);
  assert.deepEqual(web.entries, [null, { depth: 1 }]);
  for (const depth of ['2', -1, 1.5, null]) assert.equal(start(browser([{ depth }])).backs, 0);
});

test('un navigateur qui refuse une page de plus ne bloque pas l’application', () => {
  const web = browser(), it = start(web), push = web.page.history.pushState;
  web.page.history.pushState = () => { throw new Error('trop'); };
  it.show(1);
  web.page.history.pushState = push;
  it.show(2);
  assert.equal(web.rank(), 2);
});
