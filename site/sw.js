/* Apprendre à dessiner : fonctionne sans connexion après la première ouverture.
   Réseau d'abord (toujours la dernière version en ligne), cache en secours.
   VERSION suit package.json ; la changer à chaque version (voir CHANGELOG.md).
   SPDX-License-Identifier: AGPL-3.0-only */
const VERSION = '0.1.8';
const CACHE = 'dessin-' + VERSION;
const FILES = [
  './', './manifest.webmanifest', './css/app.css',
  './js/app.js', './js/levels.js', './js/texts.js', './js/texts/fr.js', './js/image.js', './js/examples.js', './js/sample.js', './js/install.js', './js/update.js', './js/screens.js',
  './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'
];
// Une nouvelle version attend l'accord de la personne (OFF-04) : la page envoie alors « activate ».
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('message', e => {
  if (e.data === 'activate') e.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('dessin-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res && res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)).catch(() => { }); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('./') : Response.error())))
  );
});
