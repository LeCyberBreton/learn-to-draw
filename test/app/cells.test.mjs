// Case par case : place dans la photo, points de passage, sous-grille, avancement, petits éléments, gestes (ETA-12 à ETA-16).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis } from '../../site/js/analysis.js';
import { AROUND, addNear, cellArea, cellName, cellOf, cellViewSteps, closeViews, cropOutline, crossings, enlargeSteps, inPhoto, inPixels, neighbour, nextCell, passages, wideArea } from '../../site/js/cells.js';
import { createCellViewer } from '../../site/js/cellviewer.js';
import { isBusyCell } from '../../site/js/complexity.js';
import { turnFrame } from '../../site/js/crop.js';
import { finish } from '../../site/js/image.js';
import { lessonOf, opensCells } from '../../site/js/levels.js';
import { LINE } from '../../site/js/outlines.js';
import { VIEWS, paintSteps, tracedRanks } from '../../site/js/paint.js';
import { openAnalysis } from '../../site/js/runner.js';
import { workSize } from '../../site/js/photo.js';
import { BENCH, crop } from './bench.mjs';
import { read } from './site_files.mjs';

const view = (analysis, name, setting) => finish(analysis.steps(name, setting));
const near = (a, b, why) => { for (const k of Object.keys(b)) assert.ok(Math.abs(a[k] - b[k]) < 1e-9, `${why ?? ''} ${k} : ${a[k]} au lieu de ${b[k]}`); };

/** Une image dont chaque point vient de `color(x, y)`, sur une page de 1 000 × 800, vue en entier ou en partie. */
function draw(color, w, h, area = { x: 0, y: 0, w: 1, h: 1 }) {
  const rgba = new Uint8ClampedArray(w * h * 4).fill(255);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) rgba.set(color((area.x + (x + 0.5) / w * area.w) * 1000, (area.y + (y + 0.5) / h * area.h) * 800), 4 * (y * w + x));
  return { w, h, rgba };
}

/** Un visage de 13 cm de haut sur la page, avec deux yeux de 5 mm et une bouche fine. Une case fait 200 points, ou 5 cm. */
const face = (x, y) => {
  const from = (u, v) => Math.hypot(x - u, y - v);
  if ([468, 532].some(eye => from(eye, 480) < 10)) return [40, 40, 40];
  return from(500, 500) < 95 ? [232, 184, 148] : [190, 210, 225];
};
const COLS = 5, ROWS = 4; // la page fait 250 mm de large

/** Une page analysée, puis une de ses cases, comme le fait `app.js`. */
function open(page, cell, close, more = {}) {
  const analysis = createAnalysis({ ...page, cols: COLS, rows: ROWS, mm: page.w / 250, ...more }), area = wideArea(cell, COLS, ROWS);
  const { w, h } = close, inside = inPixels(cellArea(cell, COLS, ROWS), area, w, h), scale = view(analysis, 'scale');
  const ratio = Math.max(w / area.w, h / area.h) / Math.max(w, h), shot = { ...close, mm: w / (area.w * 250), ...more };
  const image = { ...shot, page: { ratio, cell: inside, scale, outline: cropOutline(view(analysis, 'outline'), area) } };
  return { analysis, area, inside, shot, image, own: createAnalysis(image) };
}

// ---------- La place d'une case ----------

test('une case couvre sa part exacte de l’image, et montre un peu de ses voisines (ETA-12)', () => {
  near(cellArea({ c: 2, r: 1 }, 5, 4), { x: 0.4, y: 0.25, w: 0.2, h: 0.25 });
  near(wideArea({ c: 2, r: 1 }, 5, 4), { x: (2 - AROUND) / 5, y: (1 - AROUND) / 4, w: (1 + 2 * AROUND) / 5, h: (1 + 2 * AROUND) / 4 });
  near(wideArea({ c: 0, r: 3 }, 5, 4), { x: 0, y: (3 - AROUND) / 4, w: (1 + AROUND) / 5, h: (1 + AROUND) / 4 }, 'jamais hors de la page');
  assert.deepEqual(inPixels({ x: 0.5, y: 0.5, w: 0.25, h: 0.25 }, { x: 0.25, y: 0.25, w: 0.5, h: 0.5 }, 100, 100), { x: 50, y: 50, w: 50, h: 50 });
  assert.equal(cellName({ c: 2, r: 2 }), 'C3');
  assert.deepEqual([cellOf({ x: 0.5, y: 0.5 }, 5, 5), cellOf({ x: 1, y: 1 }, 5, 4)], [{ c: 2, r: 2 }, { c: 4, r: 3 }]);
});

