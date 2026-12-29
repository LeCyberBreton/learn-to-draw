// La mémoire d'une analyse, mesurée après chaque morceau du calcul (ANA-16). Lancé par runner.test.mjs dans un processus
// à part, avec --expose-gc et --single-threaded-gc : la mémoire libérée est alors comptée tout de suite, sans hasard.
// SPDX-License-Identifier: AGPL-3.0-only
import { createAnalysis } from '../../site/js/analysis.js';

const w = 1200, h = 800, size = w * h * 4;
/** Les tableaux en mémoire, en images de travail (4 octets par pixel). */
const used = () => { globalThis.gc(); return process.memoryUsage().arrayBuffers / size; };

/** Une image chargée, que seule l'analyse garde. */
function open() {
  const rgba = new Uint8ClampedArray(size);
  for (let i = 0; i < size; i++) rgba[i] = i * 7 + (i >> 9) * 31;
  return createAnalysis({ w, h, rgba, colored: process.argv.includes('colored'), drawing: process.argv.includes('drawing') });
}

function peak(analysis) {
  let most = 0;
  for (const part of analysis.steps('result', 3)) most = Math.max(most, part && used());
  return most;
}

const before = used(), analysis = open(), most = peak(analysis) - before;
analysis.release();
for (let turn = 0; turn < 10; turn++) { // le code compilé peut retenir un tableau libéré quelques tours de plus
  used();
  await new Promise(resolve => setImmediate(resolve));
}
console.log(JSON.stringify({ most, left: used() - before }));
analysis.release(); // l'analyse reste ouverte jusqu'ici
