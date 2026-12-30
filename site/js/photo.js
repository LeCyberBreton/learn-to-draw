// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'ouverture d'une photo : ses dimensions d'abord, puis une image de travail réduite (PRJ-01, ANA-01).
 * Une photo refusée donne la raison, qui choisit le message (PERF-08). Rien n'est envoyé ni enregistré.
 */
import { nextTask } from './pause.js';
import { touching } from './pieces.js';

/** Le plus grand côté de l'image de travail, en pixels : sur téléphone, puis sur tablette et ordinateur (ANA-01). */
const PHONE_SIDE = 1200;
const TABLET_SIDE = 1600;
/** La largeur d'écran, dans son petit sens, à partir de laquelle ce n'est plus un téléphone (UX-09). */
const TABLET_WIDTH = 600;
/** Au-delà, l'image n'est pas ouverte : décodée, elle prendrait plus de 280 Mo et pourrait fermer la page. */
const MAX_PIXELS = 70e6;
/** Un échec au-dessus de cette taille peut venir de la mémoire ; en dessous, il vient du fichier. */
const HEAVY_PIXELS = 10e6;
/** En dessous de ce côté, ou au-delà de ce rapport entre les côtés, il n'y a rien à mettre dans les cases. */
export const MIN_SIDE = 100;
export const MAX_RATIO = 10;

/**
 * Le plus grand côté de l'image de travail sur cet écran.
 * @param {number} width largeur de l'écran, en pixels CSS
 * @param {number} height
 * @returns {number}
 */
export const maxSide = (width, height) => Math.min(width, height) < TABLET_WIDTH ? PHONE_SIDE : TABLET_SIDE;

/**
 * Les dimensions réduites, aux mêmes proportions ; une petite image n'est pas agrandie.
 * @param {number} w
 * @param {number} h
 * @param {number} side le plus grand côté permis
 * @param {number} [least] agrandir jusqu'à ce grand côté, pour une case (ETA-16)
 * @returns {{ w: number, h: number }} au moins 1 pixel de chaque côté
 */
export function workSize(w, h, side, least = 0) {
  const long = Math.max(w, h), k = Math.min(side / long, Math.max(1, least / long));
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}

/**
 * Pourquoi une image de cette taille ne peut pas servir.
 * @param {number} w
 * @param {number} h
 * @returns {''|'large'|'shape'} une clé des messages d'erreur ; vide si l'image convient
 */
export function refusal(w, h) {
  if (w * h > MAX_PIXELS) return 'large';
  if (Math.min(w, h) < MIN_SIDE || Math.max(w, h) > MAX_RATIO * Math.min(w, h)) return 'shape';
  return '';
}

/** Une photo qui ne s'ouvre pas ; `reason` est la clé du message : `photo`, `large` ou `shape`. */
export class PhotoError extends Error {
  /** @param {'photo'|'large'|'shape'} reason */
  constructor(reason) {
    super(reason);
    this.reason = reason;
  }
}

/** Le cosinus et le sinus de chaque quart de tour, sans erreur d'arrondi. */
const QUARTERS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

/**
 * Dessine une partie d'une image, tournée, pour remplir un rectangle du canvas.
 * @param {CanvasRenderingContext2D} ctx
 * @param {CanvasImageSource} image
 * @param {{ x: number, y: number, w: number, h: number }} part dans l'image, avant de tourner
 * @param {{ x: number, y: number, w: number, h: number }} place sur le canvas, après
 * @param {number} turns de 0 à 3 quarts de tour vers la droite (CAD-04)
 */
export function drawTurned(ctx, image, part, place, turns) {
  const [cos, sin] = QUARTERS[turns];
  const [w, h] = turns % 2 ? [place.h, place.w] : [place.w, place.h];
  ctx.setTransform(cos, sin, -sin, cos, place.x + place.w / 2, place.y + place.h / 2);
  ctx.drawImage(image, part.x, part.y, part.w, part.h, -w / 2, -h / 2, w, h);
}

