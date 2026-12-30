// Textes : un fichier par langue, au complet, et rien en dur ailleurs (I18N-01 à I18N-03, I18N-05, I18N-07).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AGES, COURSES, EXPS, TONE_COUNTS, courseOf, lessonOf } from '../../site/js/levels.js';
import { createTexts, errorText, fill, installSteps, paperText, sheetText, durationText, zoneDurationText, zoneTimeText, pick, stepTexts } from '../../site/js/texts.js';
import { gridFor } from '../../site/js/grid.js';
import { FR } from '../../site/js/texts/fr.js';
import { pseudoLanguage, pseudoText } from './pseudo.mjs';
import { files, nameFrom, read, site } from './site_files.mjs';

const page = read('site/index.html');
const scripts = files(site).filter(f => /\.m?js$/.test(f)).map(f => ({ name: nameFrom(site, f), text: readFileSync(f, 'utf8') }));
const code = scripts.filter(f => !f.name.startsWith('js/texts/'));

/** Tous les textes d'une langue : [chemin, texte]. */
const leaves = (v, path = '') => typeof v === 'string' ? [[path, v]] : Object.entries(v).flatMap(([k, x]) => leaves(x, path ? `${path}.${k}` : k));
const french = leaves(FR).filter(([path]) => path !== 'locale');
/** Les leçons d'un âge : chaque parcours, avec chaque nombre de tons, pour une photo et pour un dessin. */
const lessons = age => [...new Set(COURSES.map(c => courseOf(age, c).short))].flatMap(short =>
  (short ? [3] : TONE_COUNTS).flatMap(count => (short ? [false] : [false, true]).map(drawing => ({ count, lesson: lessonOf(short, count, drawing) }))));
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
  const words = html.split(/<!--[\s\S]*?-->|<title>[^<]*<\/title>|<[^>]*>/);
  return [...spoken(html), ...words.map(s => s.trim()).filter(s => /\p{L}/u.test(s))];
}