test('la case se retrouve dans la photo d’origine, recadrée et tournée (ETA-16, CAD-04)', () => {
  const whole = { x: 0, y: 0, w: 1, h: 1 }, frame = { x: 100, y: 50, w: 600, h: 300 };
  // Un cadre de 600 × 300 pour des cases carrées en 4 × 3 : seul son milieu, 400 × 300, est sur la page.
  near(inPhoto(whole, { frame, size: { w: 1000, h: 800 }, turns: 0 }, 4 / 3), { x: 200, y: 50, w: 400, h: 300 });
  near(inPhoto({ x: 0.5, y: 0, w: 0.25, h: 1 / 3 }, { frame, size: { w: 1000, h: 800 }, turns: 0 }, 4 / 3), { x: 400, y: 50, w: 100, h: 100 });
  // Un quart de tour vers la droite : le haut à gauche de la photo tournée était en bas à gauche.
  near(inPhoto({ x: 0, y: 0, w: 0.1, h: 0.2 }, { frame: { x: 0, y: 0, w: 800, h: 1000 }, size: { w: 800, h: 1000 }, turns: 1 }, 0.8), { x: 0, y: 720, w: 200, h: 80 });
  for (const turns of [0, 1, 2, 3]) { // tourner de nouveau ramène au même endroit de la page
    const size = { w: 1000, h: 800 }, before = turns % 2 ? { w: 800, h: 1000 } : size;
    near(turnFrame(inPhoto({ x: 0.5, y: 0, w: 0.25, h: 1 / 3 }, { frame, size, turns }, 4 / 3), before, turns), { x: 400, y: 50, w: 100, h: 100 }, `${turns}`);
  }
  assert.deepEqual([workSize(300, 200, 1200, 800), workSize(4000, 2000, 1200, 800), workSize(300, 200, 1200)], [{ w: 800, h: 533 }, { w: 1200, h: 600 }, { w: 300, h: 200 }]);
});

test('on passe à une voisine, ou à la prochaine case qui n’est pas faite (ETA-12, ETA-15)', () => {
  assert.deepEqual(neighbour({ c: 0, r: 0 }, 1, 0, 3, 2), { c: 1, r: 0 });
  for (const [dx, dy] of [[-1, 0], [0, -1]]) assert.equal(neighbour({ c: 0, r: 0 }, dx, dy, 3, 2), null);
  assert.deepEqual(nextCell({ c: 2, r: 0 }, 3, 2, new Set()), { c: 0, r: 1 });
  assert.deepEqual(nextCell({ c: 2, r: 1 }, 3, 2, new Set(['A1'])), { c: 1, r: 0 }, 'reprend au début');
  assert.equal(nextCell({ c: 0, r: 0 }, 3, 2, new Set(['B1', 'C1', 'A2', 'B2', 'C2'])), null);
});

// ---------- Les points de passage ----------

test('un trait se marque où il coupe le bord, une seule fois (ETA-13)', () => {
  const w = 100, h = 100, lines = new Uint8Array(w * h);
  for (let x = 0; x < w; x++) for (const y of [24, 25, 26]) lines[y * w + x] = LINE.mass; // un trait épais, en travers
  for (let y = 60; y < 90; y++) lines[y * w + 50] = LINE.mass; // un trait qui longe la grille
  const page = { w, h, cols: 2, rows: 1, mm: 1 }, found = crossings(lines, rank => rank > 0, page);
  assert.deepEqual(found.down, [[0.255], [0.255, 0.6, 0.9], [0.255]]);
  assert.deepEqual(passages(found, { c: 0, r: 0 }, 2, 1), [{ x: 0, y: 0.255 }, ...[0.255, 0.6, 0.9].map(y => ({ x: 0.5, y }))]);
  const zones = Uint8Array.from({ length: w * h }, (_, i) => i % w < 30 ? 0 : 2);
  assert.deepEqual(crossings(zones, null, page).across[0], [0.3], 'la limite de deux zones');
});

