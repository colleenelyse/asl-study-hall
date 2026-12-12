/* 🅿️ Park It Yourself (2026-12-12): a top-down driving simulator for the permit course (#/drive).
   Students steer, use gas and brake, shift gears, signal, and look behind them, then park.
   The car is a simple model (15 ft long, 6.2 ft wide, 9.4 ft between the axles, wheels turn up to 37°),
   moved with the usual "bicycle model". Measurements are in feet; y grows downward on the screen.
   Rules checked: right wheels within 12 inches of the curb when parallel parking (handbook p. 38),
   look behind you before and while backing (handbook p. 18), signal before turning or pulling over.
   The step-by-step hints are the way most driving teachers show it (labeled on the page).
   Practice only: no timer, unlimited tries. Loaded only when someone opens #/drive. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var D2R = Math.PI / 180;
  var CAR = { len: 15, wid: 6.2, wb: 9.4, ro: 2.8, maxSteer: 37 * D2R };   // ro = rear bumper to rear axle
  var VMAX = { D: 7, R: 4 };   // feet per second: about 5 mph forward, 3 mph backing

  // ---------- shapes ----------
  function rect(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
  function rbox(cx, cy, len, wid, a) {   // a box centered at cx,cy, long side pointing at angle a
    var f = [Math.cos(a), Math.sin(a)], r = [-Math.sin(a), Math.cos(a)], hl = len / 2, hw = wid / 2;
    return [[cx + f[0] * hl - r[0] * hw, cy + f[1] * hl - r[1] * hw], [cx + f[0] * hl + r[0] * hw, cy + f[1] * hl + r[1] * hw],
      [cx - f[0] * hl + r[0] * hw, cy - f[1] * hl + r[1] * hw], [cx - f[0] * hl - r[0] * hw, cy - f[1] * hl - r[1] * hw]];
  }
  function carPoly(p) { var c = Math.cos(p.th), s = Math.sin(p.th), m = CAR.len / 2 - CAR.ro; return rbox(p.x + c * m, p.y + s * m, CAR.len, CAR.wid, p.th); }
  function axes(P) { var out = []; for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey) || 1; out.push([-ey / L, ex / L]); } return out; }
  function proj(P, ax) { var mn = Infinity, mx = -Infinity; P.forEach(function (q) { var d = q[0] * ax[0] + q[1] * ax[1]; if (d < mn) mn = d; if (d > mx) mx = d; }); return [mn, mx]; }
  function hitPP(A, B) { var ax = axes(A).concat(axes(B)); for (var i = 0; i < ax.length; i++) { var a = proj(A, ax[i]), b = proj(B, ax[i]); if (a[1] <= b[0] || b[1] <= a[0]) return false; } return true; }
  function inPoly(P, q, tol) { for (var i = 0; i < P.length; i++) { var a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey); if ((ex * (q[1] - a[1]) - ey * (q[0] - a[0])) / L < -(tol || 0)) return false; } return true; }
  function segDist(q, a, b) { var ex = b[0] - a[0], ey = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * ex + (q[1] - a[1]) * ey) / (ex * ex + ey * ey))); return Math.hypot(q[0] - a[0] - t * ex, q[1] - a[1] - t * ey); }
  function hitPC(P, c) { if (inPoly(P, [c.x, c.y], 0)) return true; for (var i = 0; i < P.length; i++) if (segDist([c.x, c.y], P[i], P[(i + 1) % P.length]) < c.r) return true; return false; }
  function angDiff(a, b) { var d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); }

  // ---------- the six levels ----------
  // Every level: bounds [x0, y0, x1, y1], start pose, obstacles (car / curb / wall boxes, cones), paint (lines), goal box + heading.
  var COLORS = ['#c94f4f', '#e0b73a', '#6f7a8a', '#3f8f5a', '#d9d9df', '#8a5ac9', '#2d2f36', '#c97a3a'];
  function parkedRow(xs, y, a, skip) {   // parked cars in perpendicular / angled spaces
    var out = []; xs.forEach(function (x, i) { if (i !== skip) out.push({ k: 'car', p: rbox(x, y, 15, 6.2, a), col: COLORS[i % COLORS.length], a: a, cx: x, cy: y }); }); return out;
  }
  function lot(spaceXs, top, depth, wid) { var L = []; spaceXs.forEach(function (x) { L.push([[x - wid / 2, top], [x - wid / 2, top + depth]]); }); L.push([[spaceXs[spaceXs.length - 1] + wid / 2, top], [spaceXs[spaceXs.length - 1] + wid / 2, top + depth]]); return L; }
  function lv1() {   // pull forward into a space
    var xs = [15, 25, 35, 45, 55, 65];   // 10-foot spaces
    var o = parkedRow(xs, 9, -Math.PI / 2, 3).concat(parkedRow(xs, 51, Math.PI / 2, -1).filter(function (c, i) { return i % 2 === 0; }));
    o.push({ k: 'wall', p: rect(-2, -4, 84, 3) }, { k: 'wall', p: rect(-2, 61, 84, 3) });
    return { bounds: [-2, -4, 82, 64], start: { x: 4, y: 30, th: 0 }, obs: o,
      paint: lot(xs, 0, 18, 10).concat(lot(xs, 42, 18, 10)), goal: rbox(45, 9, 18, 10, -Math.PI / 2), head: -Math.PI / 2, tol: 12, sig: 'L' };
  }
  function lv2() {   // angle parking
    var a = -Math.PI / 3, step = 10 / Math.sin(Math.PI / 3), xs = [], o = [], paint = [], i;
    for (i = 0; i < 6; i++) xs.push(10 + i * step);
    xs.forEach(function (mx, k) {
      var cx = mx + 9 * Math.cos(a), cy = 18 + 9 * Math.sin(a);
      if (k !== 3) o.push({ k: 'car', p: rbox(cx, cy, 15, 6.2, a), col: COLORS[k % COLORS.length], a: a, cx: cx, cy: cy });
    });
    for (i = 0; i <= 6; i++) { var ex = 10 - step / 2 + i * step; paint.push([[ex, 18], [ex + 18 * Math.cos(a), 18 + 18 * Math.sin(a)]]); }
    o.push({ k: 'wall', p: rect(-2, -5, 86, 3) }, { k: 'curb', p: rect(-2, 37, 86, 2.5) });
    var g = xs[3];
    return { bounds: [-2, -5, 84, 41], start: { x: 2, y: 28, th: 0 }, obs: o, paint: paint,
      goal: rbox(g + 9 * Math.cos(a), 18 + 9 * Math.sin(a), 18.5, 10, a), head: a, tol: 12, sig: 'L' };
  }
  function lv3() {   // back out of a space
    var xs = [15, 25, 35, 45, 55, 65];
    var o = parkedRow(xs, 9, -Math.PI / 2, 3).concat(parkedRow(xs, 51, Math.PI / 2, -1).filter(function (c, i) { return i % 2 === 1; }));
    o.push({ k: 'wall', p: rect(-2, -4, 84, 3) }, { k: 'wall', p: rect(-2, 61, 84, 3) });
    return { bounds: [-2, -4, 82, 64], start: { x: 45, y: 13.2, th: -Math.PI / 2 }, obs: o,
      paint: lot(xs, 0, 18, 10).concat(lot(xs, 42, 18, 10)), goal: rect(50, 19.5, 32, 21), head: 0, tol: 15, sig: null, backOut: true, inText: 'In the driving lane, facing right' };
  }
  function lv4() {   // parallel park on the right
    var o = [{ k: 'car', p: rbox(53.5, 16.4, 15, 6.2, 0), col: COLORS[0], a: 0, cx: 53.5, cy: 16.4 }, { k: 'car', p: rbox(12.5, 16.4, 15, 6.2, 0), col: COLORS[2], a: 0, cx: 12.5, cy: 16.4 },
      { k: 'curb', p: rect(-2, 20, 72, 2) }, { k: 'side', p: rect(-2, 22, 72, 6) }];
    return { bounds: [-2, -8, 70, 28], start: { x: 12, y: 8.5, th: 0 }, obs: o,
      paint: [[[-2, 0], [70, 0], 'y'], [[-2, 13], [70, 13], 'w']], goal: rect(20, 12.5, 26, 7.5), head: 0, tol: 6, sig: 'R', curb: 20, center: [[-2, 0], [68, 0]] };
  }
  function lv5() {   // turnabout using an alley on the left
    var o = [{ k: 'wall', p: rect(-2, -34, 38, 33) }, { k: 'wall', p: rect(56, -34, 24, 33) }, { k: 'wall', p: rect(36, -36, 20, 3) },
      { k: 'curb', p: rect(-2, 26, 82, 2.5) }, { k: 'side', p: rect(-2, 28.5, 82, 4) }];
    return { bounds: [-2, -36, 78, 32], start: { x: 4, y: 19.5, th: 0 }, obs: o,
      paint: [], goal: rect(-2, 0.5, 80, 12), head: Math.PI, tol: 15, sig: 'L', lane: 13, inText: 'In the near lane, facing the other way' };
  }
  function lv6() {   // three-point turn
    var o = [{ k: 'curb', p: rect(-2, -2.5, 82, 2.5) }, { k: 'side', p: rect(-2, -7, 82, 4.5) }, { k: 'curb', p: rect(-2, 28, 82, 2.5) }, { k: 'side', p: rect(-2, 30.5, 82, 4) }];
    return { bounds: [-2, -7, 78, 34], start: { x: 10, y: 21, th: 0 }, obs: o,
      paint: [[[-2, 14], [80, 14], 'y']], goal: rect(-2, 0.5, 80, 13), head: Math.PI, tol: 15, sig: 'L', lane: 14, threePt: true, inText: 'In the other lane, facing the other way' };
  }
  var LEVELS = [
    { id: 'pull', icon: '🅿️', title: 'Pull Into a Space', make: lv1, task: 'Drive down the row and pull forward into the empty space on the left. Then put the car in Park.',
      steps: ['Drive slowly. Signal left before you turn.', 'Keep going until the front of your car passes the left line of the empty space.', 'Turn the wheel all the way left and creep in.', 'As the car points straight into the space, straighten the wheel.', 'Stop before the front of the space. Shift to Park.'] },
    { id: 'angle', icon: '↗️', title: 'Angle Parking', make: lv2, task: 'Pull into the empty angled space on the left. Then put the car in Park.',
      steps: ['Signal left. Drive slowly, and stay away from the parked cars.', 'When you can see straight down the middle of the empty space, turn the wheel left.', 'Creep in. Straighten the wheel as the car lines up with the space.', 'Stop before the end of the space. Shift to Park.'] },
    { id: 'out', icon: '⏪', title: 'Back Out of a Space', make: lv3, task: 'Back out of your space, then drive away to the right, facing right, in the middle of the driving lane. Then put the car in Park.',
      steps: ['Shift to Reverse. Press 👀 Look behind before you move, and keep looking.', 'Back straight out until your front bumper is almost out of the space.', 'Turn the wheel left to swing the back of the car to the left.', 'When the car faces right, stop. Shift to Drive, straighten the wheel, and drive away.'] },
    { id: 'parallel', icon: '🚗', title: 'Parallel Park', make: lv4, task: 'Park in the space between the two cars, with your right wheels within 12 inches of the curb. Then put the car in Park.',
      steps: ['Signal right. Pull up next to the front car, about 2 to 3 feet away, with your back bumpers lined up.', 'Shift to Reverse and press 👀 Look behind. Back slowly with the wheel turned all the way right.', 'When your car is at about a 45° angle, straighten the wheel and keep backing.', 'When your front bumper passes the back of the front car, turn the wheel all the way left.', 'Stop before you touch the car behind. Shift to Drive, straighten out, and center the car in the space. Shift to Park.'] },
    { id: 'alley', icon: '↩️', title: 'Turnabout Using an Alley', make: lv5, task: 'Turn around using the alley on your left. End up on your side of the street, going the other way (to the left). Then put the car in Park.',
      steps: ['Signal left. When it is clear, turn into the alley.', 'Pull in far enough that your back bumper clears the street.', 'Shift to Reverse and press 👀 Look behind. Back out, turning the wheel to the right.', 'Stop in the near lane, facing left. Shift to Drive and go.'] },
    { id: 'three', icon: '🔃', title: 'Three-Point Turn', make: lv6, task: 'Turn the car around on this street without touching either curb. End up in the other lane, facing left. Then put the car in Park.',
      steps: ['Signal left. Check traffic. Turn the wheel all the way left and creep across.', 'Stop before the far curb.', 'Shift to Reverse, press 👀 Look behind, and back up with the wheel turned all the way right.', 'Stop before the curb behind you. Shift to Drive, turn left, and drive into the other lane. More than three moves is OK, if you need them.'] }];

  // ---------- page ----------
  function css() {
    if (document.getElementById('pkcss')) return;
    var st = document.createElement('style'); st.id = 'pkcss';
    st.textContent = '.pk{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:12px;align-items:start}@media(max-width:900px){.pk{grid-template-columns:1fr}.pk>div:first-child{position:sticky;top:0;z-index:3;background:var(--card);padding-bottom:4px}.pk canvas{max-height:34vh;object-fit:contain}}' +
      '.pk canvas{width:100%;display:block;border-radius:12px;background:#3a3d45;touch-action:none}.pkc{display:grid;gap:10px}.pkrow{display:flex;gap:8px;flex-wrap:wrap;align-items:center}' +
      '.pkb{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:12px;padding:8px 10px;font:inherit;font-weight:800;cursor:pointer;min-width:44px;min-height:44px;touch-action:none;user-select:none;-webkit-user-select:none}' +
      '.pkb.on{border-color:var(--yellow);background:rgba(245,197,55,.2)}.pkb:focus-visible{outline:3px solid var(--blue);outline-offset:2px}' +
      '.pkgear .pkb{flex:1;font-size:20px}.pkped{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pkped .pkb{min-height:64px;font-size:17px}.pkbrake.on{border-color:var(--pink);background:rgba(242,102,139,.25)}.pkgas.on{border-color:var(--green);background:rgba(62,207,142,.25)}' +
      '.pkwheel{width:120px;height:120px;touch-action:none;cursor:grab;display:block;margin:0 auto}.pkwheel:focus-visible{outline:3px solid var(--blue);border-radius:50%}.pkstat{font-size:15px;min-height:1.4em}.pkmsg{min-height:1.4em;font-weight:700;color:var(--yellow)}' +
      '.pklv{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}.pklv a{display:flex;gap:10px;align-items:center;background:var(--card2);border:2px solid var(--line);border-radius:14px;padding:12px;color:var(--ink);text-decoration:none;font-weight:700}.pklv a:hover{border-color:var(--purple)}.pklv .ok{margin-left:auto;color:var(--green)}' +
      '.pkres{margin-top:10px}.pkres ul{list-style:none;padding:0;margin:6px 0}.pkres li{margin:4px 0}.pkkeys{font-size:13px;color:var(--mute)}';
    document.head.appendChild(st);
  }
  function doneSet() { try { return JSON.parse(localStorage.getItem('permit-drive') || '{}'); } catch (e) { return {}; } }
  function markDone(id) { var d = doneSet(); d[id] = 1; try { localStorage.setItem('permit-drive', JSON.stringify(d)); } catch (e) {}
    if (window.BADGE) { window.BADGE.did('drive:' + id); if (LEVELS.every(function (L) { return d[L.id]; })) window.BADGE.did('drive:perfect'); } }

  var RUN = null;   // the running simulation (only one at a time)
  function stop() { if (RUN) { RUN.alive = false; document.removeEventListener('keydown', RUN.kd); document.removeEventListener('keyup', RUN.ku); RUN = null; } }

  function menu(main) {
    stop(); var d = doneSet();
    main.innerHTML = '<div class="card" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 8px">🅿️ Park It Yourself</h2><button class="k-spk noprint" aria-label="Read aloud" data-say="kread">🔊 <span>Read Aloud</span></button></div>' +
      '<p>Drive the car yourself. Steer, use the gas and brake, shift gears, signal, and look behind you before you back up. Then park. No timer: try as many times as you like.</p>' +
      '<div class="pklv">' + LEVELS.map(function (L, i) { return '<a href="#/drive?lv=' + i + '"><span style="font-size:26px" aria-hidden="true">' + L.icon + '</span><span><span>' + (i + 1) + '. </span><span>' + esc(L.title) + '</span></span>' + (d[L.id] ? '<span class="ok" aria-label="done">✓</span>' : '') + '</a>'; }).join('') + '</div>' +
      '<p class="small mute" style="margin-top:12px">The handbook says to park with your right wheels within 12 inches of the curb, and to look behind you when you back up. The step-by-step hints are the way most driving teachers show it. Follow your driving teacher.</p>' +
      '<div class="row" style="margin-top:8px"><a class="btn" href="#/parallel">🅿️ Parallel Parking</a><a class="btn" href="#/moves">🔄 Turnabouts and Parking Lots</a><a class="btn" href="#/">🏠 Course</a></div></div>';
  }

  function play(main) {
    css();
    var m = /lv=(\d)/.exec(location.hash.split('?')[1] || '');
    if (!m || !LEVELS[+m[1]]) return menu(main);
    level(main, +m[1]);
  }

  function level(main, n) {
    stop();
    var L = LEVELS[n], W = L.make();
    main.innerHTML = '<div class="card" id="kread"><div class="row"><h2 class="grow" style="margin:0 0 6px"><span aria-hidden="true">' + L.icon + '</span> <span>' + (n + 1) + '. </span><span>' + esc(L.title) + '</span></h2><button class="k-spk noprint" aria-label="Read aloud" data-say="kread">🔊 <span>Read Aloud</span></button></div>' +
      '<p style="margin:0 0 8px"><b>' + esc(L.task) + '</b></p>' +
      '<details style="margin:0 0 8px"><summary>💡 <span>How to do it</span></summary><ol style="margin:6px 0">' + L.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></details>' +
      '<div class="pk"><div><canvas id="pkcv" role="img" aria-label="' + esc('A view from above. Your car is blue. The green dashed box is where to park.') + '"></canvas>' +
      '<div class="pkstat" id="pkstat" aria-live="polite"></div><div class="pkmsg" id="pkmsg" role="status"></div><div id="pkres"></div></div>' +
      '<div class="pkc">' +
        '<div class="pkrow pkgear" role="group" aria-label="Gear"><button class="pkb" data-g="P" aria-label="Park">P</button><button class="pkb" data-g="R" aria-label="Reverse">R</button><button class="pkb" data-g="D" aria-label="Drive">D</button></div>' +
        '<div style="display:flex;gap:10px;align-items:center;justify-content:center"><button class="pkb" id="pksl" aria-label="Turn left" style="font-size:22px">⟲</button>' +
          '<svg class="pkwheel" id="pkwh" viewBox="-60 -60 120 120" tabindex="0" role="slider" aria-label="Steering wheel" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0"><g id="pkwg"><circle r="52" fill="none" stroke="#c9ccd8" stroke-width="10"/><circle r="12" fill="#c9ccd8"/><rect x="-52" y="-4" width="104" height="8" fill="#c9ccd8"/><rect x="-4" y="0" width="8" height="52" fill="#c9ccd8"/><rect x="-5" y="-60" width="10" height="14" rx="3" fill="#f5c537"/></g></svg>' +
          '<button class="pkb" id="pksr" aria-label="Turn right" style="font-size:22px">⟳</button></div>' +
        '<div class="pkrow" style="justify-content:center"><button class="pkb" id="pkctr">⬆ <span>Straighten</span></button></div>' +
        '<div class="pkrow" style="justify-content:center"><button class="pkb" id="pkL" aria-label="Left signal">⬅ <span>Signal</span></button><button class="pkb" id="pklook">👀 <span>Look behind</span></button><button class="pkb" id="pkR" aria-label="Right signal"><span>Signal</span> ➡</button></div>' +
        '<div class="pkped"><button class="pkb pkbrake" id="pkbrk"><span>Brake</span></button><button class="pkb pkgas" id="pkgas"><span>Gas</span></button></div>' +
        '<div class="pkrow"><button class="pkb" id="pkreset">↺ <span>Start over</span></button><a class="btn" href="#/drive">🅿️ <span>All levels</span></a></div>' +
        '<p class="pkkeys">⌨️ <span>Keys: arrows steer, gas, and brake. P, R, D shift. Q and E signal. L looks behind.</span></p>' +
      '</div></div></div>';
    var cv = main.querySelector('#pkcv'), ctx = cv.getContext('2d'), wg = main.querySelector('#pkwg'), wh = main.querySelector('#pkwh');
    var B = W.bounds, bw = B[2] - B[0], bh = B[3] - B[1];
    var S = { p: { x: W.start.x, y: W.start.y, th: W.start.th }, v: 0, steer: 0, gear: 'P', gas: false, brake: false, sig: null, sigUsed: {}, lookT: -9, lookedR: false,
      noLook: false, revDist: 0, bumps: 0, bumpT: -9, hitT: -9, t: 0, done: false, moves: 0, lastDir: 0, keys: {}, drag: null, msgT: 0 };
    RUN = { alive: true, kd: null, ku: null };
    var me = RUN;
    function msg(t) { var el = main.querySelector('#pkmsg'); if (el) { el.textContent = t; S.msgT = S.t; } }
    function size() { var w = cv.clientWidth || 600, maxH = Math.max(160, window.innerHeight * (window.innerWidth <= 900 ? 0.34 : 0.58)), sc = Math.min(w / bw, maxH / bh); cv.width = Math.round(bw * sc * (window.devicePixelRatio || 1)); cv.height = Math.round(bh * sc * (window.devicePixelRatio || 1)); cv.style.height = Math.round(bh * sc) + 'px'; cv.style.width = Math.round(bw * sc) + 'px'; }
    size();
    function gearBtns() { main.querySelectorAll('[data-g]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-g') === S.gear); b.setAttribute('aria-pressed', b.getAttribute('data-g') === S.gear); }); }
    function sigBtns() { main.querySelector('#pkL').classList.toggle('on', S.sig === 'L'); main.querySelector('#pkR').classList.toggle('on', S.sig === 'R'); main.querySelector('#pkL').setAttribute('aria-pressed', S.sig === 'L'); main.querySelector('#pkR').setAttribute('aria-pressed', S.sig === 'R'); }
    function shift(g) {
      if (S.done) return;
      if (Math.abs(S.v) > 0.2 && g !== S.gear) { msg('Stop first, then shift. (Hold the brake.)'); return; }
      if (g === S.gear) return;
      if (S.gear !== g && g !== 'P' && S.gear !== 'P' && S.p) S.moves++;
      S.gear = g; S.v = 0; if (g === 'R') { S.lookedR = false; S.revDist = 0; msg('Reverse. Press 👀 Look behind before you back up.'); } else msg('');
      gearBtns(); if (g === 'P') check();
    }
    function look() { S.lookT = S.t; if (S.gear === 'R') S.lookedR = true; msg('👀 You turn your head and look behind you.'); }
    function sigToggle(side) { S.sig = S.sig === side ? null : side; if (S.sig) S.sigUsed[S.sig] = 1; sigBtns(); }
    main.querySelectorAll('[data-g]').forEach(function (b) { b.onclick = function () { shift(b.getAttribute('data-g')); }; });
    main.querySelector('#pkL').onclick = function () { sigToggle('L'); };
    main.querySelector('#pkR').onclick = function () { sigToggle('R'); };
    main.querySelector('#pklook').onclick = look;
    main.querySelector('#pkctr').onclick = function () { S.steer = 0; };
    main.querySelector('#pkreset').onclick = function () { level(main, n); };
    function hold(el, on, off) {
      el.addEventListener('pointerdown', function (e) { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) {} on(); el.classList.add('on'); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { el.addEventListener(ev, function () { off(); el.classList.remove('on'); }); });
      el.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); on(); el.classList.add('on'); } });
      el.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.stopPropagation(); off(); el.classList.remove('on'); } });
    }
    hold(main.querySelector('#pkgas'), function () { S.gas = true; }, function () { S.gas = false; });
    hold(main.querySelector('#pkbrk'), function () { S.brake = true; }, function () { S.brake = false; });
    hold(main.querySelector('#pksl'), function () { S.keys.btnL = 1; }, function () { S.keys.btnL = 0; });
    hold(main.querySelector('#pksr'), function () { S.keys.btnR = 1; }, function () { S.keys.btnR = 0; });
    // drag the steering wheel: 1.5 turns each way = wheels turned all the way
    function wang(e) { var r = wh.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); }
    wh.addEventListener('pointerdown', function (e) { e.preventDefault(); try { wh.setPointerCapture(e.pointerId); } catch (x) {} S.drag = { a: wang(e) }; });
    wh.addEventListener('pointermove', function (e) { if (!S.drag) return; var a = wang(e), d = a - S.drag.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; S.drag.a = a; S.steer = Math.max(-1, Math.min(1, S.steer + d / (3 * Math.PI))); });
    ['pointerup', 'pointercancel'].forEach(function (ev) { wh.addEventListener(ev, function () { S.drag = null; }); });
    wh.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.preventDefault(); });
    var KEYMAP = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'gas', ArrowDown: 'brk', ' ': 'brk' };
    me.kd = function (e) {
      if (!document.body.contains(cv)) return stop();
      var tag = (e.target && e.target.tagName) || ''; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = KEYMAP[e.key];
      if (k) { if (e.key === ' ' && tag === 'BUTTON') return; e.preventDefault(); S.keys[k] = 1; if (k === 'gas') S.gas = true; if (k === 'brk') S.brake = true; return; }
      var c = (e.key || '').toLowerCase();
      if (c === 'p' || c === 'r' || c === 'd') shift(c.toUpperCase()); else if (c === 'q') sigToggle('L'); else if (c === 'e') sigToggle('R'); else if (c === 'l') look();
    };
    me.ku = function (e) { var k = KEYMAP[e.key]; if (!k) return; S.keys[k] = 0; if (k === 'gas') S.gas = false; if (k === 'brk') S.brake = false; };
    document.addEventListener('keydown', me.kd); document.addEventListener('keyup', me.ku);
    window.addEventListener('resize', function rs() { if (!me.alive) return window.removeEventListener('resize', rs); size(); });
    gearBtns();
    msg('Shift to D (Drive) to start.');

    function collides(P) { for (var i = 0; i < W.obs.length; i++) { var o = W.obs[i]; if (o.k === 'side' ? hitPP(P, o.p) : hitPP(P, o.p)) return o; } return null; }
    function step(dt) {
      S.t += dt;
      var sd = (S.keys.l || S.keys.btnL ? -1 : 0) + (S.keys.r || S.keys.btnR ? 1 : 0);
      if (sd) S.steer = Math.max(-1, Math.min(1, S.steer + sd * dt * 0.9));
      if (S.done || S.gear === 'P') { S.v = 0; return; }
      var dir = S.gear === 'R' ? -1 : 1, sp = Math.abs(S.v);
      if (S.brake) sp = Math.max(0, sp - 14 * dt);
      else if (S.gas) sp = Math.min(VMAX[S.gear], sp + 4 * dt);
      else sp = Math.max(0, sp - 2.5 * dt);
      S.v = dir * sp;
      if (!sp) return;
      var d = S.v * dt, delta = S.steer * CAR.maxSteer, np = { x: S.p.x + Math.cos(S.p.th) * d, y: S.p.y + Math.sin(S.p.th) * d, th: S.p.th + d / CAR.wb * Math.tan(delta) };
      var P = carPoly(np), o = collides(P);
      if (o) { S.v = 0; if (S.t - S.hitT > 0.8) { S.bumps++; msg(o.k === 'car' ? '💥 Bump! You touched a parked car.' : o.k === 'wall' ? '💥 Bump! You touched the wall.' : '💥 Bump! You hit the curb.'); } S.hitT = S.t; return; }
      // keep the car on the map
      if (P.some(function (q) { return q[0] < B[0] || q[0] > B[2] || q[1] < B[1] || q[1] > B[3]; })) { S.v = 0; msg('That is the edge of the practice area.'); return; }
      if (S.gear === 'R') { S.revDist += Math.abs(d); if (!S.lookedR && S.revDist > 0.4 && !S.noLook) { S.noLook = true; msg('⚠️ You started backing up without looking behind you. Press 👀 Look behind.'); } }
      if (S.sig) S.sigUsed[S.sig] = 1;
      S.p = np;
    }
    function check() {
      var P = carPoly(S.p), G = W.goal, inside = P.every(function (q) { return inPoly(G, q, 0.35); }), headOk = angDiff(S.p.th, W.head) <= W.tol * D2R;
      if (!S.moves && S.p.x === W.start.x && S.p.y === W.start.y) return;
      if (!inside || !headOk) {
        msg(!inside ? 'Not there yet: the whole car has to be inside the green box. Shift to D or R to keep going.' : 'Almost: the car is in the box but not lined up. Shift to D or R to fix it.');
        return;
      }
      var items = [[W.inText || 'Parked inside the space', true]];
      items.push(['Lined up straight', headOk]);
      if (W.curb != null) {
        var right = P.map(function (q) { return q[1]; }), gap = W.curb - Math.max.apply(null, right), inch = Math.max(0, Math.round(gap * 12));
        items.push([inch <= 12 ? 'Right wheels ' + inch + ' inches from the curb (12 or less)' : 'Right wheels ' + inch + ' inches from the curb. The handbook says 12 inches or less.', inch <= 12]);
        items.push(['Wheels straight at the end', Math.abs(S.steer) < 0.2]);
      }
      if (W.sig) items.push([W.sig === 'L' ? 'Signaled left' : 'Signaled right', !!S.sigUsed[W.sig]]);
      if (S.revDist > 0.4 || W.backOut) items.push(['Looked behind before backing up', !S.noLook && S.revDist > 0.4]);
      items.push([S.bumps ? 'Bumped something ' + S.bumps + (S.bumps === 1 ? ' time' : ' times') : 'Didn’t bump anything', !S.bumps]);
      var ok = items.every(function (x) { return x[1]; });
      S.done = true; S.v = 0;
      if (ok) markDone(L.id);
      var next = n + 1 < LEVELS.length;
      main.querySelector('#pkres').innerHTML = '<div class="fb ' + (ok ? 'ok' : 'no') + ' pkres"><b>' + (ok ? '🎉 Parked! Nice driving.' : 'You parked, but a few things need work.') + '</b><ul>' +
        items.map(function (x) { return '<li>' + (x[1] ? '✅ ' : '❌ ') + '<span>' + esc(x[0]) + '</span></li>'; }).join('') + '</ul>' +
        '<div class="row"><button class="btn" id="pkagain">↺ <span>Try again</span></button>' + (next ? '<a class="btn main" href="#/drive?lv=' + (n + 1) + '"><span>Next level</span> ➜</a>' : '<a class="btn main" href="#/drive">🅿️ <span>All levels</span></a>') + '</div></div>';
      main.querySelector('#pkagain').onclick = function () { level(main, n); };
      msg(''); var r = main.querySelector('#pkres'); if (r.scrollIntoView) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    // ---------- drawing ----------
    function draw() {
      var sc = cv.width / bw;
      ctx.setTransform(sc, 0, 0, sc, -B[0] * sc, -B[1] * sc);
      ctx.fillStyle = '#3a3d45'; ctx.fillRect(B[0], B[1], bw, bh);
      ctx.lineCap = 'butt';
      W.paint.forEach(function (ln) {
        ctx.strokeStyle = ln[2] === 'y' ? '#f5c537' : '#eceef4'; ctx.lineWidth = ln[2] === 'y' ? 0.5 : 0.35; ctx.setLineDash(ln[2] === 'w' ? [3, 4] : []);
        ctx.beginPath(); ctx.moveTo(ln[0][0], ln[0][1]); ctx.lineTo(ln[1][0], ln[1][1]); ctx.stroke();
      });
      ctx.setLineDash([]);
      if (W.lane != null) { ctx.strokeStyle = '#f5c537'; ctx.lineWidth = 0.35; [-0.3, 0.3].forEach(function (o) { ctx.beginPath(); ctx.moveTo(B[0], W.lane + o); ctx.lineTo(B[2], W.lane + o); ctx.stroke(); }); }
      W.obs.forEach(function (o) {
        if (o.k === 'car') return;
        ctx.fillStyle = o.k === 'curb' ? '#b9bcc6' : o.k === 'side' ? '#8d929c' : '#5a4a3f';
        poly(o.p); ctx.fill();
        if (o.k === 'wall') { ctx.strokeStyle = '#2a221d'; ctx.lineWidth = 0.3; ctx.stroke(); }
      });
      // goal
      ctx.save(); ctx.strokeStyle = '#3ecf8e'; ctx.fillStyle = 'rgba(62,207,142,.14)'; ctx.lineWidth = 0.45; ctx.setLineDash([1.2, 0.9]); poly(W.goal); ctx.fill(); ctx.stroke(); ctx.restore();
      W.obs.forEach(function (o) { if (o.k === 'car') car({ x: o.cx - Math.cos(o.a) * (CAR.len / 2 - CAR.ro), y: o.cy - Math.sin(o.a) * (CAR.len / 2 - CAR.ro), th: o.a }, o.col, 0, false); });
      // looking behind: a short see-behind cone
      if (S.t - S.lookT < 1.6) {
        var c = Math.cos(S.p.th), s = Math.sin(S.p.th), ex = S.p.x + c * 5, ey = S.p.y + s * 5;
        ctx.save(); ctx.globalAlpha = 0.25 * (1 - (S.t - S.lookT) / 1.6); ctx.fillStyle = '#4ab0f5'; ctx.beginPath(); ctx.moveTo(ex, ey);
        [-0.45, 0.45].forEach(function (k) { var a = S.p.th + Math.PI + k; ctx.lineTo(ex + Math.cos(a) * 30, ey + Math.sin(a) * 30); }); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      car(S.p, '#1e7be0', S.steer * CAR.maxSteer, true);
    }
    function poly(P) { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) ctx.lineTo(P[i][0], P[i][1]); ctx.closePath(); }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function car(p, col, delta, mine) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.th);
      var x0 = -CAR.ro, hw = CAR.wid / 2;
      ctx.fillStyle = '#15171c';
      [[0, -hw + 0.2], [0, hw - 0.9]].forEach(function (w) { ctx.fillRect(w[0] - 1.1, w[1], 2.2, 0.7); });
      [[CAR.wb, -hw + 0.55], [CAR.wb, hw - 0.55]].forEach(function (w) { ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(delta); ctx.fillRect(-1.1, -0.35, 2.2, 0.7); ctx.restore(); });
      ctx.fillStyle = col; rr(x0, -hw, CAR.len, CAR.wid, 1.4); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 0.18; ctx.stroke();
      ctx.fillStyle = 'rgba(20,30,50,.75)'; rr(x0 + 8.4, -hw + 0.7, 2.6, CAR.wid - 1.4, 0.6); ctx.fill(); rr(x0 + 2.2, -hw + 0.8, 1.9, CAR.wid - 1.6, 0.5); ctx.fill();
      ctx.fillStyle = col; ctx.fillRect(x0 + 8.6, -hw - 0.45, 0.8, 0.5); ctx.fillRect(x0 + 8.6, hw - 0.05, 0.8, 0.5);   // mirrors
      ctx.fillStyle = '#fff6c8'; ctx.fillRect(x0 + CAR.len - 0.35, -hw + 0.5, 0.3, 1.2); ctx.fillRect(x0 + CAR.len - 0.35, hw - 1.7, 0.3, 1.2);
      var braking = mine && (S.brake || S.done), rev = mine && S.gear === 'R';
      ctx.fillStyle = braking ? '#ff3030' : '#8a1a1a'; ctx.fillRect(x0 + 0.05, -hw + 0.5, 0.35, 1.2); ctx.fillRect(x0 + 0.05, hw - 1.7, 0.35, 1.2);
      if (rev) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 + 0.05, -hw + 1.75, 0.35, 0.5); ctx.fillRect(x0 + 0.05, hw - 2.25, 0.35, 0.5); }
      if (mine && S.sig && Math.floor(S.t * 2.6) % 2 === 0) {
        var sy = S.sig === 'L' ? -hw : hw - 0.8; ctx.fillStyle = '#ffb000';
        ctx.fillRect(x0 + CAR.len - 1.1, sy, 1, 0.8); ctx.fillRect(x0 + 0.1, sy, 1, 0.8);
      }
      if (mine) { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.moveTo(x0 + 6.2, -0.9); ctx.lineTo(x0 + 7.6, 0); ctx.lineTo(x0 + 6.2, 0.9); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    var lastStat = '', last = 0;
    function status() {
      var mph = Math.round(Math.abs(S.v) * 0.6818), wd = Math.abs(S.steer) < 0.08 ? 'Wheels straight' : (S.steer < 0 ? 'Wheels turned left' : 'Wheels turned right') + (Math.abs(S.steer) > 0.95 ? ' (all the way)' : '');
      var g = { P: 'Park', R: 'Reverse', D: 'Drive' }[S.gear], t = '<b>' + g + '</b> · <span>' + mph + ' mph</span> · <span>' + wd + '</span>';
      if (W.curb != null) { var P = carPoly(S.p), gap = W.curb - Math.max.apply(null, P.map(function (q) { return q[1]; })); if (gap < 4) t += ' · <span>Curb: ' + Math.max(0, Math.round(gap * 12)) + ' in</span>'; }
      if (t !== lastStat) { lastStat = t; var el = main.querySelector('#pkstat'); if (el) el.innerHTML = t; }
      wg.setAttribute('transform', 'rotate(' + (S.steer * 540).toFixed(1) + ')'); wh.setAttribute('aria-valuenow', Math.round(S.steer * 100));
      if (S.msgT && S.t - S.msgT > 6) { S.msgT = 0; var m2 = main.querySelector('#pkmsg'); if (m2) m2.textContent = ''; }
    }
    function frame(ts) {
      if (!me.alive) return;
      if (!document.body.contains(cv)) return stop();
      var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
      step(dt); draw(); status();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    // for testing: drive the car without a screen
    me.test = { S: S, step: step, shift: shift, look: look, sig: sigToggle, check: check, W: W };
  }

  window.PARK = { play: play, levels: LEVELS, run: function () { return RUN; }, geo: { carPoly: carPoly, hitPP: hitPP, inPoly: inPoly, CAR: CAR } };
})();
