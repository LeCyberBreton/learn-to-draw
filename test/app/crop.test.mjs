// Cadre de recadrage : toujours dans l'image, jamais trop petit, mêmes résultats aux flèches qu'au doigt (CAD-01 à CAD-04, ACC-05, SEN-05).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMATS, arrowStep, follow, fullFrame, handlePair, isFull, minSide, moveFrame, ratios, shapeFrame, turnFrame, turnSize, viewScale, zoomTo } from '../../site/js/crop.js';
import { createCropper } from '../../site/js/cropper.js';
import { refusal } from '../../site/js/photo.js';
import { read } from './site_files.mjs';

const PARTS = ['all', 'nw', 'ne', 'sw', 'se'];
const SIZES = [{ w: 6000, h: 4000 }, { w: 3000, h: 4000 }, { w: 100, h: 100 }, { w: 3000, h: 300 }, { w: 300, h: 3000 }, { w: 1005, h: 101 }];
const BOX = { w: 270, h: 320 };

/** Un cadre valable : entier, dans la photo, au-dessus de la taille minimale, et accepté comme une photo. */
function valid(f, size, why) {
  for (const v of Object.values(f)) assert.ok(Number.isInteger(v), why);
  assert.ok(f.x >= 0 && f.y >= 0 && f.x + f.w <= size.w && f.y + f.h <= size.h, `${why} : hors de l’image`);
  assert.ok(f.w >= minSide(size) && f.h >= minSide(size), `${why} : trop petit`);
  assert.equal(refusal(f.w, f.h), '', why);
}

/** Le cadre a ce rapport, au pixel près : l'arrondi peut déplacer chaque côté d'un pixel. */
function shaped(f, ratio, why) {
  assert.ok(Math.abs(f.w - f.h * ratio) <= 1 + ratio, `${why} : ${f.w} × ${f.h} au lieu de ${ratio}`);
}

/** Vrai si tout le cadre est à l'écran, à un pixel près. */
function visible(f, view, size, box) {
  const scale = viewScale(view, size, box);
  const [x, y] = [(f.x - view.x) * scale, (f.y - view.y) * scale];
  return x > -1 && y > -1 && x + f.w * scale < box.w + 1 && y + f.h * scale < box.h + 1;
}

test('le cadre reste dans l’image et au-dessus de la taille minimale (CAD-02)', () => {
  for (const size of SIZES) for (const part of PARTS) {
    for (const dx of [-1e6, -333.3, 0, 77.7, 1e6]) for (const dy of [-1e6, -333.3, 0, 77.7, 1e6]) {
      const name = `${part} ${dx} ${dy} sur ${size.w} × ${size.h}`;
      const once = moveFrame(fullFrame(size), part, dx, dy, size);
      valid(once, size, name);
      for (const next of PARTS) valid(moveFrame(once, next, -dy, dx, size), size, `${name}, puis ${next}`);
    }
  }
});

test('déplacer garde la taille ; tirer un coin garde le coin opposé (CAD-02)', () => {
  const size = { w: 4000, h: 3000 }, f = { x: 1000, y: 800, w: 1200, h: 900 };
  assert.deepEqual(moveFrame(f, 'all', 100, -50, size), { x: 1100, y: 750, w: 1200, h: 900 });
  assert.deepEqual(moveFrame(f, 'nw', 100, -50, size), { x: 1100, y: 750, w: 1100, h: 950 });
  assert.deepEqual(moveFrame(f, 'ne', 100, -50, size), { x: 1000, y: 750, w: 1300, h: 950 });
  assert.deepEqual(moveFrame(f, 'sw', 100, -50, size), { x: 1100, y: 800, w: 1100, h: 850 });
  assert.deepEqual(moveFrame(f, 'se', 100, -50, size), { x: 1000, y: 800, w: 1300, h: 850 });
  assert.deepEqual(moveFrame(f, 'nw', 1e6, 1e6, size), { x: 1800, y: 1300, w: 400, h: 400 });
});

