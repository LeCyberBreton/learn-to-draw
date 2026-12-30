// Ouverture d'une photo : image de travail réduite et refus expliqués (PRJ-01, ANA-01, PERF-08).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { cropPhoto, cropPieces, cropPreview, drawAway, drawTurned, maxSide, openPhoto, refusal, workSize } from '../../site/js/photo.js';
import { PIECE, pieceBoxes, stripsOf, touching, wholePixels } from '../../site/js/pieces.js';
import { FR } from '../../site/js/texts/fr.js';
import { read } from './site_files.mjs';

test('le plus grand côté est de 1 200 pixels sur téléphone, 1 600 sur tablette, dans les deux sens (ANA-01)', () => {
  assert.equal(maxSide(360, 800), 1200);
  assert.equal(maxSide(800, 360), 1200);
  assert.equal(maxSide(599, 900), 1200);
  assert.equal(maxSide(600, 960), 1600);
  assert.equal(maxSide(1024, 768), 1600);
});

test('l’image de travail garde les proportions et n’agrandit rien (ANA-01)', () => {
  assert.deepEqual(workSize(6000, 4000, 1200), { w: 1200, h: 800 });
  assert.deepEqual(workSize(4000, 6000, 1600), { w: 1067, h: 1600 });
  assert.deepEqual(workSize(800, 600, 1200), { w: 800, h: 600 });
  assert.deepEqual(workSize(1, 1, 1200), { w: 1, h: 1 });
  assert.deepEqual(workSize(4000, 200, 1200), { w: 1200, h: 60 });
  assert.deepEqual(workSize(10000, 1, 1200), { w: 1200, h: 1 });
});

test('une image de 24 mégapixels convient ; une image immense, minuscule ou étirée est refusée (PERF-08)', () => {
  for (const [w, h] of [[6000, 4000], [4000, 6000], [9248, 6936], [100, 100], [3000, 300]]) assert.equal(refusal(w, h), '', `${w} × ${h}`);
  assert.equal(refusal(30000, 30000), 'large');
  for (const [w, h] of [[1, 1], [99, 800], [4000, 200], [200, 4000]]) assert.equal(refusal(w, h), 'shape', `${w} × ${h}`);
});

/** Un faux navigateur : une image de cette taille, et le journal de ce qui lui est demandé. */
function fake(width, height, changes = {}) {
  const log = [];
  const tools = {
    measure: async () => ({ width, height }),
    decode: async () => { log.push('decode'); return { width, height, close: () => log.push('close') }; },
    draw: (bitmap, w, h) => { log.push(`draw ${w} × ${h}`); return { width: w, height: h }; },
    ...changes
  };
  return { log, tools, open: () => openPhoto({}, 1200, tools) };
}
const fail = async () => { throw new Error(); };

test('une grande photo est réduite dès l’ouverture, puis l’image entière est libérée (PRJ-01)', async () => {
  const { log, open } = fake(6000, 4000);
  assert.deepEqual(await open(), { canvas: { width: 1200, height: 800 }, width: 6000, height: 4000 });
  assert.deepEqual(log, ['decode', 'draw 1200 × 800', 'close']);
});

test('une image refusée pour sa taille n’est jamais décodée (PERF-08)', async () => {
  for (const [w, h, reason] of [[30000, 30000, 'large'], [1, 1, 'shape']]) {
    const { log, open } = fake(w, h);
    await assert.rejects(open(), { reason });
    assert.deepEqual(log, []);
  }
});

test('un échec dit s’il vient du fichier ou de la taille, et libère l’image (PHO-05, PERF-08)', async () => {
  await assert.rejects(fake(0, 0, { measure: fail }).open(), { reason: 'photo' });
  await assert.rejects(fake(800, 600, { decode: fail }).open(), { reason: 'photo' });
  await assert.rejects(fake(6000, 4000, { decode: fail }).open(), { reason: 'large' });
  const { log, open } = fake(6000, 4000, { draw: () => { throw new Error(); } });
  await assert.rejects(open(), { reason: 'large' });
  assert.deepEqual(log, ['decode', 'close']);
});

