// La leçon par zone : placer toute l'image, avancer zone par zone, puis réunir (PRJ-09, PRJ-10, UX-06, ZON-10, ETA-11, NIV-13).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextCell, cellFrom, cellName } from '../../site/js/cells.js';
import { AGES, TONE_COUNTS, lessonOf } from '../../site/js/levels.js';
import { depthOf, previous } from '../../site/js/screens.js';
import { text, zonePlace } from '../../site/js/texts.js';
import { MOST_PAGES, followBack } from '../../site/js/trail.js';
import { turnKey } from '../../site/js/viewer.js';
import { drawAround } from '../../site/js/zoneviewer.js';
import { moveCell, planOf } from '../../site/js/zoneplan.js';
import { enterZone, finishZone, followWay, isSpot, joinZones, lookAt, nextZone, spanOf, stepBack, stepOn, zoneOn } from '../../site/js/zoneway.js';
import { read } from './site_files.mjs';

const app = read('site/js/app.js'), page = read('site/index.html');
const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
const LESSON = lessonOf(false, 5), rank = id => LESSON.findIndex(s => s.id === id);
const plan = () => planOf([['A1', 'B1', 'A2', 'B2'], ['C1', 'D1', 'C2', 'D2'], ['A3', 'B3', 'C3', 'D3']]);
const begin = (zones = plan()) => ({ at: 0, way: [], zones });
/** « 2:traits » : la zone, à partir de 1, et la sous-étape ; sans zone, la sous-étape seule. */
const name = (spot, lesson = LESSON) => { const i = zoneOn(spot, lesson); return (i < 0 ? '' : `${i + 1}:`) + lesson[spot.at].id; };
const states = ({ zones }) => zones.map(zone => zone.state).join(' ');
/** Avance jusqu'à un endroit. */
function until(spot, where) {
  for (let left = 99; name(spot) !== where; spot = stepOn(spot, LESSON)) assert.ok(left-- && spot, where);
  return spot;
}
const walk = (spot, lesson) => { const seen = []; for (let s = spot; s; s = stepOn(s, lesson)) seen.push(s); return seen; };

test('la leçon place toute l’image, avance zone par zone, puis réunit (PRJ-10)', () => {
  for (const drawing of [false, true]) for (const tones of TONE_COUNTS) {
    const lesson = lessonOf(false, tones, drawing), { first, last } = spanOf(lesson), ids = lesson.map(s => s.id);
    assert.deepEqual([...new Set(lesson.slice(first, last + 1).map(s => s.n))], [2, 3, 4], 'les étapes 2 à 4');
    const expected = [...ids.slice(0, first), ...[1, 2, 3].flatMap(z => ids.slice(first, last + 1).map(id => `${z}:${id}`)), ...ids.slice(last + 1)];
    const seen = walk(begin(), lesson);
    assert.deepEqual(seen.map(s => name(s, lesson)), expected);
    assert.equal(states(seen.at(-1)), 'done done done');
  }
});

test('sans zones, et pour le parcours court, la leçon reste la même (PRJ-07)', () => {
  for (const lesson of [LESSON, lessonOf(true, 3)]) {
    const seen = walk({ at: 0, way: [], zones: null }, lesson);
    assert.deepEqual(seen.map(s => s.at), lesson.map((_, at) => at));
    assert.ok(seen.every(s => zoneOn(s, lesson) === -1 && s.way.length === 0));
    assert.deepEqual(seen.slice(1).map(s => stepBack(s, lesson).at), lesson.slice(1).map((_, at) => at));
  }
  assert.equal(spanOf(lessonOf(true, 3)), null);
});

test('« Retour » refait le chemin à l’envers, jusqu’au début (UX-03)', () => {
  const seen = walk(begin(), LESSON).map(s => name(s));
  let spot = until(begin(), 'accents');
  const back = [];
  for (; spot; spot = stepBack(spot, LESSON)) back.push(name(spot));
  assert.deepEqual(back.reverse(), seen);
  assert.equal(stepBack(begin(), LESSON), null);
});

test('l’appareil compte les mêmes retours que l’écran (UX-03)', () => {
  const place = spot => ({ screen: 's-lecon', ...spot, lesson: LESSON, known: true, resumed: true, goal: true, begun: true });
  const spot = enterZone(until(begin(), '2:clair'), LESSON, 0);
  assert.equal(name(previous(place(spot))), '2:clair');
  let n = 0;
  for (let s = spot; s; s = stepBack(s, LESSON)) n++;
  assert.equal(depthOf(place(spot)), n - 1 + 2, 'puis le rendu final et l’accueil');
});

test('chaque zone est à faire, en cours ou faite, et la suivante est proposée (PRJ-09)', () => {
  let spot = until(begin(), '1:traits');
  assert.equal(states(spot), 'now todo todo');
  assert.equal(states(until(spot, '1:affiner')), 'now todo todo');
  spot = until(spot, '2:traits');
  assert.equal(states(spot), 'done now todo');
  assert.equal(nextZone(spot.zones, 2), 1, 'la recherche reprend au début');
  assert.equal(states(finishZone(until(begin(), '1:affiner'), LESSON)), 'done todo todo', '« Terminer ici » finit la zone');
  const middle = until(begin(), '1:clair');
  assert.equal(finishZone(middle, LESSON), middle, 'mais pas au milieu');
});

