// Le rendu final : un modèle faisable au crayon, proche de la photo, et montré à côté de chaque étape (IMG-11 à IMG-14).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalysis, prepareGreys } from '../../site/js/analysis.js';
import { laidScale, lightness } from '../../site/js/image.js';
import { HELP, added, detailGreys } from '../../site/js/layers.js';
import { AGES, COURSES, TONE_COUNTS, courseOf, lessonOf } from '../../site/js/levels.js';
import { FR } from '../../site/js/texts/fr.js';
import { pick } from '../../site/js/texts.js';
import { crayon, pencil } from '../../site/js/target.js';
import { TUNING } from '../../site/js/tuning.js';
import { BENCH } from './bench.mjs';
import { read } from './site_files.mjs';

/** Le trait de crayon de l'exigence, en mm. */
const PEN = 0.7;
/** Sans le grain des hachures, pour mesurer le dessin seul. */
const SMOOTH = { ...TUNING, target: { ...TUNING.target, grain: 0, paper: 0 } };
const range = a => a.reduce((most, v) => Math.max(most, v), 0) - a.reduce((least, v) => Math.min(least, v), 255);
/** Des gris en RGBA. */
const rgba = greys => new Uint8ClampedArray(greys.length * 4).map((_, i) => i % 4 === 3 ? 255 : greys[i >> 2]);

/** Les images où le dessin a un sens : ni unies, ni refusées. */
const DRAWN = ['S01', 'S02', 'S03', 'S04', 'S05', 'S13', 'S14', 'S15'];
/** Un damier de 2 mm et du bruit : ces textures sont plus fines que la plus petite tache à tracer (3 mm, ANA-11). */
const TOO_FINE = ['S02', 'S04'];

test('le rendu garde les clairs et les foncés de l’image (IMG-11)', () => {
  // La corrélation avec les gris préparés, qui séparent les couleurs de même clarté (ANA-09) : 1 pour une copie, 0 sans rapport.
  for (const name of DRAWN.filter(n => !TOO_FINE.includes(n))) {
    const image = BENCH[name](), n = image.w * image.h, a = prepareGreys(image).map(lightness), b = Float32Array.from(createAnalysis(image).target(), lightness);
    const mean = v => v.reduce((s, x) => s + x, 0) / n, ma = mean(a), mb = mean(b);
    let ab = 0, aa = 0, bb = 0;
    for (let i = 0; i < n; i++) { ab += (a[i] - ma) * (b[i] - mb); aa += (a[i] - ma) ** 2; bb += (b[i] - mb) ** 2; }
    assert.ok(ab / Math.sqrt(aa * bb) > 0.9, `${name} : ${ab / Math.sqrt(aa * bb)}`);
  }
});

test('le papier blanc reste sans grain, et le noir reste celui d’un crayon (IMG-11)', () => {
  const white = createAnalysis(BENCH.S11_white()).target(), black = createAnalysis(BENCH.S11_black()).target();
  assert.equal(range(white), 0);
  assert.ok(Math.abs(lightness(white[0]) - TUNING.tones.lightest) < 0.5);
  assert.ok(range(black) > 5, 'les hachures se voient');
  assert.ok(black.every(v => lightness(v) < TUNING.tones.darkest + TUNING.target.grain + 0.5));
});

test('pour les enfants, le rendu est en couleurs, comme leur dernière étape (IMG-11)', () => {
  for (const age of Object.keys(AGES)) for (const course of COURSES) {
    const { short, tones } = courseOf(age, course);
    assert.equal(lessonOf(short, tones).at(-1).step === 'couleurs', short, age);
  }
  assert.match(read('site/js/app.js'), /short: colored \} = courseOf\(st\.age, st\.course\)/);
  const image = BENCH.S15(), { w, h } = image, target = createAnalysis({ ...image, colored: true }).target();
  assert.equal(target.length, w * h * 3);
  assert.equal(createAnalysis(image).target().length, w * h);
  // Au milieu de l'aplat rouge et de l'aplat bleu : la même couleur, un peu éclaircie par le papier.
  for (const [x, y] of [[120, 100], [340, 260]]) for (let c = 0; c < 3; c++) {
    const real = image.rgba[(y * w + x) * 4 + c], drawn = target[(y * w + x) * 3 + c];
    assert.ok(drawn >= real - 1 && drawn <= real + (255 - real) * TUNING.target.paper + 1, `${x}, ${y} : ${real} puis ${drawn}`);
  }
});

test('avant l’étape 5, au plus 5 % de la page reste à éclaircir (IMG-13)', () => {
  // À éclaircir : un écart de clarté de 5 au moins, sur 100. En dessous, il se voit à peine.
  for (const name of DRAWN.filter(n => !TOO_FINE.includes(n))) {
    const analysis = createAnalysis(BENCH[name]()), light = Array.from(analysis.target(), lightness);
    for (const count of TONE_COUNTS) {
      const tones = analysis.tones(count), laid = laidScale(count);
      const share = 100 * light.filter((v, i) => v >= laid[tones[i]] + 5).length / light.length;
      assert.ok(share <= 5, `${name}, ${count} tons : ${share.toFixed(1)} %`);
    }
  }
});

