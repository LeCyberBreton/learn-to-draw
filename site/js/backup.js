// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La copie de tous les dessins dans un seul fichier (EXP-01), et sa relecture (EXP-04). Son format est décrit dans
 * documentation/application/architecture.md. Testé sans navigateur.
 */
import { SIDE, isDay } from './gallery.js';
import { bareJpeg, jpegSize } from './project.js';
import { createZip, openZip } from './zip.js';

/** Le numéro du format de la copie (EXP-05). */
export const BACKUP_FORMAT = 1;
/** Le fichier qui décrit les dessins. */
export const INDEX = 'donnees.json';

/** Le nom de l'application, écrit dans la copie. */
const APP = 'apprendre-a-dessiner';
/** Les plus grandes tailles lues, en octets : bien plus que ce que l'application écrit. */
const INDEX_MOST = 2 ** 20, IMAGE_MOST = 2 ** 24;

/** Le nom du fichier. @param {string} day de `dayOf()` */
export const backupName = day => `${APP}-${day}.zip`;

/**
 * Fait la copie. Les dessins sont lus un par un.
 * @param {{ n: number, day: string }[]} cards les dessins, du plus récent au plus ancien
 * @param {(n: number) => Promise<{ photo: Uint8Array, model: Uint8Array | null } | null>} load
 * @param {string} readme ce que dit LISEZMOI.txt
 * @returns {Promise<{ blob: Blob, count: number, missed: number }>} `missed` : les dessins qui ne s'ouvrent plus
 */
export async function backupOf(cards, load, readme) {
  const zip = createZip(), drawings = [], write = s => new TextEncoder().encode(s);
  for (const { n, day } of [...cards].reverse()) { // du plus ancien au plus récent
    const images = await load(n);
    if (!images) continue;
    const rank = drawings.length + 1, photo = `images/${rank}-dessin.jpg`, model = images.model && `images/${rank}-modele.jpg`;
    zip.add(photo, images.photo);
    if (model) zip.add(model, images.model);
    drawings.push({ day, photo, model });
  }
  zip.add(INDEX, write(JSON.stringify({ app: APP, format: BACKUP_FORMAT, drawings }, null, 2)));
  zip.add('LISEZMOI.txt', write(readme));
  return { blob: zip.end(), count: drawings.length, missed: cards.length - drawings.length };
}

/** Une copie refusée. `reason` : `bad`, abîmée ou étrangère ; `newer`, faite par une version plus récente. */
export class BackupError extends Error {
  /** @param {'bad' | 'newer'} reason */
  constructor(reason) {
    super(reason);
    this.reason = reason;
  }
}

const bad = () => new BackupError('bad');

/**
 * Ouvre une copie et vérifie sa liste (EXP-04, EXP-08). Les images se lisent ensuite une par une, et ne sont jamais crues sur parole.
 * @param {Blob} file le fichier choisi
 * @returns {Promise<{ day: string, load: () => Promise<{ photo: Uint8Array, model: Uint8Array | null }> }[]>} du plus ancien au plus récent
 * @throws {BackupError}
 */
export async function readBackup(file) {
  const safely = async work => { try { return await work(); } catch (e) { throw e instanceof BackupError ? e : bad(); } };
  return safely(async () => {
    const zip = await openZip(file), saved = JSON.parse(new TextDecoder().decode(await zip.read(INDEX, INDEX_MOST)));
    if (saved?.app !== APP || !Number.isSafeInteger(saved.format) || saved.format < 1) throw bad();
    if (saved.format > BACKUP_FORMAT) throw new BackupError('newer');
    const isImage = name => typeof name === 'string' && zip.has(name);
    const right = ({ day, photo, model }) => isDay(day) && isImage(photo) && (model === null || isImage(model));
    if (!Array.isArray(saved.drawings) || !saved.drawings.length || !saved.drawings.every(right)) throw bad();
    /** Une image, sans ses notes, à la taille que l'application garde (DON-10). */
    const image = async name => {
      const bytes = bareJpeg(await zip.read(name, IMAGE_MOST)), size = bytes && jpegSize(bytes);
      if (!size || Math.max(size.w, size.h) > SIDE) throw bad();
      return bytes;
    };
    return saved.drawings.map(({ day, photo, model }) => ({
      day, load: () => safely(async () => ({ photo: await image(photo), model: model === null ? null : await image(model) }))
    }));
  });
}

const same = (a, b) => a.length === b.length && a.every((byte, i) => byte === b[i]);

/**
 * Ajoute à la galerie les dessins d'une copie, sans toucher à ceux qui y sont (EXP-04). Une première lecture vérifie tout le fichier ; rien
 * n'est ajouté avant sa fin (EXP-08). Si la place manque ensuite, rouvrir la même copie ajoute la suite.
 * @param {Blob} file
 * @param {{ list: Function, load: Function, add: Function }} gallery de `gallery.js`
 * @param {(photo: Uint8Array) => Promise<Uint8Array | null>} thumbOf la vignette d'une photo ; échoue si la photo ne s'ouvre pas
 * @returns {Promise<{ state: 'done' | 'full' | 'blocked', added: number, already: number }>} `already` : les dessins déjà là
 * @throws {BackupError}
 */
export async function restore(file, gallery, thumbOf) {
  const drawings = await readBackup(file), { state, cards } = await gallery.list(), result = { state, added: 0, already: 0 };
  if (state !== 'done') return result;
  /** Un dessin d'ici ne répond que pour un seul de la copie : deux ajouts de la même photo restent deux dessins. */
  const found = new Set();
  const isHere = async (day, photo) => {
    for (const { n, day: its } of cards) if (its === day && !found.has(n) && same((await gallery.load(n))?.photo ?? [], photo)) return Boolean(found.add(n));
    return false;
  };
  const fresh = [];
  for (const drawing of drawings) {
    const { photo } = await drawing.load(), thumb = await thumbOf(photo).catch(() => null);
    if (!thumb) throw bad();
    if (await isHere(drawing.day, photo)) result.already++; else fresh.push({ ...drawing, thumb });
  }
  for (const { day, load, thumb } of fresh) {
    result.state = await gallery.add({ day, thumb, ...await load() });
    if (result.state !== 'done') break;
    result.added++;
  }
  return result;
}
