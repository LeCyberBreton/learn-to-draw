// Garder un projet sur l'appareil, le mettre à jour et l'effacer (SUI-02, SUI-08, DON-01, DON-02, DON-04, DON-06 à DON-08).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { AGES, lessonOf } from '../../site/js/levels.js';
import { COPY_QUALITY, COPY_SIDE, FORMAT, OFFERED, bareJpeg, newId, projectOf, readImages, readProject } from '../../site/js/project.js';
import { createStore } from '../../site/js/store.js';
import { SAVE_WAIT_MS, createKeeper, shownFor } from '../../site/js/keeper.js';
import { text } from '../../site/js/texts.js';
import { fakeIndexedDB } from './idb.mjs';
import { read } from './site_files.mjs';

const app = read('site/js/app.js'), page = read('site/index.html');
const screen = id => page.split(`<section id="${id}"`)[1].split('</section>')[0];

/** Une leçon commencée, sur une image de 8 × 6 pixels. */
function lessonState() {
  const img = {
    file: { name: 'martin-a-la-plage.jpg', lastModified: 1 }, origin: {}, rgba: new Uint8ClampedArray(8 * 6 * 4).fill(120), w: 8, h: 6, width: 800, height: 600,
    sheet: 'A4', cols: 4, rows: 3, cell: 6.5, levels: 5, colored: false, drawing: false, tones: 4, begun: true, analysis: { close() { } },
    score: { score: 42, level: 'busy', measures: { contours: 0.2, colors: 12 } }
  };
  return { age: 'adulte', exp: 'unpeu', img, lesson: lessonOf(false, 4), at: 3, detail: 4, cells: null, cell: { c: 1, r: 2 }, done: { traits: new Set(['A1', 'B3']), grille: new Set() } };
}
const ID = 'a'.repeat(32), OTHER = 'b'.repeat(32);
const project = (id = ID) => ({ ...projectOf(lessonState()), id });
const images = () => ({ rgba: lessonState().img.rgba, copy: new Uint8Array([0xFF, 0xD8, 1]) });
const open = () => { const idb = fakeIndexedDB(); return { idb, store: createStore(() => idb.factory) }; };
/** Tout ce que contient la base, pour y chercher une trace. */
const rows = idb => [...idb.bases.values()].flatMap(base => [...base.stores.values()].flatMap(s => [...s.values()]));

// ---------- Le contenu ----------

test('le projet retient la place, les cases faites, la feuille, la grille, les tons et le détail (SUI-02)', () => {
  const p = project();
  assert.deepEqual([p.step, p.done, p.cell, p.sheet, p.cols, p.rows, p.tones, p.detail, p.age], ['traits', { traits: ['A1', 'B3'] }, { c: 1, r: 2 }, 'A4', 4, 3, 4, 4, 'adulte']);
  assert.deepEqual(readProject(p), { state: 'kept', project: p }, 'relu tel quel');
  assert.deepEqual(readProject({ ...p, score: null, cell: null, cells: true }).state, 'kept', 'sans score ni case ouverte');
});

test('le nom du fichier et sa date ne sont pas gardés (DON-08)', async () => {
  const { idb, store } = open();
  await store.keep(project(), images(), null);
  assert.doesNotMatch(JSON.stringify(rows(idb)), /martin|lastModified|\bname\b/i);
});

test('un projet abîmé ou modifié est refusé, et rien n’en est repris (DON-02)', () => {
  const p = project(), bad = change => assert.equal(readProject({ ...p, ...change }).state, 'broken', JSON.stringify(change));
  for (const v of [null, undefined, 'x', 3, {}, { format: 0 }, { format: '1' }]) assert.equal(readProject(v).state, 'broken');
  bad({ id: '<img src=x>' });
  bad({ age: '__proto__' });
  bad({ sheet: 'constructor' });
  bad({ step: '<b>' });
  bad({ step: 'moyen' }); // une sous-étape à cinq tons
  bad({ cols: 1e9 });
  bad({ w: 1e5, h: 1e5 });
  bad({ size: NaN });
  bad({ detail: 9 });
  bad({ cell: { c: 4, r: 0 } });
  bad({ done: { traits: ['Z9'] } });
  bad({ done: { ailleurs: ['A1'] } });
  bad({ score: { score: 4, level: '<i>', measures: {} } });
  assert.ok(!('extra' in readProject({ ...p, extra: '<script>' }).project), 'un champ inconnu est laissé de côté');
});

