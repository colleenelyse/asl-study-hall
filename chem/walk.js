/* asl.cool/chem: "Watch it step by step" (2026-12-12, Colleen: chem follows the rule from Geometry and Algebra 2: the most useful
   visuals, as interactive and animated as possible, to teach new ideas and after a mistake).
   A walkthrough is a short movie made of steps. Each step adds one drawing layer (it slides, grows, moves or traces in) and one
   plain-words caption. It uses its OWN example numbers, so after a wrong answer it never gives away the student's answer
   (her chem rule: keep trying). Nothing is saved or sent anywhere.

   C.walk.reg(id, def)   id = a skill id from the mastery maps ('g-calc', 'ion', 'names', 'names-a', ...), or skill:mode ('names:formula')
     def = { title, vb: '0 0 640 300' (optional), steps: [ { cap: 'words', svg: function (now) { return '<g>…</g>'; } } ] }
       svg(now): now = true for the step that is playing (put the motion in: SMIL <animate> with begin="0s" fill="freeze",
       or the classes below); now = false for earlier steps (return the finished picture, no motion).
       A step with  clear: true  starts a fresh picture (earlier layers are not drawn).
       Classes a layer can use (CSS motion, played only on the current step): w-in (rise in), w-pop (grow in), w-tr (lines trace in),
       w-pulse (glow 3 times). Add style="animation-delay:.6s" to stagger.
   C.walk.has(id)        is there a walkthrough for this skill?
   C.walk.html(id, o)    o = { auto: true (plays by itself), title: 'Watch One Like It', note: 'small line under the title' }
   C.walk.wire(root)     starts every player inside root
   C.walk.idOf(p)        the skill id of a generated problem (from the mastery maps), or ''. A problem can name its own picture: p._walk = 'charles' picks 'g-calc:charles'  */
