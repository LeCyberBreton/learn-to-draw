// Mise à jour de l'application : rien ne change sans l'accord de la personne (HL-03, OFF-04).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { canOffer, watchUpdates } from '../../site/js/update.js';

const source = readFileSync(new URL('../../site/sw.js', import.meta.url), 'utf8');
const current = 'dessin-' + source.match(/const VERSION = '([^']+)'/)[1];

/** Exécute sw.js avec un faux cache qui contient déjà ces noms. */
function startWorker(...names) {
  const stores = new Map(names.map(n => [n, []]));
  const listeners = {};
  const calls = [];
  const caches = {
    open: async n => {
      if (!stores.has(n)) stores.set(n, []);
      return { addAll: async files => { stores.get(n).push(...files); } };
    },
    keys: async () => [...stores.keys()],
    delete: async n => stores.delete(n)
  };
  const self = {
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: async () => { calls.push('skipWaiting'); },
    clients: { claim: async () => { calls.push('claim'); } }
  };
  runInNewContext(source, { self, caches });
  const send = async (type, data) => {
    const waits = [];
    listeners[type]({ data, waitUntil: p => waits.push(p) });
    await Promise.all(waits);
  };
  return { stores, calls, send };
}

test('une nouvelle version s’installe sans prendre la main (OFF-04)', async () => {
  const w = startWorker('dessin-ancien');
  await w.send('install');
  assert.deepEqual(w.calls, []);
  assert.deepEqual([...w.stores.keys()], ['dessin-ancien', current]);
  assert.ok(w.stores.get(current).includes('./'));
});

test('seul l’accord de la personne active la nouvelle version', async () => {
  const w = startWorker('dessin-ancien');
  await w.send('install');
  await w.send('message', 'autre');
  assert.deepEqual(w.calls, []);
  await w.send('message', 'activate');
  assert.deepEqual(w.calls, ['skipWaiting']);
  assert.ok(w.stores.has('dessin-ancien'), 'l’ancien cache sert jusqu’à l’activation');
});

test('l’activation supprime l’ancien cache, et seulement ceux de l’application', async () => {
  const w = startWorker('dessin-ancien', 'autre-cache');
  await w.send('install');
  await w.send('activate');
  assert.deepEqual([...w.stores.keys()], ['autre-cache', current]);
  assert.deepEqual(w.calls, ['claim']);
});

/** Un faux navigateur : un enregistrement, et ce que la page a fait. */
async function openPage(workers) {
  const reg = Object.assign(new EventTarget(), { installing: null, waiting: null, active: null }, workers);
  const container = Object.assign(new EventTarget(), { register: async () => reg });
  const seen = { ready: 0, reloads: 0 };
  const updates = await watchUpdates(container, () => { seen.ready++; }, () => { seen.reloads++; });
  return { reg, container, seen, updates };
}
const worker = () => Object.assign(new EventTarget(), { messages: [], postMessage(m) { this.messages.push(m); } });

/** Le navigateur trouve un service worker, puis finit de l'installer. */
function install(reg) {
  const w = worker();
  reg.installing = w;
  reg.dispatchEvent(new Event('updatefound'));
  reg.installing = null;
  reg.waiting = w;
  w.dispatchEvent(new Event('statechange'));
  return w;
}

test('la première installation n’annonce rien', async () => {
  const { reg, seen } = await openPage({});
  install(reg);
  assert.deepEqual(seen, { ready: 0, reloads: 0 });
});

test('une nouvelle version est annoncée, sans recharger (HL-03)', async () => {
  const { reg, seen } = await openPage({ active: worker() });
  const w = install(reg);
  assert.deepEqual(seen, { ready: 1, reloads: 0 });
  assert.deepEqual(w.messages, []);
});

test('une version déjà en attente à l’ouverture est annoncée', async () => {
  const { seen } = await openPage({ active: worker(), waiting: worker() });
  assert.deepEqual(seen, { ready: 1, reloads: 0 });
});

test('l’accord active la version, puis recharge une seule fois', async () => {
  const waiting = worker();
  const { container, seen, updates } = await openPage({ active: worker(), waiting });
  updates.accept();
  assert.deepEqual(waiting.messages, ['activate']);
  assert.equal(seen.reloads, 0, 'on attend que la nouvelle version ait la main');
  container.dispatchEvent(new Event('controllerchange'));
  container.dispatchEvent(new Event('controllerchange'));
  assert.equal(seen.reloads, 1);
});

test('l’accord donné dans un autre onglet ne recharge pas celui-ci', async () => {
  const { reg, container, seen, updates } = await openPage({ active: worker(), waiting: worker() });
  reg.waiting = null;
  container.dispatchEvent(new Event('controllerchange'));
  assert.equal(seen.reloads, 0);
  updates.accept();
  assert.equal(seen.reloads, 1);
});

test('le bandeau ne s’affiche jamais pendant la leçon', () => {
  assert.equal(canOffer('s-lecon'), false);
  assert.equal(canOffer('s-profil'), false, 'le niveau s’ouvre aussi depuis la leçon, photo ouverte');
  assert.equal(canOffer('s-reglages'), false, 'les réglages aussi');
  assert.ok(canOffer('s-accueil') && canOffer('s-fin'));
});
