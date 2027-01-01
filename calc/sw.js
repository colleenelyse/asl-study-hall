/* Calc: works with no Wi-Fi. The newest copy first, the saved copy when there is no connection. Change VER when files are added or removed. */
const VER = 'calc-6', SHELL = ['./', 'style.css', 'engine.js', 'editor.js', 'graph.js', 'keys.js', 'formulas.js', 'app.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const BASE = new URL('./', self.location).pathname;
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('calc-') && k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const net = fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VER).then(x => x.put(key, c)); } return r; });
  const slow = new Promise(ok => setTimeout(ok, 2500)).then(() => caches.match(key, { ignoreSearch: true }));      // weak Wi-Fi: do not wait forever
  e.respondWith(Promise.race([net, slow.then(r => r || net)]).catch(() => caches.match(key, { ignoreSearch: true })));
});