test('la personne choisit une autre zone, et retrouve la sienne où elle l’a laissée (PRJ-09)', () => {
  let spot = enterZone(until(begin(), '1:clair'), LESSON, 2);
  assert.deepEqual([name(spot), states(spot)], ['3:traits', 'now todo now']);
  assert.equal(name(stepBack(spot, LESSON)), '1:clair');
  spot = stepOn(until(spot, '3:affiner'), LESSON);
  assert.deepEqual([name(spot), states(spot)], ['1:clair', 'now todo done']);
  assert.equal(name(stepOn(until(spot, '1:affiner'), LESSON)), '2:traits');
});

test('une zone faite se revoit, et le reste (PRJ-09)', () => {
  let spot = enterZone(until(begin(), '3:carte'), LESSON, 0);
  assert.deepEqual([name(spot), states(spot), spot.way], ['1:traits', 'done done now', [1, 2, 0]]);
  spot = stepOn(until(spot, '1:affiner'), LESSON);
  assert.equal(name(spot), '3:carte');
  spot = enterZone(until(begin(), 'modeler'), LESSON, 1);
  assert.deepEqual([name(spot), states(spot)], ['2:traits', 'done done done']);
  assert.equal(name(stepOn(until(spot, '2:affiner'), LESSON)), 'fondre', 'puis l’ensemble');
});

test('acceptées en route, les zones comptent ce qui est déjà dessiné ; toute l’image placée, rien n’est commencé (PRJ-08, PRJ-10)', () => {
  const join = (id, zones = plan()) => joinZones({ at: rank(id), zones }, LESSON), about = spot => [name(spot), states(spot)];
  assert.deepEqual(about(join('reperes')), ['reperes', 'todo todo todo']);
  assert.deepEqual(about(join('traits')), ['1:traits', 'now todo todo']);
  assert.deepEqual(about(join('moyen')), ['1:moyen', 'now now now']);
  assert.equal(name(stepOn(until(join('moyen'), '1:affiner'), LESSON)), '2:moyen', 'aucune étape n’est à refaire');
  assert.deepEqual(about(join('modeler')), ['modeler', 'done done done']);
  assert.equal(name(stepBack(join('fondre'), LESSON)), '3:affiner');
  const { zones } = until(begin(), '2:fonce'); // refusées, puis acceptées de nouveau
  assert.deepEqual(about(join('clair', zones)), ['2:fonce', 'done now now']);
  assert.deepEqual(about(join('clair', until(begin(), 'fondre').zones)), ['3:clair', 'done done done']);
});

