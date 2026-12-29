// L'analyse dans un worker ou par tranches : même résultat, avancement, annulation, échec, mémoire
// (ANA-02, ANA-03, ANA-07, ANA-16, PERF-05, PLT-02).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { createAnalysis } from '../../site/js/analysis.js';
import { openAnalysis } from '../../site/js/runner.js';
import { BENCH } from './bench.mjs';
import { read } from './site_files.mjs';

/** Le vrai worker.js dans un fil de Node, avec les fonctions d'un worker de navigateur. */
function spawn() {
  const thread = new Worker(`
    const { parentPort, workerData } = require('node:worker_threads');
    globalThis.self = {
      addEventListener: (type, fn) => parentPort.on(type, data => fn({ data })),
      postMessage: (data, options) => parentPort.postMessage(data, options?.transfer)
    };
    import(workerData);`, { eval: true, workerData: new URL('../../site/js/worker.js', import.meta.url).href });
  return {
    addEventListener: (type, fn) => thread.on(type, data => fn({ data })),
    postMessage: data => thread.postMessage(data),
    terminate: () => thread.terminate()
  };
}

/** Un faux worker, prêt aussitôt s'il a de quoi répondre : `answer(message, reply, worker)` décide de ses réponses. */
function fakeWorker(answer) {
  const listeners = {};
  const send = (type, data) => queueMicrotask(() => listeners[type]?.({ data }));
  const worker = {
    ended: false, send,
    addEventListener: (type, fn) => { listeners[type] = fn; },
    postMessage: data => { answer(data, reply => send('message', reply), worker); },
    terminate: () => { worker.ended = true; }
  };
  if (answer) send('message', { ready: true });
  return worker;
}

const image = BENCH.S05();
const expected = createAnalysis(image).result(3);
const pause = () => new Promise(resolve => setImmediate(resolve));
/** Un navigateur sans worker, ou dont le worker refuse les modules. */
const WITHOUT = {
  'pas de worker': () => { throw new TypeError('Worker'); },
  'pas de modules dans les workers': () => { const w = fakeWorker(); w.send('error'); return w; },
  'image impossible à copier': () => fakeWorker(() => { throw new Error('mémoire'); })
};

test('dans un worker ou par tranches, le résultat est le même (ANA-02, PLT-02)', async () => {
  for (const [name, options] of [['worker', { spawn }], ...Object.entries(WITHOUT).map(([k, s]) => [k, { spawn: s, pause }])]) {
    const analysis = openAnalysis(image, options), parts = [];
    assert.deepEqual(await analysis.result(3, part => parts.push(part)), expected, name);
    assert.ok(parts.length > 20, `${name} : l’avancement est montré`);
    // Un autre détail se demande après coup ; ce qui est déjà calculé est gardé (ANA-17).
    assert.equal(analysis.peek('lines', 5), undefined, name);
    const [five, same] = await Promise.all([analysis.view('lines', 5), analysis.view('lines', 5)]);
    assert.deepEqual(five, createAnalysis(image).lines(5), name);
    assert.equal(five, same, `${name} : une seule demande`);
    assert.equal(analysis.peek('lines', 5), five, name);
    assert.deepEqual(analysis.peek('lines', 3), expected.lines, name);
    analysis.close();
  }
  assert.equal(image.rgba.length, image.w * image.h * 4, 'la page garde son image');
});

test('un worker sans demande s’arrête ; un autre reprend la suite, avec le même résultat (PERF-06)', async () => {
  for (const more of [{}, { drawing: true }]) {
    const workers = [], once = createAnalysis({ ...image, ...more });
    const analysis = openAnalysis({ ...image, ...more }, {
      rest: 0,
      spawn: () => {
        const worker = spawn(), { postMessage, terminate } = worker, seen = { images: [], ended: false };
        workers.push(seen);
        worker.postMessage = data => { if (data.image) seen.images.push(data.image.rgba); postMessage(data); };
        worker.terminate = () => { seen.ended = true; return terminate(); };
        return worker;
      }
    });
    const asleep = async () => { while (!workers.at(-1).ended) await new Promise(resolve => setTimeout(resolve, 5)); };
    await analysis.result(3, () => { });
    await asleep();
    assert.ok((await analysis.view('outline')).strokes.length);
    assert.ok((await analysis.view('scale')).mix);
    assert.equal(workers.length, 1, 'ce qu’il a rendu suffit pour ouvrir une case');
    assert.deepEqual(await analysis.view('lines', 5), once.lines(5));
    await asleep();
    assert.deepEqual(await analysis.view('layers', 3), once.layers(3));
    assert.equal(workers.length, 3);
    const { tones } = await analysis.view('layers', 3);
    assert.deepEqual(workers.slice(1).map(w => w.images), [[null], [null]], 'l’image n’est plus copiée');
    await asleep();
    analysis.close();
    assert.equal(tones.length, 0, 'la mémoire des vues est rendue tout de suite');
  }
});

