// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Les dessins finis, gardés dans leur propre base du navigateur (DON-09). Rien n'est envoyé. Le projet en cours a la sienne (`store.js`) :
 * effacer l'un ne touche pas l'autre. Testé avec une fausse base.
 */
import { jpegSize } from './project.js';

const NAME = 'dessins', VERSION = 1;
/** Les fiches, légères, se lisent toutes pour la liste ; les grandes images, une à la fois. */
const CARDS = 'fiches', IMAGES = 'images';
/** Le numéro du format d'une fiche. */
export const FORMAT = 1;
/** Le plus grand côté des images gardées et des vignettes, en pixels, et leur qualité JPEG (DON-10). */
export const SIDE = 1600, THUMB_SIDE = 320, QUALITY = 0.85;

/** Une base qui n'existe pas encore : la lire ne la crée pas. */
class Missing extends Error { }

/** Le jour d'une date, à l'heure de l'appareil, sous la forme 2026-12-31. */
export const dayOf = date => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(n => String(n).padStart(2, '0')).join('-');

/** Vrai pour un jour qui existe, écrit comme par `dayOf()`. */
export const isDay = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const isJpeg = bytes => bytes instanceof Uint8Array && jpegSize(bytes) !== null;

/** Recopie une fiche champ par champ, ou rien si elle est abîmée ou d'une version plus récente. */
function readCard(saved) {
  const { format, n, day, thumb } = saved ?? {};
  return format === FORMAT && Number.isSafeInteger(n) && n > 0 && isDay(day) && isJpeg(thumb) ? { n, day, thumb } : null;
}

/** Recopie les images d'un dessin ; un modèle abîmé manque, sans cacher le dessin. */
function readImages(saved) {
  const { photo, model } = saved ?? {};
  return isJpeg(photo) ? { photo, model: isJpeg(model) ? model : null } : null;
}

/**
 * @typedef {{ n: number, day: string, thumb: Uint8Array }} Card `n` : son numéro, qui suit l'ordre des ajouts sur cet appareil ; `thumb` : la vignette
 * @typedef {'done' | 'full' | 'blocked'} State `full` : la place manque ; `blocked` : le navigateur refuse
 */

/**
 * Ouvre l'accès aux dessins gardés. Aucune fonction n'échoue : la réponse dit ce qui s'est passé.
 * @param {() => IDBFactory | undefined} [factory]
 */
export function createGallery(factory = () => globalThis.indexedDB) {
  const open = create => new Promise((resolve, reject) => {
    const request = factory().open(NAME, VERSION);
    let missing = false;
    request.onupgradeneeded = () => {
      if (!create) { missing = true; request.transaction.abort(); return; }
      for (const name of [CARDS, IMAGES]) request.result.createObjectStore(name);
    };
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(missing ? new Missing() : request.error);
  });

  /**
   * Fait un travail en une seule transaction : tout est écrit, ou rien (DON-09).
   * @param {(stores: { cards: IDBObjectStore, images: IDBObjectStore }, answer: (value: any) => void) => void} work
   */
  async function run(mode, work, create = false) {
    const db = await open(create);
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction([CARDS, IMAGES], mode, { durability: 'strict' });
        let value;
        tx.oncomplete = () => resolve(value);
        tx.onabort = () => reject(tx.error);
        work({ cards: tx.objectStore(CARDS), images: tx.objectStore(IMAGES) }, v => { value = v; });
      });
    } finally {
      db.close();
    }
  }

  const ask = (request, then) => { request.onsuccess = () => then(request.result); };

  return {
    /** Les dessins gardés, du jour le plus récent au plus ancien ; un dessin illisible est ignoré. @returns {Promise<{ state: State, cards: Card[] }>} */
    async list() {
      try {
        const all = await run('readonly', ({ cards }, answer) => ask(cards.getAll(), answer));
        return { state: 'done', cards: all.map(readCard).filter(Boolean).sort((a, b) => b.day.localeCompare(a.day) || b.n - a.n) };
      } catch (e) { return { state: e instanceof Missing ? 'done' : 'blocked', cards: [] }; }
    },

    /** Les grandes images d'un dessin, ou rien s'il n'est plus lisible. @returns {Promise<{ photo: Uint8Array, model: Uint8Array | null } | null>} */
    async load(n) {
      try {
        return readImages(await run('readonly', ({ images }, answer) => ask(images.get(n), answer)));
      } catch (e) { return null; }
    },

    /**
     * Ajoute un dessin.
     * @param {{ day: string, thumb: Uint8Array, photo: Uint8Array, model: Uint8Array | null }} drawing des JPEG sans notes, de `bareJpeg()`
     * @returns {Promise<State>}
     */
    async add({ day, thumb, photo, model }) {
      try {
        await run('readwrite', ({ cards, images }) => ask(cards.getAllKeys(), keys => {
          const n = (keys.at(-1) ?? 0) + 1; // les clés sont rendues dans l'ordre
          cards.put({ format: FORMAT, n, day, thumb }, n);
          images.put({ photo, model }, n);
        }), true);
        return 'done';
      } catch (e) { return e?.name === 'QuotaExceededError' ? 'full' : 'blocked'; }
    },

    /** Efface un dessin et son modèle, sans corbeille (SUI-13). @returns {Promise<State>} */
    async remove(n) {
      try {
        await run('readwrite', ({ cards, images }) => { cards.delete(n); images.delete(n); });
        return 'done';
      } catch (e) { return e instanceof Missing ? 'done' : 'blocked'; }
    }
  };
}
