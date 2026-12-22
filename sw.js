// Révisions hors ligne : « réseau d'abord », copie locale si pas de connexion. Les PDF sont dans IndexedDB, pas ici.
const CACHE = 'revisions-v5';
const FILES = ['./', './index.html', './manifest.json', './icon.svg', './icon-512.png', './content/structure.json', './content/algo.json', './content/physique.json', './vendor/pdf.min.js', './vendor/pdf.worker.min.js', './vendor/jszip.min.js', './vendor/fonts/archivo-latin-wdth-normal.woff2', './vendor/fonts/archivo-latin-ext-wdth-normal.woff2', './vendor/fonts/jetbrains-mono-latin-400-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('revisions-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