test('le chemin suit les zones quand leurs numéros changent (PRJ-08)', () => {
  const before = enterZone(begin(planOf([['A1'], ['B1'], ['C1', 'D1']])), LESSON, 2), after = moveCell(before.zones, cellFrom('B1'), 0);
  assert.equal(after.length, 2);
  assert.deepEqual(followWay(before.way, before.zones, after), [1]);
  assert.deepEqual(followWay([1], after, before.zones), [2], '« Annuler »');
  assert.match(body('setZones'), /followWay\(st\.way, st\.img\.zones, zones\)/);
  assert.equal(app.match(/setZones\(/g).length, 3, 'chaque changement, et « Annuler »');
});

test('chaque endroit de la leçon peut être gardé, et un endroit impossible est refusé (PRJ-15)', () => {
  for (const start of [begin(), enterZone(until(begin(), '1:clair'), LESSON, 2), joinZones({ at: rank('moyen'), zones: plan() }, LESSON)]) {
    for (const spot of walk(start, LESSON)) assert.ok(isSpot(spot, LESSON), name(spot));
  }
  const spot = until(begin(), '2:clair');
  for (const wrong of [{ way: [] }, { way: [2] }, { at: 0 }, { zones: plan() }]) assert.ok(!isSpot({ ...spot, ...wrong }, LESSON), JSON.stringify(wrong));
});

test('la zone est cadrée en entier, sans vide, avec un peu de ses voisines (ZON-10)', () => {
  const cols = 7, rows = 9;
  for (const cells of [['A1'], ['G9'], ['C3', 'D3', 'C4'], ['A1', 'G9'], ['B2', 'B3', 'B4', 'B5', 'B6']]) {
    const { zoom, x, y } = lookAt({ cells }, cols, rows, 7), half = 0.5 / zoom;
    assert.ok(zoom >= 1 && x - half >= -1e-9 && x + half <= 1 + 1e-9 && y - half >= -1e-9 && y + half <= 1 + 1e-9);
    for (const { c, r } of cells.map(cellFrom)) {
      assert.ok(x - half <= c / cols + 1e-9 && x + half >= (c + 1) / cols - 1e-9 && y - half <= r / rows + 1e-9 && y + half >= (r + 1) / rows - 1e-9, cells.join());
    }
  }
  const home = lookAt({ cells: ['C3', 'D3'] }, cols, rows, 7);
  assert.equal(turnKey('0', { look: home, home, most: 7 }), home, '« Recentrer » rend la zone');
  assert.match(body('homeLook'), /zone \? lookAt\(zone, cols, rows, mostZoom\(\)\) : WHOLE/);
});

test('le reste est estompé : chaque case de la zone est un trou dans le voile (ZON-10)', () => {
  const seen = [], ctx = new Proxy({}, { get: (_, key) => (...args) => { seen.push([key, ...args]); }, set: () => true });
  drawAround(ctx, { left: 10, top: 20, scale: 2, line: 2 }, { source: { width: 40, height: 30 }, cols: 4, rows: 3 }, { cells: ['A1', 'C2'] });
  assert.deepEqual(seen.slice(0, 5), [['beginPath'], ['rect', 10, 20, 80, 60], ['rect', 10, 20, 20, 20], ['rect', 50, 40, 20, 20], ['fill', 'evenodd']]);
  seen.length = 0;
  drawAround(ctx, { left: 90, top: 20, scale: 2, across: -2, line: 2 }, { source: { width: 40, height: 30 }, cols: 4, rows: 3 }, { cells: ['A1', 'C2'] });
  assert.deepEqual(seen.slice(1, 4), [['rect', 90, 20, -80, 60], ['rect', 90, 20, -20, 20], ['rect', 50, 40, -20, 20]], 'dans le miroir, A1 est à droite (IMG-07)');
});

test('« Case suivante » et le compte restent dans la zone (ZON-10, ETA-15)', () => {
  const zone = ['C1', 'C2', 'B3'], next = (from, done) => { const cell = nextCell(cellFrom(from), 4, 3, new Set(done), zone); return cell && cellName(cell); };
  assert.deepEqual([next('C1', []), next('C2', []), next('B3', []), next('C1', ['C2']), next('C1', ['C2', 'B3'])], ['C2', 'B3', 'C1', 'B3', null]);
  assert.match(body('fillCell'), /among\.filter\(c => done\.has\(c\)\)\.length : done\.size\), total: among\?\.length/);
  assert.match(app, /nextCell\(st\.cell, [^\n]*doneCells\(\), zoneNowOn\(\)\?\.cells\)/);
});

test('l’étape, la sous-étape et la zone sont dans le titre, que les lecteurs d’écran annoncent (UX-06)', () => {
  assert.match(page, /<h2 tabindex="-1" id="st-title"><small id="st-count"><\/small> <small id="st-zone" hidden><\/small>/);
  const zones = [...plan().slice(0, 2), { ...plan()[2], name: 'Sol' }];
  assert.deepEqual([zonePlace(0, zones, 'adulte'), zonePlace(2, zones, 'ado')], ['Zone 1 sur 3', 'Zone 3 sur 3 (Sol)']);
  for (const id of ['st-only', 'st-together', 'tones-kept']) assert.match(page, new RegExp(`id="${id}"[^>]* hidden>`), id);
  for (const age of Object.keys(AGES)) assert.match(text('zoneTogether', age), /Toutes les zones[\s\S]*(?:loin|recule)/, age);
});

test('à l’accueil, le nom de la zone n’est pas montré : il peut être un prénom (UX-02)', () => {
  assert.match(body('homeText'), /zonePlace\(i, zones\.map\(\(\) => \(\{ name: '' \}\)\), age\)/);
});

test('« Terminer ici » attend la fin d’une zone, et les tons ne changent plus après la première ombre (ETA-11, NIV-13)', () => {
  assert.match(body('showTones'), /zoneRank\(\) >= 0 && st\.at !== spanOf\(st\.lesson\)\.last/);
  assert.match(body('renderStep'), /if \(i >= 0 && \(tone > 0 \|\| step === 'affiner'\)\) img\.shaded = true;[\s\S]*\$\('tones'\)\.hidden = step !== 'ombres' \|\| Boolean\(img\.shaded\);/);
  assert.match(body('startLesson'), /st\.way = \[\];\s*st\.img\.shaded = false/);
});

test('une longue leçon ne dépasse pas l’historique du navigateur, et le retour avance toujours d’un pas (UX-03)', () => {
  const pages = [null];
  let at = 0, pop, depth = 70, backs = 0;
  const history = { get state() { return pages[at]; }, pushState(state) { pages.splice(++at, Infinity, state); }, go() { assert.fail('page inconnue'); } };
  const trail = followBack({ history, addEventListener: (_, fn) => { pop = fn; } }, () => depth, () => { backs++; depth--; });
  trail.sync();
  assert.equal(pages.length - 1, MOST_PAGES);
  for (let n = 1; n <= MOST_PAGES; n++) {
    at--;
    pop({ state: pages[at] });
    assert.deepEqual([backs, depth], [n, 70 - n]);
  }
  trail.sync(); // un geste dans la page
  assert.equal(at, 30);
});
