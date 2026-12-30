// Les zones d'une image chargée : partage, nombre, taille, ordre, solution de secours et stabilité (ZON-01 à ZON-06, ZON-09).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { cellName } from '../../site/js/cells.js';
import { LEVELS } from '../../site/js/complexity.js';
import { AGES } from '../../site/js/levels.js';
import { blocksOf, zoneCount, zoneSteps, zonesOf } from '../../site/js/zones.js';
import { BENCH, TWINS, crop, poster, shrink } from './bench.mjs';
import { read } from './site_files.mjs';

/** Une image dont chaque case, de `side` pixels de côté, vient de `color(c, r, x, y)`. */
function cells({ cols, rows }, color, side = 8) {
  const w = cols * side, h = rows * side, rgba = new Uint8ClampedArray(w * h * 4);
  for (let y = 0, j = 0; y < h; y++) for (let x = 0; x < w; x++, j += 4) rgba.set([...color(Math.floor(x / side), Math.floor(y / side), x, y), 255], j);
  return { w, h, rgba };
}

const place = name => [name.charCodeAt(0) - 65, Number(name.slice(1)) - 1];
const names = (c0, r0, w, h) => Array.from({ length: w * h }, (_, i) => cellName({ c: c0 + i % w, r: r0 + Math.floor(i / w) }));
/** Toutes les grilles assez grandes, au-delà de ce que donnent les feuilles. */
const GRIDS = Array.from({ length: 9 * 16 }, (_, i) => ({ cols: 1 + i % 9, rows: 1 + Math.floor(i / 9) })).filter(({ cols, rows }) => cols * rows >= 12);

/** Vérifie ZON-01, ZON-03, ZON-04 et la moitié de ZON-06, sans employer le code du site. */
function check(zones, { cols, rows }, count, why) {
  assert.equal(zones.length, count, `${why} : nombre`);
  assert.deepEqual(zones.flat().sort(), names(0, 0, cols, rows).sort(), `${why} : chaque case une fois`);
  for (const zone of zones) {
    assert.ok(zone.length >= 3 && zone.length <= cols * rows / 2, `${why} : ${zone.length} cases`);
    const reached = new Set([zone[0]]);
    for (const name of reached) for (const other of zone) {
      const [a, b] = [place(name), place(other)];
      if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1) reached.add(other);
    }
    assert.equal(reached.size, zone.length, `${why} : ${zone} en un seul morceau`);
  }
}

test('toute la grille est partagée, en zones d’un seul morceau et de 3 cases au moins, à toutes les tailles (ZON-01, ZON-03, ZON-04, ZON-06)', () => {
  const images = {
    unie: () => [120, 120, 120],
    bruitée: (c, r) => [(c * 97 + r * 61) % 256, (c * 31 + r * 151) % 256, (c * r * 53) % 256],
    'une case à part': (c, r) => c + r ? [230, 230, 230] : [10, 10, 10],
    'un grand fond': (c, r) => r ? [90, 140, 220] : [(c * 83) % 256, 40, 30]
  };
  for (const grid of GRIDS) for (const [name, color] of Object.entries(images)) {
    const image = cells(grid, color, 4);
    for (const most of [6, 8]) {
      const count = zoneCount(grid, 'crowded', most);
      check(zonesOf(image, grid, count), grid, count, `${name}, ${grid.cols} × ${grid.rows}`);
    }
  }
});

test('le nombre de zones suit l’âge et l’image (ZON-02, ZON-03)', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(AGES).map(([age, { zones }]) => [age, zones])), { enfant: 0, ado: 6, adulte: 8, senior: 6 });
  for (const most of [6, 8]) for (const grid of GRIDS) {
    const [busy, crowded] = ['busy', 'crowded'].map(level => zoneCount(grid, level, most));
    assert.ok(busy >= 4 && crowded >= busy && crowded <= most, JSON.stringify([grid, busy, crowded]));
  }
  assert.deepEqual(['busy', 'crowded'].map(level => zoneCount({ cols: 7, rows: 9 }, level, 8)), [7, 8]);
});

test('sans image chargée, sans score, sur une petite grille ou pour un enfant, il n’y a pas de zones', () => {
  const grid = { cols: 7, rows: 9 };
  assert.deepEqual(LEVELS.filter(level => zoneCount(grid, level, 8)), ['busy', 'crowded']);
  assert.equal(zoneCount(grid, undefined, 8), 0);
  assert.equal(zoneCount(grid, 'crowded', AGES.enfant.zones), 0);
  assert.equal(zoneCount({ cols: 11, rows: 1 }, 'crowded', 8), 0);
  assert.equal(zoneCount({ cols: 4, rows: 3 }, 'crowded', 8), 4);
  assert.deepEqual(zonesOf(BENCH.S05(), grid, 0), []);
});

test('un sujet qui se distingue par sa clarté, sa couleur ou sa texture reste dans une seule zone (ZON-02)', () => {
  const grid = { cols: 7, rows: 9 }, subject = names(2, 1, 3, 3), inside = (c, r) => c >= 2 && c < 5 && r >= 1 && r < 4;
  const looks = {
    clarté: (c, r) => inside(c, r) ? [40, 40, 40] : [210, 210, 210],
    couleur: (c, r) => TWINS[inside(c, r) ? 0 : 1],
    texture: (c, r, x, y) => { const v = inside(c, r) ? 60 + 140 * ((x + y) % 2) : 130; return [v, v, v]; }
  };
  for (const [name, color] of Object.entries(looks)) for (const count of [5, 7, 8]) {
    const zones = zonesOf(cells(grid, color), grid, count);
    assert.ok(zones.some(zone => zone.join() === subject.join()), `${name}, ${count} zones : ${JSON.stringify(zones)}`);
  }
});

