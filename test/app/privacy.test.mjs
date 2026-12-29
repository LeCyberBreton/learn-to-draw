// Vie privée : rien ne sort de l'appareil, aucun traceur, permissions minimales (PRV-01 à PRV-03).
// SPDX-License-Identifier: AGPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { files, nameFrom, read, root, site } from './site_files.mjs';

/** Les fichiers texte du site : tout sauf les PNG, pour qu'un nouveau type de fichier soit lu d'office. */
const texts = files(site).filter(f => !f.endsWith('.png')).map(f => ({ name: nameFrom(site, f), path: f, text: readFileSync(f, 'utf8') }));
const scripts = texts.filter(f => /\.m?js$/.test(f.name));

// ---------- Règles ----------

/** Les fonctions du navigateur qui ouvrent une connexion. Un commentaire qui les cite est refusé aussi. */
const NETWORK = /\b(?:fetch|XMLHttpRequest|sendBeacon|WebSocket|WebSocketStream|EventSource|WebTransport|RTCPeerConnection|importScripts)\b|\bimport\s*\(|\sping\s*=/g;
const networkCalls = s => s.match(NETWORK) ?? [];

/** Les seules adresses permises : espaces de noms XML et licence. Elles ne sont jamais chargées. */
const ALLOWED = [
  'http://www.w3.org/2000/svg', 'http://www.w3.org/1999/xhtml', 'http://www.w3.org/1999/xlink',
  'https://www.gnu.org/licenses/agpl-3.0.html'
];
/** Une adresse complète (https://…), ou sans protocole (//domaine.test) après un guillemet, « ( » ou « = ». */
const ADDRESS = /[a-z][a-z0-9+.-]*:\/\/[^\s"'`<>()]*|(?<=["'`(=]\s*)\/\/[\w-]+\.[^\s"'`<>()]*/gi;
const externalAddresses = s => (s.match(ADDRESS) ?? []).filter(a => !ALLOWED.includes(a));

/** Du code écrit dans la page : balise script sans fichier, ou attribut comme onclick. */
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)|\son[a-z]+\s*=\s*["']|javascript:/i;

/** Les modules importés en tête de fichier. */
const imports = s => [...s.matchAll(/^(?:import|export)\b(?:[^;'"]*\bfrom)?\s*['"]([^'"]+)['"]/gm)].map(m => m[1]);

/** Lit un fichier _headers : { chemin: { en-tête: valeur } }. */
function parseHeaders(s) {
  const rules = {};
  let rule;
  for (const line of s.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    if (!/^\s/.test(line)) { rule = rules[line.trim()] = {}; continue; }
    const [, name, value] = line.match(/^\s+([^:]+):\s*(.*)$/);
    assert.ok(!(name in rule), `${name} est écrit deux fois`);
    rule[name] = value;
  }
  return rules;
}

// ---------- Le site ----------

test('les en-têtes sont exactement ceux attendus (PRV-01, PRV-03, NF-04, SEC-031)', () => {
  const rules = parseHeaders(read('site/_headers'));
  assert.deepEqual(Object.keys(rules), ['/*', '/sw.js']);
  assert.deepEqual(rules['/sw.js'], { 'Cache-Control': 'no-cache' });
  const { 'Content-Security-Policy': csp, 'Permissions-Policy': permissions, ...others } = rules['/*'];
  assert.deepEqual(others, {
    'Strict-Transport-Security': 'max-age=31536000', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer'
  });
  assert.deepEqual(csp.split(';').map(d => d.trim()).sort(), [
    "base-uri 'none'", "connect-src 'self'", "default-src 'self'", "form-action 'self'", "frame-ancestors 'none'",
    "img-src 'self' blob: data:", "manifest-src 'self'", "script-src 'self'", "style-src 'self'", "worker-src 'self'"
  ]);
  assert.deepEqual(permissions.split(',').map(p => p.trim()).sort(), ['camera=(self)', 'geolocation=()', 'microphone=()']);
});

test('aucun appel réseau hors du service worker (PRV-01)', () => {
  for (const { name, text } of texts) {
    const allowed = name === 'sw.js' ? ['fetch'] : [];
    assert.deepEqual(networkCalls(text).filter(c => !allowed.includes(c)), [], name);
  }
});

test('la page de calibrage n’ouvre aucune connexion et ne charge rien d’ailleurs (PRV-01, PRV-02, NF-04)', () => {
  const tool = join(root, 'tools/calibration');
  for (const f of files(tool).filter(f => /\.(?:html|css|js)$/.test(f))) {
    const text = readFileSync(f, 'utf8'), name = nameFrom(root, f);
    assert.deepEqual(networkCalls(text), [], name);
    assert.deepEqual(externalAddresses(text), [], name);
    assert.doesNotMatch(text, INLINE_SCRIPT, name);
  }
});

test('le service worker ne touche qu’aux lectures du site (PRV-01)', () => {
  const listeners = {};
  const asked = [];
  const cache = { put: async () => { } };
  runInNewContext(read('site/sw.js'), {
    URL, Response,
    self: { addEventListener: (type, fn) => { listeners[type] = fn; } },
    location: new URL('https://app.test/sw.js'),
    caches: { open: async () => cache, match: async () => undefined },
    fetch: async r => { asked.push(r.url); return { ok: false }; }
  });
  const send = (url, method = 'GET') => listeners.fetch({ request: { url, method }, respondWith: () => { } });
  send('https://example.com/pixel.png');
  send('https://app.test/', 'POST');
  assert.deepEqual(asked, []);
  send('https://app.test/js/app.js');
  assert.deepEqual(asked, ['https://app.test/js/app.js']);
});

test('aucune adresse externe (PRV-02)', () => {
  for (const { name, text } of texts) assert.deepEqual(externalAddresses(text), [], name);
});

test('le code ne demande ni caméra, ni micro, ni position (PRV-03)', () => {
  // La photo passe par le sélecteur du système, ouvert par la personne.
  for (const { name, text } of scripts) assert.doesNotMatch(text, /\b(?:getUserMedia|mediaDevices|geolocation)\b/, name);
});

test('aucun script en ligne (NF-04)', () => {
  for (const { name, text } of texts) assert.doesNotMatch(text, INLINE_SCRIPT, name);
});

test('aucune bibliothèque dans le site (NF-01)', () => {
  assert.equal(JSON.parse(read('package.json')).dependencies, undefined);
  for (const { name, path, text } of scripts) {
    // Un fichier copié d'ailleurs n'a pas l'en-tête du projet.
    assert.ok(text.slice(0, 500).includes('SPDX-License-Identifier: AGPL-3.0-only'), `${name} : licence absente`);
    for (const m of imports(text)) {
      assert.match(m, /^\.\.?\//, `${name} importe ${m}`);
      assert.ok(existsSync(join(dirname(path), m)), `${name} importe ${m}, absent`);
    }
  }
});

test('les tests de l’application n’importent ni dépendance ni module réseau (TST-01)', () => {
  const network = /^node:(?:https?|http2|net|tls|dns|dgram)\b/;
  for (const f of files(join(root, 'test/app')).filter(f => f.endsWith('.mjs'))) {
    for (const m of imports(readFileSync(f, 'utf8'))) {
      assert.ok(/^(?:node:|\.\.?\/)/.test(m) && !network.test(m), `${nameFrom(root, f)} importe ${m}`);
    }
  }
});

// ---------- Les règles elles-mêmes ----------

test('les règles refusent de faux exemples', () => {
  for (const s of ["fetch('./x')", 'const f = window.fetch;', 'new XMLHttpRequest()', "navigator.sendBeacon('/x')",
    "new WebSocket('/x')", "import ('./x.js')", '<a href="./" ping="/x">']) assert.equal(networkCalls(s).length, 1, s);
  for (const s of ['<img src="https://example.com/a.png">', "import x from 'HTTPS://example.com/x.js'", 'wss://example.com',
    '<script src="//example.com/a.js">', 'url(//example.com/a.woff2)', 'http://www.w3.org.example.com/2000/svg',
    'https://www.gnu.org/autre']) assert.equal(externalAddresses(s).length, 1, s);
  for (const s of ['<script>x()</script>', '<button onclick="x()">', '<a href="javascript:x()">']) assert.match(s, INLINE_SCRIPT);
  assert.deepEqual(imports("import 'a';\nimport {\n  b\n} from \"b\";\nexport * from './c.js';"), ['a', 'b', './c.js']);
});

test('les règles acceptent le code permis', () => {
  assert.deepEqual(networkCalls("import { a } from './a.js'; prefetched(); shopping = 1;"), []);
  assert.deepEqual(externalAddresses("// un commentaire\nconst ns = 'http://www.w3.org/2000/svg'; //court"), []);
  assert.doesNotMatch('<script type="module" src="js/app.js"></script> <p data-on="x">', INLINE_SCRIPT);
});
