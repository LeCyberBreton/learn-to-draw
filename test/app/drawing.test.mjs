// Le réglage « Dessin » : le choix, l'encrage et les tons des aplats (PRJ-19, ANA-19, ANA-20, ANA-21).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis } from '../../site/js/analysis.js';
import { finish, flatTones, greyOf, toneScale } from '../../site/js/image.js';
import { inkSteps } from '../../site/js/ink.js';
import { KINDS } from '../../site/js/levels.js';
import { LINE } from '../../site/js/outlines.js';
import { FR } from '../../site/js/texts/fr.js';
import { BENCH } from './bench.mjs';
import { read } from './site_files.mjs';

const W = 480, H = 360, MM = W / 277;
const app = read('site/js/app.js'), page = read('site/index.html');
const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];

/** Une image dont chaque pixel vient de `color(x, y)`. */
function picture(color, w = W, h = H) {
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) rgba.set([...color(i % w, Math.floor(i / w)), 255], i * 4);
  return { w, h, rgba, drawing: true };
}
/** Les traits d'encre d'une image, sans les surfaces. */
const inkOf = ({ w, h, rgba }) => finish(inkSteps({ w, h, colors: rgba.filter((_, i) => i % 4 < 3) }, MM)).strokes;
const points = ({ points: p }) => Array.from({ length: p.length / 2 }, (_, k) => [p[2 * k], p[2 * k + 1]]);
const length = stroke => points(stroke).reduce((sum, [x, y], k, all) => k ? sum + Math.hypot(x - all[k - 1][0], y - all[k - 1][1]) : 0, 0);
const PAPER = [250, 250, 250], INK = [20, 20, 20];
/** Un trait à moins de `r` pixels de ce point ? */
const near = (lines, x, y, r, ranks) => {
  for (let v = Math.round(y - r); v <= y + r; v++) for (let u = Math.round(x - r); u <= x + r; u++) if (ranks.includes(lines[v * W + u])) return true;
  return false;
};

test('une ligne fine donne un seul trait en son milieu, une tache large n’en donne pas (ANA-19)', () => {
  const [stroke, ...others] = inkOf(picture((x, y) => x > 60 && x < 400 && y >= 100 && y < 103 ? INK : PAPER));
  assert.equal(others.length, 0);
  assert.equal(stroke.kind, LINE.ink);
  assert.ok(length(stroke) > 325 && length(stroke) < 345, String(length(stroke)));
  for (const [, y] of points(stroke)) assert.ok(Math.abs(y - 101.5) < 0.6, String(y));
  assert.equal(inkOf(picture((x, y) => x > 60 && x < 400 && y >= 100 && y < 130 ? INK : PAPER)).length, 0, 'une tache');
  assert.equal(inkOf(picture((x, y) => x > 60 && x < 400 && y >= 100 && y < 103 ? [235, 235, 235] : PAPER)).length, 0, 'trop pâle');
  assert.equal(inkOf(picture((x, y) => x > 60 && x < 400 && y >= 100 && y < 103 ? PAPER : INK)).length, 0, 'une ligne claire');
});

test('deux lignes qui se croisent restent deux traits, et une boucle un seul (ANA-19)', () => {
  const cross = inkOf(picture((x, y) => (x > 60 && x < 400 && y >= 100 && y < 103) || (y > 20 && y < 300 && x >= 200 && x < 203) ? INK : PAPER));
  assert.deepEqual(cross.map(s => Math.round(length(s) / 20)).sort((a, b) => a - b), [14, 17]);
  const ring = inkOf(picture((x, y) => Math.abs(Math.hypot(x - 240, y - 180) - 90) < 1.5 ? INK : PAPER));
  assert.equal(ring.length, 1);
  assert.ok(Math.abs(length(ring[0]) - 2 * Math.PI * 90) < 20, String(length(ring[0])));
});

test('les petits traits attendent l’étape 4, et la poussière est retirée (ANA-19, ANA-21)', () => {
  const dash = mm => inkOf(picture((x, y) => x >= 100 && x < 100 + mm * MM && y >= 100 && y < 102 ? INK : PAPER)).map(s => s.kind);
  assert.deepEqual([1.5, 8, 30].map(dash), [[], [LINE.small], [LINE.ink]]);
});

test('S15 : les lignes et la limite sans ligne sont suivies, une seule fois chacune (ANA-19)', () => {
  const lines = createAnalysis({ ...BENCH.S15(), drawing: true }).lines(3), inked = [LINE.ink, LINE.border];
  // Le disque, le triangle et le cadre, puis la limite entre les deux aplats.
  for (const a of [0, 1, 2, 3, 4, 5]) assert.ok(near(lines, 120 + 61.5 * Math.cos(a), 100 + 61.5 * Math.sin(a), 3, inked), `disque, ${a}`);
  for (const [x, y] of [[37, 260], [442, 260], [140, 198], [340, 321], [340, 171]]) assert.ok(near(lines, x, y, 4, inked), `${x}, ${y}`);
  for (const y of [220, 260, 300]) assert.ok(near(lines, 240, y, 2, [LINE.mass, LINE.surface]), `limite, ${y}`);
  assert.ok(lines.every(rank => rank !== LINE.straight), 'aucun bord droit de photo (ANA-18)');
  // En travers de chaque ligne, un seul trait.
  const strokes = (from, step, n) => { let count = 0; for (let k = 0, on = 0; k < n; k++) { const now = lines[from + k * step] ? 1 : 0; if (now && !on) count++; on = now; } return count; };
  assert.equal(strokes(100 * W + 40, 1, 80), 1, 'le bord du disque');
  assert.equal(strokes(180 * W + 340, W, 60), 1, 'le bord du cadre');
});

