/* asl.cool/carcare: Coolant mix lab (2026-12-09). Unit 3 (VIN & Under the Hood).
   Part 1, mix: drag bottles to a 1-gallon jug and hold to pour. Live readouts (approximate): % antifreeze,
   "protects down to", "boils at (cap on)", how well it moves heat, rust protection. Target 50/50 (the class rule).
   The owner's manual names one coolant type (green or orange, random). Mistakes: wrong type (sludge, jug dumped),
   tap water (mineral scale, jug dumped), then a winter-night / summer-traffic test of the mix:
   plain water = ice cracks the block + boils over; too weak = freeze crack; too strong = overheats / slush.
   Part 2, test: three customer cars. Open the reservoir cap, drag the ball tester in, hold to squeeze the bulb,
   read the floating balls AND the color, then decide: good / too weak / flush or mechanic (rusty, oily, mixed types).
   Part 3, fill: hot engine. Opening the radiator cap hot = steam burst. Wait until cold, open the overflow tank,
   pick the 50/50 jug (not blue washer fluid or red ATF), pour between MIN and MAX (over MAX = spill), close the cap.
   All SVG drawn here; no pictures added. */
(function () {
  window.CC = window.CC || {}; CC.sims = CC.sims || {}; CC.simList = CC.simList || [];
  CC.simList.push({ id: 'coolant', unit: 'vin', icon: '🧪', title: 'Coolant mix lab', sub: 'Mix it 50/50, test three cars, and top off the tank the safe way.' });

  function css() {
    if (document.getElementById('coolant-css')) return;
    var s = document.createElement('style'); s.id = 'coolant-css';
    s.textContent =
      '.coolant-bot{cursor:grab;filter:drop-shadow(3px 6px 4px rgba(0,0,0,.35))}.coolant-bot.drag{cursor:grabbing;filter:drop-shadow(10px 20px 10px rgba(0,0,0,.4))}' +
      '.coolant-bot:focus,.coolant-hold:focus,.coolant-hit:focus{outline:none}.coolant-bot:focus-visible rect.cb-hit{stroke:#ffcf33;stroke-width:5}' +
      '.coolant-lbl{font:800 30px system-ui,sans-serif;fill:#fff;stroke:#0b0c1c;stroke-width:7px;paint-order:stroke;pointer-events:none}' +
      '.coolant-tag{font:800 16px system-ui,sans-serif;fill:#1d2230;pointer-events:none}.coolant-tag.big{font-size:20px}' +
      '.coolant-rd{font:800 36px system-ui,sans-serif;fill:#eef1f8;pointer-events:none}.coolant-rdl{font:700 23px system-ui,sans-serif;fill:#9aa3b8;pointer-events:none}' +
      '.coolant-big{font:900 58px system-ui,sans-serif;fill:#fff;pointer-events:none}' +
      '.coolant-card{font:700 24px system-ui,sans-serif;fill:#1d2230;pointer-events:none}.coolant-card.h{font-weight:900;font-size:26px}' +
      '.coolant-btxt{font:900 28px system-ui,sans-serif;fill:#2a1d00;pointer-events:none;letter-spacing:1px}' +
      '.coolant-hold{cursor:pointer}.coolant-hold.on rect{fill:#3ecf8e;stroke:#0d6b45}' +
      '.coolant-hit{cursor:pointer}' +
      '.coolant-ring{fill:rgba(255,225,77,.12);stroke:#ffcf33;stroke-width:5;stroke-dasharray:14 10;pointer-events:none;animation:clpulse 1.4s ease-in-out infinite}@keyframes clpulse{50%{opacity:.35}}' +
      '.coolant-stream{stroke-dasharray:18 10;animation:clflow .35s linear infinite}@keyframes clflow{to{stroke-dashoffset:-28}}' +
      '.coolant-shim{animation:clshim 1.6s ease-in-out infinite}@keyframes clshim{50%{transform:translateY(-14px);opacity:.3}}' +
      '.coolant-snow{animation:clsnow 2.2s linear infinite}@keyframes clsnow{from{transform:translateY(-40px)}to{transform:translateY(120px)}}' +
      '.coolant-choices .btn{font-size:17px}' +
      '@media (prefers-reduced-motion:reduce){.coolant-ring,.coolant-stream,.coolant-shim,.coolant-snow{animation:none}}';
    document.head.appendChild(s);
  }

  /* approximate ethylene-glycol numbers, every 10% (freeze point; boiling point with a ~15 psi radiator cap) */
  var FZ = [32, 25, 16, 4, -12, -34, -62, -84, -60, -30, 0];
  var BL = [250, 252, 254, 257, 260, 265, 270, 276, 285, 300, 330];
  function lerp(tab, p) { var i = Math.min(9, Math.floor(p / 10)), f = (p - i * 10) / 10; return Math.round(tab[i] + (tab[i + 1] - tab[i]) * f); }
  function deg(n) { return (n < 0 ? '−' + (-n) : n) + '°F'; }
  var TYPES = {
    green: { k: 'green', word: 'GREEN', long: 'green (the older standard type)', fl: '#4fcf4a', pale: '#c4efc1', cap: '#2f8a2b' },
    orange: { k: 'orange', word: 'ORANGE', long: 'orange (extended life)', fl: '#ff8a1f', pale: '#ffd9b5', cap: '#c45f00' }
  };

  CC.sims.coolant = function (box, ui) {
    css();
    var F = CC.simFx, mk = F.mk, rnd = F.rnd, sfx = F.sfx;
    var RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    box.innerHTML = '<div class="simbar"><div class="simstep" id="clstep"></div><div class="simstats" id="clstats"></div></div>' +
      '<div class="simwrap" id="clwrap" style="background:#1b2030"><svg class="sim" id="clsvg" viewBox="0 0 1600 1000" aria-label="Coolant mix lab"></svg></div>' +
      '<div id="clfb" class="simfb"></div><div class="actions" id="clact"></div>';
    var svg = document.getElementById('clsvg'), wrap = document.getElementById('clwrap'), stepEl = document.getElementById('clstep');
    var fb = document.getElementById('clfb'), act = document.getElementById('clact'), stats = document.getElementById('clstats');
    var st;

    /* ---------- helpers ---------- */
    function plain(s) { return String(s).replace(/<[^>]+>/g, ' ').replace(/✓|✗|♨️|💥|🎉|👍|💧|🔧|⏳/g, '').replace(/−/g, 'minus ').replace(/°F/g, ' degrees').replace(/50\/50/g, '50 50').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/ ([.,:!?])/g, '$1').trim(); }
    function say(html, kind, text) { fb.innerHTML = '<div class="msg ' + (kind || '') + '">' + html + '</div>' + ui.sayBtn(text || plain(html), 'Read'); }
    function sayBig(html) { fb.innerHTML = '<div class="msg bad boommsg">' + html + '</div>' + ui.sayBtn(plain(html), 'Read why'); }
    function setStep(m) {
      if (st.stepMsg !== m) { stepEl.classList.remove('ccflash'); void stepEl.offsetWidth; stepEl.classList.add('ccflash'); }
      st.stepMsg = m; stepEl.innerHTML = '<b>' + ui.esc(m) + '</b> ' + ui.sayBtn(plain(m)); showStats();
    }
    /* glow the thing(s) to touch now: SVG elements, or 'act' (every action button) / 'act0' (the first one) */
    function next(list) {
      [].forEach.call(box.querySelectorAll('.cc-next'), function (e) { e.classList.remove('cc-next'); });
      (list || []).forEach(function (e) {
        if (e === 'act' || e === 'act0') { [].forEach.call(act.querySelectorAll('button'), function (b, i) { if (e === 'act' || i === 0) b.classList.add('cc-next'); }); }
        else if (e) e.classList.add('cc-next');
      });
    }
    function step(m, list) { setStep(m); next(list); }
    function showStats() { stats.innerHTML = '<span>Part ' + st.part + ' of 3</span><span>Mistakes: ' + st.mistakes + '</span>' + (st.burns ? '<span>♨️ Burns: ' + st.burns + '</span>' : ''); }
    function miss() { st.mistakes++; showStats(); }
    function toSvg(ev) { var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
    function shake() { if (RM) return; wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); }
    function flash() { if (RM) return; var f = document.createElement('div'); f.className = 'simflash'; wrap.appendChild(f); setTimeout(function () { f.remove(); }, 700); }
    function T(x, y, s, cls, parent, anchor) { var t = mk('text', { x: x, y: y, class: cls, 'text-anchor': anchor || 'middle' }, parent); t.textContent = s; return t; }
    function anim(ms, fn, end) {
      if (RM) ms = Math.min(ms, 200);
      var t0 = performance.now();
      (function f(now) { var k = Math.max(0, Math.min(1, (now - t0) / ms)); fn(k); if (k < 1) requestAnimationFrame(f); else if (end) end(); })(t0);
    }
    function later(ms, fn) { setTimeout(fn, RM ? Math.min(ms, 300) : ms); }
    function buttons(list) {
      act.innerHTML = list.map(function (b, i) { return '<button class="btn' + (b[2] ? ' primary' : '') + '" data-i="' + i + '">' + b[0] + '</button>'; }).join('');
      [].forEach.call(act.querySelectorAll('button'), function (el) { el.onclick = function () { list[+el.dataset.i][1](); }; });
    }
    function steam(layer, x, y, n, h, spread) {
      for (var i = 0; i < n; i++) (function (i) {
        setTimeout(function () {
          var r0 = rnd(18, 36), x0 = x + rnd(-spread, spread), dx = rnd(-spread, spread) * 1.4, hh = h * rnd(0.7, 1.1);
          var c = mk('circle', { cx: x0, cy: y, r: r0, fill: 'url(#clsteam)' }, layer);
          anim(rnd(1100, 1700), function (k) { c.setAttribute('cy', y - hh * k); c.setAttribute('cx', x0 + dx * k); c.setAttribute('r', r0 * (1 + 2.2 * k)); c.setAttribute('opacity', (1 - k).toFixed(2)); }, function () { c.remove(); });
        }, RM ? 0 : i * 55);
      })(i);
    }
    function boomText(layer, x, y, s, size) {
      var t = T(x, y, s, 'boomtxt', layer); if (size) t.style.fontSize = size + 'px';
      anim(350, function (k) { t.setAttribute('opacity', k); t.setAttribute('transform', 'translate(' + x + ',' + y + ') scale(' + (0.6 + 0.4 * k) + ') translate(' + (-x) + ',' + (-y) + ')'); });
      return t;
    }
    function clear() {
      svg.innerHTML = ''; act.innerHTML = ''; fb.innerHTML = '';
      var d = mk('defs', {}, svg);
      d.innerHTML = '<radialGradient id="clsteam"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="cloil" x1="0" x2="1"><stop offset="0" stop-color="#6a3cff"/><stop offset=".35" stop-color="#2ec4ff"/><stop offset=".65" stop-color="#ffe14d"/><stop offset="1" stop-color="#ff4fa0"/></linearGradient>' +
        '<clipPath id="cljug"><rect x="744" y="360" width="232" height="520" rx="18"/></clipPath>' +
        '<clipPath id="cltube"><rect x="-41" y="-186" width="82" height="352" rx="14"/></clipPath>';
    }

    /* ---------- bottles (bottom-center at x,y; pose rotates about the middle of the bottle) ---------- */
    function drawBottle(parent, b) {
      var g = mk('g', { class: 'coolant-bot', tabindex: 0, role: 'button', 'aria-label': b.name }, parent);
      mk('rect', { class: 'cb-hit', x: -84, y: -262, width: 168, height: 270, rx: 16, fill: 'transparent' }, g);
      mk('path', { d: 'M-70,0 L70,0 Q80,0 80,-10 L80,-170 Q80,-196 50,-202 L26,-208 L26,-228 L-26,-228 L-26,-208 L-50,-202 Q-80,-196 -80,-170 L-80,-10 Q-80,0 -70,0 Z', fill: 'rgba(240,244,250,.92)', stroke: '#2a2f3e', 'stroke-width': 4 }, g);
      mk('rect', { x: -72, y: -178, width: 144, height: 170, rx: 8, fill: b.fl, opacity: 0.85 }, g);
      mk('rect', { x: -30, y: -256, width: 60, height: 32, rx: 7, fill: b.cap, stroke: '#1d2230', 'stroke-width': 3 }, g);
      mk('rect', { x: -68, y: -166, width: 136, height: 128, rx: 8, fill: '#fff', stroke: '#2a2f3e', 'stroke-width': 2 }, g);
      b.lines.forEach(function (l, i) {
        var t = T(0, -138 + i * 26, l, 'coolant-tag' + (i === 0 ? ' big' : ''), g);
        if (l.length * 0.68 * (i === 0 ? 20 : 16) > 118) { t.setAttribute('textLength', 118); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
      });
      b.g = g; return g;
    }
    function pose(b, x, y, a) { b.x = x; b.y = y; b.a = a || 0; b.g.setAttribute('transform', 'translate(' + x + ',' + (y - 125) + ') rotate(' + b.a + ') translate(0,125)'); }
    function animPose(b, x, y, a, cb) {
      var x0 = b.x, y0 = b.y, a0 = b.a;
      anim(380, function (k) { var e = 1 - Math.pow(1 - k, 3); pose(b, x0 + (x - x0) * e, y0 + (y - y0) * e, a0 + (a - a0) * e); }, cb);
    }
    function spout(b) { var r = b.a * Math.PI / 180; return [b.x + 125 * Math.sin(r), b.y - 125 - 125 * Math.cos(r)]; }
    /* generic drag: o = { pos(), move(x,y), drop(moved, cancel), docked(), undock() } */
    function draggable(g, o) {
      var d = null;
      g.addEventListener('pointerdown', function (ev) {
        if (st.busy || st.hold) return; ev.preventDefault();
        if (o.docked && o.docked()) { d = { tap: true }; return; }
        g.parentNode.appendChild(g); try { g.setPointerCapture(ev.pointerId); } catch (e) {}
        var p = toSvg(ev), q = o.pos(); d = { dx: q[0] - p.x, dy: q[1] - p.y, x0: p.x, y0: p.y, moved: false };
        g.classList.add('drag');
      });
      g.addEventListener('pointermove', function (ev) {
        if (!d || d.tap) return; var p = toSvg(ev);
        if (!d.moved && Math.hypot(p.x - d.x0, p.y - d.y0) > 12) d.moved = true;
        if (d.moved) o.move(p.x + d.dx, p.y + d.dy);
      });
      g.addEventListener('pointerup', function () { if (!d) return; var w = d; d = null; g.classList.remove('drag'); if (w.tap) { if (o.undock) o.undock(); } else o.drop(w.moved); });
      g.addEventListener('pointercancel', function () { if (d && !d.tap) o.drop(false, true); d = null; g.classList.remove('drag'); });
      g.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (st.busy || st.hold) return;
        if (o.docked && o.docked()) { if (o.undock) o.undock(); } else o.drop(false);
      });
    }
    function bottleDrag(b, target, onDock, onUndock) {
      draggable(b.g, {
        pos: function () { return [b.x, b.y]; },
        move: function (x, y) { pose(b, x, y, 0); },
        docked: function () { return b.docked; },
        undock: function () { onUndock(b); },
        drop: function (moved, cancel) {
          if (cancel) return animPose(b, b.home[0], b.home[1], 0);
          if (moved && Math.hypot(b.x - target[0], b.y - 125 - target[1]) > target[2]) return animPose(b, b.home[0], b.home[1], 0);
          onDock(b);
        }
      });
    }
    function holdBtn(parent, x, y, w, label, start, stop) {
      var g = mk('g', { class: 'coolant-hold', tabindex: 0, role: 'button', 'aria-label': label }, parent);
      mk('rect', { x: x, y: y, width: w, height: 72, rx: 18, fill: '#ffcf33', stroke: '#7a5a00', 'stroke-width': 4 }, g);
      T(x + w / 2, y + 47, label, 'coolant-btxt', g);
      var on = false;
      function s(ev) { if (on || st.busy) return; if (ev && ev.pointerId != null) { try { g.setPointerCapture(ev.pointerId); } catch (e) {} } on = true; g.classList.add('on'); start(); }
      function e() { if (!on) return; on = false; g.classList.remove('on'); stop(); }
      g.addEventListener('pointerdown', function (ev) { ev.preventDefault(); s(ev); });
      g.addEventListener('pointerup', e); g.addEventListener('pointercancel', e); g.addEventListener('lostpointercapture', e);
      g.addEventListener('keydown', function (ev) { if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) { ev.preventDefault(); s(); } });
      g.addEventListener('keyup', function (ev) { if (ev.key === ' ' || ev.key === 'Enter') e(); });
      g.release = e; return g;
    }
    function loop(tick) {
      st.hold = true; var last = performance.now();
      (function f(now) { if (!st.hold) return; var dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; tick(dt); if (st.hold) requestAnimationFrame(f); })(last);
    }

    /* =================== PART 1: MIX =================== */
    var JUG = { x: 860, top: 360, bot: 880 };
    function part1() {
      st.part = 1; clear();
      var p = st.p = { anti: 0, water: 0, tapAmt: 0, wrongAmt: 0, dock: null };
      var ty = st.type, other = TYPES[ty.k === 'green' ? 'orange' : 'green'];
      /* owner's manual card */
      var mc = mk('g', {}, svg);
      mk('rect', { x: 30, y: 24, width: 500, height: 176, rx: 14, fill: '#fff8e6', stroke: '#c9a24a', 'stroke-width': 4 }, mc);
      T(54, 64, 'OWNER’S MANUAL: COOLANT', 'coolant-card h', mc, 'start');
      T(54, 104, 'Type: ' + ty.word + (ty.k === 'orange' ? ' (extended life)' : ' (standard)'), 'coolant-card', mc, 'start');
      T(54, 140, 'Mix concentrate with distilled', 'coolant-card', mc, 'start');
      T(54, 174, 'water. Do not mix coolant types.', 'coolant-card', mc, 'start');
      /* jug */
      var jg = mk('g', {}, svg);
      mk('path', { d: 'M980,420 Q1050,420 1050,500 L1050,640 Q1050,700 980,700', fill: 'none', stroke: '#cfd8e6', 'stroke-width': 18 }, jg);
      mk('rect', { x: 740, y: 330, width: 240, height: 554, rx: 22, fill: 'rgba(220,232,245,.18)', stroke: '#cfd8e6', 'stroke-width': 6 }, jg);
      var lg = mk('g', { 'clip-path': 'url(#cljug)' }, jg);
      p.base = mk('rect', { x: 744, y: JUG.bot, width: 232, height: 0, fill: '#cfe6f5' }, lg);
      p.tint = mk('rect', { x: 744, y: JUG.bot, width: 232, height: 0, fill: ty.fl, opacity: 0 }, lg);
      p.specks = mk('g', { opacity: 0 }, lg);
      for (var i = 0; i < 26; i++) mk('circle', { cx: rnd(752, 968), cy: rnd(600, 874), r: rnd(3, 7), fill: '#fff', opacity: 0.85 }, p.specks);
      [['FULL', 0], ['3/4', 0.25], ['1/2', 0.5], ['1/4', 0.75]].forEach(function (m) {
        var y = 380 + m[1] * 500;
        mk('line', { x1: 740, y1: y, x2: 800, y2: y, stroke: '#fff', 'stroke-width': 4 }, jg);
        T(728, y + 10, m[0], 'coolant-lbl', jg, 'end').style.fontSize = '28px';
      });
      T(640, 282, 'MIXING JUG', 'coolant-lbl', jg).style.fontSize = '26px'; T(640, 314, '(1 GALLON)', 'coolant-lbl', jg).style.fontSize = '24px';
      p.stream = mk('line', { x1: 860, y1: 300, x2: 860, y2: 880, stroke: '#fff', 'stroke-width': 14, 'stroke-linecap': 'round', class: 'coolant-stream', opacity: 0 }, svg);
      /* readout panel */
      var pg = mk('g', {}, svg);
      mk('rect', { x: 1150, y: 24, width: 426, height: 952, rx: 20, fill: '#11151f', stroke: '#2e3547', 'stroke-width': 3 }, pg);
      T(1176, 70, 'Antifreeze in your mix (approx.)', 'coolant-rdl', pg, 'start');
      p.pct = T(1176, 138, '—', 'coolant-big', pg, 'start');
      mk('rect', { x: 1176, y: 166, width: 374, height: 30, rx: 15, fill: '#2a3142' }, pg);
      mk('rect', { x: 1176 + 374 * 0.45, y: 166, width: 374 * 0.1, height: 30, fill: '#3ecf8e', opacity: 0.85 }, pg);
      p.mark = mk('path', { d: 'M0,0 l-13,-20 h26 z', fill: '#ffcf33', opacity: 0 }, pg);
      T(1176, 226, '0%', 'coolant-rdl', pg, 'start'); T(1363, 226, '50/50', 'coolant-rdl', pg); T(1550, 226, '100%', 'coolant-rdl', pg, 'end');
      T(1176, 290, 'Protects down to', 'coolant-rdl', pg, 'start'); p.frz = T(1176, 334, '—', 'coolant-rd', pg, 'start');
      T(1176, 396, 'Boils at (radiator cap on)', 'coolant-rdl', pg, 'start'); p.boil = T(1176, 440, '—', 'coolant-rd', pg, 'start');
      T(1176, 502, 'Moves heat away', 'coolant-rdl', pg, 'start');
      mk('rect', { x: 1176, y: 518, width: 374, height: 26, rx: 13, fill: '#2a3142' }, pg);
      p.heatBar = mk('rect', { x: 1176, y: 518, width: 0, height: 26, rx: 13, fill: '#4ab0f5' }, pg);
      p.heat = T(1176, 590, '—', 'coolant-rd', pg, 'start');
      T(1176, 652, 'Rust protection', 'coolant-rdl', pg, 'start'); p.rust = T(1176, 696, '—', 'coolant-rd', pg, 'start');
      T(1176, 770, 'In the jug', 'coolant-rdl', pg, 'start');
      p.amt1 = T(1176, 812, 'Concentrate: 0 qt', 'coolant-rd', pg, 'start'); p.amt1.style.fontSize = '28px';
      p.amt2 = T(1176, 852, 'Water: 0 qt', 'coolant-rd', pg, 'start'); p.amt2.style.fontSize = '28px';
      T(1176, 920, 'Target: 50% antifreeze', 'coolant-rdl', pg, 'start');
      /* bottles: positions shuffled */
      var B = [
        { k: ty.k, name: ty.word.toLowerCase() + ' coolant concentrate', fl: ty.fl, cap: ty.cap, lines: ['COOLANT', 'CONCENTRATE', ty.word, ty.k === 'orange' ? 'EXTENDED LIFE' : 'STANDARD'] },
        { k: other.k, name: other.word.toLowerCase() + ' coolant concentrate', fl: other.fl, cap: other.cap, lines: ['COOLANT', 'CONCENTRATE', other.word, other.k === 'orange' ? 'EXTENDED LIFE' : 'STANDARD'] },
        { k: 'dist', name: 'distilled water', fl: '#d6ecff', cap: '#2c6fd6', lines: ['DISTILLED', 'WATER', '1 GALLON'] },
        { k: 'tap', name: 'tap water from the sink', fl: '#e6ead8', cap: '#8a8f99', lines: ['TAP WATER', 'FROM THE', 'SINK'] }
      ];
      var spots = [[150, 490], [370, 490], [150, 950], [370, 950]].sort(function () { return Math.random() - 0.5; });
      p.hold = holdBtn(svg, 740, 902, 240, 'HOLD TO POUR', function () { loop(tick1); }, stopPour1);
      p.hold.style.display = 'none';
      B.forEach(function (b, i) {
        drawBottle(svg, b); b.home = spots[i]; pose(b, b.home[0], b.home[1], 0);
        bottleDrag(b, [JUG.x, 420, 260], dock1, undock1);
      });
      drawMix();
      part1Buttons();
      st.p.bottles = B.map(function (b) { return b.g; });
      say('Mix one gallon of coolant for this car. Read the owner’s manual card first. Then drag a bottle to the jug and hold to pour. The readouts on the right change as you pour. Pure water freezes at 32°F.', '');
      step1();
    }
    /* the one action for Part 1 right now */
    function step1() {
      var p = st.p, tot = p.anti + p.water;
      if (st.busy) return step('Wait: the jug is being emptied.', []);
      if (p.dock) {
        if (tot >= 99.9) return step('Tap the bottle to put it back.', [p.dock.g]);
        return step(st.poured ? 'Tap the bottle to put it back, or hold the button to pour more.' : 'Hold the yellow HOLD TO POUR button.', st.poured ? [p.dock.g, p.hold] : [p.hold]);
      }
      if (tot >= 90) return step('Tap “Pour it in the car and test”.', ['act0']);
      step(tot > 0 ? 'Drag the next bottle to the jug.' : 'Drag a bottle to the jug.', p.bottles);
    }
    function dock1(b) {
      var p = st.p;
      if (p.dock && p.dock !== b) undock1(p.dock);
      p.dock = b; b.docked = true; sfx.click();
      st.poured = false;
      animPose(b, 968, 363, -120, function () { p.hold.style.display = ''; step1(); });
      say('Now <b>press and hold</b> the yellow button to pour. Let go to stop. Tap the bottle to put it back when you are done with it.', '');
    }
    function undock1(b) {
      var p = st.p; if (p.dock === b) { p.dock = null; p.hold.style.display = 'none'; }
      b.docked = false; animPose(b, b.home[0], b.home[1], 0); if (st.part === 1 && !st.over) step1();
    }
    function stopPour1() { st.hold = false; st.poured = true; if (st.p.stream) st.p.stream.setAttribute('opacity', 0); step1(); }
    function tick1(dt) {
      var p = st.p, b = p.dock; if (!b) return stopPour1();
      var tot = p.anti + p.water;
      if (tot >= 99.9) { p.hold.release(); return say('The jug is full. Tap <b>Pour it in the car and test</b>, or dump it and start over.', ''); }
      var add = Math.min(20 * dt, 100 - tot), sp = spout(b);
      p.stream.setAttribute('stroke', b.fl); p.stream.setAttribute('x1', sp[0]); p.stream.setAttribute('y1', sp[1]); p.stream.setAttribute('x2', sp[0]);
      p.stream.setAttribute('y2', JUG.bot - 5 * tot); p.stream.setAttribute('opacity', 1);
      if (b.k === 'dist' || b.k === 'tap') p.water += add; else p.anti += add;
      if (b.k === 'tap') p.tapAmt += add;
      if ((b.k === 'green' || b.k === 'orange') && b.k !== st.type.k) p.wrongAmt += add;
      drawMix();
      if (p.tapAmt > 5) badPour('tap'); else if (p.wrongAmt > 5) badPour('type');
    }
    function drawMix() {
      var p = st.p, tot = p.anti + p.water, h = 5 * tot, frac = tot ? p.anti / tot : 0, pct = Math.round(frac * 100);
      [p.base, p.tint].forEach(function (r) { r.setAttribute('y', JUG.bot - h); r.setAttribute('height', h); });
      p.tint.setAttribute('fill', p.wrongAmt > 0 ? '#7c6a2c' : st.type.fl); p.tint.setAttribute('opacity', p.wrongAmt > 0 ? 0.9 : (0.25 + 0.7 * frac) * (frac > 0 ? 1 : 0));
      p.specks.setAttribute('opacity', p.tapAmt > 0 ? 1 : 0);
      p.amt1.textContent = 'Concentrate: ' + (p.anti / 25).toFixed(1) + ' qt'; p.amt2.textContent = 'Water: ' + (p.water / 25).toFixed(1) + ' qt';
      if (tot < 1) { p.pct.textContent = '—'; p.frz.textContent = p.boil.textContent = p.heat.textContent = p.rust.textContent = '—'; p.mark.setAttribute('opacity', 0); p.heatBar.setAttribute('width', 0); return; }
      p.pct.textContent = pct + '%';
      p.mark.setAttribute('opacity', 1); p.mark.setAttribute('transform', 'translate(' + (1176 + 3.74 * pct) + ',166)');
      var fz = lerp(FZ, pct);
      p.frz.textContent = 'about ' + deg(fz); p.frz.style.fill = fz <= -30 ? '#3ecf8e' : fz <= 0 ? '#ffcf33' : '#ff6b6b';
      p.boil.textContent = 'about ' + deg(lerp(BL, pct)); p.boil.style.fill = '#eef1f8';
      var heat = 100 - 0.6 * pct; p.heatBar.setAttribute('width', 3.74 * heat);
      p.heat.textContent = pct < 10 ? 'Best, but no protection' : pct <= 60 ? 'Good' : pct <= 70 ? 'OK' : 'Poor: engine runs hot';
      p.heat.style.fill = pct > 70 ? '#ff6b6b' : '#eef1f8'; p.heat.style.fontSize = pct < 10 || pct > 70 ? '28px' : '36px';
      p.rust.textContent = pct < 10 ? 'None' : pct < 30 ? 'Weak' : 'Good';
      p.rust.style.fill = pct < 10 ? '#ff6b6b' : pct < 30 ? '#ffcf33' : '#3ecf8e';
    }
    function dumpJug(cb) {
      var p = st.p, a0 = p.anti, w0 = p.water;
      if (p.dock) undock1(p.dock);
      anim(600, function (k) { p.anti = a0 * (1 - k); p.water = w0 * (1 - k); drawMix(); }, function () { p.anti = p.water = p.tapAmt = p.wrongAmt = 0; drawMix(); if (cb) cb(); });
    }
    function badPour(kind) {
      var p = st.p; st.busy = true; p.hold.release(); miss(); sfx.click();
      if (kind === 'tap') say('<b>✗ Not tap water.</b> Tap water has minerals in it, like calcium. In a hot engine they leave crusty white scale inside the radiator, like the crust in an old kettle. Scale clogs the tiny tubes, so the engine runs hotter. <div class="rightans">Use <b>distilled</b> water. The jug was dumped so you can start again.</div>', 'bad');
      else say('<b>✗ Wrong coolant type.</b> The owner’s manual says <b>' + st.type.long + '</b>. Different coolant types can react with each other and turn into brown sludge that clogs the cooling system. <div class="rightans">Never mix coolant types or colors. Use the type in the owner’s manual. The jug was dumped so you can start again.</div>', 'bad');
      later(1600, function () { dumpJug(function () { st.busy = false; step1(); }); });
    }
    function testMix() {
      if (st.hold) st.p.hold.release();
      if (st.busy) return say('One moment: wait for the jug to finish, then try again.', '');
      var p = st.p, tot = p.anti + p.water;
      if (p.dock) undock1(p.dock);
      if (tot < 90) return say('Fill the jug up to the <b>FULL</b> line first. Hint: the <b>1/2</b> line is half the jug.', '');
      var pct = Math.round(p.anti / tot * 100);
      st.busy = true; step('Watch the winter test and the summer test.', []);
      runTests(pct, function (r) {
        var fz = deg(lerp(FZ, pct));
        if (r.pass) {
          say('<b>✓ A perfect 50/50 mix (' + pct + '% antifreeze).</b> It protects down to about ' + fz + ', raises the boiling point, and fights rust. Half concentrate, half distilled water. (You can also buy coolant that is already premixed 50/50.)', 'good');
          buttons([['Next: test three customer cars →', part2, true]]); return step('Tap “Next: test three customer cars”.', ['act0']);
        }
        miss(); var html;
        if (pct < 10) html = '<b>✗ That’s plain water.</b> Water freezes at 32°F. Ice expands and can crack the engine block or the radiator, and a cracked block can ruin the engine. In summer, plain water boils over sooner, and it has no rust protection, so rust builds up inside. <div class="rightans">Pour concentrate to the <b>1/2</b> line, then distilled water to <b>FULL</b>: 50/50.</div>';
        else if (pct < 45) html = '<b>✗ Too weak: only ' + pct + '% antifreeze.</b> It only protects down to about ' + fz + '.' + (r.crack ? ' On a −20°F night the water in it froze, expanded, and cracked the block.' : '') + ' It also has less rust protection. <div class="rightans">Use more concentrate. Aim for 50%: concentrate to the <b>1/2</b> line, then water to FULL.</div>';
        else if (pct <= 70) html = '<b>✗ Close, but too strong (' + pct + '%).</b> It still works, but more antifreeze is not better, and you waste concentrate. The class rule is 50/50, and about 70% is the most you should ever use. <div class="rightans">Half and half: concentrate to the <b>1/2</b> line, water to FULL.</div>';
        else html = '<b>✗ Too strong (' + pct + '%).</b> Straight concentrate is NOT better. It carries heat away worse than a mix, so the engine runs hotter and can overheat. On its own it only protects to about 0°F. Past about 70%, protection actually gets worse. <div class="rightans">Mix it 50/50 with distilled water.</div>';
        say(html, 'bad');
        buttons([['Try again', function () { st.over.remove(); st.over = null; dumpJug(function () { st.busy = false; act.innerHTML = ''; part1Buttons(); say('Jug emptied. Try for 50/50.', ''); step1(); }); }, true]]);
        step('Tap “Try again”.', ['act0']);
      });
    }
    function part1Buttons() { buttons([['🚗 Pour it in the car and test', testMix, true], ['🗑️ Dump the jug', function () { if (st.busy || st.hold) return; dumpJug(step1); say('Jug emptied. Start fresh.', ''); }]]); }
    /* winter night + summer traffic test, drawn over the lab */
    function runTests(pct, cb) {
      var fz = lerp(FZ, pct), winterFail = fz > -20, crack = winterFail && pct < 70, slush = winterFail && pct >= 70;
      var boil = pct < 10, hot = pct > 70, col = pct < 10 ? '#cfe6f5' : st.type.fl;
      var o = st.over = mk('g', {}, svg);
      mk('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: 'rgba(11,12,28,.93)' }, o);
      function block(x0, title) {
        var g = mk('g', {}, o);
        mk('rect', { x: x0, y: 40, width: 740, height: 920, rx: 22, fill: '#1f2536', stroke: '#3a4358', 'stroke-width': 3 }, g);
        T(x0 + 370, 100, title, 'coolant-lbl', g);
        mk('rect', { x: x0 + 110, y: 420, width: 520, height: 340, rx: 26, fill: '#6d7484', stroke: '#454b59', 'stroke-width': 6 }, g);
        var jacket = mk('rect', { x: x0 + 140, y: 470, width: 460, height: 180, rx: 60, fill: 'none', stroke: col, 'stroke-width': 22 }, g);
        for (var i = 0; i < 4; i++) mk('circle', { cx: x0 + 200 + i * 113, cy: 560, r: 44, fill: '#3b404c', stroke: '#2a2e38', 'stroke-width': 5 }, g);
        T(x0 + 370, 730, 'ENGINE BLOCK', 'coolant-rdl', g);
        return { g: g, jacket: jacket };
      }
      var W = block(40, '❄ −20°F WINTER NIGHT'), S = block(820, '☀ 100°F SUMMER TRAFFIC');
      for (var i = 0; i < 14; i++) { var sn = mk('circle', { cx: rnd(70, 760), cy: rnd(140, 380), r: rnd(4, 8), fill: '#fff', opacity: 0.8, class: 'coolant-snow' }, W.g); sn.style.animationDelay = (-rnd(0, 2)).toFixed(2) + 's'; }
      /* summer temp gauge */
      var gc = [1190, 330]; mk('path', { d: 'M1080,330 A110,110 0 0 1 1300,330', fill: 'none', stroke: '#cfd8e6', 'stroke-width': 10 }, S.g);
      mk('path', { d: 'M1268,252 A110,110 0 0 1 1300,330', fill: 'none', stroke: '#ff4d4d', 'stroke-width': 14 }, S.g);
      T(1066, 372, 'C', 'coolant-rd', S.g); T(1314, 372, 'H', 'coolant-rd', S.g);
      var needle = mk('line', { x1: gc[0], y1: gc[1], x2: gc[0], y2: gc[1] - 95, stroke: '#ffcf33', 'stroke-width': 8, 'stroke-linecap': 'round', transform: 'rotate(-90 1190 330)' }, S.g);
      function result(x, txt, good) { var t = T(x, 880, txt, 'coolant-lbl', o); t.style.fontSize = '44px'; t.style.fill = good ? '#3ecf8e' : '#ff6b6b'; }
      var wait = 0;
      later(700, function () {
        if (crack || slush) {
          anim(900, function (k) { W.jacket.setAttribute('stroke', k > 0.5 ? '#f2fbff' : col); W.jacket.setAttribute('stroke-dasharray', crack ? '' : '6 8'); });
          if (crack) later(1000, function () {
            var cr = mk('path', { d: 'M440,420 L420,480 L455,520 L410,585 L450,640 L405,700 L430,760', fill: 'none', stroke: '#111', 'stroke-width': 9, 'stroke-linejoin': 'round' }, W.g);
            cr.setAttribute('stroke-dasharray', 420); anim(350, function (k) { cr.setAttribute('stroke-dashoffset', 420 * (1 - k)); });
            F.noise(0.35, 0.7, 2500); F.tone(70, 0.4, 0.4, 'sine'); shake(); flash();
            boomText(W.g, 410, 330, 'CRACKED!', 100);
          });
        }
      });
      later(800, function () { if (!crack && !slush) result(410, 'NO ICE: SAFE', true); });
      later(2000, function () {
        if (slush) result(410, 'SLUSH: CAN’T FLOW', false);
        else if (crack) result(410, 'ICE CRACKED IT', false);
        var to = boil || hot ? 170 : 90;
        anim(1200, function (k) { needle.setAttribute('transform', 'rotate(' + (-90 + to * k) + ' 1190 330)'); });
        if (boil || hot) later(1200, function () {
          steam(S.g, 1190, 420, 22, 320, 160); F.noise(1.6, 0.4, 4000); shake();
          boomText(S.g, 1190, 260, boil ? 'BOILING OVER!' : 'OVERHEATING!', 76);
          result(1190, boil ? 'BOILED OVER' : 'TOO HOT', false);
        });
        else later(1200, function () { result(1190, pct > 55 ? 'OK' : 'NORMAL TEMP: SAFE', true); });
      });
      later(4200, function () { cb({ pass: pct >= 45 && pct <= 55, crack: crack }); });
    }

    /* =================== PART 2: TEST =================== */
    var TES = { home: [1300, 660], dock: [880, 450], open: [670, 330] };
    function part2() {
      st.part = 2; st.busy = false; st.cars = [];
      var ty = st.type, third = ['rusty', 'oily', 'mixed'][Math.floor(Math.random() * 3)];
      st.cars = [{ k: 'good' }, { k: 'weak', balls: Math.floor(Math.random() * 3) }, { k: third }].sort(function () { return Math.random() - 0.5; });
      st.cars.forEach(function (c) {
        c.balls = c.k === 'weak' ? c.balls : 5;
        c.col = c.k === 'weak' ? ty.pale : c.k === 'rusty' ? '#8b4f1d' : c.k === 'mixed' ? '#7c6a2c' : ty.fl;
        c.ans = c.k === 'good' ? 'good' : c.k === 'weak' ? 'weak' : 'flush';
      });
      st.ci = 0; car2();
    }
    function car2() {
      clear(); var c = st.cars[st.ci], q = st.q = { phase: 'cap', tries: 0 }; st.over = null;
      showStats();
      T(60, 70, 'CUSTOMER CAR ' + (st.ci + 1) + ' OF 3', 'coolant-lbl', svg, 'start');
      T(60, 118, 'Parked overnight: the engine is cold.', 'coolant-rdl', svg, 'start').style.fontSize = '28px';
      /* engine bay */
      mk('rect', { x: 40, y: 160, width: 1000, height: 740, rx: 30, fill: '#2a2f3b', stroke: '#454d60', 'stroke-width': 4 }, svg);
      mk('rect', { x: 100, y: 430, width: 340, height: 380, rx: 24, fill: '#4a5060' }, svg);
      for (var i = 0; i < 3; i++) mk('rect', { x: 130, y: 470 + i * 100, width: 280, height: 56, rx: 12, fill: '#3b404c' }, svg);
      mk('path', { d: 'M560,640 C480,660 470,560 440,560', fill: 'none', stroke: '#15171d', 'stroke-width': 22, 'stroke-linecap': 'round' }, svg);
      T(670, 215, 'COOLANT RESERVOIR', 'coolant-lbl', svg).style.fontSize = '28px';
      /* reservoir */
      mk('rect', { x: 560, y: 360, width: 220, height: 340, rx: 26, fill: 'rgba(232,238,245,.45)' }, svg);
      mk('rect', { x: 566, y: 470, width: 208, height: 224, rx: 20, fill: c.col, opacity: 0.88 }, svg);
      if (c.k === 'rusty') for (i = 0; i < 30; i++) mk('circle', { cx: rnd(575, 765), cy: rnd(480, 688), r: rnd(3, 7), fill: '#5a2e0c' }, svg);
      if (c.k === 'mixed') for (i = 0; i < 9; i++) mk('ellipse', { cx: rnd(590, 750), cy: rnd(560, 680), rx: rnd(14, 30), ry: rnd(8, 14), fill: '#4f4219', opacity: 0.85 }, svg);
      if (c.k === 'oily') { mk('rect', { x: 566, y: 470, width: 208, height: 26, rx: 8, fill: 'url(#cloil)', opacity: 0.75 }, svg); mk('rect', { x: 566, y: 494, width: 208, height: 10, fill: '#3a2a10', opacity: 0.6 }, svg); }
      mk('rect', { x: 560, y: 360, width: 220, height: 340, rx: 26, fill: 'none', stroke: '#dfe6f0', 'stroke-width': 5 }, svg);
      mk('line', { x1: 560, y1: 450, x2: 610, y2: 450, stroke: '#fff', 'stroke-width': 4 }, svg); T(552, 458, 'MAX', 'coolant-rdl', svg, 'end');
      mk('line', { x1: 560, y1: 560, x2: 610, y2: 560, stroke: '#fff', 'stroke-width': 4 }, svg); T(552, 568, 'MIN', 'coolant-rdl', svg, 'end');
      mk('rect', { x: 640, y: 322, width: 60, height: 40, fill: 'rgba(232,238,245,.6)', stroke: '#dfe6f0', 'stroke-width': 4 }, svg);
      q.cap = mk('g', { class: 'coolant-hit', tabindex: 0, role: 'button', 'aria-label': 'reservoir cap' }, svg);
      mk('rect', { x: 620, y: 290, width: 100, height: 40, rx: 12, fill: '#1c1e24', stroke: '#000', 'stroke-width': 3 }, q.cap);
      mk('rect', { x: 600, y: 270, width: 140, height: 80, fill: 'transparent' }, q.cap);
      q.ring = mk('circle', { cx: 670, cy: 310, r: 70, class: 'coolant-ring' }, svg);
      var openCap = function () {
        if (q.phase !== 'cap' || st.busy) return; sfx.click(); q.phase = 'dock'; q.ring.setAttribute('opacity', 0);
        anim(400, function (k) { q.cap.setAttribute('transform', 'translate(' + (-150 * k) + ',' + (-20 * k + 0) + ') rotate(' + (-60 * k) + ' 670 310)'); });
        q.hole = mk('circle', { cx: TES.open[0], cy: TES.open[1], r: 70, class: 'coolant-ring' }, svg);
        say('<b>✓ Cap off.</b> The engine is cold, so it’s safe. Now drag the tester to the reservoir.', 'good');
        step('Drag the tester to the reservoir.', [q.tg]);
      };
      q.cap.addEventListener('click', openCap); q.cap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCap(); } });
      /* chart card */
      var cc = mk('g', {}, svg);
      mk('rect', { x: 1080, y: 24, width: 496, height: 290, rx: 16, fill: '#fff8e6', stroke: '#c9a24a', 'stroke-width': 4 }, cc);
      T(1100, 62, 'BALL TESTER CHART', 'coolant-card h', cc, 'start');
      T(1100, 100, '5 balls float: GOOD (about −34°F)', 'coolant-card', cc, 'start');
      T(1100, 134, '3–4 balls: borderline', 'coolant-card', cc, 'start');
      T(1100, 168, '0–2 balls: TOO WEAK', 'coolant-card', cc, 'start');
      T(1100, 216, 'The balls show strength only.', 'coolant-card h', cc, 'start');
      T(1100, 252, 'Also check the color: it should', 'coolant-card', cc, 'start');
      T(1100, 286, 'be clean and bright.', 'coolant-card', cc, 'start');
      /* tester */
      q.hose = mk('path', { d: '', fill: 'none', stroke: '#9aa3b8', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
      var tg = q.tg = mk('g', { class: 'coolant-bot', tabindex: 0, role: 'button', 'aria-label': 'coolant ball tester' }, svg);
      mk('rect', { x: -80, y: -330, width: 160, height: 510, fill: 'transparent' }, tg);
      q.bulb = mk('ellipse', { cx: 0, cy: -255, rx: 56, ry: 70, fill: '#b0242b', stroke: '#5c0f13', 'stroke-width': 4 }, tg);
      mk('rect', { x: -14, y: -195, width: 28, height: 14, fill: '#5c0f13' }, tg);
      mk('rect', { x: -45, y: -190, width: 90, height: 360, rx: 16, fill: 'rgba(220,235,255,.22)', stroke: '#cfd8e6', 'stroke-width': 4 }, tg);
      var sg = mk('g', { 'clip-path': 'url(#cltube)' }, tg);
      q.sample = mk('rect', { x: -41, y: 166, width: 82, height: 0, fill: c.col, opacity: 0.9 }, sg);
      if (c.k === 'oily') q.film = mk('rect', { x: -41, y: 166, width: 82, height: 0, fill: 'url(#cloil)', opacity: 0.8 }, sg);
      q.balls = [];
      for (i = 0; i < 5; i++) q.balls.push(mk('circle', { cx: 0, cy: 148 - i * 34, r: 15, fill: ['#ffe14d', '#ff9f43', '#ff6b6b', '#4ab0f5', '#3ecf8e'][i], stroke: '#1d2230', 'stroke-width': 3 }, tg));
      var place = function (x, y) { q.x = x; q.y = y; tg.setAttribute('transform', 'translate(' + x + ',' + y + ')'); hose(); };
      var hose = function () { var bx = q.x, by = q.y + 170; q.hose.setAttribute('d', q.docked ? 'M' + bx + ',' + by + ' C' + bx + ',' + (by + 120) + ' ' + TES.open[0] + ',' + (by + 40) + ' ' + TES.open[0] + ',' + (TES.open[1] + 60) : 'M' + bx + ',' + by + ' L' + bx + ',' + (by + 80)); };
      place(TES.home[0], TES.home[1]);
      var goHome = function () { var x0 = q.x, y0 = q.y; anim(350, function (k) { place(x0 + (TES.home[0] - x0) * k, y0 + (TES.home[1] - y0) * k); }); };
      draggable(tg, {
        pos: function () { return [q.x, q.y]; }, move: place,
        docked: function () { return q.docked; },
        undock: function () {},
        drop: function (moved, cancel) {
          if (cancel) return goHome();
          if (q.phase === 'cap') { goHome(); return say('Take the reservoir <b>cap</b> off first (tap it).', ''); }
          if (moved && Math.hypot(q.x - 760, q.y - 450) > 300) return goHome();
          q.docked = true; q.phase = 'draw'; if (q.hole) q.hole.remove(); sfx.click();
          var x0 = q.x, y0 = q.y; anim(350, function (k) { place(x0 + (TES.dock[0] - x0) * k, y0 + (TES.dock[1] - y0) * k); }, function () { q.hold.style.display = ''; step('Hold the yellow SQUEEZE BULB button, then let go.', [q.hold]); });
          say('The hose is in the coolant. <b>Press and hold</b> the button to squeeze the bulb, then let go to suck up a sample.', '');
        }
      });
      var held = 0;
      q.hold = holdBtn(svg, 1040, 905, 420, 'HOLD: SQUEEZE BULB', function () {
        held = performance.now(); q.bulb.setAttribute('ry', 42); q.bulb.setAttribute('cy', -232); st.hold = true;
      }, function () {
        st.hold = false; q.bulb.setAttribute('ry', 70); q.bulb.setAttribute('cy', -255);
        if (q.phase !== 'draw') return;
        if (performance.now() - held < 350) return say('Squeeze the bulb a little longer, then let go.', '');
        q.phase = 'read'; q.hold.style.display = 'none'; step('Watch the balls in the tube.', []); drawSample(c);
      });
      q.hold.style.display = 'none';
      say('Customer car ' + (st.ci + 1) + ' of 3. Test its coolant: open the reservoir cap, put the tester in, and squeeze the bulb. (Only open a cap when the engine is cold.)', '');
      step('Tap the reservoir cap to take it off.', [q.cap]);
    }
    function drawSample(c) {
      var q = st.q; st.busy = true; F.noise(0.5, 0.15, 700);
      anim(900, function (k) {
        var h = 330 * k; q.sample.setAttribute('y', 166 - h); q.sample.setAttribute('height', h);
        if (q.film) { q.film.setAttribute('y', 166 - h); q.film.setAttribute('height', Math.min(h, 22)); }
      }, function () {
        q.balls.forEach(function (b, i) {
          var floats = i < c.balls, y0 = 148 - i * 34, y1 = floats ? -150 + i * 34 + (q.film ? 18 : 0) : y0;
          anim(900 + i * 120, function (k) { b.setAttribute('cy', y0 + (y1 - y0) * (1 - Math.pow(1 - k, 2))); });
        });
        later(1300, function () {
          st.busy = false;
          say(c.balls + ' of 5 balls float. Count the balls at the top of the tube, then look closely at the color of the coolant. What does this car need?', '');
          choices2(c);
          step('Check the balls and the color, then tap your answer below.', ['act']);
        });
      });
    }
    function choices2(c) {
      var MSG = {
        good: { weak: 'All 5 balls float, and the coolant is clean and bright. That is a strong, healthy mix. Nothing to fix.', flush: 'The coolant is clean and bright, with nothing floating in it. No flush needed. All 5 balls float, so the mix is strong.' },
        weak: { good: 'Only ' + c.balls + ' of 5 balls float. The mix is too weak (too much water), so it could freeze in winter. Someone probably topped it off with plain water.', flush: 'The coolant is clean, just pale. Nothing is dirty; it is only watered down. It needs the mix fixed, not a flush.' },
        rusty: 'The balls only measure strength. Rusty brown coolant means its rust protection is used up and rust is forming inside the engine. It needs a flush and fresh coolant.',
        oily: 'The balls only measure strength. Oil floating in the coolant is a warning sign: oil and coolant are mixing (one cause is a bad head gasket). A mechanic needs to find out why.',
        mixed: 'The balls only measure strength. Muddy brown sludge means two coolant types were mixed. They react and make sludge that clogs the radiator. Flush it and refill with the one type in the owner’s manual.'
      };
      var RIGHT = {
        good: 'Good: leave it. Clean, bright coolant with all 5 balls floating is about −34°F protection.',
        weak: 'Too weak: fix the mix. Drain some out and add concentrate (or flush and refill 50/50), then test again.',
        rusty: 'Flush: rusty coolant has lost its rust protection. Flush the system and refill with fresh 50/50.',
        oily: 'See a mechanic: oil in the coolant means something inside the engine is leaking.',
        mixed: 'Flush: mixed coolant types turn to sludge. Flush and refill with the type in the owner’s manual.'
      };
      buttons([['👍 Good: leave it', function () { pick('good'); }], ['💧 Too weak: fix the mix', function () { pick('weak'); }], ['🔧 Flush it / see a mechanic', function () { pick('flush'); }]]);
      act.classList.add('coolant-choices');
      function pick(a) {
        if (st.busy) return;
        if (a === c.ans) {
          act.classList.remove('coolant-choices'); sfx.click();
          say('<b>✓ Right.</b> ' + RIGHT[c.k], 'good');
          buttons([[st.ci < 2 ? 'Next car →' : 'Next: Part 3, top it off →', function () { if (st.ci < 2) { st.ci++; car2(); } else part3(); }, true]]);
          return step(st.ci < 2 ? 'Tap “Next car”.' : 'Tap “Next: Part 3”.', ['act0']);
        }
        miss();
        var why = typeof MSG[c.k] === 'string' ? MSG[c.k] : MSG[c.k][a];
        say('<b>✗ Not this time.</b> ' + why + ' <div class="rightans">' + RIGHT[c.k] + '</div>', 'bad');
      }
    }

    /* =================== PART 3: FILL =================== */
    var RES = { x: 900, w: 200, top: 340, bot: 690, max: 430, min: 560, cap: [1000, 318] };
    function part3() {
      st.part = 3; st.busy = false; clear(); act.classList.remove('coolant-choices');
      var r = st.r = { phase: 'hot', level: 620, dock: null }, ty = st.type;
      mk('rect', { x: 30, y: 30, width: 1540, height: 660, rx: 30, fill: '#2a2f3b', stroke: '#454d60', 'stroke-width': 4 }, svg);
      /* radiator */
      mk('rect', { x: 150, y: 330, width: 600, height: 330, rx: 10, fill: '#3a404d', stroke: '#22252d', 'stroke-width': 6 }, svg);
      for (var i = 0; i < 26; i++) mk('line', { x1: 170 + i * 22, y1: 345, x2: 170 + i * 22, y2: 645, stroke: '#565d6c', 'stroke-width': 6 }, svg);
      mk('rect', { x: 150, y: 290, width: 600, height: 50, rx: 10, fill: '#24272f' }, svg);
      T(450, 700 - 20, 'RADIATOR', 'coolant-lbl', svg).style.fontSize = '28px';
      mk('rect', { x: 420, y: 250, width: 60, height: 44, fill: '#24272f' }, svg);
      mk('path', { d: 'M480,272 C620,272 760,230 ' + (RES.x) + ',600', fill: 'none', stroke: '#15171d', 'stroke-width': 14 }, svg);
      /* warning sticker */
      mk('rect', { x: 210, y: 120, width: 480, height: 80, rx: 10, fill: '#ffcf33', stroke: '#111', 'stroke-width': 4 }, svg);
      T(450, 155, '⚠ NEVER OPEN WHEN HOT', 'coolant-card h', svg).style.fontSize = '30px';
      T(450, 188, 'Hot coolant under pressure can burn you', 'coolant-card', svg).style.fontSize = '22px';
      r.rcap = mk('g', { class: 'coolant-hit', tabindex: 0, role: 'button', 'aria-label': 'radiator cap' }, svg);
      mk('rect', { x: 390, y: 200, width: 120, height: 120, fill: 'transparent' }, r.rcap);
      mk('ellipse', { cx: 450, cy: 244, rx: 56, ry: 20, fill: '#9aa3b8', stroke: '#22252d', 'stroke-width': 4 }, r.rcap);
      mk('rect', { x: 412, y: 226, width: 76, height: 18, rx: 6, fill: '#c0c7d4' }, r.rcap);
      /* overflow reservoir */
      mk('rect', { x: RES.x, y: RES.top, width: RES.w, height: RES.bot - RES.top, rx: 24, fill: 'rgba(232,238,245,.4)' }, svg);
      r.liq = mk('rect', { x: RES.x + 6, y: r.level, width: RES.w - 12, height: RES.bot - 6 - r.level, rx: 18, fill: ty.fl, opacity: 0.88 }, svg);
      mk('rect', { x: RES.x, y: RES.top, width: RES.w, height: RES.bot - RES.top, rx: 24, fill: 'none', stroke: '#dfe6f0', 'stroke-width': 5 }, svg);
      [['MAX', RES.max], ['MIN', RES.min]].forEach(function (m) { mk('line', { x1: RES.x + RES.w - 60, y1: m[1], x2: RES.x + RES.w, y2: m[1], stroke: '#fff', 'stroke-width': 5 }, svg); T(RES.x + RES.w + 12, m[1] + 9, m[0], 'coolant-rd', svg, 'start').style.fontSize = '28px'; });
      T(RES.x + RES.w / 2, 740 - 10, 'OVERFLOW TANK', 'coolant-lbl', svg).style.fontSize = '28px';
      mk('rect', { x: 970, y: 300, width: 60, height: 44, fill: 'rgba(232,238,245,.6)', stroke: '#dfe6f0', 'stroke-width': 4 }, svg);
      r.ocap = mk('g', { class: 'coolant-hit', tabindex: 0, role: 'button', 'aria-label': 'overflow tank cap' }, svg);
      mk('rect', { x: 930, y: 250, width: 140, height: 90, fill: 'transparent' }, r.ocap);
      mk('rect', { x: 950, y: 276, width: 100, height: 40, rx: 12, fill: '#1c1e24', stroke: '#000', 'stroke-width': 3 }, r.ocap);
      /* temp gauge */
      mk('rect', { x: 1260, y: 60, width: 290, height: 210, rx: 20, fill: '#11151f', stroke: '#2e3547', 'stroke-width': 3 }, svg);
      mk('path', { d: 'M1305,220 A100,100 0 0 1 1505,220', fill: 'none', stroke: '#cfd8e6', 'stroke-width': 9 }, svg);
      T(1292, 258, 'C', 'coolant-rd', svg); T(1518, 258, 'H', 'coolant-rd', svg); T(1405, 258, 'ENGINE TEMP', 'coolant-rdl', svg).style.fontSize = '18px';
      r.needle = mk('line', { x1: 1405, y1: 220, x2: 1405, y2: 132, stroke: '#ff6b6b', 'stroke-width': 7, 'stroke-linecap': 'round', transform: 'rotate(10 1405 220)' }, svg);
      r.shim = mk('g', {}, svg);
      for (i = 0; i < 5; i++) { var sp = mk('path', { d: 'M' + (220 + i * 120) + ',630 q 15,-25 0,-50 q -15,-25 0,-50', fill: 'none', stroke: 'rgba(255,190,120,.55)', 'stroke-width': 6, class: 'coolant-shim' }, r.shim); sp.style.animationDelay = (i * 0.3) + 's'; }
      r.fx = mk('g', {}, svg);
      r.stream = mk('line', { stroke: ty.fl, 'stroke-width': 12, 'stroke-linecap': 'round', class: 'coolant-stream', opacity: 0 }, svg);
      /* bottles */
      var B = [
        { k: 'mix', name: 'your 50/50 coolant', fl: ty.fl, cap: ty.cap, lines: ['COOLANT', '50/50 MIX', ty.word] },
        { k: 'washer', name: 'blue fluid', fl: '#3d8bff', cap: '#1d4fa0', lines: ['WASHER', 'FLUID'] },
        { k: 'atf', name: 'red fluid', fl: '#d8263a', cap: '#7a1020', lines: ['ATF', 'TRANSMISSION', 'FLUID'] }
      ];
      var spots = [[230, 960], [450, 960], [670, 960]].sort(function () { return Math.random() - 0.5; });
      r.hold = holdBtn(svg, 1220, 880, 330, 'HOLD TO POUR', function () { loop(tick3); }, stopPour3);
      r.hold.style.display = 'none';
      B.forEach(function (b, i) { drawBottle(svg, b); b.home = spots[i]; pose(b, b.home[0], b.home[1], 0); bottleDrag(b, [1000, 320, 300], dock3, undock3); });
      r.bottles = B.map(function (b) { return b.g; });
      [[r.rcap, tapRadCap], [r.ocap, tapResCap]].forEach(function (h) { h[0].addEventListener('click', h[1]); h[0].addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); h[1](); } }); });
      buttons([['⏳ Wait for the engine to cool', waitCool]]);
      say('This car is low on coolant, and you just drove it here. The temperature gauge is in the middle: the engine is <b>hot</b>. The coolant level is below MIN. Top it off the safe way.', '');
      hotStep();
    }
    function hotStep() { var r = st.r; step('Choose what to do first: open a cap, or wait for the engine to cool.', [r.rcap, r.ocap, 'act']); }
    function waitCool() {
      var r = st.r; if (st.busy) return;
      if (r.phase !== 'hot') return say('The engine is already cold.', '');
      st.busy = true; act.innerHTML = ''; step('Wait while the engine cools.', []);
      say('Waiting… (In real life, give it at least 30 minutes. Cold to the touch is best.)', '');
      anim(1600, function (k) { r.needle.setAttribute('transform', 'rotate(' + (10 - 85 * k) + ' 1405 220)'); r.shim.setAttribute('opacity', 1 - k); }, function () {
        st.busy = false; r.phase = 'cold'; r.needle.setAttribute('stroke', '#4ab0f5');
        step('Tap the overflow tank’s cap to open it.', [r.ocap]);
        say('<b>✓ Smart.</b> The needle is on C. Cold coolant has no pressure behind it, so a cap is safe to open.', 'good');
      });
    }
    function tapRadCap() {
      var r = st.r; if (st.busy || st.hold) return;
      if (r.phase === 'hot') return steamBurst();
      if (r.phase === 'cold') return say('The engine is cold, so this would be safe now, but on most cars you add coolant at the <b>overflow tank</b>, not the radiator. Tap the overflow tank’s cap.', '');
      say('Leave the radiator cap on. You are adding coolant at the overflow tank.', '');
    }
    function steamBurst() {
      var r = st.r; st.busy = true; st.burns++; miss();
      flash(); shake(); F.noise(2.0, 0.6, 5000); F.noise(0.4, 0.45, 900);
      anim(700, function (k) { r.rcap.setAttribute('transform', 'translate(' + (-120 * k) + ',' + (-220 * k + 260 * k * k) + ') rotate(' + (-200 * k) + ' 450 244)'); });
      steam(r.fx, 450, 240, 30, 380, 120);
      for (var i = 0; i < 16; i++) (function () {
        var d = mk('circle', { cx: 450, cy: 240, r: rnd(6, 12), fill: st.type.fl }, r.fx), a = rnd(-Math.PI, 0), dist = rnd(140, 340);
        anim(rnd(700, 1100), function (k) { d.setAttribute('cx', 450 + Math.cos(a) * dist * k); d.setAttribute('cy', 240 + Math.sin(a) * dist * k + 260 * k * k); d.setAttribute('opacity', 1 - k); }, function () { d.remove(); });
      })();
      boomText(r.fx, 450, 110, 'PSSSHHH!', 110);
      later(1900, function () {
        r.fx.innerHTML = '';
        sayBig('<b>♨️ Burned!</b> You opened the radiator cap on a hot engine. The coolant is under pressure and hotter than boiling. When the cap comes off, the pressure drops and it sprays out as scalding steam and coolant. <div class="rightans">Never open a hot radiator cap. Wait until the engine is cold (at least 30 minutes), then add coolant at the overflow tank.</div>');
        buttons([['Try again', function () { r.rcap.removeAttribute('transform'); st.busy = false; buttons([['⏳ Wait for the engine to cool', waitCool]]); say('The engine is still HOT.', ''); hotStep(); }, true]]);
        step('Tap “Try again”.', ['act0']);
      });
    }
    function tapResCap() {
      var r = st.r; if (st.busy || st.hold) return;
      if (r.phase === 'hot') {
        miss(); steam(r.fx, 1000, 300, 8, 160, 40); F.noise(0.8, 0.3, 4000);
        return say('<b>✗ Not yet.</b> On many cars the overflow tank is under pressure too, and the coolant in it is near boiling. It can spray you. <div class="rightans">Wait for the engine to cool first.</div>', 'bad');
      }
      if (r.phase === 'cold') {
        sfx.click(); r.phase = 'open';
        anim(400, function (k) { r.ocap.setAttribute('transform', 'translate(' + (180 * k) + ',' + (40 * k) + ') rotate(' + (70 * k) + ' 1000 296)'); });
        step('Drag the coolant bottle to the overflow tank.', r.bottles);
        return say('<b>✓ Cap off.</b> Which bottle is coolant? Read the labels.', 'good');
      }
      if (r.phase === 'close') {
        sfx.click(); r.phase = 'done';
        anim(400, function (k) { r.ocap.setAttribute('transform', 'translate(' + (180 * (1 - k)) + ',' + (40 * (1 - k)) + ') rotate(' + (70 * (1 - k)) + ' 1000 296)'); }, done);
        return;
      }
      if (r.phase === 'open' || r.phase === 'pour') say('Add coolant first. Drag the right bottle over the tank.', '');
    }
    function dock3(b) {
      var r = st.r;
      if (r.phase === 'hot' || r.phase === 'cold') { animPose(b, b.home[0], b.home[1], 0); return say(r.phase === 'hot' ? 'The engine is hot. Let it cool before you open anything.' : 'Take the overflow tank’s cap off first (tap it).', ''); }
      if (r.phase !== 'open' && r.phase !== 'pour') return animPose(b, b.home[0], b.home[1], 0);
      if (b.k !== 'mix') {
        miss(); animPose(b, b.home[0], b.home[1], 0);
        if (b.k === 'washer') return say('<b>✗ That’s washer fluid.</b> Blue fluid is windshield washer fluid. It is mostly water and alcohol and does not protect the engine like coolant. <div class="rightans">Use the coolant bottle (your 50/50 mix).</div>', 'bad');
        return say('<b>✗ That’s transmission fluid (ATF).</b> Red fluid is usually ATF (or power steering fluid). Oil-type fluids in the coolant turn to gunky sludge that clogs the radiator. <div class="rightans">Use the coolant bottle (your 50/50 mix).</div>', 'bad');
      }
      if (r.dock && r.dock !== b) undock3(r.dock);
      r.dock = b; b.docked = true; r.phase = 'pour'; sfx.click();
      /* pivot so the spout lands over the tank opening (1000, 270) */
      animPose(b, 1108, 333, -120, function () { r.hold.style.display = ''; step('Hold the yellow HOLD TO POUR button. Let go between MIN and MAX.', [r.hold]); });
      say('<b>Press and hold</b> to pour. Watch the level. Stop between <b>MIN</b> and <b>MAX</b>.', '');
    }
    function undock3(b) { var r = st.r; if (r.dock === b) { r.dock = null; r.hold.style.display = 'none'; } b.docked = false; animPose(b, b.home[0], b.home[1], 0); }
    function setLevel(y) { var r = st.r; r.level = y; r.liq.setAttribute('y', y); r.liq.setAttribute('height', RES.bot - 6 - y); }
    function tick3(dt) {
      var r = st.r, b = r.dock; if (!b) return; var sp = spout(b);
      r.stream.setAttribute('x1', sp[0]); r.stream.setAttribute('y1', sp[1]); r.stream.setAttribute('x2', sp[0]); r.stream.setAttribute('y2', Math.max(r.level, 300)); r.stream.setAttribute('opacity', 1);
      setLevel(Math.max(RES.top + 6, r.level - 70 * dt));
      if (r.level <= RES.top + 6) r.hold.release();
    }
    function stopPour3() {
      var r = st.r; st.hold = false; r.stream.setAttribute('opacity', 0);
      if (r.phase !== 'pour') return;
      if (r.level > RES.min) { step('Hold the button again: the level is still below MIN.', [r.hold]); return say('Still below <b>MIN</b>. Keep pouring.', ''); }
      if (r.level >= RES.max) {
        r.phase = 'close'; if (r.dock) undock3(r.dock);
        step('Tap the tank’s cap to put it back on.', [r.ocap]);
        return say('<b>✓ Right between MIN and MAX.</b> Now put the cap back on (tap the tank’s cap).', 'good');
      }
      /* over MAX: spill */
      miss(); st.busy = true; if (r.dock) undock3(r.dock); step('Watch the tank.', []);
      var sp = mk('path', { d: 'M' + (RES.x + RES.w - 20) + ',' + RES.top + ' q 30,120 10,300 q -10,40 30,60', fill: 'none', stroke: st.type.fl, 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0.9 }, r.fx);
      sp.setAttribute('stroke-dasharray', 420); anim(700, function (k) { sp.setAttribute('stroke-dashoffset', 420 * (1 - k)); });
      var pd = mk('ellipse', { cx: RES.x + RES.w + 30, cy: 740, rx: 0, ry: 0, fill: st.type.fl, opacity: 0.8 }, r.fx);
      later(600, function () { anim(800, function (k) { pd.setAttribute('rx', 110 * k); pd.setAttribute('ry', 22 * k); }); });
      later(1600, function () {
        say('<b>✗ Too full.</b> Coolant expands as the engine heats up. With no room, it pushes out of the tank and makes a puddle. Coolant smells sweet and is poisonous to pets and people: wipe up every spill. <div class="rightans">Fill only between MIN and MAX. Some was drained back out; now put the cap back on.</div>', 'bad');
        r.fx.innerHTML = ''; setLevel(RES.max + 30); st.busy = false; r.phase = 'close';
        step('Tap the tank’s cap to put it back on.', [r.ocap]);
      });
    }

    /* =================== END =================== */
    function done() {
      st.part = 3; act.innerHTML = '';
      var pct = Math.max(0, 100 - st.mistakes * 10);
      ui.setBest('sim:coolant', pct); if (!st.mistakes) ui.confetti();
      say('<b>🎉 Coolant lab complete!</b> Mistakes: ' + st.mistakes + (st.burns ? '. Steam burns: ' + st.burns : '') + '.' +
        '<div class="rightans"><b>Remember:</b><br>1. Coolant is mixed <b>50/50</b>: half concentrate (antifreeze), half <b>distilled</b> water. That protects to about −34°F. Plain water freezes at 32°F and cracks engines; straight concentrate cools worse. About 70% is the most.<br>' +
        '2. Use the coolant type in the <b>owner’s manual</b>. Never mix types. <b>For your class:</b> your teacher says green = older standard and orange/pink = extended life. <b>On a real car:</b> colors vary by brand, so go by the owner’s manual and the jug’s label, not the color.<br>' +
        '3. Test with a coolant tester: 5 balls float = good, few balls = too weak. Rusty brown, oily, or sludgy coolant needs a flush or a mechanic.<br>' +
        '4. <b>Never open a hot radiator cap.</b> Wait until the engine is cold, open the overflow tank, and fill between MIN and MAX.<br>' +
        '5. Blue fluid = washer fluid. Red fluid = transmission fluid (or power steering).</div>', 'good');
      buttons([['Do it again', start, true]]);
      step('Done! Tap “Do it again” to play again.', ['act0']);
    }
    function start() {
      st = { part: 1, mistakes: 0, burns: 0, busy: false, hold: false, type: Math.random() < 0.5 ? TYPES.green : TYPES.orange };
      act.classList.remove('coolant-choices');
      part1();
    }
    start();
  };
})();
