// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le lancement de l'analyse, vu de la page : dans un worker (ANA-02), ou par tranches dans la page si le navigateur
 * n'en a pas (PLT-02), pour le même résultat. Il dit l'avancement et s'arrête à la demande (ANA-03).
 */
import { createAnalysis } from './analysis.js';
import { arraysIn, free } from './image.js';
import { nextTask } from './pause.js';

const spawnWorker = () => new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });

/** Un worker sans demande s'endort après ce délai : bouger le réglage « Détails » n'en réveille donc qu'un seul. */
const REST_MS = 1000;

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
 * @param {Worker} worker
 * @param {object} image
 * @param {[string, object][]} kept ce qu'un worker endormi avait déjà calculé (`save()` dans `analysis.js`)
 * @returns {Promise<{ ask: (view: string, setting: number, onPart: (part: number) => void) => Promise<object>, sleep: () => Promise<[string, object][]> }>}
 *   `ask` demande une vue ; `sleep` arrête le worker et rend ce qu'il gardait
 */
const inWorker = (worker, image, kept) => new Promise((resolve, reject) => {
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
      const ready = kept.some(([name]) => name === 'greys'); // les pixels ne servent plus
      try { worker.postMessage({ image: ready ? { ...image, rgba: null } : image, kept }); } catch (e) { fail(); return; } // plus assez de mémoire pour la copie
      const ask = (view, setting, onPart) => new Promise((resolve, reject) => {
        asked.set(++last, { resolve, reject, onPart });
        worker.postMessage({ id: last, view, setting });
      });
      resolve({ ask, sleep: () => ask('sleep').finally(() => worker.terminate()) });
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
function bySlices(image, kept, pause, isClosed) {
  const analysis = createAnalysis(image, undefined, kept);
  let queue = Promise.resolve();
  const ask = (view, setting, onPart) => {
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
  return { ask };
}

/**
 * Ouvre l'analyse d'une image. Rien n'est calculé avant la première demande. Un worker garde bien plus de mémoire que ce qu'il a calculé :
 * il s'endort donc quand il n'a plus rien à faire, et un autre reprend la suite à la prochaine demande (PERF-06).
 * @param {{ w: number, h: number, rgba: Uint8ClampedArray, levels?: number, mm?: number, colored?: boolean }} image comme `createAnalysis()`
 * @param {{ spawn?: (() => Worker) | null, pause?: () => Promise<void>, rest?: number }} [options] `spawn` crée le worker ; `null` : dans la page ;
 *   `rest` : le délai avant qu'il s'endorme, en millisecondes
 */
export function openAnalysis(image, { spawn = spawnWorker, pause = nextTask, rest = REST_MS } = {}) {
  const kept = new Map(), asked = new Map();
  let worker = null, engine = null, closed = false;
  let saved = new Map(), waiting = 0, timer = 0, falling = null; // ce que gardait le worker endormi, les demandes en cours, et l'endormissement

  const start = async () => {
    const found = [...saved];
    saved = new Map();
    if (spawn) {
      try {
        worker = spawn();
        return await inWorker(worker, image, found);
      } catch (e) { worker = null; } // pas de worker, ou pas de modules dans les workers : par tranches
    }
    return bySlices(image, found, pause, () => closed);
  };
  const fallAsleep = async () => {
    try {
      const { sleep } = await engine;
      if (!sleep) return; // dans la page
      saved = new Map(await sleep());
    } catch (e) { /* le prochain worker recalcule tout */ }
    engine = worker = null;
  };
  const ask = async (view, setting, onPart = () => { }) => {
    clearTimeout(timer);
    waiting++;
    try {
      await falling;
      if (saved.has(view)) return saved.get(view);
      engine ??= start();
      return await (await engine).ask(view, setting, onPart);
    } finally {
      // Après l'analyse entière, la leçon commence : autant rendre la mémoire tout de suite.
      if (!--waiting && !closed) timer = setTimeout(() => { if (!waiting && !closed && engine) falling = fallAsleep().finally(() => { falling = null; }); }, view === 'result' ? 0 : rest);
    }
  };
  /** Les traits dépendent du détail, les valeurs et les couches du nombre de tons ; les autres vues, de rien. */
  const key = (view, setting) => ['score', 'forms', 'target', 'guides', 'scale', 'outline', 'busy', 'tally'].includes(view) ? view : `${view}${setting}`;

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
    /** Arrête tout calcul, tout de suite, et libère la mémoire (ANA-03) : les vues déjà rendues deviennent vides (PERF-06). */
    close() {
      closed = true;
      clearTimeout(timer);
      worker?.terminate();
      for (const found of [...kept.values(), ...saved.values()]) arraysIn(found).forEach(free);
      kept.clear();
      saved.clear();
    }
  };
}
