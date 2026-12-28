// Ouverture d'une photo : image de travail réduite et refus expliqués (PRJ-01, ANA-01, PERF-08).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { maxSide, openPhoto, refusal, workSize } from '../../site/js/photo.js';
import { FR } from '../../site/js/texts/fr.js';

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
  return { log, open: () => openPhoto({}, 1200, tools) };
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

test('chaque raison a son message (UX-05)', () => {
  assert.deepEqual(Object.keys(FR.errors).sort(), ['large', 'photo', 'shape']);
});