test('la barre avance à chaque étape du calcul, sans reculer, jusqu’au bout (ANA-03)', () => {
  for (const name of ['S01', 'S03', 'S05']) for (const detail of [1, 5]) {
    const parts = [...createAnalysis(BENCH[name]()).steps('result', detail)];
    parts.forEach((part, i) => assert.ok(part >= 0 && part <= 1 + 1e-9 && (!i || part >= parts[i - 1] - 1e-9), `${name} : ${parts[i - 1]} puis ${part}`));
    assert.ok(Math.abs(parts.at(-1) - 1) < 1e-9);
    assert.ok(Math.max(...parts.map((part, i) => part - (parts[i - 1] ?? 0))) < 0.1, 'aucun grand saut');
  }
});

test('« Annuler » arrête le worker, même en plein calcul (ANA-03)', async () => {
  let worker;
  const analysis = openAnalysis(image, { spawn: () => (worker = fakeWorker((data, reply) => data.id && reply({ id: data.id, part: 0.1 }))) });
  let settled = false;
  await new Promise(resolve => { analysis.result(3, resolve).finally(() => { settled = true; }); });
  assert.equal(worker.ended, false);
  analysis.close();
  assert.equal(worker.ended, true);
  await pause();
  assert.equal(settled, false, 'ni résultat, ni échec');
});

test('« Annuler » arrête aussi le calcul par tranches, avant la suivante (ANA-03, PLT-02)', async () => {
  let slices = 0;
  const analysis = openAnalysis(image, { spawn: null, pause: () => { slices++; return pause(); } });
  await assert.rejects(analysis.result(3, () => { if (slices === 5) analysis.close(); }));
  assert.equal(slices, 6);
});

test('un échec est signalé, et la leçon peut calculer dans la page (ANA-07)', async () => {
  const broken = {
    'calcul raté': (data, reply) => data.id && reply({ id: data.id, failed: true }),
    'worker arrêté': (data, reply, w) => data.id && w.send('error')
  };
  for (const [name, answer] of Object.entries(broken)) {
    const analysis = openAnalysis(image, { spawn: () => fakeWorker(answer) });
    await assert.rejects(analysis.result(3, () => { }), undefined, name);
  }
  // Le vrai worker signale une image illisible, puis répond encore.
  const real = openAnalysis({ w: 10, h: 10, rgba: null }, { spawn });
  await assert.rejects(real.result(3, () => { }), /analysis/);
  await assert.rejects(real.view('forms'), /analysis/);
  real.close();
  const lesson = openAnalysis(image, { spawn: null, pause });
  assert.deepEqual(await lesson.view('tones'), expected.tones);
  // Une vue qui échoue n'empêche pas de demander la suivante.
  const sick = openAnalysis({ w: 10, h: 10, rgba: null }, { spawn: null, pause });
  for (let i = 0; i < 2; i++) await assert.rejects(sick.view('forms'));
  for (const name of ['autre', 'constructor']) assert.throws(() => createAnalysis(image).steps(name), /view/, name);
});

test('l’application propose une suite après un échec, et revient en arrière après « Annuler » (ANA-03, ANA-07)', () => {
  const app = read('site/js/app.js');
  const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  for (const name of ['rateImage', 'analyse']) assert.match(body(name), /catch[\s\S]*failAnalysis\(\)/, name);
  assert.match(body('failAnalysis'), /errorText\('analysis'[\s\S]*go\('s-echec'\)/);
  assert.match(body('leaveAnalysis'), /beforeAnalysis\([\s\S]*dropImage\(\);\s*go\(next\)[\s\S]*dropSource\(\)/);
  assert.match(body('dropImage'), /analysis\.close\(\)/);
  assert.match(body('dropSource'), /analysis\?\.close\(\)/);
  assert.match(body('skipAnalysis'), /spawn: null[\s\S]*startLesson\(\)[\s\S]*view\('target'\)/);
  for (const id of ['b-cancel', 'b-fail-crop', 'b-fail-photo', 'b-fail-go']) assert.ok(app.includes(`$('${id}').addEventListener`), id);
  assert.doesNotMatch(app, /createAnalysis/, 'la page ne calcule jamais d’un trait');
});

test('l’analyse garde au plus 6 images de travail en mémoire, et la page 2 (ANA-16)', () => {
  const script = fileURLToPath(new URL('memory.mjs', import.meta.url));
  for (const target of ['grey', 'colored', 'drawing']) {
    const { most, left } = JSON.parse(execFileSync(process.execPath, ['--expose-gc', '--single-threaded-gc', script, target], { encoding: 'utf8' }));
    assert.ok(most > 2 && most < 6.1, `${target} : ${most} images pendant le calcul`);
    assert.ok(left < 1.3, `${target} : il reste seulement les gris et une copie du rendu final au crayon : ${left} images`);
  }
});
