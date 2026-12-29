// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'analyse hors du fil principal (ANA-02). La page envoie l'image, puis demande des vues ; ce fil répond la part
 * déjà faite, puis la vue, ou son échec. `runner.js` est l'autre bout.
 */
import { createAnalysis } from './analysis.js';

let analysis;

self.addEventListener('message', ({ data: { image, id, view, setting } }) => {
  if (image) { analysis = createAnalysis(image); return; }
  try {
    const steps = analysis.steps(view, setting);
    let step;
    while (!(step = steps.next()).done) self.postMessage({ id, part: step.value });
    const { value } = step;
    // Les tableaux partent sans copie : ils n'existent jamais en double (ANA-16).
    const arrays = new Set([value, ...Object.values(value), ...Object.values(value.layers ?? {}), ...Object.values(value.guides ?? {})].filter(v => ArrayBuffer.isView(v)).map(v => v.buffer));
    self.postMessage({ id, value }, { transfer: [...arrays] });
    analysis.release();
  } catch (e) { // mémoire pleine, par exemple
    self.postMessage({ id, failed: true });
  }
});

self.postMessage({ ready: true });
