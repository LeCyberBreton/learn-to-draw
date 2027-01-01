// Vie privée expliquée et état hors connexion (PRV-05, ENF-05, OFF-01, OFF-02, OFF-05).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { AGES } from '../../site/js/levels.js';
import { offlineStatus } from '../../site/js/offline.js';
import { showsSettingsButton } from '../../site/js/screens.js';
import { offlineText, text } from '../../site/js/texts.js';
import { canOffer } from '../../site/js/update.js';
import { files, nameFrom, read, site } from './site_files.mjs';

const page = read('site/index.html');
const app = read('site/js/app.js');
const ORIGIN = 'https://app.test/';

/** Exécute sw.js avec un vrai aller-retour : un cache en mémoire et un réseau qu'on coupe. */
function startWorker() {
  const store = new Map();
  const net = { on: true, asked: [] };
  const key = r => new URL(typeof r === 'string' ? r : r.url, ORIGIN).href;
  const load = async r => {
    net.asked.push(key(r));
    if (!net.on) throw new TypeError('hors connexion');
    return { ok: true, type: 'basic', from: key(r), clone() { return this; } };
  };
  const cache = {
    match: async r => store.get(key(r)),
    put: async (r, res) => { store.set(key(r), res); },
    addAll: async list => {
      const got = await Promise.all(list.map(load));
      list.forEach((f, i) => store.set(key(f), got[i]));
    }
  };
  const listeners = {};
  runInNewContext(read('site/sw.js'), {
    URL, Response, location: new URL(ORIGIN + 'sw.js'), fetch: load,
    caches: { open: async () => cache, match: cache.match, keys: async () => [] },
    self: { addEventListener: (type, fn) => { listeners[type] = fn; }, skipWaiting: async () => { }, clients: { claim: async () => { } } }
  });
  const send = async (type, event = {}) => {
    const waits = [];
    listeners[type]({ ...event, waitUntil: p => waits.push(p), respondWith: p => waits.push(p) });
    return (await Promise.all(waits))[0];
  };
  /** Le même service worker, vu de la page. */
  let work = Promise.resolve();
  const worker = { postMessage: (data, ports) => { work = send('message', { data, ports }); } };
  return { store, net, send, worker, settled: () => work };
}

const container = reg => ({ getRegistration: async () => reg });

test('réseau coupé, chaque fichier du site vient du cache (OFF-01)', async () => {
  const w = startWorker();
  await w.send('install');
  w.net.on = false;
  const names = files(site).map(f => nameFrom(site, f)).filter(f => !['sw.js', '_headers', 'index.html'].includes(f));
  for (const name of ['', ...names]) {
    const res = await w.send('fetch', { request: { url: ORIGIN + name, method: 'GET', mode: name ? 'cors' : 'navigate' } });
    assert.equal(res.from, ORIGIN + name);
  }
});

test('les fichiers gardés sont comptés, et ceux qui manquent reviennent avec le réseau (OFF-02)', async () => {
  const w = startWorker();
  await w.send('install');
  const total = w.store.size;
  const ask = async () => {
    const status = await offlineStatus(container({ active: w.worker }));
    await w.settled();
    return status;
  };
  assert.deepEqual(await ask(), { ready: true, kept: total, total });
  w.store.delete(ORIGIN + 'js/app.js');
  w.store.delete(ORIGIN + 'css/app.css');
  w.net.on = false;
  assert.deepEqual(await ask(), { ready: false, kept: total - 2, total });
  w.net.on = true;
  w.net.asked.length = 0;
  assert.deepEqual(await ask(), { ready: false, kept: total - 2, total });
  assert.deepEqual(w.net.asked.sort(), [ORIGIN + 'css/app.css', ORIGIN + 'js/app.js']);
  assert.deepEqual(await ask(), { ready: true, kept: total, total });
});

test('sans service worker, ou sans réponse, l’état est inconnu (OFF-02)', async () => {
  const silent = { postMessage: () => { } };
  assert.equal(await offlineStatus(undefined), null);
  assert.equal(await offlineStatus(container(undefined)), null);
  assert.equal(await offlineStatus(container({ active: null, installing: silent })), null);
  assert.equal(await offlineStatus({ getRegistration: async () => { throw new Error('bloqué'); } }), null);
  assert.equal(await offlineStatus(container({ active: silent }), 5), null);
});

test('la version en attente répond à la place de l’ancienne (OFF-02)', async () => {
  const w = startWorker();
  await w.send('install');
  const old = { postMessage: () => assert.fail('l’ancienne version ne connaît pas la question') };
  assert.equal((await offlineStatus(container({ active: old, waiting: w.worker }))).ready, true);
});

