/* Illinois Permit Practice home-screen app (asl.cool/dmv), 2026-12-09, Colleen: "install it like an app" + works without Wi-Fi.
   Pages and code: the network first (every change shows up right away), the saved copy only with no Wi-Fi.
   Pictures: the saved copy first, saved the first time they are seen. Progress stays in localStorage (not touched here).
   Change VER to replace everything.
   2026-12-10 speed: the Spanish files are saved only once someone uses Spanish; pictures come as smaller WebP copies (worker.js picks foo.png.webp). */
const VER = 'permit-47', SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'anim.js','replay.js','/kit/mistake.js','app.js','course.js','diagrams.js','drills.js','drills2.js','drills3.js','solo.js','mirror.js','range.js','signs.js','wheel.js', '/kit/kit.css', '/kit/kit.js', '/kit/icons.js', '/kit/present.js', '/kit/printtest.js', '/kit/hub.js', '/kit/path.js', '/kit/voice.js'];   // 2026-12-11 unit hub (kit/hub.js)   // 2026-12-10: the shared student kit lives at /kit/
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('permit-') && k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !(u.pathname.startsWith('/dmv/') || u.pathname.startsWith('/kit/'))) return;
  const key = u.pathname.startsWith('/kit/') ? u.pathname : u.pathname.endsWith('/') ? './' : u.pathname.replace(/^\/dmv\//, '');
  if (/\.(png|jpe?g|webp|gif|svg|pdf)$/i.test(u.pathname)) {
    e.respondWith(caches.match(key).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VER).then(x => x.put(key, c)); } return r; }))); return; }
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VER).then(x => x.put(key, c)); } return r; }).catch(() => caches.match(key).then(hit => hit || caches.match('./'))));
});