test('une nouvelle version lit l’ancien format ; un format plus récent est signalé (DON-02)', () => {
  const { detail, ...old } = project();
  const upgrades = { [FORMAT]: p => ({ ...p, detail: 3 }) }; // le format suivant, imaginaire, ajoute un champ
  const found = readProject(old, { format: FORMAT + 1, upgrades });
  assert.deepEqual([found.state, found.project.detail, found.project.step], ['kept', 3, 'traits']);
  assert.equal(readProject(old).state, 'broken', 'sans mise à niveau, il manque un champ');
  assert.deepEqual(readProject({ ...project(), format: FORMAT + 1 }), { state: 'newer' });
});

test('des images d’une autre taille ou d’un autre projet sont refusées (DON-02)', () => {
  const p = project(), saved = { id: ID, ...images() };
  assert.ok(readImages(saved, p));
  assert.ok(readImages({ ...saved, copy: null }, p), 'l’image d’exemple n’a pas de copie');
  for (const change of [{ id: OTHER }, { rgba: new Uint8ClampedArray(4) }, { rgba: 'x' }, { copy: '<svg>' }]) assert.equal(readImages({ ...saved, ...change }, p), null);
  assert.equal(readImages(undefined, p), null);
});

// ---------- La copie de la photo ----------

/** Un segment JPEG : sa marque, sa longueur, son contenu. */
const segment = (kind, body) => { const bytes = typeof body === 'string' ? [...Buffer.from(body, 'latin1')] : body; return [0xFF, kind, (bytes.length + 2) >> 8, (bytes.length + 2) & 255, ...bytes]; };

test('la copie n’a ni position, ni appareil, ni date, ni commentaire (DON-08)', () => {
  const kept = [segment(0xE0, 'JFIF\0'), segment(0xEE, 'Adobe'), segment(0xDB, [0, 1, 2]), segment(0xC0, [8, 0, 6, 0, 8])];
  const scan = [...segment(0xDA, [1, 2]), 7, 0xFF, 0, 0xE1, 9, 0xFF, 0xD9]; // dans l'image, les mêmes octets ne sont pas une marque
  const notes = [segment(0xE1, 'Exif\0\0GPSLatitude 48.1 Appareil 2026:12:29'), segment(0xE1, 'http://ns.adobe.com/xap/1.0/'), segment(0xE2, 'ICC_PROFILE'),
    segment(0xED, 'Photoshop IPTC'), segment(0xFE, 'Martin')];
  const full = new Uint8Array([0xFF, 0xD8, ...kept[0], ...notes.flat(), ...kept.slice(1).flat(), ...scan]);
  const bare = bareJpeg(full);
  assert.deepEqual([...bare], [0xFF, 0xD8, ...kept.flat(), ...scan]);
  assert.doesNotMatch(Buffer.from(bare).toString('latin1'), /Exif|GPS|Appareil|2026|adobe\.com|ICC|IPTC|Martin/);
  for (const bytes of [[], [0x89, 0x50, 0x4E, 0x47], [0xFF, 0xD8], [0xFF, 0xD8, ...segment(0xE1, 'Exif')], [0xFF, 0xD8, 0xFF, 0xE1, 0xFF, 0xFF, 1]]) assert.equal(bareJpeg(new Uint8Array(bytes)), null);
});

