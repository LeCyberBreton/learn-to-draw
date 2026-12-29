// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Le projet gardé dans la base de données du navigateur, IndexedDB (DON-01, DON-07). Rien n'est envoyé.
 * Chaque action ouvre la base, puis la ferme : un autre onglet peut toujours l'effacer. Testé avec une fausse base.
 */
import { readImages, readProject } from './project.js';

/** La base et le numéro de sa structure ; le format du projet a le sien (`project.js`). */
const NAME = 'dessin', VERSION = 1;
/** La place dans la leçon, légère et souvent récrite, est à part des images, écrites une seule fois. */
const PROJECT = 'projet', IMAGES = 'images';
/** Un seul projet est gardé : il a toujours la même clé. */
const KEY = 'seul';

/** Une base qui n'existe pas encore, et qu'on ne crée pas pour la lire. */
class Missing extends Error { }

/** Pourquoi une action a échoué. */
const reason = e => ({ QuotaExceededError: 'full', VersionError: 'newer' }[e?.name] ?? 'blocked');

/** Le numéro d'un projet gardé, même abîmé. */
const idOf = saved => typeof saved?.id === 'string' ? saved.id : '';

/** Vrai si deux projets, une fois vérifiés, sont au même endroit. */
const isSame = (one, other) => JSON.stringify(readProject(one)) === JSON.stringify(readProject(other));

/**
 * @typedef {{ state: 'none' | 'kept' | 'broken' | 'newer' | 'other' | 'gone' | 'moved' | 'full' | 'blocked', id?: string }} Answer
 *   `broken`, `newer` : un projet illisible, ou d'une version plus récente ; `other` : un autre projet est gardé, `id` est le sien ;
 *   `gone` : le projet n'est plus là ; `moved` : il a avancé dans un autre onglet ; `full` : la place manque ; `blocked` : le navigateur refuse
 */

/**
 * Ouvre l'accès au projet gardé. Aucune fonction n'échoue : la réponse dit ce qui s'est passé.
 * @param {() => IDBFactory | undefined} [factory]
 */
export function createStore(factory = () => globalThis.indexedDB) {
  /** Ouvre la base, dans sa version actuelle si `version` est `null` ; sans `create`, une base absente le reste : lire n'écrit rien. */
  const open = (version, create) => new Promise((resolve, reject) => {
    const request = factory().open(NAME, version ?? undefined);
    let missing = false;
    request.onupgradeneeded = ({ oldVersion }) => {
      if (oldVersion === 0 && !create) { missing = true; request.transaction.abort(); return; }
      if (oldVersion < 1) for (const name of [PROJECT, IMAGES]) request.result.createObjectStore(name);
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close(); // un autre onglet efface la base
      resolve(db);
    };
    request.onerror = () => reject(missing ? new Missing() : request.error);
  });

  /**
   * Fait un travail en une seule transaction : tout est écrit, ou rien (DON-07).
   * @param {(tx: IDBTransaction, answer: (value: any) => void) => void} work
   */
  async function run(mode, work, { version = VERSION, create = false } = {}) {
    const db = await open(version, create);
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction([...db.objectStoreNames], mode, { durability: 'strict' });
        let value;
        tx.oncomplete = () => resolve(value);
        tx.onabort = () => reject(tx.error);
        work(tx, v => { value = v; });
      });
    } finally {
      db.close();
    }
  }

  const get = (tx, name, then) => { const request = tx.objectStore(name).get(KEY); request.onsuccess = () => then(request.result); };
  const failed = e => ({ state: e instanceof Missing ? 'none' : reason(e) });

  return {
    /** Ce qui est gardé, sans lire les images. @returns {Promise<Answer & { project?: object }>} */
    async find() {
      try {
        return await run('readonly', (tx, answer) => get(tx, PROJECT, saved =>
          answer(saved === undefined ? { state: 'none' } : { ...readProject(saved), id: idOf(saved) })));
      } catch (e) { return failed(e); }
    },

    /**
     * Le projet entier, vérifié.
     * @returns {Promise<Answer & { project?: object, images?: { rgba: Uint8ClampedArray, copy: Uint8Array | null } }>}
     */
    async load() {
      try {
        return await run('readonly', (tx, answer) => get(tx, PROJECT, saved => get(tx, IMAGES, pictures => {
          if (saved === undefined) { answer({ state: 'none' }); return; }
          const found = readProject(saved), images = found.project && readImages(pictures, found.project);
          answer(found.state === 'kept' && !images ? { state: 'broken', id: idOf(saved) } : { ...found, id: idOf(saved), images });
        })));
      } catch (e) { return failed(e); }
    },

    /**
     * Garde un projet et ses images. Un autre projet n'est remplacé que si la personne l'a accepté, même s'il vient d'un autre onglet.
     * @param {{ id: string }} project de `projectOf()`
     * @param {{ rgba: Uint8ClampedArray, copy: Uint8Array | null }} images
     * @param {string | null} over le numéro du projet que la personne accepte de remplacer
     * @returns {Promise<Answer>} `kept` si c'est écrit
     */
    async keep(project, { rgba, copy }, over) {
      try {
        return await run('readwrite', (tx, answer) => get(tx, PROJECT, saved => {
          if (saved !== undefined && ![project.id, over].includes(idOf(saved))) { answer({ state: 'other', id: idOf(saved) }); return; }
          tx.objectStore(PROJECT).put(project, KEY);
          tx.objectStore(IMAGES).put({ id: project.id, rgba, copy }, KEY);
          answer({ state: 'kept', id: project.id });
        }), { create: true });
      } catch (e) { return failed(e); }
    },

    /**
     * Met à jour la place dans la leçon, si ce projet est toujours celui qui est gardé, et là où cet onglet l'a laissé.
     * @param {{ id: string }} project
     * @param {object} seen le projet tel que cet onglet l'a lu ou écrit en dernier
     * @returns {Promise<Answer>}
     */
    async update(project, seen) {
      try {
        return await run('readwrite', (tx, answer) => get(tx, PROJECT, saved => {
          if (idOf(saved) !== project.id) { answer({ state: 'gone' }); return; }
          if (!isSame(saved, seen)) { answer({ state: 'moved' }); return; }
          tx.objectStore(PROJECT).put(project, KEY);
          answer({ state: 'kept', id: project.id });
        }));
      } catch (e) { return e instanceof Missing ? { state: 'gone' } : failed(e); }
    },

    /** Efface le projet, ses images, puis la base elle-même, quelle que soit sa version (SUI-08). @returns {Promise<Answer>} `none` si tout est effacé */
    async erase() {
      try {
        await run('readwrite', tx => { for (const name of tx.objectStoreNames) tx.objectStore(name).clear(); }, { version: null })
          .catch(e => { if (!(e instanceof Missing)) throw e; });
        await new Promise((resolve, reject) => {
          const request = factory().deleteDatabase(NAME);
          request.onsuccess = request.onblocked = resolve; // bloquée par un autre onglet : elle est déjà vide, et partira avec lui
          request.onerror = () => reject(request.error);
        });
        return { state: 'none' };
      } catch (e) { return failed(e); }
    }
  };
}