test('le cadre est relu dans la photo d’origine, puis l’image entière est libérée (PHO-06, ANA-01)', async () => {
  const frame = { x: 1000, y: 500, w: 3000, h: 1500 };
  const { log, tools } = fake(6000, 4000);
  const asked = [];
  const draw = (source, w, h, part) => { asked.push(part); return tools.draw(source, w, h); };
  assert.deepEqual(await cropPhoto({}, 1200, frame, 0, { ...tools, draw }), { width: 1200, height: 600 });
  assert.deepEqual(asked, [frame]);
  assert.deepEqual(log, ['decode', 'draw 1200 × 600', 'close']);
  const broken = fake(6000, 4000, { draw: () => { throw new Error(); } });
  await assert.rejects(cropPhoto({}, 1200, frame, 0, broken.tools));
  assert.deepEqual(broken.log, ['decode', 'close']);
  // Si le fichier ne se relit plus, le même cadre est tiré de l'aperçu.
  cropPreview({ width: 1200, height: 800 }, frame, { w: 6000, h: 4000 }, 0, { draw });
  assert.deepEqual(asked.at(-1), { x: 200, y: 100, w: 600, h: 300 });
});

test('une photo tournée garde la même partie, dessinée dans le nouveau sens (CAD-04)', async () => {
  const frame = { x: 1000, y: 500, w: 3000, h: 1500 };
  const { tools } = fake(6000, 4000);
  const asked = [];
  const draw = (...args) => { asked.push(args.slice(1)); };
  await cropPhoto({}, 1200, frame, 3, { ...tools, draw });
  cropPreview({ width: 1200, height: 800 }, frame, { w: 6000, h: 4000 }, 1, { draw });
  assert.deepEqual(asked, [[1200, 600, frame, 3], [600, 300, { x: 200, y: 100, w: 600, h: 300 }, 1]]);

  // Où arrivent les coins de la partie, en haut à gauche puis en bas à droite, dans une place de 40 × 20 ou 20 × 40.
  const corners = [[[7, 9], [47, 29]], [[27, 9], [7, 49]], [[47, 29], [7, 9]], [[7, 49], [27, 9]]];
  corners.forEach((expected, turns) => {
    let m, box;
    const ctx = { setTransform: (...v) => { m = v; }, drawImage: (image, x, y, w, h, ...to) => { box = to; } };
    drawTurned(ctx, {}, frame, { x: 7, y: 9, ...(turns % 2 ? { w: 20, h: 40 } : { w: 40, h: 20 }) }, turns);
    const at = (x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    const [x, y, w, h] = box;
    assert.deepEqual([w, h], [40, 20], 'aucune déformation');
    assert.deepEqual([at(x, y), at(x + w, y + h)], expected, `${turns} quarts de tour`);
  });
});

/** Un faux worker, qui démarre puis répond ce que rend `reply`, ou échoue ; et le journal de ce qui se passe. */
function reducer(reply, starts = true) {
  const log = [];
  const spawn = () => {
    const worker = {
      postMessage(data, given) {
        log.push(['asked', data, given]);
        setImmediate(() => { const answer = reply(); if (answer) worker.onmessage({ data: answer }); else worker.onerror({}); });
      },
      terminate: () => log.push(['terminate'])
    };
    setImmediate(() => { if (starts) worker.onmessage({ data: { ready: true } }); else worker.onerror({}); });
    return worker;
  };
  const here = (image, w, h) => { log.push(['here', image, w, h]); return { getContext: () => ({ getImageData() { } }) }; };
  return { log, options: { spawn, here } };
}

test('une grande photo est réduite dans un worker, à défaut dans la page (PERF-05, PLT-02)', async t => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'OffscreenCanvas');
  t.after(() => { if (had) Object.defineProperty(globalThis, 'OffscreenCanvas', had); else delete globalThis.OffscreenCanvas; });
  const bitmap = { name: 'photo' }, part = { x: 0, y: 0, w: 6000, h: 4000 }, small = { width: 800, height: 1200, close() { this.closed = true; } };
  const run = ({ options }) => drawAway(bitmap, 1200, 800, part, 1, options);
  const steps = ({ log }) => log.map(([name]) => name);

  globalThis.OffscreenCanvas = class { };
  const good = reducer(() => ({ small }));
  await run(good);
  assert.deepEqual(steps(good), ['asked', 'here', 'terminate']);
  assert.deepEqual(good.log[0].slice(1), [{ bitmap, w: 1200, h: 800, part, turns: 1 }, [bitmap]], 'l’image est donnée, sans copie');
  assert.deepEqual(good.log[1].slice(1), [small, 800, 1200], 'la page recopie la petite image, déjà tournée');
  assert.ok(small.closed);

  const none = reducer(() => null, false);
  await run(none);
  assert.deepEqual(none.log, [['here', bitmap, 1200, 800], ['terminate']], 'le worker ne démarre pas');
  for (const reply of [() => ({ failed: true }), () => null]) {
    const broken = reducer(reply);
    await assert.rejects(run(broken), Error, 'l’image est déjà partie : l’appelant choisit la suite');
    assert.deepEqual(steps(broken), ['asked', 'terminate']);
  }
  delete globalThis.OffscreenCanvas;
  const old = reducer(() => ({ small }));
  await run(old);
  assert.deepEqual(old.log, [['here', bitmap, 1200, 800]], 'un navigateur sans OffscreenCanvas');
});