test('aux accents (5e), au plus 5 % de la page se rouvre à la gomme (IMG-13)', () => {
  for (const name of DRAWN.filter(n => !TOO_FINE.includes(n))) {
    const analysis = createAnalysis(BENCH[name]()), target = analysis.target();
    for (const count of TONE_COUNTS) {
      const marks = added(detailGreys(analysis.layers(count).patches, target), target);
      const share = 100 * marks.filter(mark => mark === HELP.lighten).length / marks.length;
      assert.ok(share <= 5, `${name}, ${count} tons : ${share.toFixed(1)} %`);
    }
  }
});

test('un détail plus fin qu’un trait de crayon disparaît, un détail plus large reste (IMG-14)', () => {
  // Des bandes noires et blanches sur une feuille où 1 mm fait 8 pixels.
  const mm = 8, w = 320, h = 40;
  const stripes = size => new Float32Array(w * h).map((_, i) => Math.floor((i % w) / (size * mm)) % 2 ? 255 : 0);
  const drawings = { gris: g => pencil(g, w, h, mm, SMOOTH), couleurs: g => crayon(rgba(g), w, h, mm, SMOOTH) };
  for (const [name, draw] of Object.entries(drawings)) {
    const width = name === 'gris' ? w : w * 3;
    const middle = size => { const out = draw(stripes(size)); return out.subarray(20 * width + width / 4, 20 * width + width * 3 / 4); };
    assert.ok(range(middle(0.25)) < 12, `${name}, 0,25 mm : ${range(middle(0.25))}`);
    assert.ok(range(middle(2)) > 200, `${name}, 2 mm : ${range(middle(2))}`);
  }
});

test('le plus petit point est aussi large qu’un trait de crayon, sur toute feuille (IMG-14)', () => {
  const w = 81, h = 81;
  for (const mm of [3, 4.3, 5.8, 8]) {
    const dot = new Uint8ClampedArray(w * h * 4).fill(255);
    const at = 40 * w + 40;
    dot.set([0, 0, 0], at * 4);
    const row = crayon(dot, w, h, mm, SMOOTH).filter((_, i) => i % 3 === 0).subarray(40 * w, 41 * w), half = (255 + row[40]) / 2;
    assert.ok(row[40] < 253, 'le point se voit encore');
    // La largeur à mi-hauteur, entre deux pixels par une droite.
    let k = 40;
    while (row[k + 1] < half) k++;
    const width = 2 * (k - 40 + (half - row[k]) / (row[k + 1] - row[k]));
    assert.ok(width >= PEN * mm * 0.93, `${mm} px par mm : ${width} px`);
  }
});

test('les hachures ne sont pas plus fines qu’un trait de crayon (IMG-14)', () => {
  const w = 400, h = 400, mm = 8, black = pencil(new Float32Array(w * h), w, h, mm);
  // En travers des hachures, d'un creux au suivant : un trait et un vide.
  const across = Array.from({ length: 380 }, (_, k) => black[(390 - k) * w + 10 + k]);
  const mean = across.reduce((s, v) => s + v, 0) / across.length;
  const crossings = across.filter((v, k) => k && (v > mean) !== (across[k - 1] > mean)).length;
  assert.ok(crossings > 5, 'des hachures');
  assert.ok(across.length * Math.SQRT2 / crossings >= PEN * mm, `${across.length * Math.SQRT2 / crossings} px`);
});

test('le même calcul donne le même rendu, sans hasard ni horloge (ANA-04)', () => {
  assert.doesNotMatch(read('site/js/target.js'), /Math\.random|crypto|Date\b|performance/);
  const image = { ...BENCH.S05(), colored: true };
  assert.deepEqual(createAnalysis(image).target(), createAnalysis(image).target());
});

test('le texte présente un modèle, pas un résultat promis, à chaque âge (IMG-12)', () => {
  for (const age of Object.keys(AGES)) {
    const shown = pick(FR.ui.goalText, age);
    assert.match(shown, /modèle/, age);
    assert.match(shown, /(?:ton|votre) dessin (?:sera différent|aura son propre)/i, age);
    if (age !== 'enfant') assert.match(shown, /pas le résultat promis/, age);
  }
});

test('le rendu s’affiche avant la première étape, puis à côté de chacune, et s’agrandit (IMG-11)', () => {
  const page = read('site/index.html'), app = read('site/js/app.js');
  const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
  const screen = id => page.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))[0];
  assert.match(screen('s-modele'), /data-t="goalText"[\s\S]*id="goal-cv"[\s\S]*id="b-goal-go"/);
  assert.match(body('analyse'), /paintGoal\([\s\S]*go\('s-modele'\);\s+draw\(\)/);
  assert.match(app, /\$\('b-goal-go'\)\.addEventListener\('click', [^\n]*startLesson\(\)/);
  assert.match(screen('s-lecon'), /id="goal-small"[\s\S]*id="b-goal-big"/);
  assert.doesNotMatch(body('renderStep'), /goal/, 'aucune sous-étape ne le cache');
  assert.match(app, /\$\('b-goal-big'\)[^\n]*showModal\(\); draw\(\)/);
  assert.match(body('dropImage'), /\.\.\.Object\.values\(sheets\)[^\n]*sheet-cv[^\n]*goal-cv[^\n]*cv\.width = 0/, 'il est libéré avec la photo');
});
