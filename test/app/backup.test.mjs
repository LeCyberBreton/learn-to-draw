// La copie des dessins dans un fichier .zip : contenu, format, départ de l'appareil (EXP-01, EXP-02, EXP-05, EXP-06, EXP-09).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { crc32 as nodeCrc } from 'node:zlib';
import { BACKUP_FORMAT, BackupError, backupName, backupOf, readBackup, restore } from '../../site/js/backup.js';
import { createGallery } from '../../site/js/gallery.js';
import { ZipError, crc32, createZip, openZip } from '../../site/js/zip.js';
import { AGES } from '../../site/js/levels.js';
import { text } from '../../site/js/texts.js';
import { fakeIndexedDB } from './idb.mjs';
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

/** Un petit JPEG de w × 8 : un en-tête et un début d'image. `note` : une note Exif. */
const jpeg = (w, note = []) => Uint8Array.from([0xFF, 0xD8, ...note.length ? [0xFF, 0xE1, 0, note.length + 2, ...note] : [],
  0xFF, 0xC0, 0, 11, 8, 0, 8, w >> 8, w & 255, 1, 1, 0x11, 0, 0xFF, 0xDA, 0, 2, 1, 2, 0xFF, 0xD9]);
const thumbOf = async photo => photo;
const phone = () => { const idb = fakeIndexedDB(); return { idb, gallery: createGallery(() => idb.factory) }; };
const fill = async (gallery, ...drawings) => { for (const [day, w, model = null] of drawings) assert.equal(await gallery.add({ day, thumb: jpeg(w), photo: jpeg(w), model }), 'done'); };
const copyOf = async gallery => (await backupOf((await gallery.list()).cards, gallery.load, '')).blob;
const daysOf = async gallery => (await gallery.list()).cards.map(c => c.day);

/** Une copie faite à la main. */
function copyWith(index, images = { 'a.jpg': jpeg(20) }) {
  const zip = createZip();
  for (const [name, bytes] of Object.entries(images)) zip.add(name, bytes);
  zip.add('donnees.json', Buffer.from(typeof index === 'string' ? index : JSON.stringify(index)));
  return zip.end();
}
const one = { day: '2026-12-31', photo: 'a.jpg', model: null }, good = { app: 'apprendre-a-dessiner', format: 1, drawings: [one] };
const refused = reason => e => e instanceof BackupError && e.reason === reason;

test('une copie rouverte ailleurs rend les mêmes dessins, à leur date (EXP-04)', async () => {
  const from = phone().gallery, to = phone().gallery;
  await fill(from, ['2026-12-30', 11], ['2026-12-31', 12, jpeg(13)], ['2026-12-31', 12, jpeg(13)]);
  await fill(to, ['2026-12-31', 99], ['2027-01-02', 98]);
  const file = await copyOf(from);
  assert.deepEqual(await restore(file, to, thumbOf), { state: 'done', added: 3, already: 0 });
  const { cards } = await to.list();
  assert.deepEqual(cards.map(c => [c.n, c.day]), [[2, '2027-01-02'], [5, '2026-12-31'], [4, '2026-12-31'], [1, '2026-12-31'], [3, '2026-12-30']]);
  assert.deepEqual(await to.load(4), { photo: jpeg(12), model: jpeg(13) });
  assert.deepEqual(await to.load(1), { photo: jpeg(99), model: null }, 'un dessin déjà là ne change pas');
  // La même copie, une seconde fois : rien de nouveau.
  assert.deepEqual(await restore(file, to, thumbOf), { state: 'done', added: 0, already: 3 });
  assert.equal((await to.list()).cards.length, 5);
  // Un des deux dessins identiques, effacé par erreur, revient.
  await to.remove(5);
  assert.deepEqual(await restore(file, to, thumbOf), { state: 'done', added: 1, already: 2 });
});

test('une copie tronquée ou changée d’un octet n’ajoute rien (EXP-08)', async () => {
  const from = phone().gallery, { gallery } = phone();
  await fill(from, ['2026-12-30', 11, jpeg(14)], ['2026-12-31', 12]);
  await fill(gallery, ['2027-01-01', 13]);
  const bytes = await bytesOf(await copyOf(from));
  for (let size = 0; size < bytes.length; size += 7) await assert.rejects(restore(new Blob([bytes.subarray(0, size)]), gallery, thumbOf), refused('bad'), `${size}`);
  for (let at = 0; at < bytes.length; at++) {
    const changed = bytes.slice();
    changed[at] ^= 0x10;
    // Un octet sans effet (date, version, LISEZMOI) laisse la copie lisible : les dessins sont alors exacts.
    const list = await readBackup(new Blob([changed])).then(l => Promise.all(l.map(d => d.load()))).catch(e => { assert.ok(refused('bad')(e), `${at} : ${e}`); });
    if (list) assert.deepEqual(list, [{ photo: jpeg(11), model: jpeg(14) }, { photo: jpeg(12), model: null }], `${at}`);
  }
  assert.deepEqual(await daysOf(gallery), ['2027-01-01']);
});

