// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file « Reprendre plus tard » (SUI-02) et « Reprendre » (PRJ-15) : garde le projet à la demande, le rouvre, puis suit la leçon. Sans la page ; testé sans navigateur.
 */
import { newId } from './project.js';

/** Plusieurs gestes de suite ne font qu'une écriture. */
export const SAVE_WAIT_MS = 400;

/**
 * Ce que les écrans montrent du projet gardé.
 * @param {{ stored: string, mine: boolean }} now `stored` : l'état de la base ; `mine` : le projet gardé est la leçon ouverte
 * @returns {{ button: boolean, mine: boolean, stored: boolean, resume: boolean, unreadable: boolean }} `button` : « Reprendre plus tard » ;
 *   `stored` : il y a quelque chose à effacer ; à l'accueil, `resume` : « Reprendre » ; `unreadable` : un projet à signaler (DON-02)
 */
export function shownFor({ stored, mine }) {
  const resume = stored === 'kept', unreadable = ['broken', 'newer'].includes(stored);
  return { button: !mine, mine, stored: resume || unreadable, resume, unreadable };
}

/**
 * @param {object} the
 * @param {ReturnType<typeof createStore>} the.store de `store.js`
 * @param {() => { owner: object, project: object } | null} the.lesson la leçon ouverte ; `owner` : son image, qui la distingue d'une autre
 * @param {(owner: object) => Promise<{ rgba: Uint8ClampedArray, copy: Uint8Array | null }>} the.picture ses images à garder
 * @param {() => void} the.onChange appelée après chaque changement de `now()`
 */
export function createKeeper({ store, lesson, picture, onChange }) {
  let stored = 'none', project = null, id = null, mine = null, busy = false, problem = '', timer, line = Promise.resolve();

  /** Une action après l'autre : une mise à jour ne passe pas devant un effacement. */
  const inLine = work => { const done = line.then(work); line = done.catch(() => { }); return done; };
  const isMine = () => mine !== null && lesson()?.owner === mine.owner;

  /** Retient ce que dit la base. */
  function learn({ state, id: found = '', project: read = null }) {
    stored = state;
    project = read;
    id = ['kept', 'broken', 'newer'].includes(state) ? found : null;
  }

  /** `last` : ce qui est écrit, ou en train de l'être ; `seen` : ce que la base contient, vu d'ici. */
  const follow = (owner, project) => ({ owner, id: project.id, last: JSON.stringify(project), seen: project });

  async function look() {
    learn(await inLine(store.find));
    onChange();
  }

  /** Écrit la place dans la leçon, si elle a changé. À appeler aussi avant de fermer la leçon. */
  async function flush() {
    clearTimeout(timer);
    if (!isMine()) return;
    const it = mine, next = { ...lesson().project, id: it.id }, text = JSON.stringify(next);
    if (text === it.last) return;
    it.last = text;
    const { state } = await inLine(async () => {
      const answer = await store.update(next, it.seen);
      if (answer.state === 'kept') it.seen = next;
      return answer;
    });
    if (mine !== it) return; // effacé, remplacé ou rouvert entre-temps
    if (['gone', 'moved'].includes(state)) { mine = null; problem = state; await look(); return; }
    if (state !== 'kept') it.last = ''; // le prochain geste réessaie
    problem = state === 'kept' ? '' : 'late';
    onChange();
  }

  return {
    flush,
    /** Relit l'état de la base, et oublie le dernier échec. */
    look() { problem = ''; return look(); },
    /**
     * `project` : le projet gardé, sans ses images, tel qu'à la dernière lecture ; `other` : son numéro, si ce n'est pas la leçon ouverte :
     * il n'est pas remplacé sans demander ; `problem` : le dernier échec.
     */
    now: () => ({ stored, project, other: isMine() && id === mine.id ? null : id, mine: isMine(), busy, problem }),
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
      const { owner } = open, next = { ...open.project, id: newId() };
      busy = true;
      problem = '';
      onChange();
      const answer = await inLine(async () => store.keep(next, await picture(owner), over)).catch(() => ({ state: 'blocked' }));
      busy = false;
      if (answer.state === 'kept') { mine = follow(owner, next); learn({ ...answer, project: next }); }
      else if (answer.state === 'other') learn({ ...answer, state: 'kept' });
      else problem = answer.state;
      onChange();
      if (answer.state === 'kept') flush(); // la personne a pu avancer pendant l'écriture
      return answer.state;
    },
    /**
     * Relit le projet gardé, en entier, pour le reprendre (PRJ-15). S'il ne s'ouvre pas, `now()` dit pourquoi.
     * @returns {Promise<{ project: object, images: { rgba: Uint8ClampedArray, copy: Uint8Array | null } } | null>}
     */
    async open() {
      const { images, ...answer } = await inLine(store.load);
      problem = answer.state === 'blocked' ? 'open' : '';
      if (!problem) learn(answer);
      onChange();
      return answer.state === 'kept' ? { project: answer.project, images } : null;
    },
    /** Suit la leçon ouverte à partir de `open()` : c'est de nouveau le projet gardé. */
    resume(kept) {
      const { owner, project: open } = lesson();
      mine = { ...follow(owner, { ...open, id: kept.id }), seen: kept };
      problem = '';
      onChange();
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
