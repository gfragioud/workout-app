// Serve the saved copy at once so the app opens offline, and refresh it in the background for next time.
const CACHE = 'bar-and-floor';
const FILES = ['./', 'style.css', 'app.js', 'plan.js', 'figure.js', 'archivo.woff2', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const fresh = caches.open(CACHE).then(async c => {
    const res = await fetch(e.request, { cache: 'no-cache' });
    if (res.ok) await c.put(e.request, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit ?? fresh));
});
