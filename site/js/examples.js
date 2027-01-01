// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les petits exemples dessinés de chaque étape (SVG en ligne, rien à télécharger).
 */
import { greyOf, laidScale } from './image.js';
import { exampleTexts } from './texts.js';

const ink = color => `fill="none" stroke="${color}" stroke-linecap="round" stroke-linejoin="round"`;
const PEN = ink('#2A2522');
const LIGHT = 'fill="none" stroke="#8F857D" stroke-width="1.2"';

/** Une grille 3 × 3 avec ses lettres et ses numéros. */
const grid = () => {
  let s = '';
  for (let i = 0; i <= 3; i++) {
    s += `<line x1="${20 + i * 30}" y1="20" x2="${20 + i * 30}" y2="110" ${LIGHT}/>`;
    s += `<line x1="20" y1="${20 + i * 30}" x2="110" y2="${20 + i * 30}" ${LIGHT}/>`;
  }
  for (let i = 0; i < 3; i++) {
    s += `<text x="${35 + i * 30}" y="14" text-anchor="middle" font-size="10" fill="currentColor">${'ABC'[i]}</text>`;
    s += `<text x="10" y="${39 + i * 30}" text-anchor="middle" font-size="10" fill="currentColor">${i + 1}</text>`;
  }
  return s;
};

/** Une boule ombrée jusqu'au ton `last`, et une pastille par ton : les mêmes gris que la vue. */
const ball = (count, last = count - 1) => {
  const greys = laidScale(count).slice(0, last + 1).map(v => `rgb(${Array(3).fill(greyOf(v))})`), side = 84 / count;
  // Des ronds de plus en plus petits et clairs, décalés vers la lumière.
  const rounds = greys.slice(0, -1).map((fill, k) => {
    const size = (k + 1) / (count - 1);
    return `<circle cx="${40 + 10 * size}" cy="${32 + 10 * size}" r="${7 + 26 * size}" fill="${fill}"/>`;
  }).reverse().join('');
  return `<defs><clipPath id="ball"><circle cx="60" cy="52" r="34"/></clipPath></defs>` +
    `<g clip-path="url(#ball)"><rect x="20" y="10" width="90" height="90" fill="${greys.at(-1)}"/>${rounds}</g>` +
    `<circle cx="60" cy="52" r="34" ${PEN} stroke-width="1.5"/>` +
    greys.map((fill, k) => `<rect x="${18 + k * side}" y="96" width="${side - 3}" height="16" fill="${fill}" stroke="#2A2522"/>`).join('');
};

const BLUE = '#1F5FBF', ORANGE = '#B85C00', VIOLET = '#8E24AA';
/** Une boule vide. */
const RING = `<circle cx="60" cy="60" r="42" ${PEN} stroke-width="1.5"/>`;
const PEAR = `<path d="M38 96 C34 70 50 40 66 34 C84 30 98 52 94 76 C92 92 70 100 38 96Z" ${PEN} stroke-width="2"/>`;
const dots = (list, r, fill) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');

