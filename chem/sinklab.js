/* asl.cool/chem: Sink or Float, a hands-on lab (Unit 1: density = mass ÷ volume, volume by water displacement).
   Everyday things first: weigh it, drop it in a graduated cylinder (floaters are pushed under with a thin wire),
   volume = after − before, density = mass ÷ volume, then predict: sink or float in water (1.00 g/mL)? Drop it in the tank.
   Then real samples in a density column: oil 0.92 on top, water 1.00, corn syrup 1.38 at the bottom. Where does it stop? */
(function () {
  'use strict';
  var C = window.Chem;
  /* [name, icon or color, density g/mL, volumes to pick from] */
  var FAM = [['ice cube', '🧊', 0.92, [10, 15, 20]], ['block of pine wood', '🪵', 0.50, [20, 30, 40]], ['candle', '🕯️', 0.90, [20, 25, 30]], ['grape', '🍇', 1.08, [5, 6, 8]],
    ['golf ball', '⛳', 1.13, [38, 40, 41]], ['penny', '🪙', 7.15, [1, 2]], ['cork', '🍾', 0.24, [10, 12, 15]], ['marble', '🔮', 2.60, [5, 6, 8]]];
  var REAL = [['polypropylene bead', '#f472b6', 0.90], ['cork chip', '#d6b48a', 0.24], ['HDPE bead', '#e5e7eb', 0.95], ['nylon bead', '#fde68a', 1.15], ['aluminum cube', '#94a3b8', 2.70], ['acrylic bead', '#67e8f9', 1.18], ['copper cube', '#c2763a', 8.96]];
  var LAY = [['vegetable oil', 0.92, '#facc1555'], ['water', 1.00, '#3b82f655'], ['corn syrup', 1.38, '#f59e0b77']];
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function make() {
    var p = { miss: 0, phase: 0, t: 0 };
    if (fam()) { var o = C.pick(FAM); p.name = o[0]; p.icon = o[1]; p.V = C.pick(o[3]); p.m = Math.round(o[2] * p.V * 10) / 10; }
    else { var r = C.pick(REAL); p.name = r[0]; p.col = r[1]; p.V = C.pick([4, 5, 8, 10, 12]); p.m = Math.round(r[2] * p.V * 10) / 10; }
    p.D = Math.round(p.m / p.V * 100) / 100; p.start = C.pick([40, 50, 60]);
    /* where it ends: fam: float/sink in water; real: 0 top of oil, 1 oil/water, 2 water/syrup, 3 bottom */
    if (fam()) p.spot = p.D < 1 ? 'float' : 'sink';
    else p.spot = p.D < 0.92 ? 0 : p.D < 1 ? 1 : p.D < 1.38 ? 2 : 3;
    return p;
  }
  function obj(x, y, s) {
    if (fam()) return '<text x="' + x + '" y="' + (y + s * 0.35) + '" text-anchor="middle" font-size="' + s + '">' + P.icon + '</text>';
    return /cube/.test(P.name) ? '<rect x="' + (x - s / 2.4) + '" y="' + (y - s / 2.4) + '" width="' + s / 1.2 + '" height="' + s / 1.2 + '" rx="2" fill="' + P.col + '" stroke="#0009"/>' : '<circle cx="' + x + '" cy="' + y + '" r="' + s / 2.4 + '" fill="' + P.col + '" stroke="#0009"/>';
  }
  /* scale + graduated cylinder */
  function bench() {
    var W = 320, H = 250, h = '', ph = P.phase;
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    /* scale */
    h += '<rect x="20" y="186" width="110" height="34" rx="6" fill="#475569"/><rect x="34" y="194" width="82" height="20" rx="3" fill="#0f172a"/><text x="75" y="209" text-anchor="middle" font-size="14" font-weight="800" fill="#4ade80" font-family="monospace">' + (ph === 0 ? P.m.toFixed(1) : '0.0') + ' g</text><rect x="26" y="178" width="98" height="8" rx="3" fill="#94a3b8"/>';
    if (ph === 0) h += obj(75, 160, 30);
    h += '<text x="75" y="240" text-anchor="middle" font-size="12" fill="#cbd5e1">scale</text>';
    /* cylinder: 0-100 mL from y=210 to y=40 */
    var cx = 230, Y = function (v) { return 210 - v * 1.7; }, lvl = P.start + (ph >= 1 ? P.V * Math.min(1, P.t) : 0);
    h += '<rect x="' + (cx - 26) + '" y="' + Y(lvl) + '" width="52" height="' + (210 - Y(lvl)) + '" fill="#3b82f655"/>';
    for (var v = 10; v <= 100; v += 10) h += '<line x1="' + (cx - 26) + '" y1="' + Y(v) + '" x2="' + (cx - 14) + '" y2="' + Y(v) + '" stroke="#cbd5e1"/><text x="' + (cx - 32) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="10" fill="#94a3b8">' + v + '</text>';
    h += '<path d="M' + (cx - 26) + ' 30 V212 H' + (cx + 26) + ' V30" fill="none" stroke="#e2e8f0" stroke-width="2.5"/><rect x="' + (cx - 34) + '" y="212" width="68" height="8" rx="3" fill="#e2e8f0"/>';
    if (ph >= 1) { var oy = 20 + (Math.min(Y(lvl) + 40, 196) - 20) * Math.min(1, P.t); h += obj(cx, oy, 26); if (P.D < 1 && P.t >= 1) h += '<line x1="' + cx + '" y1="24" x2="' + cx + '" y2="' + (oy - 8) + '" stroke="#cbd5e1" stroke-width="1.5"/><text x="' + (cx + 30) + '" y="40" font-size="10" fill="#cbd5e1">wire</text>'; }
    h += '<line x1="' + (cx + 26) + '" y1="' + Y(lvl) + '" x2="' + (cx + 40) + '" y2="' + Y(lvl) + '" stroke="#f5c537" stroke-width="2"/><text x="' + (cx + 42) + '" y="' + (Y(lvl) + 4) + '" font-size="13" font-weight="900" fill="#f5c537">' + Math.round(lvl) + '</text>';
    h += '<text x="' + cx + '" y="240" text-anchor="middle" font-size="12" fill="#cbd5e1">graduated cylinder (mL)</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="scale and cylinder" style="width:100%;max-width:380px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  /* the tank (fam) or the density column (real) */
  function tank() {
    var W = 200, H = 250, h = '', x0 = 40, x1 = 160, top = 40, bot = 220;
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    var tgt;
    if (fam()) {
      h += '<rect x="' + x0 + '" y="70" width="' + (x1 - x0) + '" height="' + (bot - 70) + '" fill="#3b82f655"/><text x="100" y="' + (bot - 8) + '" text-anchor="middle" font-size="12" fill="#cbd5e1">water 1.00 g/mL</text>';
      tgt = P.spot === 'float' ? 70 - 4 + 16 * Math.min(1, P.D) : bot - 20;
    } else {
      var ys = [70, 120, 170, bot];
      LAY.forEach(function (l, i) { h += '<rect x="' + x0 + '" y="' + ys[i] + '" width="' + (x1 - x0) + '" height="' + (ys[i + 1] - ys[i]) + '" fill="' + l[2] + '"/><text x="' + (x1 + 4) + '" y="' + (ys[i] + 22) + '" font-size="10" fill="#cbd5e1">' + l[1].toFixed(2) + '</text><text x="100" y="' + (ys[i] + 30) + '" text-anchor="middle" font-size="11" fill="#e2e8f0" opacity=".85">' + l[0] + '</text>'; });
      tgt = [70 - 4, 120, 170, bot - 14][P.spot];
    }
    h += '<path d="M' + x0 + ' ' + top + ' V' + bot + ' H' + x1 + ' V' + top + '" fill="none" stroke="#e2e8f0" stroke-width="2.5"/>';
    if (P.phase >= 2) { var y = 20 + (tgt - 20) * Math.min(1, P.t2 || 0); h += obj(fam() ? 100 : 78, y, fam() ? 30 : 22); }
    h += '<text x="100" y="' + (H - 8) + '" text-anchor="middle" font-size="12" fill="#cbd5e1">' + (fam() ? 'tank of water' : 'density column') + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="tank" style="width:100%;max-width:240px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  var CSS = '<style>.sk .fb{display:block}.sk .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.sk .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.sk .sfb{margin-top:6px;font-size:15px}' +
    '.sk .row{display:grid;grid-template-columns:3fr 2fr;gap:10px;align-items:center}@media(max-width:620px){.sk .row{grid-template-columns:1fr}}' +
    '.sk table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.sk table.map td,.sk table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.sk table.map th{background:#252a55}</style>';
  C.LAB_SINK = {
    id: 'sinklab', title: 'Sink or Float', icon: '🛟', unit: [1], lab: true,
    blurb: 'Weigh it, drop it in a graduated cylinder to find its volume, and work out its density. Will it sink or float? Then real samples in a column of oil, water and corn syrup.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card sk"><div class="levelhead"><a class="back" href="#/unit/1">↩ Return to Unit 1</a><h2>🛟 Sink or Float</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="skM"><button class="chipbtn" data-m="fam">🧊 Everyday things</button><button class="chipbtn" data-m="real">🧪 Density column</button><span class="streak" id="skS"></span></div><div id="skB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: density</summary><ul><li><b>Density = mass ÷ volume</b> (g/mL or g/cm³).</li><li>Volume of an odd shape: drop it in water. Volume = water level after − before.</li><li>Less dense than the liquid → <b>floats</b>. More dense → <b>sinks</b>. Water is 1.00 g/mL.</li><li>In a column of liquids, an object stops where the liquid above is less dense and the liquid below is more dense than it.</li></ul></details>';
      var B = stage.querySelector('#skB');
      stage.querySelectorAll('#skM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function draw() { B.querySelector('#skL').innerHTML = bench(); B.querySelector('#skR').innerHTML = tank(); }
      function anim(key, ms, cb) { var t0 = performance.now(); (function st(t) { if (!B.isConnected) return; P[key] = Math.min(1, (t - t0) / ms); draw(); if (P[key] < 1) requestAnimationFrame(st); else cb(); })(t0); }
      function fresh() {
        stage.querySelectorAll('#skM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#skS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div class="qbox">Today’s sample: a <b>' + P.name + '</b>. It weighs <b>' + P.m.toFixed(1) + ' g</b>. The cylinder has <b>' + P.start + ' mL</b> of water.</div><div class="row"><div id="skL"></div><div id="skR"></div></div><div id="skQ"></div>';
        draw();
        var Q = B.querySelector('#skQ');
        Q.innerHTML = '<div class="qbox"><b>Step 1:</b> Drop the ' + P.name + ' into the cylinder.' + (P.D < 1 ? ' (It floats, so a thin wire pushes it all the way under.)' : '') + '<div class="actions"><button class="btn primary" id="skDrop">⬇️ Drop it in</button></div></div>';
        Q.querySelector('#skDrop').onclick = function () { this.disabled = true; P.phase = 1; anim('t', 1300, q1); };
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#skQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function nums(right, others, unit) { var seen = {}, out = [{ h: right + unit, ok: true }]; seen[right] = 1; others.forEach(function (o) { if (!seen[o] && parseFloat(o) > 0 && out.length < 4) { seen[o] = 1; out.push({ h: o + unit, ok: false }); } }); return C.shuffle(out); }
      function q1() {
        var end = P.start + P.V;
        q('The water went from <b>' + P.start + ' mL</b> to <b>' + end + ' mL</b>. What is the volume of the ' + P.name + '?', nums(String(P.V), [String(end), String(P.start), String(end + P.start)], ' mL'),
          'Volume = after − before = ' + end + ' − ' + P.start + ' = <b>' + P.V + ' mL</b>.', q2);
      }
      function q2() {
        var d = P.D.toFixed(2);
        q('<b>Step 2:</b> Density = mass ÷ volume. ' + P.m.toFixed(1) + ' g ÷ ' + P.V + ' mL = ?', nums(d, [(P.V / P.m).toFixed(2), (P.m * P.V).toFixed(1), (P.m / (P.V + P.start)).toFixed(2)], ' g/mL'),
          P.m.toFixed(1) + ' ÷ ' + P.V + ' = <b>' + d + ' g/mL</b>. Mass goes on top.', q3);
      }
      function q3() {
        var d = P.D.toFixed(2), opts, how;
        if (fam()) { opts = [{ h: '🛟 Float', ok: P.spot === 'float' }, { h: '⚓ Sink', ok: P.spot === 'sink' }]; how = d + ' is ' + (P.D < 1 ? 'less' : 'more') + ' than water’s 1.00, so it <b>' + (P.D < 1 ? 'floats' : 'sinks') + '</b>.'; }
        else {
          var L = ['On top of the oil', 'Between the oil and the water', 'Between the water and the corn syrup', 'All the way to the bottom'];
          opts = L.map(function (l, i) { return { h: l, ok: i === P.spot }; });
          how = 'Compare ' + d + ' to oil 0.92, water 1.00 and corn syrup 1.38. It sinks through every liquid less dense than it and floats on the first one that is more dense.';
        }
        q('<b>Step 3: Predict.</b> Density ' + d + ' g/mL. ' + (fam() ? 'Will it sink or float in water?' : 'Where will it stop in the density column?'), opts, how, function () { P.phase = 2; anim('t2', 1400, done); });
      }
      function done() {
        var Q = B.querySelector('#skQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#skS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 ' + P.D.toFixed(2) + ' g/mL ' + (P.D < 1 ? '< 1.00, so it floats.' : '> 1.00, so it sinks.') + (P.name === 'grape' || P.name === 'golf ball' ? ' (Surprised? Lots of people guess this one floats!)' : '') :
          '🎉 It stops where the liquid above is less dense and the liquid below is more dense.' +
          '<table class="map"><tr><th>Step</th><th>How</th></tr><tr><td>mass</td><td>read the scale (g)</td></tr><tr><td>volume</td><td>water level after − before (mL)</td></tr><tr><td>density</td><td>mass ÷ volume (g/mL)</td></tr><tr><td>float or sink</td><td>compare to the liquid’s density</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="skN">Next →</button>' + (fam() ? '<button class="btn" id="skRl">🧪 Try the density column</button>' : '') + '</div></div>';
        Q.querySelector('#skN').onclick = fresh;
        var r = Q.querySelector('#skRl'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._sk = { make: function (m) { mode = m; return make(); } };
})();
