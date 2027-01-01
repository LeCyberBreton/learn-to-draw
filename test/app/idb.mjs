// Une fausse base IndexedDB, réduite à ce que store.js et gallery.js utilisent : transactions, versions, pannes voulues.
// SPDX-License-Identifier: AGPL-3.0-only

const fault = name => Object.assign(new Error(name), { name });
/** Comme le navigateur : ce qui est gardé est une copie. */
const copy = value => structuredClone(value);
/** Les clés d'un magasin, dans l'ordre. */
const keysOf = rows => [...rows.keys()].sort((a, b) => a - b);

/**
 * @returns {object} `factory` remplace `indexedDB`. `bases` : nom → { version, stores }. `failAt` : le rang de l'écriture qui échoue, et
 *   `failWith` le nom de l'erreur ; `opened` : le nombre de connexions encore ouvertes ; `writes` : les écritures demandées
 */
export function fakeIndexedDB() {
  const it = { bases: new Map(), failAt: 0, failWith: 'QuotaExceededError', refuse: '', opened: 0, writes: [], blockDelete: false };
  const later = fn => setImmediate(fn);

  /** Une transaction : ses écritures vont dans une copie, reprise d'un coup à la fin, ou jamais. */
  function transaction(base, mode, onEnd = () => { }) {
    const draft = new Map([...base.stores].map(([name, rows]) => [name, new Map(rows)]));
    const tx = { objectStoreNames: [...draft.keys()], error: null };
    let left = 0, over = false;
    const end = error => {
      if (over) return;
      over = true;
      tx.error = error;
      if (!error && mode !== 'readonly') base.stores = draft;
      later(() => { onEnd(error); (error ? tx.onabort : tx.oncomplete)?.(); });
    };
    const ask = work => {
      if (over) throw fault('TransactionInactiveError');
      const request = {};
      left++;
      later(() => {
        if (over) return;
        try {
          request.result = work();
          request.onsuccess?.();
        } catch (e) { end(e); return; }
        if (--left === 0) end(null);
      });
      return request;
    };
    tx.abort = () => end(fault('AbortError'));
    tx.objectStore = name => ({
      get: key => ask(() => copy(draft.get(name).get(key))),
      getAll: () => ask(() => keysOf(draft.get(name)).map(key => copy(draft.get(name).get(key)))),
      getAllKeys: () => ask(() => keysOf(draft.get(name))),
      delete: key => ask(() => { draft.get(name).delete(key); }),
      clear: () => ask(() => { draft.get(name).clear(); }),
      put: (value, key) => {
        if (mode === 'readonly') throw fault('ReadOnlyError');
        const kept = copy(value);
        it.writes.push(name);
        const fails = it.writes.length === it.failAt;
        return ask(() => { if (fails) throw fault(it.failWith); draft.get(name).set(key, kept); });
      }
    });
    tx.create = name => draft.set(name, new Map());
    later(() => { if (left === 0) end(null); });
    return tx;
  }

  it.factory = {
    open(name, version) {
      const request = { error: null };
      later(() => {
        if (it.refuse) { request.error = fault(it.refuse); request.onerror(); return; }
        const base = it.bases.get(name), wanted = version ?? base?.version ?? 1;
        if (base && base.version > wanted) { request.error = fault('VersionError'); request.onerror(); return; }
        const now = base ?? { version: 0, stores: new Map() };
        const ready = () => {
          it.opened++;
          request.result = {
            get objectStoreNames() { return [...now.stores.keys()]; },
            transaction: (names, mode) => { if (!names.length) throw fault('InvalidAccessError'); return transaction(now, mode); },
            close: () => { it.opened--; }
          };
          request.onsuccess();
        };
        if (now.version === wanted) { ready(); return; }
        const oldVersion = now.version;
        request.transaction = transaction(now, 'versionchange', error => {
          if (error) { request.error = error; request.onerror(); return; }
          now.version = wanted;
          it.bases.set(name, now);
          ready();
        });
        request.result = { createObjectStore: request.transaction.create };
        request.onupgradeneeded({ oldVersion });
      });
      return request;
    },
    deleteDatabase(name) {
      const request = { error: null };
      later(() => {
        if (it.blockDelete) { request.onblocked(); return; }
        it.bases.delete(name);
        request.onsuccess();
      });
      return request;
    }
  };
  return it;
}
