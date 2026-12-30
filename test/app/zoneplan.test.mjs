// L'écran « Zones » : déplacer une case, nommer une zone, lire les zones (PRJ-07, PRJ-08, ZON-07, ZON-08, ACC-09, ACC-12).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { AGES } from '../../site/js/levels.js';
import { either, text, zoneNames, zoneText } from '../../site/js/texts.js';
import { NAME_MOST, STATES, cleanName, doorsOf, isSamePlan, isStarted, moveCell, nameZone, outlineOf, planOf, readZones, sortedCells, zoneAt, borderOf } from '../../site/js/zoneplan.js';
import { DARK, LIGHT, createZoneViewer } from '../../site/js/zoneviewer.js';
import { read } from './site_files.mjs';

const app = read('site/js/app.js'), page = read('site/index.html');
const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
const screen = page.split('<section id="s-zones"')[1].split('</section>')[0];

const GRID = { cols: 4, rows: 3 };
/** 1 1 2 2 / 1 1 2 2 / 3 3 3 3 */
const plan = () => planOf([['A1', 'B1', 'A2', 'B2'], ['C1', 'D1', 'C2', 'D2'], ['A3', 'B3', 'C3', 'D3']]);
const at = name => ({ c: name.charCodeAt(0) - 65, r: Number(name.slice(1)) - 1 });
const cellsOf = zones => zones.map(zone => sortedCells(zone).join(' '));

test('une case va dans une zone qu’elle touche par un côté, et nulle part ailleurs (PRJ-08)', () => {
  const zones = plan();
  assert.deepEqual(['A1', 'B1', 'B2', 'C2', 'A3', 'D3'].map(name => doorsOf(zones, at(name), GRID)), [[], [1], [1, 2], [0, 2], [0], [1]]);
  const moved = moveCell(zones, at('B2'), 1);
  assert.deepEqual(cellsOf(moved), ['A1 A2 B1', 'B2 C1 C2 D1 D2', 'A3 B3 C3 D3']);
  assert.deepEqual(cellsOf(zones), cellsOf(plan()), 'les zones d’avant ne changent pas : « Annuler » les rend');
  assert.deepEqual(cellsOf(moveCell(moved, at('B2'), 0)), cellsOf(zones));
  assert.ok(isSamePlan(moveCell(moved, at('B2'), 0), zones), 'l’ordre des cases ne compte pas');
});

test('une zone peut finir en deux morceaux, ou petite ; vide, elle disparaît et les numéros se suivent (PRJ-08)', () => {
  let zones = nameZone(plan(), 2, 'Sol');
  for (const name of ['A1', 'A2', 'B2']) zones = moveCell(zones, at(name), name === 'A1' ? 0 : 2);
  assert.deepEqual(cellsOf(zones)[0], 'A1 B1');
  zones = moveCell(zones, at('A1'), 2);
  zones = moveCell(zones, at('B1'), 1);
  assert.deepEqual([zones.length, zones[1].name, zoneAt(zones, at('A3'))], [2, 'Sol', 1]);
});

test('une zone commencée ne change plus : aucune case n’en sort ni n’y entre (PRJ-08)', () => {
  const zones = plan();
  zones[0].state = 'now';
  assert.deepEqual([doorsOf(zones, at('B1'), GRID), doorsOf(zones, at('C2'), GRID), doorsOf(zones, at('A3'), GRID)], [[], [2], []]);
  assert.deepEqual([isStarted(zones), isStarted(plan())], [true, false]);
  assert.match(app, /const canRestore = [^\n]*!isStarted\(zones\)/);
});

test('un nom a 30 caractères au plus, sur une ligne ; vide, la zone garde son numéro (ZON-08)', () => {
  assert.equal(cleanName('  Le chat\n de\tJean '), 'Le chat de Jean');
  assert.equal(cleanName('a'.repeat(40)).length, NAME_MOST);
  assert.equal(cleanName('a'.repeat(29) + '🐱'), 'a'.repeat(29), 'un caractère n’est jamais coupé en deux');
  assert.equal(cleanName(' \u200b '), '');
  assert.match(page, new RegExp(`id="zone-name" maxlength="${NAME_MOST}"`));
  const zones = nameZone(plan(), 1, 'Visage');
  assert.deepEqual(zones.map((zone, i) => zoneText(i, zone, 'adulte')), ['Zone 1', 'Zone 2 (Visage)', 'Zone 3']);
  assert.equal(zoneText(0, { name: '{n} <b>$&' }, 'adulte'), 'Zone 1 ({n} <b>$&)', 'le nom reste un simple texte');
  assert.deepEqual(zoneNames, ['Visage', 'Personnage', 'Animal', 'Objet', 'Décor', 'Ciel', 'Sol']);
  for (const name of zoneNames) assert.equal(cleanName(name), name);
});