test('seule la partie dessinée est copiée, réduite, et passe par ce nettoyage (DON-06, DON-08)', () => {
  const body = app.match(/async function pictureOf\([\s\S]*?\n}/)[0];
  assert.match(body, /cropPhoto\(file, COPY_SIDE, inPhoto\(\{ x: 0, y: 0, w: 1, h: 1 \}, origin, cols \/ rows\), origin\.turns\)/);
  assert.match(body, /copy = bareJpeg\(/);
  assert.match(body, /return \{ rgba, copy \};/);
  assert.deepEqual([COPY_SIDE, COPY_QUALITY], [3200, 0.85]);
});

// ---------- La base ----------

test('le projet gardé se relit en entier, image pour image (DON-01)', async () => {
  const { idb, store } = open();
  assert.deepEqual(await store.keep(project(), images(), null), { state: 'kept', id: ID });
  assert.deepEqual(await store.find(), { state: 'kept', id: ID });
  assert.deepEqual(await store.load(), { state: 'kept', project: project(), id: ID, images: images() });
  assert.equal(idb.opened, 0, 'la base est refermée');
});

test('chercher un projet ne crée rien (SUI-02)', async () => {
  const { idb, store } = open();
  for (const ask of [store.find, store.load]) assert.deepEqual(await ask(), { state: 'none' });
  assert.deepEqual(await store.update(project()), { state: 'gone' });
  assert.equal(idb.bases.size, 0);
});

test('un enregistrement interrompu ou sans place laisse l’ancien projet intact (DON-07)', async () => {
  const { idb, store } = open();
  await store.keep(project(), images(), null);
  const before = structuredClone(rows(idb));
  for (const [failWith, state] of [['QuotaExceededError', 'full'], ['AbortError', 'blocked']]) for (const nth of [1, 2]) {
    Object.assign(idb, { failWith, failAt: idb.writes.length + nth }); // la première écriture, puis la seconde
    assert.deepEqual(await store.keep(project(OTHER), images(), ID), { state });
    assert.deepEqual(rows(idb), before);
  }
  assert.equal((await store.load()).state, 'kept');
  assert.equal(idb.opened, 0);
});

test('un premier enregistrement raté ne laisse aucun morceau de projet (DON-07)', async () => {
  const { idb, store } = open();
  idb.failAt = 2;
  assert.deepEqual(await store.keep(project(), images(), null), { state: 'full' });
  assert.deepEqual(rows(idb), []);
  assert.deepEqual(await store.find(), { state: 'none' });
});

test('le projet d’un autre onglet n’est pas remplacé sans accord (SUI-02)', async () => {
  const { store } = open();
  await store.keep(project(), images(), null);
  assert.deepEqual(await store.keep(project(OTHER), images(), null), { state: 'other', id: ID });
  assert.equal((await store.load()).project.id, ID);
  assert.deepEqual(await store.keep(project(OTHER), images(), ID), { state: 'kept', id: OTHER });
  assert.deepEqual(await store.update(project()), { state: 'gone' }, 'l’ancien onglet ne reprend pas la place');
  assert.equal((await store.load()).project.id, OTHER);
});

test('la mise à jour change la place, sans récrire la photo (SUI-02)', async () => {
  const { idb, store } = open();
  await store.keep(project(), images(), null);
  idb.writes.length = 0;
  assert.equal((await store.update({ ...project(), step: 'carte' })).state, 'kept');
  assert.deepEqual(idb.writes, ['projet']);
  assert.equal((await store.load()).project.step, 'carte');
});

test('effacer ne laisse rien : ni projet, ni photo, ni base (SUI-08)', async () => {
  const { idb, store } = open();
  await store.keep(project(), images(), null);
  assert.deepEqual(await store.erase(), { state: 'none' });
  assert.equal(idb.bases.size, 0);
  assert.deepEqual(await store.erase(), { state: 'none' }, 'une seconde fois');
  await store.keep(project(), images(), null);
  idb.blockDelete = true; // un autre onglet garde la base ouverte
  assert.deepEqual(await store.erase(), { state: 'none' });
  assert.deepEqual(rows(idb), []);
});

test('un projet illisible ou plus récent est signalé, puis s’efface (DON-02)', async () => {
  const { idb, store } = open();
  await store.keep(project(), images(), null);
  const base = idb.bases.get('dessin'), kept = base.stores.get('projet'), pictures = base.stores.get('images');
  kept.set('seul', { ...project(), format: FORMAT + 1 });
  assert.equal((await store.find()).state, 'newer');
  kept.set('seul', { ...project(), cols: -1 });
  assert.equal((await store.find()).state, 'broken');
  assert.equal((await store.keep(project(OTHER), images(), null)).state, 'other', 'même abîmé, il n’est pas remplacé sans accord');
  kept.set('seul', project());
  pictures.clear();
  assert.equal((await store.load()).state, 'broken', 'sans sa photo');
  base.version = 99; // la base d'une version plus récente
  assert.deepEqual(await store.find(), { state: 'newer' });
  assert.deepEqual(await store.keep(project(OTHER), images(), ID), { state: 'newer' });
  assert.deepEqual(await store.erase(), { state: 'none' });
  assert.equal(idb.bases.size, 0);
});

test('sans base, ou si le navigateur la refuse, l’application le dit et continue (DON-07)', async () => {
  const { idb, store } = open();
  idb.refuse = 'SecurityError';
  for (const s of [store, createStore(() => undefined), createStore(() => { throw new Error('bloqué'); })]) {
    for (const ask of [s.find, s.load, s.erase, () => s.keep(project(), images(), null), () => s.update(project())]) assert.deepEqual(await ask(), { state: 'blocked' });
  }
});

// ---------- La leçon gardée ----------

/** Une leçon ouverte et son gardien, dans un onglet. */
function tab(idb, t) {
  const it = { st: lessonState(), pictures: 0, changes: 0 };
  it.keeper = createKeeper({
    store: createStore(() => idb.factory), onChange: () => { it.changes++; },
    picture: async ({ rgba }) => { it.pictures++; return { rgba, copy: null }; },
    lesson: () => it.st.img ? { owner: it.st.img, project: projectOf(it.st) } : null
  });
  t?.after(() => it.keeper.flush());
  return it;
}
const stored = async idb => (await createStore(() => idb.factory).load()).project;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

test('sans demande, rien n’est enregistré, quoi que fasse la personne (SUI-02, PHO-04)', async () => {
  const idb = fakeIndexedDB(), { keeper, st } = tab(idb);
  await keeper.look();
  st.at = 4;
  keeper.track();
  await keeper.flush();
  assert.deepEqual([idb.bases.size, idb.writes.length, keeper.now().mine], [0, 0, false]);
});

test('une fois gardé, le projet suit la leçon sans nouvelle photo (SUI-02)', async () => {
  const idb = fakeIndexedDB(), it = tab(idb), { keeper, st } = it;
  assert.equal(await keeper.keep(null), 'kept');
  assert.deepEqual([keeper.now().mine, keeper.now().other, keeper.now().busy], [true, null, false]);
  st.at = 4;
  st.done.traits.add('C1');
  keeper.track();
  keeper.track();
  await wait(SAVE_WAIT_MS + 100);
  const p = await stored(idb);
  assert.deepEqual([p.step, p.done.traits], [st.lesson[4].id, ['A1', 'B3', 'C1']]);
  assert.equal(it.pictures, 1);
  assert.deepEqual(idb.writes, ['projet', 'images', 'projet']);
  await keeper.flush();
  assert.equal(idb.writes.length, 3, 'rien de changé, rien d’écrit');
});

test('ce qui est fait pendant l’enregistrement, ou juste avant de fermer la leçon, est gardé aussi (SUI-02)', async () => {
  const idb = fakeIndexedDB(), { keeper, st } = tab(idb), saving = keeper.keep(null);
  st.at = 5;
  assert.equal(await keeper.keep(null), '', 'un second appui ne fait rien');
  await saving;
  await keeper.flush();
  await keeper.look();
  assert.equal((await stored(idb)).step, st.lesson[5].id);
  st.at = 6;
  keeper.track();
  const last = keeper.flush();
  const { img } = st;
  st.img = null; // une autre photo
  await last;
  assert.equal((await stored(idb)).step, st.lesson[6].id);
  assert.equal(keeper.now().mine, false);
  assert.ok(img && keeper.now().other === null);
  await keeper.look();
  st.img = lessonState().img;
  assert.equal(keeper.now().mine, false, 'une autre image est un autre projet');
});

test('un second onglet demande avant de remplacer, et le premier apprend que son projet n’est plus gardé (SUI-02)', async () => {
  const idb = fakeIndexedDB(), one = tab(idb), two = tab(idb);
  await two.keeper.look(); // rien n'est encore gardé
  await one.keeper.keep(null);
  assert.equal(await two.keeper.keep(two.keeper.now().other), 'other');
  const { other, mine } = two.keeper.now();
  assert.ok(other && !mine);
  assert.equal(await two.keeper.keep(other), 'kept');
  one.st.at = 5;
  await one.keeper.flush();
  assert.deepEqual([one.keeper.now().mine, one.keeper.now().problem], [false, 'gone']);
  assert.equal((await stored(idb)).step, 'traits');
});

test('un échec est dit, la leçon continue et l’application réessaie (DON-07)', async () => {
  const idb = fakeIndexedDB(), { keeper, st } = tab(idb);
  idb.failAt = 1;
  assert.equal(await keeper.keep(null), 'full');
  assert.deepEqual([keeper.now().mine, keeper.now().problem, keeper.now().busy], [false, 'full', false]);
  await keeper.keep(null);
  st.at = 4;
  idb.failAt = idb.writes.length + 1;
  await keeper.flush();
  assert.deepEqual([keeper.now().mine, keeper.now().problem], [true, 'late']);
  await keeper.flush();
  assert.equal(keeper.now().problem, '');
  assert.equal((await stored(idb)).step, st.lesson[4].id);
});

test('après l’effacement, la leçon n’est plus enregistrée (SUI-08)', async () => {
  const idb = fakeIndexedDB(), { keeper, st } = tab(idb);
  await keeper.keep(null);
  st.at = 4;
  keeper.track(); // une écriture attend
  assert.equal(await keeper.erase(), true);
  await wait(SAVE_WAIT_MS + 100);
  await keeper.flush();
  assert.deepEqual([idb.bases.size, keeper.now().mine, keeper.now().stored], [0, false, 'none']);
  idb.refuse = 'SecurityError';
  assert.equal(await keeper.erase(), false);
  assert.equal(keeper.now().problem, 'erase');
});

// ---------- Les écrans ----------

test('tant que la reprise n’existe pas, rien ne se voit ; un projet déjà là peut toujours s’effacer (SUI-02, SUI-08)', () => {
  const none = { button: false, mine: false, stored: false, told: false };
  assert.deepEqual(shownFor({ offered: false, stored: 'none', mine: false }), none);
  assert.deepEqual(shownFor({ offered: false, stored: 'blocked', mine: false }), none);
  assert.deepEqual(shownFor({ offered: true, stored: 'none', mine: false }), { ...none, button: true, told: true });
  for (const state of ['kept', 'broken', 'newer']) assert.deepEqual(shownFor({ offered: false, stored: state, mine: false }), { ...none, stored: true, told: true });
  assert.deepEqual(shownFor({ offered: true, stored: 'kept', mine: true }), { button: false, mine: true, stored: true, told: true });
  assert.equal(OFFERED, false, 'à passer à vrai avec « Reprendre », à l’accueil (UX-02, PRJ-15)');
  // La page part cachée : le code montre ensuite ce qui a un sens.
  for (const [tag] of page.matchAll(/<\w+[^>]*\s(?:data-keep|data-stored|id="privacy-project"|id="end-project")[\s>][^>]*>?/g)) assert.match(tag, /\shidden/, tag);
});

test('le bouton est dans la leçon et la pause ; l’effacement, dans la vie privée et à la fin (SUI-02, SUI-08)', () => {
  for (const id of ['s-lecon', 's-pause']) assert.match(screen(id), /data-keep hidden[\s\S]*data-t="keepButton"[\s\S]*data-keep-now role="status"/, id);
  for (const id of ['s-vieprivee', 's-fin']) assert.match(screen(id), /data-erase[\s\S]*data-t="projectErase"/, id);
});

test('avant de garder, l’application dit quoi, où, qui peut le voir et comment l’effacer (SUI-02)', () => {
  const dialog = page.split('<dialog id="d-keep"')[1].split('</dialog>')[0];
  for (const key of ['keepText', 'keepShared', 'keepOver']) assert.ok(dialog.includes(`data-t="${key}"`), key);
  for (const age of Object.keys(AGES)) {
    assert.match(text('keepText', age), /photo[\s\S]*cet appareil[\s\S]*Vie privée/, age);
    assert.match(text('keepOver', age), /effacé/, age);
  }
  for (const age of ['ado', 'adulte', 'senior']) assert.match(text('keepShared', age), /pas de mot de passe/, age);
});

test('l’effacement est confirmé, avec « Annuler » d’office (SUI-08)', () => {
  const dialog = page.split('<dialog id="d-erase"')[1].split('</dialog>')[0];
  assert.match(dialog, /<button[^>]* autofocus>[\s\S]*?data-t="cancel"[\s\S]*id="b-erase-yes"/);
  assert.equal(app.match(/keeper\.erase\(/g).length, 1);
  assert.match(app, /\$\('b-erase-yes'\)\.addEventListener\('click', eraseProject\)/);
});

test('l’application demande au navigateur de garder les données après l’enregistrement seulement (DON-04)', () => {
  assert.equal(app.match(/\.persist\?\.\(/g).length, 1);
  assert.match(app.match(/async function keepProject\([\s\S]*?\n}/)[0], /if \(state !== 'kept'\) return;[\s\S]*\.persist\?\.\(/);
  assert.match(screen('s-reglages'), /data-stored hidden>[\s\S]*id="project-safe"[\s\S]*data-t="projectRisk"/);
});

test('deux projets n’ont pas le même numéro', () => {
  assert.match(newId(), /^[0-9a-f]{32}$/);
  assert.notEqual(newId(), newId());
});