test('agrandir garde le cadre entier à l’écran, et le resserre seulement s’il déborde (CAD-02)', () => {
  for (const size of SIZES) for (const part of PARTS) {
    let frame = moveFrame(fullFrame(size), part, size.w / 3, size.h / 3, size), view;
    for (const zoom of [1, 1.4, 2, 100, 3, 0.1]) {
      ({ frame, view } = zoomTo(zoom, frame, size, BOX));
      valid(frame, size, `${part} × ${zoom}`);
      assert.ok(view.zoom >= 1 && view.zoom <= 8);
      assert.ok(visible(frame, view, size, BOX), `${part} × ${zoom} sur ${size.w} × ${size.h}`);
    }
  }
  const size = { w: 4000, h: 3000 }, small = { x: 500, y: 500, w: 800, h: 600 };
  assert.deepEqual(zoomTo(2, small, size, BOX).frame, small);
  const { w } = zoomTo(2, fullFrame(size), size, BOX).frame;
  assert.equal(w, 2000);
});

test('chaque format existe dans les deux sens et reste exact quand le cadre bouge ou s’agrandit (CAD-03)', () => {
  assert.deepEqual(Object.values(FORMATS), [Math.SQRT2, 1, 1.5, 2]);
  for (const format of Object.keys(FORMATS)) assert.equal(ratios(format, { w: 6000, h: 4000 }).length, format === 'square' ? 1 : 2);
  for (const size of SIZES) for (const format of Object.keys(FORMATS)) for (const ratio of ratios(format, size)) {
    const name = `${format} ${ratio} sur ${size.w} × ${size.h}`;
    const start = shapeFrame(fullFrame(size), ratio, size);
    const check = (f, why) => { valid(f, size, `${name} ${why}`); shaped(f, ratio, `${name} ${why}`); };
    check(start, 'au départ');
    for (const part of PARTS) for (const dx of [-1e6, -333.3, 0, 77.7, 1e6]) for (const dy of [-1e6, -333.3, 0, 77.7, 1e6]) {
      const once = moveFrame(start, part, dx, dy, size, ratio);
      check(once, `${part} ${dx} ${dy}`);
      for (const next of PARTS) check(moveFrame(once, next, -dy, dx, size, ratio), `${part} ${dx} ${dy}, puis ${next}`);
      let frame = once, view;
      for (const zoom of [1.4, 100, 0.1]) {
        ({ frame, view } = zoomTo(zoom, frame, size, BOX, ratio));
        check(frame, `${part} ${dx} ${dy} × ${zoom}`);
        assert.ok(visible(frame, view, size, BOX), name);
      }
      // Tournée, la photo garde un cadre valable et déplaçable, au rapport inverse.
      const turned = turnSize(size, 1), side = turnFrame(once, size, 1);
      valid(side, turned, name);
      for (const next of PARTS) valid(moveFrame(side, next, dx, dy, turned, 1 / ratio), turned, `${name}, tourné, ${next}`);
    }
  }
});

test('un format donne le plus grand cadre possible depuis la photo entière, et garde le coin opposé (CAD-03)', () => {
  const size = { w: 4000, h: 3000 };
  assert.deepEqual(shapeFrame(fullFrame(size), 1, size), { x: 500, y: 0, w: 3000, h: 3000 });
  assert.deepEqual(shapeFrame(fullFrame(size), 2, size), { x: 0, y: 500, w: 4000, h: 2000 });
  assert.deepEqual(shapeFrame(fullFrame(size), 1 / 2, size), { x: 1250, y: 0, w: 1500, h: 3000 });
  assert.deepEqual(shapeFrame({ x: 100, y: 200, w: 800, h: 500 }, 0, size), { x: 100, y: 200, w: 800, h: 500 });
  const f = { x: 1000, y: 1000, w: 1000, h: 1000 };
  assert.deepEqual(moveFrame(f, 'nw', -200, -200, size, 1), { x: 800, y: 800, w: 1200, h: 1200 });
  assert.deepEqual(moveFrame(f, 'se', 200, 0, size, 1), { x: 1000, y: 1000, w: 1100, h: 1100 });
  assert.deepEqual(moveFrame(f, 'ne', 0, -200, size, 1), { x: 1000, y: 900, w: 1100, h: 1100 });
});

test('un format qui ne tient pas dans la photo n’est pas proposé (CAD-03, PERF-08)', () => {
  assert.deepEqual(ratios('wide', { w: 100, h: 100 }), []);
  assert.deepEqual(ratios('square', { w: 100, h: 100 }), [1]);
  assert.deepEqual(ratios('photo', { w: 3000, h: 300 }), [1.5]);
});

