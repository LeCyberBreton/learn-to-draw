// Les images peintes de chaque sous-étape : traits nouveaux, gris posés, calcul par morceaux courts (ETA-09, NIV-07, PERF-05).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis } from '../../site/js/analysis.js';
import { finish } from '../../site/js/image.js';
import { TONE_COUNTS, lessonOf } from '../../site/js/levels.js';
import { LINE } from '../../site/js/outlines.js';
import { VIEWS, paintSteps, toneGreys } from '../../site/js/paint.js';
import { inTurns } from '../../site/js/runner.js';
import { BENCH } from './bench.mjs';

const NEW = '142,36,170', OLD = '120,112,106';
const W = 140, H = 40, WHITE = new Uint8ClampedArray(W * H * 4).fill(255);
/** Une image blanche et ses traits : une ligne verticale par rang de `LINE`, tous les 20 pixels. */
const ranks = Object.values(LINE), lines = new Uint8Array(W * H);
ranks.forEach((rank, k) => { for (let y = 0; y < H; y++) lines[y * W + 10 + 20 * k] = rank; });
const GUIDES = { points: new Float32Array(0), ends: new Uint32Array(0), dots: new Float32Array(2) };
const zones = new Uint8Array(W * H);
const image = drawing => ({ w: W, h: H, rgba: WHITE, mm: 1, tones: 5, colored: false, drawing });
const at = ({ data }, x, y) => data.slice(4 * (y * W + x), 4 * (y * W + x) + 3).join();

/** Les traits nouveaux et déjà posés d'une sous-étape, par rang. */
function shown(id, drawing) {
  const found = { lines, guides: GUIDES, forms: zones, layers: { coarse: zones, tones: zones, texture: new Uint8Array(W * H).fill(255), ...GUIDES } };
  const painted = finish(paintSteps({ id }, image(drawing), found)), names = Object.keys(LINE);
  const of = color => names.filter((_, k) => at(painted, 10 + 20 * k, 20) === color).sort();
  names.forEach((_, k) => { // un trait nouveau est aussi plus épais
    if (at(painted, 10 + 20 * k, 20) === NEW) assert.equal(at(painted, 11 + 20 * k, 20), NEW, id);
    else assert.notEqual(at(painted, 11 + 20 * k, 20), OLD, id);
  });
  return { fresh: of(NEW), laid: of(OLD), over: painted.over };
}

test('les traits nouveaux ressortent par leur couleur et leur épaisseur (ETA-09)', () => {
  // Une photo : les bords droits attendent l'étape 2.
  assert.deepEqual(shown('contours', false).fresh, ['border', 'ink', 'mass', 'surface']);
  assert.deepEqual(shown('contours', false).laid, []);
  assert.deepEqual(shown('traits', false).fresh, ['near', 'straight']);
  assert.ok(shown('traits', false).laid.includes('mass'));
  assert.deepEqual(shown('carte', false).fresh, []);
  // Un dessin : l'encrage à l'étape 2, ses petits traits à l'étape 4 seulement (ANA-19).
  assert.deepEqual(shown('contours', true).fresh, ['border', 'mass', 'straight']);
  assert.deepEqual(shown('encrage', true).fresh, ['border', 'ink', 'near', 'straight', 'surface']);
  assert.deepEqual(shown('encrage', true).laid, ['mass']);
  assert.deepEqual(shown('petits', true).fresh, ['small']);
  for (const id of ['contours', 'traits', 'encrage', 'carte', 'dessin']) {
    const { fresh, laid } = shown(id, true);
    assert.ok(![...fresh, ...laid].includes('small'), id);
  }
  // Les repères : à relier et numérotés pour le parcours court, en pointillé sous les formes.
  assert.equal(shown('points', false).over.numbered, true);
  assert.deepEqual([shown('contours', false).over.dashed, shown('contours', false).over.dots.length], [true, 0]);
});