test('un nom écrit par la personne n’est jamais lu comme du code (ZON-08)', () => {
  const part = app.split('// ---------- Zones ----------')[1].split('// ---------- Leçon ----------')[0];
  assert.deepEqual([...part.matchAll(/innerHTML[^\n]*/g)].map(m => m[0]), ['innerHTML: `<svg class="ico" aria-hidden="true"><use href="#${id}"/></svg>` }).firstChild;']);
});

test('des zones gardées doivent couvrir exactement la grille (ZON-01)', () => {
  const zones = nameZone(plan(), 0, 'Ciel');
  assert.deepEqual(readZones(structuredClone(zones), GRID), zones);
  assert.equal(readZones(zones, { cols: 4, rows: 4 }), null, 'une ligne sans zone');
  assert.equal(readZones(zones, { cols: 4, rows: 2 }), null, 'une ligne de trop');
  assert.equal(readZones([...zones.slice(1), { ...zones[0], cells: ['A1', 'A1', 'B1', 'A2', 'B2'] }], GRID), null, 'une case deux fois');
  for (const change of [{ cells: [] }, { cells: 'A1' }, { name: 3 }, { state: 'autre' }, { step: undefined }]) assert.equal(readZones([{ ...zones[0], ...change }, ...zones.slice(1)], GRID), null);
  assert.equal(readZones([{ ...zones[0], name: 'x'.repeat(99) }, ...zones.slice(1)], GRID)[0].name.length, NAME_MOST);
});

test('chaque bord sépare deux zones, et chaque morceau a son numéro (ZON-07)', () => {
  const { edges, marks } = outlineOf(plan(), GRID), key = edge => edge.join();
  assert.equal(new Set(edges.map(key)).size, edges.length, 'aucun bord en double');
  assert.equal(edges.length, 2 * (4 + 3) + 2 + 4, 'le tour de l’image, puis les bords entre les zones');
  assert.ok(edges.map(key).includes('2,0,2,1') && !edges.map(key).includes('1,0,1,1'));
  assert.deepEqual(marks.map(m => m.zone), [0, 1, 2]);
  assert.deepEqual(borderOf({ cells: ['A1', 'B1'] }, GRID).map(key).sort(), ['0,0,0,1', '0,0,1,0', '0,1,1,1', '1,0,2,0', '1,1,2,1', '2,0,2,1'], 'le tour d’une seule zone');
  const zones = moveCell(plan(), at('B2'), 2), split = moveCell(moveCell(zones, at('B1'), 1), at('B3'), 1); // A1 A2 d'un côté
  for (const list of [zones, split]) for (const { cell, zone } of outlineOf(list, GRID).marks) assert.equal(zoneAt(list, cell), zone);
  const two = planOf([['A1', 'C1'], ['B1']]);
  assert.deepEqual(outlineOf(two, { cols: 3, rows: 1 }).marks.map(m => m.zone), [0, 1, 0]);
});

