// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Choisit et complète les textes : ton de l'âge, emplacements, pluriels, nombres.
 * Aucun texte ici : ils sont dans `texts/`, un fichier par langue (I18N-01, I18N-02).
 */
import { AGES, toneStep } from './levels.js';
import { cellSize } from './image.js';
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

  /** Les noms des tons, du plus clair au plus foncé. */
  const scaleNames = (age, levels) => pick(lang.scale[levels], age);

  /** Les pastilles de l'échelle de gris, numérotées à partir de 1 (NIV-07). */
  const scaleTexts = (age, levels) => scaleNames(age, levels).map((name, k) => text('scaleItem', age, { n: numbers.format(k + 1), name }));

  /**
   * Les termes expliqués à cette étape : ceux qui y apparaissent pour la première fois dans la leçon (SEN-03).
   * Pour les enfants et les ados, un mot difficile est remplacé, pas expliqué. Les noms de l'échelle de gris comptent aussi.
   */
  const newTerms = (id, age, levels) => {
    if (AGES[age].tu) return [];
    const uses = (step, name) => {
      const { title, tip, why } = lang.steps[step][age];
      return words(`${title} ${tip} ${why} ${step === toneStep(age) ? scaleNames(age, levels).join(' ') : ''}`).includes(words(name));
    };
    return Object.values(lang.terms)
      .map(({ name, meaning }) => ({ name: pick(name, age), meaning }))
      .filter(({ name }) => AGES[age].steps.find(step => uses(step, name)) === id)
      .map(term => text('stepTerm', age, term));
  };

  /** Une étape à cet âge, avec le nombre de tons choisi : titre, position dans la leçon, consigne, termes expliqués, pourquoi, astuce. */
  const stepTexts = (id, index, age, levels = AGES[age].tones) => {
    const { title, tip, why, extra } = lang.steps[id][age];
    return {
      title,
      tip: fill(tip, { levels: numbers.format(levels) }),
      count: text('stepCount', age, { n: index + 1, total: AGES[age].steps.length }),
      terms: newTerms(id, age, levels),
      why: text('stepWhy', age, { why }),
      extra: text('stepExtra', age, { extra })
    };
  };

  /** Un message d'erreur : ce qui s'est passé, pourquoi, et quoi faire (UX-05). */
  const errorText = (id, age) => {
    const { what, why, fix } = lang.errors[id][age];
    return `${what} ${why} ${fix}`;
  };

  /** Les étapes d'installation sur un type d'appareil. */
  const installSteps = (platform, age) => pick(lang.install[platform], age);

  /** La durée conseillée d'une étape. */
  const durationText = age => text('duration', age, { minutes: count('minutes', AGES[age].min ?? 0) });

  /** La grille à tracer sur une feuille A4 : orientation, cases et taille d'une case. */
  const paperText = (cols, rows, age) => {
    const values = { columns: count('columns', cols), rows: count('rows', rows), size: numbers.format(cellSize(cols, rows)) };
    return cols > rows ? text('paperLandscape', age, values) : text('paperPortrait', age, values);
  };

  /** L'état hors connexion : oui, ou non avec le nombre de fichiers gardés, s'il est connu (OFF-02). */
  const offlineText = (status, age) => {
    if (!status) return text('offlineNone', age);
    if (status.ready) return text('offlineYes', age);
    return text('offlineNo', age, { files: count('kept', status.kept), total: numbers.format(status.total) });
  };

  return {
    text, count, stepTexts, scaleTexts, errorText, installSteps, durationText, paperText, offlineText,
    ageTexts: lang.ages, expTexts: lang.exps, exampleTexts: lang.examples
  };
}

/** Les textes affichés. Le français est la seule langue pour l'instant (NF-03). */
export const { text, stepTexts, scaleTexts, errorText, installSteps, durationText, paperText, offlineText, ageTexts, expTexts, exampleTexts } = createTexts(FR);
