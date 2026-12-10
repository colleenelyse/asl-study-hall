/* asl.cool/carcare: Shop rules walk-through (2026-12-09).
   Five short hands-on stations in a drawn shop: 1 drive a car in (teacher, pump the brake, honk, roll in slowly; a friend
   asks to ride along), 2 extension cord (pick the safe cord, run it, tape it down), 3 lifting (knees, back, load close,
   turn with the feet, push the heavy cart), 4 air gun (regulator below 30 psi, never point it at anyone), 5 prop the
   hood with its own prop rod.
   Class notes used (data1.js, safety unit): "Shop rules", "Toxic gases and chemicals" (compressed air below 30 psi) and
   "Lifting a car safely" (prop rod). PPE, fire and carbon monoxide are in sim-ppe.js and sim-hazards.js. */
window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
CC.simList.push({ id: 'shoprules', unit: 'safety', icon: '📋', title: 'Shop rules walk-through', sub: 'Drive a car in, run a cord, lift a box, use the air gun: the safe way.' });

(function () {
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var STATIONS = [
    { id: 'drive', name: 'Drive in', icon: '🚗' },
    { id: 'cord', name: 'Cord', icon: '🔌' },
    { id: 'lift', name: 'Lifting', icon: '📦' },
    { id: 'air', name: 'Air gun', icon: '💨' },
    { id: 'hood', name: 'Hood', icon: '🚘' }
  ];
  var RECAP = [
    ['🚗 Drive in', 'Tell the teacher, pump the brake pedal, honk, then roll in slowly. One person in a car at a time. No horseplay.'],
    ['🔌 Cords', 'Grounded three-prong plug. Replace cut cords. Tape down cords in walkways.'],
    ['📦 Lifting', 'Bend your knees, keep your back straight, keep the load close, turn with your feet (don’t twist). Push heavy things instead of pulling.'],
    ['💨 Air gun', 'Turn compressed air for cleaning down below 30 psi, and keep your safety glasses on. Never point it at anyone or at your skin.'],
    ['🚘 Hood', 'Prop the hood with its real prop rod or strut, not a stick or a friend.']
  ];

  function shade(hex, f) { var n = parseInt(hex.slice(1), 16); return 'rgb(' + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(v * f); }).join(',') + ')'; }
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function lerpP(a, b, k) { return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; }
  function ease(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ======== poses (local units, facing right, feet on y = 0) ======== */
  var POSE = {
    stand: { ank: [0, 0], knee: [3, -86], hip: [0, -172], sh: [0, -302], head: [6, -342], hand: [12, -146], hand2: [-6, -148] },
    squat: { ank: [0, 0], knee: [50, -70], hip: [-35, -95], sh: [-5, -222], head: [4, -261] },
    stoop: { ank: [0, 0], knee: [2, -86], hip: [-25, -168], sh: [93, -223], head: [130, -238] },
    squatStoop: { ank: [0, 0], knee: [50, -70], hip: [-35, -95], sh: [85, -140], head: [122, -152] },
    push: { ank: [10, 0], ank2: [-40, 0], knee: [18, -86], knee2: [-24, -84], hip: [-6, -170], sh: [40, -292], head: [54, -330], hand: [96, -200], hand2: [92, -196] }
  };
  function cp(P) { var o = {}; for (var k in P) o[k] = P[k].slice(); return o; }
  function mixPose(A, B, k) {
    var o = {}, keys = ['ank', 'ank2', 'knee', 'knee2', 'hip', 'sh', 'head', 'hand', 'hand2'];
    keys.forEach(function (key) {
      var a = A[key] || (key === 'ank2' ? A.ank : key === 'knee2' ? A.knee : key === 'hand2' ? A.hand : null);
      var b = B[key] || (key === 'ank2' ? B.ank : key === 'knee2' ? B.knee : key === 'hand2' ? B.hand : null);
      if (a && b) o[key] = lerpP(a, b, k);
    });
    return o;
  }
  function walkPose(s, base) {
    var P = cp(base || POSE.stand);
    P.ank = [22 * s, 0]; P.ank2 = [-22 * s, 0]; P.knee = [8 + 10 * s, -86]; P.knee2 = [8 - 10 * s, -86];
    if (!base) { P.hand = [-14 * s + 6, -160]; P.hand2 = [14 * s - 6, -160]; }
    return P;
  }

  function css() {
    if (document.getElementById('shoprules-css')) return;
    var s = document.createElement('style'); s.id = 'shoprules-css';
    s.textContent =
      '.sr-lbl{font:800 26px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
      '.sr-plain{pointer-events:none}.sr-dk{font:800 26px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
      '.sr-btn{cursor:pointer}.sr-btn text{font-weight:900;font-family:system-ui,sans-serif;pointer-events:none}.sr-btn:focus{outline:none}.sr-btn:focus-visible rect{stroke:#fff;stroke-width:5}' +
      '.sr-grab{cursor:grab}.sr-grab.drag{cursor:grabbing}' +
      '.sr-tap{cursor:pointer}.sr-sel{filter:drop-shadow(0 0 10px #ffe14d) drop-shadow(0 0 4px #ffe14d) drop-shadow(0 10px 8px rgba(0,0,0,.4))}' +
      '.sr-cap{font:900 76px system-ui,sans-serif;fill:#ffe14d;stroke:#7a1400;stroke-width:10px;paint-order:stroke;pointer-events:none}' +
      '.sr-bub{font:800 26px system-ui,sans-serif;fill:#1d2230;pointer-events:none}' +
      '.sr-tgt{fill:rgba(255,225,77,.18);stroke:#ffcf33;stroke-width:6;stroke-dasharray:16 10;pointer-events:none;animation:srpulse 1.1s ease-in-out infinite}@keyframes srpulse{50%{opacity:.4}}' +
      '.sr-top{font:800 27px system-ui,sans-serif;pointer-events:none}' +
      '.sr-recap{margin:8px 0 0;padding:0;list-style:none}.sr-recap li{padding:7px 0;border-top:1px solid var(--line)}' +
      '@media (prefers-reduced-motion:reduce){.sr-tgt{animation:none}}';
    document.head.appendChild(s);
  }

  CC.sims.shoprules = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, sfx = F.sfx, rnd = F.rnd;
    var st;
    box.innerHTML = '<div class="simbar"><div class="simstep" id="srstep"></div><div class="simstats" id="srstats"></div></div>' +
      '<div class="simwrap"><svg class="sim sr-svg" id="srsvg" viewBox="0 0 1600 1000" aria-label="A school auto shop with five safety stations"></svg></div>' +
      '<div id="srfb" class="simfb"></div><div class="actions" id="sract"></div>';
    var svg = document.getElementById('srsvg'), stepEl = document.getElementById('srstep'), fb = document.getElementById('srfb'), act = document.getElementById('sract'), stats = document.getElementById('srstats');

    /* ======== small helpers ======== */
    function alive() { return document.body.contains(svg); }
    function say(html, text, kind) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text, 'Read'); }
    function bar(m) { stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(m); }
    function showStats() { stats.innerHTML = '<span>Station ' + Math.min(st.s + 1, STATIONS.length) + ' / ' + STATIONS.length + '</span><span>Mistakes: ' + st.mistakes + '</span>'; }
    function nextOn(els) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      [].forEach.call(els || [], function (e) { if (e) e.classList.add('cc-next'); });
    }
    function tween(ms, fn, done) {
      if (RM) ms = Math.min(ms, 1);
      var t0 = performance.now(), tok = st.tok;
      (function f(now) {
        if (!alive() || tok !== st.tok) return;
        var k = Math.min(1, (now - t0) / ms); fn(k);
        if (k < 1) requestAnimationFrame(f); else if (done) done();
      })(t0);
    }
    function later(ms, fn) { var tok = st.tok; setTimeout(function () { if (alive() && tok === st.tok) fn(); }, RM ? Math.min(ms, 400) : ms); }
    function txt(parent, x, y, s, cls, attrs) { var a = { x: x, y: y, class: cls === undefined ? 'sr-lbl' : (cls || 'sr-plain') }; for (var k in attrs || {}) a[k] = attrs[k]; var t = mk('text', a, parent); t.textContent = s; return t; }
    function caption(x, y, s) {
      var t = txt(st.fx, x, y, s, 'sr-cap', { 'text-anchor': 'middle' });
      t.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)', offset: 0.25 }, { opacity: 1 }], { duration: RM ? 1 : 500, fill: 'forwards' });
      return t;
    }
    function flash(color) { var wrap = svg.closest('.simwrap'); if (!wrap) return; var d = document.createElement('div'); d.className = 'simflash'; if (color) d.style.background = color; wrap.appendChild(d); setTimeout(function () { d.remove(); }, 700); }
    function shake() { var w = svg.closest('.simwrap'); if (!w || RM) return; w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
    function ouch() { F.noise(0.25, 0.4, 900); F.tone(160, 0.3, 0.25, 'sawtooth'); }
    function horn() { F.tone(415, 0.45, 0.18, 'square'); F.tone(523, 0.45, 0.14, 'square'); }
    function pain(x, y) {
      var g = mk('g', {}, st.fx);
      mk('circle', { cx: x, cy: y, r: 44, fill: 'rgba(255,40,40,.35)' }, g);
      mk('path', { d: 'M ' + (x - 40) + ',' + y + ' l 14,-18 l 12,22 l 14,-26 l 12,24 l 14,-18', fill: 'none', stroke: '#ff2a2a', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      g.animate([{ opacity: 0.2 }, { opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }], { duration: RM ? 1 : 700, fill: 'forwards' });
      return g;
    }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; var q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; }

    /* a big button drawn in the picture */
    function btn(parent, x, y, w, h, label, fn, o) {
      o = o || {};
      var fs = o.fs || 30;
      var g = mk('g', { class: 'sr-btn', role: 'button', tabindex: 0, 'aria-label': label }, parent);
      mk('rect', { x: x, y: y, width: w, height: h, rx: 18, fill: o.fill || '#f5c537', stroke: o.stroke || '#7a5a00', 'stroke-width': 3 }, g);
      txt(g, x + w / 2, y + h / 2 + fs * 0.36, label, '', { 'text-anchor': 'middle', style: 'font-size:' + fs + 'px;fill:' + (o.color || '#1b1a08') });
      var run = function (ev) { if (st.busy && !o.always) return; F.audio(); fn(ev); };
      g.addEventListener('click', run);
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); run(ev); } });
      return g;
    }
    function choice(parent, x, y, w, h, label, fn) { return btn(parent, x, y, w, h, label, fn, { fill: '#2a3550', stroke: '#9fb3e0', color: '#ffffff', fs: 28 }); }
    /* a hold button (pointer down = start, up = stop) */
    function holdify(g, down, up) {
      var on = false;
      g.addEventListener('pointerdown', function (ev) { if (st.busy) return; ev.preventDefault(); F.audio(); try { g.setPointerCapture(ev.pointerId); } catch (e) {} on = true; down(); });
      var stop = function () { if (!on) return; on = false; up(); };
      g.addEventListener('pointerup', stop); g.addEventListener('pointercancel', stop); g.addEventListener('lostpointercapture', stop);
      g.addEventListener('keydown', function (ev) { if ((ev.key === ' ' || ev.key === 'Enter') && !on && !st.busy) { ev.preventDefault(); on = true; down(); } });
      g.addEventListener('keyup', function (ev) { if (ev.key === ' ' || ev.key === 'Enter') stop(); });
      return function () { on = false; };
    }
    /* drag helper: o.start(p), o.move(p), o.end(p, moved) */
    function draggable(el, o) {
      el.classList.add('sr-grab');
      el.addEventListener('pointerdown', function (ev) {
        if (st.busy || (o.ok && !o.ok())) return;
        ev.preventDefault(); ev.stopPropagation(); F.audio();
        var p0 = toSvg(ev), moved = false, id = ev.pointerId;
        try { el.setPointerCapture(id); } catch (e) {}
        el.classList.add('drag');
        if (o.start) o.start(p0);
        try { el.setPointerCapture(id); } catch (e) {} /* again, in case start() moved it in the DOM */
        function mv(e) { var p = toSvg(e); if (!moved && dist(p, p0) > 6) moved = true; if (o.move) o.move(p); }
        function up(e) {
          el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
          el.classList.remove('drag');
          if (moved && st.pk) unsel();
          if (o.end) o.end(toSvg(e), moved);
          if (!moved && o.tap && !st.busy) pick(el, o.tap);
        }
        el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      });
    }
    /* tap a thing, then tap where it goes (for students who can't drag). drop(p) gets the tapped point. */
    function unsel() { if (st.pk) st.pk.el.classList.remove('sr-sel'); st.pk = null; }
    function pick(el, t) {
      if (st.pk && st.pk.el === el) { unsel(); fb.innerHTML = ''; if (t.again) t.again(); return; }
      unsel(); st.pk = { el: el, drop: t.drop, again: t.again }; el.classList.add('sr-sel');
      say(ui.esc(t.msg), t.msg, '');
      bar(t.msg); nextOn([el].concat(t.glow || []));
    }
    svg.addEventListener('click', function (ev) {
      if (!st.pk) return;
      if (st.busy || !document.body.contains(st.pk.el)) return unsel();
      for (var e = ev.target; e && e !== svg; e = e.parentNode) {
        if (e === st.pk.el) return;
        if (e.getAttribute && e.getAttribute('role') === 'button') return unsel();
      }
      st.pk.drop(toSvg(ev));
    });
    box.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && st.pk) { var k = st.pk; unsel(); fb.innerHTML = ''; if (k.again) k.again(); } });
    function bubble(x, y, s, o) {
      o = o || {};
      var w = Math.max(120, s.length * 14.2 + 44), h = 60, bx = Math.max(12, Math.min(1588 - w, x - w / 2)), by = y - h - 22;
      var g = mk('g', {}, o.parent || st.fx);
      mk('path', { d: 'M ' + (x - 14) + ',' + (by + h - 2) + ' L ' + x + ',' + y + ' L ' + (x + 14) + ',' + (by + h - 2) + ' Z', fill: '#fff', stroke: '#1d2230', 'stroke-width': 3 }, g);
      mk('rect', { x: bx, y: by, width: w, height: h, rx: 18, fill: '#fff', stroke: '#1d2230', 'stroke-width': 3 }, g);
      mk('rect', { x: x - 12, y: by + h - 4, width: 24, height: 6, fill: '#fff' }, g);
      txt(g, bx + w / 2, by + 40, s, 'sr-bub', { 'text-anchor': 'middle' });
      if (!RM) g.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 220, fill: 'forwards' });
      return g;
    }

    /* the Next / Try again button: one under the picture and one in it */
    function actBtn(label, fn) {
      act.innerHTML = '<button class="btn primary" id="sractb">' + ui.esc(label) + '</button>';
      var b = document.getElementById('sractb');
      var run = function () { actClear(); fn(); };
      b.onclick = run;
      st.ui.innerHTML = '';
      mk('rect', { x: 556, y: 106, width: 488, height: 88, rx: 22, fill: 'rgba(0,0,0,.35)' }, st.ui);
      var g = btn(st.ui, 560, 102, 480, 84, label, run, { fs: 34, always: true });
      nextOn([g, b]);
    }
    function actClear() { act.innerHTML = ''; st.ui.innerHTML = ''; }

    /* a mistake: the result has already played; now why + the right way */
    function oops(o) {
      unsel(); st.mistakes++; st.miss.push(STATIONS[st.s].name + ': ' + o.title); showStats();
      st.busy = true;
      say('<b>✗ ' + ui.esc(o.title) + '</b> ' + ui.esc(o.why) + '<div class="rightans">✓ ' + ui.esc(o.right) + '</div>',
        o.title + ' ' + o.why + ' The right way: ' + o.right, 'bad');
      bar('Read why, then tap Try again.');
      actBtn('Try again', function () { st.fx.innerHTML = ''; fb.innerHTML = ''; st.busy = false; o.retry(); });
    }
    function watch() { bar('Watch what happens.'); fb.innerHTML = ''; }
    function good(html, text) { say('<b>✓ ' + html + '</b>', text, 'good'); }

    /* ======== people ======== */
    function elbowOf(a, b, L, sign) {
      var d = dist(a, b), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      if (d >= 2 * L || d < 1) return [mx, my];
      var hgt = Math.sqrt(L * L - d * d / 4), dx = (b[0] - a[0]) / d, dy = (b[1] - a[1]) / d;
      return [mx - dy * hgt * sign, my + dx * hgt * sign];
    }
    function limb(g, pts, color, w) { mk('polyline', { points: pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' '), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); }
    function drawBody(g, P, o) {
      g.innerHTML = '';
      var skin = o.skin || '#c98d63', shirt = o.shirt || '#4a6fa5', pants = o.pants || '#2f3b52', hair = o.hair || '#3a2618';
      var ank2 = P.ank2 || P.ank, knee2 = P.knee2 || P.knee, hand = P.hand || [14, -160], hand2 = P.hand2 || hand;
      limb(g, [P.hip, knee2, ank2], shade(pants, 0.78), 28);
      mk('ellipse', { cx: ank2[0] + 12, cy: ank2[1] - 7, rx: 24, ry: 10, fill: '#1e1e22' }, g);
      limb(g, [P.sh, elbowOf(P.sh, hand2, 80, 1), hand2], shade(shirt, 0.78), 20);
      mk('circle', { cx: hand2[0], cy: hand2[1], r: 11, fill: shade(skin, 0.85) }, g);
      limb(g, [P.hip, P.knee, P.ank], pants, 30);
      mk('ellipse', { cx: P.ank[0] + 12, cy: P.ank[1] - 7, rx: 25, ry: 11, fill: '#2b2b2f' }, g);
      mk('line', { x1: P.hip[0], y1: P.hip[1], x2: P.sh[0], y2: P.sh[1], stroke: shirt, 'stroke-width': 62, 'stroke-linecap': 'round' }, g);
      if (o.lanyard) mk('path', { d: 'M ' + (P.sh[0] - 6) + ',' + (P.sh[1] - 8) + ' L ' + (P.sh[0] + 14) + ',' + (P.sh[1] + 60) + ' L ' + (P.sh[0] + 22) + ',' + (P.sh[1] - 8), fill: 'none', stroke: '#e8c547', 'stroke-width': 4 }, g);
      if (o.lanyard) mk('rect', { x: P.sh[0] + 4, y: P.sh[1] + 58, width: 22, height: 28, rx: 4, fill: '#fff', stroke: '#888' }, g);
      var hd = P.head;
      mk('line', { x1: P.sh[0], y1: P.sh[1], x2: hd[0], y2: hd[1], stroke: skin, 'stroke-width': 18, 'stroke-linecap': 'round' }, g);
      mk('circle', { cx: hd[0], cy: hd[1], r: 30, fill: skin }, g);
      mk('path', { d: 'M ' + (hd[0] - 31) + ',' + (hd[1] + 6) + ' A 31 31 0 0 1 ' + (hd[0] + 28) + ',' + (hd[1] - 14) + ' Q ' + (hd[0] + 6) + ',' + (hd[1] - 18) + ' ' + (hd[0] - 8) + ',' + (hd[1] - 6) + ' Q ' + (hd[0] - 18) + ',' + (hd[1] + 6) + ' ' + (hd[0] - 31) + ',' + (hd[1] + 6) + ' Z', fill: hair }, g);
      if (o.long) mk('path', { d: 'M ' + (hd[0] - 30) + ',' + hd[1] + ' q -8,40 6,56 q 10,-10 14,-40 z', fill: hair }, g);
      mk('circle', { cx: hd[0] + 15, cy: hd[1] - 4, r: 4, fill: '#1b1b1b' }, g);
      if (o.glasses) mk('rect', { x: hd[0] + 6, y: hd[1] - 12, width: 26, height: 14, rx: 5, fill: 'rgba(150,210,255,.45)', stroke: '#222', 'stroke-width': 3 }, g);
      mk('path', { d: 'M ' + (hd[0] + 22) + ',' + (hd[1] + 12) + ' q 6,2 8,-2', fill: 'none', stroke: '#6b3b2a', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      limb(g, [P.sh, elbowOf(P.sh, hand, 80, 1), hand], shirt, 22);
      mk('circle', { cx: hand[0], cy: hand[1], r: 12, fill: skin }, g);
    }
    function person(parent, x, y, o) {
      var p = { x: x, y: y, f: o.f || 1, S: o.S || 1.15, o: o, g: mk('g', {}, parent) };
      p.inner = mk('g', {}, p.g);
      p.place = function () { p.g.setAttribute('transform', 'translate(' + p.x + ',' + p.y + ') scale(' + (p.f * p.S) + ',' + p.S + ')'); };
      p.pose = function (P) { p.P = P; drawBody(p.inner, P, o); };
      p.w = function (l) { return [p.x + p.f * p.S * l[0], p.y + p.S * l[1]]; }; /* local to world */
      p.l = function (w) { return [(w[0] - p.x) / (p.f * p.S), (w[1] - p.y) / p.S]; }; /* world to local */
      p.place(); p.pose(cp(o.P || POSE.stand));
      return p;
    }
    function walkTo(p, x, ms, done, o) {
      o = o || {};
      var x0 = p.x, steps = Math.max(2, Math.round(Math.abs(x - x0) / 70));
      if (!o.keepFace && x !== x0) p.f = x > x0 ? 1 : -1;
      tween(ms, function (k) {
        p.x = lerp(x0, x, k); p.place();
        var s = Math.sin(k * steps * Math.PI);
        p.pose(walkPose(k < 1 ? s : 0, o.base));
        if (o.each) o.each(k);
      }, function () { if (!o.base) p.pose(cp(POSE.stand)); if (done) done(); });
    }

    /* ======== scene frame ======== */
    function drawTop() {
      st.top.innerHTML = '';
      mk('rect', { x: 0, y: 0, width: 1600, height: 90, fill: '#151a26' }, st.top);
      STATIONS.forEach(function (s, i) {
        var x = 14 + i * 317, done = i < st.s, cur = i === st.s;
        mk('rect', { x: x, y: 13, width: 302, height: 64, rx: 32, fill: done ? '#1f6b47' : cur ? '#f5c537' : '#2a3142', stroke: cur ? '#fff6d6' : 'none', 'stroke-width': 3 }, st.top);
        txt(st.top, x + 151, 55, s.icon + ' ' + (i + 1) + '. ' + s.name, 'sr-top', { 'text-anchor': 'middle', fill: cur ? '#1b1a08' : done ? '#dfffee' : '#aab3c6' });
      });
    }
    function scene() {
      st.tok++; st.busy = false;
      st.sc.innerHTML = ''; st.fx.innerHTML = ''; st.ui.innerHTML = ''; act.innerHTML = ''; fb.innerHTML = '';
      drawTop(); showStats(); nextOn([]);
    }
    function wall(fl, color) {
      mk('rect', { x: 0, y: 90, width: 1600, height: fl - 90, fill: color || '#c9cfd8' }, st.sc);
      mk('rect', { x: 0, y: fl, width: 1600, height: 1000 - fl, fill: '#9a9ea6' }, st.sc);
      mk('rect', { x: 0, y: fl - 14, width: 1600, height: 14, fill: '#7d838e' }, st.sc);
    }
    function nextStation() {
      st.s++;
      if (st.s >= STATIONS.length) return done();
      [stDrive, stCord, stLift, stAir, stHood][st.s]();
    }
    function stationDone(html, text) {
      st.busy = true; good(html, text);
      var last = st.s >= STATIONS.length - 1;
      bar(last ? 'Tap See my results.' : 'Tap Next station.');
      actBtn(last ? 'See my results' : 'Next station ➜', function () { st.busy = false; nextStation(); });
    }
    function intro(html, text) { say(html, text, ''); }

    /* ======== 1. DRIVE IN ======== */
    function carSide(g, color) {
      mk('ellipse', { cx: 210, cy: 0, rx: 220, ry: 10, fill: '#000', opacity: 0.2 }, g);
      mk('path', { d: 'M 10,-40 L 10,-95 Q 14,-108 40,-112 L 110,-118 L 160,-170 Q 175,-182 200,-182 L 300,-182 Q 322,-182 336,-168 L 372,-122 L 405,-114 Q 420,-110 420,-92 L 420,-42 Q 420,-30 408,-30 L 385,-30 A 56 56 0 0 0 273,-30 L 146,-30 A 56 56 0 0 0 34,-30 L 22,-30 Q 10,-30 10,-40 Z', fill: color, stroke: shade(color, 0.6), 'stroke-width': 3 }, g);
      mk('path', { d: 'M 125,-120 L 166,-166 Q 172,-172 182,-172 L 250,-172 L 250,-122 Z', fill: '#bfe3f5', stroke: '#2b2b2f', 'stroke-width': 3 }, g);
      mk('path', { d: 'M 262,-172 L 298,-172 Q 316,-172 328,-160 L 356,-122 L 262,-122 Z', fill: '#bfe3f5', stroke: '#2b2b2f', 'stroke-width': 3 }, g);
      mk('rect', { x: 400, y: -100, width: 18, height: 16, rx: 4, fill: '#fff6c0' }, g);
      mk('rect', { x: 10, y: -98, width: 12, height: 18, rx: 3, fill: '#ff4b3a' }, g);
      mk('line', { x1: 250, y1: -110, x2: 250, y2: -40, stroke: shade(color, 0.6), 'stroke-width': 3 }, g);
      [90, 329].forEach(function (cx) {
        mk('circle', { cx: cx, cy: -44, r: 44, fill: '#1e1e22' }, g);
        mk('circle', { cx: cx, cy: -44, r: 22, fill: '#b9bec7' }, g);
      });
    }
    function stDrive() {
      scene();
      var sc = st.sc, FL = 720, D = st.d = { told: false, pumps: 0, honked: false, x: 0, rolling: false };
      mk('rect', { x: 0, y: 90, width: 560, height: FL - 90, fill: 'url(#srsky)' }, sc);
      mk('rect', { x: 0, y: FL, width: 560, height: 65, fill: '#4b4f56' }, sc);
      mk('circle', { cx: 120, cy: 260, r: 70, fill: '#6fae5b' }, sc); mk('rect', { x: 112, y: 300, width: 16, height: 120, fill: '#6b4a2b' }, sc);
      mk('rect', { x: 560, y: 90, width: 1040, height: FL - 90, fill: '#c9cfd8' }, sc);
      mk('rect', { x: 560, y: FL, width: 1040, height: 65, fill: '#9a9ea6' }, sc);
      mk('rect', { x: 760, y: 230, width: 300, height: 170, rx: 8, fill: '#a9b2bf', stroke: '#7d8796', 'stroke-width': 4 }, sc);
      for (var i = 0; i < 6; i++) mk('circle', { cx: 790 + i * 48, cy: 270, r: 8, fill: '#7d8796' }, sc);
      txt(sc, 910, 360, 'Tool board', 'sr-dk', { 'text-anchor': 'middle' });
      mk('rect', { x: 540, y: 90, width: 44, height: FL - 90, fill: '#5d6470' }, sc);
      mk('rect', { x: 520, y: 92, width: 300, height: 56, rx: 10, fill: '#7b828e' }, sc);
      txt(sc, 670, 130, 'Bay door', 'sr-lbl', { 'text-anchor': 'middle' });
      mk('rect', { x: 1186, y: FL, width: 16, height: 65, fill: '#f5c537' }, sc);
      txt(sc, 1212, FL + 46, 'STOP LINE', 'sr-dk');
      D.teach = person(sc, 1490, FL, { f: -1, shirt: '#7b4fa0', pants: '#3b3b46', hair: '#7a5230', skin: '#e0ac85', lanyard: true, glasses: true });
      txt(sc, 1490, 766, 'Teacher', 'sr-lbl', { 'text-anchor': 'middle' });
      D.mate = person(sc, 650, FL, { f: -1, shirt: '#3f8f6b', pants: '#45506a', hair: '#1d1410', skin: '#8d5a3b' });
      D.car = mk('g', {}, sc); carSide(D.car, '#c0392b');
      D.driver = mk('circle', { cx: 300, cy: -146, r: 18, fill: '#c98d63' }, D.car);
      D.friend = mk('circle', { cx: 200, cy: -146, r: 18, fill: '#8d5a3b', opacity: 0 }, D.car);
      txt(sc, 250, FL + 48, 'You', 'sr-lbl', { 'text-anchor': 'middle' }).setAttribute('id', 'srdrvlbl');
      placeCar();
      D.panel = mk('g', {}, sc);
      mk('rect', { x: 0, y: 785, width: 1600, height: 215, fill: '#1f2433' }, sc);
      sc.appendChild(D.panel);
      intro('<b>Station 1: Drive a car into the shop.</b> The car is outside the bay door. Your friend walks up.', 'Station 1: Drive a car into the shop. The car is outside the bay door. Your friend walks up.');
      friendAsk();
    }
    function placeCar() { var D = st.d; D.car.setAttribute('transform', 'translate(' + (40 + D.x) + ',720)'); var l = document.getElementById('srdrvlbl'); if (l) l.setAttribute('x', 290 + D.x); }
    function friendAsk() {
      var D = st.d; D.panel.innerHTML = ''; st.fx.innerHTML = '';
      D.mate.x = 650; D.mate.f = -1; D.mate.place(); D.mate.g.style.display = ''; D.mate.pose(cp(POSE.stand)); D.friend.setAttribute('opacity', 0);
      bubble(650, 280, 'Can I ride in with you?');
      var q = 'Answer your friend: can they ride in the car with you?';
      bar(q);
      var a = choice(D.panel, 120, 830, 620, 120, 'Sure, hop in!', function () { friendPick(true); });
      var b = choice(D.panel, 860, 830, 620, 120, 'No. Walk in and meet me.', function () { friendPick(false); });
      nextOn([a, b]);
    }
    function friendPick(yes) {
      var D = st.d; st.busy = true; nextOn([]); watch(); st.fx.innerHTML = ''; D.panel.innerHTML = '';
      if (yes) {
        walkTo(D.mate, 300, 900, function () {
          D.mate.g.style.display = 'none'; D.friend.setAttribute('opacity', 1); sfx.click();
          later(400, function () {
            bubble(1450, 290, 'Hold it! Out of the car!'); F.tone(880, 0.15, 0.15, 'square');
            later(900, function () {
              oops({ title: 'Only one person in a car.', why: 'Shop rule: one person in a car at a time. A rider is one more person who can get hurt, and it turns into horseplay.', right: 'Say no. Your friend walks in and meets you inside.', retry: friendAsk });
            });
          });
        });
        return;
      }
      bubble(650, 280, 'OK, see you inside.');
      later(700, function () {
        st.fx.innerHTML = '';
        walkTo(D.mate, 1000, 1000, function () {
          D.mate.f = -1; D.mate.place(); st.busy = false;
          say('<b>✓ Right.</b> One person in a car at a time. No horseplay.', 'Right. One person in a car at a time. No horseplay.', 'good');
          drawControls(); driveBar();
        });
      });
    }
    function drawControls() {
      var D = st.d, P = D.panel; P.innerHTML = '';
      /* tell the teacher */
      D.cTeach = mk('g', { class: 'sr-btn', role: 'button', tabindex: 0, 'aria-label': 'Tell the teacher' }, P);
      D.cTeachR = mk('rect', { x: 30, y: 830, width: 350, height: 120, rx: 18, fill: '#2a3550', stroke: '#9fb3e0', 'stroke-width': 3 }, D.cTeach);
      D.cTeachT = txt(D.cTeach, 205, 902, '🙋 Tell the teacher', '', { 'text-anchor': 'middle', style: 'font-size:30px;fill:#fff' });
      D.cTeach.addEventListener('click', function () { if (!st.busy) { F.audio(); tapTeach(); } });
      /* brake pedal */
      D.cBrake = mk('g', { class: 'sr-tap', role: 'button', tabindex: 0, 'aria-label': 'Brake pedal' }, P);
      mk('rect', { x: 420, y: 800, width: 380, height: 180, rx: 16, fill: '#262c3d' }, D.cBrake);
      mk('line', { x1: 520, y1: 806, x2: 520, y2: 880, stroke: '#666b78', 'stroke-width': 12 }, D.cBrake);
      D.pad = mk('g', {}, D.cBrake);
      mk('rect', { x: 455, y: 870, width: 130, height: 56, rx: 12, fill: '#4b505c', stroke: '#9aa0ad', 'stroke-width': 3 }, D.pad);
      for (var i = 0; i < 4; i++) mk('line', { x1: 470, y1: 882 + i * 11, x2: 570, y2: 882 + i * 11, stroke: '#2b2e36', 'stroke-width': 4 }, D.pad);
      txt(D.cBrake, 605, 860, 'Brake pedal', 'sr-lbl', {});
      txt(D.cBrake, 605, 896, 'tap to pump', 'sr-lbl', { style: 'font-size:24px' });
      D.dots = [0, 1, 2].map(function (k) { return mk('circle', { cx: 625 + k * 40, cy: 940, r: 13, fill: '#3a4152', stroke: '#9aa0ad', 'stroke-width': 3 }, D.cBrake); });
      D.cBrake.addEventListener('click', function () { if (!st.busy) { F.audio(); tapBrake(); } });
      /* horn */
      D.cHorn = mk('g', { class: 'sr-tap', role: 'button', tabindex: 0, 'aria-label': 'Horn' }, P);
      mk('rect', { x: 840, y: 800, width: 350, height: 180, rx: 16, fill: '#262c3d' }, D.cHorn);
      mk('circle', { cx: 935, cy: 890, r: 74, fill: 'none', stroke: '#11141c', 'stroke-width': 18 }, D.cHorn);
      mk('rect', { x: 865, y: 880, width: 140, height: 18, fill: '#11141c' }, D.cHorn);
      mk('circle', { cx: 935, cy: 890, r: 38, fill: '#3a4152', stroke: '#9aa0ad', 'stroke-width': 3 }, D.cHorn);
      txt(D.cHorn, 935, 899, '📯', '', { 'text-anchor': 'middle', style: 'font-size:28px' });
      txt(D.cHorn, 1030, 880, 'Horn', 'sr-lbl', {});
      D.hornT = txt(D.cHorn, 1030, 916, 'tap to honk', 'sr-lbl', { style: 'font-size:24px' });
      D.cHorn.addEventListener('click', function () { if (!st.busy) { F.audio(); tapHorn(); } });
      /* gas */
      D.cGas = mk('g', { class: 'sr-tap', role: 'button', tabindex: 0, 'aria-label': 'Gas pedal, hold to roll' }, P);
      mk('rect', { x: 1220, y: 800, width: 360, height: 180, rx: 16, fill: '#262c3d' }, D.cGas);
      D.gasPad = mk('rect', { x: 1250, y: 815, width: 62, height: 150, rx: 12, fill: '#4b505c', stroke: '#9aa0ad', 'stroke-width': 3 }, D.cGas);
      txt(D.cGas, 1330, 880, 'Gas pedal', 'sr-lbl', {});
      txt(D.cGas, 1330, 916, 'hold to roll', 'sr-lbl', { style: 'font-size:24px' });
      holdify(D.cGas, gasDown, gasUp);
      [D.cTeach, D.cBrake, D.cHorn].forEach(function (g) { g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); g.dispatchEvent(new MouseEvent('click')); } }); });
      refreshControls();
    }
    function refreshControls() {
      var D = st.d;
      D.cTeachR.setAttribute('fill', D.told ? '#1f6b47' : '#2a3550');
      D.cTeachT.textContent = D.told ? '🙋 Teacher knows' : '🙋 Tell the teacher';
      D.dots.forEach(function (c, k) { c.setAttribute('fill', k < D.pumps ? '#3ecf8e' : '#3a4152'); });
      D.hornT.textContent = D.honked ? 'honked' : 'tap to honk';
    }
    function driveBar() {
      var D = st.d;
      if (D.pumps > 0 && D.pumps < 3) { bar('Keep pumping: tap the brake pedal again.'); nextOn([D.cBrake]); return; }
      if (D.told && D.pumps >= 3 && D.honked) { bar('Hold the gas pedal to roll in slowly.'); nextOn([D.cGas]); return; }
      bar('Use the controls below in the right order. Tap the ' + (D.told ? 'next' : 'first') + ' one.');
      var els = [D.cGas]; if (!D.told) els.push(D.cTeach); if (D.pumps < 3) els.push(D.cBrake); if (!D.honked) els.push(D.cHorn);
      nextOn(els);
    }
    function teacherFirst(what) {
      var D = st.d; st.busy = true; nextOn([]); watch();
      bubble(1450, 290, 'Hey! Ask me first!'); F.tone(880, 0.15, 0.15, 'square');
      later(900, function () {
        oops({ title: 'Tell the teacher first.', why: 'You went to ' + what + ' before the teacher knew. The teacher has to know before you drive a car in or out.', right: 'Order: tell the teacher, pump the brake pedal, honk, then roll in slowly.', retry: function () { st.fx.innerHTML = ''; driveBar(); } });
      });
    }
    function tapTeach() {
      var D = st.d; if (D.told || D.rolling) return;
      D.told = true; refreshControls(); sfx.click(); st.fx.innerHTML = '';
      bubble(1450, 290, 'OK. Drive in slowly.');
      fb.innerHTML = ''; driveBar();
    }
    function tapBrake() {
      var D = st.d; if (D.rolling) return;
      if (!D.told) return teacherFirst('pump the brake');
      st.fx.innerHTML = '';
      var travel = [46, 26, 10][Math.min(D.pumps, 2)];
      D.pumps = Math.min(3, D.pumps + 1); refreshControls();
      F.tone(140, 0.08, 0.2, 'square');
      tween(260, function (k) { D.pad.setAttribute('transform', 'translate(0,' + (Math.sin(k * Math.PI) * travel) + ')'); });
      if (D.pumps === 3) { fb.innerHTML = ''; say('<b>✓ The pedal feels firm now.</b> Each pump went less far down.', 'The pedal feels firm now. Each pump went less far down.', 'good'); }
      driveBar();
    }
    function tapHorn() {
      var D = st.d; if (D.rolling) return;
      if (!D.told) { horn(); return teacherFirst('honk'); }
      if (D.honked) { horn(); return; }
      if (D.pumps < 3) {
        horn(); st.busy = true; nextOn([]); watch();
        bubble(D.mate.x, 300, 'Huh? Nothing is moving.');
        later(1000, function () {
          oops({ title: 'Too early to honk.', why: 'A honk tells everyone a car is moving now. Get the car ready first: pump the brake pedal until it feels firm.', right: 'Tell the teacher, pump the brake pedal, honk, and then roll in right away.', retry: function () { st.fx.innerHTML = ''; driveBar(); } });
        });
        return;
      }
      horn(); D.honked = true; refreshControls(); st.busy = true; nextOn([]); watch(); fb.innerHTML = '';
      bubble(D.mate.x, 300, 'A car is coming in!');
      later(500, function () {
        walkTo(D.mate, 1340, 1100, function () { D.mate.f = -1; D.mate.place(); st.fx.innerHTML = ''; st.busy = false; driveBar(); });
      });
    }
    function gasDown() {
      var D = st.d; if (D.rolling) return;
      st.fx.innerHTML = ''; D.gasPad.setAttribute('transform', 'translate(0,10)');
      if (!D.told || D.pumps < 3 || !D.honked) { gasWrong(); return; }
      D.rolling = true; fb.innerHTML = ''; sfx.vroom();
      bar('Keep holding the gas until you reach the stop line.'); nextOn([D.cGas]);
      var t0 = performance.now(), tok = st.tok, x0 = D.x;
      (function f(now) {
        if (!alive() || tok !== st.tok || !D.rolling) return;
        D.x = Math.min(726, x0 + (now - t0) * 0.17); placeCar();
        if (D.x >= 726) { D.rolling = false; arrived(); return; }
        requestAnimationFrame(f);
      })(t0);
    }
    function gasUp() {
      var D = st.d; D.gasPad.setAttribute('transform', '');
      if (D.rolling) { D.rolling = false; bar('Hold the gas pedal again to roll to the stop line.'); nextOn([D.cGas]); }
    }
    function gasWrong() {
      var D = st.d; st.busy = true; nextOn([]); watch();
      var x0 = D.x, back = function () { D.gasPad.setAttribute('transform', ''); D.x = 0; placeCar(); st.fx.innerHTML = ''; D.mate.x = D.honked ? 1340 : 1000; D.mate.f = -1; D.mate.place(); D.mate.pose(cp(POSE.stand)); driveBar(); };
      if (!D.told) {
        tween(500, function (k) { D.x = x0 + 70 * k; placeCar(); }, function () {
          bubble(1450, 290, 'STOP! Nobody told me!'); F.tone(880, 0.25, 0.18, 'square');
          later(1000, function () { oops({ title: 'You didn’t tell the teacher.', why: 'A car moved and the teacher didn’t know. The teacher has to know before you drive a car in or out.', right: 'Tell the teacher, pump the brake pedal, honk, then roll in slowly.', retry: back }); });
        });
        return;
      }
      if (D.pumps < 3) {
        /* lurch: fast jump forward, hard stop */
        F.noise(0.3, 0.5, 500);
        tween(380, function (k) { D.x = x0 + 230 * Math.pow(k, 0.6); placeCar(); D.car.setAttribute('transform', D.car.getAttribute('transform') + ' rotate(' + (-3 * Math.sin(k * Math.PI)) + ',400,0)'); }, function () {
          placeCar(); shake(); caption(800, 480, 'LURCH!');
          if (!D.honked) { D.mate.pose({ ank: [0, -40], knee: [10, -120], hip: [0, -210], sh: [0, -340], head: [6, -380], hand: [40, -420], hand2: [-40, -420] }); bubble(D.mate.x, 300, 'Whoa!'); }
          later(1200, function () { oops({ title: 'You didn’t pump the brake pedal.', why: 'Pump the brake pedal before you move a car. Pumping makes sure the pedal is firm and the brakes are ready to stop you. The car lurched and you weren’t ready to stop it.', right: 'Tell the teacher, pump the brake pedal until it feels firm, honk, then roll in slowly.', retry: back }); });
        });
        return;
      }
      /* not honked: the classmate in the bay is startled */
      tween(900, function (k) { D.x = x0 + 260 * k; placeCar(); }, function () {
        D.mate.pose({ ank: [0, -50], knee: [10, -130], hip: [0, -220], sh: [0, -350], head: [6, -390], hand: [40, -430], hand2: [-40, -430] });
        F.tone(990, 0.12, 0.2, 'square'); shake(); bubble(D.mate.x, 280, 'Whoa! I didn’t know a car was coming!');
        later(1300, function () { oops({ title: 'You didn’t honk.', why: 'Your classmate didn’t know a car was coming and was almost hit. A honk warns everyone that a car is moving in or out.', right: 'Honk before you roll in or out, so people can step clear.', retry: back }); });
      });
    }
    function arrived() {
      var D = st.d; D.gasPad.setAttribute('transform', ''); F.tone(140, 0.08, 0.2, 'square');
      bubble(1450, 290, 'Nice and slow. Good job.');
      stationDone('Parked at the stop line.', 'Parked at the stop line. You told the teacher, pumped the brake, honked, and rolled in slowly.');
    }

    /* ======== 2. EXTENSION CORD ======== */
    function plugFace(g0, cx, cy, ground) {
      var g = mk('g', { transform: 'translate(' + cx + ',' + cy + ') scale(1.45) translate(' + (-cx) + ',' + (-cy) + ')' }, g0);
      mk('rect', { x: cx - 70, y: cy - 70, width: 140, height: 140, rx: 34, fill: '#f08a24', stroke: '#a85510', 'stroke-width': 4 }, g);
      mk('rect', { x: cx - 50, y: cy - 50, width: 100, height: 100, rx: 22, fill: '#e07a18' }, g);
      mk('rect', { x: cx - 34, y: cy - 38, width: 14, height: 44, rx: 3, fill: '#d9b24a', stroke: '#7a5a10', 'stroke-width': 2 }, g);
      mk('rect', { x: cx + 20, y: cy - 38, width: 14, height: 44, rx: 3, fill: '#d9b24a', stroke: '#7a5a10', 'stroke-width': 2 }, g);
      if (ground) mk('circle', { cx: cx, cy: cy + 30, r: 12, fill: '#d9b24a', stroke: '#7a5a10', 'stroke-width': 2 }, g);
    }
    function stCord() {
      scene();
      var sc = st.sc;
      mk('rect', { x: 0, y: 90, width: 1600, height: 910, fill: '#c9a877' }, sc);
      mk('rect', { x: 0, y: 90, width: 1600, height: 910, fill: 'url(#srpeg)' }, sc);
      intro('<b>Station 2: Power for a work light.</b> Three extension cords hang on the wall. Look closely at the plugs and the cords.', 'Station 2: Power for a work light. Three extension cords hang on the wall. Look closely at the plugs and the cords.');
      var kinds = shuffle(['good', 'two', 'cut']), cards = [];
      kinds.forEach(function (kind, i) {
        var cx = 300 + i * 500, g = mk('g', { class: 'sr-tap', role: 'button', tabindex: 0, 'aria-label': 'Cord ' + (i + 1) }, sc);
        mk('rect', { x: cx - 220, y: 140, width: 440, height: 760, rx: 24, fill: 'rgba(255,255,255,.18)', stroke: 'rgba(0,0,0,.15)', 'stroke-width': 3 }, g);
        mk('rect', { x: cx - 10, y: 160, width: 20, height: 50, rx: 6, fill: '#555' }, g);
        for (var r = 0; r < 4; r++) mk('ellipse', { cx: cx, cy: 300 + r * 6, rx: 130 - r * 6, ry: 90 - r * 4, fill: 'none', stroke: '#f08a24', 'stroke-width': 14 }, g);
        var mid = 482;
        if (kind === 'cut') {
          mk('path', { d: 'M ' + cx + ',390 L ' + cx + ',' + (mid - 40), stroke: '#f08a24', 'stroke-width': 18, fill: 'none' }, g);
          mk('path', { d: 'M ' + cx + ',' + (mid + 40) + ' L ' + cx + ',580', stroke: '#f08a24', 'stroke-width': 18, fill: 'none' }, g);
          mk('path', { d: 'M ' + (cx - 6) + ',' + (mid - 42) + ' q -14,40 -4,84', stroke: '#111', 'stroke-width': 8, fill: 'none' }, g);
          mk('path', { d: 'M ' + cx + ',' + (mid - 42) + ' q 4,40 0,84', stroke: '#f2f2f2', 'stroke-width': 8, fill: 'none' }, g);
          mk('path', { d: 'M ' + (cx + 6) + ',' + (mid - 42) + ' q 16,40 4,84', stroke: '#3fa34d', 'stroke-width': 8, fill: 'none' }, g);
          [[-8, -40], [8, -40], [-6, 0], [6, 0], [-10, 40], [10, 40]].forEach(function (c) { mk('circle', { cx: cx + c[0] * 1.6, cy: mid + c[1] * 0.95, r: 4, fill: '#d88a3a' }, g); });
          mk('path', { d: 'M ' + (cx - 10) + ',' + (mid - 40) + ' l -10,12 M ' + (cx + 10) + ',' + (mid - 40) + ' l 10,10 M ' + (cx - 10) + ',' + (mid + 40) + ' l -10,-10 M ' + (cx + 10) + ',' + (mid + 40) + ' l 11,-12', stroke: '#f08a24', 'stroke-width': 7 }, g);
        } else mk('path', { d: 'M ' + cx + ',390 L ' + cx + ',580', stroke: '#f08a24', 'stroke-width': 18, fill: 'none' }, g);
        plugFace(g, cx, 690, kind !== 'two');
        txt(g, cx, 880, 'Cord ' + (i + 1), 'sr-lbl', { 'text-anchor': 'middle', style: 'font-size:32px' });
        g.addEventListener('click', function () { if (!st.busy) { F.audio(); pickCord(kind, cx, g); } });
        g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (!st.busy) pickCord(kind, cx, g); } });
        cards.push(g);
      });
      st.cards = cards;
      cordAsk();
    }
    function cordAsk() { bar('Tap the cord that is safe to use.'); nextOn(st.cards); }
    function pickCord(kind, cx, g) {
      st.busy = true; nextOn([]); watch(); fb.innerHTML = '';
      if (kind === 'two') {
        var bolt = mk('path', { d: 'M ' + (cx + 40) + ',600 l -40,60 l 30,0 l -40,70 l 80,-90 l -32,0 l 34,-40 z', fill: '#ffe14d', stroke: '#7a5a00', 'stroke-width': 4 }, st.fx);
        F.sparks(st.fx, cx, 640, 18); flash('rgba(120,180,255,.55)'); shake(); caption(cx, 330, 'ZAP!');
        bolt.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }], { duration: 300, iterations: RM ? 1 : 3 });
        later(1100, function () {
          oops({ title: 'That plug has only two prongs.', why: 'A two-prong cord has no ground. If the tool shorts out, the electricity has no safe path and can go through you.', right: 'Use a grounded cord: three prongs (two flat blades and a round ground pin).', retry: cordAsk });
        });
        return;
      }
      if (kind === 'cut') {
        F.sparks(st.fx, cx, 482, 24); later(250, function () { F.sparks(st.fx, cx, 482, 16); });
        flash('rgba(255,200,80,.5)'); caption(cx, 330, 'ZZZT!');
        later(1100, function () {
          oops({ title: 'That cord is cut.', why: 'Bare wire at a cut can shock you or spark a fire. It has the right plug, but a cut cord is not safe.', right: 'Replace cut cords. Pick a three-prong grounded cord with no cuts.', retry: cordAsk });
        });
        return;
      }
      sfx.clip();
      good('Good pick: a grounded three-prong plug and no cuts.', 'Good pick: a grounded three-prong plug and no cuts.');
      later(900, runCord);
    }
    /* top-down floor plan: outlet on the left wall, walkway in the middle, work light on the right */
    function runCord() {
      st.tok++; st.busy = false;
      var sc = st.sc; sc.innerHTML = ''; st.fx.innerHTML = '';
      var C = st.c = { tapes: 0, placed: [false, false, false] };
      mk('rect', { x: 0, y: 90, width: 1600, height: 910, fill: '#a9adb4' }, sc);
      mk('rect', { x: 0, y: 90, width: 46, height: 910, fill: '#5d6470' }, sc);
      mk('rect', { x: 620, y: 90, width: 380, height: 910, fill: '#bfc3c9' }, sc);
      mk('rect', { x: 612, y: 90, width: 14, height: 910, fill: '#f5c537' }, sc);
      mk('rect', { x: 994, y: 90, width: 14, height: 910, fill: '#f5c537' }, sc);
      txt(sc, 810, 300, 'WALKWAY', 'sr-dk', { 'text-anchor': 'middle', style: 'font-size:40px;letter-spacing:6px;fill:#6f7480' });
      txt(sc, 810, 830, 'WALKWAY', 'sr-dk', { 'text-anchor': 'middle', style: 'font-size:40px;letter-spacing:6px;fill:#6f7480' });
      txt(sc, 60, 130, 'Seen from above', 'sr-lbl', { style: 'font-size:24px' });
      mk('rect', { x: 40, y: 494, width: 40, height: 60, rx: 6, fill: '#eee', stroke: '#555', 'stroke-width': 3 }, sc);
      txt(sc, 66, 470, 'Outlet', 'sr-lbl', {});
      mk('rect', { x: 1200, y: 360, width: 340, height: 360, rx: 10, fill: '#8a5a35', stroke: '#5b3a20', 'stroke-width': 5 }, sc);
      txt(sc, 1370, 400, 'Workbench', 'sr-lbl', { 'text-anchor': 'middle' });
      mk('circle', { cx: 1380, cy: 540, r: 56, fill: '#ffe680', stroke: '#8a6a00', 'stroke-width': 5 }, sc);
      txt(sc, 1380, 650, 'Work light', 'sr-lbl', { 'text-anchor': 'middle' });
      mk('line', { x1: 1324, y1: 540, x2: 1232, y2: 540, stroke: '#333', 'stroke-width': 10 }, sc);
      mk('rect', { x: 1206, y: 524, width: 30, height: 32, rx: 6, fill: '#333' }, sc);
      C.tgt = mk('circle', { cx: 1180, cy: 540, r: 54, class: 'sr-tgt' }, sc);
      C.tgtL = txt(sc, 1180, 470, 'Plug in here', 'sr-lbl', { 'text-anchor': 'middle' });
      C.cordP = mk('path', { fill: 'none', stroke: '#f08a24', 'stroke-width': 14, 'stroke-linecap': 'round' }, sc);
      C.coil = mk('g', {}, sc);
      for (var r = 0; r < 3; r++) mk('ellipse', { cx: 250, cy: 760, rx: 90 - r * 10, ry: 70 - r * 8, fill: 'none', stroke: '#f08a24', 'stroke-width': 12 }, C.coil);
      C.tapeL = mk('g', {}, sc);
      C.end = mk('g', { role: 'button', 'aria-label': 'End of the extension cord' }, sc);
      mk('circle', { cx: 0, cy: 0, r: 60, fill: 'transparent' }, C.end);
      mk('rect', { x: -34, y: -24, width: 68, height: 48, rx: 12, fill: '#f08a24', stroke: '#a85510', 'stroke-width': 4 }, C.end);
      mk('rect', { x: -20, y: -12, width: 40, height: 24, rx: 6, fill: '#c46a12' }, C.end);
      C.endLbl = txt(sc, 250, 880, 'Cord end: drag or tap it', 'sr-lbl', { 'text-anchor': 'middle' });
      C.e = [340, 760]; drawCord();
      draggable(C.end, {
        ok: function () { return !C.plugged; },
        move: function (p) { C.e = [Math.max(80, Math.min(1560, p[0])), Math.max(120, Math.min(980, p[1]))]; drawCord(); C.tgt.setAttribute('style', dist(C.e, [1180, 540]) < 80 ? 'fill:rgba(255,225,77,.5)' : ''); },
        end: function () {
          if (dist(C.e, [1180, 540]) < 80) plug();
          else { C.tgt.setAttribute('style', ''); }
        },
        tap: {
          msg: 'Cord end picked up. Now tap the work light.', glow: [C.tgt],
          drop: function (p) { if (dist(p, [1180, 540]) < 110) { unsel(); fb.innerHTML = ''; plug(); } },
          again: function () { cordBar(); }
        }
      });
      function plug() { C.e = [1180, 540]; C.plugged = true; drawCord(); sfx.clip(); C.tgt.remove(); C.tgtL.remove(); C.endLbl.remove(); C.end.classList.remove('sr-grab'); tapeAsk(); }
      function cordBar() { bar('Drag (or tap) the cord end, then the work light.'); nextOn([C.end, C.tgt]); }
      cordBar();
    }
    function drawCord() {
      var C = st.c, e = C.e;
      C.end.setAttribute('transform', 'translate(' + e[0] + ',' + e[1] + ')');
      var d = 'M 80,524 C 200,524 ' + (e[0] - 220) + ',' + e[1] + ' ' + (e[0] - 34) + ',' + e[1];
      if (C.plugged) d = 'M 80,524 C 260,520 380,560 560,546 S 880,532 1146,540';
      C.cordP.setAttribute('d', d);
      C.coil.style.display = C.plugged || e[0] > 420 ? 'none' : '';
    }
    function tapeAsk() {
      var C = st.c; st.fx.innerHTML = ''; st.busy = false;
      bar('Pick what to do: the cord crosses the walkway.');
      C.ch = mk('g', {}, st.fx);
      var a = choice(C.ch, 140, 870, 620, 100, 'Leave it. It’s only for a few minutes.', function () { tapePick(false); });
      var b = choice(C.ch, 840, 870, 620, 100, 'Tape it down across the walkway.', function () { tapePick(true); });
      nextOn([a, b]);
    }
    function walker(y) { /* a classmate seen from above */
      var g = mk('g', {}, st.fx);
      var inner = mk('g', {}, g);
      mk('ellipse', { cx: 0, cy: 0, rx: 46, ry: 24, fill: '#3f8f6b' }, inner);
      mk('circle', { cx: -40, cy: 6, r: 11, fill: '#8d5a3b' }, inner); mk('circle', { cx: 40, cy: 6, r: 11, fill: '#8d5a3b' }, inner);
      mk('circle', { cx: 0, cy: 2, r: 22, fill: '#1d1410' }, inner);
      g.setAttribute('transform', 'translate(810,' + y + ')');
      return { g: g, inner: inner };
    }
    function tapePick(yes) {
      var C = st.c; st.busy = true; nextOn([]); watch(); C.ch.remove();
      if (!yes) {
        var w = walker(60);
        tween(1300, function (k) { w.g.setAttribute('transform', 'translate(810,' + lerp(60, 520, k) + ')'); }, function () {
          F.noise(0.25, 0.5, 700); shake(); caption(810, 380, 'TRIP!');
          tween(450, function (k) { w.g.setAttribute('transform', 'translate(' + (810 + 30 * k) + ',' + lerp(520, 690, ease(k)) + ') rotate(' + (-80 * k) + ')'); }, function () {
            bubble(900, 640, 'Ow! My wrist!');
            later(1000, function () { oops({ title: 'Someone tripped on the cord.', why: 'A loose cord across a walkway trips people, and carts and creepers roll over it and damage it. Even a few minutes is long enough.', right: 'Tape down cords in walkways.', retry: function () { st.fx.innerHTML = ''; tapeAsk(); } }); });
          });
        });
        return;
      }
      st.busy = false; fb.innerHTML = '';
      tapeSetup();
    }
    function tapeSetup() {
      var C = st.c, sc = st.sc;
      C.spots = [690, 810, 930].map(function (x, i) {
        var r = mk('rect', { x: x - 34, y: 470, width: 68, height: 140, rx: 8, class: 'sr-tgt' }, C.tapeL);
        return { x: x, r: r, i: i };
      });
      C.roll = mk('g', { role: 'button', 'aria-label': 'Roll of tape' }, sc);
      mk('circle', { cx: 330, cy: 800, r: 70, fill: '#d7d9dd', stroke: '#8a8e96', 'stroke-width': 6 }, C.roll);
      mk('circle', { cx: 330, cy: 800, r: 32, fill: '#a9adb4', stroke: '#8a8e96', 'stroke-width': 4 }, C.roll);
      mk('circle', { cx: 330, cy: 800, r: 80, fill: 'transparent' }, C.roll);
      txt(sc, 330, 920, 'Tape: drag or tap', 'sr-lbl', { 'text-anchor': 'middle' });
      var ghost = null;
      draggable(C.roll, {
        ok: function () { return C.tapes < 3; },
        start: function (p) { ghost = mk('rect', { x: -32, y: -70, width: 64, height: 140, rx: 6, fill: 'rgba(225,228,232,.95)', stroke: '#8a8e96', 'stroke-width': 3, 'pointer-events': 'none' }, st.fx); ghost.setAttribute('transform', 'translate(' + p[0] + ',' + p[1] + ')'); },
        move: function (p) { if (ghost) ghost.setAttribute('transform', 'translate(' + p[0] + ',' + p[1] + ')'); C.spots.forEach(function (s) { s.r.setAttribute('style', !C.placed[s.i] && dist(p, [s.x, 540]) < 80 ? 'fill:rgba(255,225,77,.55)' : ''); }); },
        end: function (p) {
          if (ghost) ghost.remove(); ghost = null;
          var hit = null; C.spots.forEach(function (s) { s.r.setAttribute('style', ''); if (!C.placed[s.i] && dist(p, [s.x, 540]) < 80) hit = s; });
          if (hit) tapeOn(hit);
        },
        tap: {
          msg: 'Tape picked up. Now tap a yellow spot on the cord.',
          drop: function (p) {
            var hit = null; C.spots.forEach(function (s) { if (!C.placed[s.i] && Math.abs(p[0] - s.x) < 60 && Math.abs(p[1] - 540) < 100) hit = s; });
            if (hit) tapeOn(hit, true);
          },
          again: function () { tapeBar(); }
        }
      });
      function tapeOn(hit, tapped) {
          C.placed[hit.i] = true; C.tapes++; hit.r.remove(); F.noise(0.18, 0.25, 3000);
          mk('rect', { x: hit.x - 32, y: 470, width: 64, height: 140, rx: 6, fill: 'rgba(225,228,232,.95)', stroke: '#8a8e96', 'stroke-width': 3 }, C.tapeL);
          if (C.tapes < 3) {
            var left = (3 - C.tapes) + ' left.';
            if (tapped && st.pk) { fb.innerHTML = ''; bar('Now tap another yellow spot on the cord. ' + left); nextOn([C.roll].concat(C.spots.filter(function (s) { return !C.placed[s.i]; }).map(function (s) { return s.r; }))); return; }
            bar('Drag (or tap) another tape strip onto the cord. ' + left); return;
          }
          unsel(); fb.innerHTML = ''; nextOn([]); st.busy = true;
          var w = walker(60);
          tween(2200, function (k) { w.g.setAttribute('transform', 'translate(810,' + lerp(60, 1080, k) + ')'); }, function () {
            stationDone('Cord taped down. Your classmate walked right over it.', 'Cord taped down. Your classmate walked right over it. Grounded three-prong plug, no cuts, taped down in the walkway.');
          });
      }
      function tapeBar() {
        if (!C.tapes) bar('Drag (or tap) the tape, then the cord. 3 strips.');
        else bar('Drag (or tap) another tape strip onto the cord. ' + (3 - C.tapes) + ' left.');
        nextOn([C.roll].concat(C.spots.filter(function (s) { return !C.placed[s.i]; }).map(function (s) { return s.r; })));
      }
      tapeBar();
    }

    /* ======== 3. LIFTING ======== */
    var LFL = 800, LS = 1.3;
    function stLift() {
      scene();
      var sc = st.sc; wall(LFL);
      var L = st.l = { knees: 'straight', back: 'straight', load: 'far', phase: 'set' };
      mk('rect', { x: 80, y: 592, width: 240, height: 22, rx: 4, fill: '#8a5a35' }, sc);
      mk('rect', { x: 96, y: 614, width: 16, height: 186, fill: '#5b3a20' }, sc); mk('rect', { x: 288, y: 614, width: 16, height: 186, fill: '#5b3a20' }, sc);
      txt(sc, 200, 560, 'Shelf', 'sr-lbl', { 'text-anchor': 'middle' });
      L.p = person(sc, 470, LFL, { S: LS, shirt: '#d9822b', pants: '#34405a', hair: '#5a3a1e', skin: '#d7a27c', long: true });
      L.box = mk('g', {}, sc);
      mk('rect', { x: -65, y: -58, width: 130, height: 117, rx: 6, fill: '#c8955a', stroke: '#8a6030', 'stroke-width': 4 }, L.box);
      mk('rect', { x: -10, y: -58, width: 20, height: 117, fill: '#e0c08a' }, L.box);
      txt(L.box, 0, 12, 'PARTS', '', { 'text-anchor': 'middle', style: 'font:900 24px system-ui,sans-serif;fill:#5b3a20' });
      L.panel = mk('g', {}, sc);
      intro('<b>Station 3: Lift a box of parts.</b> Set your body up with the controls on the right, then tap LIFT.', 'Station 3: Lift a box of parts. Set your body up with the controls on the right, then tap LIFT.');
      liftPanel(); liftPose();
      liftBar();
    }
    function boxAt(lc) { var L = st.l, w = L.p.w(lc); L.box.setAttribute('transform', 'translate(' + w[0] + ',' + w[1] + ')'); }
    function boxCx() { return st.l.load === 'close' ? 75 : 205; }
    function liftTarget() {
      var L = st.l, base = L.knees === 'bent' ? (L.back === 'bent' ? POSE.squatStoop : POSE.squat) : (L.back === 'bent' ? POSE.stoop : POSE.stand);
      var P = cp(base), reach = !(L.knees === 'straight' && L.back === 'straight');
      if (reach) { P.hand = [boxCx() - 50, -62]; P.hand2 = [boxCx() - 40, -70]; }
      else { P.hand = [14, -160]; P.hand2 = [-8, -162]; }
      return P;
    }
    function liftPose() { var L = st.l; L.p.pose(liftTarget()); boxAt([boxCx(), -45]); }
    function seg(parent, y, label, opts, key) {
      var L = st.l, g = mk('g', {}, parent), out = [];
      txt(g, 1040, y + 2, label, 'sr-lbl', { style: 'font-size:28px' });
      opts.forEach(function (o, i) {
        var x = 1040 + i * 262, b = mk('g', { class: 'sr-btn', role: 'button', tabindex: 0, 'aria-label': label + ': ' + o[1] }, g);
        var r = mk('rect', { x: x, y: y + 16, width: 250, height: 76, rx: 14, stroke: '#9fb3e0', 'stroke-width': 3 }, b);
        var t = txt(b, x + 125, y + 64, o[1], '', { 'text-anchor': 'middle', style: 'font-size:27px' });
        var set = function () { if (st.busy || L.phase !== 'set') return; F.audio(); L[key] = o[0]; sfx.click(); fb.innerHTML = ''; paint(); liftPose(); };
        b.addEventListener('click', set);
        b.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); set(); } });
        out.push({ v: o[0], r: r, t: t, b: b });
      });
      function paint() { out.forEach(function (o) { var on = L[key] === o.v; o.r.setAttribute('fill', on ? '#ffffff' : '#2a3550'); o.r.setAttribute('stroke-width', on ? 6 : 3); o.t.setAttribute('fill', on ? '#1b1a08' : '#ffffff'); }); }
      paint(); L.segs = (L.segs || []).concat(out.map(function (o) { return o.b; }));
      return paint;
    }
    function liftPanel() {
      var L = st.l, P = L.panel; P.innerHTML = ''; L.segs = [];
      mk('rect', { x: 1010, y: 210, width: 570, height: 610, rx: 22, fill: 'rgba(21,26,38,.92)' }, P);
      txt(P, 1295, 262, 'Lift settings', 'sr-lbl', { 'text-anchor': 'middle', style: 'font-size:32px' });
      seg(P, 300, 'Knees', [['straight', 'Straight'], ['bent', 'Bent']], 'knees');
      seg(P, 440, 'Back', [['bent', 'Bent over'], ['straight', 'Straight']], 'back');
      seg(P, 580, 'The box', [['far', 'Arm’s length'], ['close', 'Close to me']], 'load');
      L.liftB = btn(P, 1040, 720, 512, 80, '⬆ LIFT', liftGo, { fs: 34 });
    }
    function liftBar() { bar('Set knees, back and box, then tap LIFT.'); nextOn(st.l.segs.concat([st.l.liftB])); }
    function liftGo() {
      var L = st.l; if (L.phase !== 'set') return;
      if (L.knees === 'straight' && L.back === 'straight') {
        say('<b>You can’t reach the box</b> standing straight up. Change how you bend, then tap LIFT.', 'You can’t reach the box standing straight up. Change how you bend, then tap LIFT.', '');
        return;
      }
      st.busy = true; nextOn([]); watch(); fb.innerHTML = '';
      var P0 = liftTarget(), held = cp(POSE.stand), far = L.load === 'far';
      held.hand = far ? [128, -198] : [40, -186]; held.hand2 = far ? [118, -206] : [34, -194];
      var box0 = [boxCx(), -45], box1 = far ? [175, -205] : [70, -205];
      if (L.back === 'bent') {
        /* yanks up with the back */
        var Pb = cp(P0); Pb.sh = [P0.sh[0] - 20, P0.sh[1] - 40]; Pb.head = [P0.head[0] - 22, P0.head[1] - 44];
        Pb.hand = [P0.hand[0] - 10, P0.hand[1] - 50]; Pb.hand2 = [P0.hand2[0] - 10, P0.hand2[1] - 50];
        tween(700, function (k) { L.p.pose(mixPose(P0, Pb, ease(k))); boxAt([box0[0] - 10 * k, box0[1] - 50 * k]); }, function () {
          ouch(); shake(); pain.apply(null, L.p.w([P0.hip[0] + 20, P0.hip[1] - 30])); caption(470, 330, 'OUCH! My back!');
          later(1200, function () { oops({ title: 'You lifted with your back.', why: 'Bending over at the waist puts the whole load on your back muscles and spine. That is how backs get hurt.', right: 'Bend your knees, keep your back straight, and lift with your legs.', retry: liftRetry }); });
        });
        return;
      }
      if (far) {
        var Pm = mixPose(P0, held, 0.45);
        tween(800, function (k) { L.p.pose(mixPose(P0, Pm, ease(k))); boxAt(lerpP(box0, [180, -130], ease(k))); }, function () {
          ouch(); shake(); pain.apply(null, L.p.w([-10, -190])); caption(470, 330, 'OUCH! Too far out!');
          tween(300, function (k) { boxAt(lerpP([180, -130], [195, -45], k)); }, function () { F.noise(0.2, 0.4, 600); });
          later(1300, function () { oops({ title: 'The box was too far from your body.', why: 'Holding a load out at arm’s length pulls hard on your back and makes it feel much heavier. You dropped it.', right: 'Step close to the box and keep the load close to your body.', retry: liftRetry }); });
        });
        return;
      }
      tween(1100, function (k) { var e = ease(k); L.p.pose(mixPose(P0, held, e)); boxAt(lerpP(box0, box1, e)); }, function () {
        sfx.clip(); L.phase = 'carry'; L.held = held; st.busy = false; L.panel.innerHTML = '';
        say('<b>✓ Good lift.</b> Knees bent, back straight, box close. Your legs did the work.', 'Good lift. Knees bent, back straight, box close. Your legs did the work.', 'good');
        carryAsk();
      });
    }
    function liftRetry() { var L = st.l; L.phase = 'set'; liftPose(); liftBar(); }
    function carryAsk() {
      var L = st.l;
      L.ch = mk('g', {}, st.sc);
      bar('Put the box on the shelf behind you: pick how to turn.');
      var a = choice(L.ch, 900, 300, 620, 100, 'Twist at the waist', function () { carryPick(false); });
      var b = choice(L.ch, 900, 430, 620, 100, 'Turn by moving your feet', function () { carryPick(true); });
      nextOn([a, b]);
    }
    function carryPick(feet) {
      var L = st.l, p = L.p; st.busy = true; nextOn([]); watch(); L.ch.remove(); fb.innerHTML = '';
      if (!feet) {
        var T = cp(L.held), hx = T.hip[0];
        ['sh', 'head', 'hand', 'hand2'].forEach(function (k) { T[k] = [2 * hx - T[k][0], T[k][1]]; });
        tween(500, function (k) { var e = ease(k); p.pose(mixPose(L.held, T, e)); boxAt([lerp(70, 2 * hx - 70, e), -205]); }, function () {
          ouch(); shake(); pain.apply(null, p.w([0, -200])); caption(800, 340, 'OUCH! Twisted!');
          later(1200, function () { oops({ title: 'You twisted while holding the box.', why: 'Twisting your body with a load on it strains your back sideways. Your feet stayed put and your spine did the turning.', right: 'Don’t twist. Turn your whole body by moving your feet.', retry: function () { p.pose(cp(L.held)); boxAt([70, -205]); carryAsk(); } }); });
        });
        return;
      }
      var hp = function () { var q = cp(L.held); return q; };
      p.f = -1; p.place(); boxAt([70, -205]); sfx.click();
      walkTo(p, 278, 1300, function () {
        p.pose(hp()); boxAt([70, -205]);
        var w0 = p.w([70, -205]);
        tween(400, function (k) { var w = [w0[0], lerp(w0[1], 533, k)]; L.box.setAttribute('transform', 'translate(' + w[0] + ',' + w[1] + ')'); }, function () {
          sfx.clip(); p.pose(cp(POSE.stand)); L.boxDone = true;
          say('<b>✓ Box on the shelf.</b> You turned with your feet, not your back.', 'Box on the shelf. You turned with your feet, not your back.', 'good');
          later(700, cartSetup);
        });
      }, { keepFace: true, base: hp(), each: function () { boxAt([70, -205]); } });
    }
    function cartSetup() {
      var L = st.l, sc = st.sc; st.busy = false;
      L.cart = mk('g', {}, sc); L.cx = 700;
      var g = L.cart;
      mk('rect', { x: 0, y: 700, width: 300, height: 22, rx: 4, fill: '#3a4152' }, g);
      [40, 260].forEach(function (x) { mk('circle', { cx: x, cy: 774, r: 26, fill: '#1e1e22' }, g); mk('rect', { x: x - 6, y: 722, width: 12, height: 30, fill: '#555' }, g); });
      mk('rect', { x: -8, y: 560, width: 14, height: 162, fill: '#3a4152' }, g); mk('rect', { x: 294, y: 560, width: 14, height: 162, fill: '#3a4152' }, g);
      mk('rect', { x: 40, y: 560, width: 220, height: 140, rx: 10, fill: '#6b717d', stroke: '#3d424c', 'stroke-width': 4 }, g);
      for (var i = 0; i < 4; i++) mk('circle', { cx: 80 + i * 48, cy: 600, r: 14, fill: '#4b505c' }, g);
      txt(g, 150, 670, 'Engine block', '', { 'text-anchor': 'middle', style: 'font:800 24px system-ui,sans-serif;fill:#fff' });
      txt(g, 150, 540, 'HEAVY', 'sr-lbl', { 'text-anchor': 'middle' });
      placeCart();
      txt(sc, 1360, 300, 'Move the cart ➜', 'sr-lbl', { 'text-anchor': 'middle', style: 'font-size:32px' });
      p0Cart();
      cartAsk();
    }
    function placeCart() { st.l.cart.setAttribute('transform', 'translate(' + st.l.cx + ',0)'); }
    function p0Cart() { var p = st.l.p; p.x = 520; p.f = 1; p.place(); p.pose(cp(POSE.stand)); st.l.cx = 700; placeCart(); }
    function cartAsk() {
      var L = st.l;
      L.ch = mk('g', {}, st.sc);
      bar('Move the heavy cart to the right: pick push or pull.');
      var a = choice(L.ch, 140, 860, 620, 100, 'Stand in front and pull it', function () { cartPick(false); });
      var b = choice(L.ch, 840, 860, 620, 100, 'Stand behind and push it', function () { cartPick(true); });
      nextOn([a, b]);
    }
    function cartPick(push) {
      var L = st.l, p = L.p; st.busy = true; nextOn([]); watch(); L.ch.remove(); fb.innerHTML = '';
      if (push) {
        walkTo(p, 560, 400, function () {
          p.f = 1; p.place(); p.pose(cp(POSE.push));
          var x0 = p.x, c0 = L.cx;
          tween(2000, function (k) { p.x = x0 + 520 * k; p.place(); p.pose(walkPose(Math.sin(k * 14 * Math.PI) * 0.7, POSE.push)); L.cx = c0 + 520 * k; placeCart(); }, function () {
            p.pose(cp(POSE.push));
            stationDone('Cart moved. You pushed it.', 'Cart moved. You pushed it, using your legs and body weight, and you could see where you were going.');
          });
        });
        return;
      }
      walkTo(p, 1150, 1100, function () {
        p.f = -1; p.place();
        var P = cp(POSE.stand); P.hand = [140, -200]; P.hand2 = [134, -196]; P.sh = [-16, -298]; P.head = [-14, -338]; p.pose(P);
        var x0 = p.x, c0 = L.cx;
        tween(1100, function (k) { p.x = x0 + 160 * k; p.place(); var Q = walkPose(Math.sin(k * 8 * Math.PI) * 0.5, P); p.pose(Q); L.cx = c0 + 175 * k; placeCart(); }, function () {
          var c1 = L.cx; p.pose(cp(P));
          tween(260, function (k) { L.cx = c1 + 120 * k * k; placeCart(); }, function () {
          ouch(); shake(); pain.apply(null, p.w([0, -190])); pain.apply(null, p.w([-10, -10])); caption(1100, 380, 'OUCH!');
          later(1300, function () { oops({ title: 'You pulled the heavy cart.', why: 'Pulling strains your back, you walk backward without seeing where you’re going, and the heavy cart rolled into your feet.', right: 'Push heavy things instead of pulling them.', retry: function () { p0Cart(); cartAsk(); } }); });
        });
        });
      });
    }

    /* ======== 4. AIR GUN ======== */
    var GC = [300, 330], KN = [300, 575];
    function psiAngle(v) { return (135 + v / 150 * 270) * Math.PI / 180; }
    function stAir() {
      scene();
      var sc = st.sc; wall(700);
      var A = st.a = { psi: 90, clean: 0, met: false, phase: 'set', blowing: false };
      mk('rect', { x: 290, y: 90, width: 20, height: 110, fill: '#6b717d' }, sc);
      mk('rect', { x: 210, y: 470, width: 180, height: 190, rx: 16, fill: '#6b717d', stroke: '#3d424c', 'stroke-width': 4 }, sc);
      mk('circle', { cx: GC[0], cy: GC[1], r: 140, fill: '#2b2f3a' }, sc);
      mk('circle', { cx: GC[0], cy: GC[1], r: 128, fill: '#fbfbf6' }, sc);
      for (var v = 0; v <= 150; v += 10) {
        var a = psiAngle(v), big = v % 30 === 0;
        mk('line', { x1: GC[0] + Math.cos(a) * (big ? 96 : 106), y1: GC[1] + Math.sin(a) * (big ? 96 : 106), x2: GC[0] + Math.cos(a) * 120, y2: GC[1] + Math.sin(a) * 120, stroke: '#222', 'stroke-width': big ? 5 : 3 }, sc);
        if (big) txt(sc, GC[0] + Math.cos(a) * 72, GC[1] + Math.sin(a) * 72 + 9, String(v), 'sr-dk', { 'text-anchor': 'middle', style: 'font-size:24px' });
      }
      A.needle = mk('line', { x1: GC[0], y1: GC[1], x2: GC[0], y2: GC[1] - 100, stroke: '#d0242b', 'stroke-width': 7, 'stroke-linecap': 'round' }, sc);
      mk('circle', { cx: GC[0], cy: GC[1], r: 12, fill: '#222' }, sc);
      mk('rect', { x: 452, y: 296, width: 170, height: 70, rx: 12, fill: '#11141c', stroke: '#6b717d', 'stroke-width': 3 }, sc);
      A.read = txt(sc, 537, 344, '90 psi', 'sr-plain', { 'text-anchor': 'middle', style: 'font:900 38px ui-monospace,Menlo,monospace;fill:#7dffb0' });
      txt(sc, GC[0], 168, 'Air regulator', 'sr-lbl', { 'text-anchor': 'middle' });
      /* knob */
      A.knob = mk('g', { role: 'slider', tabindex: 0, 'aria-label': 'Regulator knob' }, sc);
      mk('circle', { cx: 0, cy: 0, r: 76, fill: 'transparent' }, A.knob);
      A.knobRot = mk('g', {}, A.knob);
      for (var i = 0; i < 12; i++) { var aa = i * Math.PI / 6; mk('circle', { cx: Math.cos(aa) * 60, cy: Math.sin(aa) * 60, r: 12, fill: '#141821' }, A.knobRot); }
      mk('circle', { cx: 0, cy: 0, r: 60, fill: '#20242e' }, A.knobRot);
      mk('line', { x1: 0, y1: -10, x2: 0, y2: -52, stroke: '#f5c537', 'stroke-width': 8, 'stroke-linecap': 'round' }, A.knobRot);
      A.knob.setAttribute('transform', 'translate(' + KN[0] + ',' + KN[1] + ')');
      txt(sc, KN[0], 690, 'Turn the knob', 'sr-lbl', { 'text-anchor': 'middle' });
      A.minus = btn(sc, 72, 535, 90, 80, '−', function () { setPsi(A.psi - 5); }, { fs: 46, fill: '#2a3550', stroke: '#9fb3e0', color: '#fff' });
      A.plus = btn(sc, 438, 535, 90, 80, '+', function () { setPsi(A.psi + 5); }, { fs: 46, fill: '#2a3550', stroke: '#9fb3e0', color: '#fff' });
      var lastA = null;
      draggable(A.knob, {
        ok: function () { return A.phase === 'set'; },
        start: function (p) { lastA = Math.atan2(p[1] - KN[1], p[0] - KN[0]); },
        move: function (p) {
          var an = Math.atan2(p[1] - KN[1], p[0] - KN[0]), d = an - lastA;
          if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
          lastA = an; A.psiF = (A.psiF == null ? A.psi : A.psiF) + d / (2 * Math.PI) * 75; setPsi(A.psiF, true);
        },
        end: function () { A.psiF = null; setPsi(Math.round(A.psi)); }
      });
      A.knob.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowDown' || ev.key === 'ArrowLeft') { ev.preventDefault(); setPsi(A.psi - 5); } if (ev.key === 'ArrowUp' || ev.key === 'ArrowRight') { ev.preventDefault(); setPsi(A.psi + 5); } });
      /* bench and part */
      mk('rect', { x: 640, y: 600, width: 860, height: 26, rx: 4, fill: '#8a5a35' }, sc);
      mk('rect', { x: 660, y: 626, width: 18, height: 74, fill: '#5b3a20' }, sc); mk('rect', { x: 1460, y: 626, width: 18, height: 74, fill: '#5b3a20' }, sc);
      A.part = mk('g', {}, sc);
      mk('path', { d: 'M 940,600 L 940,520 Q 940,500 960,500 L 1060,500 Q 1080,500 1080,520 L 1080,560 L 1150,560 L 1150,600 Z', fill: '#9aa3ad', stroke: '#5d6470', 'stroke-width': 4 }, A.part);
      mk('circle', { cx: 990, cy: 545, r: 16, fill: '#5d6470' }, A.part); mk('circle', { cx: 1040, cy: 545, r: 16, fill: '#5d6470' }, A.part);
      A.dust = mk('g', {}, sc);
      for (var j = 0; j < 22; j++) mk('circle', { cx: rnd(950, 1140), cy: rnd(505, 595), r: rnd(6, 14), fill: '#7a5a3a', opacity: 0.85 }, A.dust);
      txt(sc, 1045, 670, 'Dirty part', 'sr-lbl', { 'text-anchor': 'middle' });
      /* hose, student, gun */
      A.hoseP = mk('path', { d: 'M 300,660 C 300,820 640,820 760,560', fill: 'none', stroke: '#c0392b', 'stroke-width': 10 }, sc);
      A.p = person(sc, 700, 700, { shirt: '#4a6fa5', pants: '#2f3b52', hair: '#3a2618', skin: '#c98d63', glasses: true });
      A.gun = mk('g', {}, sc);
      mk('rect', { x: -10, y: -4, width: 20, height: 50, rx: 6, fill: '#2b2f3a' }, A.gun);
      mk('rect', { x: -22, y: -26, width: 82, height: 26, rx: 8, fill: '#e0b020', stroke: '#7a5a00', 'stroke-width': 3 }, A.gun);
      mk('rect', { x: 58, y: -18, width: 56, height: 10, rx: 4, fill: '#8a8e96' }, A.gun);
      A.stream = mk('g', { opacity: 0 }, A.gun);
      for (var s = 0; s < 4; s++) mk('line', { x1: 120, y1: -13 + (s - 1.5) * 6, x2: 260, y2: -13 + (s - 1.5) * 16, stroke: '#bfe3ff', 'stroke-width': 5, 'stroke-dasharray': '18 14', 'stroke-linecap': 'round' }, A.stream);
      aimGun(14);
      A.blowB = btn(sc, 1080, 820, 440, 110, '💨 Hold to BLOW', function () {}, { fs: 36 });
      holdify(A.blowB, blowDown, blowUp);
      setPsi(90);
      intro('<b>Station 4: Clean a dirty part with the air gun.</b> The air line is set high for the tools. The regulator on the wall controls how hard the air blows.', 'Station 4: Clean a dirty part with the air gun. The air line is set high for the tools. The regulator on the wall controls how hard the air blows.');
      airBar();
    }
    function aimGun(deg) {
      var A = st.a, h = [800, 520];
      A.p.pose((function () { var P = cp(POSE.stand); P.hand = A.p.l(h); P.hand2 = A.p.l([790, 528]); return P; })());
      A.gunDeg = deg; A.gun.setAttribute('transform', 'translate(' + h[0] + ',' + h[1] + ') rotate(' + deg + ')');
    }
    function setPsi(v, smooth) {
      var A = st.a; if (A.phase !== 'set' || st.busy) return;
      A.psi = Math.max(0, Math.min(150, v)); var shown = Math.round(A.psi);
      if (!smooth) { A.psi = shown; F.tone(600 + shown * 3, 0.03, 0.06, 'triangle'); }
      var a = psiAngle(A.psi);
      A.needle.setAttribute('x2', GC[0] + Math.cos(a) * 100); A.needle.setAttribute('y2', GC[1] + Math.sin(a) * 100);
      A.read.textContent = shown + ' psi';
      A.knobRot.setAttribute('transform', 'rotate(' + (A.psi / 75 * 360) + ')');
    }
    function airBar() {
      var A = st.a;
      if (A.phase === 'set') { bar('Set the regulator for cleaning, then hold BLOW.'); nextOn([A.knob, A.minus, A.plus, A.blowB]); }
      else if (A.phase === 'blow') { bar('Hold BLOW to finish cleaning the part.'); nextOn([A.blowB]); }
    }
    function blowDown() {
      var A = st.a; if (A.phase !== 'set' && A.phase !== 'blow') return;
      if (A.psi >= 30) { blowHigh(); return; }
      A.phase = 'blow'; A.blowing = true; fb.innerHTML = ''; A.stream.setAttribute('opacity', 1);
      bar('Keep holding BLOW.'); nextOn([A.blowB]);
      var dots = [].slice.call(A.dust.childNodes), t0 = performance.now(), tok = st.tok, c0 = A.clean, last = 0;
      F.noise(1.2, 0.12, 5000);
      (function f(now) {
        if (!alive() || tok !== st.tok || !A.blowing) return;
        A.clean = Math.min(1, c0 + (now - t0) / 2400);
        dots.forEach(function (d, i) { d.setAttribute('opacity', Math.max(0, 0.85 - Math.max(0, A.clean * 22 - i) * 0.85)); });
        if (now - last > 900) { last = now; F.noise(1, 0.1, 5000); }
        if (!A.met && A.clean >= 0.45) { A.blowing = false; A.stream.setAttribute('opacity', 0); classmate(); return; }
        if (A.clean >= 1) { A.blowing = false; A.stream.setAttribute('opacity', 0); A.phase = 'done'; stationDone('Part clean.', 'Part clean. Low pressure, under 30 psi, and you never pointed the air at anyone.'); return; }
        requestAnimationFrame(f);
      })(t0);
    }
    function blowUp() { var A = st.a; if (A.blowing) { A.blowing = false; A.stream.setAttribute('opacity', 0); airBar(); } }
    function blowHigh() {
      var A = st.a; st.busy = true; nextOn([]); watch(); A.stream.setAttribute('opacity', 1);
      F.noise(0.9, 0.6, 8000); shake();
      [].slice.call(A.dust.childNodes).forEach(function (d) {
        d.animate([{ transform: 'translate(0,0)', opacity: 0.85 }, { transform: 'translate(' + rnd(-500, 300) + 'px,' + rnd(-300, 50) + 'px)', opacity: 0 }], { duration: RM ? 1 : rnd(400, 800), fill: 'forwards' });
      });
      var chip = mk('path', { d: 'M 0,0 l 16,-6 l 6,14 l -14,8 z', fill: '#cfd5df', stroke: '#555', 'stroke-width': 2 }, st.fx);
      var face = A.p.w(POSE.stand.head);
      tween(450, function (k) { chip.setAttribute('transform', 'translate(' + lerp(1000, face[0] + 20, k) + ',' + (lerp(540, face[1], k) - Math.sin(k * Math.PI) * 60) + ') rotate(' + (k * 720) + ')'); }, function () {
        ouch(); flash('rgba(255,60,60,.45)'); pain(face[0] + 20, face[1]); caption(800, 280, 'WAY TOO HIGH!');
        A.stream.setAttribute('opacity', 0);
        later(1200, function () { oops({ title: 'The air was set to ' + Math.round(A.psi) + ' psi.', why: 'High-pressure air blasts dirt and metal chips off the part hard enough to cut skin or hurt an eye. Air for cleaning must be turned down below 30 psi.', right: 'Turn the regulator down below 30 psi before you clean with air.', retry: function () { [].forEach.call(A.dust.childNodes, function (d) { d.getAnimations().forEach(function (an) { an.cancel(); }); }); A.phase = 'set'; airBar(); } }); });
      });
    }
    function classmate() {
      var A = st.a; A.met = true; st.busy = true; nextOn([]); watch();
      A.mate = person(st.sc, 1700, 700, { f: -1, shirt: '#3f8f6b', pants: '#45506a', hair: '#1d1410', skin: '#8d5a3b' });
      st.sc.insertBefore(A.mate.g, A.p.g);
      walkTo(A.mate, 1300, 1300, function () {
        A.mate.f = -1; A.mate.place(); st.busy = false;
        bubble(1300, 250, 'Hey, what are you working on?');
        bar('Pick what to do: a classmate walks up.');
        A.blowB.style.display = 'none'; A.ch = mk('g', {}, st.fx);
        var a = choice(A.ch, 140, 860, 620, 100, 'Blast them with air as a joke', function () { matePick(false); });
        var b = choice(A.ch, 840, 860, 620, 100, 'Point it down and wait', function () { matePick(true); });
        nextOn([a, b]);
      });
    }
    function matePick(safe) {
      var A = st.a; st.busy = true; nextOn([]); watch(); st.fx.innerHTML = '';
      if (!safe) {
        var face = A.mate.w(POSE.stand.head), h = [800, 520], deg = Math.atan2(face[1] - h[1], face[0] - h[0]) * 180 / Math.PI;
        tween(300, function (k) { aimGun(lerp(14, deg, k)); }, function () {
          A.stream.setAttribute('opacity', 1); F.noise(0.8, 0.4, 6000);
          later(300, function () {
            var P = cp(POSE.stand); P.hand = [26, -345]; P.hand2 = [18, -330]; P.head = [-6, -338]; A.mate.pose(P);
            ouch(); flash('rgba(255,60,60,.4)'); shake(); caption(1130, 280, 'OW! My eye!'); A.stream.setAttribute('opacity', 0);
            later(1300, function () { oops({ title: 'Never point compressed air at anyone.', why: 'Even turned down, compressed air can blow dirt and metal bits into someone’s eyes and skin. It is a tool, not a toy. No horseplay.', right: 'Point the nozzle down and away from people, and wait until they pass.', retry: function () { A.mate.pose(cp(POSE.stand)); aimGun(14); bubble(1300, 250, 'Hey, what are you working on?'); A.ch = mk('g', {}, st.fx); var a = choice(A.ch, 140, 860, 620, 100, 'Blast them with air as a joke', function () { matePick(false); }); var b = choice(A.ch, 840, 860, 620, 100, 'Point it down and wait', function () { matePick(true); }); bar('Pick what to do: a classmate walks up.'); nextOn([a, b]); } }); });
          });
        });
        return;
      }
      tween(300, function (k) { aimGun(lerp(14, 70, k)); }, function () {
        bubble(1300, 250, 'Thanks for pointing it away.');
        later(900, function () {
          st.fx.innerHTML = '';
          walkTo(A.mate, 1750, 1100, function () {
            A.mate.g.remove(); tween(250, function (k) { aimGun(lerp(70, 14, k)); }, function () {
              st.busy = false; A.phase = 'blow'; A.blowB.style.display = '';
              say('<b>✓ Right.</b> Nozzle down and away until they passed.', 'Right. Nozzle down and away until they passed.', 'good');
              airBar();
            });
          });
        });
      });
    }

    /* ======== 5. HOOD ======== */
    var HFL = 880, HINGE = [1000, 592], PIV = [470, 640], SLOT = [648, 362], OPEN = 35, ROD = dist(PIV, SLOT);
    function stHood() {
      scene();
      var sc = st.sc; wall(HFL);
      var H = st.h = { done: false };
      /* engine bay (seen when the hood is up) */
      mk('path', { d: 'M 420,600 L 1000,592 L 1000,720 L 420,720 Z', fill: '#2b2f3a' }, sc);
      mk('rect', { x: 430, y: 610, width: 34, height: 110, fill: '#555b66' }, sc);
      mk('rect', { x: 600, y: 616, width: 300, height: 96, rx: 10, fill: '#6b717d', stroke: '#3d424c', 'stroke-width': 4 }, sc);
      mk('rect', { x: 640, y: 600, width: 220, height: 30, rx: 8, fill: '#8a919c' }, sc);
      /* body */
      mk('path', { d: 'M 380,640 Q 380,602 420,600 L 1000,592 L 1150,430 L 1600,425 L 1600,830 L 735,830 A 95 95 0 0 0 545,830 L 400,830 Q 380,830 380,800 Z', fill: '#2d6db5', stroke: '#1b4373', 'stroke-width': 4 }, sc);
      mk('path', { d: 'M 1020,588 L 1155,440 L 1400,436 L 1400,588 Z', fill: '#bfe3f5', stroke: '#1b4373', 'stroke-width': 4 }, sc);
      mk('rect', { x: 384, y: 650, width: 30, height: 34, rx: 6, fill: '#fff6c0' }, sc);
      mk('circle', { cx: 640, cy: HFL - 80, r: 80, fill: '#1e1e22' }, sc); mk('circle', { cx: 640, cy: HFL - 80, r: 38, fill: '#b9bec7' }, sc);
      mk('circle', { cx: 1380, cy: HFL - 80, r: 80, fill: '#1e1e22' }, sc); mk('circle', { cx: 1380, cy: HFL - 80, r: 38, fill: '#b9bec7' }, sc);
      /* the opening in the body where the bay is: redraw bay over the body */
      mk('path', { d: 'M 424,606 L 996,598 L 996,712 L 470,712 L 424,690 Z', fill: '#2b2f3a' }, sc);
      mk('rect', { x: 600, y: 622, width: 300, height: 86, rx: 10, fill: '#6b717d', stroke: '#3d424c', 'stroke-width': 4 }, sc);
      mk('rect', { x: 640, y: 606, width: 220, height: 26, rx: 8, fill: '#8a919c' }, sc);
      mk('rect', { x: 436, y: 612, width: 26, height: 96, fill: '#555b66' }, sc);
      /* hood */
      H.hood = mk('g', {}, sc);
      mk('path', { d: 'M 1000,586 L 440,594 Q 420,596 422,610 L 1000,602 Z', fill: '#2d6db5', stroke: '#1b4373', 'stroke-width': 4 }, H.hood);
      H.slotM = mk('rect', { x: SLOT[0] - 14, y: SLOT[1] - 6, width: 28, height: 12, rx: 3, fill: '#11141c' }, sc);
      setHood(OPEN);
      H.hoodL = txt(sc, 760, 270, 'Hood', 'sr-lbl', { 'text-anchor': 'middle' });
      H.slotTgt = mk('circle', { cx: SLOT[0], cy: SLOT[1], r: 44, class: 'sr-tgt' }, sc);
      H.slotL = txt(sc, SLOT[0] + 60, SLOT[1] + 50, 'Slot', 'sr-lbl', {});
      /* prop rod */
      H.rod = mk('g', { role: 'button', 'aria-label': 'Prop rod' }, sc);
      H.rodHit = mk('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: 'transparent', 'stroke-width': 60, 'stroke-linecap': 'round' }, H.rod);
      H.rodO = mk('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: '#3a2a00', 'stroke-width': 16, 'stroke-linecap': 'round' }, H.rod);
      H.rodL = mk('line', { x1: 0, y1: 0, x2: 0, y2: 0, stroke: '#f0c419', 'stroke-width': 9, 'stroke-linecap': 'round' }, H.rod);
      H.rodTip = mk('circle', { cx: 0, cy: 0, r: 12, fill: '#f5c537', stroke: '#7a5a00', 'stroke-width': 3 }, H.rod);
      mk('circle', { cx: PIV[0], cy: PIV[1], r: 10, fill: '#999' }, sc);
      H.rodA = 0; drawRod();
      H.rodLbl = txt(sc, 720, 770, 'Prop rod', 'sr-lbl', { 'text-anchor': 'middle' });
      /* stick against the wall */
      H.stick = mk('g', { role: 'button', 'aria-label': 'Wooden stick' }, sc);
      mk('rect', { x: -40, y: -10, width: 80, height: 340, fill: 'transparent' }, H.stick);
      mk('rect', { x: -9, y: 0, width: 18, height: 320, rx: 6, fill: '#a0703f', stroke: '#6b4a2b', 'stroke-width': 3 }, H.stick);
      H.stickHome = [110, 560]; placeStick(H.stickHome, -6);
      H.stickLbl = txt(sc, 110, 530, 'Stick', 'sr-lbl', { 'text-anchor': 'middle' });
      /* friend */
      H.friend = person(sc, 250, HFL, { shirt: '#3f8f6b', pants: '#45506a', hair: '#1d1410', skin: '#8d5a3b' });
      H.friend.g.setAttribute('class', 'sr-tap'); H.friend.g.setAttribute('role', 'button'); H.friend.g.setAttribute('aria-label', 'Ask a friend to hold it');
      mk('rect', { x: -60, y: -380, width: 120, height: 380, fill: 'transparent' }, H.friend.g);
      H.friendL = txt(sc, 250, 470, 'Ask a friend', 'sr-lbl', { 'text-anchor': 'middle' });
      H.friend.g.addEventListener('click', function () { if (!st.busy && !H.done) { F.audio(); friendHold(); } });
      /* the student holding the hood up */
      H.p = person(sc, 450, HFL, { S: 1.3, shirt: '#d9822b', pants: '#34405a', hair: '#5a3a1e', skin: '#d7a27c', long: true });
      holdPose(true);
      draggable(H.rod, {
        ok: function () { return !H.done; },
        move: function (p) { var a = Math.atan2(p[1] - PIV[1], p[0] - PIV[0]); a = Math.max(-Math.PI * 0.75, Math.min(0.15, a)); H.rodA = a; drawRod(); H.slotTgt.setAttribute('style', dist(rodTip(), SLOT) < 60 ? 'fill:rgba(255,225,77,.55)' : ''); },
        end: function () {
          H.slotTgt.setAttribute('style', '');
          if (dist(rodTip(), SLOT) < 60) { H.rodA = Math.atan2(SLOT[1] - PIV[1], SLOT[0] - PIV[0]); drawRod(); rodDone(); }
          else { tween(250, function (k) { H.rodA = lerp(H.rodA, 0, k); drawRod(); }); }
        },
        tap: {
          msg: 'Prop rod picked up. Now tap the slot under the hood.', glow: [H.slotTgt],
          drop: function (p) { if (dist(p, SLOT) < 100) { unsel(); fb.innerHTML = ''; H.rodA = Math.atan2(SLOT[1] - PIV[1], SLOT[0] - PIV[0]); drawRod(); rodDone(); } },
          again: hoodBar
        }
      });
      var off = null;
      draggable(H.stick, {
        ok: function () { return !H.done; },
        start: function (p) { off = [H.stickPos[0] - p[0], H.stickPos[1] - p[1]]; },
        move: function (p) { placeStick([p[0] + off[0], p[1] + off[1]], 0); H.slotTgt.setAttribute('style', dist(p, SLOT) < 160 ? 'fill:rgba(255,225,77,.55)' : ''); },
        end: function (p) {
          H.slotTgt.setAttribute('style', '');
          if (dist(p, SLOT) < 160 || dist([H.stickPos[0], H.stickPos[1]], SLOT) < 160) stickProp();
          else placeStick(H.stickHome, -6);
        },
        tap: {
          msg: 'Stick picked up. Now tap the slot under the hood.', glow: [H.slotTgt],
          drop: function (p) { if (dist(p, SLOT) < 160) { unsel(); fb.innerHTML = ''; stickProp(); } },
          again: hoodBar
        }
      });
      intro('<b>Station 5: Keep the hood up.</b> You are holding the hood open with one hand. You need both hands free to work.', 'Station 5: Keep the hood up. You are holding the hood open with one hand. You need both hands free to work.');
      hoodBar();
    }
    function setHood(deg) { st.h.ang = deg; st.h.hood.setAttribute('transform', 'rotate(' + deg + ',' + HINGE[0] + ',' + HINGE[1] + ')'); if (st.h.slotM) st.h.slotM.style.display = deg > OPEN - 1 ? '' : 'none'; }
    function hoodEdge() { var a = st.h.ang * Math.PI / 180, v = [430 - HINGE[0], 600 - HINGE[1]]; return [HINGE[0] + v[0] * Math.cos(a) - v[1] * Math.sin(a), HINGE[1] + v[0] * Math.sin(a) + v[1] * Math.cos(a)]; }
    function rodTip() { var H = st.h; return [PIV[0] + Math.cos(H.rodA) * ROD, PIV[1] + Math.sin(H.rodA) * ROD]; }
    function drawRod() { var t = rodTip(); [st.h.rodHit, st.h.rodO, st.h.rodL].forEach(function (l) { l.setAttribute('x1', PIV[0]); l.setAttribute('y1', PIV[1]); l.setAttribute('x2', t[0]); l.setAttribute('y2', t[1]); }); st.h.rodTip.setAttribute('cx', t[0]); st.h.rodTip.setAttribute('cy', t[1]); }
    function placeStick(pos, rot) { var H = st.h; H.stickPos = pos; H.stick.setAttribute('transform', 'translate(' + pos[0] + ',' + pos[1] + ') rotate(' + rot + ')'); }
    function holdPose(up) {
      var H = st.h, P = cp(POSE.stand);
      if (up) { P.hand = H.p.l(hoodEdge()); P.hand2 = [-8, -162]; }
      H.p.pose(P);
    }
    function hoodBar() {
      var H = st.h;
      bar('Prop the hood: drag (or tap) the rod or stick, or tap your friend.');
      nextOn([H.rod, H.stick, H.friend.g]);
    }
    function slam(why, after) {
      var H = st.h;
      [H.slotTgt, H.slotL, H.hoodL].forEach(function (e) { e.style.display = 'none'; });
      tween(260, function (k) { setHood(OPEN * (1 - k * k)); }, function () {
        F.noise(0.4, 0.8, 700); F.tone(70, 0.4, 0.4, 'sine'); shake(); flash('rgba(255,255,255,.5)'); caption(700, 400, 'SLAM!');
        later(1300, after);
      });
    }
    function hoodReset() {
      var H = st.h; st.fx.innerHTML = '';
      setHood(OPEN); placeStick(H.stickHome, -6);
      [H.slotTgt, H.slotL, H.hoodL, H.stickLbl].forEach(function (e) { e.style.display = ''; }); H.rodA = 0; drawRod();
      H.p.x = 450; H.p.f = 1; H.p.place(); holdPose(true);
      H.friend.x = 250; H.friend.f = 1; H.friend.place(); H.friend.pose(cp(POSE.stand)); H.friendL.style.display = '';
      hoodBar();
    }
    function stickProp() {
      var H = st.h; st.busy = true; nextOn([]); watch();
      var bot = [500, 700]; /* the stick stands from here up to the slot */
      H.stickLbl.style.display = 'none';
      placeStick(SLOT, Math.atan2(bot[1] - SLOT[1], bot[0] - SLOT[0]) * 180 / Math.PI - 90);
      sfx.click();
      walkTo(H.p, 300, 700, function () {
        H.p.f = 1; H.p.place();
        later(500, function () {
          var r0 = Math.atan2(bot[1] - SLOT[1], bot[0] - SLOT[0]) * 180 / Math.PI - 90;
          tween(300, function (k) { placeStick([SLOT[0] + 60 * k, SLOT[1] + 40 * k], r0 + 50 * k); }, function () {
            slam('', function () {
              placeStick([700, 820], 88);
              oops({ title: 'The stick slipped.', why: 'A stick is not made to hold a hood. It slipped, and the heavy hood slammed down right where your head and hands would be.', right: 'Prop the hood with its real prop rod (or its struts): hook the rod into the slot under the hood.', retry: hoodReset });
            });
          });
        });
      });
    }
    function friendHold() {
      var H = st.h; st.busy = true; nextOn([]); watch(); H.friendL.style.display = 'none';
      bubble(250, 420, 'Sure, I got it.');
      walkTo(H.friend, 470, 900, function () {
        H.friend.f = 1; H.friend.place(); st.fx.innerHTML = '';
        var P = cp(POSE.stand); P.hand = H.friend.l(hoodEdge()); H.friend.pose(P);
        H.p.x = 300; H.p.place(); H.p.pose(cp(POSE.stand));
        st.sc.appendChild(H.friend.g);
        later(900, function () {
          bubble(470, 300, '📱 Oh, a text!'); F.tone(1200, 0.08, 0.15, 'sine');
          later(800, function () {
            var Q = cp(POSE.stand); Q.hand = [40, -230]; Q.head = [14, -336]; H.friend.pose(Q);
            st.fx.innerHTML = '';
            slam('', function () {
              oops({ title: 'Your friend let go.', why: 'People get tired or distracted. Your friend looked at a phone and the heavy hood slammed down.', right: 'Prop the hood with its real prop rod (or its struts), not a friend.', retry: hoodReset });
            });
          });
        });
      });
    }
    function rodDone() {
      var H = st.h; H.done = true; st.busy = true; nextOn([]); watch(); sfx.clip();
      H.slotTgt.remove(); H.slotL.remove();
      later(300, function () {
        holdPose(false);
        stationDone('Hood propped with its own prop rod.', 'Hood propped with its own prop rod. Now both hands are free, and the hood can’t slam.');
      });
    }

    /* ======== start / end ======== */
    function done() {
      st.s = STATIONS.length; st.tok++; st.busy = true;
      st.sc.innerHTML = ''; st.fx.innerHTML = ''; st.ui.innerHTML = '';
      st.s = STATIONS.length - 1; drawTop(); st.s = STATIONS.length;
      [].forEach.call(st.top.querySelectorAll('rect[rx="32"]'), function (r) { r.setAttribute('fill', '#1f6b47'); r.setAttribute('stroke', 'none'); });
      [].forEach.call(st.top.querySelectorAll('text'), function (t) { t.setAttribute('fill', '#dfffee'); });
      stats.innerHTML = '<span>All 5 stations</span><span>Mistakes: ' + st.mistakes + '</span>';
      wall(760);
      txt(st.sc, 800, 300, st.mistakes ? 'Shop rules: all 5 stations done' : 'Perfect run: no mistakes!', 'sr-lbl', { 'text-anchor': 'middle', style: 'font-size:56px' });
      txt(st.sc, 800, 380, 'Mistakes: ' + st.mistakes, 'sr-lbl', { 'text-anchor': 'middle', style: 'font-size:40px' });
      STATIONS.forEach(function (s, i) { txt(st.sc, 160 + i * 320, 560, s.icon, '', { 'text-anchor': 'middle', style: 'font-size:90px' }); txt(st.sc, 160 + i * 320, 640, s.name, 'sr-lbl', { 'text-anchor': 'middle', style: 'font-size:30px' }); });
      var pct = Math.max(0, 100 - st.mistakes * 8); ui.setBest('sim:shoprules', pct); if (!st.mistakes) ui.confetti();
      bar('Read your results, or tap Do it again.');
      var rows = RECAP.map(function (r) { return '<li><b>' + r[0] + ':</b> ' + ui.esc(r[1]) + '</li>'; }).join('');
      var missed = st.miss.length ? '<div class="small">Your mistakes: ' + st.miss.map(ui.esc).join(' ') + '</div>' : '';
      var speech = 'All 5 stations done. Mistakes: ' + st.mistakes + '. ' + RECAP.map(function (r) { return r[0].replace(/^\S+\s/, '') + ': ' + r[1]; }).join(' ');
      fb.innerHTML = '<div class="msg ' + (st.mistakes ? '' : 'good') + '"><b>' + (st.mistakes ? '✓ All 5 stations done.' : '🎉 All 5 stations done with no mistakes!') + '</b> Mistakes: ' + st.mistakes + '.' + missed +
        '<div class="rightans"><b>The shop rules:</b><ul class="sr-recap">' + rows + '</ul></div></div>' + ui.sayBtn(speech, 'Read');
      act.innerHTML = '<button class="btn primary" id="sragain">Do it again</button>';
      var b = document.getElementById('sragain'); b.onclick = reset;
      mk('rect', { x: 556, y: 786, width: 488, height: 108, rx: 22, fill: 'rgba(0,0,0,.35)' }, st.ui);
      var g = btn(st.ui, 560, 780, 480, 104, 'Do it again', reset, { fs: 38, always: true });
      nextOn([g, b]);
    }
    function reset() {
      ui.stopTalk();
      st = { s: 0, mistakes: 0, miss: [], busy: false, tok: 0 };
      svg.innerHTML = '';
      var defs = mk('defs', {}, svg);
      defs.innerHTML = '<radialGradient id="simfire"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd23c"/><stop offset=".7" stop-color="#ff6a00"/><stop offset="1" stop-color="#ff2a00" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="srsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc3ea"/><stop offset="1" stop-color="#d9ecf7"/></linearGradient>' +
        '<pattern id="srpeg" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="4" fill="#8a6a40"/></pattern>';
      st.sc = mk('g', {}, svg); st.fx = mk('g', {}, svg); st.ui = mk('g', {}, svg); st.top = mk('g', {}, svg);
      stDrive();
    }
    reset();
  };
})();
