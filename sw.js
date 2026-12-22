// Offline-Cache für die App-Dateien. Anfragen an Suche und KI gehen immer ins Netz.
const CACHE = 'wva-v13';
const DATEIEN = ['./', './index.html', './styles.css', './manifest.webmanifest', './icon.svg', './js/app.js', './js/scout.js', './js/themen.js', './js/ki.js', './js/suche.js', './js/usshop.js', './js/insights.js', './js/speicher.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  // no-cache: immer beim Server nachfragen, damit nach einem Update nie alte und neue Dateien gemischt laufen.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const k = r.clone(); caches.open(CACHE).then(c => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request)));
});