test('les morceaux couvrent la photo sans trou ni recouvrement, et une case n’en prend que quelques-uns (PERF-06)', () => {
  for (const [w, h] of [[6000, 4000], [1024, 2048], [1025, 100]]) {
    const boxes = pieceBoxes(w, h);
    assert.equal(boxes.reduce((sum, b) => sum + b.w * b.h, 0), w * h);
    assert.equal(new Set(boxes.map(b => `${b.x},${b.y}`)).size, boxes.length);
    for (const b of boxes) assert.ok(b.w > 0 && b.h > 0 && b.w <= PIECE && b.h <= PIECE && b.x % PIECE === 0 && b.y % PIECE === 0 && b.x + b.w <= w && b.y + b.h <= h);
  }
  const photo = { w: 6000, h: 4000, pieces: pieceBoxes(6000, 4000).map(box => ({ box })) };
  const names = part => touching(photo, part).pieces.map(({ box }) => `${box.x / PIECE},${box.y / PIECE}`);
  assert.deepEqual(names({ x: 100.5, y: 10, w: 900, h: 900 }), ['0,0']);
  assert.deepEqual(names({ x: 1000, y: 1023.5, w: 24.5, h: 10 }), ['0,0', '1,0', '0,1', '1,1'], 'un pixel entamé compte');
  assert.deepEqual(names({ x: 1024, y: 0, w: 1024, h: 1024 }), ['1,0'], 'un bord commun ne suffit pas');
  assert.equal(names({ x: 0, y: 0, w: 6000, h: 4000 }).length, photo.pieces.length);
  assert.deepEqual(wholePixels({ x: -0.2, y: 3999.5, w: 10, h: 0.6 }, 6000, 4000), { x: 0, y: 3999, w: 10, h: 1 });
});

test('une grande partie se réduit par bandes, sans trou ni recouvrement, et sans réunir la photo (PERF-06)', () => {
  const part = { x: 100.5, y: 50.25, w: 5800, h: 3900 }, h = 2152, k = part.h / h, strips = stripsOf(part, h);
  assert.ok(strips.length > 1);
  let next = 0;
  for (const { y, h: tall, from, rows, part: seen } of strips) {
    assert.equal(y, next);
    next += tall;
    assert.ok(from <= y && from + rows >= y + tall && from >= 0 && from + rows <= h);
    assert.ok(from === 0 || from < y, 'le lissage déborde sur la bande d’avant');
    assert.deepEqual([seen.x, seen.w], [part.x, part.w]);
    assert.ok(Math.abs(seen.y - part.y - from * k) < 1e-6 && Math.abs(seen.h - rows * k) < 1e-6);
    assert.ok(seen.h < 1.1 * PIECE, 'une bande reste bien plus petite que la photo');
  }
  assert.equal(next, h);
  const cell = { x: 10.5, y: 20, w: 1200, h: 1100 };
  assert.deepEqual(stripsOf(cell, 1000), [{ y: 0, h: 1000, from: 0, rows: 1000, part: cell }], 'une case est réunie d’un coup, comme avant');
});

