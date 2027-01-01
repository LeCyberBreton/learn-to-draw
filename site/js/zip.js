// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/**
 * @file Un fichier .zip sans compression : les JPEG n'y gagneraient rien, et tout appareil sait l'ouvrir (EXP-01). Testé sans navigateur.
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
