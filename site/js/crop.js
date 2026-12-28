// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le cadre de recadrage : fonctions pures, testées sans navigateur (CAD-02 à CAD-04).
 * Le cadre `{ x, y, w, h }` est en pixels entiers de la photo d'origine, dont `size` donne `{ w, h }`. Si la
 * personne a tourné la photo, le cadre et `size` sont ceux de la photo tournée ; `turnFrame` ramène à l'origine.
 * `ratio` est la largeur du cadre divisée par sa hauteur ; 0 laisse le cadre libre.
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
/** De quoi ignorer une erreur d'arrondi avant de garder la partie entière. */
const TINY = 1e-6;

/** Les formats du cadre, en largeur (CAD-03). « sheet » vaut pour A5, A4 et A3, qui ont le même (PRJ-06). */
export const FORMATS = { sheet: Math.SQRT2, square: 1, photo: 3 / 2, wide: 2 };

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

/** Le plus petit cadre permis à ce rapport. */
const minFrame = (size, ratio) => {
  const least = minSide(size);
  return ratio ? { w: Math.ceil(least * Math.max(1, ratio)), h: Math.ceil(least * Math.max(1, 1 / ratio)) } : { w: least, h: least };
};

/**
 * Les rapports d'un format qui tiennent dans la photo : en largeur, puis en hauteur. Une photo petite ou très
 * allongée peut n'en permettre qu'un, ou aucun.
 * @param {keyof typeof FORMATS} format
 * @param {{ w: number, h: number }} size
 * @returns {number[]}
 */
export function ratios(format, size) {
  const r = FORMATS[format], least = minSide(size);
  return (r === 1 ? [1] : [r, 1 / r]).filter(v => Math.min(size.w, size.h * v, size.h, size.w / v) >= least - TINY);
}

/** La taille à ce rapport la plus proche de la largeur `w`, dans la place `room`. */
function sized(w, ratio, room, size) {
  const least = minSide(size);
  const most = Math.floor(Math.min(room.w, room.h * ratio) + TINY);
  const width = Math.max(least, clamp(Math.round(w), minFrame(size, ratio).w, most));
  return { w: width, h: clamp(Math.round(width / ratio), least, room.h) };
}

/**
 * Donne un rapport au cadre : même centre et même surface, tant que la photo le permet.
 * @param {{ x: number, y: number, w: number, h: number }} frame
 * @param {number} ratio 0 rend le cadre tel quel
 * @param {{ w: number, h: number }} size
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function shapeFrame(frame, ratio, size) {
  if (!ratio) return frame;
  const { w, h } = sized(Math.sqrt(frame.w * frame.h * ratio), ratio, size, size);
  return {
    x: clamp(Math.round(frame.x + (frame.w - w) / 2), 0, size.w - w),
    y: clamp(Math.round(frame.y + (frame.h - h) / 2), 0, size.h - h),
    w, h
  };
}

/** Les dimensions de la photo après des quarts de tour. */
export const turnSize = ({ w, h }, turns) => turns % 2 ? { w: h, h: w } : { w, h };

/**
 * Le même cadre, une fois la photo tournée (CAD-04).
 * @param {{ x: number, y: number, w: number, h: number }} frame
 * @param {{ w: number, h: number }} size la photo avant de tourner
 * @param {number} turns en quarts de tour vers la droite ; négatif, vers la gauche
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function turnFrame(frame, size, turns) {
  let { x, y, w, h } = frame, { w: across, h: down } = size;
  for (let i = ((turns % 4) + 4) % 4; i > 0; i--) {
    [x, y, w, h] = [down - y - h, x, h, w];
    [across, down] = [down, across];
  }
  return { x, y, w, h };
}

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
 * @param {number} [ratio] le rapport à garder ; le coin suit alors la diagonale du cadre
 * @returns {{ x: number, y: number, w: number, h: number }}
 */
export function moveFrame(frame, part, dx, dy, size, ratio = 0) {
  if (part === 'all') {
    return {
      ...frame,
      x: clamp(Math.round(frame.x + dx), 0, size.w - frame.w),
      y: clamp(Math.round(frame.y + dy), 0, size.h - frame.h)
    };
  }
  const west = part.endsWith('w'), north = part.startsWith('n');
  if (ratio) {
    const grown = ((west ? -dx : dx) * ratio + (north ? -dy : dy)) * ratio / (ratio * ratio + 1);
    if (!Math.round(grown)) return frame;
    const right = frame.x + frame.w, bottom = frame.y + frame.h;
    const room = { w: west ? right : size.w - frame.x, h: north ? bottom : size.h - frame.y };
    const { w, h } = sized(frame.w + grown, ratio, room, size);
    return { x: west ? right - w : frame.x, y: north ? bottom - h : frame.y, w, h };
  }
  const least = minSide(size);
  const [x, w] = moveEdge(frame.x, frame.w, dx, west, size.w, least);
  const [y, h] = moveEdge(frame.y, frame.h, dy, north, size.h, least);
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
 * @param {number} [ratio] le rapport à garder
 * @returns {{ frame: { x: number, y: number, w: number, h: number }, view: { zoom: number, x: number, y: number } }}
 */
export function zoomTo(zoom, frame, size, box, ratio = 0) {
  const fit = fitScale(size, box);
  const least = minFrame(size, ratio);
  const most = Math.max(1, Math.min(MAX_ZOOM, box.w / fit / least.w, box.h / fit / least.h));
  const z = clamp(zoom, 1, most);
  const seenW = box.w / fit / z, seenH = box.h / fit / z;
  let w = Math.min(frame.w, Math.max(least.w, Math.floor(seenW + TINY)));
  let h = Math.min(frame.h, Math.max(least.h, Math.floor(seenH + TINY)));
  if (ratio && (w < frame.w || h < frame.h)) ({ w, h } = sized(w, ratio, { w, h }, size));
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
