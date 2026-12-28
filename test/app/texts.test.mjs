// Textes : un fichier par langue, au complet, et rien en dur ailleurs (I18N-01 à I18N-03, I18N-05, I18N-07).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AGES, EXPS } from '../../site/js/levels.js';
import { createTexts, fill, paperText, durationText, pick, stepTexts } from '../../site/js/texts.js';
import { FR } from '../../site/js/texts/fr.js';
import { pseudoLanguage, pseudoText } from './pseudo.mjs';
import { files, nameFrom, read, site } from './site_files.mjs';

const page = read('site/index.html');
const scripts = files(site).filter(f => /\.m?js$/.test(f)).map(f => ({ name: nameFrom(site, f), text: readFileSync(f, 'utf8') }));
const code = scripts.filter(f => !f.name.startsWith('js/texts/'));

/** Tous les textes d'une langue : [chemin, texte]. */
const leaves = (v, path = '') => typeof v === 'string' ? [[path, v]] : Object.entries(v).flatMap(([k, x]) => leaves(x, path ? `${path}.${k}` : k));
const french = leaves(FR).filter(([path]) => path !== 'locale');
const slots = s => (s.match(/\{\w+\}/g) ?? []).sort();

// ---------- Règles ----------

/** Les chaînes d'un script, sans les commentaires. Dans un gabarit, celles des ${…} simples sont lues aussi. */
function strings(js) {
  const found = [];
  for (const [m] of js.matchAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g)) {
    if (m.startsWith('/')) continue;
    const body = m.slice(1, -1);
    if (m[0] !== '`') { found.push(body); continue; }
    found.push(body.replace(/\$\{[^{}]*\}/g, ' '));
    for (const [, inside] of body.matchAll(/\$\{([^{}]*)\}/g)) found.push(...strings(inside));
  }
  return found;
}

/** Les attributs lus ou montrés à la personne. */
const SPOKEN = /\b(?:aria-(?:label|description|valuetext|roledescription)|alt|title|placeholder)\s*=\s*(["'])\s*([^"']*\p{L}[^"']*)\1/gu;
const spoken = s => [...s.matchAll(SPOKEN)].map(m => m[2]);

/** Un texte écrit pour être lu : lettre accentuée ou ponctuation française, mot avec majuscule, ou deux mots de suite. */
const READABLE = /[À-ÖØ-öø-ÿŒœ’«»…]|^\s*\p{Lu}\p{Ll}+(?![\p{L}\d-])|\p{Ll}{2,} \p{Ll}{2,}/u;
/** La police du canvas, seule valeur technique qui ressemble à deux mots. */
const FONT = /px system-ui, sans-serif$/;

