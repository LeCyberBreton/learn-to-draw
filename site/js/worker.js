// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file L'analyse hors du fil principal (ANA-02). La page envoie l'image, puis demande des vues ; ce fil répond la part
 * déjà faite, puis la vue, ou son échec. La demande `sleep` rend ce qu'il garde, avant que la page l'arrête. `runner.js` est l'autre bout.
 */
import { createAnalysis } from './analysis.js';
import { arraysIn } from './image.js';

let analysis;

/** Envoie une réponse. Les tableaux de `parts` partent sans copie : ils n'existent jamais en double (ANA-16). */
const send = (id, value, parts = value) => self.postMessage({ id, value }, { transfer: [...new Set(arraysIn(parts).map(v => v.buffer))] });

self.addEventListener('message', ({ data: { image, kept, id, view, setting } }) => {
  if (image) { analysis = createAnalysis({ ...image, own: true }, undefined, kept); return; }
  if (view === 'sleep') {
    const saved = analysis.save();
    send(id, saved, Object.fromEntries(saved));
    return;
  }
  try {
    const steps = analysis.steps(view, setting);
    let step;
    while (!(step = steps.next()).done) self.postMessage({ id, part: step.value });
    send(id, step.value);
    analysis.release();
  } catch (e) { // mémoire pleine, par exemple
    self.postMessage({ id, failed: true });
  }
});

self.postMessage({ ready: true });
