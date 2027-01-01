// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file La copie de tous les dessins dans un seul fichier (EXP-01) : ce qu'il contient. Son format est décrit dans
 * documentation/application/architecture.md. Testé sans navigateur.
 */
import { createZip } from './zip.js';

/** Le numéro du format de la copie (EXP-05). */
export const BACKUP_FORMAT = 1;
/** Le fichier qui décrit les dessins. */
export const INDEX = 'donnees.json';

/** Le nom du fichier. @param {string} day de `dayOf()` */
export const backupName = day => `apprendre-a-dessiner-${day}.zip`;

/**
 * Fait la copie. Les dessins sont lus un par un.
 * @param {{ n: number, day: string }[]} cards les dessins, du plus récent au plus ancien
 * @param {(n: number) => Promise<{ photo: Uint8Array, model: Uint8Array | null } | null>} load
 * @param {string} readme ce que dit LISEZMOI.txt
 * @returns {Promise<{ blob: Blob, count: number, missed: number }>} `missed` : les dessins qui ne s'ouvrent plus
 */
export async function backupOf(cards, load, readme) {
  const zip = createZip(), drawings = [], write = s => new TextEncoder().encode(s);
  for (const { n, day } of [...cards].reverse()) { // dans l'ordre des ajouts
    const images = await load(n);
    if (!images) continue;
    const rank = drawings.length + 1, photo = `images/${rank}-dessin.jpg`, model = images.model && `images/${rank}-modele.jpg`;
    zip.add(photo, images.photo);
    if (model) zip.add(model, images.model);
    drawings.push({ day, photo, model });
  }
  zip.add(INDEX, write(JSON.stringify({ app: 'apprendre-a-dessiner', format: BACKUP_FORMAT, drawings }, null, 2)));
  zip.add('LISEZMOI.txt', write(readme));
  return { blob: zip.end(), count: drawings.length, missed: cards.length - drawings.length };
}
