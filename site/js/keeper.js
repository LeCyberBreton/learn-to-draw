// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file « Reprendre plus tard » (SUI-02) : garde le projet à la demande, puis suit la leçon. Sans la page ; testé sans navigateur.
 */
import { newId } from './project.js';

/** Plusieurs gestes de suite ne font qu'une écriture. */
export const SAVE_WAIT_MS = 400;

/**
 * Ce que les écrans montrent du projet gardé.
 * @param {{ offered: boolean, stored: string, mine: boolean }} now `offered` : l'application sait reprendre un projet ; `stored` : l'état
 *   de la base ; `mine` : le projet gardé est la leçon ouverte
 * @returns {{ button: boolean, mine: boolean, stored: boolean, told: boolean }} `button` : « Reprendre plus tard » ; `stored` : il y a
 *   quelque chose à effacer ; `told` : la vie privée parle du projet gardé
 */
export function shownFor({ offered, stored, mine }) {
  const some = ['kept', 'broken', 'newer'].includes(stored);
  return { button: offered && !mine, mine, stored: some, told: offered || some };
}

/**
 * @param {object} the
 * @param {ReturnType<typeof createStore>} the.store de `store.js`
 * @param {() => { owner: object, project: object } | null} the.lesson la leçon ouverte ; `owner` : son image, qui la distingue d'une autre
 * @param {(owner: object) => Promise<{ rgba: Uint8ClampedArray, copy: Uint8Array | null }>} the.picture ses images à garder
 * @param {() => void} the.onChange appelée après chaque changement de `now()`
 */
export function createKeeper({ store, lesson, picture, onChange }) {
  let stored = 'none', other = null, mine = null, busy = false, problem = '', timer, line = Promise.resolve();

  /** Une action après l'autre : une mise à jour ne passe pas devant un effacement. */
  const inLine = work => { const done = line.then(work); line = done.catch(() => { }); return done; };
  const isMine = () => mine !== null && lesson()?.owner === mine.owner;

  /** Retient ce que dit la base. */
  function learn({ state, id = '' }) {
    stored = state;
    other = ['kept', 'broken', 'newer'].includes(state) && id !== mine?.id ? id : null;
  }

  async function look() {
    learn(await inLine(store.find));
    onChange();
  }

  /** Écrit la place dans la leçon, si elle a changé. À appeler aussi avant de fermer la leçon. */
  async function flush() {
    clearTimeout(timer);
    if (!isMine()) return;
    const it = mine, project = { ...lesson().project, id: it.id }, text = JSON.stringify(project);
    if (text === it.last) return;
    it.last = text;
    const { state } = await inLine(() => store.update(project));
    if (mine !== it) return; // effacé ou remplacé entre-temps
    if (state === 'gone') { mine = null; problem = 'gone'; await look(); return; }
    if (state !== 'kept') it.last = ''; // le prochain geste réessaie
    problem = state === 'kept' ? '' : 'late';
    onChange();
  }

  return {
    flush,
    /** Relit l'état de la base, et oublie le dernier échec. */
    look() { problem = ''; return look(); },
    /** `other` : le numéro d'un autre projet gardé, à ne pas remplacer sans demander ; `problem` : le dernier échec. */
    now: () => ({ stored, other, mine: isMine(), busy, problem }),
    /** Après un geste dans la leçon : elle est écrite un peu plus tard. */
    track() {
      if (!isMine()) return;
      clearTimeout(timer);
      timer = setTimeout(flush, SAVE_WAIT_MS);
    },
    /**
     * Garde la leçon ouverte.
     * @param {string | null} over le projet que la personne accepte de remplacer
     * @returns {Promise<string>} l'état de la réponse ; `other` : il faut demander de nouveau
     */
    async keep(over) {
      const open = lesson();
      if (!open || busy) return '';
      const { owner } = open, project = { ...open.project, id: newId() };
      busy = true;
      problem = '';
      onChange();
      const answer = await inLine(async () => store.keep(project, await picture(owner), over)).catch(() => ({ state: 'blocked' }));
      busy = false;
      if (answer.state === 'kept') mine = { owner, id: project.id, last: JSON.stringify(project) };
      if (['kept', 'other'].includes(answer.state)) learn({ ...answer, state: 'kept' }); else problem = answer.state;
      onChange();
      if (answer.state === 'kept') flush(); // la personne a pu avancer pendant l'écriture
      return answer.state;
    },
    /** Efface le projet gardé (SUI-08). @returns {Promise<boolean>} faux si le navigateur a refusé */
    async erase() {
      clearTimeout(timer);
      const { state } = await inLine(store.erase);
      problem = state === 'none' ? '' : 'erase';
      if (state === 'none') { mine = null; learn({ state }); }
      onChange();
      return state === 'none';
    }
  };
}