test('seule une grande photo est gardée en morceaux ; une case les relit sans décoder le fichier (PERF-06, ETA-16)', async () => {
  for (const [w, h, cut] of [[6000, 4000, true], [2000, 1500, false]]) {
    let asked;
    const { tools } = fake(w, h);
    await openPhoto({}, 1200, { ...tools, draw: (...args) => { asked = args.at(-1); } }, () => { });
    assert.equal(typeof asked.onCut, cut ? 'function' : 'undefined', `${w} × ${h}`);
  }
  const photo = { w: 6000, h: 4000, pieces: pieceBoxes(6000, 4000).map(box => ({ box })) }, frame = { x: 0, y: 0, w: 600, h: 400 };
  let got;
  await cropPieces(photo, 1200, frame, 1, { draw: (...args) => { got = args; } }, 800);
  assert.deepEqual(got, [{ ...photo, pieces: photo.pieces.slice(0, 1) }, 800, 533, frame, 1]);
});

test('la petite image arrive avant les morceaux, et le worker s’arrête après eux, ou sur demande (PERF-06)', async t => {
  const had = Object.getOwnPropertyDescriptor(globalThis, 'OffscreenCanvas');
  t.after(() => { if (had) Object.defineProperty(globalThis, 'OffscreenCanvas', had); else delete globalThis.OffscreenCanvas; });
  globalThis.OffscreenCanvas = class { };
  const pieces = { w: 6000, h: 4000, pieces: [] }, part = { x: 0, y: 0, w: 6000, h: 4000 };
  for (const [answer, expected] of [[{ pieces }, pieces], [{ failed: true }, null]]) {
    const log = [];
    let worker, cut;
    const spawn = () => {
      worker = { postMessage: data => { log.push(data.cut); setImmediate(() => worker.onmessage({ data: { small: { width: 1200, height: 800, close() { } } } })); }, terminate: () => log.push('fin') };
      setImmediate(() => worker.onmessage({ data: { ready: true } }));
      return worker;
    };
    await drawAway({}, 1200, 800, part, 0, { spawn, here: () => ({ getContext: () => ({ getImageData() { } }) }), onCut: found => { cut = found; } });
    assert.deepEqual(log, [true], 'le worker travaille encore');
    worker.onmessage({ data: answer });
    assert.deepEqual(await cut.ready, expected);
    assert.deepEqual(log, [true, 'fin']);
    cut.stop();
    assert.equal(log.at(-1), 'fin');
  }
  // Des morceaux ne se dessinent pas dans la page : l'appelant relit alors le fichier.
  await assert.rejects(drawAway(pieces, 10, 10, part, 0, { spawn: () => { throw new Error('Worker'); }, here: () => assert.fail() }));
});

test('l’analyse attend que la photo entière soit libérée, et la case essaie les morceaux avant le fichier (PERF-06, PHO-04)', () => {
  const app = read('site/js/app.js'), body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  assert.match(body('keepFrame'), /await cut\?\.ready[\s\S]*st\.opening !== file[\s\S]*rateImage\(/);
  assert.match(body('closePhoto'), /cut\?\.stop\(\)/);
  assert.match(body('readCell'), /cropPieces\([\s\S]*cropPhoto\([\s\S]*cropPreview\(/);
  assert.doesNotMatch(read('site/js/pieces.js') + read('site/js/reducer.js'), /indexedDB|caches|localStorage/);
});

test('chaque raison a son message (UX-05)', () => {
  assert.deepEqual(Object.keys(FR.errors).sort(), ['analysis', 'large', 'photo', 'shape']);
});