/** Les fautes de typographie française d'un texte. */
function typography(s) {
  const t = s.replace(/<\/?b>/g, '');
  return [/['"“”]/, /\.\.\./, /[^\s ][:;!?»]/, /«[^\s ]/, /\s[,.]/, / {2}/].filter(r => r.test(t)).map(String);
}

// ---------- Les textes ----------

test('chaque âge a tous ses textes', () => {
  assert.deepEqual(Object.keys(FR.ages), Object.keys(AGES));
  assert.deepEqual(Object.keys(FR.exps), Object.keys(EXPS));
  for (const age of Object.keys(AGES)) {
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
  assert.equal(zoneTimeText(20, 'ado'), 'Environ 20 minutes');
  assert.deepEqual(['ado', 'adulte'].map(age => zoneDurationText(20, age)),
    ['⏱ Environ 20 minutes pour toute la zone', '⏱ Environ 20 minutes pour toute la zone, pauses comprises']);
});

/** Les grilles de l'image d'un âge, en largeur puis en hauteur, sur chaque feuille. */
const grids = age => Object.keys(FR.sheets).flatMap(sheet => [[4, 3], [3, 4]].map(([width, height]) => gridFor({ width, height }, AGES[age], 'simple', sheet)));

test('la grille à tracer dit la feuille, son sens et ses cases, avant et pendant la leçon (GRI-02, PRJ-06)', () => {
  assert.match(paperText({ sheet: 'A4', cols: 4, rows: 3, cell: 6 }, 'ado'), /feuille A4 à l’horizontale, trace 4 colonnes et 3 lignes, avec des cases de 6 cm/);
  assert.match(paperText({ sheet: 'A3', cols: 3, rows: 4, cell: 9 }, 'adulte'), /feuille A3 à la verticale, tracez 3 colonnes et 4 lignes, avec des cases de 9 cm/);
  assert.match(paperText({ sheet: 'A4', cols: 5, rows: 4, cell: 4.5 }, 'adulte'), /des cases de 4,5 cm/);
  assert.match(paperText({ sheet: 'A4', cols: 3, rows: 1, cell: 9 }, 'enfant'), /3 colonnes et 1 ligne,/);
  assert.equal(sheetText({ sheet: 'A5', cols: 2, rows: 3, cell: 6 }, 'enfant'), 'Feuille A5 en hauteur : 2 colonnes et 3 lignes. Chaque case fait 6 cm.');
  assert.match(sheetText({ sheet: 'A5', cols: 3, rows: 2, cell: 6 }, 'senior'), /^Feuille A5 en largeur : 3 colonnes et 2 lignes/);
});

test('la pseudo-langue a les mêmes clés et emplacements, en plus long (I18N-05)', () => {
  const pseudo = pseudoLanguage(FR);
  const long = leaves(pseudo).filter(([path]) => path !== 'locale');
  assert.deepEqual(long.map(([path, s]) => [path, slots(s)]), french.map(([path, s]) => [path, slots(s)]));
  long.forEach(([path, s], i) => assert.ok(s.length >= french[i][1].length * 1.3, path));
  // Le code affiche cette langue sans rien connaître du français.
  const { text, stepTexts: step, durationText: duration, paperText: paper, sheetText: sheet } = createTexts(pseudo);
  for (const age of Object.keys(AGES)) {
    const steps = lessons(age).flatMap(({ count, lesson }) => lesson.flatMap((_, at) => Object.values(step(lesson, at, age, count)).flat()));
    const shown = [text('photoTitle', age), duration(age), ...grids(age).flatMap(grid => [paper(grid, age), sheet(grid, age)]), ...steps];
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

// ---------- Le ton et le vocabulaire de chaque âge ----------

/** Une langue réduite aux textes d'un âge : [chemin, texte]. Les choix du niveau, vus par tous, sont à part. */
function shownAt(age) {
  const at = (entry, path) => leaves(pick(entry, age), path);
  return [
    ...Object.entries(FR.ui).flatMap(([k, v]) => at(v, `ui.${k}`)),
    ...[...new Set(lessons(age).flatMap(({ lesson }) => lesson.map(s => s.id)))].flatMap(id => Object.entries(FR.subs[id])
      .flatMap(([k, v]) => [v].flat().flatMap((entry, i) => at(entry, `subs.${id}.${k}.${i}`)))),
    ...(age === 'enfant' ? [3] : [3, 4, 5]).flatMap(n => at(FR.scale[n], `scale.${n}`)),
    ...['pencils', 'touches'].flatMap(k => Object.entries(FR[k]).flatMap(([id, v]) => at(v, `${k}.${id}`))),
    ...Object.entries(FR.complexity).flatMap(([id, parts]) => Object.entries(parts).flatMap(([k, v]) => at(v, `complexity.${id}.${k}`))),
    ...Object.entries(FR.errors).flatMap(([k, v]) => leaves(v[age], `errors.${k}`)),
    ...Object.entries(FR.install).flatMap(([k, v]) => at(v, `install.${k}`))
  ];
}

const FAMILIAR = /(?<!\p{L})(?:tu|toi|ton|ta|tes|t’\p{L}+)(?!\p{L})/iu;
const FORMAL = /(?<!\p{L})(?:vous|votre|vos)(?!\p{L})|(?<!\p{L})\p{L}{2,}ez(?!\p{L})/iu;
/** « ton » est aussi un terme de dessin et le ton de la voix : ce n'est pas un tutoiement. */
const familiar = s => FAMILIAR.test(s.replace(/(?:d’un|le) ton(?!\p{L})/giu, ''));
const formal = s => FORMAL.test(s.replace(/(?<!\p{L})(?:assez|chez)(?!\p{L})/giu, ''));

const sentences = s => s.replace(/<\/?b>/g, '').split(/[.!?…]+(?:\s|$)/u).filter(x => /\p{L}/u.test(x));
/** Les mots d'une phrase ; « l’image » compte pour deux, « 4,5 » pour un. */
const wordCount = s => (s.match(/\p{L}+|\d+(?:,\d+)?/gu) ?? []).length;
const tooLong = s => sentences(s).length > 2 || sentences(s).some(x => wordCount(x) > 12);

const COMPARES = /(?<!\p{L})(?:classement|podium|champions?|médailles?|badges?|(?:ton|votre) score|\d+ points?|meilleure?s? que|mieux que les?|plus (?:vite|fort|doué)e?s? que (?:les|tes|vos|ton|ta))(?!\p{L})/iu;

test('le ton suit l’âge : tutoyer ou vouvoyer, jamais les deux (NIV-04)', () => {
  for (const [age, { tu }] of Object.entries(AGES)) {
    for (const [path, s] of shownAt(age)) assert.ok(!(tu ? formal(s) : familiar(s)), `${path}/${age} : ${s}`);
  }
});

test('les phrases des enfants sont courtes (ENF-01)', () => {
  const paper = grids('enfant').flatMap(grid => [paperText(grid, 'enfant'), sheetText(grid, 'enfant')]).map(s => ['papier', s]);
  // Un message d'erreur a trois parties (UX-05) : chacune est lue seule ici.
  for (const [path, s] of [...shownAt('enfant'), ...paper]) assert.ok(!tooLong(s), `${path} : ${s}`);
});

test('les textes encouragent sans comparer les personnes (ENF-03)', () => {
  for (const [path, s] of french) assert.doesNotMatch(s, COMPARES, path);
});

test('chaque terme de dessin a un mot pour chaque âge, et chaque âge emploie le sien (NIV-09)', () => {
  const has = (s, name) => new RegExp(`(?<!\\p{L})${name.replace(/s$/, '')}s?(?!\\p{L})`, 'iu').test(s);
  for (const [id, { name, meaning }] of Object.entries(FR.terms)) {
    for (const age of Object.keys(AGES)) assert.ok(pick(name, age), `${id}/${age}`);
    assert.equal(sentences(meaning).length, 1, id);
    // Le mot des adultes est le terme technique : un âge qui a un mot plus simple ne le voit pas.
    const technical = pick(name, 'adulte');
    for (const age of Object.keys(AGES).filter(a => pick(name, a) !== technical)) {
      for (const [path, s] of shownAt(age)) assert.ok(!has(s, technical), `${technical} : ${path}/${age} : ${s}`);
    }
  }
});

test('un terme est expliqué une fois, à sa première apparition, aux adultes et aux seniors (SEN-03)', () => {
  const explained = (age, { count, lesson }) => lesson.map((_, at) => stepTexts(lesson, at, age, count).terms.map(t => t.split(' : ')[0]));
  const found = (age, course, count) => Object.fromEntries(lessonOf(courseOf(age, course).short, count)
    .map((s, at, lesson) => [s.id, explained(age, { count, lesson })[at]]).filter(([, terms]) => terms.length));
  assert.deepEqual(found('adulte', 'long', 5), { grille: ['Grille', 'Proportions'], reperes: ['Enveloppe'], contours: ['Grandes formes', 'Contours'],
    carte: ['Valeurs'], clair: ['Hachures'] });
  // Un terme de l'échelle de gris est expliqué dès que le nombre de tons choisi l'affiche.
  assert.deepEqual(found('adulte', 'long', 3).clair, ['Hachures', 'Demi-teinte']);
  assert.deepEqual(found('senior', 'long', 4), { grille: ['Grille'], reperes: ['Forme d’ensemble'], contours: ['Grandes formes'], clair: ['Traits serrés', 'Demi-teinte'] });
  assert.deepEqual(found('senior', 'court', 3), { cases: ['Grille'], tour: ['Grandes formes', 'Demi-teinte'] });
  for (const age of ['enfant', 'ado']) for (const path of lessons(age)) assert.deepEqual(explained(age, path).flat(), [], age);
  // Aucun terme ne se cache au singulier, dans un conseil ou avant la leçon, sans son explication.
  for (const age of ['adulte', 'senior']) for (const path of lessons(age)) {
    const seen = [];
    const check = (s, where) => {
      for (const { name } of Object.values(FR.terms)) {
        const word = pick(name, age);
        const used = new RegExp(`(?<!\\p{L})${word.replace(/s$/, '')}s?(?!\\p{L})`, 'iu').test(s.replace(/(?:d’un|le) ton(?!\p{L})/giu, ''));
        assert.ok(!used || seen.includes(word), `${word} : ${where}/${age}`);
      }
    };
    for (const k of ['photoTitle', 'photoTip', 'photoNote']) check(pick(FR.ui[k], age), k);
    path.lesson.forEach((s, at) => {
      seen.push(...explained(age, path)[at]);
      const { terms, ...shown } = stepTexts(path.lesson, at, age, path.count);
      check(Object.values(shown).flat().join(' '), s.id);
    });
  }
});

test('un message d’erreur dit ce qui s’est passé, pourquoi et quoi faire, sans code (UX-05)', () => {
  for (const [id, byAge] of Object.entries(FR.errors)) {
    assert.deepEqual(Object.keys(byAge), Object.keys(AGES), id);
    for (const [age, parts] of Object.entries(byAge)) {
      assert.deepEqual(Object.keys(parts), ['what', 'why', 'fix'], `${id}/${age}`);
      for (const s of Object.values(parts)) assert.equal(sentences(s).length, 1, `${id}/${age} : ${s}`);
      const shown = errorText(id, age);
      assert.equal(shown, Object.values(parts).join(' '));
      assert.doesNotMatch(shown, /\d|error|exception|undefined|null/i, `${id}/${age}`);
    }
  }
});

test('les étapes d’installation suivent le ton', () => {
  assert.match(installSteps('ios', 'ado')[0], /touche /);
  assert.match(installSteps('ios', 'senior')[0], /touchez /);
  for (const p of Object.keys(FR.install)) for (const age of Object.keys(AGES)) assert.ok(installSteps(p, age).length >= 2, `${p}/${age}`);
});

test('les règles de ton refusent de faux exemples et acceptent les autres', () => {
  for (const s of ['Range ta feuille.', 'Tu peux', 'Quel est ton niveau ?']) assert.ok(familiar(s), s);
  for (const s of ['Tracez la grille', 'Votre photo']) assert.ok(formal(s), s);
  for (const s of ['d’un ton uniforme', 'L’âge règle le ton', 'Tons']) assert.ok(!familiar(s), s);
  assert.ok(!formal('pas assez de traits'));
  for (const s of ['Un. Deux. Trois.', 'un deux trois quatre cinq six sept huit neuf dix onze douze treize']) assert.ok(tooLong(s), s);
  assert.ok(!tooLong('Pose ta feuille. Trace 3 colonnes de 4,5 cm !'));
  for (const s of ['Tu gagnes 10 points', 'Ton dessin est meilleur que le sien', 'Voici le classement']) assert.match(s, COMPARES);
  assert.doesNotMatch('place ces points sur ta feuille', COMPARES);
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
