// Cadre de recadrage : toujours dans l'image, jamais trop petit, mêmes résultats aux flèches qu'au doigt (CAD-01, CAD-02, ACC-05, SEN-05).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { arrowStep, follow, fullFrame, handlePair, isFull, minSide, moveFrame, viewScale, zoomTo } from '../../site/js/crop.js';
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

test('la leçon ne s’ouvre qu’après « Valider le cadre » ou « Garder toute l’image » (CAD-01)', () => {
  const app = read('site/js/app.js');
  const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  assert.match(body('openFile'), /go\('s-cadre'\)/);
  assert.doesNotMatch(body('openFile'), /startLesson|prepare\(/);
  assert.match(body('keepFrame'), /startLesson\(\)/);
  assert.equal(app.match(/keepFrame\(/g).length, 3, 'sa définition et les deux boutons');
});

test('chaque geste a un bouton (SEN-05)', () => {
  const page = read('site/index.html');
  for (const id of ['t-left', 't-up', 't-down', 't-right', 't-in', 't-out', 't-reset']) {
    assert.ok(page.includes(`<button class="chip" id="${id}"`) && read('site/js/app.js').includes(`'${id}'`), id);
  }
  assert.doesNotMatch(read('site/js/app.js') + read('site/js/cropper.js'), /dblclick|contextmenu/);
});
