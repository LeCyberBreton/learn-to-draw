// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Choisit et complète les textes : ton de l'âge, emplacements, pluriels, nombres.
 * Aucun texte ici : ils sont dans `texts/`, un fichier par langue (I18N-01, I18N-02).
 */
import { AGES, shadeOf, usesTones } from './levels.js';
import { FR } from './texts/fr.js';

/**
 * Le texte qui convient : unique, sinon par âge s'il existe, sinon tutoiement ou vouvoiement.
 * @template T
 * @param {string|{[k: string]: T}} entry
 * @param {string} age
 * @returns {string|T}
 */
export function pick(entry, age) {
  if (typeof entry === 'string') return entry;
  return entry[age] ?? entry[AGES[age].tu ? 't' : 'v'];
}

/**
 * Remplit les emplacements nommés d'un texte ; un emplacement sans valeur est une erreur.
 * @param {string} template par exemple « Environ {minutes} »
 * @param {{[k: string]: string|number}} values
 * @returns {string}
 */
export function fill(template, values = {}) {
  return template.replace(/\{(\w+)\}/g, (_, name) => {
    if (!(name in values)) throw new Error(`{${name}} : ${template}`);
    return String(values[name]);
  });
}

/** Les mots d'un texte, en minuscules et entre espaces, pour y chercher un mot entier. */
const words = s => ` ${(s.toLowerCase().match(/\p{L}+/gu) ?? []).join(' ')} `;

/**
 * Les textes d'une langue, prêts à afficher.
 * @param {typeof FR} lang
 */
