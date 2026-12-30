// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La réduction d'une grande photo hors du fil principal (PERF-05). La page envoie l'image décodée, sans copie ; ce fil
 * la libère dès qu'il en a tiré l'image de travail (PERF-06). Avec `cut`, il en tire aussi des morceaux compressés (`pieces.js`) ;
 * plus tard, la page peut envoyer ces morceaux à la place de l'image. `photo.js` est l'autre bout.
 */
import { cutPieces, joinPieces } from './pieces.js';
import { drawPart, settle } from './photo.js';

self.addEventListener('message', async ({ data: { bitmap, photo, w, h, part, turns, cut } }) => {
  try {
    const joined = bitmap ? null : await joinPieces(photo, part);
    const canvas = drawPart(new OffscreenCanvas(1, 1), bitmap ?? joined.canvas, w, h, joined?.part ?? part, turns);
    settle(canvas); // ici, et non dans la page
    if (!cut) bitmap?.close();
    const small = canvas.transferToImageBitmap();
    self.postMessage({ small }, { transfer: [small] });
  } catch (e) { // mémoire pleine, par exemple
    self.postMessage({ failed: true });
    return;
  }
  if (!cut) return;
  try {
    const pieces = await cutPieces(bitmap);
    self.postMessage({ pieces }, { transfer: pieces.pieces.map(p => p.bytes) });
  } catch (e) { // la page relira le fichier
    self.postMessage({ failed: true });
  }
});

self.postMessage({ ready: true });
