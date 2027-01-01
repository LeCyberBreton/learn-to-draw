// Les dessins gardés : ordre, vérification à la relecture, tout ou rien, base à part (DON-09, DON-10).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMAT, createGallery, dayOf } from '../../site/js/gallery.js';
import { createStore } from '../../site/js/store.js';
import { fakeIndexedDB } from './idb.mjs';
import { AGES } from '../../site/js/levels.js';
import { dayText, text } from '../../site/js/texts.js';
import { read } from './site_files.mjs';

/** L'en-tête d'un JPEG de w × h : assez pour en lire la taille. */
const jpeg = (w, h = 8) => new Uint8Array([0xFF, 0xD8, 0xFF, 0xC0, 0, 11, 8, h >> 8, h & 255, w >> 8, w & 255, 1, 1, 0x11, 0]);
const drawing = (day, w = 8, model = jpeg(9)) => ({ day, thumb: jpeg(w), photo: jpeg(w + 100), model });
const setup = () => { const idb = fakeIndexedDB(); return { idb, gallery: createGallery(() => idb.factory), rows: name => idb.bases.get('dessins').stores.get(name) }; };

test('lire une galerie vide ne crée aucune base', async () => {
  const { idb, gallery } = setup();
  assert.deepEqual(await gallery.list(), { state: 'done', cards: [] });
  assert.equal(await gallery.load(1), null);
  assert.equal(await gallery.remove(1), 'done');
  assert.equal(idb.bases.size, 0);
  assert.equal(idb.opened, 0);
});

test('les dessins viennent du plus récent au plus ancien, et chacun garde ses images (SUI-01, SUI-12)', async () => {
  const { idb, gallery } = setup();
  for (const [day, w] of [['2026-12-30', 11], ['2026-12-31', 12], ['2026-12-31', 13]]) assert.equal(await gallery.add(drawing(day, w)), 'done');
  await gallery.add(drawing('2027-01-01', 14, null));
  const { cards } = await gallery.list();
  assert.deepEqual(cards.map(c => [c.n, c.day]), [[4, '2027-01-01'], [3, '2026-12-31'], [2, '2026-12-31'], [1, '2026-12-30']]);
  assert.deepEqual(cards[1].thumb, jpeg(13));
  assert.deepEqual(await gallery.load(3), { photo: jpeg(113), model: jpeg(9) });
  assert.deepEqual(await gallery.load(4), { photo: jpeg(114), model: null });
  assert.equal(idb.opened, 0);
});

test('effacer un dessin retire sa fiche et ses images, et rien d’autre (SUI-13)', async () => {
  const { gallery, rows } = setup();
  for (const w of [11, 12, 13]) await gallery.add(drawing('2026-12-30', w));
  assert.equal(await gallery.remove(2), 'done');
  assert.deepEqual([...rows('fiches').keys()], [1, 3]);
  assert.deepEqual([...rows('images').keys()], [1, 3]);
  assert.equal(await gallery.load(2), null);
});

test('un ajout interrompu ou sans place ne laisse rien à moitié écrit (DON-09)', async () => {
  for (const [name, state] of [['QuotaExceededError', 'full'], ['UnknownError', 'blocked']]) {
    for (const nth of [1, 2]) {
      const { idb, gallery, rows } = setup();
      await gallery.add(drawing('2026-12-30'));
      Object.assign(idb, { failAt: idb.writes.length + nth, failWith: name });
      assert.equal(await gallery.add(drawing('2026-12-31')), state);
      assert.deepEqual([rows('fiches').size, rows('images').size], [1, 1], `${name} ${nth}`);
      assert.equal(idb.opened, 0);
    }
  }
});

test('un stockage refusé est signalé sans erreur', async () => {
  const { idb, gallery } = setup();
  idb.refuse = 'SecurityError';
  assert.deepEqual(await gallery.list(), { state: 'blocked', cards: [] });
  assert.deepEqual([await gallery.load(1), await gallery.add(drawing('2026-12-30')), await gallery.remove(1)], [null, 'blocked', 'blocked']);
  const absent = createGallery(() => undefined);
  assert.equal((await absent.list()).state, 'blocked');
});

test('un dessin abîmé ou plus récent est ignoré sans cacher les autres (DON-09)', async () => {
  const { gallery, rows } = setup();
  await gallery.add(drawing('2026-12-30'));
  const good = rows('fiches').get(1);
  const bad = [null, 'x', {}, { ...good, format: FORMAT + 1 }, { ...good, day: '<b>' }, { ...good, day: '2026-02-31' }, { ...good, n: '2' }, { ...good, thumb: [1] }, { ...good, thumb: new Uint8Array(9) }];
  bad.forEach((card, i) => rows('fiches').set(i + 2, card));
  assert.deepEqual((await gallery.list()).cards.map(c => c.n), [1]);
  rows('images').set(1, { photo: jpeg(8), model: 'x' });
  assert.deepEqual(await gallery.load(1), { photo: jpeg(8), model: null }, 'le dessin reste sans son modèle');
  rows('images').set(1, { photo: 'x', model: jpeg(8) });
  assert.equal(await gallery.load(1), null);
});

test('la galerie et le projet gardé s’effacent l’un sans l’autre (DON-09)', async () => {
  const { idb, gallery } = setup();
  await gallery.add(drawing('2026-12-30'));
  assert.equal((await createStore(() => idb.factory).erase()).state, 'none');
  assert.equal((await gallery.list()).cards.length, 1);
});

test('une fiche ne garde que son numéro, son jour et sa vignette (DON-10)', async () => {
  const { gallery, rows } = setup();
  await gallery.add({ ...drawing('2026-12-30'), age: 'enfant', name: 'photo.jpg' });
  assert.deepEqual(Object.keys(rows('fiches').get(1)), ['format', 'n', 'day', 'thumb']);
  assert.deepEqual(Object.keys(rows('images').get(1)), ['photo', 'model']);
});

test('le jour est celui de l’appareil', () => {
  assert.equal(dayOf(new Date(2027, 0, 1, 0, 5)), '2027-01-01');
  assert.equal(dayOf(new Date(2026, 11, 31, 23, 59)), '2026-12-31');
});

test('rien n’est gardé sans choisir une photo, et l’accueil ne montre aucun dessin (SUI-01, SUI-04)', () => {
  const album = read('site/js/album.js'), page = read('site/index.html'), home = page.match(/<section id="s-accueil"[\s\S]*?<\/section>/)[0];
  assert.equal(album.match(/gallery\.add\(/g).length, 1);
  assert.equal(album.match(/\badd\(/g).length, 3, 'la fonction, son appel par les deux boutons, et la base');
  assert.match(home, /id="b-drawings"/);
  assert.doesNotMatch(home, /<img|<canvas|album/);
  assert.match(page, /<dialog id="d-drawing"[\s\S]*?<button class="btn ghost" autofocus>[\s\S]*?id="b-drawing-yes"/, '« Annuler » d’office (SUI-13)');
});

test('chaque texte dit que les dessins restent sur l’appareil, avant d’en ajouter un (SUI-04)', () => {
  for (const age of Object.keys(AGES)) {
    for (const key of ['albumOffer', 'drawingsText', 'privacyDrawings']) assert.match(text(key, age), /cet appareil|« Mes dessins »/, `${key}/${age}`);
  }
  assert.equal(dayText('2026-12-31'), '31 décembre 2026');
});