export function createTexts(lang) {
  const plurals = new Intl.PluralRules(lang.locale);
  const numbers = new Intl.NumberFormat(lang.locale);

  /** Un texte des écrans, au ton de l'âge. */
  const text = (key, age, values) => fill(pick(lang.ui[key], age), values);

  /** Une quantité accordée, par exemple « 1 ligne » ou « 3 lignes ». */
  const count = (key, n) => {
    const forms = lang.plurals[key];
    return fill(forms[plurals.select(n)] ?? forms.other, { n: numbers.format(n) });
  };

  /** Un choix entre plusieurs mots : « Zone 2 ou Zone 4 ». */
  const choices = new Intl.ListFormat(lang.locale, { type: 'disjunction' });
  const either = list => choices.format(list);

  /** Une zone : son numéro, et le nom que la personne lui a donné (ZON-08). */
  const zoneText = (i, { name }, age) => name ? text('zoneNamed', age, { n: numbers.format(i + 1), name }) : text('zoneNumber', age, { n: numbers.format(i + 1) });

  /** La zone en cours, parmi les autres (UX-06). */
  const zonePlace = (i, zones, age) => {
    const at = { n: numbers.format(i + 1), total: numbers.format(zones.length) }, { name } = zones[i];
    return name ? text('zonePlaceNamed', age, { ...at, name }) : text('zonePlace', age, at);
  };

  /** Les noms des tons, du plus clair au plus foncé. */
  const scaleNames = (age, levels) => pick(lang.scale[levels], age);

  /** Les pastilles de l'échelle de gris, numérotées à partir de 1 (NIV-07). */
  const scaleTexts = (age, levels) => scaleNames(age, levels).map((name, k) => text('scaleItem', age, { n: numbers.format(k + 1), name }));

  /** Comment poser un ton : le blanc du papier, le crayon à prendre, ou la pression et les couches (NIV-08, NIV-14). */
  const shadeText = (age, levels, tone, one) => {
    if (!tone) return text('pencilPaper', age);
    const { touch, pencil, again } = shadeOf(age, levels, tone, one);
    if (touch) return pick(lang.touches[touch], age);
    return again ? text('pencilAgain', age, { pencil }) : text('pencilTake', age, { pencil });
  };

  /** L'usage d'un crayon du guide. */
  const pencilText = (pencil, age) => pick(lang.pencils[pencil], age);

  /** Les textes d'une sous-étape à cet âge, prêts à lire ; sans titre, c'est le nom du ton à poser. */
  const readSub = ({ id, tone }, age, levels, one) => {
    const { title, act, why, stuck: usual, stuckOne, check } = lang.subs[id];
    const stuck = one && stuckOne ? stuckOne : usual;
    return {
      title: title ? pick(title, age) : scaleNames(age, levels)[tone],
      act: pick(act, age), why: pick(why, age), stuck: stuck.map(tip => pick(tip, age)), check: pick(check, age)
    };
  };

  /**
   * Les termes expliqués à cette sous-étape : ceux qui y apparaissent pour la première fois dans la leçon (SEN-03).
   * Pour les enfants et les ados, un mot difficile est remplacé, pas expliqué. Les noms de l'échelle de gris comptent aussi.
   */
  const newTerms = (lesson, at, age, levels, one) => {
    if (AGES[age].tu) return [];
    const shown = lesson.slice(0, at + 1).map(sub => {
      const { stuck, ...parts } = readSub(sub, age, levels, one);
      return words([...Object.values(parts), ...stuck, ...(usesTones(sub) ? scaleNames(age, levels) : [])].join(' '));
    });
    return Object.values(lang.terms)
      .map(({ name, meaning }) => ({ name: pick(name, age), meaning }))
      .filter(({ name }) => shown.findIndex(s => s.includes(words(name))) === at)
      .map(term => text('stepTerm', age, term));
  };

  /**
   * Une sous-étape de la leçon (ETA-17) : titre, position, geste, pourquoi, conseils, contrôle et termes expliqués.
   * @param {{ id: string, tone: number, n: number, total: number, sub: number, of: number }[]} lesson de `lessonOf()`
   * @param {number} at son rang dans la leçon
   * @param {string} age
   * @param {number} levels le nombre de tons choisi
   * @param {boolean} [one] la personne n'a qu'un crayon : aucun conseil n'en demande un autre (NIV-14)
   */
  const stepTexts = (lesson, at, age, levels, one = false) => {
    const { n, total, sub, of } = lesson[at];
    return {
      ...readSub(lesson[at], age, levels, one),
      count: of > 1 ? text('subCount', age, { n, total, sub, of }) : text('stepCount', age, { n, total }),
      terms: newTerms(lesson, at, age, levels, one)
    };
  };

  /**
   * Le nom et la description d'un niveau de complexité, qui parlent de l'image, jamais de la personne (CPX-02, CPX-07), son conseil
   * (CPX-03), et ce que devient la grille quand elle est plus fine (CPX-05) ; les deux derniers sont vides s'il n'y a rien à dire.
   */
  const complexityText = (level, age, sheet = '') => {
    const { name, about, advice, finer } = lang.complexity[level];
    return { name: pick(name, age), about: pick(about, age), advice: advice ? pick(advice, age) : '', finer: finer ? fill(pick(finer, age), { sheet }) : '' };
  };

  /** Un message d'erreur : ce qui s'est passé, pourquoi, et quoi faire (UX-05). */
  const errorText = (id, age) => {
    const { what, why, fix } = lang.errors[id][age];
    return `${what} ${why} ${fix}`;
  };

  /** Les étapes d'installation sur un type d'appareil. */
  const installSteps = (platform, age) => pick(lang.install[platform], age);

  /** La durée conseillée d'une sous-étape. */
  const durationText = age => text('duration', age, { minutes: count('minutes', AGES[age].min ?? 0) });

  /** La durée d'une zone, de `zoneMinutes()` : dans la liste des zones, et dans la leçon (MIN-01). */
  const zoneTimeText = (minutes, age) => text('zoneTime', age, { minutes: count('minutes', minutes) });
  const zoneDurationText = (minutes, age) => text('zoneDuration', age, { minutes: count('minutes', minutes) });

  /** Le temps du chronomètre, en minutes et secondes, puis en heures et minutes (MIN-02). */
  const watchText = (ms, age) => {
    const total = Math.floor(ms / 1000), hours = Math.floor(total / 3600), minutes = Math.floor(total / 60) % 60;
    if (hours) return text('watchHours', age, { hours: numbers.format(hours), minutes: numbers.format(minutes) });
    return text('watchMinutes', age, { minutes: numbers.format(minutes), seconds: numbers.format(total % 60) });
  };

  /** Ce qu'une grille de `gridFor()` donne à écrire. */
  const gridValues = ({ sheet, cols, rows, cell }) => ({ sheet, columns: count('columns', cols), rows: count('rows', rows), size: numbers.format(cell) });

  /** La grille à tracer : la feuille et son sens, les cases et leur taille. */
  const paperText = (grid, age) => grid.cols > grid.rows ? text('paperLandscape', age, gridValues(grid)) : text('paperPortrait', age, gridValues(grid));

  /** La même grille, décrite avant la leçon : rien n'est encore à tracer (PRJ-06). */
  const sheetText = (grid, age) => grid.cols > grid.rows ? text('sheetLandscape', age, gridValues(grid)) : text('sheetPortrait', age, gridValues(grid));

  /** Un jour écrit 2026-12-31, en toutes lettres : le même dans tous les fuseaux. */
  const days = new Intl.DateTimeFormat(lang.locale, { dateStyle: 'long', timeZone: 'UTC' });
  const dayText = day => days.format(new Date(day));

  /** L'état hors connexion : oui, ou non avec le nombre de fichiers gardés, s'il est connu (OFF-02). */
  const offlineText = (status, age) => {
    if (!status) return text('offlineNone', age);
    if (status.ready) return text('offlineYes', age);
    return text('offlineNo', age, { files: count('kept', status.kept), total: numbers.format(status.total) });
  };

  return {
    locale: lang.locale, text, count, either, zoneText, zonePlace, stepTexts, scaleTexts, shadeText, pencilText, complexityText, errorText, installSteps, durationText, zoneTimeText, zoneDurationText, watchText, paperText, sheetText, dayText, offlineText,
    ageTexts: lang.ages, expTexts: lang.exps, courseTexts: lang.courses, kindTexts: lang.kinds, sheetTexts: lang.sheets, stepNames: lang.steps, exampleTexts: lang.examples, zoneNames: lang.zoneNames
  };
}

/** Les textes affichés. Le français est la seule langue pour l'instant (NF-03). */
export const { locale, text, count, either, zoneText, zonePlace, stepTexts, scaleTexts, shadeText, pencilText, complexityText, errorText, installSteps, durationText, zoneTimeText, zoneDurationText, watchText, paperText, sheetText, dayText, offlineText, ageTexts, expTexts, courseTexts, kindTexts, sheetTexts, stepNames, exampleTexts, zoneNames } = createTexts(FR);