test('plus de détails ne retire jamais un trait d’encre (ANA-13, ANA-19)', () => {
  for (const name of ['S05', 'S15']) {
    const analysis = createAnalysis({ ...BENCH[name](), drawing: true }), views = [1, 2, 3, 4, 5].map(d => analysis.lines(d));
    for (let d = 1; d < 5; d++) assert.ok(views[d].every((rank, i) => rank || !views[d - 1][i]), `${name} : de ${d} à ${d + 1}`);
  }
});

test('un seul ton par aplat, le plus proche de sa clarté, même avec du bruit (ANA-20)', () => {
  const image = BENCH.S15(), { w } = image, tones = createAnalysis({ ...image, drawing: true }).tones();
  const flat = (x0, y0, x1, y1) => { const found = new Set(); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) found.add(tones[y * w + x]); return found.size; };
  assert.deepEqual([flat(48, 208, 232, 312), flat(248, 208, 432, 312), flat(90, 70, 150, 130), flat(320, 110, 360, 160)], [1, 1, 1, 1]);

  // Un aplat dont la clarté est juste entre deux tons, avec un peu de bruit : coupé pour une photo sans ce soin, entier ici.
  for (const count of [3, 4, 5]) {
    const scale = toneScale(count);
    for (let k = 1; k < count; k++) {
      const middle = (scale[k - 1] + scale[k]) / 2;
      const noisy = new Float32Array(4000).map((_, i) => greyOf(middle + 2 * ((i * 7919 % 101) / 50 - 1)));
      assert.equal(new Set(flatTones(noisy, count)).size, 1, `${count} tons, entre ${k} et ${k + 1}`);
    }
    // Loin d'une limite, le ton est celui de la clarté réelle : ni ombre éclaircie, ni contraste ajouté.
    scale.forEach((light, k) => assert.deepEqual([...new Set(flatTones(new Float32Array(100).fill(greyOf(light)), count))], [k]));
  }
  // Un dégradé n'est pas un aplat : il garde tous ses tons.
  assert.equal(new Set(flatTones(new Float32Array(25600).map((_, i) => i % 256), 5)).size, 5);
});

test('une photo ne change pas : ni encre, ni aplats, et ses paliers restent (PRJ-19)', () => {
  const image = BENCH.S15(), photo = createAnalysis(image).result(3), drawing = createAnalysis({ ...image, drawing: true }).result(3);
  assert.ok(photo.lines.every(rank => rank <= LINE.straight));
  assert.deepEqual([photo.drawing, drawing.drawing], [false, true]);
  assert.deepEqual(Object.keys(photo.layers).filter(k => !(k in drawing.layers)), ['blend', 'model', 'patches']);
  assert.deepEqual(Object.keys(drawing.layers).filter(k => !(k in photo.layers)), ['texture']);
  // Le modèle, les grandes formes et les repères sont les mêmes : seuls les traits et les tons changent.
  for (const view of ['target', 'forms', 'guides']) assert.deepEqual(drawing[view], photo[view], view);
});

test('une image limite lue comme un dessin ne provoque pas d’erreur, et le calcul est toujours le même (ANA-04, ANA-07)', () => {
  for (const name of ['S11_white', 'S11_black', 'S11_dot', 'S11_strip', 'S02', 'S04']) {
    for (const colored of [false, true]) assert.doesNotThrow(() => createAnalysis({ ...BENCH[name](), drawing: true, colored }).result(3), name);
  }
  assert.doesNotMatch(read('site/js/ink.js'), /Math\.random|crypto|Date\b|performance/);
  const [a, b] = [0, 1].map(() => createAnalysis({ ...BENCH.S05(), drawing: true }).result(3));
  assert.deepEqual(a, b);
});

test('« Photo » est le choix d’office, avant l’import, et vaut pour tout le projet (PRJ-19)', () => {
  assert.deepEqual(KINDS, ['photo', 'dessin']);
  assert.deepEqual(Object.keys(FR.kinds), KINDS);
  assert.match(page.match(/<section id="s-photo"[\s\S]*?<\/section>/)[0], /id="c-kind"[\s\S]*id="f-photo"/);
  assert.match(app, /kind: 'photo',/);
  assert.match(body('newProject'), /\[st\.kind\] = KINDS/);
  for (const id of ['b-project', 'b-new']) assert.match(app, new RegExp(`\\$\\('${id}'\\)\\.addEventListener\\('click', newProject\\)`));
  assert.match(body('keepFrame'), /rateImage\([^\n]*drawing: st\.kind === 'dessin' \}\)/);
  assert.match(app, /sampleCanvas\(\)[\s\S]{0,120}drawing: false \}\)/, 'l’image d’exemple reste une photo');
  assert.match(body('startLesson') + body('countTones'), /img\.drawing\)[\s\S]*img\.drawing\)/);
  assert.doesNotMatch(body('saveProfile'), /kind|drawing/, 'le choix n’est pas gardé');
});