test('une copie étrangère ou modifiée est refusée en entier (EXP-08)', async () => {
  const { gallery } = phone(), two = second => ({ ...good, drawings: [one, { ...one, ...second }] });
  const wrong = [
    'x', 'null', '[]', {}, { ...good, app: 'autre' }, { ...good, format: 0 }, { ...good, format: '1' }, { ...good, drawings: [] }, { ...good, drawings: {} }, { ...good, drawings: [null] },
    two({ day: '2026-02-30' }), two({ day: '<b>' }), two({ photo: 'absente.jpg' }), two({ photo: '__proto__' }), two({ photo: 3 }), two({ model: undefined }), two({ model: 'absent.jpg' })
  ];
  for (const index of wrong) await assert.rejects(restore(copyWith(index), gallery, thumbOf), refused('bad'), JSON.stringify(index));
  const images = { 'pas un JPEG': Uint8Array.of(1, 2, 3), 'trop grand': jpeg(1601), vide: new Uint8Array() };
  for (const [name, bytes] of Object.entries(images)) await assert.rejects(restore(copyWith(two({ photo: 'b' }), { 'a.jpg': jpeg(20), b: bytes }), gallery, thumbOf), refused('bad'), name);
  // La seconde photo ne s'affiche pas : la première n'est pas ajoutée non plus.
  const broken = async photo => { if (photo.length !== jpeg(20).length) throw new Error(); return photo; };
  await assert.rejects(restore(copyWith(two({ photo: 'b' }), { 'a.jpg': jpeg(20), b: Uint8Array.from([...jpeg(21), 0]) }), gallery, broken), refused('bad'));
  assert.deepEqual(await daysOf(gallery), []);
  assert.deepEqual(await restore(copyWith(good), gallery, thumbOf), { state: 'done', added: 1, already: 0 });
});

test('une copie plus récente a son propre message (EXP-05)', async () => {
  await assert.rejects(readBackup(copyWith({ ...good, format: BACKUP_FORMAT + 1, drawings: 'autre forme' })), refused('newer'));
});

test('une note cachée dans une image de la copie n’est pas gardée (DON-10)', async () => {
  const { gallery } = phone();
  await restore(copyWith(good, { 'a.jpg': jpeg(20, [1, 2, 3]) }), gallery, thumbOf);
  assert.deepEqual((await gallery.load(1)).photo, jpeg(20));
});

test('si la place manque, la suite s’ajoute en rouvrant la copie (EXP-08, DON-09)', async () => {
  const from = phone().gallery, { idb, gallery } = phone();
  await fill(from, ['2026-12-29', 11], ['2026-12-30', 12], ['2026-12-31', 13]);
  const file = await copyOf(from);
  Object.assign(idb, { failAt: idb.writes.length + 3, failWith: 'QuotaExceededError' });
  assert.deepEqual(await restore(file, gallery, thumbOf), { state: 'full', added: 1, already: 0 });
  Object.assign(idb, { failAt: 0 });
  assert.deepEqual(await restore(file, gallery, thumbOf), { state: 'done', added: 2, already: 1 });
  assert.deepEqual(await daysOf(gallery), ['2026-12-31', '2026-12-30', '2026-12-29']);
});

test('un .zip compressé, protégé, en double ou trop gros est refusé', async () => {
  const zip = createZip(); zip.add('a', Uint8Array.of(1, 2)); zip.add('b', Uint8Array.of(3));
  const bytes = await bytesOf(zip.end()), table = new DataView(bytes.buffer).getUint32(bytes.length - 6, true);
  const altered = (at, value) => { const copy = bytes.slice(); copy[table + at] = value; return new Blob([copy]); };
  const ok = await openZip(new Blob([bytes]));
  assert.deepEqual([await ok.read('a', 2), ok.has('b'), ok.has('c')], [Uint8Array.of(1, 2), true, false]);
  await assert.rejects(ok.read('a', 1), ZipError);
  await assert.rejects(ok.read('c', 9), ZipError);
  for (const [at, value] of [[10, 8], [8, 1], [20, 9], [45, 200]]) await assert.rejects(openZip(altered(at, value)).then(z => z.read('a', 99)), ZipError, `${at}`);
  await assert.rejects(openZip(altered(47 + 46, 97)), ZipError, 'deux fois « a »');
  // Un commentaire de fin, permis par le format, ne gêne pas.
  const noted = Uint8Array.from([...bytes, 33]); noted[bytes.length - 2] = 1;
  assert.deepEqual(await (await openZip(new Blob([noted]))).read('b', 9), Uint8Array.of(3));
});
