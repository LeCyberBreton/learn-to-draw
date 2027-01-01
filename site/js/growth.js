// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Moins d'aides au fil des leçons (ETA-05) : quand proposer l'expérience suivante. Fonctions pures, testées sans navigateur.
 */
import { EXPS } from './levels.js';

/** Le nombre de leçons terminées avant chaque proposition. */
export const LESSONS = 3;

/**
 * L'expérience suivante, avec moins d'aides d'office.
 * @param {string} exp une clé de `EXPS`
 * @returns {string | null} `null` s'il n'y en a plus
 */
export const nextExp = exp => {
  const all = Object.keys(EXPS);
  return all[all.indexOf(exp) + 1] ?? null;
};

/** Le compte de leçons gardé, ou zéro s'il est illisible. */
export const readCount = saved => Number.isSafeInteger(saved) && saved > 0 ? saved : 0;

/**
 * Vrai si cette leçon est à compter : une seule fois, et jamais l'image d'exemple, qui n'a pas de fichier (ETA-20).
 * @param {{ file?: Blob | null, counted?: boolean }} img l'image de la leçon
 */
export const isCounted = ({ file, counted }) => Boolean(file) && !counted;

/**
 * Vrai si l'écran de fin propose moins d'aides (ETA-05).
 * @param {string} exp
 * @param {number} lessons les leçons terminées avec cette expérience, depuis la dernière réponse
 */
export const offersLess = (exp, lessons) => lessons >= LESSONS && nextExp(exp) !== null;
