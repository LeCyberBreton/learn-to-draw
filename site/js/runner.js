// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le lancement de l'analyse, vu de la page : dans un worker (ANA-02), ou par tranches dans la page si le navigateur
 * n'en a pas (PLT-02), pour le même résultat. Il dit l'avancement et s'arrête à la demande (ANA-03).
 */
import { createAnalysis } from './analysis.js';

const spawnWorker = () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
/** Laisse la page répondre avant la tranche suivante. */
const nextTask = () => new Promise(resolve => setTimeout(resolve));

/** La durée d'une tranche, en millisecondes : assez courte pour qu'un appareil lent réponde en moins de 50 ms (PERF-05). */
const TURN_MS = 8;

/**
 * Fait dans la page un calcul par morceaux courts, en la laissant répondre toutes les quelques millisecondes.
 * @template T
 * @param {Generator<unknown, T>} steps
 * @param {() => boolean} isWanted faux : le calcul s'arrête
 * @param {{ pause?: () => Promise<void>, clock?: () => number }} [options]
 * @returns {Promise<T | null>} rien s'il a été arrêté
 */
export async function inTurns(steps, isWanted, { pause = nextTask, clock = () => performance.now() } = {}) {
  for (;;) {
    const start = clock();
    do {
      const { done, value } = steps.next();
      if (done) return value;
    } while (clock() - start < TURN_MS);
    await pause();
    if (!isWanted()) return null;
  }
}

/**
 * Confie l'image à un worker. La promesse échoue s'il ne démarre pas.
 * @returns {Promise<(view: string, setting: number, onPart: (part: number) => void) => Promise<object>>} la fonction qui demande une vue
 */
const inWorker = (worker, image) => new Promise((resolve, reject) => {
  const asked = new Map();
  let last = 0;
  const fail = () => {
    worker.terminate();
    const error = new Error('worker');
    reject(error); // sans effet s'il avait démarré
    for (const request of asked.values()) request.reject(error);
    asked.clear();
  };
  worker.addEventListener('error', fail);
  worker.addEventListener('messageerror', fail);
  worker.addEventListener('message', ({ data }) => {
    if (data.ready) {
      try { worker.postMessage({ image }); } catch (e) { fail(); return; } // plus assez de mémoire pour la copie
      resolve((view, setting, onPart) => new Promise((resolve, reject) => {
        asked.set(++last, { resolve, reject, onPart });
        worker.postMessage({ id: last, view, setting });
      }));
      return;
    }
    const request = asked.get(data.id);
    if (!request) return;
    if ('part' in data) { request.onPart(data.part); return; }
    asked.delete(data.id);
    if (data.failed) request.reject(new Error('analysis')); else request.resolve(data.value);
  });
});

/** Calcule dans la page, une tranche à la fois, une demande après l'autre. */
function bySlices(image, pause, isClosed) {
  const analysis = createAnalysis(image);
  let queue = Promise.resolve();
  return (view, setting, onPart) => {
    const run = async () => {
      const steps = analysis.steps(view, setting);
      for (;;) {
        await pause();
        if (isClosed()) throw new Error('closed');
        const { done, value } = steps.next();
        if (done) return value;
        onPart(value);
      }
    };
    const found = queue.then(run);
    queue = found.catch(() => { /* un échec n'arrête pas la demande suivante */ });
    return found;
  };
}

/**
 * Ouvre l'analyse d'une image. Rien n'est calculé avant la première demande.
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray, levels?: number, mm?: number, colored?: boolean }} image comme `createAnalysis()`
 * @param {{ spawn?: (() => Worker) | null, pause?: () => Promise<void> }} [options] `spawn` crée le worker ; `null` : dans la page
 */
export function openAnalysis(image, { spawn = spawnWorker, pause = nextTask } = {}) {
  const kept = new Map(), asked = new Map();
  let worker = null, engine = null, closed = false;

  const start = async () => {
    if (spawn) {
      try {
        worker = spawn();
        return await inWorker(worker, image);
      } catch (e) { worker = null; } // pas de worker, ou pas de modules dans les workers : par tranches
    }
    return bySlices(image, pause, () => closed);
  };
  const ask = async (view, setting, onPart = () => { }) => {
    engine ??= start();
    return (await engine)(view, setting, onPart);
  };
  /** Les traits dépendent du détail, les valeurs et les couches du nombre de tons ; les autres vues, de rien. */
  const key = (view, setting) => ['score', 'forms', 'target', 'guides', 'scale', 'outline', 'busy'].includes(view) ? view : `${view}${setting}`;

  return {
    /**
     * L'analyse entière ; ses vues sont ensuite gardées. La promesse échoue si le calcul échoue, et reste sans réponse
     * après `close()` dans un worker.
     * @param {number} detail
     * @param {(part: number) => void} onProgress la part déjà faite, de 0 à 1, qui ne recule jamais
     */
    async result(detail, onProgress) {
      const found = await ask('result', detail, onProgress);
      for (const [view, setting] of [['score'], ['target'], ['forms'], ['guides'], ['lines', detail], ['tones', found.levels], ['layers', found.levels]]) kept.set(key(view, setting), found[view]);
      return found;
    },
    /** Une vue déjà calculée, sinon rien (ANA-17). `setting` : le détail pour `lines`, le nombre de tons pour `tones` et `layers`. */
    peek: (view, setting) => kept.get(key(view, setting)),
    /** Calcule une vue qui manque ; la même demande n'est faite qu'une fois. `onProgress` : comme pour `result()`. */
    view(view, setting, onProgress) {
      const k = key(view, setting);
      if (kept.has(k)) return Promise.resolve(kept.get(k));
      if (!asked.has(k)) {
        asked.set(k, ask(view, setting, onProgress).then(found => { kept.set(k, found); return found; }).finally(() => asked.delete(k)));
      }
      return asked.get(k);
    },
    /** Arrête tout calcul, tout de suite, et libère la mémoire (ANA-03). */
    close() {
      closed = true;
      worker?.terminate();
      kept.clear();
    }
  };
}
