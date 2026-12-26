// Lebenslauf – Service Worker
// Die Spielseite wird immer zuerst aus dem Netz geladen (so kommen Updates sofort an)
// und nur offline aus dem Speicher. Three.js und Schriften liegen lokal in vendor/
// und kommen aus dem Speicher (Cache zuerst), damit das Spiel auch offline startet.
const VERSION = 'lebenslauf-v6';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './vendor/three.min.js', './vendor/fonts/nunito-latin-ext.woff2'];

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

  // Lokale Bibliothek + Schriften: aus dem Speicher, sonst Netz (und dann speichern).
  // Sie ändern sich nur mit einer neuen VERSION oben.
  if (url.pathname.includes('/vendor/')) {
    e.respondWith(
      caches.open(VERSION).then(c => c.match(req).then(hit => hit ||
        fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; })))
    );
    return;
  }

  // Eigene Seiten: erst Netz (Updates sofort), aber mit Zeitlimit.
  // Dauert das Netz zu lange, startet die gespeicherte Version und das
  // Update landet beim naechsten Start — kein leerer Bildschirm bei
  // langsamer Verbindung.
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const netz = fetch(req, { cache: 'no-store' }).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    const gespeichert = await cache.match(req) || await cache.match('./index.html');
    if (!gespeichert) return netz.catch(() => Response.error());
    const timeout = new Promise(r => setTimeout(() => r(null), 2500));
    const schnell = await Promise.race([netz.catch(() => null), timeout]);
    return schnell || gespeichert;
  })());
});
