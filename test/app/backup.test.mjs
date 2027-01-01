// La copie des dessins dans un fichier .zip : contenu, format, départ de l'appareil (EXP-01, EXP-02, EXP-05, EXP-06, EXP-09).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { crc32 as nodeCrc } from 'node:zlib';
import { BACKUP_FORMAT, backupName, backupOf } from '../../site/js/backup.js';
import { crc32, createZip } from '../../site/js/zip.js';
import { AGES } from '../../site/js/levels.js';
import { text } from '../../site/js/texts.js';
import { read } from './site_files.mjs';

const bytesOf = async blob => new Uint8Array(await blob.arrayBuffer());

/** Relit un .zip sans compression par sa table finale, comme un autre logiciel : nom → octets. */
function readZip(bytes) {
  const v = new DataView(bytes.buffer), end = bytes.length - 22, files = {};
  assert.equal(v.getUint32(end, true), 0x06054B50);
  const count = v.getUint16(end + 10, true);
  let at = v.getUint32(end + 16, true);
  assert.equal(at + v.getUint32(end + 12, true), end, 'la table va jusqu’à la fin');
  for (let i = 0; i < count; i++) {
    assert.equal(v.getUint32(at, true), 0x02014B50);
    const size = v.getUint32(at + 24, true), length = v.getUint16(at + 28, true), local = v.getUint32(at + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + length)), start = local + 30 + length;
    assert.equal(v.getUint32(local, true), 0x04034B50);
    assert.equal(new TextDecoder().decode(bytes.subarray(local + 30, start)), name);
    files[name] = bytes.slice(start, start + size);
    assert.equal(v.getUint32(at + 16, true), nodeCrc(files[name]), name);
    assert.deepEqual([v.getUint16(at + 12, true), v.getUint16(at + 14, true)], [0, 0x21], 'aucune heure de copie');
    at += 46 + length;
  }
  return files;
}

test('la somme de contrôle est celle du format', () => {
  for (const s of ['', '123456789', 'é'.repeat(5000)]) assert.equal(crc32(Buffer.from(s)), nodeCrc(s));
});

test('un .zip garde les noms et les octets, même vide ou accentué (EXP-01)', async () => {
  const zip = createZip(), big = Uint8Array.from({ length: 70000 }, (_, i) => i * 7);
  zip.add('é.txt', Buffer.from('accent')); zip.add('images/1.jpg', big); zip.add('vide', new Uint8Array());
  const files = readZip(await bytesOf(zip.end()));
  assert.deepEqual(Object.keys(files), ['é.txt', 'images/1.jpg', 'vide']);
  assert.deepEqual(files['images/1.jpg'], big);
  assert.deepEqual(readZip(await bytesOf(createZip().end())), {});
});

test('la copie contient chaque dessin lisible, son modèle et un mode d’emploi (EXP-01, EXP-05)', async () => {
  const images = { 1: { photo: Uint8Array.of(1), model: Uint8Array.of(2) }, 2: null, 4: { photo: Uint8Array.of(3), model: null } };
  const cards = [{ n: 4, day: '2027-01-02' }, { n: 2, day: '2027-01-01' }, { n: 1, day: '2026-12-31' }];
  const { blob, count, missed } = await backupOf(cards, async n => images[n], 'mode d’emploi');
  assert.deepEqual([count, missed, blob.type], [2, 1, 'application/zip']);
  const files = readZip(await bytesOf(blob)), say = name => new TextDecoder().decode(files[name]);
  assert.deepEqual(Object.keys(files), ['images/1-dessin.jpg', 'images/1-modele.jpg', 'images/2-dessin.jpg', 'donnees.json', 'LISEZMOI.txt']);
  assert.deepEqual(JSON.parse(say('donnees.json')), {
    app: 'apprendre-a-dessiner', format: BACKUP_FORMAT,
    drawings: [{ day: '2026-12-31', photo: 'images/1-dessin.jpg', model: 'images/1-modele.jpg' }, { day: '2027-01-02', photo: 'images/2-dessin.jpg', model: null }]
  });
  assert.equal(say('LISEZMOI.txt'), 'mode d’emploi');
  assert.equal(backupName('2027-01-02'), 'apprendre-a-dessiner-2027-01-02.zip');
});

test('la copie ne part que d’un appui, et un texte dit ce qu’elle contient (EXP-06, EXP-09)', () => {
  const album = read('site/js/album.js'), page = read('site/index.html');
  assert.equal(album.match(/\bbackupOf\(/g).length, 1);
  assert.match(album, /\$\('b-copy'\)\.addEventListener\('click', saveCopy\)/);
  assert.match(page, /data-t="copyText"[\s\S]*id="b-copy"/, 'le texte vient avant le bouton');
  for (const age of Object.keys(AGES)) assert.match(text('copyText', age), /photos|dessins/, age);
  assert.match(text('copyText', 'adulte'), /sans mot de passe/);
});
