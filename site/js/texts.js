// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Choisit et complète les textes : ton de l'âge, emplacements, pluriels, nombres.
 * Aucun texte ici : ils sont dans `texts/`, un fichier par langue (I18N-01, I18N-02).
 */
import { AGES } from './levels.js';
import { FR } from './texts/fr.js';

/**
 * Le texte qui convient : unique, sinon par âge s'il existe, sinon tutoiement ou vouvoiement.
 * @param {string|{[k: string]: string}} entry
 * @param {string} age
 * @returns {string}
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

  /** Une étape à cet âge : titre, titre numéroté, consigne, pourquoi, astuce. */
  const stepTexts = (id, index, age) => {
    const { title, tip, why, extra } = lang.steps[id][age];
    return {
      title, tip,
      heading: text('stepHeading', age, { n: index + 1, title }),
      why: text('stepWhy', age, { why }),
      extra: text('stepExtra', age, { extra })
    };
  };

  /** La durée conseillée d'une étape. */
  const durationText = age => text('duration', age, { minutes: count('minutes', AGES[age].min ?? 0) });

  /** La grille à tracer sur une feuille A4 : orientation, cases et taille d'une case. */
  const paperText = (cols, rows, age) => {
    const land = cols > rows;
    const W = land ? 27.7 : 19, H = land ? 19 : 27.7; // A4 moins 1 cm de marge de chaque côté
    const size = numbers.format(Math.floor(Math.min(W / cols, H / rows) * 2) / 2);
    const values = { columns: count('columns', cols), rows: count('rows', rows), size };
    return land ? text('paperLandscape', age, values) : text('paperPortrait', age, values);
  };

  return {
    text, count, stepTexts, durationText, paperText,
    ageTexts: lang.ages, expTexts: lang.exps, exampleTexts: lang.examples, installSteps: lang.install
  };
}

/** Les textes affichés. Le français est la seule langue pour l'instant (NF-03). */
export const { text, stepTexts, durationText, paperText, ageTexts, expTexts, exampleTexts, installSteps } = createTexts(FR);
