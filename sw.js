// Lebenslauf – Service Worker
// Die Spielseite wird immer zuerst aus dem Netz geladen (so kommen Updates sofort an)
// und nur offline aus dem Speicher. Three.js, Schriften, Icons und Namen liegen lokal
// und kommen aus dem Speicher (Cache zuerst), damit das Spiel auch offline startet.
// v7.33: kein doppelter Index im Precache ('./' + './index.html'), Three/icon-512
// werden erst bei Bedarf gespeichert statt bei jedem Erstbesuch vorgeladen, und die
// Wiederkehr revalidiert per ETag ('no-cache') statt alles neu zu laden ('no-store').
const VERSION = 'lebenslauf-v10';
const CORE = ['./index.html', './manifest.webmanifest', './icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Lokale Bibliothek, Schriften, Icons und Namen: aus dem Speicher, sonst Netz
  // (und dann speichern). Sie ändern sich nur mit einer neuen VERSION oben.
  if (url.pathname.includes('/vendor/') || url.pathname.includes('/icons/') ||
      url.pathname.endsWith('/inhalte/namen.txt')) {
    e.respondWith(
      caches.open(VERSION).then(c => c.match(req).then(hit => hit ||
        fetch(req).then(res => { if (res.ok) e.waitUntil(c.put(req, res.clone())); return res; })))
    );
    return;
  }

  // Eigene Seiten: erst Netz (Updates sofort), aber mit Zeitlimit und
  // ETag-Revalidierung ('no-cache'): unverändert = 304 ohne Transfer,
  // geändert = neue Datei. Dauert das Netz zu lange, startet die
  // gespeicherte Version und das Update landet beim naechsten Start —
  // kein leerer Bildschirm bei langsamer Verbindung.
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const netz = fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) e.waitUntil(cache.put(req, res.clone()));
      return res;
    });
    const gespeichert = await cache.match(req) ||
      (req.mode === 'navigate' ? await cache.match('./index.html') : null);
    if (!gespeichert) return netz.catch(() => Response.error());
    const timeout = new Promise(r => setTimeout(() => r(null), 2500));
    const schnell = await Promise.race([netz.catch(() => null), timeout]);
    return schnell || gespeichert;
  })());
});
