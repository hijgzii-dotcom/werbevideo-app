// Offline-Cache für die App-Dateien. Anfragen an Suche und KI gehen immer ins Netz.
const CACHE = 'wva-v79', LIB = 'wva-lib-1';
const DATEIEN = ['./', './index.html', './styles.css', './manifest.webmanifest', './icon.svg', './js/app.js', './js/handyapp.js', './zurueck.html', './js/laender.js', './js/notbild.js', './js/chef.js', './js/autopilot.js', './js/videopruefung.js', './js/linienbild.js', './js/gemaelde.js', './js/alteleute.js', './js/typen.js', './js/wesen.js', './js/einrichtung.js', './js/scout.js', './js/themen.js', './js/ki.js', './js/pruefung.js', './js/suche.js', './js/netz.js', './js/usshop.js', './js/insights.js', './js/fragen.js', './js/speicher.js', './js/skript.js', './js/vorbild.js', './js/vorbilder.js', './js/geschmack.js', './js/schreiber.js', './js/witz.js', './js/stellen.js', './js/bildwoerter.js', './js/woerterbuch.js', './js/stimme.js', './js/googlestimme.js', './js/eigenerton.js', './js/elevenlabs.js', './js/qwen.js', './js/hauptstimmen.js', './js/topstimmen.js', './js/stimme-worker.js', './js/szenen.js', './js/figur.js', './js/video.js', './js/power.js', './js/tonwahl.js', './js/geraeusche.js', './js/klangliste.js', './js/typo.js', './js/regie.js', './js/comic.js', './js/comic3d.js', './js/puppen.js', './js/requisiten.js', './js/grafik.js', './js/buehne.js', './js/leucht.js', './js/neon.js', './js/schlicht.js', './js/chronik.js', './js/strich.js', './js/farbrausch.js', './js/schritte.js', './js/wucht.js', './js/kugel.js', './js/raum.js', './js/effekte.js', './js/effektwahl.js', './js/pov.js', './js/pov3d.js', './js/stilwahl.js', './js/arten.js', './js/kerne.js', './js/leute.js', './js/taten.js', './js/taten2.js', './js/verstehen.js', './js/orte.js', './js/orte2.js', './js/bewegung.js', './js/takt.js', './js/musik.js', './js/powerton.js', './js/sprechtext.js', './js/videoseite.js', './js/claude.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^wva-v\d/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  // Die großen Programmteile für den Videobau ändern sich nicht: einmal laden, dann vom Gerät nehmen.
  if (u.pathname.includes('/js/lib/')) {
    e.respondWith(caches.open(LIB).then(async c => { const da = await c.match(e.request.url); if (da) return da; const r = await fetch(e.request); if (r.status === 200) e.waitUntil(c.put(e.request.url, r.clone()).catch(() => {})); return r; }));
    return;
  }
  // no-cache: immer beim Server nachfragen, damit nach einem Update nie alte und neue Dateien gemischt laufen.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const k = r.clone(); if (!u.search) caches.open(CACHE).then(c => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
