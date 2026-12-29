// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La réduction d'une grande photo hors du fil principal (PERF-05). La page envoie l'image décodée, sans copie ; ce fil
 * la libère dès qu'il en a tiré l'image de travail (PERF-06). `photo.js` est l'autre bout.
 */
import { drawPart, settle } from './photo.js';

self.addEventListener('message', ({ data: { bitmap, w, h, part, turns } }) => {
  try {
    const canvas = drawPart(new OffscreenCanvas(1, 1), bitmap, w, h, part, turns);
    settle(canvas); // ici, et non dans la page
    bitmap.close();
    const small = canvas.transferToImageBitmap();
    self.postMessage({ small }, { transfer: [small] });
  } catch (e) { // mémoire pleine, par exemple
    self.postMessage({ failed: true });
  }
});

self.postMessage({ ready: true });
