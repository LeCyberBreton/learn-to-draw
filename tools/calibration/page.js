// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La page de calibrage : mesurer des photos avec le calcul de l'application, recueillir un avis, essayer d'autres
 * réglages (ANA-08). Une photo n'est gardée qu'en vignette, dans la page ; le nom de son fichier n'est jamais lu.
 */
import { LEVELS, complexityOf, pointsOf, rate } from '../../site/js/complexity.js';
import { maxSide, openPhoto, workSize } from '../../site/js/photo.js';
import { complexityText } from '../../site/js/texts.js';
import { TUNING } from '../../site/js/tuning.js';
import { compare, problem, settingsText, suggestLevels, toCsv } from './calibration.js';

const MEASURES = { contours: 'Contours', greys: 'Variété des gris', regions: 'Surfaces', texture: 'Textures', spread: 'Répartition' };
const REFUSALS = {
  photo: 'le navigateur ne sait pas lire ce format (les photos HEIC, par exemple).',
  large: 'elle est trop grande.',
  shape: 'elle est trop petite ou trop allongée.'
};
const NAMES = Object.fromEntries(LEVELS.map(level => [level, complexityText(level, 'adulte').name]));
/** Le plus grand côté d'une vignette, en pixels. */
const THUMB = 240;
/** En dessous de ce nombre de photos par niveau, les bornes proposées tiennent à quelques avis. */
const FEW = 5;

const $ = id => document.getElementById(id);
/** Crée un élément ; le texte est toujours inséré comme du texte. */
const make = (tag, props = {}, ...children) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
};
const number = (v, digits = 0) => v.toLocaleString('fr', { maximumFractionDigits: digits });
const photos = n => `${n} photo${n > 1 ? 's' : ''}`;

/** Les photos mesurées : `{ measures, opinion, card, result }`. */
const rows = [];
/** Les derniers réglages valables. */
let set = structuredClone(TUNING.complexity);
let unsaved = false;

// ---------- Les photos ----------

let queue = Promise.resolve(), chosen = 0, done = 0;

async function add(file, rank) {
  try {
    const { canvas } = await openPhoto(file, maxSide(screen.width, screen.height)), { width: w, height: h } = canvas;
    const { data: rgba } = canvas.getContext('2d').getImageData(0, 0, w, h);
    const { measures } = complexityOf({ w, h, rgba });
    const size = workSize(w, h, THUMB), thumb = make('canvas', { width: size.w, height: size.h });
    thumb.getContext('2d').drawImage(canvas, 0, 0, size.w, size.h);
    canvas.width = 0; // libère l'image de travail
    show(measures, thumb);
  } catch (error) {
    $('refused').append(make('li', {}, `L’image choisie en position ${rank} n’a pas été ouverte : ${REFUSALS[error.reason] ?? 'le calcul a échoué.'}`));
  }
  done++;
  $('progress').textContent = done < chosen ? `Mesure en cours : ${done} sur ${chosen}.` : `${photos(rows.length)} prête${rows.length > 1 ? 's' : ''}.`;
}

function show(measures, thumb) {
  const id = rows.length + 1, result = make('div'), row = { measures, result };
  thumb.setAttribute('role', 'img');
  thumb.setAttribute('aria-label', `Photo ${id}`);
  const choices = LEVELS.map(level => {
    const input = make('input', { type: 'radio', name: `opinion-${id}` });
    input.addEventListener('change', () => { row.opinion = level; unsaved = true; refresh(); });
    return make('label', {}, input, ` ${NAMES[level]}`);
  });
  row.card = make('li', {}, thumb, make('fieldset', {}, make('legend', {}, `Photo ${id}`), ...choices), result);
  rows.push(row);
  $('photos').append(row.card);
  refresh();
}

$('files').addEventListener('change', ({ target }) => {
  for (const file of target.files) {
    const rank = ++chosen;
    // Une à la fois, en laissant la page répondre entre deux.
    queue = queue.then(() => new Promise(resolve => setTimeout(resolve))).then(() => add(file, rank));
  }
  target.value = '';
});

// ---------- Le résultat ----------

