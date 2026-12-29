// Les traits : surfaces par la couleur et la texture, deux niveaux, bords droits, tri (ANA-12, ANA-13, ANA-18, ANA-21).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis } from '../../site/js/analysis.js';
import { finish } from '../../site/js/image.js';
import { LINE, drawLines, outlineSteps, shrinkColors } from '../../site/js/outlines.js';
import { TUNING } from '../../site/js/tuning.js';
import { BENCH } from './bench.mjs';

const W = 480, H = 360, MM = W / 277;
const DETAILS = [1, 2, 3, 4, 5];
const SKY = [190, 210, 235], LEAF = [60, 100, 40];

/** Une image dont chaque pixel vient de `color(x, y)`. */
function picture(color, w = W, h = H) {
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) rgba.set([...color(i % w, Math.floor(i / w)), 255], i * 4);
  return { w, h, rgba };
}

/** Une valeur de 0 à 1 par case, toujours la même et sans motif régulier. */
const scatter = (x, y) => { let v = Math.imul(x * 73856093 ^ y * 19349663, 0x5bd1e995); v ^= v >>> 13; return (Math.imul(v, 0x5bd1e995) >>> 0) / 2 ** 32; };
/** Des feuilles de 4 pixels, claires et foncées. */
const leaves = (x, y) => LEAF.map(v => v + 90 * (scatter(x >> 2, y >> 2) - 0.5));

const outline = image => {
  const grid = shrinkColors(image);
  return finish(outlineSteps(grid, grid.w / image.w * Math.max(image.w, image.h) / 277));
};
const points = ({ points: p }) => Array.from({ length: p.length / 2 }, (_, k) => [p[2 * k], p[2 * k + 1]]);
const length = stroke => points(stroke).reduce((sum, [x, y], k, all) => k ? sum + Math.hypot(x - all[k - 1][0], y - all[k - 1][1]) : 0, 0);
const total = strokes => strokes.reduce((sum, s) => sum + length(s), 0);
const upTo = ({ strokes }, detail) => strokes.filter(s => s.detail <= detail);
/** La distance entre un point et la droite qui passe par `a` et `b`. */
const away = ([x, y], [ax, ay], [bx, by]) => Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)) / Math.hypot(bx - ax, by - ay);

test('deux couleurs de même clarté sont séparées, à tous les détails (ANA-12, S14)', () => {
  const found = outline(BENCH.S14());
  assert.equal(found.strokes.length, 1);
  assert.equal(found.strokes[0].detail, 1);
  assert.ok(points(found.strokes[0]).every(([x]) => Math.abs(x - W / 2) <= 1));
  assert.ok(length(found.strokes[0]) > 0.98 * H);
});

test('un feuillage donne sa limite avec le ciel, pas une nuée de petits traits (ANA-12)', () => {
  const found = outline(picture((x, y) => y < 150 ? SKY : leaves(x, y)));
  assert.ok(total(upTo(found, 1)) > 0.9 * W, 'la limite');
  assert.ok(total(upTo(found, 4)) < 1.1 * W, `rien d’autre jusqu’au détail 4 : ${total(upTo(found, 4))}`);
  assert.ok(total(found.strokes) < 5 * W, `quelques surfaces au détail 5 : ${total(found.strokes)}`);
  for (const s of upTo(found, 1)) for (const [, y] of points(s)) assert.ok(Math.abs(y - 150) < 3 * MM, String(y));
});

test('deux surfaces de même couleur moyenne se séparent par leur texture (ANA-12)', () => {
  const gravel = (x, y) => { const v = scatter(x >> 1, y >> 1); return v < 0.35 ? 20 : v < 0.7 ? 236 : 128; };
  const found = outline(picture((x, y) => { const v = x < 240 ? 128 : gravel(x, y); return [v, v, v]; }));
  assert.ok(total(upTo(found, 3)) > 0.8 * H);
  // Une texture se mesure sur un voisinage : sa limite est un peu moins précise que celle d'une couleur.
  const off = upTo(found, 3).flatMap(points).map(([x]) => Math.abs(x - 240));
  assert.ok(off.reduce((a, b) => a + b, 0) / off.length < 4 * MM, 'en moyenne');
  assert.ok(Math.max(...off) < 8 * MM, 'au plus');
});

test('un dégradé, un écart invisible, un damier fin et du bruit ne donnent aucun trait (ANA-12, ANA-21)', () => {
  const faint = picture(x => { const v = x < 5 ? 0 : x > W - 6 ? 255 : x < 240 ? 120 : 126; return [v, v, v]; });
  assert.ok(outline(faint).strokes.every(s => points(s).every(([x]) => x < 20 || x > W - 20)), 'écart invisible');
  for (const name of ['S01', 'S02', 'S04', 'S11_white', 'S11_black', 'S11_dot']) assert.equal(outline(BENCH[name]()).strokes.length, 0, name);
});

test('plus de détails ne retire jamais un trait, et les masses restent les mêmes (ANA-13)', () => {
  for (const name of ['S05', 'S13', 'S15']) {
    const image = BENCH[name](), analysis = createAnalysis(image), views = DETAILS.map(d => analysis.lines(d));
    assert.ok(views[0].some(Boolean), `${name} : des traits dès le détail 1`);
    assert.ok(views[0].every(rank => rank !== LINE.surface), `${name} : au détail 1, les masses et les bords droits seulement`);
    for (let d = 1; d < 5; d++) {
      assert.ok(views[d].every((rank, i) => rank || !views[d - 1][i]), `${name} : de ${d} à ${d + 1}`);
      assert.ok(views[d].every((rank, i) => (rank === LINE.mass) === (views[0][i] === LINE.mass)), `${name} : les masses au détail ${d + 1}`);
    }
  }
  const [least, most] = [1, 5].map(d => total(upTo(outline(BENCH.S05()), d)));
  assert.ok(most > 2 * least, 'le curseur sert à quelque chose');
});

