// Le guide de crayons : les sept duretés, le crayon de chaque gris, un seul crayon, aucune marque (NIV-08, NIV-14, NIV-15).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { AGES, PENCILS, TONE_COUNTS, courseOf, hasOnePencil, lessonOf, pencilsOf, shadeOf, usesPencils } from '../../site/js/levels.js';
import { pencilText, shadeText, stepTexts } from '../../site/js/texts.js';
import { FR } from '../../site/js/texts/fr.js';
import { read } from './site_files.mjs';

const app = read('site/js/app.js'), page = read('site/index.html');
const body = name => app.match(new RegExp(`function ${name}\\([\\s\\S]*?\\n}`))[0];
const screen = id => page.match(new RegExp(`<section id="${id}"[\\s\\S]*?</section>`))[0];
const ages = Object.keys(AGES);
/** Les nombres de tons qu'un âge peut rencontrer : les enfants en ont toujours 3. */
const counts = age => courseOf(age).short ? [3] : TONE_COUNTS;
/** Les tons à poser, sans le blanc du papier. */
const laid = tones => Array.from({ length: tones - 1 }, (_, k) => k + 1);

test('le guide présente les sept duretés, de 2H à 6B, avec leur usage à chaque âge (NIV-08)', () => {
  assert.deepEqual(PENCILS, ['2H', 'H', 'HB', 'B', '2B', '4B', '6B']);
  assert.deepEqual(Object.keys(FR.pencils).sort(), [...PENCILS].sort());
  for (const age of ages) assert.equal(new Set(PENCILS.map(p => pencilText(p, age))).size, 7, age);
  assert.deepEqual(ages.map(age => pencilsOf(age, false).join()), ['HB', 'HB,2B,4B', 'H,HB,2B,4B,6B', 'HB,2B,4B']);
});

test('chaque gris a un crayon conseillé à cet âge, jamais plus dur que celui d’avant (NIV-08)', () => {
  for (const age of ages.filter(a => !hasOnePencil(a))) for (const tones of TONE_COUNTS) {
    const shades = laid(tones).map(tone => shadeOf(age, tones, tone, false));
    shades.forEach(({ pencil, again }, k) => {
      assert.ok(pencilsOf(age, false).includes(pencil), `${age}/${tones} : ${pencil}`);
      const step = k ? PENCILS.indexOf(pencil) - PENCILS.indexOf(shades[k - 1].pencil) : 1;
      assert.ok(step >= 0);
      assert.equal(again, step === 0, 'le même crayon : il faut appuyer plus');
    });
  }
  assert.deepEqual(laid(5).map(tone => shadeOf('adulte', 5, tone, false).pencil), ['HB', '2B', '4B', '6B']);
  assert.equal(shadeText('ado', 5, 4, false), 'Garde le crayon 4B et appuie plus.');
});

test('le guide s’ouvre depuis les réglages et les étapes 3 à 5, et ramène d’où l’on vient (NIV-08)', () => {
  for (const id of ['s-reglages', 's-lecon']) assert.match(screen(id), /<button class="chip"[^>]* data-pencils>/, id);
  for (const tones of TONE_COUNTS) for (const drawing of [false, true]) {
    const lesson = lessonOf(false, tones, drawing);
    assert.deepEqual(lesson.filter(usesPencils), lesson.filter(s => s.n >= 3));
  }
  assert.ok(!lessonOf(true, 3).some(usesPencils), 'le parcours court finit en couleurs');
  assert.match(body('renderStep'), /\$\('b-pencils'\)\.hidden = !usesPencils\(now\(\)\)/);
  assert.match(body('openPencils'), /st\.pencilsFrom = st\.screen/);
  assert.match(body('closePencils'), /go\(st\.pencilsFrom\);[\s\S]*showTones\(\)/);
});

test('avec un seul crayon, chaque gris se dit en pression et en couches, pour 3, 4 et 5 tons (NIV-14)', () => {
  for (const age of ages) for (const tones of counts(age)) {
    const texts = laid(tones).map(tone => shadeText(age, tones, tone, true));
    assert.equal(new Set(texts).size, tones - 1, `${age}/${tones} : une consigne par gris`);
    for (const s of texts) {
      assert.match(s, /appu|effleur/i, s);
      assert.match(s, /couches?/, s);
      assert.doesNotMatch(s, /crayon|\d?[HB]\b/, s);
    }
  }
  assert.equal(shadeText('enfant', 3, 1, false), shadeText('enfant', 3, 1, true), 'les enfants n’ont qu’un crayon');
});

test('avec un seul crayon, aucune consigne n’en demande un autre (NIV-14)', () => {
  const asks = /crayon plus|(?:prends|prenez|garde|gardez) (?:un|le) crayon/i;
  assert.match('prenez un crayon plus gras', asks);
  for (const age of ages.filter(a => !courseOf(a).short)) for (const tones of TONE_COUNTS) for (const drawing of [false, true]) {
    const lesson = lessonOf(false, tones, drawing);
    lesson.forEach((sub, at) => {
      const { stuck, ...usual } = stepTexts(lesson, at, age, tones), { stuck: tips, ...rest } = stepTexts(lesson, at, age, tones, true);
      assert.deepEqual(rest, usual, 'seuls les conseils changent');
      assert.equal(tips.length, stuck.length, sub.id);
      for (const s of [...Object.values(rest).flat(), ...tips]) assert.doesNotMatch(s, asks, s);
    });
  }
});

test('« J’ai un seul crayon » est éteint d’office, gardé, et caché aux enfants (NIV-14)', () => {
  assert.match(screen('s-crayons'), /id="t-one" aria-pressed="false" data-t="pencilOne"/);
  assert.match(app, /\n {2}one: false,/);
  assert.match(body('loadProfile'), /st\.one = p\.one === true/);
  assert.match(body('saveProfile'), /one: st\.one/);
  assert.match(body('showTones'), /shadeText\(st\.age, tones, now\(\)\.tone, st\.one\)/);
  assert.match(body('fillPencils'), /\$\('t-one'\)\.hidden = hasOnePencil\(age\)/);
  assert.deepEqual(ages.filter(hasOnePencil), ['enfant']);
});

test('le guide ne nomme que des duretés, sans marque ni magasin (NIV-15)', () => {
  // Un nom propre serait un mot à majuscule au milieu d'une phrase.
  const names = s => (s.match(/(?<=[\p{Ll}\d,;:] )\p{Lu}[\p{L}-]*/gu) ?? []).filter(w => !/^H?B?$/.test(w));
  assert.deepEqual(names('Prenez un crayon Exemple.'), ['Exemple']);
  const guide = Object.entries(FR.ui).filter(([k]) => k.startsWith('pencil')).map(([, v]) => v);
  const texts = [...guide, ...Object.values(FR.pencils), ...Object.values(FR.touches)].flatMap(v => typeof v === 'string' ? [v] : Object.values(v));
  assert.ok(texts.length > 40);
  for (const s of texts) {
    assert.deepEqual(names(s), [], s);
    assert.doesNotMatch(s, /marque de|achet|magasin|boutique|prix|http|www/i, s);
  }
});
