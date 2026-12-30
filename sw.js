// gioco giocabile anche senza rete dopo la prima volta: prima la rete, se manca si usa la copia salvata
const C = 'gts-3.46.1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('gts-') && n !== C).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => { const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.has('range')) return; e.respondWith(fetch(r).then((q) => { if (q.status === 200) { const k = q.clone(); caches.open(C).then((c) => c.put(r, k)); } return q; }).catch(() => caches.match(r, { ignoreSearch: true }).then((q) => q || Response.error()))); });