test('la longueur des traits tient dans le budget de chaque détail (ANA-13)', () => {
  const found = outline(BENCH.S05()), { budget, extra } = TUNING.lines;
  for (const d of DETAILS) assert.ok(total(upTo(found, d)) <= (budget[d - 1] + extra[d - 1]) * W * 1.001, `détail ${d}`);
});

test('un bord droit et penché est tracé droit, un cercle ne l’est pas (ANA-18)', () => {
  // Un toit : une pente de 1 sur 3, d'un bord à l'autre.
  const roof = outline(picture((x, y) => y < 100 + x / 3 ? SKY : [120, 60, 50]));
  const path = points(roof.strokes[0]).filter(([x]) => x > 15 && x < W - 15);
  assert.equal(roof.strokes.length, 1);
  for (const p of path) {
    assert.ok(away(p, path[0], path.at(-1)) < 0.2, `droit : ${p}`);
    assert.ok(away(p, [0, 100], [300, 200]) < 1, `à sa place : ${p}`);
  }
  assert.ok(outline(BENCH.S03()).strokes.every(s => s.kind !== LINE.straight));
});

test('un poteau trop fin pour être une surface donne un seul trait droit (ANA-18, ANA-21)', () => {
  const found = outline(picture((x, y) => y > 60 && x >= 200 && x < 203 ? [40, 40, 40] : SKY));
  assert.equal(found.strokes.length, 1);
  const [post] = found.strokes, [[ax, ay], [bx, by]] = points(post);
  assert.equal(post.kind, LINE.straight);
  assert.ok(Math.abs(ax - 201.5) < 3 && Math.abs(ax - bx) < 0.5 && Math.abs(by - ay) > 280);
});

test('deux bords à moins de 3 mm ne font qu’un trait, à plus de 3 mm ils en font deux (ANA-21)', () => {
  const strip = mm => outline(picture((x, y) => y < 180 ? SKY : y < 180 + mm * MM ? [30, 30, 30] : [150, 90, 60]));
  assert.equal(strip(2).strokes.length, 1);
  assert.equal(strip(6).strokes.length, 2);
});

test('une limite qui bute contre une autre ne la déforme pas (ANA-21)', () => {
  // Un disque posé sur une ligne d'horizon.
  const found = outline(picture((x, y) => (x - 240) ** 2 + (y - 180) ** 2 < 90 ** 2 ? [200, 80, 80] : y < 180 ? SKY : LEAF));
  const round = found.strokes.flatMap(points).filter(([x]) => Math.abs(x - 240) < 85);
  assert.ok(round.length > 300);
  for (const [x, y] of round) assert.ok(Math.abs(Math.hypot(x - 240, y - 180) - 90) < 1.5, `${x}, ${y}`);
  const ends = found.strokes.flatMap(points).filter(([, y]) => Math.abs(y - 180) < 12).map(([x]) => Math.abs(x - 240));
  assert.ok(Math.min(...ends) > 87.5, 'pas de pli vers le centre');
});

test('les dentelures sont lissées, les petits traits isolés sont retirés (ANA-21)', () => {
  const teeth = outline(picture((x, y) => y < 180 + 3 * ((x >> 2) % 2) + 40 * Math.sin(x / 60) ? SKY : [120, 60, 50]));
  const smooth = outline(picture((x, y) => y < 181.5 + 40 * Math.sin(x / 60) ? SKY : [120, 60, 50]));
  assert.ok(total(teeth.strokes) < 1.05 * total(smooth.strokes));
  const dashes = outline(picture((x, y) => x % 60 < 12 && y % 50 < 2 ? [40, 40, 40] : SKY));
  assert.equal(dashes.strokes.length, 0);
});

test('une petite image, ou une image très allongée, est analysée sans erreur (ANA-07)', () => {
  for (const [w, h] of [[1, 1], [2, 40], [3, 3], [1200, 1], [1000, 60]]) {
    const image = picture(x => x < w / 2 ? SKY : LEAF, w, h);
    assert.doesNotThrow(() => createAnalysis(image).lines(3), `${w} × ${h}`);
  }
});

test('à deux tailles, la même image donne les mêmes traits (ANA-01)', () => {
  const shape = s => (x, y) => (x / s - 240) ** 2 + (y / s - 180) ** 2 < 100 ** 2 ? [200, 80, 80] : SKY;
  const [small, large] = [1, 2.5].map(s => { const image = picture(shape(s), W * s, H * s); return drawLines(outline(image), image.w, image.h, 3); });
  const covered = a => a.reduce((n, rank) => n + (rank ? 1 : 0), 0) / a.length;
  assert.ok(Math.abs(covered(small) - covered(large)) < 0.35 * covered(large));
  for (const [x, y] of [[140, 180], [340, 180], [240, 80], [240, 280]]) assert.ok(large[Math.round(y * 2.5) * W * 2.5 + Math.round(x * 2.5)], `${x}, ${y}`);
});

test('un autre détail ne refait pas la recherche, même après `release()` (ANA-17)', () => {
  const analysis = createAnalysis(BENCH.S13());
  analysis.result(3);
  analysis.release();
  assert.equal([...analysis.steps('lines', 4)].length, 0, 'aucun morceau de calcul');
});
