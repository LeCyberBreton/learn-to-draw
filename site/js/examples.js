// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les petits exemples dessinés de chaque étape (SVG en ligne, rien à télécharger).
 */

const S = (body, label) => `<svg viewBox="0 0 120 120" role="img" aria-label="${label}">${body}</svg>`;
const PEN = 'fill="none" stroke="#2A2522" stroke-linecap="round" stroke-linejoin="round"';
const LIGHT = 'fill="none" stroke="#B8AEA6" stroke-width="1.2"';

/** Une grille 3 × 3 avec ses lettres et ses numéros. */
const grid = () => {
  let s = '';
  for (let i = 0; i <= 3; i++) {
    s += `<line x1="${20 + i * 30}" y1="20" x2="${20 + i * 30}" y2="110" ${LIGHT}/>`;
    s += `<line x1="20" y1="${20 + i * 30}" x2="110" y2="${20 + i * 30}" ${LIGHT}/>`;
  }
  for (let i = 0; i < 3; i++) {
    s += `<text x="${35 + i * 30}" y="14" text-anchor="middle" font-size="10" fill="#6B625C">${'ABC'[i]}</text>`;
    s += `<text x="10" y="${39 + i * 30}" text-anchor="middle" font-size="10" fill="#6B625C">${i + 1}</text>`;
  }
  return s;
};

export const EXAMPLES = {
  grille: S(grid() + `<path d="M38 96 C34 70 50 40 66 34 C84 30 98 52 94 76 C92 92 70 100 38 96Z" ${PEN} stroke-width="2"/>` +
    `<circle cx="50" cy="50" r="3" fill="#AD5A4D"/><circle cx="80" cy="50" r="3" fill="#AD5A4D"/>`, 'Une grille de 3 cases sur 3, avec lettres et numéros, et une forme placée dedans'),
  formes: S(`<circle cx="60" cy="74" r="30" ${PEN} stroke-width="2"/><circle cx="60" cy="38" r="17" ${PEN} stroke-width="2"/>` +
    `<path d="M60 21 L64 8" ${PEN} stroke-width="2"/><path d="M26 108 L94 108" ${LIGHT}/>` +
    `<path d="M30 102 L30 40 L90 40 L90 102 Z" ${PEN} stroke="#D4857A" stroke-dasharray="4 4" stroke-width="1.5"/>`, 'Une poire construite avec deux cercles, dans son enveloppe en pointillés'),
  contours: S(`<path d="M20 40 C45 30 75 30 100 40" fill="none" stroke="#C9BDB3" stroke-width="1"/>` +
    `<path d="M20 44 C45 33 75 34 100 43" fill="none" stroke="#C9BDB3" stroke-width="1"/>` +
    `<path d="M20 42 C45 32 75 32 100 41" fill="none" stroke="#C9BDB3" stroke-width="1"/>` +
    `<text x="60" y="62" text-anchor="middle" font-size="10" fill="#6B625C">d’abord léger…</text>` +
    `<path d="M20 86 C45 76 75 76 100 85" ${PEN} stroke-width="3"/>` +
    `<text x="60" y="108" text-anchor="middle" font-size="10" fill="#6B625C">…puis un trait sûr</text>`, 'Des traits légers et hésitants, puis un seul trait appuyé'),
  valeurs: S(`<defs><clipPath id="ball"><circle cx="60" cy="52" r="34"/></clipPath></defs>` +
    `<g clip-path="url(#ball)"><rect x="20" y="10" width="90" height="90" fill="#6E6762"/>` +
    `<circle cx="50" cy="42" r="33" fill="#B5ADA7"/><circle cx="44" cy="36" r="15" fill="#FFFFFF"/></g>` +
    `<circle cx="60" cy="52" r="34" ${PEN} stroke-width="1.5"/>` +
    `<rect x="18" y="96" width="26" height="16" fill="#FFFFFF" stroke="#2A2522"/><rect x="47" y="96" width="26" height="16" fill="#B5ADA7" stroke="#2A2522"/><rect x="76" y="96" width="26" height="16" fill="#6E6762" stroke="#2A2522"/>`,
  'Une boule ombrée avec trois tons seulement : blanc, gris, foncé'),
  couleurs: S(`<circle cx="38" cy="44" r="18" fill="#E9B949"/><circle cx="76" cy="40" r="16" fill="#5E93A1"/><circle cx="58" cy="78" r="20" fill="#D4857A"/>` +
    `<path d="M88 104 L108 70 L114 74 L94 108 Z" fill="#AD5A4D"/><path d="M88 104 L94 108 L86 112 Z" fill="#2A2522"/>`, 'Des taches de couleur et un crayon')
};