test('quatre quarts de tour rendent le cadre de départ, dans les deux sens (CAD-04)', () => {
  const size = { w: 4000, h: 3000 }, f = { x: 100, y: 200, w: 800, h: 500 };
  assert.deepEqual(turnFrame(f, size, 1), { x: 2300, y: 100, w: 500, h: 800 });
  assert.deepEqual(turnFrame(f, size, -1), { x: 200, y: 3100, w: 500, h: 800 });
  for (const way of [1, -1]) {
    let frame = f, now = size;
    for (let i = 1; i <= 4; i++) {
      frame = turnFrame(frame, now, way);
      now = turnSize(now, 1);
      valid(frame, now, `${i} × ${way}`);
      assert.deepEqual(turnFrame(frame, now, -i * way), f, 'le chemin inverse');
    }
    assert.deepEqual([frame, now], [f, size]);
  }
});

test('la vue suit le cadre, et réduit l’image s’il grandit trop', () => {
  const size = { w: 4000, h: 3000 };
  let { frame, view } = zoomTo(4, { x: 0, y: 0, w: 600, h: 600 }, size, BOX);
  for (const [part, dx, dy] of [['all', 3000, 2000], ['all', -500, -1500], ['nw', -2000, -400], ['se', 5000, 5000]]) {
    frame = moveFrame(frame, part, dx, dy, size);
    const before = view.zoom;
    view = follow(view, frame, size, BOX);
    assert.ok(view.zoom <= before && visible(frame, view, size, BOX), part);
  }
  assert.equal(follow({ zoom: 5, x: 0, y: 0 }, fullFrame(size), size, BOX).zoom, 1);
});

test('les poignées restent dans la zone, à 8 px d’une autre cible, à chaque âge (ACC-06)', () => {
  for (const tap of [44, 52, 58]) for (const total of [240, 330, 700]) {
    for (let start = tap / 2; start <= total - tap / 2; start += 7) for (let end = start + 5; end <= total - tap / 2; end += 11) {
      const [a, b] = handlePair(start, end, tap, total);
      assert.ok(a >= tap / 2 && b <= total - tap / 2, `${start}-${end}/${total}`);
      assert.ok(b - a - tap >= tap + 16 - 1e-9, 'la place de la cible du milieu, à 8 px de chaque poignée');
      if (end - start >= 2 * (tap + 8)) assert.deepEqual([a, b].map(Math.round), [start, end].map(Math.round));
    }
  }
});

// ---------- Les gestes, sur une page simulée ----------

/** Un élément réduit à ce que `cropper.js` utilise. */
class Fake {
  constructor(children = {}, dataset = {}) { Object.assign(this, { children, dataset, attributes: {}, listeners: {} }); }
  setAttribute(k, v) { this.attributes[k] = v; }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  querySelector(s) { return this.children[s]; }
  setPointerCapture() { }
  closest() { return this; }
  getContext() { return { setTransform() { }, drawImage() { } }; }
}

/** Le recadrage d'une photo de 4 000 × 3 000 dans une zone de 344 × 344, cibles de 44 px : 13,33 pixels par pixel affiché. */
function open(t) {
  t.mock.method(globalThis, 'getComputedStyle', () => ({ getPropertyValue: () => ' 44px' }));
  const parts = Object.fromEntries(PARTS.map(p => [p, new Fake({ '.hit': new Fake(), line: new Fake(), circle: new Fake() }, { part: p })]));
  const svg = new Fake({ '.shade': new Fake() });
  svg.querySelectorAll = s => s === '.edge' ? [new Fake(), new Fake()] : Object.values(parts);
  const stage = Object.assign(new Fake({ canvas: new Fake(), svg }), { clientWidth: 344, clientHeight: 344 });
  const seen = [];
  const cropper = createCropper(stage, s => seen.push(s));
  cropper.open({}, { width: 4000, height: 3000 });
  const point = (type, target, x, y, pointerId = 1) => svg.listeners[type]({ target, clientX: x, clientY: y, pointerId, button: 0 });
  const drag = (part, dx, dy) => {
    point('pointerdown', parts[part], 50, 50);
    point('pointermove', svg, 50 + dx, 50 + dy);
    point('pointerup', svg, 50 + dx, 50 + dy);
  };
  const key = (part, name) => {
    let stopped = false;
    parts[part].listeners.focus();
    parts[part].listeners.keydown({ key: name, preventDefault: () => { stopped = true; } });
    return stopped;
  };
  return { cropper, parts, seen, point, drag, key };
}
globalThis.getComputedStyle ??= () => { };
globalThis.devicePixelRatio ??= 1;