/** Les textes en dur d'un script : attributs lus, puis ce qui reste une fois les balises et les attributs retirés. */
function hardcodedInScript(js) {
  const shown = [...js.matchAll(/\.(?:textContent|innerText|title|alt|placeholder)\s*=\s*(['"`])([^'"`]*\p{L}[^'"`]*)\1/gu)].map(m => m[2]);
  return [...shown, ...strings(js).flatMap(s => [...spoken(s),
    ...[s.replace(/<[^>]*>/g, '\n').replace(/[\w-]+="[^"]*"/g, '').replace(FONT, '')].filter(t => t.split('\n').some(l => READABLE.test(l)))])];
}

/** Les textes en dur d'une page : tout mot hors des balises et de <title>, et les attributs lus. */
function hardcodedInPage(html) {
  const body = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<title>[^<]*<\/title>/, '');
  return [...spoken(body), ...body.split(/<[^>]*>/).map(s => s.trim()).filter(s => /\p{L}/u.test(s))];
}

/** Les fautes de typographie française d'un texte. */
function typography(s) {
  const t = s.replace(/<\/?b>/g, '');
  return [/['"“”]/, /\.\.\./, /[^\s ][:;!?»]/, /«[^\s ]/, /\s[,.]/, / {2}/].filter(r => r.test(t)).map(String);
}

// ---------- Les textes ----------

test('chaque étape de chaque âge a ses textes', () => {
  assert.deepEqual(Object.keys(FR.ages), Object.keys(AGES));
  assert.deepEqual(Object.keys(FR.exps), Object.keys(EXPS));
  for (const [age, a] of Object.entries(AGES)) {
    assert.ok(a.steps.length >= 3 && a.steps.length <= 4);
    for (const s of a.steps) {
      for (const k of ['title', 'tip', 'why', 'extra']) assert.ok(FR.steps[s][age]?.[k], `${s}/${age}/${k}`);
      assert.ok(FR.examples[s].label, s);
    }
    for (const k of Object.keys(FR.ui)) assert.ok(pick(FR.ui[k], age), `${k}/${age}`);
  }
});

test('la page et le code n’utilisent que des textes qui existent, et tous servent (I18N-02)', () => {
  const inPage = [...page.matchAll(/\sdata-t(?:-label)?="([^"]*)"/g)].map(m => m[1]);
  const inCode = code.flatMap(f => [...f.text.matchAll(/\btext\('([^']*)'/g)].map(m => m[1]));
  const outside = ['appShortName', 'appDescription', 'pageDescription']; // lus sans JavaScript, comparés plus bas
  assert.deepEqual([...new Set([...inPage, ...inCode, ...outside])].sort(), Object.keys(FR.ui).sort());
  for (const k of inPage) for (const age of Object.keys(AGES)) assert.deepEqual(slots(pick(FR.ui[k], age)), [], `${k} : la page ne remplit pas d’emplacement`);
});

test('la page et le manifeste répètent exactement le fichier de langue (I18N-01)', () => {
  assert.equal(page.match(/<html lang="([^"]*)"/)[1], FR.locale);
  assert.equal(page.match(/<title>([^<]*)</)[1], FR.ui.appName);
  assert.equal(page.match(/<meta name="description" content="([^"]*)"/)[1], FR.ui.pageDescription);
  const manifest = JSON.parse(read('site/manifest.webmanifest'));
  assert.deepEqual([manifest.lang, manifest.name, manifest.short_name, manifest.description],
    [FR.locale, FR.ui.appName, FR.ui.appShortName, FR.ui.appDescription]);
});

test('aucun texte en dur hors du fichier de langue (I18N-01)', () => {
  assert.deepEqual(hardcodedInPage(page), []);
  for (const { name, text } of code) assert.deepEqual(hardcodedInScript(text), [], name);
  assert.doesNotMatch(read('site/css/app.css'), /\bcontent\s*:\s*["'][^"']*\p{L}/u);
});

test('les emplacements sont nommés et tous remplis (I18N-03)', () => {
  assert.equal(fill('Étape {n} sur {total}', { n: 2, total: 4 }), 'Étape 2 sur 4');
  assert.equal(fill('{why}', { why: 'a {b} $& c' }), 'a {b} $& c', 'une valeur est reprise telle quelle');
  assert.throws(() => fill('Étape {n}', {}), /\{n\}/);
  assert.equal(stepTexts('formes', 1, 'ado').heading, '2. Les grandes masses');
  assert.match(stepTexts('formes', 0, 'enfant').why, /^Les artistes/);
  assert.match(stepTexts('formes', 1, 'ado').why, /^Pourquoi \? Si les/);
  assert.match(stepTexts('formes', 1, 'ado').extra, /^Astuce : Plisse/);
});

test('les pluriels et les nombres suivent la langue (I18N-03)', () => {
  const { count } = createTexts(FR);
  assert.deepEqual([0, 1, 2].map(n => count('columns', n)), ['0 colonne', '1 colonne', '2 colonnes']);
  assert.equal(count('minutes', 1.5), '1,5 minute');
  const { count: english } = createTexts({ ...FR, locale: 'en' });
  assert.equal(english('rows', 0), '0 lignes', 'les catégories viennent de la langue, pas du code');
  for (const forms of Object.values(FR.plurals)) assert.ok(forms.one && forms.other);
});

test('la durée suit l’âge', () => {
  assert.deepEqual(Object.keys(AGES).map(durationText), ['⏱ Environ 3 minutes', '⏱ Environ 5 minutes',
    '⏱ Environ 10 minutes, pauses comprises', 'À votre rythme, sans chronomètre']);
});

test('la grille tient sur une A4', () => {
  assert.match(paperText(4, 3, 'ado'), /à l’horizontale, trace 4 colonnes et 3 lignes, avec des cases de 6 cm/);
  assert.match(paperText(3, 4, 'adulte'), /à la verticale, tracez 3 colonnes et 4 lignes, avec des cases de 6 cm/);
  assert.match(paperText(5, 4, 'adulte'), /des cases de 4,5 cm/);
  assert.match(paperText(3, 1, 'enfant'), /3 colonnes et 1 ligne,/);
});

test('la pseudo-langue a les mêmes clés et emplacements, en plus long (I18N-05)', () => {
  const pseudo = pseudoLanguage(FR);
  const long = leaves(pseudo).filter(([path]) => path !== 'locale');
  assert.deepEqual(long.map(([path, s]) => [path, slots(s)]), french.map(([path, s]) => [path, slots(s)]));
  long.forEach(([path, s], i) => assert.ok(s.length >= french[i][1].length * 1.3, path));
  // Le code affiche cette langue sans rien connaître du français.
  const { text, stepTexts: step, durationText: duration, paperText: paper } = createTexts(pseudo);
  for (const [age, a] of Object.entries(AGES)) {
    const shown = [text('photoTitle', age), duration(age), paper(3, 4, age), paper(4, 3, age), ...a.steps.flatMap((s, i) => Object.values(step(s, i, age)))];
    for (const s of shown) assert.match(s, /^\[[^{}]*\]$/, s);
  }
});

test('la typographie française est dans les textes (I18N-07)', () => {
  for (const [path, s] of french) assert.deepEqual(typography(s), [], `${path} : ${s}`);
});

test('seules les étapes d’installation ont des balises', () => {
  for (const [path, s] of french) {
    if (path.startsWith('install.')) assert.doesNotMatch(s.replace(/<b>[^<>]*<\/b>/g, ''), /[<>&]/, path);
    else assert.doesNotMatch(s, /[<>&]/, path);
  }
});

// ---------- Les règles elles-mêmes ----------

test('les règles refusent de faux exemples', () => {
  for (const s of ["x = 'Terminer';", 'x = "étape";', "x = 'pas de photo';", '`<b>Bravo</b>`', '`<p>${ok ? \'Bien joué\' : \'\'}</p>`',
    '`<svg aria-label="carotte">`', "el.textContent = 'retour';", "x = 'Étape ' + n;", '`${n}. Suite…`']) assert.notDeepEqual(hardcodedInScript(s), [], s);
  for (const s of ['<p>texte</p>', '<button aria-label="Fermer"></button>', '<img alt="chat">', '<label><span></span> Détails</label>']) {
    assert.notDeepEqual(hardcodedInPage(s), [], s);
  }
  for (const s of ["l'image", 'Quoi?', 'Astuce: x', '«mot»', 'fin...', 'un , deux', 'deux  espaces', '"mot"']) assert.notDeepEqual(typography(s), [], s);
});

test('les règles acceptent le code permis', () => {
  for (const s of ["// l'étape suivante\nx = 's-photo';", "/* Un texte */ x = 'aria-pressed';", "x = 'image/png';",
    '`<b class="choice now" data-k="${k}">${v.label}</b>`', "const PEN = 'fill=\"none\" stroke-linecap=\"round\"';"]) assert.deepEqual(hardcodedInScript(s), [], s);
  assert.deepEqual(hardcodedInPage('<!-- Niveau --><title>Titre</title><img alt=""><p data-t="ageTitle"></p>'), []);
  assert.deepEqual(typography('Quoi ? « Oui » : <b>⋮</b>, l’autre…'), []);
  assert.equal(pseudoText('{n} cases <b>ici</b>'), '[{n} çásës <b>ïçï</b> lörem]');
});
