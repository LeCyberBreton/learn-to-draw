// Le zoom de la leçon : ses limites, ses gestes, ses boutons et son clavier (UX-11, UX-13, SEN-05, PERF-04).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createViewer, smoothingFor, turnKey } from '../../site/js/viewer.js';
import { TAP_ZOOM, WHOLE, ZOOM_STEP, cellAt, hold, keepIn, maxZoom, onImage, pointAt, seen, step, toggle, zoomBy } from '../../site/js/zoom.js';
import { text } from '../../site/js/texts.js';
import { read } from './site_files.mjs';

const near = (a, b, why) => { for (const k of Object.keys(b)) assert.ok(Math.abs(a[k] - b[k]) < 1e-9, `${why ?? ''} ${k} : ${a[k]} au lieu de ${b[k]}`); };
const inside = look => { const { x, y, w, h } = seen(look); assert.ok(x > -1e-9 && y > -1e-9 && x + w < 1 + 1e-9 && y + h < 1 + 1e-9, JSON.stringify(look)); };

test('l’image remplit toujours son cadre, quoi qu’on demande (UX-11)', () => {
  for (const zoom of [0.1, 1, 2.3, 4, 99]) for (const x of [-3, 0, 0.4, 1, 7]) for (const y of [-1, 0.5, 2]) {
    const look = keepIn({ zoom, x, y }, 4);
    assert.ok(look.zoom >= 1 && look.zoom <= 4);
    inside(look);
  }
  near(keepIn({ zoom: 1, x: 0, y: 1 }, 4), WHOLE);
});

test('au maximum, une case entière remplit le cadre, dans un sens au moins (UX-11)', () => {
  for (const [cols, rows] of [[3, 3], [4, 6], [5, 4], [5, 3], [3, 8]]) {
    const { w, h } = seen({ ...WHOLE, zoom: maxZoom(cols, rows) });
    assert.ok(w >= 1 / cols - 1e-9 && h >= 1 / rows - 1e-9, 'la case est entière');
    assert.ok(Math.abs(w - 1 / cols) < 1e-9 || Math.abs(h - 1 / rows) < 1e-9, 'elle touche deux bords');
  }
  assert.equal(maxZoom(5, 1), 3, 'une image très longue s’agrandit aussi');
});

test('ce qui est sous les doigts y reste, et le double appui revient à l’image entière (UX-11)', () => {
  const at = { x: 0.7, y: 0.4 }, look = { zoom: 2, x: 0.5, y: 0.5 }, point = pointAt(look, at);
  near(pointAt(hold(point, at, 3, 5), at), point);
  near(pointAt(toggle(WHOLE, at, 5), at), at);
  assert.equal(toggle(WHOLE, at, 5).zoom, TAP_ZOOM);
  assert.equal(toggle(look, at, 5), WHOLE);
});

test('la case au centre porte le nom de la grille (UX-13, GRI-01)', () => {
  assert.equal(cellAt(WHOLE, 5, 5), 'C3');
  assert.equal(cellAt({ zoom: 4, x: 0.125, y: 0.875 }, 4, 6), 'A6');
  assert.equal(cellAt({ zoom: 1, x: 1, y: 1 }, 4, 3), 'D3', 'jamais hors de la grille');
});

// ---------- Les gestes, sur une page simulée ----------

globalThis.document ??= {};
globalThis.devicePixelRatio ??= 1;
globalThis.getComputedStyle ??= () => { };

/** Une image de 1 000 × 800 en 5 × 4 cases, affichée sur 420 pixels de large dont 20 de marge, à (100, 50) sur l'écran. */
function open(t, more = {}) {
  t.mock.method(globalThis, 'getComputedStyle', () => ({ fontSize: `${20 / 1.4}px` }));
  const calls = [];
  const ctx = new Proxy({}, { get: (_, name) => (...a) => { calls.push([name, ...a]); }, set: () => true });
  const canvas = { width: 0, height: 0, clientWidth: 420, getClientRects: () => [{}], getContext: () => ctx,
    getBoundingClientRect: () => ({ left: 100, top: 50, width: 420, height: 340 }) };
  const listeners = {}, box = { addEventListener: (type, fn) => { listeners[type] = fn; }, setPointerCapture() { } };
  const scene = { source: { width: 1000, height: 800 }, cols: 5, rows: 4, look: WHOLE, most: 4, margin: true, grid: true, ...more };
  const viewer = createViewer(canvas, () => scene, { box, onLook: look => { inside(look); scene.look = look; } });
  viewer.fit();
  let time = 0;
  const point = (type, x, y, pointerId = 1) => listeners[type]({ clientX: x, clientY: y, pointerId, button: 0, timeStamp: time += 20 });
  const tap = (x, y) => { point('pointerdown', x, y); point('pointerup', x, y); };
  const key = name => { let stopped = false; listeners.keydown({ key: name, preventDefault: () => { stopped = true; } }); return stopped; };
  return { scene, viewer, canvas, calls, point, tap, key, wait: ms => { time += ms; } };
}

