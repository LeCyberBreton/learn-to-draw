/* Apprendre à dessiner : fonctionne sans connexion après la première ouverture.
   Réseau d'abord (toujours la dernière version en ligne), cache en secours.
   VERSION suit package.json ; la changer à chaque version (voir CHANGELOG.md).
   SPDX-License-Identifier: AGPL-3.0-only */
const VERSION = '0.1.34';
const CACHE = 'dessin-' + VERSION;
const FILES = [
  './', './manifest.webmanifest', './css/app.css',
  './js/app.js', './js/levels.js', './js/texts.js', './js/texts/fr.js', './js/image.js', './js/grid.js', './js/outlines.js', './js/ink.js', './js/target.js', './js/layers.js', './js/guides.js', './js/tuning.js', './js/analysis.js', './js/complexity.js', './js/runner.js', './js/worker.js', './js/photo.js', './js/reducer.js', './js/pieces.js', './js/pause.js', './js/crop.js', './js/cells.js', './js/zones.js', './js/zoneplan.js', './js/zoneway.js', './js/zoneviewer.js', './js/cellviewer.js', './js/cropper.js', './js/paint.js', './js/viewer.js', './js/zoom.js', './js/voice.js', './js/reader.js', './js/examples.js', './js/sample.js', './js/install.js', './js/update.js', './js/offline.js', './js/screens.js', './js/trail.js', './js/awake.js', './js/session.js', './js/project.js', './js/store.js', './js/keeper.js', './js/growth.js', './js/gallery.js', './js/album.js', './js/backup.js', './js/zip.js',
  './icons/icon.svg', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png'
];
// Une nouvelle version attend l'accord de la personne (OFF-04) : la page envoie alors « activate ».
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('message', e => {
  if (e.data === 'activate') e.waitUntil(self.skipWaiting());
  if (e.data === 'files') e.waitUntil(countFiles(e.ports[0]));
});
/** Répond le nombre de fichiers gardés (OFF-02), puis va chercher ceux qui manquent. */
async function countFiles(port) {
  const cache = await caches.open(CACHE);
  const found = await Promise.all(FILES.map(f => cache.match(f)));
  const missing = FILES.filter((f, i) => !found[i]);
  port.postMessage({ kept: FILES.length - missing.length, total: FILES.length });
  if (missing.length) await cache.addAll(missing).catch(() => { /* hors connexion : à la prochaine demande */ });
}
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
