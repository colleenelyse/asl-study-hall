/* asl.cool/carcare: Oil change on the lift (2026-12-09).
   Under the car (img/diagrams/under-car.jpg): drain pan, drain plug (wrench, then by hand), drain, new crush washer, snug the plug,
   pan under the filter, filter wrench off, check the old gasket, oil the new gasket, spin on hand tight. Lower the car.
   Engine top (img/diagrams/hood.jpg): right grade from the manual, fill cap, pour the right amount, cap on, start, check for leaks,
   wait, dipstick, reset the oil life, recycle. Spills and leaks are animated. Uses CC.simFx from sims.js. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'oilchange', unit: 'oil', icon: '🔧', title: 'Oil change on the lift', sub: 'Drain it, swap the filter, refill. Forget a step? 🛢️' });

  var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function addCss() {
    if (document.getElementById('oc-css')) return;
    var s = document.createElement('style'); s.id = 'oc-css';
    s.textContent =
      '.sim .oc-drag{cursor:grab}.sim .oc-lift{cursor:grabbing;filter:drop-shadow(8px 16px 8px rgba(0,0,0,.45))}' +
      '.sim .oc-stream{stroke-dasharray:20 16;animation:ocflow .45s linear infinite}@keyframes ocflow{to{stroke-dashoffset:-36}}' +
      '.sim .oc-hint{fill:none;stroke:#ffe14d;stroke-width:7;stroke-dasharray:14 10;stroke-linecap:round}' +
      '.sim .oc-pulse{animation:ocpulse 1.3s ease-in-out infinite}@keyframes ocpulse{50%{opacity:.35}}' +
      '.sim .oc-spot{fill:rgba(255,225,77,.16);stroke:#ffcf33;stroke-width:5;stroke-dasharray:14 10;cursor:pointer}' +
      '.sim .oc-target{fill:rgba(255,225,77,.14);stroke:#ffcf33;stroke-width:5;stroke-dasharray:14 10;opacity:0;transition:opacity .2s;pointer-events:none}' +
      '.sim.oc-dragging .oc-target,.sim.oc-picking .oc-target{opacity:.85}' +
      '.sim .oc-sel{filter:drop-shadow(0 0 4px #ffe14d) drop-shadow(0 0 10px #ffcf33) drop-shadow(8px 16px 8px rgba(0,0,0,.45))}' +
      '.sim .oc-rb{cursor:pointer}.sim .oc-rb circle{fill:#ffe14d;stroke:#0b0c1c;stroke-width:6}.sim .oc-rb:hover circle,.sim .oc-rb:focus circle{fill:#fff3a8}.sim .oc-rbt{font:900 64px system-ui,sans-serif;fill:#0b0c1c;text-anchor:middle;pointer-events:none}' +
      '.sim .oc-tap{fill:rgba(255,255,255,0);cursor:pointer}.sim .oc-tap:hover{fill:rgba(255,225,77,.18);stroke:#ffcf33;stroke-width:4}' +
      '.sim .oc-tap.cc-next{fill:rgba(255,225,77,.14);stroke:#ffcf33;stroke-width:5;stroke-dasharray:12 9}' +
      '.sim .oc-lbl{font:800 30px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
      '.sim .oc-small{font:800 22px system-ui,sans-serif;fill:#fff;pointer-events:none;letter-spacing:.5px}' +
      '.sim .oc-dark{font:700 26px system-ui,sans-serif;fill:#1d1d24;pointer-events:none}' +
      '.sim .oc-big{font:900 54px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
      '.oc-choice{display:inline-flex;align-items:center;gap:10px}.oc-choice svg,.oc-choice img{width:46px;height:46px;flex:none;object-fit:contain}' +
      '.oc-recap{margin:6px 0 0 20px;padding:0}.oc-recap li{margin:2px 0}' +
      '.oc-hold{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}' +
      '@media (prefers-reduced-motion:reduce){.sim .oc-stream,.sim .oc-pulse{animation:none}}';
    document.head.appendChild(s);
  }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/[☀-➿]|[\uD83C-\uDBFF][\uDC00-\uDFFF]|️/g, '').replace(/\s+/g, ' ').trim(); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  CC.sims.oilchange = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addCss();
    var PLUG = { x: 735, y: 290 }, FIL = { x: 997, y: 182 }, HOLE = { x: 972, y: 402 }, DIP = { x: 1050, y: 292 };
    var PAN = { tray: [300, 895], plug: [735, 890], filter: [1000, 890] };
    var SLOT = { a: [110, 770], b: [150, 905], c: [452, 880] };
    var FLOOR = 992, OLD = '#2a1a09', NEW = '#d99a1c';
    var STEPS = [
      'Drain pan under the drain plug',
      'Loosen the drain plug counterclockwise, then finish by hand',
      'Let all the old oil drain out',
      'Plug back in with a NEW crush washer: start by hand, then snug (not too tight)',
      'Drain pan under the oil filter',
      'Filter wrench, counterclockwise, then by hand',
      'Make sure the old gasket came off; oil the new gasket',
      'New filter on HAND tight (3/4 turn after the gasket touches)',
      'Lower the car',
      'Right oil grade, fill cap off, pour the amount in the owner’s manual',
      'Cap on, start the engine, check for leaks',
      'Shut it off, wait a few minutes, check the dipstick, top off',
      'Reset the oil life light',
      'Recycle the old oil and filter'
    ];

    box.innerHTML = '<div class="simbar"><div class="simstep" id="oc-step"></div><div class="simstats" id="oc-stats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="oc-svg" viewBox="0 0 1600 1000" aria-label="Oil change: the underside of a car on a lift, and the engine under the hood"></svg></div>' +
      '<div id="oc-fb" class="simfb"></div><div class="actions" id="oc-act"></div>';
    var svg = document.getElementById('oc-svg'), stepEl = document.getElementById('oc-step'), fb = document.getElementById('oc-fb'), act = document.getElementById('oc-act'), statsEl = document.getElementById('oc-stats');
    var wrap = svg.closest('.simwrap');
    var st, L = {}, sceneTok = 0, timers = [], P = {};

    /* ---------- helpers ---------- */
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function dist(x, y, c) { return Math.hypot(x - c.x, y - c.y); }
    function lbl(parent, x, y, text, cls, anchor) { var t = mk('text', { x: x, y: y, 'text-anchor': anchor || 'middle', class: cls || 'oc-lbl' }, parent); t.textContent = text; return t; }
    function later(fn, ms, keep) { var tok = sceneTok; var id = setTimeout(function () { if (!svg.isConnected) return; if (!keep && tok !== sceneTok) return; fn(); }, ms); timers.push(id); return id; }
    function every(fn, ms) { var tok = sceneTok; var id = setInterval(function () { if (tok !== sceneTok || !svg.isConnected) { clearInterval(id); return; } fn(); }, ms); timers.push(id); }
    function loop(fn) { var tok = sceneTok, last = null; requestAnimationFrame(function f(now) { if (tok !== sceneTok || !svg.isConnected) return; var dt = last === null ? 0 : Math.min(0.1, (now - last) / 1000); last = now; if (fn(now, dt) === false) return; requestAnimationFrame(f); }); }
    function shake() { if (!wrap) return; wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    function rumble(on) { if (wrap && !RM) wrap.classList.toggle('rumble', !!on); }
    function showStats() { statsEl.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>🛢️ Spills and leaks: ' + st.spills + '</span>'; }
    function setStep(n, text, els) {
      st.stepN = n;
      if (els) nextOn(els);
      var full = (n ? 'Step ' + n + ' of 14: ' : '') + text;
      stepEl.innerHTML = '<b>' + ui.esc(full) + '</b> ' + ui.sayBtn(full);
    }
    function say(kind, title, body, right) {
      var mark = kind === 'bad' ? '✗ ' : kind === 'good' ? '✓ ' : '';
      fb.innerHTML = '<div class="msg ' + kind + '"><b>' + mark + title + '</b> ' + (body || '') + (right ? '<div class="rightans">' + right + '</div>' : '') + '</div>' +
        ui.sayBtn(plain(title + ' ' + (body || '') + ' ' + (right || '')), kind === 'bad' ? 'Read why' : 'Read');
    }
    function good(title, body) { say('good', title, body); }
    /* the yellow glow (cc-next) on what to touch now; everything else loses it */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e && e.classList) e.classList.add('cc-next'); });
    }
    function actBtns() { return [].slice.call(act.querySelectorAll('button')); }
    function btnStep(n, text) { setStep(n, text, actBtns()); }
    function oops(title, body, right) { st.mistakes++; showStats(); F.tone(160, 0.18, 0.18, 'square'); say('bad', title, body, right); }
    function disaster(anim, title, body, right, retry) {
      st.busy = true; st.mistakes++; st.spills++; showStats();
      anim();
      later(function () {
        fb.innerHTML = '<div class="msg bad boommsg"><b>' + title + '</b> ' + body + '<div class="rightans">' + right + '</div></div>' + ui.sayBtn(plain(title + ' ' + body + ' ' + right), 'Read why');
        act.innerHTML = '<button class="btn primary" id="oc-again">Try again</button>';
        document.getElementById('oc-again').onclick = function () { st.busy = false; rumble(false); fb.innerHTML = ''; retry(); };
        btnStep(st.stepN, 'Tap Try again below the picture.');
      }, 1500, true);
    }
    function buttons(list) {
      act.innerHTML = list.map(function (b, i) { return '<button class="btn' + (b[2] ? ' primary' : '') + (b[3] ? ' ' + b[3] : '') + '" id="oc-b' + i + '">' + b[0] + '</button>'; }).join('');
      list.forEach(function (b, i) { document.getElementById('oc-b' + i).onclick = function () { if (st.busy) return; F.audio(); b[1](); }; });
    }

    function item(g, x, y, rot) {
      var o = { g: g, x: x, y: y, rot: rot || 0, hx: x, hy: y, hr: rot || 0, sc: 1, locked: false };
      o.draw = function () { g.setAttribute('transform', 'translate(' + o.x + ',' + o.y + ') rotate(' + o.rot + ') scale(' + o.sc + ')'); };
      o.to = function (x2, y2, r2, ms, cb) {
        var x1 = o.x, y1 = o.y, r1 = o.rot, t0 = performance.now(); if (r2 == null) r2 = r1;
        requestAnimationFrame(function f(now) { var k = Math.min(1, (now - t0) / (ms || 350)), e = 1 - Math.pow(1 - k, 3); o.x = x1 + (x2 - x1) * e; o.y = y1 + (y2 - y1) * e; o.rot = r1 + (r2 - r1) * e; o.draw(); if (k < 1) requestAnimationFrame(f); else if (cb) cb(); });
      };
      o.home = function () { o.to(o.hx, o.hy, o.hr, 380); };
      o.draw(); return o;
    }
    /* tap the item, then tap where it goes (for students who can't drag); runs the same drop code as a drag */
    var tapSel = null;
    function tapUnsel() { if (tapSel && tapSel.o.g) tapSel.o.g.classList.remove('oc-sel'); tapSel = null; svg.classList.remove('oc-picking'); }
    function tapPick(o, onDrop, onMove) {
      if (tapSel && tapSel.o === o) { tapUnsel(); fb.innerHTML = ''; return; }
      tapUnsel(); tapSel = { o: o, onDrop: onDrop, onMove: onMove };
      o.g.parentNode.appendChild(o.g); o.g.classList.add('oc-sel'); svg.classList.add('oc-picking'); sfx.click();
      fb.innerHTML = '<div class="msg">Picked up. Now tap where it goes. (Tap it again to put it back.)</div>';
    }
    svg.addEventListener('pointerdown', function (ev) {
      if (!tapSel) return;
      var t = tapSel; tapUnsel();
      if (st.busy || t.o.locked || !t.o.g.isConnected) return;
      ev.preventDefault(); F.audio(); fb.innerHTML = '';
      var p = toSvg(ev); t.o.x = p.x; t.o.y = p.y; t.o.draw();
      if (t.onMove) t.onMove(t.o);
      if (st.busy) return;
      if (!t.onDrop(t.o)) t.o.home();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tapSel && svg.isConnected) { tapUnsel(); fb.innerHTML = ''; } });
    function draggable(o, onDrop, onMove, noTap) {
      var grab = null, start = null;
      o.g.classList.add('oc-drag');
      o.g.addEventListener('pointerdown', function (ev) {
        if (st.busy || o.locked) return;
        ev.preventDefault(); ev.stopPropagation(); F.audio();
        var p = toSvg(ev); grab = [p.x - o.x, p.y - o.y]; start = [o.x, o.y, p.x, p.y];
        o.g.parentNode.appendChild(o.g);
        try { o.g.setPointerCapture(ev.pointerId); } catch (e) {}
        o.g.classList.add('oc-lift'); svg.classList.add('oc-dragging');
      });
      o.g.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); if (Math.hypot(p.x - start[2], p.y - start[3]) < 12 && o.x === start[0] && o.y === start[1]) return; o.x = p.x - grab[0]; o.y = p.y - grab[1]; o.draw(); if (onMove) onMove(o); });
      function up() {
        if (!grab) return; grab = null; o.g.classList.remove('oc-lift'); svg.classList.remove('oc-dragging'); if (st.busy) return;
        if (o.x === start[0] && o.y === start[1]) { if (noTap) { if (typeof noTap === 'function') noTap(); return; } return tapPick(o, onDrop, onMove); }
        if (tapSel && tapSel.o === o) tapUnsel();
        if (!onDrop(o)) o.home();
      }
      o.g.addEventListener('pointerup', up); o.g.addEventListener('pointercancel', up);
      o.g.setAttribute('tabindex', '0'); o.g.setAttribute('role', 'button');
      o.g.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && !st.busy && !o.locked) { e.preventDefault(); if (noTap) { if (typeof noTap === 'function') noTap(); return; } tapPick(o, onDrop, onMove); } });
    }
    /* turn by circling the pointer around a center. fn(deg): + = clockwise on screen.
       Also big turn buttons beside the part (tap = a small turn, hold = keep turning). */
    function rotor(el, c, fn) {
      var last = null, h = {}, off = false, rb = null;
      Object.defineProperty(h, 'off', { get: function () { return off; }, set: function (v) { off = !!v; if (off && rb) { rb.remove(); rb = null; } } });
      el.addEventListener('pointerdown', function (ev) {
        if (h.off || st.busy) return; ev.preventDefault(); ev.stopPropagation(); F.audio();
        var p = toSvg(ev); last = Math.atan2(p.y - c.y, p.x - c.x);
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      });
      el.addEventListener('pointermove', function (ev) {
        if (last === null || h.off || st.busy) return;
        var p = toSvg(ev); if (Math.hypot(p.x - c.x, p.y - c.y) < 14) return;
        var a = Math.atan2(p.y - c.y, p.x - c.x), d = a - last;
        if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        last = a; fn(d * 180 / Math.PI);
      });
      function up() { last = null; }
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      rb = mk('g', {}, L.ui);
      var by = Math.min(930, c.y + 215);
      [[-1, '↺', 'Turn counterclockwise'], [1, '↻', 'Turn clockwise']].forEach(function (b) {
        var g = mk('g', { class: 'oc-rb', transform: 'translate(' + (c.x + b[0] * 72) + ',' + by + ')', tabindex: '0', role: 'button', 'aria-label': b[2] }, rb);
        mk('circle', { r: 58 }, g); lbl(g, 0, 20, b[1], 'oc-rbt');
        var tm = null;
        function stop() { if (tm) { clearInterval(tm); tm = null; } }
        function turn() { if (h.off || st.busy || !el.isConnected) { stop(); if (!el.isConnected && rb) { rb.remove(); rb = null; } return; } fn(b[0] * 10); }
        function go(ev) { if (ev) { ev.preventDefault(); ev.stopPropagation(); } if (tm || h.off || st.busy) return; F.audio(); turn(); tm = setInterval(turn, 45); timers.push(tm); }
        g.addEventListener('pointerdown', go);
        g.addEventListener('pointerup', stop); g.addEventListener('pointerleave', stop); g.addEventListener('pointercancel', stop);
        g.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') go(e); });
        g.addEventListener('keyup', stop); g.addEventListener('blur', stop);
      });
      return h;
    }
    /* a button below the picture: press and hold runs tick(dt) until let go */
    function holdBtn(label, startFn, tick, endFn) {
      var b = document.createElement('button'); b.className = 'btn primary oc-hold'; b.innerHTML = label; act.appendChild(b);
      var held = false;
      function down(ev) { if (ev) ev.preventDefault(); if (held || st.busy) return; F.audio(); held = true; if (startFn) startFn(); var tok = sceneTok, last = null;
        requestAnimationFrame(function f(now) { if (!held || tok !== sceneTok || !b.isConnected) { if (held) { held = false; if (endFn) endFn(); } return; } var dt = last === null ? 0 : Math.min(0.1, (now - last) / 1000); last = now; if (tick(dt) === false) { held = false; if (endFn) endFn(); return; } requestAnimationFrame(f); }); }
      function upF() { if (!held) return; held = false; if (endFn) endFn(); }
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', upF); b.addEventListener('pointerleave', upF); b.addEventListener('pointercancel', upF);
      b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !held) down(e); });
      b.addEventListener('keyup', upF); b.addEventListener('blur', upF);
      return b;
    }
    function turnHint(cx, cy, r, ccw) {
      var g = mk('g', { class: RM ? '' : 'oc-pulse' }, L.ui);
      var A = -Math.PI * 0.2, B = ccw ? A - Math.PI * 1.25 : A + Math.PI * 1.25;
      var p1 = [cx + r * Math.cos(A), cy + r * Math.sin(A)], p2 = [cx + r * Math.cos(B), cy + r * Math.sin(B)];
      mk('path', { d: 'M ' + p1.join(',') + ' A ' + r + ' ' + r + ' 0 1 ' + (ccw ? 0 : 1) + ' ' + p2.join(','), class: 'oc-hint' }, g);
      var t = ccw ? [Math.sin(B), -Math.cos(B)] : [-Math.sin(B), Math.cos(B)], n = [Math.cos(B), Math.sin(B)];
      mk('polygon', { points: [p2[0] + t[0] * 30, p2[1] + t[1] * 30, p2[0] + n[0] * 17, p2[1] + n[1] * 17, p2[0] - n[0] * 17, p2[1] - n[1] * 17].join(','), fill: '#ffe14d' }, g);
      return g;
    }
    function ratchet(state, d) { state.t = (state.t || 0) + Math.abs(d); if (state.t > 24) { state.t = 0; F.tone(520 + rnd(0, 90), 0.03, 0.06, 'triangle'); } }

    /* ---------- drawings ---------- */
    function spr(name) { return 'img/sim/oilchange-' + name + '.png'; }
    function img(parent, name, x, y, w, h, extra) { var a = { href: spr(name), x: x, y: y, width: w, height: h, preserveAspectRatio: 'none' }; for (var k in extra || {}) a[k] = extra[k]; return mk('image', a, parent); }
    function plugSide(parent, washer) {
      var g = mk('g', {}, parent);
      mk('rect', { x: -60, y: -72, width: 120, height: 112, fill: 'rgba(0,0,0,0)' }, g);
      if (washer) img(g, 'crush-washer', -45, -56, 90, 65, washer === 'old' ? { style: 'filter:grayscale(.4) brightness(.6)' } : {});
      img(g, 'drain-plug', -57, -70.8, 114, 108);
      return g;
    }
    function hexPts(r) { var a = []; for (var i = 0; i < 6; i++) a.push(r * Math.cos(i * Math.PI / 3 + Math.PI / 6), r * Math.sin(i * Math.PI / 3 + Math.PI / 6)); return a.join(','); }
    function drawPlug(g, washer) {
      mk('circle', { r: 31, fill: washer === 'old' ? '#8a6a45' : '#c98d52', stroke: '#6d4a25', 'stroke-width': 4 }, g);
      var hx = mk('g', {}, g);
      mk('polygon', { points: hexPts(23), fill: 'url(#ocSteel)', stroke: '#33363a', 'stroke-width': 3 }, hx);
      mk('line', { x1: -11, y1: 0, x2: 11, y2: 0, stroke: '#4a4d52', 'stroke-width': 4, 'stroke-linecap': 'round' }, hx);
      return hx;
    }
    function drawHole(g) {
      mk('circle', { r: 30, fill: '#77746e', stroke: '#4b4944', 'stroke-width': 3 }, g);
      mk('circle', { r: 15, fill: '#0a0807' }, g);
      mk('circle', { r: 15, fill: 'none', stroke: '#3a3833', 'stroke-width': 3, 'stroke-dasharray': '4 3' }, g);
    }
    function drawFilter(g, isNew) { img(g, isNew ? 'filter-new' : 'filter-used', -67.6, -83, 135.2, 166.4); }
    function drawMount(g) {
      mk('rect', { x: -62, y: -78, width: 124, height: 156, rx: 12, fill: 'url(#ocMount)', stroke: '#1b1b1d', 'stroke-width': 3 }, g);
      img(g, 'filter-mount', -61.2, -25.2, 122.4, 78.2);
      if (st.stuck && !st.gasketOff) img(g, 'filter-gasket', -36, 0, 72, 40);
    }
    function drawPan(parent) {
      var g = mk('g', {}, parent);
      mk('ellipse', { cx: 0, cy: 92, rx: 150, ry: 16, fill: 'rgba(0,0,0,.3)' }, g);
      img(g, 'drain-container', -156, -51, 312, 144);
      var oil = img(g, 'drain-container-fill', -156, -51, 312, 144, { opacity: 0 });
      mk('rect', { x: -165, y: -60, width: 330, height: 160, fill: 'rgba(0,0,0,0)' }, g);
      return { g: g, oil: oil };
    }
    function drawWrench(parent) {
      var g = mk('g', {}, parent);
      mk('rect', { x: -50, y: -44, width: 400, height: 88, fill: 'rgba(0,0,0,0)' }, g);
      mk('rect', { x: 26, y: -15, width: 270, height: 30, rx: 12, fill: 'url(#ocSteel)', stroke: '#45484d', 'stroke-width': 3 }, g);
      mk('circle', { r: 32, fill: 'none', stroke: '#9fa4aa', 'stroke-width': 16 }, g);
      mk('circle', { r: 32, fill: 'none', stroke: '#45484d', 'stroke-width': 2 }, g);
      mk('circle', { r: 40, fill: 'none', stroke: '#45484d', 'stroke-width': 2 }, g);
      mk('path', { d: 'M 290,-24 L 336,-30 L 344,-10 L 318,-10 L 318,10 L 344,10 L 336,30 L 290,24 Z', fill: 'url(#ocSteel)', stroke: '#45484d', 'stroke-width': 3 }, g);
      return g;
    }
    function drawFW(parent) {
      var g = mk('g', {}, parent), sc = 0.45;
      mk('rect', { x: -90, y: -95, width: 310, height: 175, fill: 'rgba(0,0,0,0)' }, g);
      mk('image', { href: 'img/tools/tool-filterwrench.png', width: 640 * sc, height: 336 * sc, x: -165 * sc, y: -185 * sc }, g);
      return g;
    }
    function drawCap(parent) { var g = mk('g', {}, parent); img(g, 'fill-cap', -55, -33, 110, 80); return g; }
    function funnelG() { var g = mk('g', {}, L.items); mk('rect', { x: -60, y: -140, width: 120, height: 150, fill: 'rgba(0,0,0,0)' }, g); img(g, 'funnel', -54.6, -132.3, 109.2, 138.6); return g; }
    function drawJug(parent) {
      var g = mk('g', {}, parent), s = mk('g', { transform: 'scale(.6) translate(-212,-145)' }, g);
      mk('rect', { x: 0, y: 0, width: 320, height: 380, fill: 'rgba(0,0,0,0)' }, s);
      img(s, 'jug', 0, 0, 320, 380);
      mk('rect', { x: 46, y: 146, width: 120, height: 42, rx: 8, fill: '#fff', stroke: '#1f3d7a', 'stroke-width': 3 }, s);
      var t = mk('text', { x: 106, y: 177, 'text-anchor': 'middle', style: 'font:900 28px system-ui,sans-serif;fill:#1f3d7a;pointer-events:none' }, s); t.textContent = st.grade;
      return g;
    }
    function washerSvg(old) { return '<img src="' + spr('crush-washer') + '" alt="" style="width:56px;height:auto' + (old ? ';filter:grayscale(.4) brightness(.6)' : '') + '">'; }
    function inset(name, cap, w, h) {
      var g = mk('g', { transform: 'translate(20,20)' }, L.ui), k = 1.1;
      mk('rect', { x: -6, y: -6, width: w * k + 12, height: h * k + 50, rx: 12, fill: 'rgba(16,18,28,.88)' }, g);
      img(g, name, 0, 0, w * k, h * k);
      lbl(g, 8, h * k + 32, cap, 'oc-small', 'start');
    }

    /* ---------- oil effects ---------- */
    function stream(x1, y1, x2, y2, w, color, parent) {
      var g = mk('g', {}, parent || L.fx), len = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI - 90;
      var s = mk('g', { transform: 'translate(' + x1 + ',' + y1 + ') rotate(' + ang + ')' }, g);
      var im = img(s, color === OLD ? 'flow-used' : 'flow-fresh', -w * 1.4, 0, w * 2.8, len);
      var b = mk('line', { x1: 0, y1: 0, x2: 0, y2: len, stroke: color === OLD ? '#8a5a1c' : '#ffe08a', 'stroke-width': Math.max(2, w * 0.22), opacity: 0.6, 'stroke-linecap': 'round', class: RM ? '' : 'oc-stream' }, s);
      g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards' });
      return { g: g, width: function (v) { im.setAttribute('x', -v * 1.4); im.setAttribute('width', v * 2.8); b.setAttribute('stroke-width', Math.max(1.5, v * 0.22)); } };
    }
    function drop(x, y, toY, color) {
      var c = mk('ellipse', { cx: x, cy: y, rx: 5, ry: 7, fill: color }, L.fx);
      var a = c.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(0,' + (toY - y) + 'px)' }], { duration: 120 + (toY - y) * 0.9, easing: 'cubic-bezier(.5,0,1,1)' });
      a.onfinish = function () { c.remove(); };
    }
    function puddle(x, y, color, scale, ms) {
      var g = mk('g', { transform: 'translate(' + x + ',' + y + ')' }, L.fx);
      var p = img(g, 'spill', -100, -46, 200, 92, color === OLD ? {} : { style: 'filter:sepia(1) saturate(2.6) hue-rotate(-8deg) brightness(1.35)' });
      p.animate([{ transform: 'scale(.05)' }, { transform: 'scale(' + scale + ')' }], { duration: ms || 2200, easing: 'ease-out', fill: 'forwards' });
      return g;
    }
    function splatText(x, y, word) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'boomtxt' }, L.fx); t.textContent = word;
      t.animate([{ transform: 'scale(.2) rotate(-12deg)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: 0.4 }, { transform: 'scale(1) rotate(-6deg)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'forwards' });
    }
    function splashDrops(x, y, color, n, up) {
      for (var i = 0; i < n; i++) {
        var dx = rnd(-260, 260), h = rnd(60, up || 220), c = mk('circle', { cx: x, cy: y, r: rnd(4, 11), fill: color }, L.fx);
        c.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + dx * 0.55 + 'px,' + (-h) + 'px)', offset: 0.45 }, { transform: 'translate(' + dx + 'px,20px)', opacity: 0 }], { duration: rnd(700, 1100), delay: i * 35, easing: 'ease-out', fill: 'forwards' });
      }
    }
    function glug(n) { for (var i = 0; i < (n || 6); i++) setTimeout(function () { F.tone(rnd(90, 150), 0.12, 0.12, 'sine'); }, i * 170); }
    function gush(x, y, color, word) {
      shake();
      var s = stream(x, y, x + rnd(-14, 14), FLOOR, 30, color);
      puddle(x, FLOOR - 6, color, 5.5);
      later(function () { splashDrops(x, FLOOR - 12, color, 26); }, 250, true);
      splatText(x, 640, word || 'SPLASH!');
      F.noise(2.6, 0.5, 520); glug(10);
      later(function () { s.width(14); }, 1400, true);
    }

    /* ---------- scenes ---------- */
    function scene(view) {
      sceneTok++; timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = [];
      tapSel = null; svg.innerHTML = ''; svg.classList.remove('oc-dragging'); svg.classList.remove('oc-picking');
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="ocBlue" x1="0" x2="1"><stop offset="0" stop-color="#0f2f8a"/><stop offset=".45" stop-color="#2f6cf0"/><stop offset="1" stop-color="#0d2670"/></linearGradient>' +
        '<linearGradient id="ocSteel" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e3e6ea"/><stop offset=".5" stop-color="#a9adb3"/><stop offset="1" stop-color="#6f7378"/></linearGradient>' +
        '<linearGradient id="ocMount" x1="0" x2="1"><stop offset="0" stop-color="#2c2d30"/><stop offset=".5" stop-color="#5d5f63"/><stop offset="1" stop-color="#2a2b2e"/></linearGradient>';
      st.view = view;
      L = {};
      L.img = mk('image', { href: 'img/diagrams/' + (view === 'hood' ? 'hood' : 'under-car') + '.jpg', width: 1600, height: 1000, preserveAspectRatio: 'none' }, svg);
      L.car = mk('g', {}, svg); L.tray = mk('g', {}, svg); L.items = mk('g', {}, svg); L.fx = mk('g', {}, svg); L.ui = mk('g', {}, svg); L.over = mk('g', {}, svg);
      if (view === 'under') {
        L.plugG = mk('g', { transform: 'translate(' + PLUG.x + ',' + PLUG.y + ')' }, L.car);
        if (st.plugIn) L.plugHex = drawPlug(L.plugG); else drawHole(L.plugG);
        if (L.plugHex) L.plugHex.setAttribute('transform', 'rotate(' + st.plugRot + ')');
        L.filG = mk('g', { transform: 'translate(' + FIL.x + ',' + FIL.y + ')' }, L.car);
        if (st.filter === 'none') drawMount(L.filG); else drawFilter(L.filG, st.filter === 'new');
        lbl(L.car, PLUG.x, PLUG.y + 82, 'DRAIN PLUG');
        lbl(L.car, FIL.x, FIL.y - 92, 'OIL FILTER');
        mk('rect', { x: 14, y: 688, width: 524, height: 300, rx: 20, fill: 'rgba(16,18,28,.82)', stroke: 'rgba(255,255,255,.2)', 'stroke-width': 3 }, L.tray);
        lbl(L.tray, 34, 720, 'TOOL CART', 'oc-small', 'start');
        if (!st.plugIn && st.drained) {
          every(function () {
            var toY = st.panAt === 'plug' ? PAN.plug[1] : FLOOR - 6;
            drop(PLUG.x, PLUG.y + 12, toY, OLD);
          }, 1100);
          if (st.panAt !== 'plug') puddle(PLUG.x, FLOOR - 6, OLD, 0.55, 10);
        }
      }
    }
    function panItem(drag) {
      var p = drawPan(L.items), o = item(p.g, PAN[st.panAt][0], PAN[st.panAt][1]);
      o.oil = p.oil; o.setOil = function (k) { k = Math.max(0, Math.min(1, k)); o.oil.setAttribute('opacity', k > 0.02 ? Math.min(1, 0.3 + k) : 0); };
      o.setOil(st.panOil);
      if (!drag) o.locked = true;
      return o;
    }
    function trayLabel(x, y, t) { lbl(L.tray, x, y, t, 'oc-small'); }
    function target(x, y, rx, ry) { return mk('ellipse', { cx: x, cy: y, rx: rx, ry: ry || rx, class: 'oc-target' }, L.ui); }
    function plugInTray(washer) { var g = plugSide(L.items, washer); var o = item(g, SLOT.c[0], SLOT.c[1]); trayLabel(SLOT.c[0], 975, 'drain plug'); return o; }

    /* ---------- 1: pan under the plug ---------- */
    P.pan1 = function () {
      scene('under'); act.innerHTML = '';
      target(PAN.plug[0], PAN.plug[1], 170, 50);
      var pan = panItem(true);
      var w = item(drawWrench(L.items), SLOT.a[0], SLOT.a[1]); trayLabel(260, 828, 'wrench');
      setStep(1, 'Drag (or tap) the drain pan, then the spot under the drain plug.', [pan.g]);
      draggable(pan, function (o) {
        if (Math.abs(o.x - PAN.plug[0]) < 170 && o.y > 560) {
          o.locked = true; o.to(PAN.plug[0], PAN.plug[1]); st.panAt = 'plug'; sfx.click();
          good('Pan in place.', 'It’s right under the drain plug, ready to catch the oil.');
          nextOn([]); later(P.loosen, 900);
          return true;
        }
        if (Math.abs(o.x - PAN.filter[0]) < 170 && o.y > 560) say('bad', 'That’s under the oil filter.', 'The oil comes out of the drain plug first.', 'Put the pan right under the <b>drain plug</b>.');
        return false;
      });
      draggable(w, function (o) {
        if (dist(o.x, o.y, PLUG) > 110) return false;
        o.x = PLUG.x; o.y = PLUG.y; o.rot = 150; o.draw();
        disaster(function () {
          L.plugG.innerHTML = ''; drawHole(L.plugG);
          var pg = plugSide(L.fx, 'old'); var pi = item(pg, PLUG.x, PLUG.y);
          pi.to(PLUG.x + 60, FLOOR - 20, 400, 600);
          o.to(o.hx, o.hy, 0, 400);
          gush(PLUG.x, PLUG.y + 12, OLD, 'SPLASH!');
        }, '💥 Oil all over the floor!',
          'There was no drain pan under the plug. About 5 quarts of hot, dirty oil just hit the floor. Hot oil can burn you, and the floor is now slippery (a fall hazard). The EPA has strict rules for used oil: it must be recycled, and it can never go down a drain or into the ground. So all of it has to be soaked up with absorbent and disposed of the right way.',
          'Always put the drain pan under the plug <b>before</b> you loosen it.', function () { P.pan1(); });
        return true;
      });
      if (!st.intro) {
        st.intro = true;
        say('', '🔧 The car is up on the lift.', 'The engine is warm, not hot (warm oil drains faster, hot oil burns). You’re wearing safety glasses and gloves. Drag things with your mouse or finger, or tap a thing and then tap where it goes.');
      }
    };

    /* ---------- 2: loosen the plug ---------- */
    P.loosen = function () {
      scene('under'); act.innerHTML = '';
      panItem(false);
      target(PLUG.x, PLUG.y, 60);
      var w = item(drawWrench(L.items), SLOT.a[0], SLOT.a[1]); trayLabel(260, 828, 'wrench');
      setStep(2, 'Drag (or tap) the wrench, then the drain plug.', [w.g]);
      draggable(w, function (o) {
        if (dist(o.x, o.y, PLUG) > 110) return false;
        o.locked = true; o.x = PLUG.x; o.y = PLUG.y; o.rot = 150; o.draw(); sfx.clip();
        setStep(2, 'Turn the wrench COUNTERCLOCKWISE: drag its handle around, or hold ↺.', [o.g]);
        var hint = turnHint(PLUG.x, PLUG.y, 150, true), acc = 0, warned = false, rs = {};
        var h = rotor(o.g, PLUG, function (d) {
          if (acc + d > 25) { d = 25 - acc; if (!warned) { warned = true; oops('That’s tightening.', 'Clockwise tightens (righty-tighty). The plug won’t come out that way, and cranking it tighter can strip the oil pan’s threads.', 'Turn it <b>counterclockwise</b> (lefty-loosey), as you look at the bolt head.'); } }
          acc += d; o.rot += d; o.draw(); ratchet(rs, d);
          if (acc <= -110) {
            h.off = true; hint.remove(); F.noise(0.09, 0.7, 2500); F.tone(110, 0.15, 0.3, 'square');
            good('It broke loose!', 'Now finish by hand. Your hand can feel the last threads, so the plug doesn’t drop into the pan.');
            o.to(o.hx, o.hy, 0, 450); nextOn([]);
            later(handOut, 500);
          }
        });
        return true;
      });
      function handOut() {
        var hit = mk('circle', { cx: PLUG.x, cy: PLUG.y, r: 95, class: 'oc-spot' }, L.ui);
        setStep(2, 'By HAND: circle your finger counterclockwise around the plug, or hold ↺.', [hit]);
        var hint = turnHint(PLUG.x, PLUG.y, 125, true), acc = 0, rs = {};
        var h = rotor(hit, PLUG, function (d) {
          if (acc + d > 0) d = -acc;
          acc += d; st.plugRot += d; ratchet(rs, d);
          L.plugHex.setAttribute('transform', 'rotate(' + st.plugRot + ')');
          L.plugG.setAttribute('transform', 'translate(' + PLUG.x + ',' + PLUG.y + ') scale(' + (1 + Math.min(1, -acc / 720) * 0.25) + ')');
          if (acc <= -720) {
            h.off = true; hit.remove(); hint.remove();
            st.plugIn = false; st.plugOut = true;
            L.plugG.innerHTML = ''; L.plugG.setAttribute('transform', 'translate(' + PLUG.x + ',' + PLUG.y + ')'); drawHole(L.plugG);
            var pg = plugSide(L.fx, 'old'); var pi = item(pg, PLUG.x, PLUG.y); pi.to(SLOT.c[0], SLOT.c[1], 0, 600);
            glug(4);
            P.drain();
          }
        });
      }
    };

    /* ---------- 3: drain ---------- */
    P.drain = function () {
      scene('under'); setStep(3, 'Wait for the old oil to drain into the pan.', []);
      var pan = panItem(false); plugInTray('old');
      inset('ref-draining', 'Up close: oil draining', 348, 161);
      var s = stream(PLUG.x, PLUG.y + 12, PAN.plug[0] + 4, PAN.plug[1] - 4, 22, OLD);
      var bar = mk('g', { transform: 'translate(1150,24)' }, L.ui);
      mk('rect', { width: 430, height: 104, rx: 16, fill: 'rgba(16,18,28,.86)', stroke: 'rgba(255,255,255,.2)', 'stroke-width': 3 }, bar);
      var bt = lbl(bar, 20, 40, 'Draining… 0%', 'oc-small', 'start');
      mk('rect', { x: 20, y: 56, width: 390, height: 28, rx: 8, fill: '#2a2d38' }, bar);
      var bf = mk('rect', { x: 20, y: 56, width: 0, height: 28, rx: 8, fill: '#a0742a' }, bar);
      var t0 = null, D = 7500, k = 0, done = false;
      F.noise(1.2, 0.25, 400);
      loop(function (now) {
        if (t0 === null) t0 = now;
        k = Math.min(1, (now - t0) / D);
        pan.setOil(0.15 + 0.7 * k); st.panOil = 0.15 + 0.7 * k;
        s.width(4 + 20 * Math.pow(1 - k, 0.8));
        bf.setAttribute('width', 390 * k); bt.textContent = k < 1 ? 'Draining… ' + Math.round(k * 100) + '%  (real life: 5–10 min)' : 'Down to slow drips ✓';
        if (k >= 1) {
          done = true; s.g.remove(); st.drained = true;
          every(function () { drop(PLUG.x, PLUG.y + 12, PAN.plug[1], OLD); }, 900);
          good('Drained.', 'It’s down to slow drips. Next comes the drain plug and the oil filter.');
          buttons(shuffle([
            ['🔩 Put the drain plug back in', function () { P.plug(); }, true],
            ['🫙 Move on to the oil filter', function () { st.skippedPlug = true; P.pan2(); }, true]
          ]));
          btnStep(3, 'What comes next? Pick below the picture.');
          return false;
        }
      });
      buttons([['🔩 Put the drain plug back in', function () {
        if (!done) oops('It’s not done draining.', 'Oil is still pouring out. Old, dirty oil left in the engine mixes with the new oil.', 'Wait until it slows to a drip. (In real life that takes about 5 to 10 minutes.)');
      }, true]]);
    };

    /* ---------- 4: washer + plug back in ---------- */
    P.plug = function () {
      scene('under'); act.innerHTML = '';
      panItem(false);
      if (!st.washerNew) {
        plugInTray('old');
        var opts = shuffle([['old', washerSvg(true) + 'Reuse the old washer'], ['new', washerSvg(false) + 'Use a NEW crush washer']]);
        buttons(opts.map(function (o) {
          return [o[1], function () {
            if (o[0] === 'old') return oops('Don’t reuse it.', 'A crush washer is soft metal (copper or aluminum). It squashes flat to seal the first time it’s tightened. Used again, it can’t squash any more, so the plug can drip oil.', 'Put a <b>new</b> crush washer on every oil change. They cost less than a dollar.');
            st.washerNew = true; sfx.clip(); good('New crush washer on.', 'It will squash a little as you tighten the plug and make a tight seal.'); act.innerHTML = ''; nextOn([]); later(P.plug, 700);
          }, false, 'oc-choice'];
        }));
        btnStep(4, 'Which washer goes on the drain plug? Pick below.');
        return;
      }
      target(PLUG.x, PLUG.y, 60);
      var p = plugInTray('new');
      setStep(4, 'Drag (or tap) the drain plug, then the drain hole.', [p.g]);
      draggable(p, function (o) {
        if (dist(o.x, o.y, PLUG) > 100) return false;
        o.g.remove(); sfx.clip();
        st.plugIn = true; st.plugRot = 0; L.plugG.innerHTML = ''; L.plugHex = drawPlug(L.plugG);
        L.plugG.setAttribute('transform', 'translate(' + PLUG.x + ',' + PLUG.y + ') scale(1.25)');
        st.plugIn = false; /* not tight yet */
        handIn();
        return true;
      });
      function handIn() {
        var hit = mk('circle', { cx: PLUG.x, cy: PLUG.y, r: 95, class: 'oc-spot' }, L.ui);
        setStep(4, 'By HAND: circle your finger clockwise around the plug, or hold ↻.', [hit]);
        say('', 'Start it by hand.', 'Turning it in by hand first keeps it from cross-threading.');
        var hint = turnHint(PLUG.x, PLUG.y, 125, false), acc = 0, rs = {};
        var h = rotor(hit, PLUG, function (d) {
          if (acc + d < 0) d = -acc;
          acc += d; st.plugRot += d; ratchet(rs, d);
          L.plugHex.setAttribute('transform', 'rotate(' + st.plugRot + ')');
          L.plugG.setAttribute('transform', 'translate(' + PLUG.x + ',' + PLUG.y + ') scale(' + (1.25 - Math.min(1, acc / 540) * 0.25) + ')');
          if (acc >= 540) { h.off = true; hit.remove(); hint.remove(); good('Threaded in by hand.', 'It turned in smoothly, so it’s not cross-threaded. Now snug it with the wrench.'); wrenchOn(); }
        });
      }
      function wrenchOn() {
        var w = item(drawWrench(L.items), SLOT.a[0], SLOT.a[1]); trayLabel(260, 828, 'wrench');
        setStep(4, 'Drag (or tap) the wrench, then the plug.', [w.g]);
        draggable(w, function (o) {
          if (dist(o.x, o.y, PLUG) > 110) return false;
          o.locked = true; o.x = PLUG.x; o.y = PLUG.y; o.rot = 200; o.draw(); sfx.clip();
          tighten(o); return true;
        });
      }
      function tighten(w) {

        var hint = turnHint(PLUG.x, PLUG.y, 150, false), acc = 0, rs = {};
        var m = meter('How tight is the drain plug?', [[0, 0.35, '#4a5160', 'loose'], [0.35, 0.7, '#2fa86a', 'snug ✓'], [0.7, 1, '#d64545', 'too tight!']]);
        var h = rotor(w.g, PLUG, function (d) {
          if (acc + d < 0) d = -acc;
          acc += d; w.rot += d; w.draw(); ratchet(rs, d); m(acc / 100);
          st.plugRot += d; L.plugHex.setAttribute('transform', 'rotate(' + st.plugRot + ')');
          if (acc >= 100) {
            h.off = true; hint.remove();
            disaster(function () {
              var cr = mk('g', {}, L.fx);
              ['M 735,290 L 700,250 L 690,215 L 660,190', 'M 735,290 L 775,262 L 800,230', 'M 735,290 L 760,320 L 805,318'].forEach(function (d, i) {
                var p = mk('path', { d: d, stroke: '#0b0b0b', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, cr);
                var len = 130; p.style.strokeDasharray = len; p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 300, delay: i * 120, fill: 'forwards' });
              });
              shake(); F.noise(0.25, 0.8, 3000); F.tone(90, 0.3, 0.3, 'square');
              splatText(PLUG.x + 120, 500, 'CRACK!');
              later(function () { stream(PLUG.x, PLUG.y + 14, PLUG.x + 6, FLOOR, 7, OLD); puddle(PLUG.x, FLOOR - 6, OLD, 2.2, 2500); }, 500, true);
              (function spin(n) { if (n <= 0 || !svg.isConnected) return; st.plugRot += 40; w.rot += 40; w.draw(); L.plugHex.setAttribute('transform', 'rotate(' + st.plugRot + ')'); setTimeout(function () { spin(n - 1); }, 40); })(18);
            }, '💥 Stripped!',
              'You kept cranking. The oil pan’s threads are soft metal, and too much force can strip them or crack the pan. Here the plug now just spins and oil leaks out. That can mean a new oil pan: hundreds of dollars.',
              'Turn it until it’s <b>snug</b>, then stop. When you have one, use a torque wrench set to the car’s spec.', function () { st.plugRot = 0; P.plug(); });
          }
        });
        buttons([['✓ Done tightening', function () {
          if (acc < 35) return oops('Too loose.', 'A loose drain plug can wiggle out while you drive. All the oil drains out, and the engine can be ruined in minutes.', 'Keep turning clockwise until the needle is in the green <b>snug</b> zone.');
          h.off = true; hint.remove(); st.plugIn = true; st.skippedPlug = false; sfx.clip();
          w.to(w.hx, w.hy, 0, 450);
          good('Snug.', 'The plug is tight and the new washer sealed it. (A shop would use a torque wrench set to the spec.)');
          act.innerHTML = '';
          nextOn([]); later(st.filterDone ? P.lower : P.pan2, 1300);
        }, true]]);
        setStep(4, 'Turn the wrench CLOCKWISE to snug (drag its handle, or tap ↻). Then tap Done tightening below.', [w.g].concat(actBtns()));
      }
    };
    function meter(title, zones) {
      var g = mk('g', { transform: 'translate(1150,24)' }, L.ui);
      mk('rect', { width: 430, height: 138, rx: 16, fill: 'rgba(16,18,28,.88)', stroke: 'rgba(255,255,255,.2)', 'stroke-width': 3 }, g);
      lbl(g, 20, 40, title, 'oc-small', 'start');
      zones.forEach(function (z) {
        mk('rect', { x: 20 + 390 * z[0], y: 58, width: 390 * (z[1] - z[0]), height: 30, fill: z[2] }, g);
        var t = mk('text', { x: 20 + 390 * (z[0] + z[1]) / 2, y: 120, 'text-anchor': 'middle', style: 'font:700 22px system-ui,sans-serif;fill:#d8dbe6;pointer-events:none' }, g); t.textContent = z[3];
      });
      var n = mk('rect', { x: 17, y: 50, width: 7, height: 46, rx: 3, fill: '#fff', stroke: '#000', 'stroke-width': 1 }, g);
      return function (v) { n.setAttribute('x', 20 + 390 * Math.max(0, Math.min(1, v)) - 3.5); };
    }

    /* ---------- 5: pan under the filter ---------- */
    P.pan2 = function () {
      scene('under'); act.innerHTML = '';
      target(PAN.filter[0], PAN.filter[1], 170, 50);
      var pan = panItem(true);
      var fw = item(drawFW(L.items), SLOT.b[0], SLOT.b[1]); trayLabel(SLOT.b[0] + 40, 980, 'filter wrench');
      setStep(5, 'Drag (or tap) the drain pan, then the spot under the oil filter.', [pan.g]);
      draggable(pan, function (o) {
        if (Math.abs(o.x - PAN.filter[0]) < 170 && o.y > 560) {
          o.locked = true; o.to(PAN.filter[0], PAN.filter[1]); st.panAt = 'filter'; sfx.click();
          good('Pan under the filter.', 'The old filter is full of oil, and some will pour out when it comes off.');
          nextOn([]); later(P.filterOff, 900); return true;
        }
        return false;
      });
      draggable(fw, function (o) {
        if (dist(o.x, o.y, FIL) > 120) return false;
        o.x = FIL.x; o.y = FIL.y; o.draw();
        disaster(function () {
          o.to(o.hx, o.hy, 0, 500);
          var s = stream(FIL.x - 20, FIL.y + 72, FIL.x - 10, FLOOR, 16, OLD);
          puddle(FIL.x - 10, FLOOR - 6, OLD, 3.2); shake();
          splatText(FIL.x, 640, 'SPLASH!'); F.noise(1.6, 0.4, 520); glug(6);
          later(function () { splashDrops(FIL.x, FLOOR - 12, OLD, 16, 150); }, 250, true);
          later(function () { s.width(6); }, 1200, true);
        }, '💥 Oil on the floor!',
          'The oil filter holds oil too. As soon as it came loose, that oil ran out, and the drain pan was still over by the drain plug. Now the floor is slippery, and all that oil has to be soaked up and recycled the right way.',
          'Move the drain pan under the <b>filter</b> before you loosen it.', function () { P.pan2(); });
        return true;
      });
    };

    /* ---------- 6: filter off ---------- */
    P.filterOff = function () {
      scene('under'); act.innerHTML = '';
      panItem(false);
      inset('ref-filter', 'Up close: old filter coming off', 291, 161);
      target(FIL.x, FIL.y, 90);
      var fw = item(drawFW(L.items), SLOT.b[0], SLOT.b[1]); trayLabel(SLOT.b[0] + 40, 980, 'filter wrench');
      setStep(6, 'Drag (or tap) the filter wrench, then the oil filter.', [fw.g]);
      draggable(fw, function (o) {
        if (dist(o.x, o.y, FIL) > 120) return false;
        o.locked = true; o.x = FIL.x; o.y = FIL.y; o.rot = 10; o.draw(); sfx.clip();
        setStep(6, 'Turn the filter wrench COUNTERCLOCKWISE: drag its handle around, or hold ↺.', [o.g]);
        var hint = turnHint(FIL.x, FIL.y, 160, true), acc = 0, warned = false, rs = {};
        var h = rotor(o.g, FIL, function (d) {
          if (acc + d > 25) { d = 25 - acc; if (!warned) { warned = true; oops('That’s tightening.', 'Clockwise makes the filter tighter.', 'Turn it <b>counterclockwise</b> (lefty-loosey) to take the old filter off.'); } }
          acc += d; o.rot += d; o.draw(); ratchet(rs, d);
          if (acc <= -90) {
            h.off = true; hint.remove(); F.noise(0.08, 0.6, 2500);
            good('It’s loose!', 'Now spin it off by hand. Keep it upright: it’s full of oil.');
            o.to(o.hx, o.hy, 0, 450); nextOn([]); later(handOff, 500);
          }
        });
        return true;
      });
      function handOff() {
        var hit = mk('circle', { cx: FIL.x, cy: FIL.y, r: 110, class: 'oc-spot' }, L.ui);
        setStep(6, 'By HAND: circle your finger counterclockwise around the filter, or hold ↺.', [hit]);
        var hint = turnHint(FIL.x, FIL.y, 140, true), acc = 0, rs = {};
        var h = rotor(hit, FIL, function (d) {
          if (acc + d > 0) d = -acc;
          acc += d; ratchet(rs, d);
          L.filG.setAttribute('transform', 'translate(' + FIL.x + ',' + (FIL.y - acc / 540 * 18) + ')');
          if (acc <= -540) {
            h.off = true; hit.remove(); hint.remove();
            st.filter = 'none';
            var fg = mk('g', {}, L.fx); drawFilter(fg, false); var fi = item(fg, FIL.x, FIL.y + 18);
            L.filG.innerHTML = ''; L.filG.setAttribute('transform', 'translate(' + FIL.x + ',' + FIL.y + ')'); drawMount(L.filG);
            var s = stream(FIL.x, FIL.y + 72, PAN.filter[0], PAN.filter[1] - 6, 10, OLD);
            fi.to(PAN.filter[0] + 40, PAN.filter[1] - 40, 80, 900, function () { fg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }); splashDrops(PAN.filter[0], PAN.filter[1] - 10, OLD, 10, 80); });
            glug(4);
            later(function () { s.g.remove(); }, 1500);
            good('The old filter is off.', 'It dropped into the drain pan. Now look closely at the spot on the engine where it was.'); nextOn([]);
            later(P.prep, 1900);
          }
        });
      }
    };

    /* ---------- 7: prep the new filter (close-up) ---------- */
    P.prep = function () {
      scene('under'); act.innerHTML = '';

      panItem(false);
      var o = mk('g', {}, L.over);
      mk('rect', { width: 1600, height: 1000, fill: 'rgba(10,12,24,.94)' }, o);
      lbl(o, 800, 70, 'CLOSE-UP', 'oc-lbl');
      /* engine mount */
      var M = { x: 430, y: 520 };
      lbl(o, M.x, 330, 'THE ENGINE’S FILTER MOUNT', 'oc-small');
      img(o, 'filter-mount', M.x - 198, M.y - 146.3, 396, 253);
      var oiled = {}, oilN = 0;
      if (st.stuck && !st.gasketOff) {
        var gk = mk('g', {}, o);
        img(gk, 'filter-gasket', -150, -72, 300, 144);
        mk('ellipse', { rx: 170, ry: 90, fill: 'rgba(0,0,0,0)' }, gk);
        var gi = item(gk, M.x, M.y);
        draggable(gi, function (it) {
          if (dist(it.x, it.y, M) < 150) return false;
          st.gasketOff = true; it.locked = true; sfx.clip();
          it.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' });
          good('Good catch!', 'The old gasket was stuck to the engine. You peeled it off. If you had left it, the new filter would have two gaskets and leak.');
          return true;
        });
      }
      /* new filter, gasket side up */
      var N = { x: 1110, y: 470 }, GX = 135, GY = 62;
      lbl(o, N.x, 330, 'NEW FILTER (gasket side up)', 'oc-small');
      img(o, 'filter-new', N.x - 195, N.y - 103.5, 390, 480);
      var shineL = mk('g', {}, o);
      img(o, 'jug', 1400, 90, 128, 152);
      lbl(o, 1464, 270, 'new oil', 'oc-small');
      var dg = mk('g', {}, o);
      mk('circle', { r: 46, fill: 'rgba(0,0,0,0)' }, dg);
      mk('path', { d: 'M 0,-30 C 14,-10 24,4 24,14 A 24,24 0 0 1 -24,14 C -24,4 -14,-10 0,-30 Z', fill: NEW, stroke: '#8a5a08', 'stroke-width': 3 }, dg);
      mk('circle', { cx: -8, cy: 10, r: 6, fill: '#fff', opacity: 0.5 }, dg);
      var dab = item(dg, 1464, 330);
      function dabMove(it) {
        var ex = (it.x - N.x) / GX, ey = (it.y - N.y) / GY, rr = Math.hypot(ex, ey); if (rr < 0.7 || rr > 1.4) return;
        var sec = Math.floor(((Math.atan2(ey, ex) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4));
        if (oiled[sec]) return;
        oiled[sec] = true; oilN++; F.tone(700 + oilN * 40, 0.05, 0.05, 'sine');
        var a0 = sec * Math.PI / 4, a1 = a0 + Math.PI / 4;
        mk('path', { d: 'M ' + (N.x + GX * Math.cos(a0)) + ',' + (N.y + GY * Math.sin(a0)) + ' A ' + GX + ' ' + GY + ' 0 0 1 ' + (N.x + GX * Math.cos(a1)) + ',' + (N.y + GY * Math.sin(a1)), stroke: NEW, 'stroke-width': 14, fill: 'none', opacity: 0.85, 'stroke-linecap': 'round' }, shineL);
        if (oilN === 8) { good('Gasket oiled.', 'A thin film of new oil all the way around. It will seal smoothly and come off easily next time.'); btnStep(7, 'Old gasket gone from the engine? Then tap Done below.'); }
      }
      draggable(dab, function () { return false; }, dabMove, function () { say('', 'Hold the button below the picture.', 'Press and hold <b>Hold to oil the gasket</b> to rub the oil drop around the gasket.'); });
      lbl(o, 1110, 900, 'Drag the oil drop around the black rubber gasket (or hold the button below)', 'oc-small');
      buttons([['✓ Done: spin on the new filter', function () {
        if (st.stuck && !st.gasketOff) {
          return disaster(function () {
            o.remove(); st.filter = 'new'; L.filG.innerHTML = ''; drawFilter(L.filG, true);
            rumble(true); sfx.crank(); setTimeout(sfx.vroom, 800);
            var t0 = performance.now();
            later(function () {
              shake(); splatText(FIL.x + 160, 560, 'LEAK!');
              (function jet() {
                if (!svg.isConnected || performance.now() - t0 > 3800) return;
                for (var k = 0; k < 3; k++) {
                  var c = mk('circle', { cx: FIL.x + 50, cy: FIL.y + 60, r: rnd(4, 9), fill: OLD }, L.fx), dx = rnd(120, 420), dy = rnd(40, 160);
                  var an = c.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(' + dx * 0.6 + 'px,' + (-dy * 0.3) + 'px)', offset: 0.4 }, { transform: 'translate(' + dx + 'px,' + (FLOOR - FIL.y - 60) + 'px)' }], { duration: 900, easing: 'ease-in' });
                  an.onfinish = (function (cc) { return function () { cc.remove(); }; })(c);
                }
                setTimeout(jet, 45);
              })();
              puddle(FIL.x + 260, FLOOR - 6, OLD, 4.5, 3000); F.noise(2.5, 0.35, 900);
            }, 900, true);
          }, '💥 Double gasket!',
            'The old filter’s gasket was stuck on the engine, and the new filter brought its own. Two gaskets can’t seal. When the engine started, oil pressure blew oil out past them. A car can lose all its oil in under a minute this way, and the engine can be wrecked.',
            'Every time: check that the old gasket came off with the old filter. If it’s stuck on the engine, peel it off.', function () { st.filter = 'none'; P.prep(); });
        }
        if (oilN < 7) return oops('Oil the gasket first.', 'A dry rubber gasket can grab, bunch up, or tear as you tighten it. Then it leaks. It’s also really hard to get off at the next oil change.', 'Rub a thin film of <b>new</b> oil all the way around the rubber gasket.');
        P.install();
      }, true]]);
      var dabA = 0;
      holdBtn('🛢️ Hold to oil the gasket', null, function (dt) {
        if (oilN >= 8) return false;
        dabA += dt * 2.4; dab.x = N.x + GX * Math.cos(dabA); dab.y = N.y + GY * Math.sin(dabA); dab.draw(); dabMove(dab);
      }, function () { dab.home(); });
      setStep(7, 'Peel off any old gasket (drag it, or tap it, then tap away). Drag the oil drop around the new gasket, or hold the oil button below.', [dab.g]);
      say('', 'Close-up.', 'Did the old gasket come off with the old filter? Look at the engine’s filter mount. Then rub new oil on the new filter’s gasket.');
    };

    /* ---------- 8: new filter on, hand tight ---------- */
    P.install = function () {
      scene('under'); act.innerHTML = '';
      panItem(false);
      target(FIL.x, FIL.y, 90);
      var fw = item(drawFW(L.items), SLOT.b[0], SLOT.b[1]); trayLabel(SLOT.b[0] + 40, 980, 'filter wrench');
      var ng = mk('g', {}, L.items); drawFilter(ng, true); var nf = item(ng, SLOT.c[0], SLOT.c[1]); nf.sc = 0.8; nf.draw(); trayLabel(SLOT.c[0], 975, 'new filter');
      var on = false, acc = 0;
      setStep(8, 'Drag (or tap) the new filter, then the engine’s filter mount.', [nf.g]);
      draggable(fw, function (o) {
        if (dist(o.x, o.y, FIL) > 130) return false;
        oops('Not the filter wrench.', 'The filter wrench is for taking a stuck filter OFF. Tightening with it squashes the gasket too much: it can leak, and the next person may not get it off.', 'Tighten a new filter by <b>hand</b>: until the gasket touches, then about 3/4 of a turn more.');
        return false;
      });
      draggable(nf, function (o) {
        if (dist(o.x, o.y, FIL) > 120) return false;
        o.g.remove(); sfx.clip(); on = true;
        st.filter = 'new'; L.filG.innerHTML = ''; drawFilter(L.filG, true);
        L.filG.setAttribute('transform', 'translate(' + FIL.x + ',' + (FIL.y + 18) + ')');
        spin(); return true;
      });
      function spin() {
        var hit = mk('circle', { cx: FIL.x, cy: FIL.y, r: 110, class: 'oc-spot' }, L.ui);
        say('', 'Spin it on by hand.', 'Turn it clockwise until the gasket touches. Then turn about 3/4 of a turn more (or what the filter’s box says).');
        var hint = turnHint(FIL.x, FIL.y, 140, false), touched = false, rs = {};
        var m = meter('Hand-tightening the filter', [[0, 0.5, '#4a5160', 'spinning on'], [0.5, 0.82, '#c9962a', 'gasket touching'], [0.82, 1, '#2fa86a', '+3/4 turn ✓']]);
        rotor(hit, FIL, function (d) {
          if (acc + d < 0) d = -acc;
          if (acc + d > 690) { d = 690 - acc; }
          acc += d; ratchet(rs, d); m(acc / 720);
          L.filG.setAttribute('transform', 'translate(' + FIL.x + ',' + (FIL.y + 18 - Math.min(1, acc / 360) * 18) + ')');
          if (!touched && acc >= 360) { touched = true; F.tone(300, 0.12, 0.2, 'triangle'); good('The gasket touches!', 'Now turn it about 3/4 of a turn more by hand.'); }
        });
        buttons([['✓ That’s hand tight', function () {
          if (acc < 585) return oops('Not tight enough.', acc < 360 ? 'The gasket isn’t even touching the engine yet. It would pour oil.' : 'The gasket is just touching. It needs a bit more to seal, or it will leak.', 'Turn it about <b>3/4 of a turn</b> after the gasket touches (the green zone).');
          hit.remove(); hint.remove(); st.filterDone = true; sfx.clip();
          good('Hand tight.', 'Gasket touching plus about 3/4 of a turn. That’s the rule on most filters (it’s printed on the box).');
          act.innerHTML = ''; nextOn([]);
          later(P.lower, 1300);
        }, true]]);
        setStep(8, 'By HAND: circle clockwise on the filter, or hold ↻. Then tap That’s hand tight.', [hit].concat(actBtns()));
      }
    };

    /* ---------- 9: lower the car ---------- */
    P.lower = function () {
      scene('under');
      panItem(false);
      act.innerHTML = '<button class="btn primary oc-hold" id="oc-low">⬇ Hold to lower the car</button>';
      btnStep(9, 'Press and HOLD the Lower button below the picture.');
      var b = document.getElementById('oc-low'), t0 = null, held = false;
      function down(ev) { if (st.busy) return; if (ev) ev.preventDefault(); F.audio(); held = true; t0 = performance.now(); run(); }
      function upF() { held = false; }
      function run() {
        loop(function (now) {
          if (!held) { L.img.setAttribute('transform', ''); L.items.setAttribute('opacity', 1); L.car.setAttribute('opacity', 1); b.textContent = '⬇ Hold to lower the car'; return false; }
          var k = Math.min(1, (now - t0) / 1800);
          var s = 1 + k * 0.25; L.img.setAttribute('transform', 'translate(' + (-800 * (s - 1)) + ',' + (-500 * (s - 1)) + ') scale(' + s + ')');
          L.items.setAttribute('opacity', 1 - k); L.car.setAttribute('opacity', 1 - k);
          b.textContent = k < 1 ? '⬇ Lowering… ' + Math.round(k * 100) + '%' : '✓ Down';
          if (Math.random() < 0.15) F.noise(0.05, 0.05, 300);
          if (k >= 1) { held = false; F.tone(70, 0.3, 0.2, 'sine'); P.hood(); return false; }
        });
      }
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', upF); b.addEventListener('pointerleave', upF); b.addEventListener('pointercancel', upF);
      b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !held) down(e); });
      b.addEventListener('keyup', upF); b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    };

    /* ---------- 10: under the hood: grade, cap, pour ---------- */
    function manual(parent) {
      var g = mk('g', { transform: 'translate(20,20)' }, parent);
      mk('rect', { width: 470, height: 196, rx: 14, fill: '#fffdf3', stroke: '#3b3a33', 'stroke-width': 4 }, g);
      mk('rect', { width: 470, height: 46, rx: 14, fill: '#2b3a67' }, g);
      lbl(g, 20, 32, '📖 OWNER’S MANUAL: ENGINE OIL', 'oc-small', 'start');
      lbl(g, 22, 96, 'Grade:  ' + st.grade, 'oc-dark', 'start');
      lbl(g, 22, 140, 'Capacity with filter:  ' + st.Q.toFixed(1) + ' qt', 'oc-dark', 'start');
      var t = lbl(g, 22, 178, 'Check the dipstick after refilling.', 'oc-dark', 'start'); t.setAttribute('style', 'font-size:22px;font-weight:600');
    }
    P.hood = function () {
      scene('hood'); manual(L.ui);
      if (st.capOff) return P.pour();
      if (st.gradeOK) return P.cap();

      good('The car is down. Hood up.', 'Look at the owner’s manual first.');
      var all = shuffle(['0W-20', '5W-20', '5W-30', '10W-40'].filter(function (g) { return g !== st.grade; })).slice(0, 2).concat([st.grade]);
      buttons(shuffle(all).map(function (gr) {
        return ['🛢️ ' + gr, function () {
          if (gr !== st.grade) return oops('Wrong oil.', 'The manual says ' + st.grade + '. The numbers are how thick the oil is when cold (the W number) and when hot. The wrong grade may not protect the engine as well and can hurt gas mileage.', 'Use the grade in the owner’s manual: <b>' + st.grade + '</b>.');
          st.gradeOK = true; sfx.click(); good('Right: ' + st.grade + '.', 'It matches the owner’s manual.'); act.innerHTML = ''; nextOn([]); later(P.cap, 700);
        }];
      }));
      btnStep(10, 'Read the manual (top left). Pick the right oil below.');
    };
    P.cap = function () {
      act.innerHTML = '';
      var spots = [
        [HOLE.x, HOLE.y, 62, 'cap'],
        [DIP.x, DIP.y, 42, 'That’s the engine oil dipstick.', 'You use it to CHECK the oil level, not to fill.'],
        [445, 218, 60, 'That’s the coolant reservoir.', 'Oil in the coolant would ruin the cooling system.'],
        [808, 132, 48, 'That’s the radiator cap.', 'It’s for coolant. Never open it on a hot engine: the coolant is under pressure and can burn you.'],
        [292, 652, 56, 'That’s the brake fluid reservoir.', 'Oil in brake fluid ruins the rubber seals, and the brakes could fail.'],
        [300, 458, 58, 'That’s the power steering fluid reservoir.', 'It takes its own special fluid.'],
        [1390, 218, 60, 'That’s the windshield washer fluid.', 'It only holds washer fluid.'],
        [1110, 590, 40, 'That’s a different dipstick (red handle).', 'On many cars a red or orange handle is the transmission dipstick.'],
        [240, 300, 90, 'That’s the battery.', 'Nothing gets poured in here.']
      ];
      spots.forEach(function (s) {
        var c = mk('circle', { cx: s[0], cy: s[1], r: s[2], class: 'oc-tap' }, L.ui);
        c.addEventListener('click', function () {
          if (st.busy) return; F.audio();
          if (s[3] !== 'cap') return oops(s[3], s[4], 'New oil goes in the <b>oil fill cap</b> on top of the engine. Look for the oil-can symbol.');
          L.ui.innerHTML = ''; manual(L.ui);
          openCap();
        });
      });
      setStep(10, 'Tap the OIL FILL CAP on the engine to take it off.', [].slice.call(L.ui.querySelectorAll('.oc-tap')));
    };
    function capOpening() { var g = mk('g', { transform: 'translate(' + HOLE.x + ',' + HOLE.y + ')' }, L.car); mk('ellipse', { rx: 54, ry: 52, fill: '#3a3b40' }, g); img(g, 'fill-neck', -60, -36.5, 120, 90); return g; }
    function openCap() {
      st.capOff = true; L.opening = capOpening();
      var cg = drawCap(L.items), c = item(cg, HOLE.x, HOLE.y);
      c.to(HOLE.x, HOLE.y - 40, -200, 400, function () { c.to(1280, 900, -300, 600); });
      F.tone(500, 0.05, 0.1, 'square');
      good('Cap off.', 'Set it somewhere clean so no dirt gets into the engine.'); nextOn([]);
      later(P.pour, 1100);
    }
    P.pour = function () {
      if (!L.opening) { L.opening = capOpening(); var cg = drawCap(L.items); item(cg, 1280, 900, -300); }

      var gg = mk('g', { transform: 'translate(1150,800)' }, L.ui);
      mk('rect', { width: 430, height: 180, rx: 16, fill: 'rgba(16,18,28,.88)', stroke: 'rgba(255,255,255,.2)', 'stroke-width': 3 }, gg);
      lbl(gg, 20, 40, 'OIL POURED IN', 'oc-small', 'start');
      var val = lbl(gg, 410, 52, '0.0 qt', 'oc-big', 'end'); val.setAttribute('style', 'font-size:42px');
      mk('rect', { x: 20, y: 78, width: 390, height: 32, rx: 8, fill: '#2a2d38' }, gg);
      var fill = mk('rect', { x: 20, y: 78, width: 0, height: 32, rx: 8, fill: NEW }, gg);
      for (var q = 0; q <= 6; q++) { mk('line', { x1: 20 + q * 65, y1: 110, x2: 20 + q * 65, y2: 122, stroke: '#cfd3e0', 'stroke-width': 3 }, gg); var tq = lbl(gg, 20 + q * 65, 146, String(q), 'oc-small'); tq.setAttribute('style', 'font-size:22px'); }
      lbl(gg, 215, 172, 'quarts', 'oc-small').setAttribute('style', 'font-size:20px;font-weight:600');
      function show() { val.textContent = st.poured.toFixed(1) + ' qt'; fill.setAttribute('width', 390 * Math.min(1, st.poured / 6)); }
      show();
      var FM = { x: HOLE.x, y: HOLE.y - 106 };
      var fun = item(funnelG(), st.funnelIn ? HOLE.x : 1160, st.funnelIn ? HOLE.y : 660);
      if (!st.funnelIn) {
        target(HOLE.x, HOLE.y, 60);
        draggable(fun, function (o) {
          if (dist(o.x, o.y, HOLE) > 90) return false;
          o.locked = true; o.x = HOLE.x; o.y = HOLE.y; o.draw(); st.funnelIn = true; sfx.click();
          pourStep();
          good('Funnel in.', 'Now the oil goes into the engine, not all over it.'); return true;
        });
      } else fun.locked = true;
      var JV = [-56.4, -75.6];
      function spout(o) { var a = o.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { x: o.x + JV[0] * c - JV[1] * s, y: o.y + JV[0] * s + JV[1] * c }; }
      var jug = item(drawJug(L.items), 1390, 560);
      var pouring = false, blocked = false, sl = null, glugT = 0, warnedF = false;
      function jugDrop() { pouring = false; blocked = false; jug.rot = 0; if (sl) { sl.g.remove(); sl = null; } return false; }
      draggable(jug, jugDrop, jugMove, function () { say('', 'Hold the pour button below the picture.', 'Press and hold <b>Hold to pour</b> to tip the jug over the fill hole.'); });
      function jugMove(o) {
        o.rot = 0; var sp = spout(o);
        var near = Math.hypot(sp.x - FM.x, sp.y - FM.y) < 130 && !blocked;
        if (near && !st.funnelIn) {
          blocked = true; o.draw();
          if (!warnedF) { warnedF = true; puddle(HOLE.x + 80, HOLE.y + 40, NEW, 0.8, 700); oops('Use a funnel.', 'Pouring straight from the jug, the oil glugs and splashes onto the engine. Spilled oil smokes on a hot engine and makes a mess.', 'Put the <b>funnel</b> in the fill hole first, then pour.'); }
          return;
        }
        if (near) { o.rot = -70; var p2 = spout(o); o.x += FM.x - p2.x; o.y += (FM.y - 24) - p2.y; }
        o.draw();
        if (near && !pouring) { pouring = true; var q = spout(o); sl = stream(q.x, q.y, FM.x, FM.y + 10, 12, NEW, L.fx); }
        if (!near && pouring) { pouring = false; if (sl) { sl.g.remove(); sl = null; } }
      }
      loop(function (now, dt) {
        if (!pouring || st.busy) return;
        st.poured += dt * 0.45; show();
        glugT += dt; if (glugT > 0.35) { glugT = 0; F.tone(rnd(110, 160), 0.1, 0.1, 'sine'); }
        if (!st.plugIn && st.poured > 0.6) {
          pouring = false; st.busy = true;
          setTimeout(function () {
            if (!svg.isConnected) return;
            st.busy = false;
            st.poured = 0;
            disaster(function () {
              scene('under'); panItem(false);
              lbl(L.ui, 800, 70, 'Meanwhile, under the car…');
              gush(PLUG.x, PLUG.y + 12, NEW, 'SPLASH!');
            }, '💥 It poured right through!',
              'The drain plug was never put back in. The new oil ran straight through the engine, out the drain hole, and onto the floor. That’s wasted oil, a slippery floor, and a big mess that has to be soaked up and recycled the right way. If you had started the engine with no oil in it, it could be destroyed in seconds.',
              'Put the drain plug back in (with a new washer) right after the oil drains, before you do anything else.', function () { P.plug(); });
          }, 350);
          return false;
        }
        if (st.poured > st.Q + 0.2) {
          pouring = false; blocked = true; if (sl) { sl.g.remove(); sl = null; } jug.rot = 0; jug.draw();
          oops('Too much!', 'You poured ' + st.poured.toFixed(1) + ' quarts, but the manual says ' + st.Q.toFixed(1) + '. Too much oil gets whipped into foam by the spinning crankshaft. Foamy oil doesn’t protect the engine, and the extra pressure can push out seals.', 'Pour the amount in the manual. (We drained the extra for you. In real life you’d let a little out of the drain plug.)');
          st.poured = st.Q; show();
        }
      });
      buttons([['✓ Done pouring', function () {
        if (st.poured < st.Q - 0.6) return oops('Not enough oil yet.', 'You’ve poured ' + st.poured.toFixed(1) + ' quarts. The manual says ' + st.Q.toFixed(1) + '. An engine low on oil wears out fast.', 'Keep pouring until you get close to <b>' + st.Q.toFixed(1) + ' quarts</b>.');
        pouring = false; if (sl) { sl.g.remove(); sl = null; }
        good('About ' + st.poured.toFixed(1) + ' quarts in.', 'Next: cap on, then start the engine.');
        P.capOn();
      }, true]]);
      holdBtn('🫗 Hold to pour', function () {
        jug.x = FM.x - JV[0]; jug.y = FM.y - JV[1] - 30; jug.rot = 0; jugMove(jug);
      }, function () { if (blocked && !pouring) return false; }, function () { jugDrop(); jug.home(); });
      function pourStep() { setStep(10, 'Hold the jug over the funnel (drag it, or hold the pour button) to pour the manual’s amount. Then tap Done pouring.', [jug.g].concat(actBtns())); }
      if (st.funnelIn) pourStep(); else setStep(10, 'Drag (or tap) the funnel, then the oil fill hole.', [fun.g]);
    };

    /* ---------- 11: cap on, start, leak check ---------- */
    P.capOn = function () {
      scene('hood'); manual(L.ui);
      L.opening = capOpening();
      var cap = item(drawCap(L.items), 1280, 900, -300);
      st.funnelIn = false;
      var spot = mk('circle', { cx: HOLE.x, cy: HOLE.y, r: 62, class: 'oc-spot' }, L.ui);
      spot.addEventListener('click', function () {
        if (st.busy || !st.capOff) return;
        st.capOff = false; spot.remove(); F.audio();
        cap.to(HOLE.x, HOLE.y, 0, 600, function () { F.tone(500, 0.05, 0.1, 'square'); });
        good('Cap on.', 'Turn it until it’s snug so no oil can splash out.');
        btnStep(11, 'Tap Start the engine below the picture.');
      });
      buttons([['🔑 Start the engine', function () {
        if (st.capOff) {
          return disaster(function () {
            rumble(true); sfx.crank(); setTimeout(sfx.vroom, 700);
            later(function () {
              shake(); splatText(HOLE.x, 250, 'SPLAT!');
              for (var i = 0; i < 40; i++) {
                var c = mk('circle', { cx: HOLE.x, cy: HOLE.y, r: rnd(5, 12), fill: i % 3 ? NEW : '#8a5a08' }, L.fx), a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), d = rnd(120, 380);
                c.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d) + 'px)', offset: 0.5 }, { transform: 'translate(' + Math.cos(a) * d * 1.3 + 'px,' + (Math.sin(a) * d + 260) + 'px)', opacity: 0.2 }], { duration: rnd(900, 1300), delay: i * 18, fill: 'forwards' });
              }
              for (var j = 0; j < 8; j++) {
                var p = mk('circle', { cx: HOLE.x + rnd(-80, 80), cy: HOLE.y + rnd(-20, 40), r: rnd(30, 55), fill: '#6b6b70', opacity: 0 }, L.fx);
                p.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 0.7, offset: 0.3 }, { transform: 'translate(' + rnd(-80, 80) + 'px,' + rnd(-300, -200) + 'px) scale(2.2)', opacity: 0 }], { duration: rnd(2000, 3000), delay: 300 + j * 120, fill: 'forwards' });
              }
              F.noise(1.2, 0.4, 1500);
            }, 900, true);
          }, '💥 Oil sprayed everywhere!',
            'The fill cap was still off. With the engine running, oil splashed out of the open hole all over the hot engine. It smokes, it makes a big mess, and oil on a hot exhaust can catch fire.',
            'Put the oil fill cap back on <b>before</b> you start the engine.', function () { st.capOff = true; P.capOn(); });
        }
        P.start();
      }, true]]);
      setStep(11, 'Funnel out. Tap the fill hole to put the cap back on.', [spot]);
    };
    function dashLight(parent, on) {
      var g = mk('g', { transform: 'translate(1180,24)' }, parent);
      mk('rect', { width: 400, height: 120, rx: 16, fill: '#0d0f16', stroke: '#2c3040', 'stroke-width': 4 }, g);
      var ic = mk('g', { transform: 'translate(80,64)' }, g);
      mk('path', { d: 'M -42,6 L 14,6 L 34,-10 L 44,-6 L 20,22 L -42,22 Z M -34,6 L -34,-6 L -16,-6 L -16,6 Z', fill: on ? '#ff3b30' : '#3a2222' }, ic);
      mk('circle', { cx: 44, cy: 10, r: 5, fill: on ? '#ff3b30' : '#3a2222' }, ic);
      lbl(g, 150, 58, 'OIL PRESSURE', 'oc-small', 'start');
      var t = lbl(g, 150, 94, on ? 'LIGHT ON' : 'light off ✓', 'oc-small', 'start'); t.setAttribute('style', 'font-size:22px;fill:' + (on ? '#ff8a80' : '#7ee2a8'));
      return g;
    }
    P.start = function () {
      act.innerHTML = ''; setStep(11, 'Wait while the engine starts.', []);
      rumble(true); sfx.crank(); setTimeout(sfx.vroom, 800);
      var d = dashLight(L.ui, true);
      later(function () { d.remove(); dashLight(L.ui, false); }, 1600);
      later(function () {
        good('It started.', 'The red oil pressure light went off in a second or two: oil is flowing. (If it stays on, shut the engine off right away.) Now check for leaks.');
        buttons([['🔦 Look under the car for leaks', P.leak, true]]);
        btnStep(11, 'Tap Look under the car for leaks below.');
      }, 1800);
    };
    P.leak = function () {
      scene('under'); rumble(true); act.innerHTML = '';
      var seen = 0, spots2 = [];
      [[PLUG.x, PLUG.y, 'Drain plug: dry ✓'], [FIL.x, FIL.y, 'Filter: dry ✓']].forEach(function (p) {
        var c = mk('circle', { cx: p[0], cy: p[1], r: 85, class: 'oc-spot' }, L.ui); spots2.push(c);
        c.addEventListener('click', function () {
          if (c.getAttribute('data-done')) return; c.setAttribute('data-done', 1); F.audio(); sfx.click(); c.classList.remove('cc-next');
          c.setAttribute('class', ''); c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#3ecf8e'); c.setAttribute('stroke-width', 8);
          lbl(L.ui, p[0], p[1] + 130, p[2]); seen++;
          if (seen === 2) {
            good('No leaks.', 'The drain plug and the new filter are both dry.');
            buttons([['🔑 Shut off the engine', function () { rumble(false); sfx.click(); P.wait(); }, true]]);
            btnStep(11, 'Tap Shut off the engine below the picture.');
          }
        });
      });
      setStep(11, 'Engine running. Tap the two places that could leak.', spots2);
      say('', 'Look under the car.', 'Where could oil leak after an oil change? Tap both spots.');
    };

    /* ---------- 12: wait, dipstick ---------- */
    P.wait = function () {
      scene('hood'); manual(L.ui);
      buttons([
        ['📏 Check the dipstick right now', function () { oops('Wait a few minutes first.', 'Right after the engine runs, a lot of oil is still up in the top of the engine. The dipstick would read low, and you might add too much.', 'Shut it off, wait a few minutes so the oil drains back down into the pan, then check.'); }],
        ['⏳ Wait a few minutes first', function () {
          act.innerHTML = ''; setStep(12, 'Wait a few minutes…', []);
          var g = mk('g', { transform: 'translate(800,500)' }, L.ui);
          mk('circle', { r: 110, fill: '#fffdf3', stroke: '#1d1d24', 'stroke-width': 8 }, g);
          for (var i = 0; i < 12; i++) mk('line', { x1: 0, y1: -92, x2: 0, y2: -80, stroke: '#1d1d24', 'stroke-width': 5, transform: 'rotate(' + i * 30 + ')' }, g);
          var hd = mk('line', { x1: 0, y1: 0, x2: 0, y2: -78, stroke: '#c0392b', 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
          mk('circle', { r: 9, fill: '#1d1d24' }, g);
          lbl(g, 0, 165, 'A few minutes later…');
          if (!RM) hd.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(720deg)' }], { duration: 1800, easing: 'ease-in-out' });
          later(function () { g.remove(); dipTap(); }, 1900);
        }, true]
      ]);
      btnStep(12, 'Engine off. Check the dipstick now, or wait? Pick below.');
    };
    function dipTap() {
      good('Oil has drained back down.', 'Now the dipstick will read true.');
      var wrong = mk('circle', { cx: HOLE.x, cy: HOLE.y, r: 60, class: 'oc-tap' }, L.ui);
      wrong.addEventListener('click', function () { oops('That’s the oil fill cap.', 'That’s where oil goes in.', 'The dipstick has the <b>yellow loop handle</b>, just up and to the right.'); });
      var red = mk('circle', { cx: 1110, cy: 590, r: 40, class: 'oc-tap' }, L.ui);
      red.addEventListener('click', function () { oops('That’s the red-handled dipstick.', 'On many cars that one is for the transmission.', 'The engine oil dipstick has the <b>yellow loop handle</b>.'); });
      var c = mk('circle', { cx: DIP.x, cy: DIP.y, r: 46, class: 'oc-tap' }, L.ui);
      c.addEventListener('click', function () { if (st.busy) return; F.audio(); sfx.click(); dipPanel(); });
      setStep(12, 'Tap the engine oil dipstick (yellow loop handle).', [wrong, red, c]);
    }
    function dipPanel() {
      L.over.innerHTML = '';
      var o = mk('g', {}, L.over);
      mk('rect', { width: 1600, height: 1000, fill: 'rgba(10,12,24,.94)' }, o);
      lbl(o, 330, 90, 'THE DIPSTICK');
      var k = 1.45, X = 620, Y = 50, BX = X + 66 * k, BW = 28 * k, TIP = Y + 556 * k, MAXY = Y + 470 * k, MINY = Y + 524 * k;
      img(o, 'dipstick-clean', X, Y, 160 * k, 580 * k);
      var wet = mk('g', {}, o);
      [[MAXY, 'FULL'], [MINY, 'ADD']].forEach(function (m) { mk('line', { x1: BX + BW + 4, y1: m[0], x2: BX + BW + 70, y2: m[0], stroke: '#fff', 'stroke-width': 4 }, o); lbl(o, BX + BW + 80, m[0] + 11, m[1], 'oc-lbl', 'start'); });
      var nt = lbl(o, 1000, (MAXY + MINY) / 2 + 8, '← about 1 quart between →', 'oc-small', 'start'); nt.setAttribute('style', 'font-size:22px;font-weight:600');
      function wetTo(y, smear) {
        wet.innerHTML = '';
        mk('rect', { x: BX, y: y, width: BW, height: TIP - y, rx: 14, fill: NEW, opacity: 0.82 }, wet);
        mk('rect', { x: BX + 7, y: y + 6, width: 5, height: Math.max(0, TIP - y - 16), rx: 2, fill: '#fff2c2', opacity: 0.6 }, wet);
        if (smear) for (var i = 0; i < 6; i++) mk('ellipse', { cx: BX + BW / 2 + rnd(-8, 8), cy: rnd(y - 140, y), rx: rnd(6, 12), ry: rnd(10, 22), fill: NEW, opacity: 0.7 }, wet);
      }
      var diff = st.poured - st.Q, ly = diff >= 0 ? MAXY - diff * 40 : MAXY - diff * (MINY - MAXY);
      ly = Math.max(MAXY - 14, Math.min(TIP - 12, ly));
      var truth = st.poured >= st.Q - 0.2 ? 'full' : 'low';
      function choose(c) {
        if (c !== truth) {
          var where = truth === 'full' ? 'The wet oil reaches the FULL mark.' : 'The wet oil stops between ADD and FULL: a little low.';
          return oops('Look again.', where + ' The space between ADD and FULL is about 1 quart.', truth === 'full' ? 'It’s <b>full</b>. Don’t add more.' : 'It’s a little <b>low</b>. Add a little at a time and check again.');
        }
        if (c === 'low') {
          good('Right: a little low.', 'Add a little at a time, then check again. Too much is as bad as too little.');
          buttons([['🛢️ Add a little (about half a quart)', function () { st.poured += 0.5; glug(2); dipPanel(); }, true]]);
          return btnStep(12, 'Tap Add a little below the picture.');
        }
        good('Right: it’s full.', 'Right at the FULL mark. Push the dipstick all the way back in.');
        act.innerHTML = ''; setStep(12, 'Full! Wait a moment for the next step.', []);
        later(P.reset, 1400);
      }
      function reading() {
        wetTo(ly);
        var t = lbl(o, 330, 140, '(Pushed back in, pulled out again.)', 'oc-small'); t.setAttribute('style', 'font-size:22px;font-weight:600');
        buttons([['At FULL', function () { choose('full'); }], ['Low: between ADD and FULL', function () { choose('low'); }], ['Overfull: above FULL', function () { choose('over'); }]]);
        btnStep(12, 'Where does the wet oil stop? Pick an answer below.');
      }
      if (st.wiped) return reading();
      wetTo(Y + 430 * k, true);
      act.innerHTML = '';
      var rg = mk('g', {}, o); mk('rect', { x: -80, y: -60, width: 160, height: 120, fill: 'rgba(0,0,0,0)' }, rg); img(rg, 'rag', -74, -54, 148, 108);
      var rag = item(rg, 1200, 700), wiped = 0, last = null;
      lbl(o, 1200, 800, 'shop rag', 'oc-small');
      setStep(12, 'Drag the rag up and down the dipstick to wipe it, or hold the wipe button below.', [rg].concat(actBtns()));
      say('', 'First pull.', 'Oil is smeared all over it, so you can’t read it yet. Wipe it clean first.');
      draggable(rag, function () { last = null; return false; }, ragMove, function () { say('', 'Hold the wipe button below the picture.', 'Press and hold <b>Hold to wipe</b> to wipe the rag up and down the dipstick.'); });
      var ragT = 0;
      holdBtn('🧽 Hold to wipe', function () { last = null; }, function (dt) {
        if (wiped >= 600) return false;
        ragT += dt * 3; rag.x = BX + BW / 2; rag.y = (Y + 360 * k + 40) + (TIP - Y - 360 * k - 40) * (0.5 - 0.5 * Math.cos(ragT)); rag.draw(); ragMove(rag);
      }, function () { last = null; if (wiped < 600) rag.home(); });
      nextOn([rg].concat(actBtns()));
      function ragMove(it) {
        if (wiped >= 600) return;
        var onStick = Math.abs(it.x - (BX + BW / 2)) < 110 && it.y > Y + 360 * k && it.y < TIP + 60;
        if (onStick && last) wiped += Math.hypot(it.x - last[0], it.y - last[1]);
        last = [it.x, it.y];
        wet.setAttribute('opacity', Math.max(0, 1 - wiped / 600));
        if (wiped >= 600) {
          st.wiped = true; wet.innerHTML = ''; wet.setAttribute('opacity', 1); sfx.click();
          good('Wiped clean.', 'Now push it all the way back in, then pull it out again to get a true reading.');
          buttons([['📏 Push it all the way in, then pull it out again', reading, true]]);
          btnStep(12, 'Tap Push it all the way in below the picture.');
        }
      }
    }

    /* ---------- 13: reset oil life ---------- */
    P.reset = function () {
      scene('hood'); act.innerHTML = '';

      var o = mk('g', {}, L.over);
      mk('rect', { width: 1600, height: 1000, fill: 'rgba(10,12,24,.94)' }, o);
      lbl(o, 800, 90, 'THE DASHBOARD (key on, engine off)');
      mk('rect', { x: 260, y: 200, width: 1080, height: 520, rx: 60, fill: '#0b0d14', stroke: '#2f3446', 'stroke-width': 8 }, o);
      mk('path', { d: 'M 360,620 A 200,200 0 1 1 640,620', fill: 'none', stroke: '#2f3446', 'stroke-width': 16 }, o);
      lbl(o, 500, 520, '0 mph', 'oc-small');
      mk('rect', { x: 700, y: 280, width: 400, height: 320, rx: 20, fill: '#141927', stroke: '#3b4460', 'stroke-width': 4 }, o);
      lbl(o, 900, 340, 'OIL LIFE', 'oc-small');
      var pct = lbl(o, 900, 440, '3%', 'oc-big'); pct.setAttribute('style', 'font-size:84px;fill:#ffb020');
      var warn = lbl(o, 900, 520, '🔧 MAINTENANCE REQUIRED', 'oc-small'); warn.setAttribute('style', 'fill:#ffb020;font-size:22px');
      var kb = mk('g', { transform: 'translate(1230,620)', style: 'cursor:pointer' }, o);
      mk('circle', { r: 72, fill: '#232838', stroke: '#596384', 'stroke-width': 6 }, kb);
      var ring = mk('circle', { r: 86, fill: 'none', stroke: '#3ecf8e', 'stroke-width': 10, 'stroke-dasharray': '0 999', transform: 'rotate(-90)' }, kb);
      lbl(kb, 0, 10, 'RESET', 'oc-small');
      setStep(13, 'Press and HOLD the RESET button until it says 100%.', [kb]);
      var held = false, t0 = 0, done = false;
      kb.addEventListener('pointerdown', function (ev) {
        if (done || st.busy) return; ev.preventDefault(); F.audio(); held = true; t0 = performance.now();
        try { kb.setPointerCapture(ev.pointerId); } catch (e) {}
        loop(function (now) {
          if (!held) { ring.setAttribute('stroke-dasharray', '0 999'); pct.textContent = '3%'; return false; }
          var k = Math.min(1, (now - t0) / 2200);
          ring.setAttribute('stroke-dasharray', (2 * Math.PI * 86 * k) + ' 999');
          pct.textContent = Math.round(3 + 97 * Math.max(0, (k - 0.5) * 2)) + '%';
          if (k >= 1) {
            done = true; held = false; sfx.clip();
            pct.setAttribute('style', 'font-size:84px;fill:#3ecf8e'); warn.textContent = 'Oil life reset ✓'; warn.setAttribute('style', 'fill:#3ecf8e;font-size:22px');
            good('Oil life: 100%.', 'Now the car will remind you at the right time for the next oil change. (Every car does this a little differently: the owner’s manual shows how.)');
            buttons([['Next: the old oil ➜', P.recycle, true]]);
            btnStep(13, 'Tap Next: the old oil below the picture.');
            return false;
          }
        });
      });
      function up() { if (held && !done) { held = false; say('', 'Keep holding.', 'Hold the button until it says 100%.'); } }
      kb.addEventListener('pointerup', up); kb.addEventListener('pointercancel', up);
    };

    /* ---------- 14: recycle ---------- */
    P.recycle = function () {
      scene('hood'); act.innerHTML = '';

      var o = mk('g', {}, L.over);
      mk('rect', { width: 1600, height: 640, fill: '#bfe3f7' }, o);
      mk('rect', { y: 640, width: 1600, height: 360, fill: '#9aa0a6' }, o);
      mk('rect', { y: 700, width: 1600, height: 20, fill: '#c9ced3' }, o);
      /* trash can */
      var T = { x: 300, y: 600 }, tg = mk('g', { transform: 'translate(300,600)' }, o);
      mk('path', { d: 'M -90,-110 L 90,-110 L 72,120 L -72,120 Z', fill: '#5e6670', stroke: '#2c3036', 'stroke-width': 5 }, tg);
      mk('rect', { x: -102, y: -134, width: 204, height: 28, rx: 8, fill: '#4b525b', stroke: '#2c3036', 'stroke-width': 5 }, tg);
      for (var i = -1; i <= 1; i++) mk('line', { x1: i * 40, y1: -90, x2: i * 34, y2: 100, stroke: '#3c424a', 'stroke-width': 6 }, tg);
      lbl(o, 300, 790, 'TRASH CAN');
      /* storm drain */
      var D = { x: 800, y: 720 }, dg = mk('g', { transform: 'translate(800,712)' }, o);
      mk('rect', { x: -130, y: -14, width: 260, height: 60, rx: 6, fill: '#2b2e33', stroke: '#15171a', 'stroke-width': 5 }, dg);
      for (var j = -5; j <= 5; j++) mk('rect', { x: j * 22 - 6, y: -6, width: 12, height: 44, rx: 3, fill: '#0b0c0d' }, dg);
      lbl(o, 800, 830, 'STORM DRAIN');
      /* recycling */
      var R = { x: 1300, y: 520 }, rg = mk('g', { transform: 'translate(1300,520)' }, o);
      mk('rect', { x: -190, y: -120, width: 380, height: 240, fill: '#e9e2d0', stroke: '#6f6650', 'stroke-width': 5 }, rg);
      mk('path', { d: 'M -210,-120 L 0,-220 L 210,-120 Z', fill: '#7a3b2e' }, rg);
      mk('rect', { x: -150, y: -96, width: 300, height: 74, rx: 8, fill: '#1e7a46' }, rg);
      var s1 = lbl(rg, 0, -66, 'USED OIL + FILTER', 'oc-small'); s1.setAttribute('style', 'font-size:22px');
      var s2 = lbl(rg, 0, -36, 'RECYCLING ♻', 'oc-small'); s2.setAttribute('style', 'font-size:22px');
      mk('rect', { x: -50, y: 10, width: 100, height: 110, fill: '#5a4b33' }, rg);
      lbl(o, 1300, 690, 'AUTO PARTS STORE / RECYCLING CENTER').setAttribute('style', 'font-size:26px');
      /* jug of used oil */
      var jg = mk('g', {}, o);
      mk('rect', { x: -110, y: -100, width: 260, height: 210, fill: 'rgba(0,0,0,0)' }, jg);
      img(jg, 'jug', -100, -95, 160, 190, { style: 'filter:brightness(.55) sepia(.6)' });
      var jt = lbl(jg, -22, 45, 'USED OIL', 'oc-small'); jt.setAttribute('style', 'font-size:18px');
      img(jg, 'filter-used', 60, -10, 78, 96);
      var J = item(jg, 760, 260);
      setStep(14, 'Drag (or tap) the old oil and filter, then where they belong.', [jg]);
      say('', 'Last step.', 'The old oil is sealed in a jug, and the old filter is in a bag. Where do they go?');
      lbl(o, 800, 420, 'Drag or tap the old oil and filter', 'oc-lbl');
      draggable(J, function (it) {
        var dT = dist(it.x, it.y, T), dD = dist(it.x, it.y, D), dR = dist(it.x, it.y, R);
        var m = Math.min(dT, dD, dR); if (m > 230) return false;
        if (m === dT) { oops('Not in the trash.', 'Used oil leaks out of landfills into the ground and the water. In most places it’s against the law to throw it away.', 'Take used oil and filters to an auto parts store or recycling center. Most take them for free.'); return false; }
        if (m === dD) {
          var s = mk('path', { d: 'M ' + it.x + ',' + (it.y + 60) + ' Q ' + (it.x + 10) + ',' + (it.y + 160) + ' 800,712', stroke: OLD, 'stroke-width': 14, fill: 'none', 'stroke-linecap': 'round' }, o);
          s.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2000, fill: 'forwards' });
          var sheen = mk('ellipse', { cx: 800, cy: 760, rx: 160, ry: 26, fill: 'url(#ocBlue)', opacity: 0 }, o);
          sheen.animate([{ opacity: 0 }, { opacity: 0.45 }], { duration: 1200, fill: 'forwards' });
          st.spills++;
          oops('Never down a storm drain!', 'Storm drains go straight to rivers and lakes with no cleaning. The EPA says the oil from one oil change can pollute a million gallons of fresh water. It’s illegal, with big fines.', 'Take used oil and filters to an auto parts store or recycling center. Most take them for free.');
          return false;
        }
        it.locked = true; it.to(R.x, R.y + 40, 0, 400, function () { it.g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }); });
        sfx.clip(); nextOn([]); good('Recycled.', 'Used oil gets cleaned and re-refined into new oil. Most auto parts stores take used oil and filters for free.');
        later(done, 1500);
        return true;
      });
    };

    function done() {
      scene('hood'); manual(L.ui); act.innerHTML = '';

      var pct = Math.max(0, 100 - st.mistakes * 8);
      ui.setBest('sim:oilchange', pct); if (!st.mistakes) ui.confetti();
      var recap = '<ol class="oc-recap">' + STEPS.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
      fb.innerHTML = '<div class="msg good"><b>🎉 You changed the oil!</b> Mistakes: ' + st.mistakes + '. Spills and leaks: ' + st.spills + '.' + (st.mistakes ? '' : ' A clean run!') +
        '<div class="rightans"><b>The order:</b>' + recap + '</div></div>' +
        ui.sayBtn('You changed the oil! Mistakes: ' + st.mistakes + '. The order: ' + STEPS.map(function (s, i) { return (i + 1) + '. ' + s + '.'; }).join(' '), 'Read');
      buttons([['Do it again', start, true]]);
      btnStep(0, 'Read your results, or tap Do it again.');
    }

    function start() {
      ui.stopTalk(); rumble(false); fb.innerHTML = '';
      st = {
        mistakes: 0, spills: 0, Q: pick([4.0, 4.4, 4.5, 5.0, 5.7]), grade: pick(['0W-20', '5W-20', '5W-30']), stuck: Math.random() < 0.5,
        panAt: 'tray', panOil: 0, plugIn: true, plugRot: 0, filter: 'old', filterDone: false, washerNew: false, poured: 0, busy: false
      };
      showStats();
      P.pan1();
    }
    start();
  };
})();