test('deux cases voisines ont les mêmes points sur leur bord commun (ETA-13)', () => {
  const page = BENCH.S05(), image = { w: page.w, h: page.h, cols: 4, rows: 3, mm: page.w / 250 }, analysis = createAnalysis({ ...page, ...image });
  for (const [seen, isLine] of [[view(analysis, 'lines', 3), tracedRanks({ id: 'traits' }, false)], [view(analysis, 'forms'), null]]) {
    const found = crossings(seen, isLine, image), of = (c, r) => passages(found, { c, r }, 4, 3);
    let shared = 0;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
      const next = neighbour({ c, r }, dx, dy, 4, 3);
      if (!next) continue;
      const on = list => list.filter(p => dx ? p.x === next.c / 4 && p.y >= r / 3 && p.y <= (r + 1) / 3 : p.y === next.r / 3 && p.x >= c / 4 && p.x <= (c + 1) / 4)
        .map(p => dx ? p.y : p.x).sort();
      assert.deepEqual(on(of(c, r)), on(of(next.c, next.r)), `${c},${r}`);
      shared += on(of(c, r)).length;
    }
    assert.ok(shared > 5, `${shared} points communs`);
  }
});

test('les points de passage suivent les traits de la sous-étape (ETA-13)', () => {
  const ranks = (id, drawing) => Object.keys(LINE).filter(k => tracedRanks({ id }, drawing)(LINE[k]));
  assert.ok(!ranks('contours', false).includes('straight') && ranks('traits', false).includes('straight'));
  assert.ok(!ranks('encrage', true).includes('small') && ranks('petits', true).includes('small'));
  for (const id of ['grille', 'clair', 'details', 'accents']) assert.equal(tracedRanks({ id }, false), null, id);
});

// ---------- La case analysée de nouveau ----------

test('la case retrouve les petits éléments, et garde les traits de la page (ETA-16, ETA-13)', () => {
  const cell = { c: 2, r: 2 }, area = wideArea(cell, COLS, ROWS), close = draw(face, 816, Math.round(816 * area.h * 800 / (area.w * 1000)), area);
  const { analysis, own } = open(draw(face, 1000, 800), cell, close), page = view(analysis, 'outline'), found = view(own, 'outline');
  const eyes = strokes => strokes.filter(({ points }) => [468, 532].some(eye => {
    const at = [...points].map((v, k) => k % 2 ? (area.y + v * area.h) * 800 : (area.x + v * area.w) * 1000);
    return at.every((v, k) => Math.abs(v - (k % 2 ? 480 : eye)) < 20);
  }));
  const kept = cropOutline(page, area).strokes;
  assert.ok(kept.length, 'le tour du visage est sur la page');
  assert.equal(eyes(kept).length, 0, 'pas les yeux');
  assert.deepEqual(found.strokes.slice(0, kept.length), kept, 'les traits de la page ne bougent pas');
  const added = found.strokes.slice(kept.length);
  assert.ok(eyes(added).length >= 2, 'les deux yeux');
  assert.equal(eyes(added).length, added.length, 'rien n’est tracé deux fois');
  assert.ok(added.every(s => s.kind === LINE.near));
  // Ils se montrent à l'étape 2, comme des traits nouveaux, et pas à celle des formes.
  const lines = view(own, 'lines', 3), shot = { ...close, mm: 12, pen: 3, tones: 5, colored: false, drawing: false };
  const violet = id => { const { data } = finish(paintSteps({ id }, shot, { lines, guides: { points: new Float32Array(), ends: new Uint32Array() } })); let n = 0; for (let i = 0; i < data.length; i += 4) if (lines[i / 4] === LINE.near && data[i] === 142) n++; return n; };
  assert.ok(violet('traits') > 50);
  assert.equal(violet('contours'), 0);
});

