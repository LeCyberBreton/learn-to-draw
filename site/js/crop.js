// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le cadre de recadrage : fonctions pures, testées sans navigateur (CAD-02).
 * Le cadre `{ x, y, w, h }` est en pixels entiers de la photo d'origine, dont `size` donne `{ w, h }`.
 * Le doigt, la souris, le clavier et les boutons passent tous par `moveFrame` et `zoomTo` (ACC-05).
 *
 * La vue `{ zoom, x, y }` dit quelle partie de la photo est à l'écran : `zoom` vaut 1 quand la photo entière
 * tient dans la zone d'affichage `box`, et `x`, `y` sont le point de la photo en haut à gauche de cette zone.
 * Le cadre est toujours visible en entier : la vue le suit.
 */
import { MAX_RATIO, MIN_SIDE } from './photo.js';

const MAX_ZOOM = 8;
/** L'espace entre deux cibles, en pixels CSS (ACC-06). */
const GAP = 8;

const clamp = (v, low, high) => Math.min(Math.max(v, low), high);

/** Le cadre plein : toute la photo. */
export const fullFrame = ({ w, h }) => ({ x: 0, y: 0, w, h });

/** Vrai si le cadre garde toute la photo. */
export const isFull = (frame, size) => frame.w === size.w && frame.h === size.h;

/**
 * Le plus petit côté permis. Un cadre valable donne toujours une image que `refusal` accepte (PERF-08) :
 * ni trop petite, ni trop étirée.
 */
export const minSide = ({ w, h }) => Math.max(MIN_SIDE, Math.ceil(Math.max(w, h) / MAX_RATIO));

/** Déplace le début ou la fin d'un côté du cadre, sans sortir de la photo ni passer sous la taille minimale. */
function moveEdge(start, length, d, first, total, least) {
  const end = start + length;
  if (!first) return [start, clamp(Math.round(end + d), start + least, total) - start];
  const moved = clamp(Math.round(start + d), 0, end - least);
  return [moved, end - moved];
}

/**
 * Déplace le cadre entier ou un de ses coins.
 * @param {{ x: number, y: number, w: number, h: number }} frame
 * @param {'all'|'nw'|'ne'|'sw'|'se'} part ce qui bouge ; `nw` est le coin en haut à gauche
 * @param {number} dx en pixels de la photo
 * @param {number} dy
 * @param {{ w: number, h: number }} size
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function moveFrame(frame, part, dx, dy, size) {
  if (part === 'all') {
    return {
      ...frame,
      x: clamp(Math.round(frame.x + dx), 0, size.w - frame.w),
      y: clamp(Math.round(frame.y + dy), 0, size.h - frame.h)
    };
  }
  const least = minSide(size);
  const [x, w] = moveEdge(frame.x, frame.w, dx, part.endsWith('w'), size.w, least);
  const [y, h] = moveEdge(frame.y, frame.h, dy, part.startsWith('n'), size.h, least);
  return { x, y, w, h };
}

/** Un appui sur une flèche, en pixels de la photo : un vingtième du grand côté, plus fin quand l'image est agrandie. */
export const arrowStep = (size, zoom) => Math.max(1, Math.round(Math.max(size.w, size.h) / 20 / zoom));

/** L'échelle qui fait tenir toute la photo dans la zone d'affichage, en pixels CSS par pixel de la photo. */
const fitScale = (size, box) => Math.min(box.w / size.w, box.h / size.h);

/** L'échelle d'une vue, en pixels CSS par pixel de la photo. */
export const viewScale = (view, size, box) => fitScale(size, box) * view.zoom;

/**
 * Ajuste la vue pour montrer le cadre en entier : elle glisse, puis réduit l'image s'il le faut.
 * @param {{ zoom: number, x: number, y: number }} view
 * @param {{ x: number, y: number, w: number, h: number }} frame
 * @param {{ w: number, h: number }} size
 * @param {{ w: number, h: number }} box la zone d'affichage, en pixels CSS
 * @returns {{ zoom: number, x: number, y: number }}
 */
export function follow(view, frame, size, box) {
  const fit = fitScale(size, box);
  const zoom = Math.max(1, Math.min(view.zoom, box.w / fit / frame.w, box.h / fit / frame.h));
  const axis = (at, start, length, total, seen) => {
    if (seen >= total) return (total - seen) / 2; // la photo tient : elle est centrée
    return clamp(clamp(at, 0, total - seen), start + length - seen, start);
  };
  return {
    zoom,
    x: axis(view.x, frame.x, frame.w, size.w, box.w / fit / zoom),
    y: axis(view.y, frame.y, frame.h, size.h, box.h / fit / zoom)
  };
}

/**
 * Agrandit ou réduit l'image sous le cadre, autour de son centre. Le cadre reste le même tant qu'il tient
 * dans la zone d'affichage ; au-delà, il se resserre sur ce qui est visible.
 * @param {number} zoom l'agrandissement voulu
 * @param {{ x: number, y: number, w: number, h: number }} frame
 * @param {{ w: number, h: number }} size
 * @param {{ w: number, h: number }} box
 * @returns {{ frame: { x: number, y: number, w: number, h: number }, view: { zoom: number, x: number, y: number } }}
 */
export function zoomTo(zoom, frame, size, box) {
  const fit = fitScale(size, box);
  const least = minSide(size);
  const most = Math.max(1, Math.min(MAX_ZOOM, Math.min(box.w, box.h) / fit / least));
  const z = clamp(zoom, 1, most);
  const seenW = box.w / fit / z, seenH = box.h / fit / z;
  const w = Math.min(frame.w, Math.max(least, Math.floor(seenW + 1e-6)));
  const h = Math.min(frame.h, Math.max(least, Math.floor(seenH + 1e-6)));
  const next = { x: Math.round(frame.x + (frame.w - w) / 2), y: Math.round(frame.y + (frame.h - h) / 2), w, h };
  const view = { zoom: z, x: next.x + (w - seenW) / 2, y: next.y + (h - seenH) / 2 };
  return { frame: next, view: follow(view, next, size, box) };
}

/**
 * Le centre des deux poignées d'un côté, à l'écran : sur les coins, ou écartées si le cadre est petit, pour
 * laisser entre elles la place d'une cible, qui déplace le cadre (ACC-06).
 * @param {number} start le début du cadre, en pixels CSS
 * @param {number} end sa fin
 * @param {number} tap la taille d'une cible
 * @param {number} total la taille de la zone tactile
 * @returns {[number, number]}
 */
export function handlePair(start, end, tap, total) {
  const spread = Math.max(end - start, 2 * (tap + GAP));
  const first = clamp((start + end - spread) / 2, tap / 2, Math.max(tap / 2, total - tap / 2 - spread));
  return [first, first + spread];
}