test('deux doigts agrandissent l’image là où ils sont, puis un doigt la déplace (UX-11)', t => {
  const { scene, point } = open(t);
  // Le milieu de l'image est à (320, 230) : 100 + 20 + 200, 50 + 20 + 160.
  point('pointerdown', 270, 230, 1); point('pointerdown', 370, 230, 2);
  point('pointermove', 220, 230, 1); point('pointermove', 420, 230, 2);
  near(scene.look, { zoom: 2, x: 0.5, y: 0.5 });
  point('pointerup', 420, 230, 2);
  point('pointermove', 100, 100, 1);
  near(scene.look, { zoom: 2, x: 0.5, y: 0.5 }, 'un doigt resté posé ne déplace rien');
  point('pointerup', 100, 100, 1);
  point('pointerdown', 320, 230); point('pointermove', 240, 230); point('pointerup', 240, 230);
  near(scene.look, { zoom: 2, x: 0.6, y: 0.5 });
});

test('image entière, un doigt ne la déplace pas ; deux appuis courts au même endroit l’agrandissent (UX-11)', t => {
  const { scene, point, tap, wait } = open(t);
  point('pointerdown', 320, 230); point('pointermove', 200, 100); point('pointerup', 200, 100);
  assert.equal(scene.look, WHOLE);
  tap(420, 230); wait(1000); tap(420, 230);
  assert.equal(scene.look, WHOLE, 'deux appuis lents');
  wait(1000); tap(200, 230); tap(420, 230);
  assert.equal(scene.look, WHOLE, 'deux endroits');
  wait(1000); tap(420, 230); tap(420, 230);
  near(pointAt(scene.look, { x: 0.75, y: 0.5 }), { x: 0.75, y: 0.5 });
  assert.equal(scene.look.zoom, TAP_ZOOM);
  wait(1000); tap(300, 230); tap(300, 230);
  assert.equal(scene.look, WHOLE);
});

test('le clavier, les boutons et les doigts mènent au même endroit (ACC-05, SEN-05)', t => {
  const { scene, key, point } = open(t), press = names => names.reduce((look, name) => turnKey(name, { look, most: 4 }), WHOLE);
  assert.equal(key('ArrowRight'), false, 'image entière : la page défile');
  for (const k of ['+', '=', 'ArrowRight', 'ArrowDown', '-']) assert.ok(key(k), k);
  assert.deepEqual(scene.look, press(['+', '+', 'ArrowRight', 'ArrowDown', '-']));
  assert.equal(key('a'), false);
  key('0');
  assert.equal(scene.look, WHOLE);
  // Une flèche déplace d'un tiers de ce qui est montré : la même chose qu'un doigt sur un tiers du cadre.
  scene.look = zoomBy(WHOLE, ZOOM_STEP ** 3, 4);
  const arrow = step(scene.look, 1, 0, 4);
  point('pointerdown', 320, 230); point('pointermove', 320 - 400 / 3, 230);
  near(scene.look, arrow);
});

test('à l’envers, les gestes suivent ce qu’on voit (IMG-04)', t => {
  const { scene, point, key } = open(t, { flip: true, look: { zoom: 2, x: 0.5, y: 0.5 } });
  key('ArrowRight');
  assert.ok(scene.look.x < 0.5, 'la droite de l’écran est la gauche de l’image');
  scene.look = { zoom: 2, x: 0.5, y: 0.5 };
  point('pointerdown', 300, 200); point('pointermove', 220, 200);
  near(scene.look, { zoom: 2, x: 0.4, y: 0.5 });
});