test('un trait proche d’un trait de la page n’est pas ajouté ; un petit trait d’un dessin attend l’étape 4 (ETA-16, ANA-19)', () => {
  const outline = { w: 1, h: 1, strokes: [{ detail: 2, kind: LINE.mass, points: Float32Array.of(0.5, 0, 0.5, 1) }] };
  const stroke = (x, detail) => ({ detail, kind: LINE.mass, points: Float32Array.of(x, 10, x, 90) });
  const add = (...strokes) => addNear(outline, { w: 100, h: 100, strokes }, 0.02, LINE.small).strokes.slice(1);
  assert.equal(add(stroke(51, 3)).length, 0);
  assert.equal(add(stroke(51, 1)).length, 1, 'la page ne le montre pas encore à ce détail');
  assert.deepEqual(add(stroke(70, 3)).map(s => [s.kind, s.detail]), [[LINE.small, 3]]);
});

test('la case garde les gris de la page, même si elle est toute claire ou toute foncée (ETA-16, NIV-07)', () => {
  for (const drawing of [false, true]) for (const name of ['S03', 'S15']) {
    const page = BENCH[name](), cell = { c: 1, r: 1 }, area = wideArea(cell, COLS, ROWS), { x, y, w, h } = inPixels(area, { x: 0, y: 0, w: 1, h: 1 }, page.w, page.h);
    const { analysis, own } = open(page, cell, crop(page, x, y, w, h), { drawing }), all = view(analysis, 'tones', 5), part = view(own, 'tones', 5);
    let same = 0;
    for (let i = 0; i < part.length; i++) if (part[i] === all[(y + Math.floor(i / w)) * page.w + x + i % w]) same++;
    assert.ok(same / part.length > 0.95, `${name}, ${drawing} : ${same / part.length}`);
  }
});

test('une case chargée reçoit une sous-grille, une case calme non (ETA-14)', () => {
  const busy = name => {
    const page = BENCH[name](), scale = view(createAnalysis(page), 'scale'), found = [];
    for (let c = 0; c < COLS; c++) for (const r of [0, 2]) {
      const area = wideArea({ c, r }, COLS, ROWS), { x, y, w, h } = inPixels(area, { x: 0, y: 0, w: 1, h: 1 }, page.w, page.h);
      found.push(isBusyCell(crop(page, x, y, w, h), inPixels(cellArea({ c, r }, COLS, ROWS), area, w, h), page.w / Math.max(w, h), scale));
    }
    return found.filter(Boolean).length;
  };
  assert.ok(busy('S05') >= 5, 'une affiche chargée');
  assert.equal(busy('S03'), 0, 'trois disques');
  // La taille minimale d'une case ne dépend pas de la sous-grille (NIV-10).
  assert.doesNotMatch(read('site/js/grid.js'), /busy(?!:)|isBusyCell/);
});

test('chaque sous-étape se peint dans la case, avec ses numéros à l’intérieur (ETA-12, NIV-07)', async () => {
  const page = BENCH.S05(), cell = { c: 1, r: 1 }, area = wideArea(cell, COLS, ROWS), px = inPixels(area, { x: 0, y: 0, w: 1, h: 1 }, page.w, page.h);
  for (const [short, drawing] of [[false, false], [false, true], [true, false]]) {
    const tones = short ? 3 : 5, { analysis, inside, shot, image } = open(page, cell, crop(page, px.x, px.y, px.w, px.h), { colored: short, drawing, levels: tones });
    const whole = Object.fromEntries(['lines', 'layers', 'forms', 'guides', 'target'].map(name => [name, view(analysis, name, name === 'lines' ? 3 : undefined)]));
    // Comme dans l'application : le rendu est demandé d'abord, car il n'est donné qu'une fois.
    const own = openAnalysis(image, { spawn: null });
    await own.view('target');
    for (const sub of lessonOf(short, tones, drawing)) {
      const needs = VIEWS[sub.id] ?? [], mine = {};
      for (const name of closeViews(sub, needs)) mine[name] = await own.view(name, name === 'lines' ? 3 : name === 'layers' ? tones : undefined);
      const views = finish(cellViewSteps(sub, Object.fromEntries(needs.map(name => [name, whole[name]])), mine, page, area, px.w, px.h));
      const { data, spots } = finish(paintSteps(sub, { ...shot, tones, colored: short, drawing, cell: inside }, views));
      assert.ok(data.every((v, i) => i % 4 !== 3 || v === 255), sub.id);
      if (sub.tone) assert.ok(spots.length, sub.id);
      for (const { x, y } of spots) assert.ok(x >= inside.x && y >= inside.y && x < inside.x + inside.w && y < inside.y + inside.h, sub.id);
    }
    own.close();
  }
});