test('le doigt, le clavier et les boutons fléchés donnent le même cadre (ACC-05, SEN-05)', t => {
  const step = arrowStep({ w: 4000, h: 3000 }, 1); // 200 pixels de la photo, soit 15 à l'écran
  assert.equal(step, 200);
  for (const [part, sx, sy] of [['nw', 1, 1], ['ne', -1, 1], ['sw', 1, -1], ['se', -1, -1]]) {
    const [finger, keys, buttons] = [open(t), open(t), open(t)];
    for (const [target, times] of [[part, 4], ['all', 2]]) {
      const ways = target === 'all' ? -1 : 1; // le cadre entier repart vers le bord libéré
      finger.drag(target, sx * ways * 15 * times, sy * ways * 15 * times);
      buttons.parts[target].listeners.click(); // toucher une partie la choisit
      for (let i = 0; i < times; i++) {
        assert.ok(keys.key(target, sx * ways > 0 ? 'ArrowRight' : 'ArrowLeft'), 'la page ne défile pas');
        keys.key(target, sy * ways > 0 ? 'ArrowDown' : 'ArrowUp');
        buttons.cropper.arrow(sx * ways, sy * ways);
      }
    }
    assert.equal(finger.cropper.frame.w, 3200);
    assert.deepEqual(keys.cropper.frame, finger.cropper.frame, part);
    assert.deepEqual(buttons.cropper.frame, finger.cropper.frame, part);
  }
});

test('deux doigts et le bouton « + » donnent le même cadre, et un doigt resté posé ne déplace rien (SEN-05)', t => {
  const [fingers, button] = [open(t), open(t)];
  const { all } = fingers.parts;
  fingers.point('pointerdown', all, 100, 100, 1);
  fingers.point('pointerdown', all, 200, 100, 2);
  fingers.point('pointermove', all, 240, 100, 2);
  button.cropper.zoomIn();
  assert.ok(button.cropper.frame.w < 4000);
  assert.deepEqual(fingers.cropper.frame, button.cropper.frame);
  fingers.point('pointerup', all, 240, 100, 2);
  fingers.point('pointermove', all, 10, 10, 1);
  assert.deepEqual(fingers.cropper.frame, button.cropper.frame);
});

test('revenir au recadrage retrouve le cadre, son format et le sens de la photo (CAD-06)', t => {
  const { cropper, seen, drag } = open(t);
  cropper.turn(1);
  cropper.setFormat('square');
  drag('se', -60, -60);
  const { frame, turns } = cropper;
  cropper.resize(); // l'écran se rouvre
  assert.deepEqual([cropper.frame, cropper.turns, seen.at(-1).format], [frame, turns, 'square']);
  assert.notDeepEqual(frame, { x: 0, y: 0, ...cropper.size });
});

test('« Réinitialiser » rétablit le cadre plein (CAD-02)', t => {
  const { cropper, drag, parts, seen } = open(t);
  drag('se', -120, -90);
  cropper.zoomIn();
  assert.ok(!isFull(cropper.frame, cropper.size));
  cropper.reset();
  assert.deepEqual(cropper.frame, { x: 0, y: 0, w: 4000, h: 3000 });
  assert.equal(parts.all.attributes['aria-pressed'], 'true');
  assert.equal(seen.at(-1).part, parts.all);
});

test('avec un format, le doigt, le clavier et les boutons donnent encore le même cadre (CAD-03, ACC-05)', t => {
  const [finger, keys, buttons] = [open(t), open(t), open(t)];
  for (const { cropper } of [finger, keys, buttons]) cropper.setFormat('square');
  finger.drag('se', -60, -30);
  buttons.parts.se.listeners.click();
  for (const [key, dx, dy, times] of [['ArrowLeft', -1, 0, 4], ['ArrowUp', 0, -1, 2]]) {
    for (let i = 0; i < times; i++) { keys.key('se', key); buttons.cropper.arrow(dx, dy); }
  }
  assert.deepEqual(finger.cropper.frame, { x: 500, y: 0, w: 2400, h: 2400 });
  assert.deepEqual(keys.cropper.frame, finger.cropper.frame);
  assert.deepEqual(buttons.cropper.frame, finger.cropper.frame);
});

