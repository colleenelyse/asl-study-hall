/* asl.cool/carcare: Wipers and bulbs (2026-12-09).
   Part 1 (wipers): rain on the windshield; the worn blades streak, skip and chatter; tap the blade to see the cracked,
   stiff rubber; outside, lift the arm, press the release tab, slide the old blade off the hook, keep the bare arm lifted
   (letting it drop = cracked windshield), match the blade length to the manual, slide the new blade on until it clicks,
   lower the arm gently (letting go early = it slams down); then a clean sweep.
   Part 2 (bulbs): test the four lights (one headlight or one brake light is out, at random), read the bulb number in the
   owner's manual, pick that bulb (a wrong number won't fit), turn the socket a quarter turn counterclockwise, pull the
   bulb straight out, gloves (never bare fingers on halogen glass), new bulb in, turn clockwise, test before closing up.
   Bonus (not scored): LED replacements last longer.
   Facts: data1.js 'road' > "Other roadside problems" plus widely accepted basics. All art is drawn in code. */
(function () {
  window.CC = window.CC || {};
  CC.sims = CC.sims || {};
  CC.simList = CC.simList || [];
  CC.simList.push({ id: 'wipers', unit: 'road', icon: '🌧️', title: 'Wipers and bulbs', sub: 'Spot a worn wiper and a burned-out bulb, then replace them yourself.' });

  function css() {
    if (document.getElementById('wipers-css')) return;
    var s = document.createElement('style'); s.id = 'wipers-css';
    s.textContent =
      '.wipers-wrap{background:#10132a}' +
      '.sim .wipers-t{font-family:system-ui,sans-serif}' +
      '.sim .wipers-btn{cursor:pointer}.sim .wipers-btn:focus{outline:none}.sim .wipers-btn:focus .wipers-br{stroke:#fff;stroke-width:7}' +
      '.sim .wipers-btn:hover .wipers-br{stroke:#f5c537}' +
      '.wipers-pad{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:10px}.wipers-pad:empty{display:none}.wipers-pad button{min-width:64px;min-height:52px;font:800 20px system-ui,sans-serif;padding:10px 18px;border-radius:12px;border:3px solid var(--line);background:var(--card2);color:var(--ink);touch-action:manipulation;user-select:none;-webkit-user-select:none}' +
      '.sim .wipers-drag{cursor:grab}.sim .wipers-drag.on{cursor:grabbing}.sim .wipers-drag:focus{outline:none}';
    document.head.appendChild(s);
  }

  var GLASS = 'M150 40 L1450 40 L1570 610 L30 610 Z';
  var A0 = 8, A1 = 108; /* wiper rest and top angles (degrees, counterclockwise from pointing right) */
  /* outside view: the arm pivot, its length, and the two screen directions (along the glass, away from the glass) */
  var OP = [150, 860], OL = 700, OU = [0.995, -0.1], OV = [-0.22, -0.975], OKF = 0.85, PHI = 80;
  var SX = 1416, SY = 325; /* where the blade's clip sits in the close-up hook */
  var HOOK = 'M1080 270 L1440 270 A55 55 0 0 1 1440 380 L1350 380 L1350 352 L1440 352 A27 27 0 0 0 1440 298 L1080 298 Z';
  var LIGHTS = [
    { k: 'head', side: 'passenger', x: 200, y: 520 },
    { k: 'head', side: 'driver', x: 620, y: 520 },
    { k: 'brake', side: 'driver', x: 975, y: 515 },
    { k: 'brake', side: 'passenger', x: 1405, y: 515 }
  ];
  var BULB = {
    head: { num: 'H11', opts: ['H11', '9005', 'H7'], name: 'low-beam headlight', row: 0, place: 'Under the hood: the back of the headlight', lid: 'hood' },
    brake: { num: '7443', opts: ['7443', '3157', '1156'], name: 'brake light', row: 2, place: 'In the trunk: the back of the taillight', lid: 'trunk' }
  };
  var MANUAL = [['Headlight, low beam', 'H11', 'the low-beam headlight'], ['Headlight, high beam', '9005', 'the high-beam headlight'], ['Brake / tail light', '7443', 'the brake and tail light'], ['Front turn signal', '3157', 'the front turn signal'], ['License plate light', '168', 'the license plate light']];
  var BASE = { H11: 'h11', '9005': 'hb3', H7: 'h7', '7443': 'wedge', '3157': 'wedge2', '1156': 'bay' };

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function f1(v) { return Math.round(v * 10) / 10; }
  function pol(cx, cy, r, a) { var t = a * Math.PI / 180; return [f1(cx + r * Math.cos(t)), f1(cy - r * Math.sin(t))]; }
  function sector(cx, cy, r1, r2, a0, a1) {
    var p1 = pol(cx, cy, r2, a0), p2 = pol(cx, cy, r2, a1), p3 = pol(cx, cy, r1, a1), p4 = pol(cx, cy, r1, a0);
    return 'M' + p1.join(' ') + ' A' + r2 + ' ' + r2 + ' 0 0 0 ' + p2.join(' ') + ' L' + p3.join(' ') + ' A' + r1 + ' ' + r1 + ' 0 0 1 ' + p4.join(' ') + ' Z';
  }
  function arc(cx, cy, r, a0, a1, cw) { var p0 = pol(cx, cy, r, a0), p1 = pol(cx, cy, r, a1); return 'M' + p0.join(' ') + ' A' + r + ' ' + r + ' 0 0 ' + (cw ? 1 : 0) + ' ' + p1.join(' '); }
  function arrowHead(x, y, dx, dy, s) { var px = -dy, py = dx; return 'M' + f1(x + dx * s) + ' ' + f1(y + dy * s) + ' L' + f1(x + px * s * 0.7) + ' ' + f1(y + py * s * 0.7) + ' L' + f1(x - px * s * 0.7) + ' ' + f1(y - py * s * 0.7) + ' Z'; }

  CC.sims.wipers = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    box.innerHTML = '<div class="simbar"><div class="simstep wipers-step"></div><div class="simstats wipers-stats"></div></div>' +
      '<div class="simwrap wipers-wrap"><svg class="sim wipers-svg" viewBox="0 0 1600 1000" aria-label="Wipers and bulbs"></svg></div>' +
      '<div class="wipers-pad" role="group" aria-label="Turn buttons"></div><div class="simfb wipers-fb"></div><div class="actions wipers-act"></div>';
    var padEl = box.querySelector('.wipers-pad');
    var svg = box.querySelector('.wipers-svg'), wrap = box.querySelector('.wipers-wrap'), stepEl = box.querySelector('.wipers-step');
    var fb = box.querySelector('.wipers-fb'), act = box.querySelector('.wipers-act'), stats = box.querySelector('.wipers-stats');
    var st = { tok: 0 };

    /* ---------- helpers ---------- */
    function plain(s) {
      return String(s).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/✓|✗|↺|↻|→|←|🧤/g, '')
        .replace(/(\d+) in\b/g, '$1 inch').replace(/\s+/g, ' ').replace(/ ([.,:!?])/g, '$1').trim();
    }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function good(head, more) { say('<b>✓ ' + head + '</b> ' + (more || ''), 'good'); }
    function bad(head, why, right) { say('<b>✗ ' + head + '</b> ' + why + ' <div class="rightans">' + right + '</div>', 'bad'); }
    function setStep(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(plain(m)); }
    function nextOn(list) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (list || []).forEach(function (e) { if (e) e.classList.add('cc-next'); });
    }
    function step(m, list) { setStep(m); nextOn(list); }
    function showStats() { stats.innerHTML = '<span>Part ' + st.part + ' of 2: ' + (st.part === 1 ? 'Wipers' : 'Bulbs') + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function miss(key, log) { if (st.missed[key]) return; st.missed[key] = 1; st.mistakes++; st.log.push(log); showStats(); }
    function alive() { return document.body.contains(svg); }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function shake() { if (RM) return; wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    function anim(ms, fn, end) {
      var tok = st.tok, t0 = performance.now();
      if (RM) ms = Math.min(ms, 250);
      (function f(now) { if (!alive() || tok !== st.tok) return; var k = Math.max(0, Math.min(1, (now - t0) / ms)); fn(k); if (k < 1) requestAnimationFrame(f); else if (end) end(); })(t0);
    }
    function later(ms, fn) { var tok = st.tok; setTimeout(function () { if (alive() && tok === st.tok) fn(); }, RM ? Math.min(ms, 400) : ms); }
    function attrs(el, o) { for (var k in o) el.setAttribute(k, o[k]); }
    function txt(parent, x, y, s, o) {
      o = o || {};
      var t = mk('text', { x: x, y: y, 'text-anchor': o.anchor || 'middle', class: 'wipers-t' }, parent);
      t.setAttribute('style', 'font-size:' + (o.fs || 26) + 'px;fill:' + (o.fill || '#fff') + ';font-weight:' + (o.w || 800));
      t.textContent = s;
      if (o.max) fit(t, o.max);
      return t;
    }
    function fit(t, max) { var w = 0; try { w = t.getComputedTextLength(); } catch (e) {} if (w > max) { t.setAttribute('textLength', max); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } }
    /* a label on a dark rounded background, centered on x,y */
    function pill(parent, x, y, s, o) {
      o = o || {}; var fs = o.fs || 26, h = fs + 18;
      var g = mk('g', { 'pointer-events': 'none' }, parent);
      var r = mk('rect', { rx: h / 2, fill: o.bg || 'rgba(10,12,28,.88)', stroke: o.stroke || 'rgba(255,255,255,.3)', 'stroke-width': 2 }, g);
      var t = txt(g, x, y + fs * 0.35, s, { fs: fs, fill: o.fill || '#fff' });
      var w = 0; try { w = t.getComputedTextLength(); } catch (e) {} if (!w) w = s.length * fs * 0.56;
      w += 32;
      attrs(r, { x: x - w / 2, y: y - h / 2, width: w, height: h });
      return g;
    }
    function btn(parent, x, y, w, h, lines, fn, o) {
      o = o || {}; lines = [].concat(lines);
      var g = mk('g', { class: 'wipers-btn', tabindex: 0, role: 'button', 'aria-label': lines.join(' ') }, parent);
      mk('rect', { class: 'wipers-br', x: x, y: y, width: w, height: h, rx: 18, fill: o.primary ? '#f5c537' : '#262b55', stroke: o.primary ? '#7a5a00' : '#8f96d8', 'stroke-width': 4 }, g);
      var fs = o.fs || 30, lh = fs * 1.2, y0 = y + h / 2 - (lines.length - 1) * lh / 2 + fs * 0.35;
      lines.forEach(function (l, i) { txt(g, x + w / 2, y0 + i * lh, l, { fs: i ? Math.round(fs * 0.85) : fs, fill: o.primary ? '#1b1a08' : '#fff', max: w - 30, w: i ? 700 : 800 }); });
      function go(e) { if (e) e.preventDefault(); if (st.busy || !g.parentNode) return; F.audio(); sfx.click(); fn(g); }
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') go(e); });
      return g;
    }
    /* on-screen buttons for a drag (tap or click instead of dragging): list of [label, aria label, fn] */
    function pad(list) {
      padEl.innerHTML = '';
      (list || []).forEach(function (b) {
        var e = document.createElement('button'); e.type = 'button'; e.textContent = b[0]; e.setAttribute('aria-label', b[1]);
        e.addEventListener('click', function () { F.audio(); b[2](); }); padEl.appendChild(e);
      });
    }
    /* a tappable SVG group: tap or Enter */
    function tappable(g, fn) {
      g.addEventListener('click', function (e) { e.preventDefault(); if (st.busy) return; F.audio(); fn(); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (st.busy) return; F.audio(); fn(); } });
    }
    /* left-right drag: o = { ok(), no(), get(), set(dx), min, max, target, done(dx), fin() }. A tap (no drag) slides it all the way, like Enter. */
    function hdrag(g, o) {
      var on = false, x0 = 0, d0 = 0, moved = 0;
      g.addEventListener('pointerdown', function (ev) {
        if (st.busy) return;
        if (!o.ok()) { if (o.no) o.no(); return; }
        ev.preventDefault(); F.audio(); on = true; g.classList.add('on');
        try { g.setPointerCapture(ev.pointerId); } catch (e) {}
        x0 = toSvg(ev).x; d0 = o.get(); moved = 0;
      });
      g.addEventListener('pointermove', function (ev) {
        if (!on) return;
        var mx = toSvg(ev).x - x0; moved = Math.max(moved, Math.abs(mx));
        var dx = Math.max(o.min, Math.min(o.max, d0 + mx)); o.set(dx);
        if (o.done(dx)) { on = false; g.classList.remove('on'); o.fin(); }
      });
      function auto() {
        if (st.busy) return; if (!o.ok()) { if (o.no) o.no(); return; }
        st.busy = true; var a = o.get(), b = o.target;
        anim(600, function (k) { o.set(a + (b - a) * k); }, function () { st.busy = false; o.fin(); });
      }
      function up(ev) { if (!on) return; on = false; g.classList.remove('on'); if (ev.type === 'pointerup' && moved < 10) auto(); }
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
      g.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
        auto();
      });
    }
    function clear() {
      st.tok++; svg.innerHTML = ''; act.innerHTML = ''; pad(); st.busy = false;
      var d = mk('defs', {}, svg);
      d.innerHTML = '<linearGradient id="wpsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f7186"/><stop offset="1" stop-color="#9aabbd"/></linearGradient>' +
        '<linearGradient id="wpglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9c6dc"/><stop offset="1" stop-color="#d7e6f0"/></linearGradient>' +
        '<filter id="wpblur" filterUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1000"><feGaussianBlur stdDeviation="6"/></filter>' +
        '<radialGradient id="wphalo"><stop offset="0" stop-color="#fff8d0" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe680" stop-opacity=".5"/><stop offset="1" stop-color="#ffe680" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="wpred"><stop offset="0" stop-color="#ff7a7a" stop-opacity=".95"/><stop offset=".5" stop-color="#ff2020" stop-opacity=".45"/><stop offset="1" stop-color="#ff2020" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="wpclipg"><path d="' + GLASS + '"/></clipPath>' +
        '<clipPath id="wpmag"><circle cx="1130" cy="300" r="196"/></clipPath>';
    }

    /* =================== PART 1: WIPERS =================== */
    var drops = [], WIP = [];
    function inGlass(x, y) { if (y < 52 || y > 600) return false; var k = (y - 40) / 570; return x > 150 - 120 * k + 10 && x < 1450 + 120 * k - 10; }
    function addDrop() {
      for (var t = 0; t < 20; t++) {
        var x = rnd(40, 1560), y = rnd(52, 600);
        if (!inGlass(x, y)) continue;
        var r = rnd(4, 10), el = mk('ellipse', { cx: f1(x), cy: f1(y), rx: f1(r), ry: f1(r * 1.2), fill: 'rgba(215,232,250,.45)', stroke: 'rgba(255,255,255,.7)', 'stroke-width': 1.5 }, st.dropsL);
        drops.push({ x: x, y: y, el: el }); return;
      }
    }
    function drawWiper(w, parent, worn) {
      var g = mk('g', {}, parent);
      mk('line', { x1: 0, y1: 0, x2: w.L, y2: 0, stroke: '#121318', 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
      var bl = mk('g', {}, g);
      mk('line', { x1: w.r1, y1: 14, x2: w.r2, y2: 14, stroke: 'rgba(0,0,0,0.001)', 'stroke-width': 90 }, bl);
      mk('line', { x1: w.r1, y1: 12, x2: w.r2, y2: 12, stroke: '#0c0d11', 'stroke-width': 18, 'stroke-linecap': 'round' }, bl);
      mk('line', { x1: w.r1 + 6, y1: 24, x2: w.r2 - 6, y2: 24, stroke: worn ? '#7a7e87' : '#26282e', 'stroke-width': 7 }, bl);
      mk('rect', { x: w.L - 34, y: -6, width: 40, height: 26, rx: 6, fill: '#121318' }, g);
      w.g = g; w.bl = bl; setWiper(w, A0, 0);
    }
    function setWiper(w, a, wob) { w.a = a; w.g.setAttribute('transform', 'translate(' + w.px + ',' + w.py + ') rotate(' + f1(-a) + ')'); w.bl.setAttribute('transform', 'translate(0,' + f1(wob || 0) + ')'); }
    function wipe(w, a0, a1, worn) {
      var lo = Math.min(a0, a1) - 0.6, hi = Math.max(a0, a1) + 0.6;
      for (var i = drops.length - 1; i >= 0; i--) {
        var d = drops[i], dx = d.x - w.px, dy = w.py - d.y, r = Math.sqrt(dx * dx + dy * dy);
        if (r < w.r1 - 8 || r > w.r2 + 8) continue;
        var ang = Math.atan2(dy, dx) * 180 / Math.PI;
        if (ang < lo || ang > hi) continue;
        if (worn && (Math.abs(r - w.rb) < 30 || (ang > 44 && ang < 50) || (ang > 80 && ang < 85))) continue; /* the streak band and the skipped spots */
        d.el.remove(); drops.splice(i, 1);
      }
    }
    function sceneInside(fresh) {
      clear(); drops = [];
      var sc = mk('g', { 'clip-path': 'url(#wpclipg)' }, svg);
      mk('path', { d: GLASS, fill: 'url(#wpsky)' }, sc);
      [[180, 230, 120, 100], [330, 250, 90, 80], [1180, 220, 150, 110], [1360, 260, 100, 70]].forEach(function (b) { mk('rect', { x: b[0], y: b[1], width: b[2], height: b[3], fill: '#77849a', opacity: 0.7 }, sc); });
      mk('rect', { x: 0, y: 330, width: 1600, height: 300, fill: '#59625a' }, sc);
      mk('path', { d: 'M520 630 L1080 630 L860 330 L740 330 Z', fill: '#474d57' }, sc);
      for (var i = 0; i < 5; i++) { var hw = 2 + i * 1.5; mk('rect', { x: 800 - hw, y: 345 + i * 55, width: hw * 2, height: 22 + i * 6, fill: '#d9d4b0', opacity: 0.7 }, sc); }
      mk('rect', { x: 735, y: 380, width: 130, height: 70, rx: 12, fill: '#2f3440' }, sc);
      mk('circle', { cx: 752, cy: 425, r: 9, fill: '#ff4b4b' }, sc); mk('circle', { cx: 848, cy: 425, r: 9, fill: '#ff4b4b' }, sc);
      st.dropsL = mk('g', { 'clip-path': 'url(#wpclipg)', 'pointer-events': 'none' }, svg);
      st.smearL = mk('g', { 'clip-path': 'url(#wpclipg)', 'pointer-events': 'none' }, svg);
      var wl = mk('g', {}, svg);
      WIP = [{ px: 330, py: 622, r1: 110, r2: 560, L: 575, rb: 330 }, { px: 960, py: 622, r1: 100, r2: 490, L: 505, rb: 300 }];
      WIP.forEach(function (w) { drawWiper(w, wl, !fresh); });
      var b0 = WIP[0].bl; attrs(b0, { role: 'button', tabindex: 0, 'aria-label': 'Driver-side wiper blade', class: 'wipers-btn' });
      tappable(b0, function () { if (st.phase === 'inspect') inspect(); });
      /* roof, pillars, mirror, dashboard, steering wheel */
      mk('path', { d: 'M0 0 L1600 0 L1600 610 L1570 610 L1450 40 L150 40 L30 610 L0 610 Z', fill: '#15171d' }, svg);
      mk('rect', { x: 720, y: 30, width: 160, height: 64, rx: 14, fill: '#1d2027', stroke: '#0b0c10', 'stroke-width': 4 }, svg);
      mk('path', { d: 'M0 612 Q800 572 1600 612 L1600 1000 L0 1000 Z', fill: '#22252e' }, svg);
      mk('path', { d: 'M0 612 Q800 572 1600 612', fill: 'none', stroke: '#30343f', 'stroke-width': 8 }, svg);
      mk('path', { d: 'M230 700 Q420 640 610 700 L600 760 L240 760 Z', fill: '#1a1c23' }, svg);
      mk('circle', { cx: 420, cy: 940, r: 230, fill: 'none', stroke: '#131419', 'stroke-width': 46 }, svg);
      mk('path', { d: 'M420 940 L200 900 M420 940 L640 900', stroke: '#131419', 'stroke-width': 40 }, svg);
      mk('circle', { cx: 420, cy: 940, r: 80, fill: '#191b21' }, svg);
      /* the wiper switch (stalk) */
      var sw = st.sw = mk('g', { class: 'wipers-btn', tabindex: 0, role: 'button', 'aria-label': 'Wiper switch' }, svg);
      mk('rect', { x: 620, y: 700, width: 380, height: 180, fill: 'rgba(0,0,0,0.001)' }, sw);
      st.stalk = mk('g', {}, sw);
      mk('path', { d: 'M640 840 L900 800', stroke: '#2c3039', 'stroke-width': 26, 'stroke-linecap': 'round' }, st.stalk);
      mk('rect', { x: 880, y: 778, width: 84, height: 46, rx: 14, fill: '#3b404c', stroke: '#0e0f13', 'stroke-width': 3, transform: 'rotate(-9 922 801)' }, st.stalk);
      pill(sw, 800, 735, 'Wiper switch', { fs: 28 });
      st.ov = mk('g', {}, svg); st.ui = mk('g', {}, svg);
      tappable(sw, function () { if (st.phase !== 'switch') return; sfx.click(); st.stalk.setAttribute('transform', 'rotate(7 640 840)'); runWipers(fresh); });
      for (i = 0; i < 150; i++) addDrop();
      if (!RM) { var tok = st.tok, last = 0; (function rain(now) { if (!alive() || tok !== st.tok) return; if (now - last > 80 && drops.length < 230) { last = now; addDrop(); } requestAnimationFrame(rain); })(performance.now()); }
      st.phase = 'switch';
      step('Tap the wiper switch to turn on the wipers.', [sw]);
    }
    function sweep(worn, cycles, ms, done) {
      st.busy = true; var c = 0, last = [A0, A0], tick = 0, tok = st.tok;
      var chat = null;
      if (worn) { chat = mk('g', { 'pointer-events': 'none' }, st.ov); pill(chat, 0, 0, 'chatter-chatter', { fs: 26, bg: 'rgba(120,20,40,.9)' }); chat.setAttribute('opacity', 0); }
      (function one() {
        if (!alive() || tok !== st.tok) return;
        if (c >= cycles) { WIP.forEach(function (w) { setWiper(w, A0, 0); }); if (chat) chat.remove(); st.busy = false; if (RM) for (var n = 0; n < 50; n++) addDrop(); return done(); }
        c++; F.noise(ms / 1000, 0.03, 500);
        anim(ms, function (k) {
          var e = k < 0.5 ? (1 - Math.cos(Math.PI * k * 2)) / 2 : (1 - Math.cos(Math.PI * (1 - k) * 2)) / 2, a = A0 + (A1 - A0) * e;
          WIP.forEach(function (w, i) {
            var aa = a, wob = 0;
            if (worn && !RM) { aa += Math.sin(k * 90) * 1.6; wob = Math.sin(k * 260) * 7; }
            aa = Math.max(A0, Math.min(A1, aa));
            setWiper(w, aa, wob); wipe(w, last[i], aa, worn); last[i] = aa;
          });
          if (worn) {
            var now = performance.now();
            if (now - tick > 55) { tick = now; F.tone(95 + Math.random() * 40, 0.03, 0.05, 'square'); }
            var tp = pol(WIP[0].px, WIP[0].py, 470, WIP[0].a);
            chat.setAttribute('transform', 'translate(' + tp[0] + ',' + Math.max(80, tp[1] - 60) + ')'); chat.setAttribute('opacity', 1);
          }
        }, one);
      })();
    }
    function runWipers(fresh) {
      st.phase = 'run';
      step(fresh ? 'Watch the new blades.' : 'Watch the wipers.', []);
      sweep(!fresh, 2, 1500, function () {
        if (fresh) {
          good('Clean and clear!', 'The new blades wipe in one smooth, quiet pass: no streaks, no skips, no chatter.');
          var b = btn(st.ui, 1000, 790, 570, 100, 'Next: lights and bulbs →', function () { part2(); }, { primary: true });
          return step('Tap Next: lights and bulbs.', [b]);
        }
        var L = st.smearL;
        WIP.forEach(function (w) {
          mk('path', { d: arc(w.px, w.py, w.rb, A0, A1), fill: 'none', stroke: 'rgba(230,240,250,.35)', 'stroke-width': 54, filter: 'url(#wpblur)' }, L);
          mk('path', { d: arc(w.px, w.py, w.rb - 16, A0, A1), fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 3 }, L);
          mk('path', { d: arc(w.px, w.py, w.rb + 16, A0, A1), fill: 'none', stroke: 'rgba(255,255,255,.45)', 'stroke-width': 3 }, L);
          [47, 82].forEach(function (a) { var p = pol(w.px, w.py, w.r1, a), q = pol(w.px, w.py, w.r2, a); mk('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: 'rgba(230,240,250,.3)', 'stroke-width': 24, filter: 'url(#wpblur)' }, L); });
        });
        var sp = pol(330, 622, 330, 64), kp = pol(330, 622, 470, 82);
        pill(st.ov, sp[0] + 40, sp[1], 'Streak', { fs: 28 });
        pill(st.ov, kp[0] + 70, kp[1], 'Skipped spot', { fs: 28 });
        pill(st.ov, 1180, 460, 'You heard it chatter', { fs: 28 });
        say('<b>Look at the glass.</b> The blades left a <b>streak</b> and <b>skipped</b> spots, and they <b>chattered</b> (bounced and juddered). Those are signs of worn wipers.', '');
        st.phase = 'inspect';
        step('Tap the driver-side wiper blade to look at it up close.', [WIP[0].bl]);
      });
    }
    function inspect() {
      st.phase = 'ask'; st.ov.innerHTML = '';
      var bp = pol(330, 622, 420, A0), m = mk('g', { 'pointer-events': 'none' }, st.ov), i;
      mk('line', { x1: bp[0], y1: bp[1] - 14, x2: 1010, y2: 452, stroke: '#fff', 'stroke-width': 5, 'stroke-dasharray': '10 8' }, m);
      mk('circle', { cx: 1130, cy: 300, r: 196, fill: '#9fb3c6' }, m);
      var inner = mk('g', { 'clip-path': 'url(#wpmag)' }, m);
      mk('rect', { x: 900, y: 168, width: 460, height: 74, rx: 8, fill: '#16181d' }, inner);
      for (i = 0; i < 8; i++) mk('line', { x1: 930 + i * 55, y1: 180, x2: 930 + i * 55, y2: 230, stroke: '#2b2e36', 'stroke-width': 6 }, inner);
      var d = 'M900 240', x;
      for (x = 900; x <= 1360; x += 20) d += ' L' + x + ' ' + f1(330 + rnd(-6, 14) - (x > 1040 && x < 1090 ? 42 : 0) - (x > 1220 && x < 1250 ? 30 : 0));
      d += ' L1360 240 Z';
      mk('path', { d: d, fill: '#5b5e66', stroke: '#2a2c31', 'stroke-width': 3 }, inner);
      for (i = 0; i < 18; i++) {
        var cx = 915 + i * 25 + rnd(-6, 6), cd = 'M' + f1(cx) + ' 246', yy = 246;
        while (yy < 316) { yy += rnd(10, 18); cd += ' L' + f1(cx + rnd(-7, 7)) + ' ' + f1(yy); }
        mk('path', { d: cd, fill: 'none', stroke: '#16171b', 'stroke-width': 3.5 }, inner);
      }
      for (i = 0; i < 7; i++) mk('rect', { x: f1(rnd(910, 1320)), y: f1(rnd(260, 300)), width: f1(rnd(20, 50)), height: f1(rnd(8, 16)), fill: '#d8d8d0', opacity: 0.25 }, inner);
      mk('circle', { cx: 1130, cy: 300, r: 196, fill: 'none', stroke: '#e8edf3', 'stroke-width': 14 }, m);
      pill(m, 1130, 392, 'Cracked, stiff rubber', { fs: 28 });
      pill(m, 1130, 444, 'Rough, uneven edge', { fs: 26 });
      say('Up close: the rubber is <b>cracked</b> and <b>stiff</b>. Wipers dry out and get stiff, so the edge can’t bend to fit the glass. That causes the streaks and the chatter.', '');
      askWipers();
    }
    function askWipers() {
      st.ui.innerHTML = '';
      pill(st.ui, 1285, 660, 'What do these wipers need?', { fs: 28 });
      var opts = shuffle([
        { l: 'Replace the blades', ok: true },
        { l: 'Spray more washer fluid', key: 'fluid', head: 'Still streaking.', why: 'The washer fluid wet the glass, but the cracked, stiff rubber still can’t press evenly. It still streaks and chatters.', log: 'Chose washer fluid for worn wipers' },
        { l: 'Run them on high speed', key: 'fast', head: 'Still streaking, just faster.', why: 'Speed doesn’t fix bad rubber. Worn blades streak and chatter at any speed.', log: 'Chose high speed for worn wipers' }
      ]);
      var bs = opts.map(function (o, i) {
        return btn(st.ui, 1000, 700 + i * 92, 570, 80, o.l, function () {
          if (o.ok) {
            st.ui.innerHTML = '';
            good('Replace them.', 'Wipers dry out and get stiff, and then the only fix is new blades.');
            var b = btn(st.ui, 1000, 790, 570, 100, 'Go outside to replace it →', function () { sceneOutside(); }, { primary: true });
            return step('Tap Go outside to replace it.', [b]);
          }
          miss(o.key, o.log);
          step('Watch: does it help?', []);
          sweep(true, 1, o.key === 'fast' ? 800 : 1500, function () {
            bad(o.head, o.why, 'Wipers dry out and get stiff: <b>replace the blades</b>.');
            step('Try again: what do these wipers need?', bs);
          });
        }, { fs: 28 });
      });
      step('What do these wipers need? Tap an answer.', bs);
    }

    /* ---------- outside: replace the blade ---------- */
    function otip(ph) { var r = ph * Math.PI / 180, c = Math.cos(r), s = Math.sin(r) * OKF; return [OP[0] + OL * (OU[0] * c + OV[0] * s), OP[1] + OL * (OU[1] * c + OV[1] * s)]; }
    function phiAt(x, y) {
      var dx = x - OP[0], dy = y - OP[1], vx = OV[0] * OKF, vy = OV[1] * OKF, det = OU[0] * vy - OU[1] * vx;
      var a = (dx * vy - dy * vx) / det, b = (OU[0] * dy - OU[1] * dx) / det, ph = Math.atan2(b, a) * 180 / Math.PI;
      if (ph < -90) ph = 0;
      return Math.max(0, Math.min(PHI, ph));
    }
    function sceneOutside() {
      clear(); st.phi = 0; st.blade = 'old'; st.armMode = null; st.phase = 'lift';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#10132a' }, svg);
      mk('path', { d: 'M30 60 L1035 60 L1045 830 L20 830 Z', fill: 'url(#wpglass)' }, svg);
      mk('path', { d: 'M330 60 L450 60 L190 830 L70 830 Z', fill: '#fff', opacity: 0.13 }, svg);
      mk('path', { d: 'M520 60 L560 60 L300 830 L260 830 Z', fill: '#fff', opacity: 0.1 }, svg);
      mk('path', { d: 'M30 60 L1035 60 L1045 830 L20 830 Z', fill: 'none', stroke: '#15171d', 'stroke-width': 22 }, svg);
      mk('rect', { x: 0, y: 830, width: 1050, height: 72, fill: '#1b1d23' }, svg);
      for (var i = 0; i < 14; i++) mk('rect', { x: 330 + i * 48, y: 852, width: 30, height: 28, rx: 5, fill: '#0d0e12' }, svg);
      mk('rect', { x: 0, y: 900, width: 1050, height: 100, fill: '#2d5b94' }, svg);
      mk('path', { d: 'M0 920 Q520 905 1050 920', fill: 'none', stroke: '#6f9bd1', 'stroke-width': 5, opacity: 0.6 }, svg);
      st.towelL = mk('g', { 'pointer-events': 'none' }, svg);
      st.crackL = mk('g', { 'pointer-events': 'none' }, svg);
      var ag = st.armG = mk('g', { class: 'wipers-drag', role: 'button', tabindex: 0, 'aria-label': 'Wiper arm' }, svg);
      st.aShadow = mk('line', { stroke: '#000', 'stroke-opacity': 0.35, 'stroke-width': 26, 'stroke-linecap': 'round', filter: 'url(#wpblur)' }, ag);
      st.aHit = mk('line', { stroke: 'rgba(0,0,0,0.001)', 'stroke-width': 130, 'stroke-linecap': 'round' }, ag);
      st.aBlade = mk('path', { fill: '#121318', stroke: '#050506', 'stroke-width': 2 }, ag);
      st.aRub = mk('line', { 'stroke-width': 8, 'stroke-linecap': 'round' }, ag);
      st.aArm = mk('path', { fill: '#2a2d35', stroke: '#0c0d11', 'stroke-width': 3 }, ag);
      st.aHook = mk('path', { fill: 'none', stroke: '#2a2d35', 'stroke-width': 12, 'stroke-linecap': 'round' }, ag);
      mk('circle', { cx: OP[0], cy: OP[1], r: 36, fill: '#121318' }, ag);
      mk('circle', { cx: OP[0], cy: OP[1], r: 13, fill: '#5d626d' }, ag);
      st.liftLbl = pill(svg, 520, 640, 'Lifted off the glass', { fs: 28 });
      drawArm(); armDrag(ag);
      mk('rect', { x: 1062, y: 14, width: 526, height: 972, rx: 20, fill: '#141833', stroke: '#353a62', 'stroke-width': 3 }, svg);
      st.pg = mk('g', {}, svg);
      st.ov = mk('g', { 'pointer-events': 'none' }, svg);
      panelClip();
      say('Outside, with the car off. You’ll replace the driver-side blade.', '');
      st.armMode = 'lift';
      step('Drag (or tap) the wiper arm up, off the glass.', [ag]);
    }
    function drawArm() {
      var t = otip(st.phi), p = OP, dx = t[0] - p[0], dy = t[1] - p[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
      var s = Math.sin(st.phi * Math.PI / 180), w0 = 13, w1 = 9 + 6 * s;
      st.aArm.setAttribute('d', 'M' + f1(p[0] + nx * w0) + ' ' + f1(p[1] + ny * w0) + ' L' + f1(t[0] + nx * w1) + ' ' + f1(t[1] + ny * w1) + ' L' + f1(t[0] - nx * w1) + ' ' + f1(t[1] - ny * w1) + ' L' + f1(p[0] - nx * w0) + ' ' + f1(p[1] - ny * w0) + ' Z');
      var r0 = otip(0);
      attrs(st.aShadow, { x1: p[0], y1: p[1], x2: f1(r0[0]), y2: f1(r0[1]), opacity: f1(Math.min(1, s * 1.5)) });
      attrs(st.aHit, { x1: p[0], y1: p[1], x2: f1(t[0]), y2: f1(t[1]) });
      if (st.blade) {
        var off = 22 + 8 * s, bw = 11 + 5 * s;
        var a = [p[0] + dx * 0.14 + nx * off, p[1] + dy * 0.14 + ny * off], b = [t[0] + ux * 30 + nx * off, t[1] + uy * 30 + ny * off];
        st.aBlade.setAttribute('d', 'M' + f1(a[0] + nx * bw) + ' ' + f1(a[1] + ny * bw) + ' L' + f1(b[0] + nx * bw) + ' ' + f1(b[1] + ny * bw) + ' L' + f1(b[0] - nx * bw) + ' ' + f1(b[1] - ny * bw) + ' L' + f1(a[0] - nx * bw) + ' ' + f1(a[1] - ny * bw) + ' Z');
        var ro = bw + 4;
        attrs(st.aRub, { x1: f1(a[0] + nx * ro), y1: f1(a[1] + ny * ro), x2: f1(b[0] + nx * ro), y2: f1(b[1] + ny * ro), stroke: st.blade === 'old' ? '#7a7e87' : '#2a2c32', opacity: 1 });
        st.aBlade.setAttribute('opacity', 1); st.aHook.setAttribute('opacity', 0);
      } else {
        st.aBlade.setAttribute('opacity', 0); st.aRub.setAttribute('opacity', 0); st.aHook.setAttribute('opacity', 1);
        var h1 = [t[0] + ux * 20, t[1] + uy * 20], hc = [t[0] + ux * 36 + nx * 11, t[1] + uy * 36 + ny * 11], h2 = [t[0] + ux * 20 + nx * 22, t[1] + uy * 20 + ny * 22], h3 = [t[0] + nx * 22 - ux * 6, t[1] + ny * 22 - uy * 6];
        st.aHook.setAttribute('d', 'M' + f1(t[0]) + ' ' + f1(t[1]) + ' L' + f1(h1[0]) + ' ' + f1(h1[1]) + ' Q' + f1(hc[0]) + ' ' + f1(hc[1]) + ' ' + f1(h2[0]) + ' ' + f1(h2[1]) + ' L' + f1(h3[0]) + ' ' + f1(h3[1]));
      }
      st.liftLbl.setAttribute('opacity', st.phi > 50 ? 1 : 0);
    }
    /* drag the arm; a tap (no drag) moves it all the way, gently, like Enter */
    function armDrag(g) {
      var on = false, p0 = null, moved = 0;
      g.addEventListener('pointerdown', function (ev) {
        if (!st.armMode || st.busy) return;
        ev.preventDefault(); F.audio(); on = true; g.classList.add('on');
        try { g.setPointerCapture(ev.pointerId); } catch (e) {}
        p0 = toSvg(ev); moved = 0;
      });
      g.addEventListener('pointermove', function (ev) {
        if (!on) return;
        var q = toSvg(ev); moved = Math.max(moved, Math.hypot(q.x - p0.x, q.y - p0.y));
        if (moved < 10) return;
        st.phi = phiAt(q.x, q.y); drawArm();
        if (st.armMode === 'lift' && st.phi >= 72) { on = false; g.classList.remove('on'); st.phi = PHI; drawArm(); lifted(); }
        else if (st.armMode === 'lower' && st.phi <= 4) { on = false; g.classList.remove('on'); st.phi = 0; drawArm(); lowered(); }
      });
      function auto() {
        if (!st.armMode || st.busy) return;
        st.busy = true; var a0 = st.phi, a1 = st.armMode === 'lift' ? PHI : 0, m = st.armMode;
        anim(900, function (k) { st.phi = a0 + (a1 - a0) * k; drawArm(); }, function () { st.busy = false; if (m === 'lift') lifted(); else lowered(); });
      }
      function up(ev) {
        if (!on) return; on = false; g.classList.remove('on');
        if (ev.type === 'pointerup' && moved < 10) return auto();
        if (st.armMode === 'lift' && st.phi > 0) {
          st.busy = true; var p0 = st.phi;
          anim(350, function (k) { st.phi = p0 * (1 - k); drawArm(); }, function () { st.busy = false; F.tone(160, 0.08, 0.15, 'square'); say('The spring pulls the arm back down if you don’t lift it all the way. Lift it until it stays up on its own.', ''); });
        } else if (st.armMode === 'lower' && st.phi < 74) snapDown(true);
      }
      g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
      g.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
        auto();
      });
    }
    function lifted() {
      st.armMode = null; sfx.clip();
      good('Lifted.', 'In this position the arm stays up by itself. Now look at the close-up of the clip, where the blade hooks on.');
      st.phase = 'tab';
      step('Tap the red release tab on the clip.', [st.cb.tab]);
    }
    function panelTitle(s) { txt(st.pg, 1325, 68, s, { fs: 30, fill: '#ffe7a0', w: 900, max: 480 }); }
    function panelClip() {
      st.pg.innerHTML = '';
      panelTitle('CLOSE-UP: THE CLIP');
      st.cbL = mk('g', {}, st.pg);
      mk('path', { d: HOOK, fill: '#2a2d35', stroke: '#0c0d11', 'stroke-width': 3 }, st.pg);
      pill(st.pg, 1190, 230, 'Wiper arm', { fs: 26 });
      pill(st.pg, 1515, 446, 'Hook', { fs: 26 });
      st.cOv = mk('g', { 'pointer-events': 'none' }, st.pg);
      st.cb = null;
      if (st.blade === 'old') {
        st.cb = closeBlade(false);
        mk('line', { x1: 1312, y1: 488, x2: 1392, y2: 410, stroke: '#fff', 'stroke-width': 4 }, st.cOv);
        pill(st.cOv, 1230, 500, 'Release tab', { fs: 26 });
      }
    }
    function closeBlade(isNew, size) {
      var g = mk('g', { class: 'wipers-drag', role: 'button', tabindex: 0, 'aria-label': isNew ? 'New wiper blade' : 'Old wiper blade' }, st.cbL);
      mk('rect', { x: -60, y: -215, width: 140, height: 760, fill: 'rgba(0,0,0,0.001)' }, g);
      mk('rect', { x: -16, y: -205, width: 32, height: 740, rx: 8, fill: '#1c1e24' }, g);
      mk('rect', { x: 16, y: -200, width: 13, height: 730, fill: isNew ? '#2b2d33' : '#61646c' }, g);
      if (!isNew) for (var i = 0; i < 18; i++) { var y = f1(rnd(-190, 515)); mk('path', { d: 'M16 ' + y + ' l7 4 l-3 5 l9 3', stroke: '#1a1b1f', 'stroke-width': 3, fill: 'none' }, g); }
      mk('rect', { x: -46, y: -25, width: 92, height: 50, rx: 8, fill: '#6a7080', stroke: '#2b2f38', 'stroke-width': 3 }, g);
      var tab = mk('g', { class: 'wipers-btn', role: 'button', tabindex: 0, 'aria-label': 'Release tab' }, g);
      mk('rect', { x: -50, y: 56, width: 100, height: 72, fill: 'rgba(0,0,0,0.001)' }, tab);
      var tb = mk('g', {}, tab);
      mk('rect', { x: -22, y: 70, width: 44, height: 36, rx: 7, fill: '#e2433b', stroke: '#7a1410', 'stroke-width': 3 }, tb);
      for (var r = 0; r < 3; r++) mk('line', { x1: -12, y1: 78 + r * 10, x2: 12, y2: 78 + r * 10, stroke: '#8e1b14', 'stroke-width': 3 }, tb);
      if (isNew) pill(g, 0, 300, size + ' in', { fs: 30, bg: '#f5c537', fill: '#1b1a08', stroke: '#7a5a00' });
      var cb = { g: g, tab: tab, tb: tb, dx: 0, isNew: isNew };
      placeCB(cb);
      function press(e) {
        if (isNew || st.phase !== 'tab') return;
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        e.stopPropagation(); e.preventDefault(); if (st.busy) return;
        F.audio(); sfx.click(); tb.setAttribute('transform', 'translate(0,6)'); tb.firstChild.setAttribute('fill', '#a8261f');
        st.cOv.innerHTML = '';
        pill(st.cOv, 1250, 500, 'Unlocked', { fs: 26, bg: 'rgba(30,110,70,.95)' });
        mk('path', { d: 'M1370 600 L1170 600', stroke: '#f5c537', 'stroke-width': 10, 'stroke-linecap': 'round' }, st.cOv);
        mk('path', { d: arrowHead(1160, 600, -1, 0, 26), fill: '#f5c537' }, st.cOv);
        pill(st.cOv, 1250, 660, 'Slide it this way', { fs: 26 });
        good('Tab pressed.', 'The clip lets go of the hook.');
        st.phase = 'slideOld';
        step('Drag (or tap) the old blade left to slide it off the hook.', [g]);
      }
      tab.addEventListener('pointerdown', press); tab.addEventListener('keydown', press);
      hdrag(g, {
        ok: function () { return st.phase === (isNew ? 'slideNew' : 'slideOld'); },
        no: function () { if (!isNew && st.phase === 'tab') say('It’s locked onto the hook. Tap the red release tab first.', ''); else if (st.phase === 'lift') say('Lift the arm off the glass first.', ''); },
        get: function () { return cb.dx; },
        set: function (dx) { cb.dx = dx; placeCB(cb); },
        min: isNew ? -260 : -180, max: 0, target: isNew ? 0 : -180,
        done: function (dx) { return isNew ? dx >= -14 : dx <= -125; },
        fin: function () { if (isNew) newOn(cb); else oldOff(cb); }
      });
      return cb;
    }
    function placeCB(cb) { cb.g.setAttribute('transform', 'translate(' + f1(SX + cb.dx) + ',' + SY + ')'); }
    function oldOff(cb) {
      st.phase = 'falling'; st.busy = true; nextOn([]); st.cOv.innerHTML = '';
      var x0 = SX + cb.dx; F.noise(0.25, 0.15, 2000);
      anim(650, function (k) { cb.g.setAttribute('transform', 'translate(' + f1(x0 - 60 * k) + ',' + f1(SY + 640 * k * k) + ') rotate(' + f1(-25 * k) + ')'); cb.g.setAttribute('opacity', f1(1 - k)); }, function () {
        cb.g.remove(); st.busy = false; st.blade = null; drawArm();
        good('Old blade off.', 'Now the arm is bare: just a metal arm on a strong spring.');
        bareChoice();
      });
    }
    function bareChoice() {
      st.pg.innerHTML = ''; st.ov.innerHTML = '';
      panelTitle('THE ARM IS BARE');
      txt(st.pg, 1325, 150, 'What do you do with', { fs: 30 });
      txt(st.pg, 1325, 192, 'the bare arm now?', { fs: 30 });
      var opts = shuffle([
        { l: ['Keep it lifted', '(a towel on the glass helps)'], ok: true },
        { l: ['Let go of it'] },
        { l: ['Fold it back down', 'onto the glass'] }
      ]);
      var bs = opts.map(function (o, i) {
        return btn(st.pg, 1090, 250 + i * 150, 470, 120, o.l, function () {
          if (!o.ok) return snapDown(false);
          mk('rect', { x: 700, y: 752, width: 240, height: 54, rx: 10, fill: '#7cc7bb', stroke: '#3d8378', 'stroke-width': 3, transform: 'rotate(-6 820 779)' }, st.towelL);
          pill(st.towelL, 830, 705, 'Towel', { fs: 26 });
          good('Keep it lifted.', 'The arm stays up while you get the new blade. A folded towel on the glass protects it if the arm slips.');
          pickSize();
        });
      });
      step('The arm is bare. What do you do now? Tap an answer.', bs);
    }
    /* the arm slams down: bare = cracked windshield; with a blade = a hard smack */
    function snapDown(withBlade) {
      st.busy = true; st.armMode = null; nextOn([]); var p0 = st.phi;
      step('Watch.', []);
      anim(170, function (k) { st.phi = p0 * (1 - k * k); drawArm(); }, function () {
        st.phi = 0; drawArm(); shake();
        F.noise(0.2, 0.6, 1800); F.tone(130, 0.18, 0.3, 'square');
        var c = otip(0);
        if (!withBlade) { F.tone(2400, 0.12, 0.12, 'triangle'); crack([c[0] - 30, c[1] - 14]); pill(st.ov, 640, 420, 'CRACK!', { fs: 56, bg: 'rgba(140,20,30,.92)' }); }
        else pill(st.ov, 640, 560, 'SMACK!', { fs: 56, bg: 'rgba(140,20,30,.92)' });
        st.busy = false;
        if (!withBlade) {
          miss('bare', 'Let the bare wiper arm drop onto the glass');
          bad('The windshield cracked!', 'A wiper arm has a strong spring. With no blade on it, the bare metal arm slams straight onto the glass and can crack the windshield.', 'Keep the arm lifted until the new blade is on. A folded towel on the glass protects it if the arm slips.');
        } else {
          miss('snap', 'Let go of the arm before it was all the way down');
          bad('It slammed down!', 'The spring snapped the arm onto the glass. That can chip the glass, bend the arm, or knock the new blade loose.', 'Hold the arm and lower it gently, all the way down to the glass.');
        }
        st.pg.innerHTML = ''; panelTitle(withBlade ? 'IT SLAMMED DOWN' : 'CRACKED GLASS');
        var b = btn(st.pg, 1110, 440, 430, 110, 'Try again', function () {
          st.ov.innerHTML = ''; st.crackL.innerHTML = ''; st.busy = true; nextOn([]);
          anim(500, function (k) { st.phi = PHI * k; drawArm(); }, function () {
            st.busy = false;
            if (withBlade) { panelClip(); st.cb = closeBlade(true, st.D); st.cb.g.removeAttribute('tabindex'); lowerStep(); }
            else bareChoice();
          });
        }, { primary: true });
        step('Read why, then tap Try again.', [b]);
      });
    }
    function crack(c) {
      var L = st.crackL; L.innerHTML = '';
      for (var i = 0; i < 12; i++) {
        var a = rnd(Math.PI * 1.02, Math.PI * 1.98), len = rnd(90, 320), x = c[0], y = c[1], d = 'M' + f1(x) + ' ' + f1(y);
        for (var j = 0; j < 5; j++) { a += rnd(-0.35, 0.35); x += Math.cos(a) * len / 5; y += Math.sin(a) * len / 5; d += ' L' + f1(Math.max(30, Math.min(1030, x))) + ' ' + f1(Math.max(70, Math.min(820, y))); }
        mk('path', { d: d, fill: 'none', stroke: '#1d2a36', 'stroke-width': 5, opacity: 0.5 }, L);
        mk('path', { d: d, fill: 'none', stroke: '#fff', 'stroke-width': 3, opacity: 0.95 }, L);
      }
      mk('circle', { cx: f1(c[0]), cy: f1(c[1]), r: 22, fill: 'none', stroke: '#fff', 'stroke-width': 4 }, L);
      mk('circle', { cx: f1(c[0]), cy: f1(c[1]), r: 46, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: 0.7 }, L);
    }
    function pickSize() {
      var D = st.D, P = st.P;
      st.pg.innerHTML = ''; panelTitle('PICK THE NEW BLADE');
      mk('rect', { x: 1085, y: 95, width: 480, height: 232, rx: 14, fill: '#fff8e6', stroke: '#c9a24a', 'stroke-width': 4 }, st.pg);
      txt(st.pg, 1110, 140, 'OWNER’S MANUAL', { anchor: 'start', fs: 28, fill: '#5a3e00', w: 900 });
      txt(st.pg, 1110, 186, 'Wiper blade sizes:', { anchor: 'start', fs: 28, fill: '#2a2110', w: 700 });
      txt(st.pg, 1110, 236, 'Driver side: ' + D + ' in', { anchor: 'start', fs: 30, fill: '#2a2110', w: 900 });
      txt(st.pg, 1110, 286, 'Passenger side: ' + P + ' in', { anchor: 'start', fs: 30, fill: '#2a2110', w: 900 });
      var bs = [16, 20, 22].map(function (s, i) {
        var y = 360 + i * 200, g = mk('g', { class: 'wipers-btn', tabindex: 0, role: 'button', 'aria-label': s + ' inch blade' }, st.pg);
        mk('rect', { class: 'wipers-br', x: 1085, y: y, width: 480, height: 180, rx: 16, fill: '#262b55', stroke: '#8f96d8', 'stroke-width': 4 }, g);
        txt(g, 1325, y + 64, s + ' in blade', { fs: 38 });
        var len = s * 20;
        mk('rect', { x: 1325 - len / 2, y: y + 100, width: len, height: 24, rx: 8, fill: '#16181d' }, g);
        mk('rect', { x: 1325 - len / 2 + 6, y: y + 124, width: len - 12, height: 9, fill: '#2b2d33' }, g);
        tappable(g, function () { sfx.click(); chooseSize(s); });
        return g;
      });
      st.phase = 'size';
      step('Pick the blade for the driver side. Check the manual.', bs);
    }
    function chooseSize(s) {
      var D = st.D, P = st.P;
      if (s === D) {
        good('Right size: ' + D + ' in.', 'Match the blade length to the car. The owner’s manual (or the fit guide at the store) lists each side.');
        st.blade = null; panelClip();
        var cb = st.cb = closeBlade(true, D); cb.dx = -240; placeCB(cb);
        mk('path', { d: 'M1180 730 L1360 730', stroke: '#f5c537', 'stroke-width': 10, 'stroke-linecap': 'round' }, st.cOv);
        mk('path', { d: arrowHead(1370, 730, 1, 0, 26), fill: '#f5c537' }, st.cOv);
        pill(st.cOv, 1270, 790, 'Slide it on this way', { fs: 26 });
        st.phase = 'slideNew';
        return step('Drag (or tap) the new blade right onto the hook until it clicks.', [cb.g]);
      }
      miss('len' + s, 'Picked a ' + s + ' in blade (this car needs ' + D + ' in)');
      st.pg.innerHTML = ''; panelTitle('A ' + s + ' IN BLADE WOULD…');
      var cx = 1200, cy = 735, R = 280, r = Math.round(R * s / D);
      mk('path', { d: 'M1105 450 L1545 450 L1560 740 L1090 740 Z', fill: '#9fc0d8' }, st.pg);
      mk('path', { d: sector(cx, cy, 60, Math.min(r, R), A0, A1), fill: 'rgba(62,207,142,.55)' }, st.pg);
      if (s < D) mk('path', { d: sector(cx, cy, r, R, A0, A1), fill: 'rgba(242,102,139,.7)' }, st.pg);
      mk('path', { d: 'M1105 450 L1545 450 L1560 740 L1090 740 Z', fill: 'none', stroke: '#15171d', 'stroke-width': 14 }, st.pg);
      if (s > D) mk('path', { d: sector(cx, cy, R, r, A0, A1), fill: 'rgba(242,102,139,.85)', stroke: '#ff9bb3', 'stroke-width': 3 }, st.pg);
      pill(st.pg, 1325, 150, s < D ? 'Leaves glass unwiped' : 'Too long for the glass', { fs: 28 });
      var lp = pol(cx, cy, s < D ? (r + R) / 2 : r + 34, 62);
      pill(st.pg, lp[0] + 60, lp[1], s < D ? 'Not wiped' : 'Hits the frame', { fs: 26, bg: 'rgba(140,20,30,.92)' });
      pill(st.pg, 1325, 800, 'Green = wiped', { fs: 24 });
      var head = (s === P ? s + ' in is the passenger-side size. ' : '') + (s < D ? 'Too short.' : 'Too long.');
      var why = s < D ? 'A ' + s + ' in blade leaves a strip of glass it never wipes, so you can’t see through it in the rain.' : 'A ' + s + ' in blade hangs past the glass. It can hit the windshield frame or the other wiper, and it won’t press evenly.';
      bad(head, why, 'Match the length to the car. The manual says driver side: <b>' + D + ' in</b>.');
      var b = btn(st.pg, 1110, 850, 430, 100, 'Try again', function () { pickSize(); }, { primary: true });
      step('Read why, then tap Try again.', [b]);
    }
    function newOn(cb) {
      cb.dx = 0; placeCB(cb); sfx.clip(); F.tone(1300, 0.05, 0.2, 'square');
      st.cOv.innerHTML = '';
      pill(st.cOv, 1460, 200, 'CLICK!', { fs: 40, bg: '#f5c537', fill: '#1b1a08', stroke: '#7a5a00' });
      cb.g.removeAttribute('tabindex');
      st.blade = 'new'; drawArm();
      good('Click! It’s locked on.', 'Give it a gentle tug to be sure it’s seated.');
      lowerStep();
    }
    function lowerStep() {
      st.armMode = 'lower'; st.phase = 'lower';
      step('Drag (or tap) the arm down slowly, all the way to the glass.', [st.armG]);
    }
    function lowered() {
      st.armMode = null; sfx.click(); st.towelL.innerHTML = '';
      good('Lowered gently.', 'You’d do the passenger side the same way, with its own size (' + st.P + ' in). We did that one for you.');
      var b = btn(st.pg, 1110, 870, 430, 96, 'Run the wipers', function () { sceneInside(true); say('Rain again. Time to test the new blades.', ''); }, { primary: true });
      step('Tap Run the wipers to test them.', [b]);
    }

    /* =================== PART 2: BULBS =================== */
    function deadName() { return (st.dead.side === 'driver' ? 'driver side ' : 'passenger side ') + (st.dead.k === 'head' ? 'headlight' : 'brake light'); }
    function part2() { st.part = 2; showStats(); sceneCars('find'); }
    function carBody(cx, rear) {
      mk('ellipse', { cx: cx, cy: 792, rx: 350, ry: 26, fill: 'rgba(0,0,0,.4)' }, svg);
      mk('rect', { x: cx - 295, y: 690, width: 95, height: 100, rx: 16, fill: '#0e0f12' }, svg);
      mk('rect', { x: cx + 200, y: 690, width: 95, height: 100, rx: 16, fill: '#0e0f12' }, svg);
      mk('path', { d: 'M' + (cx - 215) + ' 434 L' + (cx - 150) + ' 262 L' + (cx + 150) + ' 262 L' + (cx + 215) + ' 434 Z', fill: '#2d5b94', stroke: '#173052', 'stroke-width': 4 }, svg);
      mk('path', { d: 'M' + (cx - 190) + ' 422 L' + (cx - 135) + ' 282 L' + (cx + 135) + ' 282 L' + (cx + 190) + ' 422 Z', fill: rear ? '#6f8aa3' : '#9fc0d8' }, svg);
      mk('path', { d: 'M' + (cx - 310) + ' 700 L' + (cx - 310) + ' 520 Q' + (cx - 305) + ' 440 ' + (cx - 230) + ' 430 L' + (cx + 230) + ' 430 Q' + (cx + 305) + ' 440 ' + (cx + 310) + ' 520 L' + (cx + 310) + ' 700 Z', fill: '#2d5b94', stroke: '#173052', 'stroke-width': 4 }, svg);
      mk('rect', { x: cx - 320, y: 650, width: 640, height: 56, rx: 20, fill: '#22262e' }, svg);
      if (rear) {
        mk('rect', { x: cx - 75, y: 560, width: 150, height: 64, rx: 8, fill: '#eef1f4', stroke: '#555', 'stroke-width': 3 }, svg);
        txt(svg, cx, 603, 'CAR CARE', { fs: 24, fill: '#1d2d4a' });
        mk('path', { d: 'M' + (cx - 250) + ' 470 L' + (cx + 250) + ' 470', stroke: '#173052', 'stroke-width': 4 }, svg);
      } else {
        mk('rect', { x: cx - 110, y: 556, width: 220, height: 84, rx: 14, fill: '#16181d' }, svg);
        for (var i = 0; i < 4; i++) mk('line', { x1: cx - 96, y1: 572 + i * 18, x2: cx + 96, y2: 572 + i * 18, stroke: '#2c3039', 'stroke-width': 5 }, svg);
      }
    }
    function drawLight(L, parent) {
      var g = mk('g', { class: 'wipers-btn', tabindex: 0, role: 'button', 'aria-label': (L.side === 'driver' ? 'Driver' : 'Passenger') + ' side ' + (L.k === 'head' ? 'headlight' : 'brake light') }, parent);
      L.halo = mk('circle', { cx: L.x, cy: L.y, r: L.k === 'head' ? 150 : 130, fill: L.k === 'head' ? 'url(#wphalo)' : 'url(#wpred)', opacity: 0, 'pointer-events': 'none' }, g);
      if (L.k === 'head') L.lens = mk('ellipse', { cx: L.x, cy: L.y, rx: 78, ry: 40, stroke: '#14161b', 'stroke-width': 5 }, g);
      else L.lens = mk('rect', { x: L.x - 60, y: L.y - 32, width: 120, height: 64, rx: 12, stroke: '#14161b', 'stroke-width': 5 }, g);
      L.g = g; setLight(L, false);
      pill(parent, L.x, L.y + 92, L.side === 'driver' ? 'Driver side' : 'Passenger side', { fs: 24 });
    }
    function setLight(L, on) {
      L.on = on; L.halo.setAttribute('opacity', on ? 1 : 0);
      L.lens.setAttribute('fill', L.k === 'head' ? (on ? '#fffbe6' : '#7f8995') : (on ? '#ff3b30' : '#6a1d22'));
    }
    function sceneCars(mode) {
      clear();
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#1a2036' }, svg);
      mk('rect', { x: 0, y: 760, width: 1600, height: 240, fill: '#2a2f3d' }, svg);
      carBody(410, false); carBody(1190, true);
      pill(svg, 410, 200, 'FRONT OF THE CAR', { fs: 28 });
      pill(svg, 1190, 200, 'BACK OF THE CAR', { fs: 28 });
      var lay = mk('g', {}, svg);
      st.ui = mk('g', {}, svg);
      var Ls = st.lights = LIGHTS.map(function (L) { return { k: L.k, side: L.side, x: L.x, y: L.y }; });
      var dead = Ls[st.deadIdx];
      Ls.forEach(function (L) { drawLight(L, lay); });
      function groups(list) { return list.map(function (L) { return L.g; }); }
      if (mode === 'find') {
        st.phase = 'test'; st.tested = 0;
        Ls.forEach(function (L) {
          tappable(L.g, function () {
            if (st.phase === 'test') {
              if (L.tested) return;
              L.tested = true; st.tested++;
              if (L === dead) F.tone(220, 0.08, 0.15, 'square'); else { setLight(L, true); F.tone(660, 0.1, 0.12, 'sine'); }
              if (L.k === 'brake' && !st.brakeTip) { st.brakeTip = true; say('Tip: for brake lights, have a friend press the brake pedal while you watch.', ''); }
              if (st.tested < 4) return step('Tap each light to test it. ' + st.tested + ' of 4 done.', groups(Ls.filter(function (x) { return !x.tested; })));
              st.phase = 'pickDead';
              say('All four tested. Look closely: did one stay dark?', '');
              return step('Tap the light that is out.', groups(Ls));
            }
            if (st.phase !== 'pickDead') return;
            if (L !== dead) {
              miss('deadpick', 'Picked a working light as the one that’s out');
              setLight(L, false); later(250, function () { setLight(L, true); });
              return bad('That one works.', 'It lit up when you tested it.', 'The light that stayed dark is the <b>' + deadName() + '</b>.');
            }
            st.phase = 'found'; sfx.clip();
            pill(lay, dead.x, dead.y - 80, 'OUT', { fs: 30, bg: 'rgba(140,20,30,.95)' });
            good('Found it: the ' + deadName() + ' is out.', 'Bulbs are cheap and easy to replace. First, find out which bulb it takes.');
            var b = btn(st.ui, 540, 870, 520, 96, 'Open the owner’s manual', function () { sceneManual(); }, { primary: true });
            step('Tap Open the owner’s manual.', [b]);
          });
        });
        say('Walk-around check: test every light on the car.', '');
        step('Tap each light to test it.', groups(Ls));
      } else {
        Ls.forEach(function (L) { if (L !== dead) setLight(L, true); });
        pill(lay, dead.x, dead.y - 80, 'NEW BULB', { fs: 28, bg: 'rgba(30,110,70,.95)' });
        st.phase = 'testNew';
        tappable(dead.g, function () {
          if (st.phase !== 'testNew') return;
          st.phase = 'tested'; setLight(dead, true); F.tone(660, 0.1, 0.12, 'sine'); sfx.clip();
          if (dead.k === 'head') good('It works!', 'You tested it before putting everything back. Tip: it’s a good idea to replace headlights in pairs, so both match in brightness and color.');
          else good('It works!', 'You tested it before putting everything back, so there are no surprises later.');
          var b1 = btn(st.ui, 290, 870, 480, 96, 'Bonus question', function () { bonus(); });
          var b2 = btn(st.ui, 830, 870, 480, 96, 'See my results', function () { done(); }, { primary: true });
          step('Tap Bonus question, or See my results.', [b1, b2]);
        });
        step('Tap the new light to test it.', [dead.g]);
      }
    }
    function bonus() {
      st.ui.innerHTML = '';
      pill(st.ui, 800, 836, 'Bonus: which replacement bulb lasts longer?', { fs: 28 });
      var opts = shuffle([{ l: 'LED', ok: true }, { l: 'Halogen' }, { l: 'They last the same' }]);
      var bs = opts.map(function (o, i) {
        return btn(st.ui, 130 + i * 460, 886, 420, 84, o.l, function () {
          st.ui.innerHTML = '';
          if (o.ok) good('LED.', 'LED replacement bulbs last longer than halogen ones.');
          else bad(o.l === 'Halogen' ? 'Not halogen.' : 'They don’t last the same.', 'Halogen bulbs are cheap and easy, but they burn out sooner.', '<b>LED</b> replacements last longer. (Bonus questions don’t count as mistakes.)');
          var b = btn(st.ui, 560, 880, 480, 96, 'See my results', function () { done(); }, { primary: true });
          step('Tap See my results.', [b]);
        });
      });
      step('Bonus: which replacement bulb lasts longer? Tap one.', bs);
    }
    function sceneManual() {
      clear(); var B = BULB[st.dead.k];
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#1a2036' }, svg);
      mk('rect', { x: 240, y: 70, width: 1120, height: 800, rx: 24, fill: '#fff8e6', stroke: '#c9a24a', 'stroke-width': 6 }, svg);
      txt(svg, 800, 140, 'OWNER’S MANUAL: BULB CHART', { fs: 40, fill: '#5a3e00', w: 900 });
      txt(svg, 300, 206, 'Light', { anchor: 'start', fs: 28, fill: '#7a5a10' });
      txt(svg, 1300, 206, 'Bulb number', { anchor: 'end', fs: 28, fill: '#7a5a10' });
      st.ui = mk('g', {}, svg);
      st.phase = 'manual';
      var rows = MANUAL.map(function (m, i) {
        var y = 232 + i * 112, g = mk('g', { class: 'wipers-btn', tabindex: 0, role: 'button', 'aria-label': m[0] + ': ' + m[1] }, svg);
        var r = mk('rect', { class: 'wipers-br', x: 280, y: y, width: 1040, height: 100, rx: 14, fill: '#fffdf5', stroke: '#d9c08a', 'stroke-width': 3 }, g);
        txt(g, 310, y + 62, m[0], { anchor: 'start', fs: 34, fill: '#2a2110', w: 700 });
        txt(g, 1290, y + 66, m[1], { anchor: 'end', fs: 46, fill: '#2a2110', w: 900 });
        tappable(g, function () {
          if (st.phase !== 'manual') return;
          sfx.click();
          if (i !== B.row) {
            miss('row', 'Read the wrong row in the owner’s manual');
            r.setAttribute('fill', '#ffd6de'); later(700, function () { r.setAttribute('fill', '#fffdf5'); });
            return bad('That row is for ' + m[2] + '.', 'That bulb is for a different light.', 'Find the row for the ' + B.name + ': bulb number <b>' + B.num + '</b>.');
          }
          st.phase = 'read'; r.setAttribute('fill', '#d6f5e3');
          good('Bulb number: ' + B.num + '.', 'The owner’s manual tells you the bulb number. Get that exact number.');
          var b = btn(st.ui, 560, 892, 480, 90, 'Go to the parts shelf', function () { sceneShelf(); }, { primary: true });
          step('Tap Go to the parts shelf.', [b]);
        });
        return g;
      });
      say('Which bulb does the ' + B.name + ' take? The owner’s manual says.', '');
      step('Tap the bulb number for the ' + B.name + '.', rows);
    }
    function drawBase(g, type, outline) {
      function P(d, fill) { mk('path', outline ? { d: d, fill: 'none', stroke: '#f5c537', 'stroke-width': 4, 'stroke-dasharray': '10 7' } : { d: d, fill: fill, stroke: '#15171c', 'stroke-width': 3 }, g); }
      if (type === 'h11') { P('M-44 -40 L44 -40 L44 -22 L-44 -22 Z', '#2f3540'); P('M-26 -22 L26 -22 L26 26 L52 26 L52 50 L-26 50 Z', '#3a404c'); }
      else if (type === 'hb3') { P('M-54 -40 L54 -40 L40 -24 L-40 -24 Z', '#4a3f35'); P('M-22 -24 L22 -24 L22 42 L-22 42 Z', '#3a3f4a'); P('M22 -8 L48 2 L22 14 Z', '#3a3f4a'); }
      else if (type === 'h7') { P('M-34 -40 L34 -40 L34 -30 L-34 -30 Z', '#b9c0c8'); P('M-14 -30 L14 -30 L14 30 L-14 30 Z', '#c9cfd6'); P('M-10 30 L-4 30 L-4 52 L-10 52 Z M4 30 L10 30 L10 52 L4 52 Z', '#c9cfd6'); }
      else if (type === 'wedge') { P('M-26 -45 L26 -45 L22 30 L-22 30 Z', '#e4f0fa'); }
      else if (type === 'wedge2') { P('M-38 -45 L38 -45 L38 -20 L30 -20 L30 36 L-30 36 L-30 -20 L-38 -20 Z', '#e4f0fa'); }
      else if (type === 'bay') { P('M-24 -45 L24 -45 L24 40 Q0 54 -24 40 Z', '#c9cfd6'); P('M-31 -12 L-24 -12 L-24 0 L-31 0 Z M24 4 L31 4 L31 16 L24 16 Z', '#9aa1aa'); }
    }
    /* a bulb pointing up (glass up, base at 0,0); o.rot turns it, o.old = burned out */
    function drawBulb(parent, num, x, y, s, o) {
      o = o || {};
      var g = mk('g', { transform: 'translate(' + f1(x) + ',' + f1(y) + ') rotate(' + (o.rot || 0) + ') scale(' + s + ')' }, parent);
      var round = /^\d{4}$/.test(num) && num !== '9005', gl = o.old ? '#8f8a78' : '#e4f0fa';
      var glass = round ? mk('circle', { cx: 0, cy: -95, r: 52, fill: gl, 'fill-opacity': 0.88, stroke: '#7d8a96', 'stroke-width': 3 }, g)
        : mk('rect', { x: -24, y: -165, width: 48, height: 130, rx: 24, fill: gl, 'fill-opacity': 0.88, stroke: '#7d8a96', 'stroke-width': 3 }, g);
      if (round) {
        mk('path', { d: 'M-18 -45 L-18 -95 M18 -45 L18 -95', stroke: '#6b6f78', 'stroke-width': 3 }, g);
        mk('path', { d: o.old ? 'M-18 -95 l6 -5 l6 5 M6 -95 l6 -5 l6 5' : 'M-18 -95 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6', fill: 'none', stroke: o.old ? '#3a3530' : '#55524a', 'stroke-width': 3 }, g);
      } else {
        mk('rect', { x: -10, y: -177, width: 20, height: 14, rx: 4, fill: '#333' }, g);
        mk('path', { d: o.old ? 'M0 -40 L0 -80 l-7 5 l14 5 l-14 5 M7 -105 l-14 5 l14 5 l-7 5 L0 -150' : 'M0 -40 L0 -80 l-7 5 l14 5 l-14 5 l14 5 l-14 5 l14 5 l-7 5 L0 -150', fill: 'none', stroke: '#55524a', 'stroke-width': 3 }, g);
      }
      if (o.old) mk('ellipse', { cx: 0, cy: round ? -110 : -120, rx: 14, ry: 10, fill: '#2a2620', opacity: 0.7 }, g);
      drawBase(g, BASE[num], false);
      g.glass = glass;
      return g;
    }
    function sceneShelf() {
      clear(); var B = BULB[st.dead.k];
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#1c2140' }, svg);
      mk('rect', { x: 60, y: 690, width: 1040, height: 34, rx: 6, fill: '#8a6a45', stroke: '#5a4129', 'stroke-width': 3 }, svg);
      pill(svg, 580, 160, 'Parts store shelf: bulbs', { fs: 28 });
      mk('rect', { x: 1150, y: 110, width: 400, height: 150, rx: 16, fill: '#fff8e6', stroke: '#c9a24a', 'stroke-width': 4 }, svg);
      txt(svg, 1350, 160, 'Manual says:', { fs: 28, fill: '#5a3e00' });
      txt(svg, 1350, 232, B.num, { fs: 58, fill: '#2a2110', w: 900 });
      mk('rect', { x: 1150, y: 290, width: 400, height: 470, rx: 16, fill: '#262b55', stroke: '#8f96d8', 'stroke-width': 3 }, svg);
      txt(svg, 1350, 336, 'Your car’s socket', { fs: 28 });
      var sock = mk('g', { transform: 'translate(1350,690) scale(1.3)' }, svg); drawBase(sock, BASE[B.num], true);
      var fx = mk('g', { 'pointer-events': 'none' }, svg);
      st.ui = mk('g', {}, svg);
      st.phase = 'shelf';
      var bs = shuffle(B.opts).map(function (num, i) {
        var x = 90 + i * 340, g = mk('g', { class: 'wipers-btn', tabindex: 0, role: 'button', 'aria-label': 'Bulb ' + num }, svg);
        mk('rect', { class: 'wipers-br', x: x, y: 230, width: 300, height: 460, rx: 16, fill: '#e9edf5', stroke: '#4a5070', 'stroke-width': 4 }, g);
        mk('rect', { x: x, y: 230, width: 300, height: 96, rx: 16, fill: '#3b6fd1' }, g);
        txt(g, x + 150, 296, num, { fs: 54, fill: '#fff', w: 900 });
        drawBulb(g, num, x + 150, 600, 1.15);
        tappable(g, function () {
          if (st.phase !== 'shelf') return;
          sfx.click(); st.busy = true; nextOn([]); fx.innerHTML = '';
          var ok = num === B.num, tx = 1350, ty = ok ? 690 : 570, c = mk('g', {}, fx), sx = x + 150, sy = 600;
          var inner = drawBulb(c, num, 0, 0, 1);
          anim(600, function (k) { var e = 1 - Math.pow(1 - k, 3); c.setAttribute('transform', 'translate(' + f1(sx + (tx - sx) * e) + ',' + f1(sy + (ty - sy) * e) + ') scale(' + f1(1.15 + 0.15 * e) + ')'); }, function () {
            if (ok) {
              st.busy = false; st.phase = 'picked'; sfx.clip();
              pill(fx, 1350, 800, 'Fits!', { fs: 32, bg: 'rgba(30,110,70,.95)' });
              good('The ' + B.num + ' fits.', 'Same number as the manual, same base shape as the socket.');
              var b = btn(st.ui, 1150, 860, 400, 96, 'Take it to the car', function () { sceneSocket(false); }, { primary: true });
              return step('Tap Take it to the car.', [b]);
            }
            F.tone(120, 0.2, 0.25, 'square');
            anim(600, function (k) { c.setAttribute('transform', 'translate(' + f1(tx + Math.sin(k * 25) * 10 * (1 - k)) + ',' + ty + ') scale(1.3)'); }, function () {
              pill(fx, 1350, 800, 'Won’t fit', { fs: 30, bg: 'rgba(140,20,30,.95)' });
              var an = num.charAt(0) === 'H' ? 'an ' : 'a ';
              miss('bulb' + num, 'Picked ' + an + num + ' bulb (the car needs ' + B.num + ')');
              bad((an === 'an ' ? 'An ' : 'A ') + num + ' won’t fit.', 'Its base is a different shape from the ' + B.num + ' socket, so it can’t lock in. Bulb numbers have to match exactly.', 'Pick the <b>' + B.num + '</b> bulb, the number from the manual.');
              later(1400, function () { c.remove(); st.busy = false; step('Try again: tap the bulb that matches the manual: ' + B.num + '.', bs); });
            });
          });
          void inner;
        });
        return g;
      });
      step('Tap the bulb that matches the manual: ' + B.num + '.', bs);
    }
    /* the back of the light: turn the socket (remove: counterclockwise; lock: clockwise) */
    function sceneSocket(lock) {
      clear(); var B = BULB[st.dead.k], cx = 700, cy = 500;
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#1a1d2b' }, svg);
      pill(svg, 700, 70, B.place, { fs: 28 });
      mk('rect', { x: 300, y: 130, width: 800, height: 740, rx: 70, fill: '#3a3f49', stroke: '#1c1f25', 'stroke-width': 8 }, svg);
      mk('path', { d: 'M340 300 Q700 180 1060 300 M340 720 Q700 840 1060 720', fill: 'none', stroke: '#2e323b', 'stroke-width': 6 }, svg);
      mk('circle', { cx: cx, cy: cy, r: 172, fill: '#15171c' }, svg);
      var ar = mk('g', { 'pointer-events': 'none' }, svg);
      var sg = mk('g', { class: 'wipers-drag', role: 'button', tabindex: 0, 'aria-label': 'Bulb socket' }, svg);
      mk('circle', { cx: 0, cy: 0, r: 215, fill: 'rgba(0,0,0,0.001)' }, sg);
      [0, 120, 240].forEach(function (a) { mk('rect', { x: -30, y: -192, width: 60, height: 86, rx: 12, fill: '#4a505d', stroke: '#111', 'stroke-width': 4, transform: 'rotate(' + a + ')' }, sg); });
      mk('circle', { cx: 0, cy: 0, r: 128, fill: '#2d313a', stroke: '#111', 'stroke-width': 5 }, sg);
      mk('rect', { x: -62, y: -44, width: 124, height: 88, rx: 14, fill: '#1e2026', stroke: '#000', 'stroke-width': 3 }, sg);
      mk('path', { d: 'M-18 0 C -18 120, 60 170, 150 200', stroke: '#e8c33a', 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round' }, sg);
      mk('path', { d: 'M18 0 C 18 100, 90 140, 170 160', stroke: '#111', 'stroke-width': 16, fill: 'none', 'stroke-linecap': 'round' }, sg);
      mk('path', { d: 'M0 -122 L-14 -96 L14 -96 Z', fill: '#f5c537' }, sg);
      st.ui = mk('g', {}, svg);
      st.turn = lock ? 90 : 0;
      function setSock(sc) { sg.setAttribute('transform', 'translate(' + cx + ',' + cy + ') rotate(' + f1(-st.turn) + ')' + (sc ? ' scale(' + f1(sc) + ')' : '')); }
      setSock();
      var R = 252;
      if (!lock) {
        mk('path', { d: arc(cx, cy, R, -25, 65, false), fill: 'none', stroke: '#f5c537', 'stroke-width': 12, 'stroke-linecap': 'round' }, ar);
        var e = pol(cx, cy, R, 65), t = 65 * Math.PI / 180; mk('path', { d: arrowHead(e[0], e[1], -Math.sin(t), -Math.cos(t), 30), fill: '#f5c537' }, ar);
      } else {
        mk('path', { d: arc(cx, cy, R, 65, -25, true), fill: 'none', stroke: '#f5c537', 'stroke-width': 12, 'stroke-linecap': 'round' }, ar);
        var e2 = pol(cx, cy, R, -25), t2 = -25 * Math.PI / 180; mk('path', { d: arrowHead(e2[0], e2[1], Math.sin(t2), Math.cos(t2), 30), fill: '#f5c537' }, ar);
      }
      pill(ar, 1010, 330, lock ? 'Clockwise: lock' : 'Counterclockwise: loosen', { fs: 28 });
      var on = false, last = 0, wrongAcc = 0, clickAt = st.turn;
      function ang(q) { return Math.atan2(-(q.y - cy), q.x - cx) * 180 / Math.PI; }
      sg.addEventListener('pointerdown', function (ev) {
        if (st.busy || !st.sockMode) return;
        ev.preventDefault(); F.audio(); on = true; sg.classList.add('on');
        try { sg.setPointerCapture(ev.pointerId); } catch (e) {}
        last = ang(toSvg(ev)); wrongAcc = 0;
      });
      /* d: degrees, positive = counterclockwise. Returns true when this turn is over. */
      function turnBy(d) {
        st.turn += d;
        if (st.sockMode === 'remove') {
          if (st.turn < 0) { wrongAcc += -st.turn; st.turn = 0; if (wrongAcc > 14) { wrongAcc = 0; setSock(); wrongDir(); return true; } }
          if (st.turn >= 86) { st.turn = 90; setSock(); unlocked(); return true; }
        } else {
          if (st.turn > 90) { wrongAcc += st.turn - 90; st.turn = 90; if (wrongAcc > 14 && !st.looseSaid) { st.looseSaid = true; say('That way loosens it. Turn it clockwise to lock it in.', ''); } }
          if (st.turn <= 4) { st.turn = 0; setSock(); lockedIn(); return true; }
        }
        if (Math.abs(st.turn - clickAt) > 15) { clickAt = st.turn; F.tone(300, 0.03, 0.08, 'square'); }
        setSock(); return false;
      }
      sg.addEventListener('pointermove', function (ev) {
        if (!on) return;
        var a = ang(toSvg(ev)), d = a - last; if (d > 180) d -= 360; if (d < -180) d += 360; last = a;
        if (turnBy(d)) { on = false; sg.classList.remove('on'); }
      });
      function tapTurn(d) { if (st.busy || !st.sockMode) return; turnBy(d); }
      pad([['↺ Counterclockwise', 'Turn the socket counterclockwise', function () { tapTurn(30); }], ['↻ Clockwise', 'Turn the socket clockwise', function () { tapTurn(-30); }]]);
      function up() { on = false; sg.classList.remove('on'); }
      sg.addEventListener('pointerup', up); sg.addEventListener('pointercancel', up);
      sg.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
        if (st.busy || !st.sockMode) return;
        st.busy = true; var a0 = st.turn, a1 = st.sockMode === 'remove' ? 90 : 0, m = st.sockMode;
        anim(800, function (k) { st.turn = a0 + (a1 - a0) * k; setSock(); }, function () { st.busy = false; if (m === 'remove') unlocked(); else lockedIn(); });
      });
      function wrongDir() {
        miss('cw', 'Turned the socket clockwise to take it out');
        F.tone(90, 0.25, 0.25, 'sawtooth');
        pill(st.ui, 700, 250, 'Tight!', { fs: 34, bg: 'rgba(140,20,30,.95)' });
        later(1200, function () { st.ui.innerHTML = ''; });
        bad('That way tightens it.', 'Clockwise locks the socket in. Forcing it can break the plastic tabs.', 'Turn it <b>counterclockwise</b> (lefty-loosey), a quarter turn.');
      }
      function unlocked() {
        st.sockMode = null; st.busy = true; nextOn([]); pad(); sfx.clip(); ar.innerHTML = '';
        good('Unlocked: a quarter turn counterclockwise.', 'Now the socket pulls out of the light.');
        step('Watch the socket come out.', []);
        anim(550, function (k) { setSock(1 + 0.35 * k); sg.setAttribute('opacity', f1(1 - 0.6 * k)); }, function () { later(250, sceneBulbSide); });
      }
      function lockedIn() {
        st.sockMode = null; pad(); sfx.clip(); ar.innerHTML = '';
        good('Locked in: a quarter turn clockwise.', '');
        pill(st.ui, 1355, 330, 'What’s next?', { fs: 30 });
        var opts = shuffle([{ l: 'Test the light', ok: true }, { l: 'Close the ' + B.lid + ' first' }]);
        var bs = opts.map(function (o, i) {
          return btn(st.ui, 1150, 390 + i * 130, 410, 104, o.l, function () {
            if (o.ok) return sceneCars('test');
            miss('test', 'Closed up before testing the new bulb');
            st.busy = true; nextOn([]);
            var lid = mk('g', { 'pointer-events': 'none' }, svg), r = mk('rect', { x: 280, y: 110, width: 840, height: 0, rx: 30, fill: '#2d5b94', stroke: '#173052', 'stroke-width': 6 }, lid);
            anim(450, function (k) { r.setAttribute('height', f1(780 * k)); }, function () {
              pill(lid, 700, 470, 'Closed. Does the bulb work?', { fs: 30 });
              pill(lid, 700, 530, 'Nobody knows yet.', { fs: 30 });
              later(1500, function () {
                lid.remove(); st.busy = false;
                bad('Test it first!', 'If the new bulb is bad or not seated all the way, you’d have to open everything up again.', 'Test the new bulb <b>before</b> you put everything back.');
                step('Try again: what’s next?', bs);
              });
            });
          });
        });
        step('What’s next? Tap an answer.', bs);
      }
      st.sockMode = lock ? 'lock' : 'remove';
      if (lock) step('Turn the socket clockwise, a quarter turn, to lock it: drag it or tap ↻.', [sg, ar]);
      else {
        say('To get the bulb out, turn the socket a quarter turn counterclockwise.', '');
        step('Drag the socket around counterclockwise (or tap ↺), a quarter turn.', [sg, ar]);
      }
    }
    /* the socket out of the light, seen from the side: pull the old bulb, gloves, put the new bulb in */
    function sceneBulbSide() {
      clear(); var B = BULB[st.dead.k];
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#1a1d2b' }, svg);
      pill(svg, 800, 60, 'The socket, out of the light', { fs: 28 });
      var bl = mk('g', {}, svg);
      mk('rect', { x: 1010, y: 378, width: 64, height: 40, rx: 8, fill: '#4a505d', stroke: '#111', 'stroke-width': 4 }, svg);
      mk('rect', { x: 1010, y: 582, width: 64, height: 40, rx: 8, fill: '#4a505d', stroke: '#111', 'stroke-width': 4 }, svg);
      mk('path', { d: 'M1230 470 C 1350 470, 1400 600, 1590 640', stroke: '#e8c33a', 'stroke-width': 18, fill: 'none' }, svg);
      mk('path', { d: 'M1230 530 C 1330 530, 1380 650, 1590 700', stroke: '#111', 'stroke-width': 18, fill: 'none' }, svg);
      mk('rect', { x: 980, y: 412, width: 250, height: 176, rx: 22, fill: '#2d313a', stroke: '#111', 'stroke-width': 5 }, svg);
      mk('rect', { x: 960, y: 398, width: 36, height: 204, rx: 8, fill: '#3a3f4a', stroke: '#111', 'stroke-width': 4 }, svg);
      var ov = mk('g', { 'pointer-events': 'none' }, svg);
      st.gl = mk('g', {}, svg);
      st.ui = mk('g', {}, svg);
      function bulbGrip(num, old) {
        var w = mk('g', { class: 'wipers-drag', role: 'button', tabindex: 0, 'aria-label': old ? 'Old bulb' : 'New bulb' }, bl);
        mk('rect', { x: -400, y: -120, width: 440, height: 240, fill: 'rgba(0,0,0,0.001)' }, w);
        drawBulb(w, num, 0, 0, 2, { rot: -90, old: old });
        var o = { g: w, dx: old ? 0 : -380 };
        o.place = function () { w.setAttribute('transform', 'translate(' + f1(985 + o.dx) + ',500)'); };
        o.place();
        return o;
      }
      var ob = bulbGrip(B.num, true);
      pill(ov, 800, 330, 'Old bulb: burned out', { fs: 28 });
      mk('path', { d: 'M900 660 L660 660', stroke: '#f5c537', 'stroke-width': 10, 'stroke-linecap': 'round' }, ov);
      mk('path', { d: arrowHead(650, 660, -1, 0, 26), fill: '#f5c537' }, ov);
      pill(ov, 780, 720, 'Pull straight out', { fs: 28 });
      st.phase = 'pullOld';
      hdrag(ob.g, {
        ok: function () { return st.phase === 'pullOld'; },
        get: function () { return ob.dx; }, set: function (dx) { ob.dx = dx; ob.place(); },
        min: -460, max: 0, target: -200,
        done: function (dx) { return dx <= -190; },
        fin: function () {
          st.phase = 'gloves'; st.busy = true; nextOn([]); ov.innerHTML = ''; F.noise(0.15, 0.1, 3000);
          var x0 = 985 + ob.dx;
          anim(600, function (k) { ob.g.setAttribute('transform', 'translate(' + f1(x0 + (1470 - x0) * k) + ',' + f1(500 + 400 * k) + ') scale(' + f1(1 - 0.5 * k) + ')'); }, function () {
            st.busy = false; ob.g.removeAttribute('tabindex');
            pill(ov, 1400, 965, 'Old bulb', { fs: 24 });
            good('Old bulb out.', 'See the broken filament? That’s why it went dark.');
            gloves();
          });
        }
      });
      step('Drag (or tap) the old bulb straight out of the socket.', [ob.g]);

      function gloves() {
        var head = st.dead.k === 'head', G = st.gl; G.innerHTML = ''; st.ui.innerHTML = '';
        mk('rect', { x: 100, y: 130, width: 380, height: 500, rx: 18, fill: '#262b55', stroke: '#8f96d8', 'stroke-width': 3 }, G);
        txt(G, 290, 182, head ? 'New ' + B.num + ' bulb' : 'Halogen headlight', { fs: 30 });
        txt(G, 290, 222, head ? '(halogen)' : 'bulb (example)', { fs: 26, w: 700 });
        var hb = drawBulb(G, 'H11', 290, 540, 1.6);
        if (!head) say('Brake light bulbs aren’t halogen, so bare fingers are OK on them. Halogen headlight bulbs are different. Here’s one.', '');
        var q = head ? 'How do you pick up the new bulb?' : 'How do you hold a halogen headlight bulb?';
        pill(st.ui, 690, 690, q, { fs: 28 });
        var opts = shuffle([{ l: ['Put on clean gloves', '(or hold it by the base)'], ok: true }, { l: ['Grab the glass', 'with bare fingers'] }]);
        var bs = opts.map(function (o, i) {
          return btn(st.ui, 100 + i * 600, 745, 560, 116, o.l, function () {
            if (o.ok) {
              st.ui.innerHTML = '';
              pill(G, 290, 600, 'Gloves on 🧤', { fs: 26, bg: 'rgba(30,110,70,.95)' });
              good('Clean gloves.', 'Never touch a halogen bulb’s glass with bare fingers: skin oil makes a hot spot that shortens its life.');
              return later(600, insertNew);
            }
            st.ui.innerHTML = ''; st.busy = true; nextOn([]); step('Watch.', []);
            var sm = mk('g', { opacity: 0 }, hb);
            mk('ellipse', { cx: 4, cy: -100, rx: 16, ry: 22, fill: 'rgba(190,150,90,.6)' }, sm);
            [6, 11, 16].forEach(function (r) { mk('ellipse', { cx: 4, cy: -100, rx: r * 0.75, ry: r, fill: 'none', stroke: 'rgba(110,80,40,.7)', 'stroke-width': 1.5 }, sm); });
            anim(500, function (k) { sm.setAttribute('opacity', f1(k)); }, function () {
              var p1 = pill(G, 400, 330, 'Skin oil', { fs: 26 });
              later(900, function () {
                p1.remove();
                hb.glass.setAttribute('fill', '#fff3b0');
                var halo = mk('circle', { cx: 0, cy: -100, r: 90, fill: 'url(#wphalo)' }, hb);
                var hot = mk('ellipse', { cx: 4, cy: -100, rx: 18, ry: 24, fill: '#ff5a00', opacity: 0 }, hb);
                var p2 = pill(G, 290, 600, 'Lights on: hot spot', { fs: 24 });
                anim(1100, function (k) { hot.setAttribute('opacity', f1(Math.min(1, k * 1.3))); }, function () {
                  F.noise(0.25, 0.4, 5000); F.tone(1800, 0.06, 0.1, 'triangle'); shake();
                  halo.remove(); hot.setAttribute('fill', '#3a2a1a'); hb.glass.setAttribute('fill', '#55524a');
                  mk('path', { d: 'M-10 -150 L6 -128 L-8 -110 L10 -90', fill: 'none', stroke: '#fff', 'stroke-width': 3 }, hb);
                  p2.remove(); pill(G, 290, 600, 'Burned out early', { fs: 26, bg: 'rgba(140,20,30,.95)' });
                  st.busy = false;
                  miss('glass', 'Touched halogen bulb glass with bare fingers');
                  bad('Skin oil on the glass!', 'Oil from your fingers makes a hot spot on a halogen bulb’s glass. The hot spot shortens its life, so it can burn out early.', 'Wear clean gloves (or hold it by the base) and never touch the glass. If you do touch it, wipe it with rubbing alcohol.');
                  var b = btn(st.ui, 420, 760, 560, 100, 'Try again', function () { gloves(); }, { primary: true });
                  step('Read why, then tap Try again.', [b]);
                });
              });
            });
          });
        });
        step(q + ' Tap an answer.', bs);
      }
      function insertNew() {
        st.gl.innerHTML = ''; ov.innerHTML = '';
        pill(ov, 1400, 965, 'Old bulb', { fs: 24 });
        var nb = bulbGrip(B.num, false);
        pill(ov, 560, 330, 'New ' + B.num + ' bulb', { fs: 28 });
        mk('path', { d: 'M420 680 L680 680', stroke: '#f5c537', 'stroke-width': 10, 'stroke-linecap': 'round' }, ov);
        mk('path', { d: arrowHead(690, 680, 1, 0, 26), fill: '#f5c537' }, ov);
        pill(ov, 560, 740, 'Push straight in', { fs: 28 });
        st.phase = 'pushNew';
        hdrag(nb.g, {
          ok: function () { return st.phase === 'pushNew'; },
          get: function () { return nb.dx; }, set: function (dx) { nb.dx = dx; nb.place(); },
          min: -460, max: 0, target: 0,
          done: function (dx) { return dx >= -14; },
          fin: function () {
            nb.dx = 0; nb.place(); nb.g.removeAttribute('tabindex'); st.phase = 'seated'; sfx.clip(); nextOn([]);
            ov.innerHTML = ''; pill(ov, 800, 330, 'Seated', { fs: 30, bg: 'rgba(30,110,70,.95)' });
            good('Seated.', 'Now the socket goes back into the light.');
            step('Watch the socket go back in.', []);
            later(1100, function () { sceneSocket(true); });
          }
        });
        step('Drag (or tap) the new bulb straight into the socket.', [nb.g]);
      }
    }

    /* =================== END =================== */
    function done() {
      clear(); st.phase = 'end';
      var head = st.dead.k === 'head';
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: '#141833' }, svg);
      txt(svg, 800, 190, 'Wipers and bulbs: done!', { fs: 60, fill: '#ffe7a0', w: 900 });
      txt(svg, 800, 270, 'Mistakes: ' + st.mistakes, { fs: 42 });
      ['Wipers: lift the arm, press the tab, slide the old blade off,',
        'keep the bare arm up, match the length, click the new one on,',
        'and lower it gently.',
        'Bulbs: get the number from the manual, turn the socket',
        'counterclockwise, pull the bulb straight out, no bare fingers',
        'on halogen glass, turn clockwise to lock, test before closing up.'
      ].forEach(function (l, i) { txt(svg, 800, 360 + i * 48 + (i > 2 ? 24 : 0), l, { fs: 32, w: 700, fill: '#eef0fa', max: 1500 }); });
      var b = btn(svg, 600, 740, 400, 104, 'Do it again', function () { reset(); }, { primary: true });
      act.innerHTML = '<button class="btn primary wipers-again" type="button">Do it again</button>';
      var ab = act.querySelector('.wipers-again'); ab.onclick = reset;
      var pct = Math.max(0, 100 - st.mistakes * 10); ui.setBest('sim:wipers', pct); if (!st.mistakes) ui.confetti();
      var list = st.log.length ? '<ul style="margin:6px 0 0 18px;padding:0">' + st.log.map(function (l) { return '<li>' + ui.esc(l) + '</li>'; }).join('') + '</ul>' : '';
      say('<b>🌧️ Wipers and bulbs done!</b> Mistakes: ' + st.mistakes + '.' + list +
        '<div class="rightans"><b>Wipers:</b> worn wipers streak, chatter, and skip because the rubber dries out and gets stiff. Lift the arm, press the tab, slide the old blade off, and keep the bare arm off the glass. Match the length to the manual, slide the new blade on until it clicks, and lower the arm gently.<br>' +
        '<b>Bulbs:</b> the owner’s manual gives the bulb number. Turn the socket a quarter turn counterclockwise, pull the bulb straight out, and never touch halogen glass with bare fingers. Turn it clockwise to lock, and test it before you put everything back.' +
        (head ? ' It’s a good idea to replace headlights in pairs.' : '') + ' LED replacements last longer.<br>' +
        'This car uses a hook-style wiper clip and quarter-turn bulb sockets, like most cars. Some cars use other wiper clips, or bulbs held in with clips or screws, so check the owner’s manual or the wiper package.</div>', 'good');
      step('Read your results, or tap Do it again.', [b, ab]);
    }
    function reset() {
      ui.stopTalk();
      var tok = st.tok || 0, idx = Math.floor(Math.random() * 4);
      st = { tok: tok, mistakes: 0, log: [], missed: {}, part: 1, D: Math.random() < 0.5 ? 20 : 22, P: 16, deadIdx: idx, dead: LIGHTS[idx], busy: false };
      fb.innerHTML = ''; showStats();
      sceneInside(false);
      say('It’s raining. Turn on the wipers and watch how they work.', '');
    }
    reset();
  };
})();