test('une vue de la page s’agrandit sans valeur inventée (ETA-16)', () => {
  const zones = Uint8Array.of(0, 4, 4, 4), big = finish(enlargeSteps(zones, { w: 2, h: 2 }, { x: 0, y: 0, w: 1, h: 1 }, 40, 40));
  assert.deepEqual([...new Set(big)].sort(), [0, 4]);
  assert.deepEqual([big[0], big[39], big[39 * 40]], [0, 4, 4]);
});

// ---------- L'écran ----------

/** Une case C2 affichée sur 420 pixels de large, dont 20 de marge, à (100, 50) sur l'écran. */
function show(t, more = {}) {
  t.mock.method(globalThis, 'getComputedStyle', () => ({ fontSize: `${20 / 1.4}px` }));
  const calls = [], moves = [], listeners = {};
  const ctx = new Proxy({}, { get: (_, name) => (...a) => { calls.push([name, ...a]); }, set: () => true });
  const canvas = { width: 0, height: 0, clientWidth: 420, getClientRects: () => [{}], getContext: () => ctx, getBoundingClientRect: () => ({ left: 100, top: 50, width: 420, height: 420 }) };
  const scene = { source: { width: 1000, height: 800 }, area: { x: 0, y: 0, w: 1, h: 1 }, cell: { c: 2, r: 1 }, cols: 5, rows: 4, ...more };
  const viewer = createCellViewer(canvas, () => scene, { box: { addEventListener: (type, fn) => { listeners[type] = fn; } }, onMove: (...a) => moves.push(a) });
  viewer.fit(); viewer.draw();
  const point = (type, x, y) => listeners[type]({ clientX: x, clientY: y, isPrimary: true, button: 0 });
  const slide = (x, y, u = x, v = y) => { point('pointerdown', x, y); point('pointerup', u, v); };
  const key = name => { let stopped = false; listeners.keydown({ key: name, preventDefault: () => { stopped = true; } }); return stopped; };
  return { calls, moves, slide, key };
}
globalThis.document ??= {};
globalThis.devicePixelRatio ??= 1;
globalThis.getComputedStyle ??= () => { };

test('la case remplit le cadre : seule sa partie de l’image est recopiée (ETA-12)', t => {
  const { calls } = show(t, { busy: true, passes: [{ x: 0.4, y: 0.3 }] }), [copy] = calls.filter(([name]) => name === 'drawImage');
  assert.deepEqual(copy.slice(2).map(v => Math.round(v)), [(2 - AROUND) * 200, (1 - AROUND) * 200, (1 + 2 * AROUND) * 200, (1 + 2 * AROUND) * 200, 20, 20, 400, 400].map(Math.round));
  assert.equal(calls.filter(([name]) => name === 'arc').length, 1, 'un point de passage');
  assert.equal(calls.filter(([name, dash]) => name === 'setLineDash' && dash.length).length, 1, 'la sous-grille');
  assert.deepEqual(calls.filter(([name]) => name === 'fillText').map(([, s]) => s), ['C', '2']);
});

