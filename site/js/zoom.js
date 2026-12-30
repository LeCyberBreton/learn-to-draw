// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le zoom de la leçon : fonctions pures, testées sans navigateur (UX-11, UX-13). Les gestes et le dessin sont dans `viewer.js`.
 *
 * Un regard `{ zoom, x, y }` dit quelle partie de l'image est montrée : `zoom` vaut 1 quand elle est entière ; `x` et `y`
 * sont le point du centre, en parts de l'image, de 0 à 1. Il ne dépend pas de la taille affichée : le même regard montre
 * donc le même endroit sur l'étape et sur le rendu final.
 */

/** @typedef {{ zoom: number, x: number, y: number }} Look */

/** L'image entière. */
export const WHOLE = Object.freeze({ zoom: 1, x: 0.5, y: 0.5 });

/** Ce que multiplie un appui sur « + », et ce que montre un double appui. */
export const ZOOM_STEP = 1.4, TAP_ZOOM = 2.5;
/** Un appui sur une flèche déplace le regard d'un tiers de ce qui est montré. */
const MOVE_STEP = 1 / 3;
/** L'agrandissement permis même quand la grille a une seule ligne, dont une case remplit déjà la hauteur. */
const LEAST_MOST = 3;

const clamp = (v, least, most) => Math.min(Math.max(v, least), most);

/**
 * Le plus grand zoom : une case entière remplit le cadre de l'image, dans un sens au moins.
 * @param {number} cols
 * @param {number} rows
 */
export const maxZoom = (cols, rows) => Math.max(LEAST_MOST, Math.min(cols, rows));

/**
 * Ramène un regard dans ses limites : l'image remplit toujours son cadre.
 * @param {Look} look
 * @param {number} most le plus grand zoom
 * @returns {Look}
 */
export function keepIn({ zoom, x, y }, most) {
  const z = clamp(zoom, 1, most), half = 0.5 / z;
  return { zoom: z, x: clamp(x, half, 1 - half), y: clamp(y, half, 1 - half) };
}

/** La partie montrée, en parts de l'image. */
export const seen = ({ zoom, x, y }) => ({ x: x - 0.5 / zoom, y: y - 0.5 / zoom, w: 1 / zoom, h: 1 / zoom });

/**
 * Le point de l'image placé à un endroit du cadre.
 * @param {Look} look
 * @param {{ x: number, y: number }} at en parts du cadre, de 0 à 1
 */
export const pointAt = ({ zoom, x, y }, at) => ({ x: x + (at.x - 0.5) / zoom, y: y + (at.y - 0.5) / zoom });

/**
 * Le regard qui place un point de l'image à un endroit du cadre : ce qui est sous les doigts y reste.
 * @param {{ x: number, y: number }} point en parts de l'image
 * @param {{ x: number, y: number }} at en parts du cadre
 * @param {number} zoom l'agrandissement voulu
 * @param {number} most
 * @returns {Look}
 */
export function hold(point, at, zoom, most) {
  const z = clamp(zoom, 1, most);
  return keepIn({ zoom: z, x: point.x - (at.x - 0.5) / z, y: point.y - (at.y - 0.5) / z }, most);
}

/** Agrandit ou réduit autour du centre. */
export const zoomBy = (look, factor, most) => keepIn({ ...look, zoom: look.zoom * factor }, most);

/** Un appui sur une flèche : vers la droite, on voit ce qui est plus à droite. */
export const step = (look, dx, dy, most) => keepIn({ ...look, x: look.x + dx * MOVE_STEP / look.zoom, y: look.y + dy * MOVE_STEP / look.zoom }, most);

/**
 * Le sens d'une flèche ou d'un geste sur l'image, à partir du sens à l'écran : à l'envers, la droite de l'écran est la gauche de
 * l'image (IMG-04), et dans le miroir aussi (IMG-07) ; avec les deux, elle redevient la droite.
 * @param {number} dx
 * @param {number} dy
 * @param {{ flip?: boolean, mirror?: boolean }} view
 * @returns {[number, number]}
 */
export const onImage = (dx, dy, { flip = false, mirror = false }) => [flip === mirror ? dx : -dx, flip ? -dy : dy];

/** Un double appui : agrandit à cet endroit, ou remontre toute l'image. */
export const toggle = (look, at, most) => look.zoom > 1 ? WHOLE : hold(pointAt(look, at), at, TAP_ZOOM, most);

/**
 * Le nom de la case au centre, comme « C3 » : la lettre de sa colonne, puis le numéro de sa ligne (GRI-01).
 * @param {Look} look
 * @param {number} cols
 * @param {number} rows
 */
export const cellAt = ({ x, y }, cols, rows) => {
  const at = (part, count) => clamp(Math.floor(part * count), 0, count - 1);
  return String.fromCharCode(65 + at(x, cols)) + (at(y, rows) + 1);
};
