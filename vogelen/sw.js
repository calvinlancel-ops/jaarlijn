// Eerst het netwerk, zonder verbinding de bewaarde versie. Raakt alleen eigen caches ('sj-') aan.
const C = 'sj-v1', F = ['./', 'index.html', 'stijl.css', 'manifest.webmanifest', 'icon-192.png', 'vendor/three.module.min.js', ...['species', 'birdmodel', 'world', 'audio', 'game', 'ui'].map(n => `js/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('sj-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }))); });