function refresh() {
  for (const { measures, opinion, card, result } of rows) {
    const { score, level } = rate(measures, set), points = pointsOf(measures, set);
    result.replaceChildren();
    if (opinion || $('reveal').checked) {
      const verdict = !opinion ? '' : opinion === level ? ' D’accord avec vous.' : ' Pas d’accord avec vous.';
      result.append(make('p', {}, make('b', {}, `${NAMES[level]}, ${score} sur 100.`), verdict),
        make('p', { className: 'points' }, Object.keys(points).map(key => `${MEASURES[key]} ${number(points[key])}/${number(set.measures[key].weight, 1)}`).join(' · ')));
    }
    card.hidden = $('gaps').checked && (!opinion || opinion === level);
  }
  const { total, same, near, table } = compare(rows, set), far = total - same - near;
  $('summary').textContent = total ? `Le niveau calculé est le vôtre pour ${same} sur ${photos(total)}. Un niveau d’écart : ${near}. Plus d’un niveau : ${far}.`
    : 'Donnez votre avis sur une photo au moins.';
  $('table').tHead.replaceChildren(make('tr', {}, make('th', { scope: 'col' }, 'Votre avis'), ...LEVELS.map(level => make('th', { scope: 'col' }, `Calculé : ${NAMES[level]}`))));
  $('table').tBodies[0].replaceChildren(...table.map((line, a) => make('tr', {}, make('th', { scope: 'row' }, NAMES[LEVELS[a]]),
    ...line.map((n, b) => make('td', { className: a === b ? 'same' : '' }, String(n))))));
  $('suggest').disabled = !total;
  $('export').disabled = !rows.length;
  $('settings').value = settingsText(set);
}

for (const id of ['reveal', 'gaps']) $(id).addEventListener('change', refresh);

// ---------- Les réglages ----------

const inputs = { measures: {}, levels: [] };
const field = (label, step) => {
  const input = make('input', { type: 'number', min: '0', step });
  input.setAttribute('aria-label', label);
  input.addEventListener('input', change);
  return input;
};

function change() {
  const tried = {
    ...set,
    measures: Object.fromEntries(Object.entries(inputs.measures).map(([key, m]) => [key, { weight: m.weight.valueAsNumber, from: m.from.valueAsNumber, to: m.to.valueAsNumber }])),
    levels: inputs.levels.map(input => input.valueAsNumber)
  };
  const wrong = problem(tried);
  $('problem').textContent = wrong && `${wrong} Les derniers réglages valables restent appliqués.`;
  $('advice').textContent = '';
  if (wrong) return;
  set = tried;
  refresh();
}

function fill(next) {
  for (const [key, m] of Object.entries(inputs.measures)) for (const part of Object.keys(m)) m[part].value = next.measures[key][part];
  inputs.levels.forEach((input, k) => { input.value = next.levels[k]; });
  change();
}

for (const key of Object.keys(set.measures)) {
  const m = inputs.measures[key] = {
    weight: field(`${MEASURES[key]} : poids`, '1'),
    from: field(`${MEASURES[key]} : ne compte pas sous`, 'any'),
    to: field(`${MEASURES[key]} : compte en entier à partir de`, 'any')
  };
  $('measures').tBodies[0].append(make('tr', {}, make('th', { scope: 'row' }, MEASURES[key]), ...Object.values(m).map(input => make('td', {}, input))));
}
LEVELS.slice(0, -1).forEach((level, k) => {
  inputs.levels[k] = field(`${NAMES[level]} : score le plus haut`, '1');
  $('levels').append(make('label', {}, `${NAMES[level]} `, inputs.levels[k]));
});

$('suggest').addEventListener('click', () => {
  const before = compare(rows, set), levels = suggestLevels(rows, set);
  fill({ ...set, levels });
  const after = compare(rows, set), rare = LEVELS.filter((_, a) => after.table[a].reduce((sum, n) => sum + n, 0) < FEW).map(level => `« ${NAMES[level]} »`);
  $('advice').textContent = `Bornes proposées : ${levels.join(', ')}. Avis suivis : ${after.same} au lieu de ${before.same}, sur ${after.total}.` +
    (rare.length ? ` À prendre avec prudence : moins de ${FEW} photos pour ${rare.join(', ')}.` : '');
});
$('reset').addEventListener('click', () => fill(TUNING.complexity));

// ---------- L'export ----------

$('export').addEventListener('click', () => {
  // Le caractère de tête dit au tableur que le texte est en UTF-8. « .local. » : Git ignore ce fichier, même enregistré dans le dépôt.
  const url = URL.createObjectURL(new Blob(['\ufeff', toCsv(rows, set, NAMES)], { type: 'text/csv' }));
  make('a', { href: url, download: 'calibrage.local.csv' }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  unsaved = false;
});
addEventListener('beforeunload', event => { if (unsaved) event.preventDefault(); });

fill(TUNING.complexity);