test('chaque sous-étape se peint, avec les gris de l’échelle là où les tons se posent (NIV-07, ETA-07)', () => {
  const bench = BENCH.S03(), mm = Math.max(bench.w, bench.h) / 277;
  for (const [short, drawing] of [[false, false], [false, true], [true, false]]) for (const count of short ? [3] : TONE_COUNTS) {
    const analysis = createAnalysis({ ...bench, levels: count, mm, colored: short, drawing }), found = analysis.result(3);
    const shot = { ...bench, mm, tones: count, colored: short, drawing };
    for (const sub of lessonOf(short, count, drawing)) {
      const needs = Object.fromEntries((VIEWS[sub.id] ?? []).map(name => [name, found[name]])); // rien d'autre n'est demandé
      const { data, spots } = finish(paintSteps(sub, shot, needs));
      assert.equal(data.length, bench.w * bench.h * 4);
      assert.ok(data.every((v, i) => i % 4 !== 3 || v === 255), `${sub.id} : opaque`);
      if (!sub.tone) continue;
      const greys = toneGreys(count);
      assert.ok(spots.length);
      for (const { x, y, tone } of spots) {
        assert.ok(tone <= sub.tone, 'seulement les gris déjà posés');
        const grey = data[4 * (y * bench.w + x)];
        assert.ok(grey === greys[tone] || grey === 120, `${sub.id} : ${grey} pour ${greys[tone]}`);
      }
    }
  }
});

test('« Photo » montre la photo, et la carte d’aide se masque (IMG-05, ETA-19)', () => {
  const rgba = Uint8ClampedArray.from({ length: W * H * 4 }, (_, i) => i % 4 === 3 ? 255 : i * 7);
  assert.deepEqual(finish(paintSteps({ id: 'photo' }, { ...image(false), rgba }, {})).data, rgba);
  const layers = { blend: new Uint8Array(W * H).fill(200), model: new Uint8Array(W * H).fill(90) };
  const colors = map => { const p = finish(paintSteps({ id: 'modeler' }, image(false), { layers }, map)); return new Set(Array.from({ length: W }, (_, x) => at(p, x, 20))); };
  assert.deepEqual([...colors(false)], ['90,90,90']);
  assert.ok(colors(true).has('31,95,191'), 'des rayures bleues où foncer');
});

test('chaque ajout ressort en couleur, et la carte masquée montre le résultat (ETA-19)', () => {
  // De gauche à droite : rien à faire, à foncer, à éclaircir.
  const third = values => new Uint8Array(W * H).map((_, i) => values[Math.min(2, Math.floor(i % W / 47))]);
  const cases = {
    taches: [{ model: third([200, 200, 200]), patches: third([200, 90, 200]) }, third([200, 90, 200])],
    details: [{ model: third([200, 200, 200]), patches: third([200, 200, 200]) }, third([200, 90, 200])],
    accents: [{ model: third([200, 60, 90]), patches: third([200, 60, 90]) }, third([200, 36, 220])]
  };
  for (const [id, [layers, target]] of Object.entries(cases)) {
    const seen = map => { const p = finish(paintSteps({ id }, image(false), { layers, target }, map)); return [0, 1, 2].map(k => new Set(Array.from({ length: 40 }, (_, x) => at(p, 47 * k + x + 2, 20)))); };
    const [none, darker, lighter] = seen(true);
    assert.ok(![...none].some(c => [NEW, '184,92,0'].includes(c)), id);
    assert.deepEqual([...darker], [NEW], id);
    assert.equal(lighter.has('184,92,0'), id === 'accents', id);
    if (id === 'accents') assert.equal(lighter.size, 2, 'des rayures, pas seulement une couleur');
    assert.deepEqual(seen(false).map(s => [...s]), [2, 49, 96].map(x => [Array(3).fill(target[20 * W + x]).join()]), id);
  }
});

test('la page répond entre deux tranches, et une vue remplacée s’arrête (PERF-05)', async () => {
  let time = 0, pauses = 0;
  const clock = () => time;
  function* work(turns) { for (let k = 0; k < turns; k++) { time += 3; yield; } return 'fini'; }
  const pause = async () => { pauses++; };
  assert.equal(await inTurns(work(9), () => true, { pause, clock }), 'fini');
  assert.equal(pauses, 3, 'une pause dès 8 ms de calcul');
  assert.equal(await inTurns(work(9), () => pauses < 5, { pause, clock }), null);
  // Aucun morceau ne traite toute l'image : même les plus longs calculs en ont plusieurs.
  const { w, h, rgba } = BENCH.S05(), found = createAnalysis({ w, h, rgba, mm: 4 }).result(3);
  for (const sub of lessonOf(false, 5)) {
    let count = 0;
    for (const steps = paintSteps(sub, { w, h, rgba, mm: 4, tones: 5, colored: false, drawing: false }, found); !steps.next().done;) count++;
    assert.ok(count >= w * h / (1 << 16), `${sub.id} : ${count}`);
  }
});
