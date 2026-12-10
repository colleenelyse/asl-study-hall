/* asl.cool/carcare: "Torque wrench challenge" simulator, 2026-12-09.
   The teacher's batch-15 wheel, lug nut, socket and torque wrench (img/sim/torque-*.png; lug spots from anchors.json).
   Each round picks a spec (80, 90 or 100 ft-lb) and a nut size (19 or 21 mm).
   Safety setup, drag the right socket onto a nut (too big = it slips and rounds the nut; too small = won't go on),
   pass 1: snug all 5 nuts in a STAR pattern (a circle = why it warps the rotor), set the wrench by turning its handle
   (zoomed scale), lock it (wrong number = why), pass 2: tap each nut in star order and press-and-hold to pull until
   it CLICKS (keep pulling = over-torque meter goes red = stretched studs). Ends with two questions:
   never loosen with a torque wrench, store it at its lowest setting. Uses CC.simFx from sims.js. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'torque', unit: 'tools', icon: '🔩', title: 'Torque wrench challenge', sub: 'Right socket, star pattern, set the wrench, pull to the click.' });

(function () {
  var CSS =
    '.sim .torque-sel{filter:drop-shadow(0 0 0 #ffcf33) drop-shadow(0 0 6px #ffcf33) drop-shadow(0 0 3px #ffcf33)}.sim .torque-sel image{transform:translateY(-8px)}' +
    '.torque-set{min-width:64px;min-height:52px;font-size:22px!important;font-weight:900!important}' +
    '.sim .torque-tap{cursor:pointer}.sim .torque-grab{cursor:grab}.sim .torque-grab.drag{cursor:grabbing}.sim .torque-pull{cursor:pointer}' +
    '.sim .torque-lbl{font:800 26px system-ui,sans-serif;fill:#1f2933;pointer-events:none}' +
    '.sim .torque-sm{font:700 24px system-ui,sans-serif;fill:#3b4652;pointer-events:none}' +
    '.sim .torque-read{font:900 56px ui-monospace,Menlo,monospace;fill:#14212e;pointer-events:none}' +
    '.sim .torque-num{font:800 24px ui-monospace,Menlo,monospace;fill:#14212e;pointer-events:none}' +
    '.sim .torque-big{font:900 92px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:9px;paint-order:stroke;pointer-events:none}' +
    '.sim .torque-click{font:900 70px system-ui,sans-serif;fill:#ffffff;stroke:#0f5f2c;stroke-width:9px;paint-order:stroke;pointer-events:none}' +
    '.sim .torque-hint{fill:none;stroke:#ffcf33;stroke-width:6;stroke-dasharray:12 9;pointer-events:none;animation:torquepulse 1.3s ease-in-out infinite}' +
    '@keyframes torquepulse{50%{stroke-width:11;opacity:.5}}' +
    '.torque-q{display:grid;gap:8px;width:100%}.torque-q button{text-align:left}' +
    '@media (prefers-reduced-motion:reduce){.sim .torque-hint{animation:none}}';
  function addStyle() { if (document.getElementById('torque-style')) return; var s = document.createElement('style'); s.id = 'torque-style'; s.textContent = CSS; document.head.appendChild(s); }
  function plain(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/[☀-➿]|[\uD800-\uDBFF][\uDC00-\uDFFF]|️/g, '').replace(/\s+/g, ' ').trim(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  CC.sims.torque = function (box, ui) {
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    addStyle();
    var WC = [470, 500], WSC = 1.8;                  /* wheel center, wheel sprite scale */
    var LUG = [[240, 189], [288.5, 224.24], [269.98, 281.26], [210.02, 281.26], [191.5, 224.24]].map(function (p) { return [WC[0] + (p[0] - 240) * WSC, WC[1] + (p[1] - 240) * WSC]; });
    var NUTS = 52;                                     /* drawn lug nut size */
    var SOCKETS = [{ mm: 17, lbl: '17 mm' }, { mm: 19, lbl: '19 mm' }, { mm: 20.6, lbl: '13/16"' }, { mm: 21, lbl: '21 mm' }, { mm: 22, lbl: '22 mm' }];
    var WS = 1.08;                                     /* torque wrench sprite scale (650 x 140, drive at 68,70) */
    var BENCH = [870, 820];
    var SNUG = 30, RATE = 32, VMIN = 20, VMAX = 150;
    var STEPS = {
      prep: 'Get ready: tap the three right things to do first.',
      socket: 'Find the right socket. Drag it onto a lug nut (or tap it, then the nut).',
      snug: 'Pass 1: snug the nuts. Tap them one at a time in a STAR pattern.',
      set: 'Set the torque wrench: drag its handle up or down (or tap − and +) to turn it to the spec. Then lock it.',
      torque: 'Pass 2: tap a nut (star pattern), then press and HOLD the wrench handle until it clicks. Let go at the click!',
      quiz: 'Two last questions about the torque wrench.',
      done: 'Done!'
    };
    var st;

    box.innerHTML = '<div class="simbar"><div class="simstep" id="torquestep"></div><div class="simstats" id="torquestats"></div></div>' +
      '<div class="simwrap"><svg class="sim" id="torquesvg" viewBox="0 0 1600 1000" aria-label="A wheel with five lug nuts, sockets, and a torque wrench"></svg></div>' +
      '<div id="torquefb" class="simfb"></div><div class="actions" id="torqueact"></div>';
    var svg = document.getElementById('torquesvg'), stepEl = document.getElementById('torquestep'), fb = document.getElementById('torquefb'), act = document.getElementById('torqueact'), stats = document.getElementById('torquestats');
    var wrap = svg.parentNode;

    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function showStats() { stats.innerHTML = '<span>Mistakes: ' + st.mistakes + '</span><span>Spec: ' + st.spec + ' ft-lb</span>'; }
    function oops() { st.mistakes++; showStats(); }
    function step(p) { st.phase = p; var m = STEPS[p]; stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); showStats(); layout(); guide(); }
    function bar(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); }
    /* glow only what to touch now */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (els || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    /* the yellow bar: the one thing to do right now */
    function guide() {
      var p = st.phase, $ = function (id) { return document.getElementById(id); };
      var open = function (k) { return st.nutG.filter(function (g, i) { return !st.nut[i][k]; }); };
      var btns = [].slice.call(act.querySelectorAll('.jprepbtn:not([disabled])'));
      if (p === 'prep') { bar('Tap the 3 right things to do, below the picture.'); return nextOn(btns); }
      if (p === 'socket') {
        if ($('torquenew')) { bar('Tap “Put on a new nut and try again”, below.'); return nextOn([$('torquenew')]); }
        if (st.sel) { bar('Now tap the lug nut it goes on. (Tap the socket again to put it back.)'); return nextOn([st.sel.g].concat(st.nutG)); }
        bar('Drag (or tap) the socket that fits, then a lug nut.'); return nextOn(st.sock.map(function (o) { return o.g; }));
      }
      if (p === 'snug') { bar(st.seq.length ? 'Tap the next nut in a STAR pattern: skip one.' : 'Snug pass: tap any lug nut to start.'); return nextOn(open('snug')); }
      if (p === 'set') { bar('Drag the wrench handle to the spec (or tap − and +), then tap LOCK.'); return nextOn([st.wr, st.lockBtn, $('torquelock')]); }
      if (p === 'torque') {
        if ($('torqueredo')) { bar('Tap “Loosen it and torque it again”, below.'); return nextOn([$('torqueredo')]); }
        if (st.pulling) { bar('Keep holding… let go at the CLICK!'); return nextOn([st.wr]); }
        if (st.cur == null || st.nut[st.cur].done) { bar(st.seq.length ? 'Tap the next nut in a STAR pattern.' : 'Torque pass: tap any lug nut to start.'); return nextOn(open('done')); }
        bar('Press and HOLD the wrench’s black grip.'); return nextOn([st.wr]);
      }
      if (p === 'quiz') { bar(QS[st.q || 0][0] + ' Pick below.'); return nextOn(btns); }
      if (p === 'done') { bar('Read your results, or tap Do it again.'); return nextOn([$('torqueagain')]); }
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function animate(ms, fn, done) { var t0 = performance.now(); (function f(now) { var k = Math.min(1, (now - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(f); else if (done) done(); })(t0); }
    function later(fn, ms) { st.timers.push(setTimeout(fn, ms)); }
    function bigText(x, y, t, cls) {
      var e = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: cls || 'torque-big' }, st.fx); e.textContent = t;
      e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center';
      e.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.35 }, { opacity: 1, transform: 'scale(1)', offset: 0.8 }, { opacity: 0, transform: 'scale(1)' }], { duration: 1300, fill: 'forwards' });
      setTimeout(function () { e.remove(); }, 1400);
    }

    /* ---------- scene ---------- */
    function build() {
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="torquebg" x2="0" y2="1"><stop offset="0" stop-color="#e9edf1"/><stop offset="1" stop-color="#d3d9df"/></linearGradient>' +
        '<clipPath id="torquezoomclip"><rect x="1010" y="585" width="540" height="110" rx="12"/></clipPath>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'url(#torquebg)' }, svg);
      mk('rect', { x: 0, y: 930, width: 1600, height: 70, fill: '#9da5ad' }, svg);
      mk('ellipse', { cx: WC[0], cy: 938, rx: 330, ry: 24, fill: '#000', opacity: 0.18 }, svg);
      var ws = 480 * WSC;
      mk('image', { href: 'img/sim/torque-wheel-alloy.png', x: WC[0] - ws / 2, y: WC[1] - ws / 2, width: ws, height: ws }, svg);
      /* owner's manual card */
      var card = mk('g', {}, svg);
      mk('rect', { x: 960, y: 30, width: 610, height: 150, rx: 14, fill: '#fffdf4', stroke: '#c9b98a', 'stroke-width': 3 }, card);
      var t1 = mk('text', { x: 985, y: 72, class: 'torque-lbl' }, card); t1.textContent = '📘 Owner’s manual: wheels';
      st.cardSpec = mk('text', { x: 985, y: 114, class: 'torque-sm' }, card);
      st.cardSize = mk('text', { x: 985, y: 150, class: 'torque-sm' }, card);
      /* nuts */
      st.nutG = [];
      LUG.forEach(function (p, i) {
        var g = mk('g', { class: 'torque-tap', role: 'button', tabindex: 0, 'aria-label': 'Lug nut ' + (i + 1) }, svg);
        g.ring = mk('circle', { cx: p[0], cy: p[1], r: 34, fill: 'none', stroke: 'transparent', 'stroke-width': 7 }, g);
        g.spin = mk('g', {}, g);
        mk('image', { href: 'img/sim/torque-lug-nut.png', x: p[0] - NUTS / 2, y: p[1] - NUTS / 2, width: NUTS, height: NUTS }, g.spin);
        g.round = mk('circle', { cx: p[0], cy: p[1], r: NUTS * 0.42, fill: '#aab4bd', stroke: '#6b7682', 'stroke-width': 3, display: 'none' }, g);
        mk('circle', { cx: p[0], cy: p[1], r: 40, fill: 'transparent' }, g);
        g.addEventListener('click', function () { tapNut(i); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapNut(i); } });
        st.nutG.push(g);
      });
      /* sockets tray */
      st.tray = mk('g', {}, svg);
      mk('rect', { x: 960, y: 210, width: 610, height: 200, rx: 14, fill: '#2b3138', opacity: 0.92 }, st.tray);
      var tt = mk('text', { x: 985, y: 245, class: 'torque-lbl', fill: '#fff' }, st.tray); tt.textContent = 'Socket tray'; tt.setAttribute('style', 'fill:#fff');
      st.sock = SOCKETS.map(function (s, i) {
        var hx = 1030 + i * 115, hy = 310;
        var g = mk('g', { class: 'torque-grab', role: 'button', tabindex: 0, 'aria-label': s.lbl + ' socket' }, svg);
        mk('image', { href: 'img/sim/torque-socket.png', x: -40, y: -44, width: 80, height: 85 }, g);
        var l = mk('text', { x: 0, y: 72, 'text-anchor': 'middle', class: 'torque-sm' }, g); l.textContent = s.lbl; l.setAttribute('style', 'fill:#fff');
        var o = { s: s, g: g, home: [hx, hy], x: hx, y: hy, lbl: l };
        place(o, hx, hy); sockDrag(o); return o;
      });
      /* torque gauge */
      st.gauge = mk('g', { display: 'none' }, svg);
      mk('rect', { x: 1380, y: 210, width: 190, height: 370, rx: 14, fill: '#fff', stroke: '#9aa4ae', 'stroke-width': 3 }, st.gauge);
      var gl = mk('text', { x: 1475, y: 245, 'text-anchor': 'middle', class: 'torque-sm' }, st.gauge); gl.textContent = 'This nut';
      mk('rect', { x: 1445, y: 260, width: 60, height: 280, rx: 8, fill: '#e3e8ed', stroke: '#9aa4ae', 'stroke-width': 2 }, st.gauge);
      st.gFill = mk('rect', { x: 1447, width: 56, rx: 6, fill: '#4aa3ff' }, st.gauge);
      st.gSpec = mk('line', { x1: 1430, x2: 1520, stroke: '#1d7a3e', 'stroke-width': 5 }, st.gauge);
      st.gSpecT = mk('text', { x: 1425, 'text-anchor': 'end', class: 'torque-num' }, st.gauge);
      st.gVal = mk('text', { x: 1475, y: 570, 'text-anchor': 'middle', class: 'torque-num' }, st.gauge);
      /* wrench setting zoom */
      st.zoom = mk('g', { display: 'none' }, svg);
      mk('rect', { x: 1000, y: 470, width: 560, height: 240, rx: 16, fill: '#fff', stroke: '#9aa4ae', 'stroke-width': 3 }, st.zoom);
      var zl = mk('text', { x: 1020, y: 505, class: 'torque-sm' }, st.zoom); zl.textContent = 'Zoom: the scale on the handle';
      st.zRead = mk('text', { x: 1540, y: 560, 'text-anchor': 'end', class: 'torque-read' }, st.zoom);
      mk('rect', { x: 1010, y: 585, width: 540, height: 110, rx: 12, fill: '#d9dee3' }, st.zoom);
      st.zMarks = mk('g', { 'clip-path': 'url(#torquezoomclip)' }, st.zoom);
      mk('rect', { x: 1278, y: 580, width: 284, height: 120, fill: '#252b33', opacity: 0.9 }, st.zoom);
      for (var i = 0; i < 10; i++) mk('line', { x1: 1290 + i * 26, y1: 590, x2: 1290 + i * 26, y2: 610, stroke: '#8c96a0', 'stroke-width': 3 }, st.zoom);
      mk('line', { x1: 1278, y1: 580, x2: 1278, y2: 700, stroke: '#e0525a', 'stroke-width': 5 }, st.zoom);
      var zh = mk('text', { x: 1420, y: 668, 'text-anchor': 'middle', class: 'torque-sm' }, st.zoom); zh.textContent = 'handle sleeve'; zh.setAttribute('style', 'fill:#cfd6dc');
      st.lockBtn = mk('g', { class: 'torque-tap', role: 'button', tabindex: 0, 'aria-label': 'Lock the setting', style: 'cursor:pointer' }, st.zoom);
      mk('rect', { x: 1020, y: 516, width: 200, height: 56, rx: 28, fill: '#ffcf33', stroke: '#7a5a00', 'stroke-width': 3 }, st.lockBtn);
      var lk = mk('text', { x: 1120, y: 553, 'text-anchor': 'middle', class: 'torque-lbl' }, st.lockBtn); lk.textContent = '🔒 LOCK';
      st.lockBtn.addEventListener('click', function () { lockIt(); });
      st.lockBtn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lockIt(); } });
      /* the wrench */
      st.wr = mk('g', { class: 'torque-pull', role: 'button', tabindex: 0, 'aria-label': 'Torque wrench handle' }, svg);
      st.wrInner = mk('g', { transform: 'translate(' + (-68 * WS) + ',' + (-70 * WS) + ') scale(' + WS + ')' }, st.wr);
      mk('image', { href: 'img/sim/torque-torque-wrench.png', width: 650, height: 140 }, st.wrInner);
      st.wrGrip = mk('rect', { x: 440, y: 0, width: 210, height: 140, fill: 'transparent' }, st.wrInner);
      st.wrSock = mk('image', { href: 'img/sim/torque-socket.png', x: 38, y: 38, width: 60, height: 64, display: 'none' }, st.wrInner);
      wrenchEvents();
      st.hint = mk('circle', { r: 50, class: 'torque-hint', display: 'none' }, svg);
      st.fx = mk('g', {}, svg);
    }
    function place(o, x, y) { o.x = x; o.y = y; o.g.setAttribute('transform', 'translate(' + x + ',' + y + ')'); }
    function setWrench(x, y, a) { st.wpos = [x, y, a]; st.wr.setAttribute('transform', 'translate(' + x + ',' + y + ') rotate(' + a + ')'); }
    function layout() {
      var p = st.phase;
      st.sock.forEach(function (o) { o.g.style.display = p === 'prep' || p === 'socket' ? '' : 'none'; });
      st.tray.style.display = p === 'prep' || p === 'socket' ? '' : 'none';
      st.zoom.setAttribute('display', p === 'set' ? '' : 'none');
      st.gauge.setAttribute('display', p === 'torque' ? '' : 'none');
      st.wr.style.display = p === 'set' || p === 'torque' || p === 'quiz' || p === 'done' ? '' : 'none';
      if (p === 'set' || p === 'quiz' || p === 'done') setWrench(BENCH[0], BENCH[1], 0);
      st.cardSpec.textContent = 'Lug nut torque: ' + st.spec + ' ft-lb (foot-pounds)';
      st.cardSize.textContent = 'Lug nut size: ' + st.size + ' mm';
      if (p === 'set') drawZoom();
      if (p === 'torque') drawGauge();
      nutLooks(); hints();
      act.innerHTML = '';
      if (p === 'prep') prepPanel();
      if (p === 'set') {
        act.innerHTML = [['-5', '− 5', 'Turn the setting down 5'], ['-1', '− 1', 'Turn the setting down 1'], ['1', '+ 1', 'Turn the setting up 1'], ['5', '+ 5', 'Turn the setting up 5']].map(function (b) {
          return '<button class="btn torque-set" type="button" data-d="' + b[0] + '" aria-label="' + b[2] + '">' + b[1] + '</button>';
        }).join('') + '<button class="btn primary" id="torquelock">🔒 Lock the setting</button>';
        document.getElementById('torquelock').onclick = lockIt;
        [].forEach.call(act.querySelectorAll('.torque-set'), function (b) {
          b.onclick = function () { if (st.busy || st.phase !== 'set') return; F.audio(); var v = clamp(st.setting + Number(b.getAttribute('data-d')), VMIN, VMAX); if (v !== st.setting) { st.setting = v; if (v % 5 === 0) sfx.click(); else F.tone(900, 0.02, 0.05, 'square'); drawZoom(); } };
        });
      }
    }
    function hints() {
      var h = null, p = st.phase;
      if (p === 'set') h = [BENCH[0] + 560 * WS, BENCH[1]];
      if (p === 'torque' && st.cur != null && !st.pulling) { var a = st.wpos[2] * Math.PI / 180, d = 520 * WS; h = [st.wpos[0] + Math.cos(a) * d, st.wpos[1] + Math.sin(a) * d]; }
      if (h) { st.hint.setAttribute('cx', h[0]); st.hint.setAttribute('cy', h[1]); st.hint.setAttribute('display', ''); } else st.hint.setAttribute('display', 'none');
    }
    function nutLooks() {
      st.nutG.forEach(function (g, i) {
        var n = st.nut[i], c = 'transparent';
        if (st.phase === 'snug' && n.snug) c = '#7fc8ff';
        if (st.phase === 'torque') c = n.over ? '#e0525a' : n.done ? '#3fbf6a' : i === st.cur ? '#ffcf33' : n.snug ? '#7fc8ff' : 'transparent';
        if (st.show === i) c = '#ffcf33';
        g.ring.setAttribute('stroke', c);
        g.round.setAttribute('display', n.round ? '' : 'none');
      });
    }

    /* ---------- sockets ---------- */
    /* tap a socket to pick it up, then tap a nut (same as dragging it there) */
    function unsel() { if (st.sel) st.sel.g.classList.remove('torque-sel'); st.sel = null; }
    function selSock(o) {
      if (st.sel === o) { unsel(); fb.innerHTML = ''; return guide(); }
      unsel(); st.sel = o; o.g.classList.add('torque-sel');
      say('<b>' + ui.esc(o.s.lbl) + ' socket picked up.</b> Now tap the lug nut it goes on.', '');
      guide();
    }
    function sockDrag(o) {
      var grab = null, p0 = null, moved = 0;
      o.g.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        if (st.phase === 'prep') return say('Finish getting ready first: tap the three right things below.', 'bad');
        if (st.phase !== 'socket') return;
        ev.preventDefault(); F.audio(); var p = toSvg(ev); grab = [p.x - o.x, p.y - o.y]; p0 = [o.x, o.y]; moved = 0;
        svg.appendChild(o.g); o.g.setPointerCapture(ev.pointerId); o.g.classList.add('drag');
      });
      o.g.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); place(o, p.x - grab[0], p.y - grab[1]); moved = Math.max(moved, Math.hypot(o.x - p0[0], o.y - p0[1])); });
      function up(ev) {
        if (!grab) return; grab = null; o.g.classList.remove('drag');
        if (moved < 10) { place(o, p0[0], p0[1]); if (ev.type === 'pointerup') selSock(o); return; }
        unsel();
        var best = -1, bd = 70; LUG.forEach(function (p, i) { var d = Math.hypot(p[0] - o.x, p[1] - o.y); if (d < bd) { bd = d; best = i; } });
        if (best < 0) return goHome(o);
        tryFit(o, best);
      }
      o.g.addEventListener('pointerup', up); o.g.addEventListener('pointercancel', up);
      o.g.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && st.sel) { e.preventDefault(); unsel(); fb.innerHTML = ''; return guide(); }
        if ((e.key === 'Enter' || e.key === ' ') && !st.busy && st.phase === 'socket') { e.preventDefault(); F.audio(); selSock(o); }
      });
    }
    function goHome(o) { var f = [o.x, o.y]; animate(300, function (k) { var e = 1 - Math.pow(1 - k, 3); place(o, f[0] + (o.home[0] - f[0]) * e, f[1] + (o.home[1] - f[1]) * e); }); }
    function tryFit(o, i) {
      var s = o.s, p = LUG[i];
      place(o, p[0], p[1]);
      if (Math.abs(s.mm - st.size) < 0.3) {
        sfx.clip(); st.socketOk = true;
        o.g.style.display = 'none';
        say('<b>✓ ' + ui.esc(s.lbl) + ' fits snug on the ' + st.size + ' mm nut.</b> An exact fit grips the flat sides of the nut, so it won’t slip.', 'good');
        return step('snug');
      }
      if (s.mm < st.size) {
        oops(); F.tone(160, 0.1, 0.2, 'square'); goHome(o);
        return say('<b>✗ It won’t go on.</b> A ' + ui.esc(s.lbl) + ' socket is smaller than the ' + st.size + ' mm nut. Never hammer a socket onto a nut. <div class="rightans">Use the exact size: ' + st.size + ' mm (it’s in the owner’s manual).</div>', 'bad');
      }
      st.busy = true; oops();
      animate(700, function (k) { o.g.setAttribute('transform', 'translate(' + p[0] + ',' + p[1] + ') rotate(' + (Math.sin(k * 18) * 25 * (1 - k * 0.3)) + ')'); }, function () {
        F.noise(0.25, 0.45, 5000); st.nut[i].round = true; nutLooks(); bigText(p[0], p[1] - 70, 'SLIP!');
        later(function () {
          goHome(o);
          fb.innerHTML = '<div class="msg bad boommsg"><b>✗ SLIP! The ' + ui.esc(s.lbl) + ' socket is too big for a ' + st.size + ' mm nut.</b> It spun around the nut and rounded off its corners. Now nothing grips it right, and it’s very hard to get off. <div class="rightans">Use the exact size: ' + st.size + ' mm. A snug 6-point socket grips best.</div></div>' +
            ui.sayBtn('Slip! The ' + s.lbl + ' socket is too big for a ' + st.size + ' millimeter nut. It spun around the nut and rounded off its corners. Use the exact size: ' + st.size + ' millimeters.', 'Read why');
          act.innerHTML = '<button class="btn primary" id="torquenew">Put on a new nut and try again</button>'; guide();
          document.getElementById('torquenew').onclick = function () { st.nut[i].round = false; st.busy = false; act.innerHTML = ''; fb.innerHTML = ''; nutLooks(); guide(); };
        }, 700);
      });
    }

    /* ---------- star pattern ---------- */
    function nextInStar() {
      var seq = st.seq;
      if (!seq.length) return null;
      if (seq.length === 1) return null;
      return (seq[seq.length - 1] + st.dir + 5) % 5;
    }
    function starCheck(i) {
      /* returns null if OK, or an explanation */
      var seq = st.seq, n = seq.length;
      if (n === 0) return null;
      var last = seq[n - 1], d = (i - last + 5) % 5;
      if (n === 1) { if (d === 2 || d === 3) { st.dir = d === 2 ? 2 : -2; return null; } return 'circle'; }
      return i === (last + st.dir + 5) % 5 ? null : (d === 1 || d === 4 ? 'circle' : 'skip');
    }
    function starWhy(kind, want) {
      var nice = 'nut ' + (want + 1);
      if (kind === 'circle') return '<b>✗ That’s going around in a circle.</b> Tightening nuts next to each other pulls one side of the wheel on first, so the wheel seats crooked. That can warp the brake rotor (a shaky brake pedal) and leave other nuts loose. <div class="rightans">Use a STAR pattern: skip one nut each time, going across the wheel. The yellow ring shows the next one.</div>';
      return '<b>✗ Not that one yet.</b> Keep the star going: from the last nut, skip one and go across. <div class="rightans">Next: the nut with the yellow ring.</div>';
    }
    function flash(i) { st.show = i; nutLooks(); later(function () { st.show = null; nutLooks(); }, 2400); }
    function wantNext() {
      var seq = st.seq; if (seq.length === 1) { return (seq[0] + 2) % 5; } return (seq[seq.length - 1] + st.dir + 5) % 5;
    }
    function tapNut(i) {
      if (st.busy) return;
      F.audio();
      if (st.phase === 'socket') { if (st.sel) { var o = st.sel; unsel(); return tryFit(o, i); } return say('Drag a socket from the tray onto a nut (or tap a socket, then a nut).', ''); }
      if (st.phase === 'snug') return snugNut(i);
      if (st.phase === 'torque') return pickNut(i);
    }
    function snugNut(i) {
      var n = st.nut[i];
      if (n.snug) return say('That one is already snug.', '');
      var why = starCheck(i);
      if (why) { oops(); var w = wantNext(); flash(w); return say(starWhy(why, w), 'bad'); }
      st.seq.push(i); n.snug = true; n.t = SNUG;
      var g = st.nutG[i].spin, c = LUG[i];
      for (var k = 0; k < 4; k++) later(sfx.click, k * 90);
      animate(420, function (q) { g.setAttribute('transform', 'rotate(' + (q * 120) + ' ' + c[0] + ' ' + c[1] + ')'); });
      nutLooks();
      if (st.seq.length === 5) {
        say('<b>✓ All five are snug, in a star pattern.</b> Snug means seated, not full tight. Now the torque wrench does the final tightening.', 'good');
        st.seq = []; st.dir = 0;
        return later(function () { step('set'); }, 900);
      }
      guide();
      say('<b>✓ Snug.</b> ' + (st.seq.length === 1 ? 'Now skip one and go across the wheel.' : 'Keep the star going.'), 'good');
    }

    /* ---------- setting the wrench ---------- */
    function drawZoom() {
      st.zMarks.innerHTML = '';
      var cx = 1278, PX = 9;
      for (var v = VMIN; v <= VMAX; v += 5) {
        var x = cx - (st.setting - v) * PX; if (x < 990 || x > 1290) continue;
        mk('line', { x1: x, y1: 640, x2: x, y2: v % 10 ? 662 : 690, stroke: '#2b3138', 'stroke-width': v % 10 ? 3 : 4 }, st.zMarks);
        if (v % 10 === 0) { var t = mk('text', { x: x, y: 628, 'text-anchor': 'middle', class: 'torque-num' }, st.zMarks); t.textContent = v; }
      }
      st.zRead.textContent = st.setting + ' ft-lb';
    }
    function lockIt() {
      if (st.busy) return;
      sfx.clip();
      if (st.setting === st.spec) {
        say('<b>✓ Locked at ' + st.spec + ' ft-lb,</b> the number in the owner’s manual.', 'good');
        st.locked = true; return step('torque');
      }
      oops();
      if (st.setting > st.spec) return say('<b>✗ Too high: ' + st.setting + ' ft-lb.</b> The manual says ' + st.spec + '. Too tight stretches the wheel studs (they can snap later) and can warp the brake rotors. <div class="rightans">Turn the handle until the scale reads exactly ' + st.spec + ', then lock it.</div>', 'bad');
      say('<b>✗ Too low: ' + st.setting + ' ft-lb.</b> The manual says ' + st.spec + '. Too loose and the nuts can work their way off while you drive, and a wheel can come off. <div class="rightans">Turn the handle until the scale reads exactly ' + st.spec + ', then lock it.</div>', 'bad');
    }

    /* ---------- torquing ---------- */
    function pickNut(i) {
      if (st.pulling) return;
      var n = st.nut[i];
      if (n.done && !n.over) return say('That one is already torqued. It clicked at ' + st.spec + ' ft-lb.', '');
      if (st.nut.some(function (x) { return x.over; })) return say('First loosen the over-tightened nut and torque it again (button below).', '');
      if (st.cur != null && !st.nut[st.cur].done) return say('Finish this nut first: press and hold the wrench handle until it clicks.', '');
      var why = starCheck(i);
      if (why) { oops(); var w = wantNext(); flash(w); return say(starWhy(why, w), 'bad'); }
      st.seq.push(i); st.cur = i; st.clicked = false;
      var p = LUG[i], from = st.wpos.slice(), to = [p[0], p[1], 4];
      st.busy = true;
      animate(380, function (k) { var e = 1 - Math.pow(1 - k, 3); setWrench(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, from[2] + (to[2] - from[2]) * e); }, function () {
        st.busy = false; sfx.clip(); drawGauge(); nutLooks(); hints(); guide();
        say('Wrench is on the nut. Now press and HOLD the handle (the black grip) to pull. Let go when it clicks.', '');
      });
      nutLooks();
    }
    function drawGauge() {
      var top = 260, h = 280, max = st.spec * 1.4, n = st.cur != null ? st.nut[st.cur] : null, t = n ? n.t : 0;
      var fh = clamp(t / max, 0, 1) * h;
      st.gFill.setAttribute('y', top + h - fh + 2); st.gFill.setAttribute('height', Math.max(0, fh - 4));
      st.gFill.setAttribute('fill', t > st.spec * 1.12 ? '#e0525a' : st.clicked ? '#3fbf6a' : '#4aa3ff');
      var sy = top + h - st.spec / max * h;
      st.gSpec.setAttribute('y1', sy); st.gSpec.setAttribute('y2', sy);
      st.gSpecT.setAttribute('y', sy + 7); st.gSpecT.textContent = st.spec;
      st.gVal.textContent = n ? Math.round(t) + ' ft-lb' : '';
    }
    function wrenchEvents() {
      var setDrag = null;
      st.wr.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        ev.preventDefault(); F.audio();
        if (st.phase === 'set') { var p = toSvg(ev); setDrag = { y: p.y, v: st.setting }; st.wr.setPointerCapture(ev.pointerId); return; }
        if (st.phase !== 'torque') return;
        if (st.cur == null || st.nut[st.cur].done) return say('Tap the lug nut you want to torque first.', '');
        st.wr.setPointerCapture(ev.pointerId); startPull();
      });
      st.wr.addEventListener('pointermove', function (ev) {
        if (!setDrag) return; var p = toSvg(ev);
        var v = clamp(Math.round(setDrag.v + (setDrag.y - p.y) / 5), VMIN, VMAX);
        if (v !== st.setting) { st.setting = v; if (v % 5 === 0) sfx.click(); else F.tone(900, 0.02, 0.05, 'square'); drawZoom(); }
      });
      function up() { if (setDrag) { setDrag = null; return; } if (st.pulling) endPull(); }
      st.wr.addEventListener('pointerup', up); st.wr.addEventListener('pointercancel', up);
      st.wr.addEventListener('keydown', function (e) {
        if (st.phase === 'set') {
          if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { e.preventDefault(); st.setting = Math.min(VMAX, st.setting + 1); drawZoom(); }
          if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { e.preventDefault(); st.setting = Math.max(VMIN, st.setting - 1); drawZoom(); }
          return;
        }
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && st.phase === 'torque' && st.cur != null && !st.nut[st.cur].done) { e.preventDefault(); startPull(); }
      });
      st.wr.addEventListener('keyup', function (e) { if ((e.key === ' ' || e.key === 'Enter') && st.pulling) { e.preventDefault(); endPull(); } });
    }
    function startPull() {
      st.pulling = true; st.last = performance.now(); st.clickAt = null; hints(); guide();
      (function f(now) {
        if (!st.pulling) return;
        var dt = Math.min(0.05, (now - st.last) / 1000); st.last = now;
        var n = st.nut[st.cur];
        n.t += (st.clicked ? 20 : RATE) * dt;
        if (!st.clicked && n.t >= st.setting) {
          n.t = st.setting; st.clicked = true; st.clickAt = now;
          F.tone(2400, 0.04, 0.3, 'square'); F.noise(0.05, 0.5, 8000); setTimeout(function () { F.tone(1800, 0.03, 0.2, 'square'); }, 30);
          bigText(st.wpos[0] + 380, st.wpos[1] - 70, 'CLICK!', 'torque-click');
          setWrench(st.wpos[0], st.wpos[1], st.wpos[2] + 3);
        }
        if (n.t > st.spec * 1.12 && !n.creak) { n.creak = true; F.tone(70, 0.6, 0.25, 'sawtooth'); }
        var a = 4 + 7 * Math.min(1.5, n.t / st.spec) + (st.clicked ? 3 : 0);
        setWrench(st.wpos[0], st.wpos[1], a);
        drawGauge();
        requestAnimationFrame(f);
      })(st.last);
    }
    function endPull() {
      st.pulling = false;
      var i = st.cur, n = st.nut[i];
      setWrench(st.wpos[0], st.wpos[1], 4);
      if (!st.clicked) { drawGauge(); hints(); guide(); return say('No click yet (' + Math.round(n.t) + ' ft-lb). Press and hold again: pull slowly and steadily until it clicks.', ''); }
      n.done = true;
      if (n.t > st.spec * 1.12) {
        n.over = true; oops(); nutLooks(); drawGauge();
        fb.innerHTML = '<div class="msg bad boommsg"><b>✗ Over-torqued: ' + Math.round(n.t) + ' ft-lb!</b> The wrench clicked at ' + st.spec + ', but you kept pulling. Extra force stretches the wheel stud like taffy. A stretched stud can snap later, and the brake rotor can warp. <div class="rightans">Stop pulling the moment you hear and feel the CLICK. (In the shop: loosen it, check the stud, and torque it again.)</div></div>' + ui.sayBtn('Over-torqued. The wrench clicked, but you kept pulling. Extra force stretches the wheel stud, which can snap later, and the rotor can warp. Stop pulling the moment you hear the click.', 'Read why');
        act.innerHTML = '<button class="btn primary" id="torqueredo">Loosen it and torque it again</button>'; guide();
        document.getElementById('torqueredo').onclick = function () { n.t = SNUG; n.done = false; n.over = false; n.creak = false; st.clicked = false; act.innerHTML = ''; fb.innerHTML = ''; drawGauge(); nutLooks(); hints(); guide(); };
        return;
      }
      nutLooks(); drawGauge(); guide();
      var left = st.nut.filter(function (x) { return !x.done; }).length;
      if (!left) {
        bar('Watch: all five nuts are done.'); nextOn([]);
        say('<b>✓ All five clicked at ' + st.spec + ' ft-lb, in a star pattern.</b> The wheel is pulled on flat and even.', 'good');
        return later(quiz, 1100);
      }
      say('<b>✓ Click! ' + Math.round(n.t) + ' ft-lb.</b> Good: you stopped at the click. Next nut in the star.', 'good');
    }

    /* ---------- questions ---------- */
    var QS = [
      ['Your friend has a flat. Should you use the torque wrench to LOOSEN the lug nuts?', [
        ['No. Loosen them with a lug wrench or a breaker bar.', true, 'A torque wrench is only for the final tightening. Loosening with it can knock it out of calibration, so it stops clicking at the right number.'],
        ['Yes, it’s the strongest wrench in the box.', false, 'Loosening with a click torque wrench can knock it out of calibration. Use a breaker bar or lug wrench to loosen.'],
        ['Yes, if you set it to 150 first.', false, 'The setting doesn’t matter: loosening can still damage it. Use a breaker bar or lug wrench.']]],
      ['You’re done for the day. How do you put the torque wrench away?', [
        ['Turn it down to its lowest setting and put it in its case.', true, 'Inside is a spring. Leaving it squeezed at a high setting weakens it, and then the wrench clicks at the wrong number.'],
        ['Leave it set at ' + 0 + ' ft-lb, ready for next time.', false, 'Leaving the spring squeezed weakens it over time, so the wrench reads wrong. Turn it to the lowest setting.'],
        ['Toss it in a drawer, still set to the spec.', false, 'Drops can knock it out of calibration, and a squeezed spring weakens. Lowest setting, in its case.']]]
    ];
    function quiz() {
      step('quiz'); st.q = 0; showQ();
    }
    function showQ() {
      var q = QS[st.q], opts = q[1].map(function (o) { return o.slice(); });
      if (st.q === 1) opts[1][0] = 'Leave it set at ' + st.spec + ' ft-lb, ready for next time.';
      opts.sort(function () { return Math.random() - 0.5; });
      act.innerHTML = '<div class="torque-q"><div class="msg"><b>' + ui.esc(q[0]) + '</b> ' + ui.sayBtn(q[0] + ' ' + opts.map(function (o) { return o[0]; }).join(' Or: ')) + '</div>' +
        opts.map(function (o, k) { return '<button class="jprepbtn" data-k="' + k + '">' + ui.esc(o[0]) + '</button>'; }).join('') + '</div>';
      guide();
      [].forEach.call(act.querySelectorAll('.jprepbtn'), function (b) {
        b.onclick = function () {
          var o = opts[+b.dataset.k]; b.disabled = true;
          if (!o[1]) { oops(); b.classList.add('no'); guide(); return say('<b>✗ No.</b> ' + ui.esc(o[2]), 'bad'); }
          b.classList.add('ok'); sfx.clip(); say('<b>✓ Right.</b> ' + ui.esc(o[2]), 'good');
          [].forEach.call(act.querySelectorAll('.jprepbtn'), function (x) { x.disabled = true; });
          nextOn([]);
          later(function () { st.q++; if (st.q < QS.length) showQ(); else finish(); }, 1600);
        };
      });
    }
    function finish() {
      step('done');
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:torque', pct); if (!st.mistakes) ui.confetti();
      say('<b>🎉 Wheel torqued to spec!</b> Mistakes: ' + st.mistakes + '. <div class="rightans"><b>The order:</b> thread every nut by hand, tire on the ground, look up the spec. Exact-size socket. Snug the nuts in a star pattern. Set the torque wrench to the spec and lock it. Torque each nut in a star pattern and stop at the click. Never loosen with a torque wrench, and store it at its lowest setting.</div>', 'good');
      act.innerHTML = '<button class="btn primary" id="torqueagain">Do it again (new car)</button>'; guide();
      document.getElementById('torqueagain').onclick = reset;
    }

    /* ---------- safety setup ---------- */
    var PREP = [
      ['hand', true, 'Thread every lug nut on by hand first', 'Starting them by hand keeps the nuts from cross-threading.'],
      ['ground', true, 'Lower the car so the tire touches the ground', 'With the tire on the ground, the wheel can’t spin while you tighten.'],
      ['spec', true, 'Look up this car’s torque spec', 'Every car has its own number, in foot-pounds (ft-lb), in the owner’s manual.'],
      ['impact', false, 'Blast them tight with the impact gun, no torque stick', 'Without a torque stick, an impact gun over-tightens: stretched studs and warped rotors.'],
      ['oil', false, 'Oil the threads so the nuts spin on easier', 'Most cars want clean, dry threads. Oil makes the same click squeeze much tighter, which can stretch the studs.'],
      ['air', false, 'Torque them while the wheel is still up in the air', 'In the air, the wheel just spins when you pull. Let the tire touch the ground first.']
    ];
    function prepPanel() {
      var got = {}, order = PREP.slice().sort(function () { return Math.random() - 0.5; });
      act.innerHTML = '<div class="jprepgrid" style="width:100%">' + order.map(function (p) { return '<button class="jprepbtn" data-k="' + p[0] + '">' + ui.esc(p[2]) + '</button>'; }).join('') + '</div>';
      [].forEach.call(act.querySelectorAll('.jprepbtn'), function (b) {
        b.onclick = function () {
          var p = PREP.filter(function (x) { return x[0] === b.dataset.k; })[0]; b.disabled = true;
          if (!p[1]) { oops(); b.classList.add('no'); guide(); return say('<b>✗ No.</b> ' + ui.esc(p[3]), 'bad'); }
          got[p[0]] = 1; b.classList.add('ok'); sfx.clip(); guide();
          if (Object.keys(got).length === 3) { step('socket'); return say('<b>✓ Ready.</b> ' + ui.esc(p[3]), 'good'); }
          say('<b>✓ Yes.</b> ' + ui.esc(p[3]), 'good');
        };
      });
    }

    function reset() {
      ui.stopTalk();
      if (st) st.timers.forEach(clearTimeout);
      var specs = [80, 90, 100], sizes = [19, 21];
      st = { phase: 'prep', mistakes: 0, spec: specs[Math.floor(Math.random() * 3)], size: sizes[Math.floor(Math.random() * 2)], timers: [], busy: false,
        nut: [0, 1, 2, 3, 4].map(function () { return { snug: false, t: 0, done: false, over: false, round: false }; }), seq: [], dir: 0, cur: null,
        setting: VMIN, socketOk: false, pulling: false, clicked: false, wpos: [BENCH[0], BENCH[1], 0], show: null };
      build(); fb.innerHTML = ''; step('prep');
    }
    reset();
  };
})();