test('dans le miroir, les gestes suivent ce qu’on voit, à l’envers aussi (IMG-07)', t => {
  assert.deepEqual([{}, { mirror: true }, { flip: true }, { flip: true, mirror: true }].map(view => onImage(1, 1, view)), [[1, 1], [-1, 1], [-1, -1], [1, -1]]);
  const start = { zoom: 2, x: 0.5, y: 0.5 }, { scene, point, key, tap } = open(t, { mirror: true, look: start });
  key('ArrowRight');
  assert.ok(scene.look.x < 0.5, 'la droite de l’écran est la gauche de l’image');
  scene.look = start;
  point('pointerdown', 300, 200); point('pointermove', 220, 230); point('pointerup', 220, 230);
  near(scene.look, { zoom: 2, x: 0.4, y: 0.5 - 30 / 640 });
  Object.assign(scene, { flip: true, look: start });
  point('pointerdown', 300, 200); point('pointermove', 220, 230); point('pointerup', 220, 230);
  near(scene.look, { zoom: 2, x: 0.6, y: 0.5 + 30 / 640 }, 'avec « À l’envers »');
  Object.assign(scene, { flip: false, look: WHOLE });
  tap(420, 230); tap(420, 230); // aux trois quarts de l'écran : le premier quart de l'image
  near(pointAt(scene.look, { x: 0.25, y: 0.5 }), { x: 0.25, y: 0.5 });
});

test('dans le miroir, chaque case garde son nom, et les lettres restent lisibles (IMG-07, GRI-01)', t => {
  const spots = [{ x: 100, y: 400, tone: 1, room: 200 }], over = { points: [100, 400, 300, 400], ends: [2], dots: [100, 400] };
  const { scene, viewer, calls } = open(t, { mirror: true, spots, over }), written = () => calls.filter(([name]) => name === 'fillText');
  viewer.draw();
  assert.deepEqual(written().slice(1, 6).map(([, s, x]) => [s, Math.round(x)]), [['A', 380], ['B', 300], ['C', 220], ['D', 140], ['E', 60]]);
  assert.deepEqual(written().slice(6).map(([, s]) => s), ['1', '2', '3', '4'], 'les lignes ne changent pas');
  assert.equal(Math.round(written()[0][2]), 380, 'le numéro d’un ton suit sa tache');
  assert.equal(Math.round(calls.find(([name]) => name === 'arc')[1]), 380, 'un repère aussi');
  // Seule l'image est retournée par le canvas : un texte écrit entre ces deux appels serait illisible.
  const names = calls.map(([name]) => name), turned = names.indexOf('scale');
  assert.deepEqual(names.slice(turned - 1, turned + 3), ['translate', 'scale', 'drawImage', 'restore']);
  assert.equal(names.lastIndexOf('scale'), turned);
  calls.length = 0;
  scene.look = { zoom: 4, x: 0.125, y: 0.5 };
  viewer.draw();
  assert.deepEqual(written().slice(1).map(([, s]) => s).filter(s => /[A-E]/.test(s)), ['A', 'B'], 'agrandi : la même partie de l’image');
  assert.deepEqual(calls.find(([name]) => name === 'drawImage').slice(2, 6).map(Math.round), [0, 300, 250, 200]);
});

test('le miroir se rappelle par un texte, et s’éteint à la sous-étape suivante (IMG-07)', () => {
  const page = read('site/index.html'), app = read('site/js/app.js'), body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  assert.match(page, /id="t-mirror" aria-pressed="false" data-t="mirrorButton"/);
  assert.match(page, /id="d-goal"[\s\S]*?class="note mirror"[\s\S]*?<\/dialog>/, 'le rendu final en grand le dit aussi');
  assert.match(body('renderStep'), /st\.orig = st\.mirror = false/);
  assert.match(body('draw'), /st\.mirror \? text\('mirrorNote', st\.age\) : ''/);
  for (const age of ['enfant', 'ado', 'adulte', 'senior']) assert.match(text('mirrorNote', age), /ne dessinez? pas dans ce sens[\s\S]*vrai miroir/i, age);
  for (const id of ['cv', 'goal-small', 'goal-big']) assert.match(app, new RegExp(`'?${id}'?: scene\\([^\\n]*mirror: st\\.mirror`), id);
  assert.match(body('cellScene'), /flip, mirror, busy/);
});

