// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Un fichier .zip sans compression : les JPEG n'y gagneraient rien, et tout appareil sait l'ouvrir (EXP-01, EXP-08). Testé sans navigateur.
 */

/** La table du CRC-32, la somme de contrôle du format. */
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
  return c;
});

/** La somme de contrôle d'un fichier. @param {Uint8Array} bytes */
export function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (const byte of bytes) c = TABLE[(c ^ byte) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

/** Les trois sortes d'en-tête : devant chaque fichier, dans la table finale, et à la toute fin. */
export const LOCAL = 0x04034B50, CENTRAL = 0x02014B50, END = 0x06054B50;
/** Les noms sont en UTF-8. */
const UTF8 = 0x0800;
/** Le 1er janvier 1980, la date la plus ancienne du format : le fichier ne dit pas l'heure de la copie (DON-10). */
const DATE = 0x0021;

/** Des nombres de 2 ou 4 octets, à la suite : [taille, valeur]. */
function header(...fields) {
  const view = new DataView(new ArrayBuffer(fields.reduce((n, [size]) => n + size, 0)));
  let at = 0;
  for (const [size, value] of fields) {
    if (size === 2) view.setUint16(at, value, true); else view.setUint32(at, value, true);
    at += size;
  }
  return view.buffer;
}

/** Un .zip à remplir fichier par fichier : chacun passe dans un `Blob`, que le navigateur peut garder hors de la mémoire vive. */
export function createZip() {
  const parts = [], table = [];
  let at = 0, tableSize = 0;
  return {
    /** @param {string} path @param {Uint8Array} bytes */
    add(path, bytes) {
      const name = new TextEncoder().encode(path);
      const common = [[2, 20], [2, UTF8], [2, 0], [2, 0], [2, DATE], [4, crc32(bytes)], [4, bytes.length], [4, bytes.length], [2, name.length], [2, 0]];
      parts.push(new Blob([header([4, LOCAL], ...common), name, bytes]));
      table.push(header([4, CENTRAL], [2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]), name);
      at += 30 + name.length + bytes.length;
      tableSize += 46 + name.length;
    },
    /** @returns {Blob} le fichier entier */
    end() {
      const count = table.length / 2;
      return new Blob([...parts, ...table, header([4, END], [2, 0], [2, 0], [2, count], [2, count], [4, tableSize], [4, at], [2, 0])], { type: 'application/zip' });
    }
  };
}

/** Un fichier qui n'est pas un .zip fait comme ci-dessus, ou qui est abîmé. */
export class ZipError extends Error { }

/** Arrête la lecture au premier doute. */
function check(ok) { if (!ok) throw new ZipError(); }

/** Le plus long commentaire de fin du format, et le plus grand nombre de fichiers lus. */
const COMMENT = 0xFFFF, MOST = 5000;
/** Un fichier protégé par un mot de passe. */
const LOCKED = 0x0001;

/**
 * Ouvre un .zip sans compression. Le fichier vient d'ailleurs : chaque taille et chaque place est vérifiée avant de s'en servir, et rien
 * n'est lu sans qu'on le demande (EXP-08).
 * @param {Blob} blob
 * @returns {Promise<{ has: (name: string) => boolean, read: (name: string, most: number) => Promise<Uint8Array> }>} `most` : la plus grande
 *   taille admise, en octets
 * @throws {ZipError}
 */
export async function openZip(blob) {
  const bytesAt = async (from, to) => new Uint8Array(await blob.slice(from, to).arrayBuffer());
  const viewOf = bytes => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // La fin du fichier dit où est la table.
  const from = Math.max(0, blob.size - 22 - COMMENT), tail = viewOf(await bytesAt(from, blob.size));
  let end = tail.byteLength - 22;
  while (end >= 0 && !(tail.getUint32(end, true) === END && end + 22 + tail.getUint16(end + 20, true) === tail.byteLength)) end--;
  check(end >= 0); // pas un .zip, ou sa fin manque
  const count = tail.getUint16(end + 10, true), size = tail.getUint32(end + 12, true), start = tail.getUint32(end + 16, true);
  check(count <= MOST && start + size <= from + end); // table hors du fichier

  const table = await bytesAt(start, start + size), view = viewOf(table), entries = new Map();
  let at = 0;
  for (let i = 0; i < count; i++) {
    check(at + 46 <= size && view.getUint32(at, true) === CENTRAL); // table abîmée
    const length = view.getUint16(at + 28, true), next = at + 46 + length + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    check(next <= size); // table coupée
    const name = new TextDecoder().decode(table.subarray(at + 46, at + 46 + length));
    check(!entries.has(name)); // deux fichiers du même nom
    entries.set(name, {
      plain: view.getUint16(at + 10, true) === 0 && !(view.getUint16(at + 8, true) & LOCKED) && view.getUint32(at + 20, true) === view.getUint32(at + 24, true),
      crc: view.getUint32(at + 16, true), size: view.getUint32(at + 24, true), at: view.getUint32(at + 42, true)
    });
    at = next;
  }

  return {
    has: name => entries.has(name),
    async read(name, most) {
      const entry = entries.get(name);
      check(entry?.plain && entry.size <= most && entry.at + 30 <= start); // fichier absent, compressé ou trop grand
      const head = viewOf(await bytesAt(entry.at, entry.at + 30));
      check(head.getUint32(0, true) === LOCAL); // en-tête abîmé
      const first = entry.at + 30 + head.getUint16(26, true) + head.getUint16(28, true);
      check(first + entry.size <= start); // fichier coupé
      const bytes = await bytesAt(first, first + entry.size);
      check(crc32(bytes) === entry.crc); // contenu abîmé
      return bytes;
    }
  };
}
