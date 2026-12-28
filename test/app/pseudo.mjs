// Pseudo-langue : le français avec des accents et des textes allongés de 30 % (I18N-05).
// SPDX-License-Identifier: AGPL-3.0-only

const ACCENTS = { a: 'á', e: 'ë', i: 'ï', o: 'ö', u: 'ü', c: 'ç', n: 'ñ', y: 'ÿ', A: 'Å', E: 'Ê', I: 'Î', O: 'Ø', U: 'Û', C: 'Ç' };
/** Les emplacements et les balises, à garder tels quels. */
const KEPT = /(\{\w+\}|<[^>]+>)/;

/** Un texte allongé de 30 % au moins, entre crochets : un texte coupé à l'écran se voit. */
export function pseudoText(s) {
  const accented = s.split(KEPT).map((part, i) => i % 2 ? part : part.replace(/[a-z]/gi, c => ACCENTS[c] ?? c)).join('');
  return `[${accented}${' lörem'.repeat(Math.ceil(s.length * 0.3 / 6))}]`;
}

/** Tous les textes d'une langue transformés, avec les mêmes clés. `locale` reste celle du français. */
export function pseudoLanguage(lang) {
  const convert = v => typeof v === 'string' ? pseudoText(v)
    : Array.isArray(v) ? v.map(convert)
      : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, convert(x)]));
  return { ...convert(lang), locale: lang.locale };
}
