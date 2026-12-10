/* asl.cool/carcare: Socket match (2026-12-09).
   A bolt head (size hidden) on an engine part: top view on the left, a cut-away side view on the right.
   Drag a socket off the rail (metric 8-21 mm, SAE 3/8-3/4 in) onto the bolt: too small won't go on (bounces), too big
   or the wrong system spins loose and rounds the corners, the right one clicks on. Teaches: size = across the flats,
   metric and SAE don't mix, 6-point grips better than 12-point on a tight bolt, deep socket for a nut on a long stud,
   extension for a bolt down in a hole. Then attach the ratchet (her photo, img/tools/tool-ratchet.png) and turn it
   counter-clockwise to loosen. 6 random rounds. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'socket', unit: 'tools', icon: '🔧', title: 'Socket match', sub: 'Find the socket that fits the bolt, then put it on the ratchet.' });

  function css() {
    if (document.getElementById('socket-css')) return;
    var s = document.createElement('style'); s.id = 'socket-css';
    s.textContent =
      '.socket-opts{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin-bottom:8px}' +
      '.socket-seg{display:inline-flex;border:2px solid var(--line);border-radius:10px;overflow:hidden}' +
      '.socket-seg button{border:0;background:var(--card2);color:var(--ink);padding:7px 13px;font-weight:700;font-size:15px;cursor:pointer}' +
      '.socket-seg button[aria-pressed="true"]{background:var(--purple);color:#14102b}' +
      '.socket-opts .btn{padding:6px 12px;font-size:15px}' +
      '.socket-item{cursor:grab}.socket-item:hover .socket-body{filter:brightness(1.12)}' +
      '.socket-ghost{pointer-events:none;filter:drop-shadow(8px 14px 8px rgba(0,0,0,.4))}' +
      '.socket-lbl{font:800 24px system-ui,sans-serif;fill:#1c2030;pointer-events:none}' +
      '.socket-hd{font:800 28px system-ui,sans-serif;fill:#3a3f55;letter-spacing:1px}' +
      '.socket-tag{font:800 26px system-ui,sans-serif;fill:#fff;stroke:#1c2030;stroke-width:6px;paint-order:stroke}' +
      '.socket-pop{font:900 60px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:8px;paint-order:stroke;pointer-events:none}' +
      '.socket-pop.good{fill:#7dffa8;stroke:#0d4a22}' +
      '.socket-tool{cursor:grab;filter:drop-shadow(4px 8px 5px rgba(0,0,0,.35))}.socket-tool.drag{cursor:grabbing}' +
      '.socket-turn{cursor:grab}.socket-tbtn{cursor:pointer}.socket-tbtn:hover rect{filter:brightness(1.08)}' +
      '.socket-arrow{fill:none;stroke:#ffcf33;stroke-width:8;stroke-dasharray:16 12;animation:socketdash 1s linear infinite}@keyframes socketdash{to{stroke-dashoffset:-56}}' +
      '@media (prefers-reduced-motion:reduce){.socket-arrow{animation:none}}';
    document.head.appendChild(s);
  }

  var METRIC = [8, 10, 12, 13, 14, 15, 17, 19, 21];
  var SAE = [['3/8', 9.525], ['7/16', 11.113], ['1/2', 12.7], ['9/16', 14.288], ['3/4', 19.05]];
  var PX = 8;       /* top view: pixels per mm */
  var PS = 5.2;     /* side view: pixels per mm */
  var PR = 3.4;     /* the rail: pixels per mm */
  var B = { x: 400, y: 300 };            /* bolt center in the top view */
  var SV = { x: 880, y: 40, w: 680, h: 540, base: 470, cx: 1220 }; /* side view */

  CC.sims.socket = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var st = null, opt = { pts: 6, deep: false }, rounds = 6;

    box.innerHTML = '<div class="simbar"><div class="simstep socket-step"></div><div class="simstats socket-stats"></div></div>' +
      '<div class="socket-opts"><span class="socket-seg socket-pts"><button type="button" data-v="6" aria-pressed="true">6-point</button><button type="button" data-v="12" aria-pressed="false">12-point</button></span>' +
      '<span class="socket-seg socket-depth"><button type="button" data-v="0" aria-pressed="true">Shallow</button><button type="button" data-v="1" aria-pressed="false">Deep</button></span>' +
      '<button class="btn socket-measure" type="button">📏 Measure the bolt</button></div>' +
      '<div class="simwrap"><svg class="sim socket-svg" viewBox="0 0 1600 1000" aria-label="A bolt on an engine part, seen from the top and from the side, and a rail of sockets"></svg></div>' +
      '<div class="simfb socket-fb"></div><div class="actions socket-act"></div>';
    var svg = box.querySelector('.socket-svg'), stepEl = box.querySelector('.socket-step'), fb = box.querySelector('.socket-fb'), act = box.querySelector('.socket-act'), stats = box.querySelector('.socket-stats');
    var measureBtn = box.querySelector('.socket-measure');

    function seg(sel, key, conv) {
      var btns = box.querySelectorAll(sel + ' button');
      [].forEach.call(btns, function (b) {
        b.onclick = function () {
          [].forEach.call(btns, function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          opt[key] = conv(b.getAttribute('data-v')); if (st && st.phase === 'size') { drawRail(); sizeStep(); }
        };
      });
    }
    seg('.socket-pts', 'pts', function (v) { return +v; });
    seg('.socket-depth', 'deep', function (v) { return v === '1'; });
    function setOpt(key, v) {
      opt[key] = v;
      var sel = key === 'pts' ? '.socket-pts' : '.socket-depth', want = key === 'pts' ? String(v) : (v ? '1' : '0');
      [].forEach.call(box.querySelectorAll(sel + ' button'), function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === want ? 'true' : 'false'); });
    }

    function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function setStep(msg) { stepEl.innerHTML = '<b>' + ui.esc(msg) + '</b> ' + ui.sayBtn(msg); }
    /* glow the thing(s) to touch now; clears every other glow in this sim */
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    function sizeStep() {
      var R = st.rounds[st.r];
      var tip = { plain: '', stud: ' (The nut is on a long stud.)', well: ' (It is down in a deep hole.)', tight: ' (It is rusty and very tight.)' }[R.type];
      setStep('Drag (or tap) the socket that fits onto the bolt.' + tip);
      nextOn(st.rail.querySelectorAll('.socket-item'));
    }
    function showStats() { stats.innerHTML = '<span>Bolt ' + Math.min(st.r + 1, rounds) + ' of ' + rounds + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function sname(s) { return s.sys === 'mm' ? s.label + ' mm' : s.label + ' inch'; }
    function hexPts(cx, cy, r, rot) { var p = []; for (var i = 0; i < 6; i++) { var a = (rot || 0) + i * Math.PI / 3; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return p.join(' '); }
    function roundPath(cx, cy, r) {
      var c = [], i, d = '';
      for (i = 0; i < 6; i++) { var a = i * Math.PI / 3; c.push([cx + r * 0.95 * Math.cos(a), cy + r * 0.95 * Math.sin(a)]); }
      function lerp(p, q, k) { return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; }
      function f(p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }
      for (i = 0; i < 6; i++) { var cur = c[i], pin = lerp(cur, c[(i + 5) % 6], 0.36), pout = lerp(cur, c[(i + 1) % 6], 0.36); d += (i ? ' L ' : 'M ') + f(pin) + ' Q ' + f(cur) + ' ' + f(pout); }
      return d + ' Z';
    }
    function outerMM(flats) { return flats * 1.42 + 5; }
    function pop(x, y, txt, good) {
      var t = mk('text', { x: x, y: y, 'text-anchor': 'middle', class: 'socket-pop' + (good ? ' good' : '') }, st.fx); t.textContent = txt;
      if (!RM) t.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.25 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' });
      setTimeout(function () { t.remove(); }, 1500);
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }

    /* ---------- the rounds ---------- */
    function makeRounds() {
      var types = shuffle(['plain', 'stud', 'well', 'tight', 'plain', pick(['stud', 'well', 'tight'])]);
      var saeAt = shuffle([0, 1, 2, 3, 4, 5]).slice(0, 2);
      return types.map(function (t, i) {
        if (saeAt.indexOf(i) >= 0) { var s = pick(SAE); return { type: t, sys: 'in', label: s[0], mm: s[1] }; }
        var m = pick(t === 'stud' ? [10, 12, 13, 14, 17, 19, 21] : [8, 10, 12, 13, 14, 15, 17, 19]);
        return { type: t, sys: 'mm', label: String(m), mm: m };
      });
    }
    function reset() {
      ui.stopTalk();
      st = { r: 0, mistakes: 0, rounds: makeRounds(), log: [] };
      startRound();
    }
    function startRound() {
      var R = st.rounds[st.r];
      st.phase = 'size'; st.seated = null; st.ext = false; st.ratchet = false; st.angle = 0; st.loose = 0; st.busy = false; st.wrongDir = false; st.measured = false;
      setOpt('pts', 6); setOpt('deep', false);
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="socketmetal" x1="0" x2="1"><stop offset="0" stop-color="#8c929e"/><stop offset=".35" stop-color="#eef1f5"/><stop offset=".6" stop-color="#c3c8d1"/><stop offset="1" stop-color="#7d8390"/></linearGradient>' +
        '<radialGradient id="socketring"><stop offset=".55" stop-color="#7d8390"/><stop offset=".8" stop-color="#e3e7ee"/><stop offset="1" stop-color="#9aa0ad"/></radialGradient>' +
        '<pattern id="socketrust" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="6" cy="8" r="5" fill="#a0522d" opacity=".7"/><circle cx="19" cy="18" r="4" fill="#8b3a1a" opacity=".6"/></pattern>';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#d9d4cc' }, svg);
      mk('rect', { x: 20, y: 20, width: 830, height: 580, rx: 18, fill: '#59606e' }, svg);
      mk('text', { x: 44, y: 62, class: 'socket-tag' }, svg).textContent = 'TOP VIEW';
      mk('rect', { x: SV.x, y: 20, width: SV.w, height: 580, rx: 18, fill: '#eef0f3', stroke: '#b9bec8', 'stroke-width': 4 }, svg);
      mk('text', { x: SV.x + 24, y: 62, class: 'socket-hd' }, svg).textContent = 'SIDE VIEW (cut in half)';
      st.top = mk('g', {}, svg); st.side = mk('g', {}, svg); st.rail = mk('g', {}, svg); st.fx = mk('g', {}, svg);
      drawTop(); drawSide(); drawRail();
      measureBtn.disabled = false;
      fb.innerHTML = ''; act.innerHTML = ''; showStats();
      sizeStep();
    }

    /* ---------- drawing ---------- */
    function drawTop() {
      var g = st.top, R = st.rounds[st.r], f = R.mm * PX, rr = f / Math.sqrt(3);
      g.innerHTML = '';
      if (R.type === 'well') {
        mk('circle', { cx: B.x, cy: B.y, r: outerMM(R.mm) * PX / 2 + 46, fill: '#2a2e38' }, g);
        mk('circle', { cx: B.x, cy: B.y, r: outerMM(R.mm) * PX / 2 + 46, fill: 'none', stroke: '#454b57', 'stroke-width': 14 }, g);
      } else {
        mk('rect', { x: B.x - 300, y: B.y - 200, width: 600, height: 400, rx: 26, fill: '#7a8190', stroke: '#454b57', 'stroke-width': 6 }, g);
      }
      mk('circle', { cx: B.x, cy: B.y, r: rr * 1.25, fill: R.type === 'well' ? '#555b67' : '#8f96a3', stroke: '#454b57', 'stroke-width': 4 }, g);
      st.head = mk('polygon', { points: hexPts(B.x, B.y, rr, 0), fill: R.type === 'stud' ? '#c9a95a' : '#c5cad3', stroke: '#4b515d', 'stroke-width': 5 }, g);
      if (R.type === 'tight') st.rust = mk('polygon', { points: hexPts(B.x, B.y, rr, 0), fill: 'url(#socketrust)' }, g);
      if (R.type === 'stud') { mk('circle', { cx: B.x, cy: B.y, r: f * 0.32, fill: '#9aa0ad', stroke: '#5c6270', 'stroke-width': 3 }, g); for (var i = 0; i < 3; i++) mk('circle', { cx: B.x, cy: B.y, r: f * 0.32 - 6 - i * 6, fill: 'none', stroke: '#7d8390', 'stroke-width': 2 }, g); }
      else { mk('circle', { cx: B.x, cy: B.y, r: rr * 0.55, fill: 'none', stroke: '#a7adb8', 'stroke-width': 3 }, g); }
      st.topStack = mk('g', {}, g);
    }
    function drawSide() {
      var g = st.side, R = st.rounds[st.r], fw = R.mm * PS * 1.155, cx = SV.cx, base = SV.base;
      g.innerHTML = '';
      var surf = R.type === 'well' ? 190 : base;
      if (R.type === 'well') {
        var hw = outerMM(R.mm) * PS / 2 + 28;
        mk('path', { d: 'M' + (SV.x + 10) + ',' + surf + ' H' + (cx - hw) + ' V' + base + ' H' + (cx + hw) + ' V' + surf + ' H' + (SV.x + SV.w - 10) + ' V580 H' + (SV.x + 10) + ' Z', fill: '#7a8190', stroke: '#454b57', 'stroke-width': 5 }, g);
        mk('text', { x: SV.x + 30, y: surf - 16, class: 'socket-hd', style: 'font-size:22px' }, g).textContent = 'engine';
      } else mk('rect', { x: SV.x + 10, y: base, width: SV.w - 20, height: 110, fill: '#7a8190', stroke: '#454b57', 'stroke-width': 5 }, g);
      var hh = R.mm * PS * 0.65;
      mk('rect', { x: cx - fw * 0.62, y: base - 8, width: fw * 1.24, height: 8, fill: '#8f96a3' }, g);
      mk('rect', { x: cx - fw / 2, y: base - 8 - hh, width: fw, height: hh, fill: R.type === 'stud' ? '#c9a95a' : '#c5cad3', stroke: '#4b515d', 'stroke-width': 4 }, g);
      mk('line', { x1: cx - fw / 6, y1: base - 8 - hh, x2: cx - fw / 6, y2: base - 8, stroke: '#4b515d', 'stroke-width': 2 }, g);
      mk('line', { x1: cx + fw / 6, y1: base - 8 - hh, x2: cx + fw / 6, y2: base - 8, stroke: '#4b515d', 'stroke-width': 2 }, g);
      if (R.type === 'tight') mk('rect', { x: cx - fw / 2, y: base - 8 - hh, width: fw, height: hh, fill: 'url(#socketrust)' }, g);
      st.headTop = base - 8 - hh;
      if (R.type === 'stud') {
        var sw = R.mm * PS * 0.62, sh = 46 * PS;
        mk('rect', { x: cx - sw / 2, y: base - 8 - hh - sh, width: sw, height: sh, fill: '#a7adb8', stroke: '#5c6270', 'stroke-width': 3 }, g);
        for (var y = base - 8 - hh - sh + 8; y < base - 8 - hh; y += 10) mk('line', { x1: cx - sw / 2, y1: y, x2: cx + sw / 2, y2: y + 5, stroke: '#7d8390', 'stroke-width': 2 }, g);
        st.studTop = base - 8 - hh - sh;
        mk('text', { x: cx + sw / 2 + 14, y: st.studTop + 40, class: 'socket-hd', style: 'font-size:22px' }, g).textContent = '← long stud';
      }
      if (R.type === 'tight') mk('text', { x: cx + fw / 2 + 16, y: st.headTop + 20, class: 'socket-hd', style: 'font-size:22px;fill:#8b3a1a' }, g).textContent = '← rusty, tight';
      st.sideStack = mk('g', {}, g);
      drawSideStack();
    }
    function drawSideStack(bump) {
      var g = st.sideStack, R = st.rounds[st.r], cx = SV.cx; g.innerHTML = '';
      if (!st.seated) return;
      var s = st.seated, ow = outerMM(s.mm) * PS, h = (s.deep ? 62 : 26) * PS, bottom = st.headTop + R.mm * PS * 0.65 - 4;
      if (R.type === 'stud' && !s.deep) bottom = st.studTop + 4; /* never happens once seated, kept for safety */
      var top = bottom - h;
      mk('rect', { x: cx - ow / 2, y: top, width: ow, height: h, rx: 6, fill: 'url(#socketmetal)', stroke: '#4b515d', 'stroke-width': 3 }, g);
      mk('rect', { x: cx - ow / 2, y: top, width: ow, height: 16, fill: '#7d8390', opacity: 0.5 }, g);
      mk('text', { x: cx, y: top + h / 2 + 9, 'text-anchor': 'middle', class: 'socket-lbl' }, g).textContent = s.label;
      var y = top;
      if (st.ext) {
        var eh = 40 * PS;
        mk('rect', { x: cx - 12, y: y - eh, width: 24, height: eh, fill: 'url(#socketmetal)', stroke: '#4b515d', 'stroke-width': 3 }, g);
        mk('rect', { x: cx - 22, y: y - eh, width: 44, height: 34, rx: 6, fill: 'url(#socketmetal)', stroke: '#4b515d', 'stroke-width': 3 }, g);
        y -= eh;
      }
      if (st.ratchet || bump) {
        var ry = bump ? bump : y - 46;
        mk('rect', { x: cx - 50, y: ry, width: 100, height: 46, rx: 18, fill: 'url(#socketmetal)', stroke: '#4b515d', 'stroke-width': 3 }, g);
        mk('rect', { x: cx + 40, y: ry + 10, width: 260, height: 26, rx: 10, fill: '#c3c8d1', stroke: '#4b515d', 'stroke-width': 3 }, g);
        mk('rect', { x: cx + 180, y: ry + 6, width: 140, height: 34, rx: 14, fill: '#c0262d', stroke: '#4b515d', 'stroke-width': 3 }, g);
      }
    }
    function sockTop(g, s, x, y, alpha) {
      var o = outerMM(s.mm) * PX / 2, rr = s.mm * PX / Math.sqrt(3);
      var sg = mk('g', { class: 'socket-ghost', transform: 'translate(' + x + ',' + y + ')', opacity: alpha || 1 }, g);
      mk('circle', { cx: 0, cy: 0, r: o, fill: 'url(#socketring)', stroke: '#4b515d', 'stroke-width': 4 }, sg);
      mk('polygon', { points: hexPts(0, 0, rr, 0), fill: '#20232c' }, sg);
      if (s.pts === 12) mk('polygon', { points: hexPts(0, 0, rr, Math.PI / 6), fill: '#20232c' }, sg);
      mk('text', { x: 0, y: -o + 30, 'text-anchor': 'middle', class: 'socket-lbl', style: 'font-size:22px' }, sg).textContent = s.label;
      return sg;
    }

    /* ---------- the rail ---------- */
    function drawRail() {
      var g = st.rail; g.innerHTML = '';
      mk('rect', { x: 20, y: 620, width: 1560, height: 365, rx: 18, fill: '#2b3040' }, g);
      mk('text', { x: 44, y: 662, class: 'socket-tag' }, g).textContent = 'METRIC (mm)';
      mk('text', { x: 1088, y: 662, class: 'socket-tag' }, g).textContent = 'SAE (inch)';
      mk('text', { x: 1556, y: 662, 'text-anchor': 'end', class: 'socket-tag', style: 'font-size:22px' }, g).textContent = (opt.pts + '-point · ' + (opt.deep ? 'deep' : 'shallow'));
      mk('rect', { x: 40, y: 948, width: 1000, height: 18, rx: 6, fill: '#c0262d' }, g);
      mk('rect', { x: 1084, y: 948, width: 476, height: 18, rx: 6, fill: '#2a62c9' }, g);
      var list = METRIC.map(function (m) { return { sys: 'mm', label: String(m), mm: m }; });
      var xs = 54; list.forEach(function (s) { xs = railItem(g, s, xs) + 13; });
      xs = 1098; SAE.forEach(function (a) { xs = railItem(g, { sys: 'in', label: a[0], mm: a[1] }, xs) + 18; });
    }
    function railItem(g, s, x) {
      s.pts = opt.pts; s.deep = opt.deep;
      var w = outerMM(s.mm) * PR, h = opt.deep ? 230 : 120, base = 948;
      var it = mk('g', { class: 'socket-item', tabindex: 0, role: 'button', 'aria-label': sname(s) + ' socket' }, g);
      mk('rect', { x: x + w / 2 - 10, y: base - 8, width: 20, height: 12, fill: '#20232c' }, it);
      mk('rect', { x: x, y: base - h - 8, width: w, height: h, rx: 6, fill: 'url(#socketmetal)', stroke: '#4b515d', 'stroke-width': 3, class: 'socket-body' }, it);
      mk('rect', { x: x, y: base - h - 8, width: w, height: 12, fill: '#20232c', opacity: 0.45 }, it);
      if (opt.pts === 12) mk('text', { x: x + w / 2, y: base - h + 26, 'text-anchor': 'middle', style: 'font:700 16px system-ui,sans-serif;fill:#3a3f55' }, it).textContent = '12pt';
      mk('text', { x: x + w / 2, y: base - 8 - h / 2 + 9, 'text-anchor': 'middle', class: 'socket-lbl', style: 'font-size:' + (w < 70 ? 20 : 24) + 'px' }, it).textContent = s.label;
      dragSocket(it, s);
      it.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (st.phase === 'size' && !st.busy) judgeSize(s); } });
      return x + w;
    }
    function dragSocket(it, s) {
      var ghost = null;
      it.addEventListener('pointerdown', function (ev) {
        if (st.phase !== 'size' || st.busy) return;
        ev.preventDefault(); F.audio();
        var p = toSvg(ev); ghost = sockTop(st.fx, s, p.x, p.y, 0.86); ghost.sx = p.x; ghost.sy = p.y;
        it.setPointerCapture(ev.pointerId); svg.classList.add('dragging');
      });
      it.addEventListener('pointermove', function (ev) { if (!ghost) return; var p = toSvg(ev); ghost.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ')'); ghost.lastX = p.x; ghost.lastY = p.y; });
      function up() {
        if (!ghost) return; var gx = ghost.lastX, gy = ghost.lastY, tap = gx === undefined || Math.hypot(gx - ghost.sx, gy - ghost.sy) < 12; ghost.remove(); ghost = null; svg.classList.remove('dragging');
        /* a tap (no real movement) tries this socket, the same as Enter */
        if (tap) return judgeSize(s);
        if (gx !== undefined && Math.hypot(gx - B.x, gy - B.y) < 150) judgeSize(s);
      }
      it.addEventListener('pointerup', up); it.addEventListener('pointercancel', up);
    }

    /* ---------- step 1: the size ---------- */
    function roundBolt(cb) {
      var R = st.rounds[st.r], rr = R.mm * PX / Math.sqrt(3);
      var rp = mk('path', { d: roundPath(B.x, B.y, rr), fill: '#b9a993', stroke: '#6a5a44', 'stroke-width': 5 }, st.top);
      st.head.setAttribute('opacity', 0); if (st.rust) st.rust.setAttribute('opacity', 0);
      for (var i = 0; i < 16; i++) {
        var a = rnd(0, Math.PI * 2), d = rnd(60, 180), s = mk('rect', { x: B.x + Math.cos(a) * rr, y: B.y + Math.sin(a) * rr, width: rnd(5, 11), height: 3, fill: i % 2 ? '#e3e7ee' : '#9aa0ad' }, st.fx);
        if (!RM) s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 60) + 'px)', opacity: 0 }], { duration: rnd(500, 900), fill: 'forwards' });
        (function (s) { setTimeout(function () { s.remove(); }, 950); })(s);
      }
      F.noise(0.5, 0.3, 5000);
      setTimeout(function () { rp.remove(); st.head.setAttribute('opacity', 1); if (st.rust) st.rust.setAttribute('opacity', 1); if (cb) cb(); }, 2200);
    }
    function judgeSize(s) {
      var R = st.rounds[st.r], d = s.mm - R.mm, cross = s.sys !== R.sys;
      st.busy = true; measureBtn.disabled = true;
      var gh = sockTop(st.fx, s, B.x, B.y - 30, 0.9);
      function clear() { gh.remove(); st.busy = false; measureBtn.disabled = false; }
      if (d < -0.02) {
        F.tone(260, 0.08, 0.2, 'square');
        if (!RM) gh.animate([{ transform: 'translate(' + B.x + 'px,' + (B.y - 30) + 'px)' }, { transform: 'translate(' + B.x + 'px,' + (B.y - 4) + 'px)', offset: 0.3 }, { transform: 'translate(' + B.x + 'px,' + (B.y - 120) + 'px)', offset: 0.6 }, { transform: 'translate(' + B.x + 'px,' + (B.y - 60) + 'px)' }], { duration: 700, fill: 'forwards' });
        pop(B.x, B.y - 210, 'WON’T FIT');
        setTimeout(clear, 800);
        if (cross && d > -1) {
          st.mistakes++; showStats(); log('Tried ' + sname(s) + ' on a ' + boltName(R) + ' bolt (wrong system)');
          return say('<b>✗ Won’t go on: ' + sname(s) + ' is a hair too small.</b> ' + mixWhy(s, R) + ' <div class="rightans">This bolt is ' + (R.sys === 'mm' ? 'metric' : 'SAE') + '. Try the ' + (R.sys === 'mm' ? 'metric' : 'SAE') + ' sockets.</div>',
            'Won’t go on. ' + sname(s) + ' is a hair too small. ' + mixWhy(s, R) + ' This bolt is ' + (R.sys === 'mm' ? 'metric' : 'S A E') + '.', 'bad');
        }
        return say('<b>Too small.</b> The ' + sname(s) + ' socket won’t go over the bolt head. <div class="rightans">Try a bigger one. Tip: hold the socket over the bolt and compare before you let go, or measure it.</div>',
          'Too small. The ' + sname(s) + ' socket won’t go over the bolt head. Try a bigger one.', 'bad');
      }
      if (d > 0.02) {
        st.mistakes++; showStats();
        gh.setAttribute('transform', 'translate(' + B.x + ',' + B.y + ')');
        if (!RM) gh.animate([{ transform: 'translate(' + B.x + 'px,' + B.y + 'px) rotate(0deg)' }, { transform: 'translate(' + (B.x + 6) + 'px,' + (B.y - 4) + 'px) rotate(-40deg)', offset: 0.3 }, { transform: 'translate(' + (B.x - 6) + 'px,' + (B.y + 4) + 'px) rotate(-120deg)', offset: 0.7 }, { transform: 'translate(' + B.x + 'px,' + B.y + 'px) rotate(-200deg)' }], { duration: 1200, easing: 'ease-in-out' });
        setTimeout(function () { gh.setAttribute('opacity', 0.25); roundBolt(); pop(B.x, B.y - 210, 'ROUNDED!'); }, 1100);
        setTimeout(clear, 3300);
        if (cross && d < 1) {
          log('Used ' + sname(s) + ' on a ' + boltName(R) + ' bolt (wrong system)');
          return say('<b>✗ Almost fits, but metric and SAE don’t mix.</b> ' + mixWhy(s, R) + ' A loose socket slips and rounds off the corners of the bolt. In real life the bolt is now damaged. <div class="rightans">This bolt is ' + (R.sys === 'mm' ? 'metric: use the metric (mm) sockets.' : 'SAE: use the inch sockets.') + ' Here’s a fresh bolt.</div>',
            'Almost fits, but metric and S A E don’t mix. ' + mixWhy(s, R) + ' A loose socket slips and rounds off the corners. This bolt is ' + (R.sys === 'mm' ? 'metric.' : 'S A E.'), 'bad');
        }
        log('Used ' + sname(s) + ': too big');
        return say('<b>✗ Too big.</b> The ' + sname(s) + ' socket spins loose and rounds off the bolt’s corners. A rounded bolt is very hard to get off. <div class="rightans">Try a smaller one. The right socket slides on snug, with no wiggle. Here’s a fresh bolt.</div>',
          'Too big. The socket spins loose and rounds off the bolt’s corners. Try a smaller one. The right socket slides on snug.', 'bad');
      }
      /* right size */
      if (R.type === 'stud' && !s.deep) {
        st.mistakes++; showStats(); log('Shallow socket on a nut on a long stud');
        gh.remove(); sideBump(s);
        setStep('Tap Deep above the picture, then drag (or tap) the socket again.');
        nextOn([box.querySelector('.socket-depth button[data-v="1"]')]);
        return say('<b>✗ Right size, but it can’t reach the nut.</b> The stud sticks up through the nut, so a shallow socket hits the end of the stud and never reaches the nut. <div class="rightans">Switch to <b>Deep</b> above the picture and drag the ' + sname(s) + ' socket again.</div>',
          'Right size, but it can’t reach the nut. The stud sticks up, so a shallow socket hits the end of the stud. Switch to deep and try again.', 'bad');
      }
      gh.remove(); st.busy = false;
      st.seated = { sys: s.sys, label: s.label, mm: s.mm, pts: s.pts, deep: s.deep };
      sfx.clip(); F.tone(1200, 0.06, 0.12, 'square');
      sockTop(st.topStack, st.seated, B.x, B.y, 1);
      drawSideStack(); pop(B.x, B.y - 200, 'CLICK!', true);
      var extra = s.deep && R.type !== 'stud' ? ' (A deep socket works here too. You only NEED deep when a stud sticks up.)' : '';
      say('<b>✓ ' + sname(s) + ' fits snug.</b> The size is the distance across the flats of the bolt head: ' + flatsTxt(R) + '.' + ui.esc(extra) + ' <div class="rightans">Now put the socket on a handle.</div>',
        sname(s) + ' fits snug. The size is the distance across the flats of the bolt head. ' + extra + ' Now put the socket on a handle.', 'good');
      drivePhase();
    }
    function boltName(R) { return R.sys === 'mm' ? R.label + ' mm' : R.label + ' inch'; }
    function flatsTxt(R) { return R.sys === 'mm' ? R.label + ' mm' : R.label + ' inch (' + R.mm.toFixed(1) + ' mm)'; }
    function mixWhy(s, R) {
      var a = s.sys === 'mm' ? s.label + ' mm' : s.label + ' inch (' + s.mm.toFixed(1) + ' mm)', b = R.sys === 'mm' ? R.label + ' mm' : R.label + ' inch (' + R.mm.toFixed(1) + ' mm)';
      return 'You used ' + a + ' on a ' + b + ' bolt. Close is not the same. Metric (mm) and SAE (inch) sizes don’t mix.';
    }
    function sideBump(s) {
      var g = st.sideStack, cx = SV.cx, ow = outerMM(s.mm) * PS, h = 26 * PS, bottom = st.studTop + 4, top = bottom - h;
      var r = mk('rect', { x: cx - ow / 2, y: top, width: ow, height: h, rx: 6, fill: 'url(#socketmetal)', stroke: '#c0262d', 'stroke-width': 5 }, g);
      var t = mk('text', { x: cx, y: top + h / 2 + 9, 'text-anchor': 'middle', class: 'socket-lbl' }, g); t.textContent = s.label;
      var gap = mk('text', { x: cx - ow / 2 - 14, y: st.headTop - 30, 'text-anchor': 'end', class: 'socket-hd', style: 'font-size:22px;fill:#c0262d' }, g); gap.textContent = 'gap! →';
      F.tone(300, 0.1, 0.2, 'square'); pop(B.x, B.y - 200, 'CLUNK');
      setTimeout(function () { r.remove(); t.remove(); gap.remove(); st.busy = false; measureBtn.disabled = false; }, 2600);
    }
    function log(t) { st.log.push(t); }

    /* ---------- measuring ---------- */
    measureBtn.onclick = function () {
      if (!st || st.phase !== 'size' || st.busy) return;
      var R = st.rounds[st.r], f = R.mm * PX, g = mk('g', {}, st.fx);
      var y1 = B.y - f / 2, y2 = B.y + f / 2, rr = f / Math.sqrt(3), x = B.x - rr - 70, jw = B.x + 40 - x;
      mk('rect', { x: x - 20, y: y1 - 150, width: 40, height: f + 300, rx: 6, fill: '#c3c8d1', stroke: '#4b515d', 'stroke-width': 3, opacity: 0.95 }, g);
      mk('rect', { x: x, y: y1 - 22, width: jw, height: 22, fill: '#e3e7ee', stroke: '#4b515d', 'stroke-width': 3 }, g);
      mk('rect', { x: x, y: y2, width: jw, height: 22, fill: '#e3e7ee', stroke: '#4b515d', 'stroke-width': 3 }, g);
      mk('line', { x1: B.x - rr - 40, y1: y1, x2: B.x + rr + 40, y2: y1, stroke: '#ffe14d', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g);
      mk('line', { x1: B.x - rr - 40, y1: y2, x2: B.x + rr + 40, y2: y2, stroke: '#ffe14d', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, g);
      mk('rect', { x: B.x + rr + 50, y: B.y - 34, width: 280, height: 68, rx: 10, fill: '#1c2030' }, g);
      mk('text', { x: B.x + rr + 190, y: B.y + 13, 'text-anchor': 'middle', style: 'font:800 36px ui-monospace,Menlo,monospace;fill:#7dffa8' }, g).textContent = R.sys === 'mm' ? R.label + ' mm' : R.mm.toFixed(1) + ' mm';
      mk('text', { x: B.x + rr + 190, y: B.y + 70, 'text-anchor': 'middle', class: 'socket-tag', style: 'font-size:22px' }, g).textContent = 'across the flats';
      if (!RM) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      sfx.click(); st.measured = true;
      var txt = R.sys === 'mm' ? 'The caliper reads ' + R.label + ' mm across the flats. That is a metric bolt: use the ' + R.label + ' mm socket.' :
        'The caliper reads ' + R.mm.toFixed(1) + ' mm. That is not a metric size: it is ' + R.label + ' inch. Use the SAE ' + R.label + ' socket.';
      say('<b>📏 Measured across the flats</b> (the flat sides, not the corners). ' + ui.esc(txt), 'Measured across the flats. ' + txt, '');
      setTimeout(function () { g.remove(); }, 4200);
    };

    /* ---------- step 2: ratchet and extension ---------- */
    var TOOLS = { ratchet: { w: 520, h: 520 * 149 / 640, home: [560, 800] }, extension: { w: 380, h: 380 * 131 / 640, home: [1180, 800] } };
    function drivePhase() {
      st.phase = 'drive'; measureBtn.disabled = true;
      var R = st.rounds[st.r], g = st.rail; g.innerHTML = '';
      mk('rect', { x: 20, y: 620, width: 1560, height: 365, rx: 18, fill: '#2b3040' }, g);
      mk('text', { x: 44, y: 662, class: 'socket-tag' }, g).textContent = 'HANDLES: drag (or tap) one onto the socket';
      Object.keys(TOOLS).forEach(function (k) {
        if (k === 'extension' && st.ext) return;
        var T = TOOLS[k], it = mk('g', { class: 'socket-tool', tabindex: 0, role: 'button', 'aria-label': k === 'ratchet' ? 'Ratchet' : 'Extension' }, g);
        mk('image', { href: 'img/tools/tool-' + k + '.png', x: -T.w / 2, y: -T.h / 2, width: T.w, height: T.h }, it);
        mk('text', { x: 0, y: T.h / 2 + 50, 'text-anchor': 'middle', class: 'socket-tag' }, it).textContent = k === 'ratchet' ? 'Ratchet' : 'Extension';
        it.setAttribute('transform', 'translate(' + T.home[0] + ',' + T.home[1] + ')');
        dragTool(it, k);
        it.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); dropTool(k, it); } });
      });
      if (st.ext) setStep('Drag (or tap) the ratchet onto the extension.');
      else setStep(R.type === 'well' ? 'Deep hole: drag (or tap) the handle parts on, in the right order.' : 'Drag (or tap) the ratchet onto the socket.');
      nextOn(st.rail.querySelectorAll('.socket-tool'));
    }
    function dragTool(it, k) {
      var grab = null, T = TOOLS[k], pos = T.home.slice();
      it.addEventListener('pointerdown', function (ev) {
        if (st.phase !== 'drive' || st.busy) return;
        ev.preventDefault(); F.audio(); var p = toSvg(ev); grab = [p.x - pos[0], p.y - pos[1]];
        svg.appendChild(it); it.setPointerCapture(ev.pointerId); it.classList.add('drag');
        st.topStack.classList.add('cc-next');
      });
      it.addEventListener('pointermove', function (ev) { if (!grab) return; var p = toSvg(ev); pos = [p.x - grab[0], p.y - grab[1]]; it.setAttribute('transform', 'translate(' + pos[0] + ',' + pos[1] + ')'); });
      function up() {
        if (!grab) return; grab = null; it.classList.remove('drag'); st.topStack.classList.remove('cc-next');
        /* a tap (no real movement) puts this handle on, the same as Enter */
        if (Math.hypot(pos[0] - T.home[0], pos[1] - T.home[1]) < 12) return dropTool(k, it);
        var headX = pos[0] - (k === 'ratchet' ? T.w * 0.4 : T.w * 0.42);
        var onTop = Math.hypot(headX - B.x, pos[1] - B.y) < 200 || Math.hypot(pos[0] - B.x, pos[1] - B.y) < 220;
        var onSide = pos[0] > SV.x && pos[1] < 600;
        if (onTop || onSide) dropTool(k, it); else { pos = T.home.slice(); it.setAttribute('transform', 'translate(' + pos[0] + ',' + pos[1] + ')'); st.rail.appendChild(it); }
      }
      it.addEventListener('pointerup', up); it.addEventListener('pointercancel', up);
    }
    function dropTool(k, it) {
      var R = st.rounds[st.r];
      if (k === 'extension') {
        st.ext = true; sfx.clip(); drawSideStack(); it.remove();
        var e = mk('circle', { cx: B.x, cy: B.y, r: 30, fill: 'url(#socketring)', stroke: '#4b515d', 'stroke-width': 3 }, st.topStack);
        mk('rect', { x: B.x - 9, y: B.y - 9, width: 18, height: 18, fill: '#4b515d' }, st.topStack);
        setStep('Drag (or tap) the ratchet onto the extension.'); nextOn(st.rail.querySelectorAll('.socket-tool'));
        if (R.type === 'well') return say('<b>✓ Extension on.</b> It goes between the socket and the ratchet, so the ratchet can reach. <div class="rightans">Now the ratchet.</div>', 'Extension on. It goes between the socket and the ratchet. Now the ratchet.', 'good');
        return say('You didn’t need an extension here (the bolt isn’t deep), but it works. <div class="rightans">Now the ratchet.</div>', 'You didn’t need an extension here, but it works. Now the ratchet.', '');
      }
      if (R.type === 'well' && !st.ext) {
        st.mistakes++; showStats(); log('Ratchet without an extension on a deep bolt');
        st.busy = true; it.remove(); nextOn([]);
        setStep('Watch: the ratchet can’t reach. Read why below.');
        var holeTop = 190 - 46;
        drawSideStack(holeTop); F.tone(160, 0.2, 0.25, 'square'); pop(SV.cx, 140, 'CLUNK');
        if (!RM) st.sideStack.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-8px,0)' }, { transform: 'translate(8px,0)' }, { transform: 'translate(0,0)' }], { duration: 300, iterations: 2 });
        setTimeout(function () { st.busy = false; drawSideStack(); drivePhase(); }, 2200);
        return say('<b>✗ The ratchet can’t reach.</b> Its head and handle hit the engine at the top of the hole, way above the socket. <div class="rightans">Put an <b>extension</b> on the socket first, then the ratchet on the extension.</div>',
          'The ratchet can’t reach. Its head hits the engine at the top of the hole. Put an extension on the socket first, then the ratchet.', 'bad');
      }
      st.ratchet = true; sfx.clip(); it.remove(); drawSideStack();
      turnPhase();
    }

    /* ---------- step 3: turn it ---------- */
    function turnPhase() {
      st.phase = 'turn';
      var g = st.rail; g.innerHTML = '';
      mk('rect', { x: 20, y: 620, width: 1560, height: 365, rx: 18, fill: '#2b3040' }, g);
      mk('text', { x: 800, y: 760, 'text-anchor': 'middle', class: 'socket-tag', style: 'font-size:38px' }, g).textContent = 'Drag the ratchet handle around the bolt (or tap ↺ ↻).';
      mk('text', { x: 800, y: 830, 'text-anchor': 'middle', class: 'socket-tag', style: 'font-size:30px;fill:#ffe14d' }, g).textContent = 'Righty tighty, lefty loosey.';
      var T = TOOLS.ratchet;
      st.wrench = mk('g', { class: 'socket-turn' }, st.top);
      st.wrenchImg = mk('image', { href: 'img/tools/tool-ratchet.png', x: B.x - T.w * 0.1, y: B.y - T.h / 2, width: T.w, height: T.h }, st.wrench);
      mk('circle', { cx: B.x, cy: B.y, r: 34, fill: 'transparent' }, st.wrench);
      st.arrow = mk('path', { d: 'M ' + (B.x + 250) + ',' + (B.y - 60) + ' A 260 260 0 0 0 ' + (B.x + 60) + ',' + (B.y - 250), class: 'socket-arrow' }, st.top);
      mk('path', { d: 'M ' + (B.x + 60) + ',' + (B.y - 250) + ' l 34,-24 l -4,44 z', fill: '#ffcf33' }, st.top);
      setRot(0);
      say('<b>Loosen it:</b> drag the red handle <b>counter-clockwise</b> (up and to the left). <div class="rightans">Pull the handle; don’t push. If it slips, your knuckles move away from sharp parts.</div>',
        'Loosen it: drag the red handle counter-clockwise, up and to the left. Pull the handle, don’t push.', '');
      setStep('Drag the red handle counter-clockwise (up and left), or tap ↺.');
      nextOn([st.wrench]);
      var last = null;
      st.wrench.addEventListener('pointerdown', function (ev) { if (st.phase !== 'turn' || st.busy) return; ev.preventDefault(); F.audio(); st.wrench.setPointerCapture(ev.pointerId); var p = toSvg(ev); last = Math.atan2(p.y - B.y, p.x - B.x); });
      st.wrench.addEventListener('pointermove', function (ev) {
        if (last === null || st.phase !== 'turn' || st.busy) return;
        var p = toSvg(ev), a = Math.atan2(p.y - B.y, p.x - B.x), d = a - last;
        if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        last = a; turn(d * 180 / Math.PI);
      });
      function up() { last = null; }
      st.wrench.setAttribute('tabindex', 0); st.wrench.setAttribute('role', 'slider'); st.wrench.setAttribute('aria-label', 'Ratchet handle. Left arrow turns counter-clockwise, right arrow turns clockwise.');
      st.wrench.addEventListener('keydown', function (e) { if (st.phase !== 'turn' || st.busy) return; if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-15); } else if (e.key === 'ArrowRight') { e.preventDefault(); turn(15); } });
      st.wrench.addEventListener('pointerup', up); st.wrench.addEventListener('pointercancel', up);
      /* turn buttons, for students who can't drag in a circle */
      [[-15, '↺', 'Turn counter-clockwise', 600], [15, '↻', 'Turn clockwise', 1000]].forEach(function (b) {
        var bt = mk('g', { class: 'socket-tbtn', tabindex: 0, role: 'button', 'aria-label': b[2] }, g);
        mk('rect', { x: b[3] - 110, y: 862, width: 220, height: 100, rx: 50, fill: '#ffcf33', stroke: '#7a5a00', 'stroke-width': 4 }, bt);
        mk('text', { x: b[3], y: 932, 'text-anchor': 'middle', style: 'font:900 64px system-ui,sans-serif;fill:#1c2030;pointer-events:none' }, bt).textContent = b[1];
        function go() { if (st.phase !== 'turn' || st.busy) return; F.audio(); turn(b[0]); }
        bt.addEventListener('click', go);
        bt.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      nextOn([st.wrench, g.querySelector('.socket-tbtn')]);
    }
    function setRot(a) { st.wrench.setAttribute('transform', 'rotate(' + a.toFixed(1) + ' ' + B.x + ' ' + B.y + ')'); }
    function turn(d) {
      var R = st.rounds[st.r];
      st.angle += d; setRot(st.angle);
      if (d > 0) { /* clockwise in screen space = tightening */
        if (st.angle > 25 && !st.wrongDir) {
          st.wrongDir = true; st.mistakes++; showStats(); log('Turned the wrong way (tightened)');
          F.tone(220, 0.12, 0.2, 'square');
          setStep('Wrong way! Drag it the other way: up and left (or tap ↺).');
          say('<b>✗ That way tightens it.</b> Clockwise = tighter. <div class="rightans">Righty tighty, lefty loosey: turn it <b>counter-clockwise</b> to loosen.</div>',
            'That way tightens it. Righty tighty, lefty loosey. Turn it counter-clockwise to loosen.', 'bad');
        }
        if (st.angle > 40) { st.angle = 40; setRot(40); }
        return;
      }
      if (Math.floor(-st.angle / 12) > Math.floor(-(st.angle - d) / 12)) sfx.click();
      if (R.type === 'tight' && st.seated.pts === 12 && st.angle < -20) return slip12();
      if (st.angle < -100 && st.phase === 'turn') {
        st.phase = 'loose'; sfx.clip(); F.tone(660, 0.12, 0.12, 'sine');
        st.arrow.remove();
        pop(B.x, B.y - 230, 'LOOSE!', true);
        var head = st.head;
        head.style.transformOrigin = B.x + 'px ' + B.y + 'px';
        if (!RM) head.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-120deg)' }], { duration: 800, fill: 'forwards' });
        roundDone();
      }
    }
    function slip12() {
      st.phase = 'slip'; st.mistakes++; showStats(); log('12-point socket on a rusty, tight bolt');
      F.noise(0.4, 0.35, 4000);
      st.wrench.remove(); st.topStack.innerHTML = ''; st.arrow.remove();
      nextOn([]); setStep('Watch: the socket slipped. Read why below.');
      roundBolt(function () {
        st.seated = null; st.ext = false; st.ratchet = false; drawSideStack();
        st.phase = 'size'; st.busy = false; measureBtn.disabled = false; drawRail(); setOpt('pts', 6); drawRail();
        setStep('Drag (or tap) the same size 6-point socket onto the bolt.');
        nextOn(st.rail.querySelectorAll('.socket-item'));
      });
      pop(B.x, B.y - 230, 'SLIPPED!');
      say('<b>✗ The 12-point socket slipped and rounded the bolt.</b> A 12-point socket only grips near the corners. On a rusty, tight bolt the corners give way. A <b>6-point</b> socket pushes on the flat sides, so it grips better and rounds off fewer bolts. <div class="rightans">Switch to <b>6-point</b> and use the same size. (Here’s a fresh bolt.)</div>',
        'The 12-point socket slipped and rounded the bolt. A 12-point socket only grips near the corners. A 6-point socket pushes on the flat sides, so it grips better. Switch to 6-point and use the same size.', 'bad');
    }
    function roundDone() {
      var R = st.rounds[st.r];
      var lesson = { plain: 'Right size, right system, snug fit.', stud: 'A nut on a long stud needs a deep socket.', well: 'A deep bolt needs an extension between the socket and the ratchet.', tight: 'On a tight bolt, a 6-point socket grips the flats and won’t round it off.' }[R.type];
      setStep(st.r === rounds - 1 ? 'Loose! Tap See my results below the picture.' : 'Loose! Tap Next bolt below the picture.');
      say('<b>✓ Loose! That was a ' + boltName(R) + ' bolt.</b> ' + ui.esc(lesson), 'Loose! That was a ' + boltName(R) + ' bolt. ' + lesson, 'good');
      var last = st.r === rounds - 1;
      act.innerHTML = '<button class="btn primary socket-next" type="button">' + (last ? 'See my results' : 'Next bolt →') + '</button>';
      nextOn([act.querySelector('.socket-next')]);
      act.querySelector('.socket-next').onclick = function () { ui.stopTalk(); st.r++; if (st.r >= rounds) done(); else startRound(); };
    }
    function done() {
      st.phase = 'done'; setStep('Read your results, or tap Do it again.');
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:socket', pct); if (!st.mistakes) ui.confetti();
      var recap = 'Size = the distance across the flats. Metric goes with metric, SAE with SAE. A 6-point socket grips better than a 12-point on a tight bolt. A nut on a long stud needs a deep socket. A bolt down in a hole needs an extension. Lefty loosey.';
      say('<b>🔧 All ' + rounds + ' bolts are loose!</b> Mistakes: ' + st.mistakes + '.' + (st.log.length ? '<ul style="margin:6px 0 0 18px;padding:0">' + st.log.map(function (l) { return '<li>' + ui.esc(l) + '</li>'; }).join('') + '</ul>' : '') + '<div class="rightans"><b>Remember:</b> ' + ui.esc(recap) + '</div>',
        'All ' + rounds + ' bolts are loose! Mistakes: ' + st.mistakes + '. Remember: ' + recap, 'good');
      act.innerHTML = '<button class="btn primary socket-again" type="button">Do it again</button>';
      act.querySelector('.socket-again').onclick = reset;
      nextOn([act.querySelector('.socket-again')]);
      showStats();
    }
    reset();
  };
})();