test('un appui sur une voisine, un glissement ou une flèche changent de case (ETA-12, ACC-05)', t => {
  const { moves, slide, key } = show(t), last = () => moves.splice(0);
  slide(320, 270);
  assert.deepEqual(last(), [], 'la case elle-même');
  slide(500, 270); slide(320, 80); slide(510, 460);
  assert.deepEqual(last(), [[1, 0], [0, -1], [1, 1]]);
  slide(400, 270, 300, 280); slide(300, 200, 310, 300);
  assert.deepEqual(last(), [[1, 0]], 'vers le bas, la page défile');
  assert.ok(key('ArrowLeft') && !key('a'));
  assert.deepEqual(last().map(([dx, dy]) => [dx, dy + 0]), [[-1, 0]]);
});

test('à l’envers, la droite de l’écran est la gauche de l’image (IMG-04)', t => {
  const { moves, slide, key } = show(t, { flip: true });
  slide(500, 250); key('ArrowRight'); slide(400, 270, 300, 270);
  assert.ok(moves.length === 3 && moves.every(([dx, dy]) => dx === -1 && Math.abs(dy) === 0), JSON.stringify(moves));
});

test('dans le miroir, la case garde son nom, et sa voisine de droite est celle d’avant (IMG-07)', t => {
  const { calls, moves, slide, key } = show(t, { mirror: true, passes: [{ x: 0.4, y: 0.3 }] }), last = () => moves.splice(0).map(([dx, dy]) => [dx + 0, dy + 0]);
  slide(500, 270); slide(510, 460); key('ArrowRight'); key('ArrowDown'); slide(400, 270, 300, 270);
  assert.deepEqual(last(), [[-1, 0], [-1, 1], [-1, 0], [0, 1], [-1, 0]]);
  assert.deepEqual(calls.filter(([name]) => name === 'fillText').map(([, s, x]) => [s, Math.round(x)]), [['C', 220], ['2', 10]]);
  // Le point est sur le bord gauche de la case, donc à droite dans le miroir.
  assert.equal(Math.round(calls.find(([name]) => name === 'arc')[1]), Math.round(220 + 200 / (1 + 2 * AROUND)));
  const names = calls.map(([name]) => name), turned = names.indexOf('scale');
  assert.deepEqual(names.slice(turned - 1, turned + 3), ['translate', 'scale', 'drawImage', 'restore']);
  const both = show(t, { mirror: true, flip: true });
  both.slide(500, 270); both.slide(320, 80); both.key('ArrowRight'); both.key('ArrowDown');
  assert.deepEqual(both.moves.map(([dx, dy]) => [dx + 0, dy + 0]), [[1, 0], [0, 1], [1, 0], [0, -1]]);
});

test('le mode s’ouvre à l’étape 2 et à 5d, et reste un choix (ETA-12)', () => {
  const opened = (short, drawing) => lessonOf(short, short ? 3 : 5, drawing).filter(opensCells).map(s => s.id);
  assert.deepEqual([opened(false, false), opened(false, true), opened(true, false)], [['traits', 'details'], ['encrage'], ['dessin']]);
  const app = read('site/js/app.js'), page = read('site/index.html');
  assert.match(app, /const inCells = \(\) => st\.cells \?\? opensCells\(now\(\)\)/);
  assert.match(app, /\$\('t-cells'\)\.addEventListener/);
  assert.deepEqual([...page.matchAll(/data-move="([^"]+)"/g)].map(m => m[1]), ['-1 0', '0 -1', '0 1', '1 0']);
});

test('les cases faites et la photo restent en mémoire vive, le temps de la leçon (ETA-15, ANA-01)', () => {
  const app = read('site/js/app.js'), body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  assert.doesNotMatch(body('saveProfile'), /done|cell/);
  assert.match(body('startLesson'), /st\.done = \{\}/);
  assert.match(body('fillCell'), /done\.size[\s\S]*cellNow/);
  for (const name of ['dropImage', 'startLesson', 'openCell']) assert.match(body(name), /closeCell\(\)/, name);
  assert.match(body('closeCell'), /analysis\?\.close\(\)[\s\S]*sheets\.cell\.width = 0/);
});
