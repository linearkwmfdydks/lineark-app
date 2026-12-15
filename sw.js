// Keeps the app's opening screen and icons on the phone, so it opens instantly and shows a proper screen when offline.
// The dashboard itself always loads fresh from Google.
const V = 'lineark-app-v3', SHELL = ['./', './app.css', './app.js', './config.js', './manifest.webmanifest', './manifest-nc.webmanifest', './icons/lineark-apple-180.png', './icons/nightcity-apple-180.png',
  './icons/lineark-192.png', './icons/lineark-512.png', './icons/nightcity-192.png', './icons/nightcity-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => { const u = new URL(e.request.url); if (u.origin !== location.origin || e.request.method !== 'GET') return;
  // network first (so a new config.js or icon arrives), the saved copy when offline
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(V).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