/** Le contraste de deux couleurs, selon WCAG 2.2. */
function contrast(...colors) {
  const [dark, light] = colors.map(color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .map(([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b).sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

test('le bord et la pastille ont une couleur claire et une foncée, à 7:1 au moins (ZON-07)', () => {
  assert.ok(contrast(DARK, LIGHT) >= 7);
  // Sur n'importe quel gris, l'une des deux ressort.
  for (let v = 0; v < 256; v++) { const grey = `#${v.toString(16).padStart(2, '0').repeat(3)}`; assert.ok(Math.max(contrast(grey, DARK), contrast(grey, LIGHT)) >= 3, grey); }
});

test('la même case se choisit au doigt et au clavier, et un chiffre désigne la zone (PRJ-08, ACC-05)', t => {
  globalThis.document = { documentElement: {} };
  globalThis.getComputedStyle = () => ({ fontSize: '16px' });
  globalThis.devicePixelRatio = 1;
  t.after(() => { delete globalThis.document; delete globalThis.getComputedStyle; delete globalThis.devicePixelRatio; });
  const heard = {}, seen = [], ctx = new Proxy({}, { get: () => () => { }, set: () => true });
  const canvas = { width: 0, height: 0, clientWidth: 422.4, getClientRects: () => [1], getContext: () => ctx, getBoundingClientRect: () => ({ left: 10, top: 20 }) };
  const viewer = createZoneViewer(canvas, () => ({ source: { width: 400, height: 300 }, ...GRID, zones: plan(), cell: at('A1') }), {
    box: { addEventListener: (type, fn) => { heard[type] = fn; } }, onTap: cell => seen.push(cell), onArrow: (...way) => seen.push(way), onNumber: n => seen.push(n)
  });
  viewer.draw();
  const tap = (x, y) => heard.click({ clientX: 10 + 22.4 + x, clientY: 20 + 22.4 + y });
  tap(150, 250);
  tap(399, 1);
  tap(-5, 40); // dans la marge des lettres
  const press = (key, more) => { let stopped = false; heard.keydown({ key, preventDefault: () => { stopped = true; }, ...more }); return stopped; };
  assert.deepEqual([press('ArrowRight'), press('ArrowUp'), press('3'), press('0'), press('Tab'), press('2', { ctrlKey: true })], [true, true, true, false, false, false]);
  assert.deepEqual(seen, [at('B3'), at('D1'), [1, 0], [0, -1], 3]);
});

test('chaque geste de l’écran a son bouton, et « Annuler » et le retour aux zones proposées sont là (PRJ-07, PRJ-08, SEN-05)', () => {
  for (const id of ['zones-box" tabindex="0', 'zone-moves', 'b-zone-undo', 'b-zone-restore', 'zone-list', 'b-zones-back', 'b-zones-none', 'b-zones-keep']) assert.ok(screen.includes(`id="${id}"`), id);
  assert.equal(screen.match(/data-pick="/g).length, 4);
  assert.match(body('putIn'), /moveCell\([\s\S]*changeZones\(/);
  assert.match(body('changeZones'), /past\.push\(st\.img\.zones\)[\s\S]*keeper\.track\(\)/, 'gardé avec le projet');
  assert.match(body('startLesson'), /state: 'todo'/, '« Revoir les étapes » recommence les zones');
});

test('chaque changement est dit, et l’état d’une zone a une icône et un mot (ACC-09, ACC-12)', () => {
  assert.match(screen, /id="zone-now" role="status"/);
  const values = { cell: 'C2', zone: 'Zone 1', others: either(['Zone 2', 'Zone 4', 'Zone 5']) };
  assert.equal(values.others, 'Zone 2, Zone 4 ou Zone 5');
  for (const age of Object.keys(AGES)) for (const key of ['zonePick', 'zoneCell', 'zoneNowhere', 'zoneStarted', 'zoneMoved', 'zoneGone', 'zoneRenamed', 'zoneUndone', 'zoneRestored', 'zonesLost']) assert.ok(text(key, age, values));
  const icons = [...app.match(/const STATE_ICONS = \{([^}]*)\}/)[1].matchAll(/(\w+): '(i-\w+)'/g)];
  assert.deepEqual(icons.map(m => m[1]), STATES);
  assert.equal(new Set(icons.map(m => m[2])).size, STATES.length);
  for (const [, , icon] of icons) assert.ok(page.includes(`<symbol id="${icon}"`), icon);
  assert.deepEqual(sortedCells({ cells: ['C2', 'B10', 'B3', 'B2'] }), ['B2', 'B3', 'B10', 'C2']);
});

test('l’écran vient avant la leçon, si l’image a des zones, et la vie privée en parle (PRJ-07, PRV-05)', () => {
  assert.match(body('proposeZones'), /count = zoneCount\([^;]*;\s*if \(!count /);
  assert.match(app, /if \(st\.img\.zones && !st\.img\.begun\) openZones\(\); else startLesson\(\);/);
  assert.match(app, /\$\('keep-zones'\)\.hidden = !st\.img\.zoned;/);
  assert.match(page, /id="privacy-zones" data-t="privacyZones">/);
  for (const id of ['s-zones', 'b-zones', 'keep-zones']) assert.match(page, new RegExp(`id="${id}"[^>]* hidden>`), id);
});