test('changer de format ou de sens puis revenir ne réduit pas le cadre (CAD-03)', t => {
  const { cropper, seen } = open(t);
  cropper.setFormat('wide');
  const first = cropper.frame;
  assert.deepEqual(first, { x: 0, y: 500, w: 4000, h: 2000 }, 'le sens de la photo');
  cropper.setWide(false);
  assert.deepEqual(cropper.frame, { x: 1250, y: 0, w: 1500, h: 3000 });
  for (const name of ['square', 'sheet', 'photo', 'wide']) cropper.setFormat(name);
  assert.deepEqual(cropper.frame, first);
  cropper.setFormat('free');
  assert.deepEqual(cropper.frame, first, '« Libre » laisse le cadre en place');
  assert.deepEqual([seen.at(-1).format, seen.at(-1).ratio], ['free', 0]);
});

test('tourner garde le format et le cadre, et quatre fois rend le départ ; « Réinitialiser » garde le sens (CAD-04)', t => {
  const { cropper, drag, seen, point, parts } = open(t);
  cropper.setFormat('photo');
  drag('se', -90, -60);
  drag('all', 30, 15);
  const start = cropper.frame;
  cropper.turn(1);
  assert.deepEqual(cropper.size, { w: 3000, h: 4000 });
  assert.deepEqual([cropper.frame.w, cropper.frame.h], [start.h, start.w]);
  assert.ok(seen.at(-1).ratio < 1 && seen.at(-1).format === 'photo');
  for (let i = 0; i < 3; i++) cropper.turn(1);
  assert.deepEqual([cropper.frame, cropper.turns], [start, 0]);
  for (let i = 0; i < 4; i++) cropper.turn(-1);
  assert.deepEqual([cropper.frame, cropper.turns], [start, 0]);
  // Tourner pendant un geste l'arrête : le doigt ne ramène pas l'ancien cadre.
  point('pointerdown', parts.all, 50, 50);
  cropper.turn(-1);
  const turned = cropper.frame;
  point('pointermove', parts.all, 90, 90);
  assert.deepEqual(cropper.frame, turned);
  cropper.reset();
  assert.deepEqual([cropper.frame, cropper.turns], [{ x: 0, y: 0, w: 3000, h: 4000 }, 3]);
  assert.equal(seen.at(-1).format, 'free');
  cropper.open({}, { width: 4000, height: 3000 });
  assert.equal(cropper.turns, 0, 'une autre photo s’ouvre droite');
});

test('la leçon ne s’ouvre qu’après « Valider le cadre » ou « Garder toute l’image » (CAD-01)', () => {
  const app = read('site/js/app.js');
  const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  assert.match(body('openFile'), /go\('s-cadre'\)/);
  assert.doesNotMatch(body('openFile'), /startLesson|s-modele|analyse|rateImage|prepare\(/);
  assert.match(body('keepFrame'), /rateImage\(/);
  assert.match(body('rateImage'), /go\('s-resultat'\)/, 'le score ouvre le résultat, puis la feuille, le rendu final et la leçon');
  assert.doesNotMatch(body('rateImage'), /startLesson|s-lecon/);
  assert.doesNotMatch(body('analyse'), /startLesson|s-lecon/);
  assert.equal(app.match(/keepFrame\(/g).length, 3, 'sa définition et les deux boutons');
});

test('chaque geste a un bouton (SEN-05)', () => {
  const page = read('site/index.html');
  for (const id of ['t-left', 't-up', 't-down', 't-right', 't-in', 't-out', 't-reset']) {
    assert.ok(page.includes(`<button class="chip" id="${id}"`) && read('site/js/app.js').includes(`'${id}'`), id);
  }
  for (const id of ['t-turn-left', 't-turn-right', 't-wide', 't-tall']) assert.ok(page.includes(`id="${id}"`) && read('site/js/app.js').includes(`'${id}'`), id);
  assert.deepEqual([...page.matchAll(/data-format="(\w+)"/g)].map(m => m[1]), ['free', ...Object.keys(FORMATS)]);
  assert.doesNotMatch(read('site/js/app.js') + read('site/js/cropper.js'), /dblclick|contextmenu/);
});
