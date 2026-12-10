/* asl.cool/chem: Heat It Yourself, a hands-on heating-curve lab (Unit 2). Hold 🔥 to add heat to 10 g of ice at −30 °C
   (or ❄️ to take heat away). The curve draws itself as you go, the particles vibrate → slide → fly, the kinetic and
   potential energy bars grow, and a log records how many calories each part took, matching q = m·c·ΔT and q = m·H.
   Calories like the class: ice c = 0.50, water c = 1.00, steam c = 0.50 cal/g·°C, H_fus 80, H_vap 540 cal/g.
   The boiling part is really that long: it takes more energy than everything else put together. */
(function () {
  'use strict';
  var C = window.Chem;
  var M = 10;
  var SEG = [
    { k: 'A', q: M * 0.5 * 30, t0: -30, t1: 0, ph: 'Ice warming up', why: 'The temperature rises, so the particles <b>vibrate faster</b>: kinetic energy goes up.', calc: '10 g × 0.50 × 30 °C' },
    { k: 'B', q: M * 80, t0: 0, t1: 0, ph: 'Melting', why: 'The temperature is stuck at 0 °C. The energy is <b>breaking attractions</b> so particles can slide: potential energy goes up.', calc: '10 g × 80 cal/g' },
    { k: 'C', q: M * 1 * 100, t0: 0, t1: 100, ph: 'Water warming up', why: 'The temperature rises, so the particles <b>slide faster</b>: kinetic energy goes up.', calc: '10 g × 1.00 × 100 °C' },
    { k: 'D', q: M * 540, t0: 100, t1: 100, ph: 'Boiling', why: 'Stuck at 100 °C. The energy pulls particles <b>all the way apart</b> into a gas. This takes the MOST energy of all!', calc: '10 g × 540 cal/g' },
    { k: 'E', q: M * 0.5 * 30, t0: 100, t1: 130, ph: 'Steam warming up', why: 'The temperature rises, so the gas particles <b>fly faster</b>: kinetic energy goes up.', calc: '10 g × 0.50 × 30 °C' }];
  var TOT = 0; SEG.forEach(function (s) { s.e0 = TOT; TOT += s.q; s.e1 = TOT; });
  var COOL = { A: 'Ice cooling down', B: 'Freezing', C: 'Water cooling down', D: 'Condensing', E: 'Steam cooling down' };
  var COOLWHY = { A: 'Slower vibrating: kinetic energy goes down.', B: 'Stuck at 0 °C while particles lock into place: potential energy goes down and energy is given off.', C: 'Slower sliding: kinetic energy goes down.', D: 'Stuck at 100 °C while gas particles come back together: potential energy goes down and energy is given off.', E: 'Slower flying: kinetic energy goes down.' };
  function segAt(E) { for (var i = 0; i < SEG.length; i++) if (E <= SEG[i].e1 + 1e-9) return SEG[i]; return SEG[SEG.length - 1]; }
  function state(E) {
    var s = segAt(E), x = s.q ? (E - s.e0) / s.q : 0;
    return { s: s, x: x, T: s.t0 + (s.t1 - s.t0) * x, solid: s.k === 'A' ? 1 : s.k === 'B' ? 1 - x : 0, gas: s.k === 'D' ? x : s.k === 'E' ? 1 : 0 };
  }
  var RATE = { low: 120, med: 300, high: 700 };
  var CSS = '<style>.hlab{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:14px;align-items:start}@media (max-width:760px){.hlab{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:6px;align-items:center}}' +
    '.hlab svg{width:100%;height:auto;display:block}.hbtns{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.hbtns .hold{flex:1;min-width:140px;font-size:19px;padding:14px;border-radius:12px;border:2px solid;font-weight:800;user-select:none;-webkit-user-select:none;touch-action:none}' +
    '.hold.heat{background:#3b1418;border-color:#dc2626;color:#fca5a5}.hold.cool{background:#10224a;border-color:#2563eb;color:#93c5fd}.hold.on{filter:brightness(1.6);transform:scale(.98)}' +
    '.hnow{background:#1d2247;border-left:4px solid #f5c537;border-radius:8px;padding:8px 10px;font-size:15px;min-height:64px}.hnow b.t{color:#f5c537;font-size:17px}.hbar{display:grid;grid-template-columns:150px 1fr;gap:6px;align-items:center;font-size:13.5px;margin-top:6px}.hbar span.b{height:14px;border-radius:99px;background:#262c55;overflow:hidden;display:block}.hbar span.b i{display:block;height:100%;transition:width .15s}' +
    '.hlog{font-size:14px;margin:6px 0 0;padding-left:18px}.hlog li{margin:3px 0}</style>';
  var E = 0, dir = 0, rate = 'med', raf = 0, last = 0, parts = [], log = [], done = {};
  var BX = 10, BY = 10, BW = 200, BH = 150;
  function mkParts() {
    parts = [];
    for (var i = 0; i < 24; i++) {
      var j = 23 - i, sx = BX + 30 + (j % 8) * 20, sy = BY + BH - 14 - Math.floor(j / 8) * 18;
      parts.push({ sx: sx, sy: sy, x: sx, y: sy, a: Math.random() * 6.28, ph: Math.random() * 6.28 });
    }
  }
  function curveSvg(st) {
    var W = 330, H = 220, x = function (e) { return 40 + e / TOT * 275; }, y = function (t) { return 185 - (t + 40) / 180 * 165; }, h = '', i;
    h += '<line x1="40" y1="10" x2="40" y2="190" stroke="#a4aaca"/><line x1="40" y1="190" x2="320" y2="190" stroke="#a4aaca"/>';
    [-30, 0, 100, 130].forEach(function (t) { h += '<line x1="36" y1="' + y(t) + '" x2="320" y2="' + y(t) + '" stroke="#2a3060" stroke-dasharray="2 4"/><text x="34" y="' + (y(t) + 4) + '" text-anchor="end" font-size="10" fill="#a4aaca">' + t + '</text>'; });
    h += '<text x="180" y="210" text-anchor="middle" font-size="11" fill="#a4aaca">heat added (cal) →</text><text transform="translate(11 100) rotate(-90)" text-anchor="middle" font-size="11" fill="#a4aaca">°C</text>';
    /* the part already traveled */
    var pts = ['40,' + y(-30).toFixed(1)];
    SEG.forEach(function (s) { if (E >= s.e1) pts.push(x(s.e1).toFixed(1) + ',' + y(s.t1).toFixed(1)); });
    pts.push(x(E).toFixed(1) + ',' + y(st.T).toFixed(1));
    h += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#f5c537" stroke-width="3.5" stroke-linejoin="round"/>';
    SEG.forEach(function (s) { if (E > s.e0 + 1 && s.t0 === s.t1) h += '<text x="' + (x(s.e0) + 4).toFixed(1) + '" y="' + (y(s.t0) + (s.k === 'B' ? 15 : -7)) + '" text-anchor="start" font-size="10.5" font-weight="800" fill="#f5c537">' + (s.k === 'B' ? 'flat: melting' : 'flat: boiling') + '</text>'; });
    h += '<circle cx="' + x(E).toFixed(1) + '" cy="' + y(st.T).toFixed(1) + '" r="7" fill="#fff" stroke="#141833" stroke-width="2"/>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="heating curve being drawn">' + h + '</svg>';
  }
  function moveParts(dt, st, now) {
    var ns = Math.round(st.solid * 24), ng = Math.round(st.gas * 24), liqTop = BY + BH * 0.48;
    parts.forEach(function (p, i) {
      /* the last ns particles (bottom rows) are solid, the first ng are gas, the rest liquid */
      var m = i >= 24 - ns ? 's' : i < ng ? 'g' : 'l';
      if (m !== p.m) { p.m = m; var a = Math.random() * 6.28; p.vx = Math.cos(a); p.vy = Math.sin(a); }
      if (m === 's') {
        var amp = 0.8 + (st.T + 30) / 30 * 2.6;
        var tx = p.sx + Math.sin(now / 1000 * 20 + p.ph) * amp, ty = p.sy + Math.cos(now / 1000 * 17 + p.ph * 1.7) * amp;
        p.x += (tx - p.x) * Math.min(1, dt * 12); p.y += (ty - p.y) * Math.min(1, dt * 12);
      } else {
        var sp = m === 'g' ? 150 + (st.T - 100) * 6 : 18 + st.T * 0.7, y0 = m === 'g' ? BY + 8 : liqTop, x0 = BX + 8, x1 = BX + BW - 8, y1 = BY + BH - 8;
        if (m === 'l') { p.vx += (Math.random() - 0.5) * 6 * dt; p.vy += (Math.random() - 0.5) * 6 * dt; var s = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1; p.vx /= s; p.vy /= s; }
        if (p.y < y0) { p.y += Math.min(y0 - p.y, 60 * dt); p.vy = Math.abs(p.vy); }
        p.x += p.vx * sp * dt; p.y += p.vy * sp * dt;
        if (p.x < x0) { p.x = x0; p.vx = Math.abs(p.vx); } if (p.x > x1) { p.x = x1; p.vx = -Math.abs(p.vx); }
        if (p.y > y1) { p.y = y1; p.vy = -Math.abs(p.vy); } if (p.y < y0 && m === 'g') { p.y = y0; p.vy = Math.abs(p.vy); }
      }
    });
  }
  function boxSvg(st) {
    var h = '<rect x="' + BX + '" y="' + BY + '" width="' + BW + '" height="' + BH + '" rx="12" fill="#151833" stroke="#5d6390" stroke-width="2.5"/>';
    parts.forEach(function (p) { h += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="7" fill="' + (p.m === 's' ? '#93c5fd' : p.m === 'g' ? '#e0f2fe' : '#4ab0f5') + '" stroke="#dff1ff" stroke-width="1"/>'; });
    if (dir) h += '<g transform="translate(110 ' + (BY + BH + 20) + ')"><path d="M0 -16 C-10 -4 -8 6 0 8 C8 6 10 -4 0 -16Z" fill="' + (dir > 0 ? '#f97316' : '#60a5fa') + '"/></g>';
    return '<svg viewBox="0 0 220 ' + (BY + BH + 32) + '" role="img" aria-label="particles: solid, liquid and gas">' + h + '</svg>';
  }
  C.LAB_HEAT = {
    id: 'heatlab', title: 'Heat It Yourself', icon: '🔥', unit: [2], lab: true,
    blurb: 'Hold the button to heat 10 g of ice until it is steam. Watch the heating curve draw itself while the particles vibrate, slide and fly.',
    page: function (stage) {
      cancelAnimationFrame(raf); E = 0; dir = 0; log = []; done = {}; mkParts();
      stage.innerHTML = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/unit/2">↩ Return to Unit 2</a><h2>🔥 Heat It Yourself</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="hbtns"><button class="hold heat" data-d="1">🔥 Hold to heat</button><button class="hold cool" data-d="-1">❄️ Hold to cool</button></div>' +
        '<label class="hlatch" style="display:inline-flex;gap:8px;align-items:center;font-size:15px;margin:-2px 0 8px"><input type="checkbox" id="hLatch"> Tap to start and stop (no holding)</label>' +
        '<div class="chips" id="hRate"><span class="labnote" style="align-self:center;margin:0 4px 0 0">Flame:</span>' + [['low', 'Low'], ['med', 'Medium'], ['high', 'High']].map(function (r) { return '<button class="chipbtn' + (r[0] === rate ? ' on' : '') + '" data-v="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '<button class="chipbtn" id="hRst" style="margin-left:auto">↺ Start over</button></div>' +
        '<div class="hlab" style="margin-top:10px"><div id="hCurve"></div><div><div id="hBox" style="max-width:300px;margin:0 auto"></div></div></div>' +
        '<div class="hnow" id="hNow" aria-live="polite"></div>' +
        '<div class="hbar"><span>Kinetic energy (speed)</span><span class="b"><i id="hKE" style="background:#f97316"></i></span><span>Potential energy (spread apart)</span><span class="b"><i id="hPE" style="background:#a685f2"></i></span></div>' +
        '<h3 style="margin:14px 0 4px">📋 Energy log</h3><ol class="hlog" id="hLog"></ol></div>' +
        '<details class="card help"><summary>Cheat sheet: the heating curve</summary><ul><li><b>Sloped parts:</b> one phase warming up. Kinetic energy goes up. q = m × c × ΔT.</li><li><b>Flat parts:</b> a phase change. The temperature stays the same; potential energy goes up. Melting q = m × H<sub>fus</sub> (80 cal/g for water). Boiling q = m × H<sub>vap</sub> (540 cal/g).</li><li>Boiling takes the most energy by far: look how long that flat part is!</li><li>Cooling runs it backward: freezing and condensing give energy off.</li></ul></details>';
      var cur = stage.querySelector('#hCurve'), box = stage.querySelector('#hBox'), now = stage.querySelector('#hNow'), lg = stage.querySelector('#hLog'), pS = null;
      function hold(b, on) { dir = on ? +b.dataset.d : 0; stage.querySelectorAll('.hold').forEach(function (x) { x.classList.toggle('on', on && x === b); }); }
      stage.querySelectorAll('.hold').forEach(function (b) {
        function latch() { var l = stage.querySelector('#hLatch'); return l && l.checked; }
        function flip() { hold(b, dir !== +b.dataset.d ? 1 : 0); b.textContent = (dir === +b.dataset.d ? '⏹ Stop ' : (+b.dataset.d > 0 ? '🔥 ' : '❄️ ') + 'Tap to ') + (+b.dataset.d > 0 ? 'heat' : 'cool'); stage.querySelectorAll('.hold').forEach(function (x) { if (x !== b) x.textContent = (+x.dataset.d > 0 ? '🔥 Tap to heat' : '❄️ Tap to cool'); }); }
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (latch()) { flip(); return; } try { b.setPointerCapture(e.pointerId); } catch (er) {} hold(b, 1); });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) { b.addEventListener(ev, function () { if (!latch()) hold(b, 0); }); });
        b.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (latch()) { if (!e.repeat) flip(); } else hold(b, 1); } });
        b.addEventListener('keyup', function () { if (!latch()) hold(b, 0); });
      });
      stage.querySelector('#hLatch').onchange = function () { var on = this.checked; dir = 0; stage.querySelectorAll('.hold').forEach(function (x) { x.classList.remove('on'); x.textContent = (+x.dataset.d > 0 ? '🔥 ' : '❄️ ') + (on ? 'Tap to ' : 'Hold to ') + (+x.dataset.d > 0 ? 'heat' : 'cool'); }); };
      stage.querySelectorAll('#hRate .chipbtn[data-v]').forEach(function (b) { b.onclick = function () { rate = b.dataset.v; stage.querySelectorAll('#hRate .chipbtn[data-v]').forEach(function (y) { y.classList.toggle('on', y === b); }); }; });
      stage.querySelector('#hRst').onclick = function () { E = 0; log = []; done = {}; mkParts(); lg.innerHTML = ''; };
      function paint(st) {
        cur.innerHTML = curveSvg(st); box.innerHTML = boxSvg(st);
        var s = st.s, cooling = dir < 0, tag = E <= 0 ? 'Ice at −30 °C' : E >= TOT ? 'All steam at 130 °C' : cooling ? COOL[s.k] : s.ph;
        now.innerHTML = '<b class="t">' + (Math.round(st.T * 10) / 10) + ' °C</b> · ' + Math.round(E).toLocaleString() + ' cal added · <b>' + tag + '</b><br>' +
          (E <= 0 && !dir ? 'Press and hold <b>🔥 Hold to heat</b>.' : E >= TOT && dir >= 0 ? 'It is all steam. Try <b>❄️ Hold to cool</b> to run it backward.' : cooling ? COOLWHY[s.k] : s.why);
        var ke = (st.T + 30) / 160, pe = (SEG[1].q * (1 - st.solid) + SEG[3].q * st.gas) / (SEG[1].q + SEG[3].q);
        stage.querySelector('#hKE').style.width = (ke * 100).toFixed(1) + '%'; stage.querySelector('#hPE').style.width = (pe * 100).toFixed(1) + '%';
      }
      function milestones() {
        SEG.forEach(function (s, i) {
          if (E >= s.e1 - 1e-6 && !done[s.k]) {
            done[s.k] = 1;
            var li = document.createElement('li');
            li.innerHTML = '<b>' + s.ph + '</b> took <b>' + s.q.toLocaleString() + ' cal</b> (' + s.calc + ' = ' + s.q.toLocaleString() + ')' + (s.k === 'D' ? ' 🤯 more than all the other parts put together!' : '') + (i === SEG.length - 1 ? ' · Total: <b>' + TOT.toLocaleString() + ' cal</b>' : '');
            lg.appendChild(li);
          }
        });
      }
      function loop(t) {
        if (!cur.isConnected) return;
        var dt = last ? Math.min(0.1, (t - last) / 1000) : 0; last = t;
        if (dir) E = Math.max(0, Math.min(TOT, E + dir * RATE[rate] * dt));
        var st = state(E);
        moveParts(dt, st, t);
        if (dir > 0) milestones();
        paint(st);
        raf = requestAnimationFrame(loop);
      }
      last = 0; raf = requestAnimationFrame(loop);
    }
  };
  C._hl = { state: state, SEG: SEG, TOT: TOT };
})();