test('les zones vont du centre vers les bords, puis de la plus grande à la plus petite, puis dans le sens de la lecture (ZON-05)', () => {
  const grid = { cols: 7, rows: 9 }, far = zone => zone.reduce((sum, name) => {
    const [c, r] = place(name);
    return sum + (c - 3) ** 2 + (r - 4) ** 2;
  }, 0) / zone.length;
  for (const image of [BENCH.S05(), BENCH.S04(), cells(grid, () => [120, 120, 120])]) {
    const zones = zonesOf(image, grid, 8);
    for (const zone of zones) assert.deepEqual(zone, names(0, 0, 7, 9).filter(name => zone.includes(name)), 'les cases dans le sens de la lecture');
    for (let k = 1; k < zones.length; k++) assert.ok(far(zones[k]) >= far(zones[k - 1]) - 1e-9, `zone ${k + 1}`);
  }
  // Quatre coins à la même distance du centre : le sens de la lecture décide.
  const corners = cells({ cols: 4, rows: 4 }, (c, r) => [c < 2 ? 0 : 255, r < 2 ? 0 : 255, 0]);
  assert.deepEqual(zonesOf(corners, { cols: 4, rows: 4 }, 4).map(zone => zone[0]), ['A1', 'C1', 'A3', 'C3']);
});

test('la solution de secours donne des rectangles de tailles proches, à toutes les tailles (ZON-06)', () => {
  for (const grid of GRIDS) for (let count = 4; count <= zoneCount(grid, 'crowded', 8); count++) {
    const of = blocksOf(grid, count), why = `${grid.cols} × ${grid.rows}, ${count} blocs`;
    const blocks = Array.from({ length: count }, (_, k) => names(0, 0, grid.cols, grid.rows).filter((_, i) => of[i] === k));
    check(blocks, grid, count, why);
    for (const block of blocks) {
      const at = block.map(place), side = k => Math.max(...at.map(p => p[k])) - Math.min(...at.map(p => p[k])) + 1;
      assert.equal(side(0) * side(1), block.length, `${why} : un rectangle`);
    }
    const sizes = blocks.map(block => block.length);
    // Du simple au double au plus ; seule une grille de 5 × 5 en quatre rectangles ne le permet pas : 4, 6, 6 et 9 cases.
    assert.ok(Math.max(...sizes) <= 2 * Math.min(...sizes) || why === '5 × 5, 4 blocs', `${why} : ${sizes}`);
  }
});

test('les cases qui ne se réunissent pas assez bien passent par la solution de secours (ZON-06)', () => {
  // Douze cases pour quatre zones : toutes en ont trois. Réunir les plus semblables laisse souvent une case seule.
  const grid = { cols: 4, rows: 3 };
  let rescued = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const zones = zonesOf(cells(grid, (c, r) => [(c * 97 + r * 61 * seed) % 256, (c * 31 * seed + r * 151) % 256, 80]), grid, 4), of = blocksOf(grid, 4);
    check(zones, grid, 4, `graine ${seed}`);
    const blocks = [0, 1, 2, 3].map(k => names(0, 0, 4, 3).filter((_, i) => of[i] === k).join()).sort();
    if (zones.map(zone => zone.join()).sort().join(' ') === blocks.join(' ')) rescued++;
  }
  assert.ok(rescued > 0);
});

test('la même image donne les mêmes zones, sans être modifiée, même calculée par morceaux (ZON-09, ANA-04)', () => {
  const grid = { cols: 7, rows: 5 }, image = BENCH.S05(), steps = zoneSteps(image, grid, 5), first = zonesOf(BENCH.S05(), grid, 5);
  let turns = 0, step;
  while (!(step = steps.next()).done) turns++;
  assert.ok(turns > 10, 'la page peut répondre pendant le calcul');
  assert.deepEqual(step.value, first);
  assert.deepEqual(image, BENCH.S05());
  assert.doesNotMatch(read('site/js/zones.js'), /Math\.random|crypto|Date\b|performance/, 'ni hasard ni horloge');
});

test('l’affiche chargée a les mêmes zones sur téléphone et sur tablette (ZON-09)', () => {
  const grid = { cols: 7, rows: 5 }, whole = poster(1600, 1200), small = shrink(whole, 1200, 900);
  const cut = image => crop(image, 0, 0, image.w, Math.floor(image.w * 5 / 7));
  const zones = zonesOf(cut(whole), grid, 5);
  check(zones, grid, 5, 'S05');
  assert.deepEqual(zonesOf(cut(small), grid, 5), zones);
});

test('une image plus petite que la grille ne provoque pas d’erreur', () => {
  for (const name of ['S11_dot', 'S11_strip', 'S11_white', 'S11_black']) check(zonesOf(BENCH[name](), { cols: 6, rows: 7 }, 5), { cols: 6, rows: 7 }, 5, name);
});