test('agrandir recopie l’image sans la recalculer, et garde les lettres des cases visibles (PERF-04, UX-13)', t => {
  const { scene, viewer, calls, canvas } = open(t);
  assert.deepEqual([canvas.width, canvas.height], [420, 340]);
  scene.look = { zoom: 4, x: 0.5, y: 0.625 };
  viewer.draw();
  const [copy, ...others] = calls.filter(([name]) => name === 'drawImage');
  assert.equal(others.length, 0);
  assert.deepEqual(copy.slice(2).map(v => Math.round(v * 1e6) / 1e6), [375, 400, 250, 200, 20, 20, 400, 320]);
  assert.deepEqual(calls.filter(([name]) => name === 'fillText').map(([, s]) => s), ['B', 'C', 'D', '3'], 'une case remplit la hauteur, ses voisines dépassent');
  assert.ok(!calls.some(([name]) => ['putImageData', 'getImageData'].includes(name)));
  assert.deepEqual([canvas.width, canvas.height], [420, 340], 'le canvas n’est pas recréé');
});

test('une image peinte après la mesure de l’écran se montre et s’agrandit quand même (UX-11)', t => {
  const { scene, viewer, calls, tap, key } = open(t, { source: { width: 0, height: 0 } });
  viewer.draw(); tap(320, 230); tap(320, 230); key('+');
  assert.equal(scene.look, WHOLE);
  assert.ok(!calls.length, 'rien à montrer');
  scene.source = { width: 1000, height: 800 }; // la première vue de la leçon vient d'être peinte
  viewer.draw();
  assert.ok(calls.some(([name]) => name === 'drawImage'));
  assert.ok(key('+') && scene.look.zoom > 1);
});

// ---------- La page ----------

test('chaque image qui s’agrandit a ses boutons, et la leçon garde l’endroit montré (UX-11, UX-13)', () => {
  const page = read('site/index.html'), app = read('site/js/app.js'), css = read('site/css/app.css');
  const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  const tools = page.match(/<template id="zoom-tools">[\s\S]*?<\/template>/)[0];
  const keys = [...tools.matchAll(/data-key="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(keys, ['-', '+', '0', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'ArrowRight']);
  for (const k of keys) assert.ok(turnKey(k, { look: { zoom: 2, x: 0.5, y: 0.5 }, most: 4 }), k);
  for (const id of ['goal-cv', 'cv', 'goal-big']) {
    assert.match(page, new RegExp(`class="(?:view )?lens" tabindex="0" role="group" data-t-label="zoomKeys">\\s*<canvas id="${id}"[\\s\\S]{0,160}?class="tools zoom"`), id);
  }
  // Le nom de la case au centre, à côté de l'étape et du rendu final en grand.
  assert.equal(page.match(/class="note cell" role="status"/g).length, 2);
  // Seuls une nouvelle image, le début d'une leçon et la fin du mode case par case (ETA-12) remontrent tout, ou la zone en cours (ZON-10) ; changer de sous-étape garde l'endroit.
  assert.equal(app.match(/WHOLE\b/g).length, 7, 'l’import, l’état, une autre image, le début, ce qui se montre d’office, une leçon rouverte, l’écran de la feuille');
  assert.match(app, /'sheet-cv': scene\([^\n]*look: WHOLE/, 'la feuille, sans zoom, montre toujours tout');
  assert.doesNotMatch(body('renderStep') + body('showTones') + body('draw'), /setLook|st\.look =/);
  // La page défile sous un doigt tant que l'image est entière.
  assert.match(css, /\.lens \{ touch-action: pan-x pan-y;/);
  assert.match(css, /\.lens\[data-zoomed\] \{ touch-action: none;/);
});

test('le lissage le plus lourd est réservé aux fortes réductions (PERF-04, PERF-05)', () => {
  assert.deepEqual([0.2, 0.49, 0.5, 1, 4].map(smoothingFor), ['medium', 'medium', 'low', 'low', 'low']);
});

test('plusieurs changements de suite ne coûtent qu’un dessin (PERF-05)', () => {
  const app = read('site/js/app.js');
  assert.equal(app.match(/iewer\.draw\(\)/g).length, 1, 'seule `redraw()` dessine');
  assert.match(app, /function redraw\(\) \{\s*frame \|\|= requestAnimationFrame/);
});
