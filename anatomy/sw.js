/* asl.cool/anatomy offline copy, 2026-12-09: Colleen asked for "works without internet".
   Network first (every update shows up right away); the saved copy only when there is no Wi-Fi.
   Progress stays in localStorage (not touched here). Change VER to replace everything. */
const VER = 'anatomy-35', SHELL = ['./', 'index.html', 'data.js', 'questions.js', 'art.js', 'app.js', 'labs.js', 'labs2.js', 'labs3.js', 'course.js', 'course-u1.js', 'course-u2.js', 'course-u3.js', 'course-u32.js', 'img/body-front.jpg', 'img/body-back.jpg', 'img/body-front-deep.jpg', 'img/head-side.jpg', 'img/forearm-front.jpg', 'img/forearm-back.jpg', 'img/muscle-layers.jpg', 'img/muscle-fiber.jpg', 'img/tissue-skeletal.jpg', 'img/tissue-cardiac.jpg', 'img/tissue-smooth.jpg', 'img/nmj.jpg', 'img/crossbridge.jpg', 'img/motor-unit-r2.jpg', 'img/life-isotonic-isometric.jpg', 'img/life-slow-fast-twitch.jpg', 'img/life-oxygen-debt.jpg', 'img/life-antagonists.jpg', 'img/life-hypertrophy-atrophy.jpg', 'img/tile-name.jpg', 'img/tile-major.jpg', 'img/tile-layers.jpg', 'img/tile-sarc.jpg', 'img/tile-slide.jpg', 'img/tile-energy.jpg', 'img/sarcomere.jpg', 'img/life-muscle-origin-insertion-r2.jpg', 'img/life-agonist-antagonist.jpg', 'img/life-muscle-bone-attachment.jpg', 'img/life-tendon-vs-ligament.jpg', 'img/life-motor-unit-recruitment.jpg', 'img/life-muscle-fatigue-recovery.jpg', 'img/life-atp.jpg', 'img/life-mitochondrion.jpg', 'img/life-calcium-release.jpg', 'img/life-creatine-phosphate.jpg', 'img/life-aerobic-respiration.jpg', 'img/life-anaerobic-glycolysis-r2.jpg', '../img/logo-512.png', '../kit/hub.js', '../kit/groups.js', '../kit/groups.css', '../kit/path.js', '../kit/voice.js', '../kit/icons.js', '../kit/arcade.js', '../kit/present.js', '../kit/classpack.js', '../kit/contact.js', '../kit/mistake.js'];      // 2026-12-11 unit hub (kit/hub.js): the unit pages need these two offline too
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('anatomy-') && k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  let key;
  if (u.pathname.startsWith('/anatomy/')) { const rest = u.pathname.replace(/^\/anatomy\//, ''); key = rest === '' ? './' : rest; }
  else if (u.pathname === '/img/logo-512.png') key = '../img/logo-512.png';
  else if (/^\/kit\/(hub|path|voice|icons|arcade|present|classpack|mistake)\.js$/.test(u.pathname)) key = '..' + u.pathname;
  else return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(VER).then(x => x.put(key, c)); } return r; })
    .catch(() => caches.match(key).then(hit => hit || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