test('l’état s’écrit « oui », ou « non » avec le nombre de fichiers (OFF-02)', () => {
  for (const age of Object.keys(AGES)) {
    assert.equal(offlineText({ ready: true, kept: 20, total: 20 }, age), 'Prêt hors connexion : oui.');
    assert.equal(offlineText({ ready: false, kept: 1, total: 20 }, age), 'Prêt hors connexion : non (1 fichier gardé sur 20).');
    assert.equal(offlineText({ ready: false, kept: 12, total: 20 }, age), 'Prêt hors connexion : non (12 fichiers gardés sur 20).');
    assert.equal(offlineText(null, age), 'Prêt hors connexion : non.');
  }
});

test('la vie privée s’ouvre depuis le niveau et les réglages, et dit quoi, où et comment effacer (PRV-05)', () => {
  const screen = id => page.split(`<section id="${id}"`)[1].split('</section>')[0];
  assert.ok(screen('s-profil').includes('id="b-level-privacy"'));
  assert.ok(screen('s-reglages').includes('id="b-privacy"'));
  for (const key of ['privacyKept', 'privacyWhere', 'privacyPhoto', 'privacyNet', 'privacyReports', 'privacyErased']) {
    assert.ok(screen('s-vieprivee').includes(`data-t="${key}"`), key);
  }
  assert.ok(screen('s-vieprivee').includes('id="privacy-erase"'));
  for (const age of Object.keys(AGES)) {
    const erase = text('privacyErase', age, { site: 'app.test' });
    assert.ok(erase.includes('app.test') && erase.includes('navigateur'), age);
    assert.ok(text('privacyReports', age).includes('Cloudflare'), age);
  }
  assert.equal(showsSettingsButton('s-vieprivee'), false);
  assert.equal(canOffer('s-vieprivee'), false, 'une photo peut être ouverte');
});

test('les seules données enregistrées sont celles que l’écran annonce : le niveau, les réglages, et le projet gardé à la demande (PRV-05, SUI-02)', () => {
  const scripts = files(site).filter(f => f.endsWith('.js')).map(f => read(`site/${nameFrom(site, f)}`)).join('\n');
  assert.deepEqual(scripts.match(/\.setItem\([^,]+/g), ['.setItem(PROFILE_KEY']);
  assert.match(app, /setItem\(PROFILE_KEY, JSON\.stringify\(\{ age: st\.age, exp: st\.exp, course: st\.course, all: st\.all, read: st\.read, one: st\.one, lessons: st\.lessons \}\)\)/);
  for (const age of ['ado', 'adulte', 'senior']) assert.match(text('privacyKept', age), /réglages d’affichage, de lecture et de crayons/, age);
  assert.match(text('privacyKept', 'enfant'), /tes réglages/);
  for (const age of Object.keys(AGES)) assert.match(text('privacyKept', age), /nombre de (?:leçons terminées|dessins)/, age);
  assert.doesNotMatch(scripts, /\b(?:sessionStorage|document\.cookie|showSaveFilePicker)\b/);
  // Les bases de données ne sont ouvertes que par store.js, écrite qu'après « Garder », et par gallery.js.
  const bases = ['store', 'gallery'].flatMap(f => read(`site/js/${f}.js`).match(/\bindexedDB\b/g));
  assert.equal(scripts.match(/\bindexedDB\b/g).length, bases.length);
  assert.equal(app.match(/keeper\.keep\(/g).length, 1);
  assert.match(app, /\$\('b-keep-yes'\)\.addEventListener\('click', keepProject\)/);
  for (const age of Object.keys(AGES)) assert.match(text('privacyProject', age), /« Reprendre plus tard »/, age);
});

/** Ce qui mène hors de l'application : un lien, une fenêtre ou un changement d'adresse. */
const LEAVES = /<a\s|\bopen\(\s*['"`]|\blocation\.(?:assign|replace)\b|\blocation(?:\.href)?\s*=[^=]|createElement\(\s*['"]a['"]/;

test('aucun lien ne mène hors de l’application, à aucun âge (ENF-05)', () => {
  for (const s of ['<a href="./">', "window.open('x')", "location.href = 'x'", 'location.assign(x)', "document.createElement('a')"]) assert.match(s, LEAVES);
  for (const f of files(site).filter(f => /\.(?:html|js)$/.test(f))) {
    const name = nameFrom(site, f);
    // Un seul lien, caché et sans adresse dans la page : il enregistre la copie des dessins (EXP-02).
    const shown = read(`site/${name}`).replace('<a id="copy-link" download hidden></a>', '');
    if (name !== 'sw.js') assert.doesNotMatch(shown, LEAVES, name);
  }
});

test('le lien de la copie ne reçoit que l’adresse d’un fichier de l’appareil (ENF-05, EXP-06)', () => {
  const album = read('site/js/album.js');
  assert.equal(album.match(/copy-link/g).length, 1);
  assert.match(album, /const url = URL\.createObjectURL\(file\);\s*Object\.assign\(\$\('copy-link'\), \{ href: url,/);
});

test('le message hors connexion laisse au moins 8 secondes (OFF-05, ACC-10)', () => {
  assert.ok(Number(app.match(/NOTICE_MS = (\d+)/)[1]) >= 8000);
  assert.match(app, /st\.age !== 'senior'/);
});