/** Le dessin de chaque exemple, sans sa description. */
const DRAWINGS = {
  grille: grid() + PEAR,
  points: grid() + `<path d="M36 80 L50 50 L66 34 L80 38 L94 80 L80 94 L36 80Z" ${ink(BLUE)} stroke-width="2"/>` +
    dots([[36, 80], [50, 50], [80, 38], [94, 80], [80, 94]], 3.5, BLUE),
  formes: `<circle cx="60" cy="74" r="30" ${PEN} stroke-width="2"/><circle cx="60" cy="38" r="17" ${PEN} stroke-width="2"/>` +
    `<path d="M60 21 L64 8" ${PEN} stroke-width="2"/><path d="M26 108 L94 108" ${LIGHT}/>` +
    `<path d="M30 102 L30 40 L90 40 L90 102 Z" ${ink(BLUE)} stroke-dasharray="4 4" stroke-width="1.5"/>`,
  traits: `<path d="M20 40 C45 30 75 30 100 40M20 44 C45 33 75 34 100 43M20 42 C45 32 75 32 100 41" ${LIGHT}/>` +
    `<text x="60" y="62" text-anchor="middle" font-size="10" fill="currentColor">${exampleTexts.traits.light}</text>` +
    `<path d="M20 86 C45 76 75 76 100 85" ${PEN} stroke-width="3"/>` +
    `<text x="60" y="108" text-anchor="middle" font-size="10" fill="currentColor">${exampleTexts.traits.firm}</text>`,
  carte: RING + `<path d="M96 38 C90 72 66 92 36 94 C70 112 112 84 96 38Z" ${ink(BLUE)} stroke-dasharray="4 5" stroke-width="2"/>`,
  textures: `<path d="M8 96 C36 54 78 50 112 82" ${LIGHT}/>` +
    `<path d="${[[20, 80], [38, 66], [58, 60], [78, 62], [96, 71]].map(([x, y]) => `M${x} ${y + 6}l-5 -13M${x + 3} ${y + 5}l0 -15M${x + 6} ${y + 6}l5 -12`).join('')}" ${PEN} stroke-width="2"/>`,
  fondre: `<defs><linearGradient id="fade"><stop offset=".1" stop-color="#D0D0D0"/><stop offset=".9" stop-color="#5E5E5E"/></linearGradient></defs>` +
    `<rect x="14" y="18" width="46" height="36" fill="#D0D0D0"/><rect x="60" y="18" width="46" height="36" fill="#5E5E5E"/><rect x="14" y="68" width="92" height="36" fill="url(#fade)"/>`,
  modeler: `<path d="M94 38 L60 96M100 48 L74 94M84 34 L48 95M101 66 L88 86" ${ink(BLUE)} stroke-width="3"/>` +
    dots([[36, 40], [48, 32], [32, 54], [46, 48], [60, 28], [40, 66]], 3, ORANGE) + RING,
  taches: RING + `<path d="M40 46 Q50 38 56 47 Q50 54 40 46ZM66 48 Q74 39 82 48 Q74 55 66 48ZM52 66 Q60 60 66 68 Q60 74 52 66ZM44 84 Q60 78 78 82 Q62 94 44 84Z" fill="${VIOLET}"/>`,
  details: grid() + `<rect x="50" y="50" width="30" height="30" fill="#D0D0D0" stroke="#2A2522" stroke-width="3"/><path d="M53 76 L66 53M59 78 L74 53M67 78 L78 60" ${ink(VIOLET)} stroke-width="2"/>`,
  couleurs: `<circle cx="38" cy="44" r="18" fill="#E9B949"/><circle cx="76" cy="40" r="16" fill="#5E93A1"/><circle cx="58" cy="78" r="20" fill="#D4857A"/>` +
    `<path d="M88 104 L108 70 L114 74 L94 108 Z" fill="#AD5A4D"/><path d="M88 104 L94 108 L86 112 Z" fill="#2A2522"/>`
};

/** L'exemple de chaque sous-étape ; plusieurs montrent le même geste. */
const EXAMPLE = {
  grille: 'grille', reperes: 'points', contours: 'formes', traits: 'traits', carte: 'carte', affiner: 'lumiere', textures: 'textures',
  fondre: 'fondre', modeler: 'modeler', taches: 'taches', details: 'details', accents: 'lumiere',
  encrage: 'traits', petits: 'lumiere', nuances: 'fondre',
  cases: 'grille', points: 'points', tour: 'formes', dessin: 'traits', claires: 'couleurs', foncees: 'couleurs'
};

/** Le schéma de l'échauffement, décrit pour les lecteurs d'écran : des lignes d'un point à l'autre, puis des ovales entre deux lignes (ETA-06). */
export const warmup = () => {
  const rows = [16, 30, 44, 58];
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${exampleTexts.echauffement.label}">` +
    dots(rows.flatMap(y => [[14, y], [106, y]]), 2.5, BLUE) + `<path d="${rows.map(y => `M14 ${y}H106`).join('')}" ${PEN} stroke-width="2"/>` +
    `<path d="M10 76H110M10 108H110" ${LIGHT}/>` +
    [26, 49, 72, 95].map(x => `<ellipse cx="${x}" cy="92" rx="10" ry="16" transform="rotate(12 ${x} 92)" ${PEN} stroke-width="2"/>`).join('') + '</svg>';
};

/**
 * L'exemple d'une sous-étape, décrit pour les lecteurs d'écran.
 * @param {{ id: string, tone: number }} sub la sous-étape
 * @param {number} tones le nombre de tons de gris de la leçon
 * @returns {string} le SVG
 */
export function example({ id, tone }, tones) {
  const name = tone ? 'tons' : EXAMPLE[id];
  const light = `<path d="M44 40 C48 32 56 30 60 34 C56 40 50 44 44 40Z" fill="#FFFFFF"/><path d="M60 86 C76 84 88 74 92 58 C96 78 80 90 60 86Z" fill="#111111"/>`;
  const drawing = name === 'tons' ? ball(tones, tone) : name === 'lumiere' ? ball(tones) + light : DRAWINGS[name];
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${exampleTexts[name].label}">${drawing}</svg>`;
}
