// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La grande photo gardée en morceaux compressés, en mémoire vive seulement (ANA-01). Ouvrir une case ne décode que les morceaux
 * qu'elle touche, et non la photo entière (PERF-06). `reducer.js` s'en sert, hors du fil principal.
 */

/** Le côté d'un morceau, en pixels : décodé, il prend 4 Mo. */
export const PIECE = 1024;
/** La meilleure qualité, qui garde aussi la finesse des couleurs : l'analyse d'une case trouve les mêmes détails que dans le fichier (ETA-16). */
const FORMAT = { type: 'image/jpeg', quality: 1 };

/** Au-delà, une partie de la photo est réduite par bandes : réunie d'un coup, celle d'un projet à garder prendrait jusqu'à 96 Mo (PERF-06). */
const WHOLE_PIXELS = 4e6;
/** Les lignes ajoutées autour d'une bande, une fois réduites : le lissage y trouve les mêmes voisins, sans raccord visible. */
const EDGE = 4;

/** @typedef {{ x: number, y: number, w: number, h: number }} Box en pixels entiers de la photo */
/** @typedef {{ w: number, h: number, pieces: { box: Box, bytes: ArrayBuffer }[] }} Pieces la taille de la photo, et ses morceaux */

/**
 * Le découpage d'une photo, ligne par ligne.
 * @param {number} w
 * @param {number} h
 * @returns {Box[]} sans trou ni recouvrement
 */
export function pieceBoxes(w, h) {
  const out = [];
  for (let y = 0; y < h; y += PIECE) for (let x = 0; x < w; x += PIECE) out.push({ x, y, w: Math.min(PIECE, w - x), h: Math.min(PIECE, h - y) });
  return out;
}

/** Les pixels entiers qui contiennent une partie de la photo, sans en sortir. */
export function wholePixels(part, w, h) {
  const x = Math.max(0, Math.floor(part.x)), y = Math.max(0, Math.floor(part.y));
  return { x, y, w: Math.min(w, Math.ceil(part.x + part.w)) - x, h: Math.min(h, Math.ceil(part.y + part.h)) - y };
}

/**
 * La même photo, avec les seuls morceaux qui touchent une partie : les autres ne sont pas copiés vers le worker.
 * @param {Pieces} photo
 * @param {{ x: number, y: number, w: number, h: number }} part
 * @returns {Pieces}
 */
export function touching({ w, h, pieces }, part) {
  const a = wholePixels(part, w, h);
  return { w, h, pieces: pieces.filter(({ box: b }) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) };
}

/**
 * Compresse une photo décodée, un morceau après l'autre. Les octets restent dans des tableaux : un `Blob` pourrait être écrit sur le disque.
 * @param {ImageBitmap} bitmap
 * @returns {Promise<Pieces>}
 */
export async function cutPieces(bitmap) {
  const { width: w, height: h } = bitmap, pieces = [], canvas = new OffscreenCanvas(1, 1), ctx = canvas.getContext('2d', { willReadFrequently: true });
  for (const box of pieceBoxes(w, h)) {
    canvas.width = box.w; canvas.height = box.h;
    ctx.fillStyle = '#fff'; // une image transparente se pose sur du blanc, comme dans `drawPart()`
    ctx.fillRect(0, 0, box.w, box.h);
    ctx.drawImage(bitmap, -box.x, -box.y);
    const blob = await canvas.convertToBlob(FORMAT);
    pieces.push({ box, bytes: await blob.arrayBuffer() });
  }
  return { w, h, pieces };
}

/**
 * Réunit les morceaux qui touchent une partie de la photo, décodés un par un.
 * @param {Pieces} photo de `touching()`
 * @param {{ x: number, y: number, w: number, h: number }} part en pixels de la photo
 * @returns {Promise<{ canvas: OffscreenCanvas, part: { x: number, y: number, w: number, h: number } }>} l'image, et la place exacte de la partie dedans
 */
export async function joinPieces({ w, h, pieces }, part) {
  const around = wholePixels(part, w, h), canvas = new OffscreenCanvas(around.w, around.h), ctx = canvas.getContext('2d', { willReadFrequently: true });
  for (const { box, bytes } of pieces) {
    const piece = await createImageBitmap(new Blob([bytes], { type: FORMAT.type }));
    ctx.drawImage(piece, box.x - around.x, box.y - around.y);
    piece.close();
  }
  return { canvas, part: { ...part, x: part.x - around.x, y: part.y - around.y } };
}

/**
 * Les bandes d'une partie réduite à `h` lignes : chacune demande une rangée de morceaux environ.
 * @param {{ x: number, y: number, w: number, h: number }} part en pixels de la photo
 * @param {number} h
 * @returns {{ y: number, h: number, from: number, rows: number, part: { x: number, y: number, w: number, h: number } }[]} `y` et `h` : les lignes à
 *   garder, sans trou ni recouvrement ; `from` et `rows` : les lignes à dessiner, un peu plus larges ; `part` : ce qu'elles montrent de la photo
 */
export function stripsOf(part, h) {
  const k = part.h / h, each = part.w * part.h > WHOLE_PIXELS ? Math.max(1, Math.floor(PIECE / k)) : h, out = [];
  for (let y = 0; y < h; y += each) {
    const end = Math.min(h, y + each), from = Math.max(0, y - EDGE), rows = Math.min(h, end + EDGE) - from;
    out.push({ y, h: end - y, from, rows, part: { x: part.x, y: part.y + from * k, w: part.w, h: rows * k } });
  }
  return out;
}

/**
 * Une grande partie de la photo, réduite sans jamais être réunie en entier.
 * @param {Pieces} photo de `touching()`
 * @param {{ x: number, y: number, w: number, h: number }} part en pixels de la photo
 * @param {number} w
 * @param {number} h
 * @returns {Promise<OffscreenCanvas>}
 */
export async function shrinkPieces(photo, part, w, h) {
  const out = new OffscreenCanvas(w, h), ctx = out.getContext('2d', { willReadFrequently: true });
  ctx.imageSmoothingQuality = 'high';
  for (const strip of stripsOf(part, h)) {
    const { canvas, part: { x, y, w: wide, h: tall } } = await joinPieces(touching(photo, strip.part), strip.part);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, strip.y, w, strip.h);
    ctx.clip();
    ctx.drawImage(canvas, x, y, wide, tall, 0, strip.from, w, strip.rows);
    ctx.restore();
    ctx.getImageData(0, 0, 1, 1); // le dessin est fait : la bande peut être libérée
    canvas.width = 0;
  }
  return out;
}