/**
 * Dessine une partie d'une image, réduite à `w` × `h`, sur du blanc, puis la tourne.
 * @template {HTMLCanvasElement | OffscreenCanvas} T
 * @param {T} canvas redimensionné
 * @param {CanvasImageSource} image
 * @param {number} w
 * @param {number} h
 * @param {{ x: number, y: number, w: number, h: number }} part
 * @param {number} [turns]
 * @returns {T}
 */
export function drawPart(canvas, image, w, h, part, turns = 0) {
  [canvas.width, canvas.height] = turns % 2 ? [h, w] : [w, h];
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high'; // sans cela, une forte réduction crée de faux traits
  drawTurned(ctx, image, part, { x: 0, y: 0, w: canvas.width, h: canvas.height }, turns);
  return canvas;
}

/** Le navigateur peut remettre un dessin à plus tard : lire un pixel le fait faire tout de suite. */
export const settle = canvas => { canvas.getContext('2d').getImageData(0, 0, 1, 1); };

/** `drawPart()` dans la page. */
const drawHere = (image, ...how) => drawPart(document.createElement('canvas'), image, ...how);

const spawnReducer = () => new Worker(new URL('./reducer.js', import.meta.url), { type: 'module' });

/**
 * Au-delà, la photo est aussi gardée en morceaux (`Pieces`, de `pieces.js`) : la décoder de nouveau pour chaque case prendrait plus de
 * 16 Mo (PERF-06).
 */
const CUT_PIXELS = 4e6;

/** La prochaine réponse du worker. */
const answer = worker => new Promise((resolve, reject) => {
  worker.onmessage = e => resolve(e.data);
  worker.onerror = worker.onmessageerror = () => reject(new Error('worker'));
});

/**
 * Réduit une image dans un worker, car réduire 24 mégapixels fige la page (PERF-05) ; dans la page si le navigateur
 * ne sait pas le faire (PLT-02). Une image décodée est donnée au worker, qui la libère. Le worker s'arrête aussitôt après : sa mémoire
 * est rendue tout de suite (PERF-06).
 * @param {ImageBitmap | Pieces} image une image décodée, ou les morceaux d'une photo
 * @param {number} w
 * @param {number} h
 * @param {{ x: number, y: number, w: number, h: number }} part
 * @param {number} [turns]
 * @param {{ spawn?: () => Worker, here?: typeof drawHere, onCut?: (cut: Cut) => void }} [options] `onCut` : tirer aussi des morceaux de
 *   l'image, qui arrivent plus tard ; jamais appelée si le worker manque
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function drawAway(image, w, h, part, turns = 0, { spawn = spawnReducer, here = drawHere, onCut } = {}) {
  const joined = 'pieces' in image;
  let worker, busy = false;
  try {
    try {
      if (typeof OffscreenCanvas !== 'function') throw new Error('canvas');
      worker = spawn();
      await answer(worker);
    } catch (e) {
      if (joined) throw e;
      return here(image, w, h, part, turns);
    }
    let found = answer(worker);
    if (joined) worker.postMessage({ photo: image, w, h, part, turns });
    else worker.postMessage({ bitmap: image, w, h, part, turns, ...onCut && { cut: true } }, [image]);
    const { small } = await found;
    if (!small) throw new Error('reduce');
    if (onCut) { // les morceaux sont la réponse suivante
      busy = true;
      found = answer(worker).then(({ pieces = null }) => pieces, () => null).finally(() => worker.terminate());
      onCut({ ready: found, stop: () => worker.terminate() });
    }
    const canvas = here(small, small.width, small.height, { x: 0, y: 0, w: small.width, h: small.height });
    small.close();
    settle(canvas);
    await nextTask(); // la suite lit cette image : c'est une autre tâche
    return canvas;
  } finally {
    if (!busy) worker?.terminate();
  }
}

/**
 * Le découpage en cours d'une photo. Jusqu'à la fin, la photo entière reste décodée.
 * @typedef {{ ready: Promise<Pieces | null>, stop: () => void }} Cut `ready` : les morceaux, ou rien si le
 *   découpage échoue ; sans réponse après `stop()`
 */