(function () {
  var C = window.Chem; if (!C || C.walk) return;
  var REG = {}, waiting = {}, uid = 0;
  var GOOD = '#3ecf8e', BAD = '#f2668b', Y = '#f5c537', BLUE = '#4ab0f5', PURP = '#a685f2', INK = '#eef0fa', MUTE = '#a4aaca', LINE = '#353a62';
  C.WC = { good: GOOD, bad: BAD, yellow: Y, blue: BLUE, purple: PURP, ink: INK, mute: MUTE, line: LINE };
  var CSS = '.wk{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:12px 16px 16px;margin:12px 0 4px;color:var(--ink);text-align:left}' +
    '.wk-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px}.wk-top h4{margin:0 auto 0 0;font-size:18px;display:flex;align-items:center;gap:8px}' +
    '.wk-note{flex-basis:100%;margin:-4px 0 0;color:var(--mute);font-size:14px}' +
    '.wk-top button{min-height:44px;padding:8px 14px;border-radius:8px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;border:2px solid var(--line);background:transparent;color:inherit}' +
    '.wk-top button.wk-main{background:var(--accent);border-color:var(--accent);color:#14102b}.wk-top button:disabled{opacity:.45;cursor:default}' +
    '.wk-dots{display:flex;gap:4px;margin:0 0 8px}.wk-dots i{flex:1;height:8px;border-radius:4px;background:var(--line);transition:background .3s}.wk-dots i.on{background:var(--accent)}' +
    '.wk-stage{background:#12142a;border:1px solid var(--line);border-radius:8px;overflow:hidden}.wk-stage svg{display:block;width:100%;height:auto;max-height:340px}' +
    '.wk-cap{font-size:20px;line-height:1.45;margin:12px 0 0;min-height:2.9em}.wk-cap b{color:#ffe49a}' +
    '.wk-n{display:inline-block;background:var(--accent);color:#14102b;border-radius:999px;padding:0 10px;font-size:14px;font-weight:900;margin-right:8px;vertical-align:2px}' +
    '.wk-all{margin:8px 0 0;padding-left:24px;color:var(--mute);font-size:16px;line-height:1.5}.wk-all li.on{color:var(--ink)}' +
    '.wk .w-in{animation:wkin .7s ease-out both}.wk .w-pop{animation:wkpop .55s ease-out both;transform-box:fill-box;transform-origin:center}' +
    '.wk .w-pulse{animation:wkpulse 1.1s ease-in-out 3;transform-box:fill-box;transform-origin:center}' +
    '.wk .w-tr path,.wk .w-tr line,.wk .w-tr polyline,.wk path.w-tr,.wk line.w-tr,.wk polyline.w-tr{stroke-dasharray:1200;stroke-dashoffset:1200;animation:wktr 1.4s ease-in-out forwards}' +
    '.wk .past .w-in,.wk .past .w-pop,.wk .past .w-pulse,.wk .past .w-tr,.wk .past .w-tr *{animation:none!important;stroke-dashoffset:0!important}' +
    '@keyframes wkin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@keyframes wkpop{from{opacity:0;transform:scale(.3)}to{opacity:1;transform:none}}' +
    '@keyframes wkpulse{0%,100%{opacity:1}50%{opacity:.35}}@keyframes wktr{to{stroke-dashoffset:0}}' +
    '@media (max-width:600px){.wk{padding:8px 8px 12px}.wk-cap{font-size:18px}.wk-top button{padding:6px 10px;font-size:14px}}' +
    '@media (prefers-reduced-motion:reduce){.wk *{animation:none!important;transition:none!important;stroke-dashoffset:0!important}}';
  function css() { if (document.getElementById('wkcss')) return; var s = document.createElement('style'); s.id = 'wkcss'; s.textContent = CSS; document.head.appendChild(s); }
  function still() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('still'); } catch (e) { return false; } }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }

  C.walk = {
    reg: function (id, def) { REG[id] = def; },
    has: function (id) { return !!(id && REG[id]); },
    get: function (id) { return REG[id]; },
    ids: function () { return Object.keys(REG); },
    idOf: function (p) {
      /* the skill from the mastery maps; a walkthrough can also be registered for one mode: 'names:formula' */
      var fr = C._fr; if (!fr || !p) return '';
      var g = p._gen, mode = g ? (g.fn === 'makeMode' ? g.arg : p._mode) : null, hit = '';
      [fr.R1, fr.R2].forEach(function (R) {
        if (hit || !R) return; var s = R.skillOf(p); if (!s) return;
        var base = s[1].replace(/-a$/, '');
        [p._walk ? s[1] + ':' + p._walk : '', p._walk ? base + ':' + p._walk : '', mode ? s[1] + ':' + mode : '', mode ? base + ':' + mode : '', s[1], base].some(function (k) { if (k && REG[k]) { hit = k; return true; } return false; });
      });
      return hit;
    },
    html: function (id, o) {
      var d = REG[id]; if (!d) return '';
      o = o || {}; css();
      var k = 'wk' + (++uid); waiting[k] = { id: id, auto: !!o.auto };
      return '<div class="wk" id="' + k + '" role="group" aria-label="' + C.esc(o.title || 'Watch it step by step') + ': ' + C.esc(d.title) + '">' +
        '<div class="wk-top"><h4>' + (C.ico ? C.ico('example') : '') + ' ' + (o.title || 'Watch It Step by Step') + ': ' + d.title + '</h4>' +
        '<button type="button" data-wb>← Back</button><button type="button" class="wk-main" data-wn>Next Step →</button><button type="button" data-wp>▶ Play All</button><button type="button" data-wr aria-label="Read this step aloud">🔊 Read</button>' +
        (o.note ? '<p class="wk-note">' + o.note + '</p>' : '') + '</div>' +
        '<div class="wk-dots">' + d.steps.map(function () { return '<i></i>'; }).join('') + '</div>' +
        '<div class="wk-stage"></div><p class="wk-cap" aria-live="polite"></p><ol class="wk-all" hidden></ol></div>';
    },
    wire: function (root) {
      (root || document).querySelectorAll('.wk').forEach(function (el) {
        var w = waiting[el.id]; if (!w) return; delete waiting[el.id];
        player(el, REG[w.id], w.auto);
      });
    }
  };

  function player(el, d, auto) {
    var at = -1, timer = null, vb = d.vb || '0 0 640 300', n = d.steps.length;
    var stage = el.querySelector('.wk-stage'), cap = el.querySelector('.wk-cap'), dots = el.querySelectorAll('.wk-dots i'), all = el.querySelector('.wk-all');
    var bB = el.querySelector('[data-wb]'), bN = el.querySelector('[data-wn]'), bP = el.querySelector('[data-wp]'), bR = el.querySelector('[data-wr]');
    function layer(i, now) { var s = d.steps[i].svg; try { return typeof s === 'function' ? s(now) : (s || ''); } catch (e) { return ''; } }
    function draw(i, now) {
      var from = 0; for (var j = i; j >= 0; j--) { if (d.steps[j].clear) { from = j; break; } }
      var g = '';
      for (j = from; j < i; j++) g += '<g class="past">' + layer(j, false) + '</g>';
      g += '<g class="cur">' + layer(i, now) + '</g>';
      /* a new <svg> each step, so its SMIL motion starts now */
      stage.innerHTML = '<svg viewBox="' + vb + '" role="img" aria-label="' + C.esc(plain(d.steps[i].cap)) + '" font-family="system-ui,sans-serif">' + (d.defs || '') + g + '</svg>';
    }
    function show(i, now) {
      at = Math.max(0, Math.min(n - 1, i));
      draw(at, now !== false);
      cap.innerHTML = '<span class="wk-n">' + (at + 1) + ' of ' + n + '</span>' + d.steps[at].cap;
      dots.forEach(function (x, j) { x.classList.toggle('on', j <= at); });
      bB.disabled = at === 0; bN.textContent = at === n - 1 ? '↺ Watch Again' : 'Next Step →';
      all.innerHTML = d.steps.slice(0, at).map(function (s) { return '<li>' + s.cap + '</li>'; }).join('');
      all.hidden = at < 1;
    }
    function stop() { if (timer) { clearTimeout(timer); timer = null; } bP.textContent = '▶ Play All'; }
    function play(from) {
      stop(); bP.textContent = '⏸ Pause';
      var step = function (i) {
        show(i);
        if (i >= n - 1) { timer = null; bP.textContent = '▶ Play All'; return; }
        timer = setTimeout(function () { step(i + 1); }, 2600 + plain(d.steps[i].cap).length * 45);
      };
      step(from);
    }
    bB.onclick = function () { stop(); show(at - 1); };
    bN.onclick = function () { stop(); show(at === n - 1 ? 0 : at + 1); };
    bP.onclick = function () { if (timer) stop(); else play(at >= n - 1 ? 0 : Math.max(0, at)); };
    bR.onclick = function () {
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(C.speakable ? C.speakable(d.steps[at].cap) : plain(d.steps[at].cap)); u.lang = 'en-US'; u.rate = 0.95; speechSynthesis.speak(u);
      } catch (e) {}
    };
    /* stop when the player leaves the page */
    var mo = new MutationObserver(function () { if (!document.body.contains(el)) { stop(); mo.disconnect(); } });
    mo.observe(document.body, { childList: true, subtree: true });
    if (still()) {
      /* reduced motion: the finished picture and every step's words at once */
      at = n - 1; draw(n - 1, false); cap.innerHTML = ''; all.hidden = false;
      all.innerHTML = d.steps.map(function (s) { return '<li class="on">' + s.cap + '</li>'; }).join('');
      dots.forEach(function (x) { x.classList.add('on'); }); bB.disabled = false; bN.textContent = '↺ Watch Again';
      bN.onclick = function () { show(0, false); bN.onclick = function () { show(at === n - 1 ? 0 : at + 1, false); }; };
      bB.onclick = function () { show(at - 1, false); };
      bP.hidden = true;
      return;
    }
    if (auto) play(0); else show(0);
  }

  /* ---------- small drawing helpers for walkthrough authors (all return SVG markup) ---------- */
  var W = C.wd = {};
  W.t = function (x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.size || 18) + '" font-weight="' + (o.w || 700) + '" fill="' + (o.c || INK) + '"' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.st ? ' style="' + o.st + '"' : '') + '>' + s + '</text>'; };
  W.box = function (x, y, w, h, o) { o = o || {}; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 8 : o.r) + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.c || LINE) + '" stroke-width="' + (o.sw || 2) + '"' + (o.dash ? ' stroke-dasharray="6 5"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + '/>'; };
  W.arrow = function (x1, y1, x2, y2, o) {
    o = o || {}; var c = o.c || INK, a = Math.atan2(y2 - y1, x2 - x1), L = 11;
    var p1 = (x2 - L * Math.cos(a - 0.45)).toFixed(1) + ',' + (y2 - L * Math.sin(a - 0.45)).toFixed(1), p2 = (x2 - L * Math.cos(a + 0.45)).toFixed(1) + ',' + (y2 - L * Math.sin(a + 0.45)).toFixed(1);
    return '<g' + (o.cls ? ' class="' + o.cls + '"' : '') + (o.st ? ' style="' + o.st + '"' : '') + '><line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + c + '" stroke-width="' + (o.sw || 3) + '" stroke-linecap="round"/><polygon points="' + x2 + ',' + y2 + ' ' + p1 + ' ' + p2 + '" fill="' + c + '"/></g>';
  };
  /* gas particles bouncing inside a box (x, y, w, h): n dots, speed 1 = normal; now = moving */
  W.particles = function (x, y, w, h, n, speed, now, col, seed) {
    var out = '', s = seed || 7;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < n; i++) {
      var px = x + 10 + rnd() * (w - 20), py = y + 10 + rnd() * (h - 20), qx = x + 10 + rnd() * (w - 20), qy = y + 10 + rnd() * (h - 20);
      var dur = ((1.6 + rnd() * 1.4) / (speed || 1)).toFixed(2);
      out += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="5" fill="' + (col || BLUE) + '">' +
        (now !== false ? '<animate attributeName="cx" values="' + px.toFixed(1) + ';' + qx.toFixed(1) + ';' + px.toFixed(1) + '" dur="' + dur + 's" repeatCount="indefinite"/><animate attributeName="cy" values="' + py.toFixed(1) + ';' + qy.toFixed(1) + ';' + py.toFixed(1) + '" dur="' + (dur * 1.3).toFixed(2) + 's" repeatCount="indefinite"/>' : '') + '</circle>';
    }
    return out;
  };
  /* a SMIL move of a group from (dx1,dy1) to (dx2,dy2): wrap markup so it slides (now) or sits at the end (not now) */
  W.slide = function (inner, dx1, dy1, dx2, dy2, now, dur, begin) {
    if (!now) return '<g transform="translate(' + dx2 + ' ' + dy2 + ')">' + inner + '</g>';
    return '<g transform="translate(' + dx1 + ' ' + dy1 + ')"><animateTransform attributeName="transform" type="translate" from="' + dx1 + ' ' + dy1 + '" to="' + dx2 + ' ' + dy2 + '" dur="' + (dur || 1.2) + 's" begin="' + (begin || 0) + 's" fill="freeze" calcMode="spline" keySplines=".4 0 .2 1" keyTimes="0;1"/>' + inner + '</g>';
  };
  /* an electron dot */
  W.e = function (x, y, o) { o = o || {}; return '<circle cx="' + x + '" cy="' + y + '" r="' + (o.r || 6) + '" fill="' + (o.c || Y) + '" stroke="#12142a" stroke-width="1.5"' + (o.cls ? ' class="' + o.cls + '"' : '') + '/>'; };

  /* ---------- two walkthroughs; the rest are in walk-*.js ---------- */
  /* Boyle's law: squeeze the gas, the pressure goes up (P1V1 = P2V2) */
  function cyl(vol, n, speed, now, label) {
    var top = 250 - vol * 1.6;
    return W.box(60, 40, 150, 212, { c: MUTE, r: 6 }) + '<rect x="62" y="' + top + '" width="146" height="' + (250 - top) + '" fill="rgba(74,176,245,.08)"/>' +
      W.particles(64, top + 6, 142, 248 - top - 6, n, speed, now) +
      '<rect x="58" y="' + (top - 14) + '" width="154" height="14" rx="3" fill="#94a3b8"/><rect x="128" y="' + (top - 70) + '" width="14" height="56" fill="#94a3b8"/>' +
      W.t(135, 278, label, { size: 16, c: MUTE });
  }
  C.walk.reg('g-calc', { title: 'Boyle’s law: squeeze a gas', steps: [
    { cap: 'Gas particles fly around and hit the walls. All those hits are the <b>pressure</b>. Here: <b>100 mL</b> of gas at <b>1.0 atm</b>.', svg: function (now) { return cyl(100, 14, 1, now, 'V₁ = 100 mL · P₁ = 1.0 atm'); } },
    { clear: true, cap: 'Push the piston down to <b>50 mL</b>. Same particles, half the space.', svg: function (now) {
      if (!now) return cyl(50, 14, 1, false, 'V₂ = 50 mL');
      var t1 = 250 - 160, t2 = 250 - 80;
      return W.box(60, 40, 150, 212, { c: MUTE, r: 6 }) +
        '<g><animate attributeName="opacity" from="1" to="0" begin=".9s" dur=".3s" fill="freeze"/>' + W.particles(64, t1 + 6, 142, 248 - t1 - 6, 14, 1, true) + '</g>' +
        '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.1s" dur=".3s" fill="freeze"/>' + W.particles(64, t2 + 6, 142, 248 - t2 - 6, 14, 1, true) + '</g>' +
        '<g><animateTransform attributeName="transform" type="translate" from="0 0" to="0 80" dur="1.2s" fill="freeze"/><rect x="58" y="' + (t1 - 14) + '" width="154" height="14" rx="3" fill="#94a3b8"/><rect x="128" y="' + (t1 - 70) + '" width="14" height="56" fill="#94a3b8"/></g>' +
        W.arrow(300, 60, 300, 140, { c: Y }) + W.t(300, 50, 'push', { size: 18, c: Y }) + W.t(135, 278, 'V₂ = 50 mL', { size: 16, c: MUTE });
    } },
    { clear: true, cap: 'They hit the walls <b>twice as often</b>, so the pressure doubles: <b>2.0 atm</b>. Volume down, pressure up: that is an <b>inverse</b> relationship.', svg: function (now) {
      return cyl(50, 14, 1.6, now, 'V₂ = 50 mL · P₂ = 2.0 atm') + '<g class="w-pop">' + W.t(430, 90, 'Volume ↓', { size: 26, c: BLUE }) + W.t(430, 130, 'Pressure ↑', { size: 26, c: BAD }) + '</g>';
    } },
    { cap: 'The math matches the picture: <b>P₁ × V₁ = P₂ × V₂</b>. Put the numbers in the boxes.', svg: function (now) {
      return '<g class="w-in">' + W.t(450, 190, 'P₁ × V₁ = P₂ × V₂', { size: 24, c: Y }) + W.t(450, 225, '1.0 × 100 = P₂ × 50', { size: 22 }) + '</g>';
    } },
    { cap: 'Divide both sides by 50: <b>P₂ = 100 ÷ 50 = 2.0 atm</b>. Check: smaller volume, bigger pressure. ✓', svg: function (now) {
      return '<g class="w-in">' + W.box(360, 240, 180, 44, { c: GOOD, sw: 3 }) + W.t(450, 270, 'P₂ = 2.0 atm', { size: 22, c: GOOD }) + '</g>';
    } }
  ] });
  C.walk.reg('g-calc:boyle', C.walk.get('g-calc'));
  /* Charles's law: heat a gas at the same pressure, the volume grows (V1/T1 = V2/T2, kelvin) */
  function cylT(vol, hot, now, label, x) {
    x = x || 60; var top = 250 - vol * 1.6, col = hot ? BAD : BLUE;
    return W.box(x, 40, 150, 212, { c: MUTE, r: 6 }) + '<rect x="' + (x + 2) + '" y="' + top + '" width="146" height="' + (250 - top) + '" fill="' + (hot ? 'rgba(242,102,139,.08)' : 'rgba(74,176,245,.08)') + '"/>' +
      W.particles(x + 4, top + 6, 142, 248 - top - 6, 12, hot ? 2 : 0.8, now, col, 11) +
      '<rect x="' + (x - 2) + '" y="' + (top - 14) + '" width="154" height="14" rx="3" fill="#94a3b8"/><rect x="' + (x + 68) + '" y="' + (top - 50) + '" width="14" height="36" fill="#94a3b8"/>' +
      (label ? W.t(x + 75, 280, label, { size: 16, c: MUTE }) : '');
  }
  C.walk.reg('g-calc:charles', { title: 'Charles’s law: heat a gas', steps: [
    { cap: 'A gas at <b>27 °C</b> takes up <b>3.0 L</b>. The piston can move, so the pressure stays the same.', svg: function (now) { return cylT(75, false, now, '27 °C · 3.0 L'); } },
    { cap: 'Gas laws need <b>kelvin</b>, never °C. Add 273: <b>27 + 273 = 300 K</b>. Heat it to <b>127 °C = 400 K</b>.', svg: function () { return '<g class="w-in">' + W.t(450, 80, 'K = °C + 273', { size: 24, c: Y }) + W.t(450, 120, '27 °C → 300 K', { size: 20 }) + W.t(450, 152, '127 °C → 400 K', { size: 20 }) + '</g>'; } },
    { clear: true, cap: 'Hotter particles move <b>faster</b> and push harder, so the piston rises. Temperature up, volume up: a <b>direct</b> relationship.', svg: function (now) {
      if (!now) return cylT(100, true, false, '400 K · ? L') + W.t(450, 110, 'Temperature ↑', { size: 26, c: BAD }) + W.t(450, 150, 'Volume ↑', { size: 26, c: BLUE });
      return '<g><animate attributeName="opacity" from="1" to="0" begin="1.1s" dur=".3s" fill="freeze"/>' + cylT(75, false, true, '') + '</g><g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="1.2s" dur=".3s" fill="freeze"/>' + cylT(100, true, true, '400 K · ? L') + '</g>' +
        '<g class="w-in" style="animation-delay:1.3s">' + W.t(450, 110, 'Temperature ↑', { size: 26, c: BAD }) + W.t(450, 150, 'Volume ↑', { size: 26, c: BLUE }) + '</g>';
    } },
    { cap: 'Set it up: <b>V₁ ÷ T₁ = V₂ ÷ T₂</b>, so <b>3.0 ÷ 300 = V₂ ÷ 400</b>.', svg: function () { return '<g class="w-in">' + W.t(450, 200, 'V₁ ÷ T₁ = V₂ ÷ T₂', { size: 24, c: Y }) + W.t(450, 232, '3.0 ÷ 300 = V₂ ÷ 400', { size: 22 }) + '</g>'; } },
    { cap: 'Multiply both sides by 400: <b>V₂ = 3.0 × 400 ÷ 300 = 4.0 L</b>. Check: hotter, so bigger. ✓', svg: function () { return '<g class="w-pop">' + W.box(370, 250, 160, 42, { c: GOOD, sw: 3 }) + W.t(450, 278, 'V₂ = 4.0 L', { size: 22, c: GOOD }) + '</g>'; } }
  ] });
  /* Gay-Lussac's law: heat a closed can, the pressure goes up (P1/T1 = P2/T2) */
  function can(hot, now, from, to) {
    var col = hot ? BAD : BLUE, rot = now && from !== to ? '<animateTransform attributeName="transform" type="rotate" from="' + from + ' 290 110" to="' + to + ' 290 110" dur="1.6s" fill="freeze"/>' : '';
    return W.box(70, 70, 140, 180, { c: MUTE, r: 14 }) + W.particles(76, 76, 128, 168, 12, hot ? 2 : 0.8, now, col, 5) +
      '<circle cx="290" cy="110" r="44" fill="#1b1e3a" stroke="' + MUTE + '" stroke-width="3"/>' + W.t(290, 176, 'pressure', { size: 16, c: MUTE }) +
      '<line x1="290" y1="110" x2="290" y2="76" stroke="' + Y + '" stroke-width="4" stroke-linecap="round" transform="rotate(' + (now ? from : to) + ' 290 110)">' + rot + '</line>' +
      '<line x1="210" y1="110" x2="246" y2="110" stroke="' + MUTE + '" stroke-width="3"/>';
  }
  function flames() { return '<g fill="' + Y + '" opacity=".9"><path d="M100 268 q8 -14 0 -26 q14 10 8 26z"/><path d="M140 268 q8 -14 0 -26 q14 10 8 26z"/><path d="M180 268 q8 -14 0 -26 q14 10 8 26z"/></g>'; }
  C.walk.reg('g-calc:gay', { title: 'Gay-Lussac’s law: heat a closed can', steps: [
    { cap: 'A closed can holds gas at <b>2.0 atm</b> and <b>0 °C</b>. The can cannot grow, so the volume stays the same.', svg: function (now) { return can(false, now, -50, -50) + W.t(140, 290, '0 °C · 2.0 atm', { size: 16, c: MUTE }); } },
    { cap: 'Change to <b>kelvin</b>: 0 °C + 273 = <b>273 K</b>. Heat it to <b>273 °C = 546 K</b> (twice as hot in kelvin).', svg: function () { return '<g class="w-in">' + W.t(480, 80, 'K = °C + 273', { size: 24, c: Y }) + W.t(480, 120, '0 °C → 273 K', { size: 20 }) + W.t(480, 152, '273 °C → 546 K', { size: 20 }) + '</g>'; } },
    { clear: true, cap: 'Faster particles hit the walls <b>harder and more often</b>. The gauge climbs. Temperature up, pressure up: <b>direct</b>.', svg: function (now) {
      return can(true, now, -50, 40) + flames() + W.t(480, 110, 'Temperature ↑', { size: 26, c: BAD, cls: 'w-in' }) + W.t(480, 150, 'Pressure ↑', { size: 26, c: Y, cls: 'w-in' });
    } },
    { cap: 'Set it up: <b>P₁ ÷ T₁ = P₂ ÷ T₂</b>, so <b>2.0 ÷ 273 = P₂ ÷ 546</b>.', svg: function () { return '<g class="w-in">' + W.t(480, 200, 'P₁ ÷ T₁ = P₂ ÷ T₂', { size: 24, c: Y }) + W.t(480, 232, '2.0 ÷ 273 = P₂ ÷ 546', { size: 22 }) + '</g>'; } },
    { cap: 'Multiply both sides by 546: <b>P₂ = 2.0 × 546 ÷ 273 = 4.0 atm</b>. Twice the kelvin, twice the pressure. ✓', svg: function () { return '<g class="w-pop">' + W.box(395, 250, 170, 42, { c: GOOD, sw: 3 }) + W.t(480, 278, 'P₂ = 4.0 atm', { size: 22, c: GOOD }) + '</g>'; } }
  ] });
  /* combined gas law: everything changes */
  C.walk.reg('g-calc:comb', { title: 'The combined gas law', steps: [
    { cap: 'When <b>pressure, volume, and temperature</b> all change, use the combined gas law: <b>P₁V₁ ÷ T₁ = P₂V₂ ÷ T₂</b>.', svg: function () { return '<g class="w-in">' + W.t(320, 70, 'P₁ × V₁ ÷ T₁  =  P₂ × V₂ ÷ T₂', { size: 28, c: Y }) + '</g>'; } },
    { cap: 'Example: <b>4.0 L</b> at <b>1.0 atm</b> and <b>27 °C</b> changes to <b>2.0 atm</b> and <b>327 °C</b>. Sort the numbers into a “before” column and an “after” column.', svg: function () {
      return '<g class="w-in">' + W.box(130, 100, 160, 130, { c: BLUE }) + W.t(210, 128, 'Before (1)', { size: 18, c: BLUE }) + W.t(210, 160, 'P₁ = 1.0 atm', { size: 18 }) + W.t(210, 186, 'V₁ = 4.0 L', { size: 18 }) + W.t(210, 212, 'T₁ = 27 °C', { size: 18 }) + '</g>' +
        '<g class="w-in" style="animation-delay:.5s">' + W.box(350, 100, 160, 130, { c: BAD }) + W.t(430, 128, 'After (2)', { size: 18, c: BAD }) + W.t(430, 160, 'P₂ = 2.0 atm', { size: 18 }) + W.t(430, 186, 'V₂ = ?', { size: 18, c: Y }) + W.t(430, 212, 'T₂ = 327 °C', { size: 18 }) + '</g>';
    } },
    { clear: true, cap: 'Change both temperatures to <b>kelvin</b>: 27 + 273 = <b>300 K</b>, 327 + 273 = <b>600 K</b>.', svg: function () {
      return W.t(320, 70, 'P₁ × V₁ ÷ T₁  =  P₂ × V₂ ÷ T₂', { size: 24, c: Y }) + '<g class="w-in">' + W.t(320, 130, '27 °C + 273 = 300 K', { size: 22 }) + W.t(320, 166, '327 °C + 273 = 600 K', { size: 22 }) + '</g>';
    } },
    { cap: 'Put them in: <b>1.0 × 4.0 ÷ 300 = 2.0 × V₂ ÷ 600</b>. Solve: V₂ = 1.0 × 4.0 × 600 ÷ (300 × 2.0).', svg: function () { return '<g class="w-in">' + W.t(320, 214, '1.0 × 4.0 ÷ 300 = 2.0 × V₂ ÷ 600', { size: 22 }) + W.t(320, 244, 'V₂ = 1.0 × 4.0 × 600 ÷ (300 × 2.0)', { size: 20, c: MUTE }) + '</g>'; } },
    { cap: '<b>V₂ = 2400 ÷ 600 = 4.0 L</b>. Doubling the pressure squeezes it, and doubling the kelvin grows it, so it ends the same size. ✓', svg: function () { return '<g class="w-pop">' + W.box(240, 256, 160, 40, { c: GOOD, sw: 3 }) + W.t(320, 283, 'V₂ = 4.0 L', { size: 22, c: GOOD }) + '</g>'; } }
  ] });
  /* atoms to ions: sodium gives away its 1 outer electron */
  function naAtom(lose, now) {
    var cx = 160, cy = 150, out = '<circle cx="' + cx + '" cy="' + cy + '" r="22" fill="#f2668b"/>' + W.t(cx, cy + 6, '11+', { size: 16, c: '#12142a', w: 900 });
    [44, 76, 108].forEach(function (r, i) { out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + (i === 2 ? Y : '#94a3b8') + '" stroke-width="' + (i === 2 ? 2.5 : 1.5) + '" stroke-dasharray="' + (i === 2 && lose && !now ? '4 6' : '0') + '"/>'; });
    var ring = [[0, 2], [1, 8]];
    ring.forEach(function (rg) { var r = [44, 76][rg[0]]; for (var k = 0; k < rg[1]; k++) { var a = k / rg[1] * Math.PI * 2 - Math.PI / 2; out += W.e((cx + r * Math.cos(a)).toFixed(1), (cy + r * Math.sin(a)).toFixed(1)); } });
    if (!lose) out += W.e(cx + 108, cy, { cls: 'w-pulse' });
    else if (now) out += '<circle cx="' + (cx + 108) + '" cy="' + cy + '" r="6" fill="' + Y + '"><animate attributeName="cx" from="' + (cx + 108) + '" to="560" dur="1.6s" fill="freeze"/><animate attributeName="opacity" from="1" to="0" begin="1.3s" dur=".5s" fill="freeze"/></circle>';
    return out;
  }
  C.walk.reg('ion', { title: 'Atoms to ions: sodium', steps: [
    { cap: 'A sodium atom has <b>11 protons</b> (+) and <b>11 electrons</b> (−). They balance, so the atom has no charge.', svg: function (now) { return naAtom(false, now) + W.t(450, 120, '11 protons  +11', { size: 20, c: BAD }) + W.t(450, 152, '11 electrons  −11', { size: 20, c: Y }) + W.t(450, 196, 'charge = 0', { size: 22 }); } },
    { cap: 'Sodium is in <b>group 1</b>: it has just <b>1 electron</b> in its outer ring (the yellow ring).', svg: function (now) { return '<g class="w-in">' + W.arrow(380, 70, 285, 140, { c: Y }) + W.t(470, 64, '1 outer electron', { size: 18, c: Y }) + '</g>'; } },
    { clear: true, cap: 'Metals <b>lose</b> their outer electrons. Sodium gives that 1 electron away.', svg: function (now) { return naAtom(true, now) + W.t(470, 64, 'loses 1 e⁻', { size: 20, c: Y, cls: 'w-in' }); } },
    { cap: 'Now: 11 protons but only <b>10 electrons</b>. One more + than −, so the charge is <b>1+</b>.', svg: function (now) { return '<g class="w-in">' + W.t(450, 120, '11 protons  +11', { size: 20, c: BAD }) + W.t(450, 152, '10 electrons  −10', { size: 20, c: Y }) + W.t(450, 196, 'charge = 1+', { size: 24, c: GOOD }) + '</g>'; } },
    { cap: 'Written as <b>Na⁺</b>. Rule of thumb: <b>group 1 → 1+</b>, group 2 → 2+, group 13 → 3+. Nonmetals gain electrons instead and go negative.', svg: function (now) { return '<g class="w-pop">' + W.box(380, 220, 140, 56, { c: GOOD, sw: 3 }) + W.t(450, 258, 'Na⁺', { size: 32, c: GOOD, w: 900 }) + '</g>'; } }
  ] });
})();