/** Ce que fait le navigateur ; les tests donnent autre chose. */
const browser = {
  /** Les dimensions du fichier, orientation comprise, avant de le décoder en entier. */
  async measure(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = url; });
      return { width: img.naturalWidth, height: img.naturalHeight };
    } finally {
      URL.revokeObjectURL(url);
    }
  },
  decode: file => createImageBitmap(file, { imageOrientation: 'from-image' }),
  draw: drawAway
};

/**
 * Ouvre une photo et rend son image de travail. L'image décodée en entier est libérée aussitôt.
 * @param {Blob} file le fichier choisi
 * @param {number} side le plus grand côté de l'image de travail
 * @param {typeof browser} [tools]
 * @param {(cut: Cut) => void} [onCut] reçoit le découpage d'une grande photo, si le navigateur sait le faire
 * @returns {Promise<{ canvas: HTMLCanvasElement, width: number, height: number }>} l'image de travail, et les dimensions d'origine
 * @throws {PhotoError}
 */
export async function openPhoto(file, side, { measure, decode, draw } = browser, onCut = undefined) {
  let size;
  try { size = await measure(file); } catch (e) { throw new PhotoError('photo'); }
  const refused = refusal(size.width, size.height);
  if (refused) throw new PhotoError(refused);
  let bitmap;
  try {
    bitmap = await decode(file);
    const { w, h } = workSize(bitmap.width, bitmap.height, side);
    const { width, height } = bitmap; // un worker peut prendre l'image, dont la taille devient nulle
    return { canvas: await draw(bitmap, w, h, { x: 0, y: 0, w: width, h: height }, 0, { onCut: width * height > CUT_PIXELS ? onCut : undefined }), width, height };
  } catch (e) {
    throw new PhotoError(size.width * size.height > HEAVY_PIXELS ? 'large' : 'photo');
  } finally {
    bitmap?.close();
  }
}

/**
 * Relit la photo pour n'en garder que le cadre : l'image de travail est ainsi plus nette que l'aperçu agrandi.
 * @param {Blob} file
 * @param {number} side le plus grand côté de l'image de travail
 * @param {{ x: number, y: number, w: number, h: number }} frame en pixels de la photo d'origine
 * @param {number} turns les quarts de tour vers la droite, de 0 à 3
 * @param {typeof browser} [tools]
 * @param {number} [least] comme pour `workSize()`
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function cropPhoto(file, side, frame, turns, { decode, draw } = browser, least = 0) {
  const bitmap = await decode(file);
  try {
    const { w, h } = workSize(frame.w, frame.h, side, least);
    return await draw(bitmap, w, h, frame, turns);
  } finally {
    bitmap.close();
  }
}

/**
 * Comme `cropPhoto()`, sans décoder la photo entière : seuls les morceaux qui touchent le cadre servent (PERF-06).
 * @param {Pieces} photo
 * @param {number} side
 * @param {{ x: number, y: number, w: number, h: number }} frame
 * @param {number} turns
 * @param {typeof browser} [tools]
 * @param {number} [least]
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function cropPieces(photo, side, frame, turns, { draw } = browser, least = 0) {
  const { w, h } = workSize(frame.w, frame.h, side, least);
  return draw(touching(photo, frame), w, h, frame, turns);
}

/**
 * Le même cadre, tiré de l'aperçu : moins net, mais sans relire le fichier.
 * @param {HTMLCanvasElement} preview
 * @param {{ x: number, y: number, w: number, h: number }} frame en pixels de la photo d'origine
 * @param {{ w: number, h: number }} size la taille de la photo d'origine
 * @param {number} turns les quarts de tour vers la droite, de 0 à 3
 * @param {typeof browser} [tools]
 * @param {number} [least] comme pour `workSize()`
 * @returns {HTMLCanvasElement}
 */
export function cropPreview(preview, frame, size, turns, { draw } = { draw: drawHere }, least = 0) {
  const k = preview.width / size.w;
  const part = { x: frame.x * k, y: frame.y * k, w: frame.w * k, h: frame.h * k };
  const { w, h } = workSize(part.w, part.h, Infinity, least);
  return draw(preview, w, h, part, turns);
}
