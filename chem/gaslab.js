/* asl.cool/chem: Gas Lab, a hands-on playground (Unit 1). Students move the piston, turn up the flame and pump in
   particles, and watch the particles, the wall hits and the pressure gauge respond. Modes lock one thing like the laws do:
   Boyle (T same, change V), Charles (P same: the piston floats), Gay-Lussac (V locked, change T), Free play.
   Record rows into a data table; a mini graph and "compared with your first row" ratios show direct vs. inverse.
   P = k·n·T/V with k chosen so 20 particles, 300 K, 2.0 L = 1.00 atm. Speeds are exaggerated on purpose (her rule:
   make speed differences dramatic): particle speed is proportional to T. */
(function () {
  'use strict';
  var C = window.Chem;
  var K = 1 / 3000, X0 = 50, X1 = 230, BOT = 280, PX_L = 56, R = 6;
  var MODES = {
    free: ['Free play', 'Change anything. Watch what happens to the pressure.', 'V'],
    boyle: ['Boyle’s law', 'Temperature stays the same. Push or pull the piston and watch the pressure. (P and V)', 'V'],
    charles: ['Charles’s law', 'Pressure stays the same: the piston floats. Heat or cool the gas and watch the volume. (V and T)', 'T'],
    gay: ['Gay-Lussac’s law', 'The piston is locked, so volume stays the same. Heat or cool the gas and watch the pressure. (P and T)', 'T']
  };
  var CSS = '<style>.glab{display:grid;grid-template-columns:minmax(0,1fr) minmax(250px,330px);gap:14px;align-items:start}@media (max-width:760px){.glab{grid-template-columns:1fr}}' +
    '.glab svg{width:100%;height:auto;max-width:440px;display:block;margin:0 auto;touch-action:none}.gctl{display:flex;flex-direction:column;gap:12px}.gctl label{font-weight:700;display:flex;justify-content:space-between;gap:8px}.gctl input[type=range]{width:100%;accent-color:#a685f2;height:28px}' +
    '.gread{display:grid;grid-template-columns:1fr 1fr;gap:6px}.gread div{background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:6px 8px;text-align:center}.gread b{display:block;font-size:20px}.gread small{color:#a4aaca}' +
    '.gread .big{grid-column:1/3;border-color:#f5c537}.gread .big b{font-size:28px;color:#f5c537}.glock{opacity:.45}.gtip{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px}' +
    '.gtab{width:100%;border-collapse:collapse;font-size:14px}.gtab th,.gtab td{border-bottom:1px solid var(--line);padding:4px 6px;text-align:center}.gtab tr.first td{color:#f5c537}.gpump{display:flex;gap:6px;align-items:center}</style>';
  var mode = 'boyle', V = 2, T = 300, N = 20, P0 = 1, rows = [], parts = [], hits = [], raf = 0, lastT = 0, flashes = [];
  function P() { return K * N * T / V; }
  function top() { return BOT - V * PX_L; }
  function speed() { return 140 * (T / 300); }
  function mk(n) { for (var i = parts.length; i < n; i++) { var a = Math.random() * 6.283, f = 0.75 + Math.random() * 0.5; parts.push({ x: X0 + R + Math.random() * (X1 - X0 - 2 * R), y: top() + R + Math.random() * (BOT - top() - 2 * R), dx: Math.cos(a), dy: Math.sin(a), f: f }); } parts.length = n; }
  function f2(v) { return (Math.round(v * 100) / 100).toFixed(2); }

  function draw(svg) {
    var tp = top(), h = '';
    /* flame */
    var fl = (T - 100) / 500;
    h += '<g transform="translate(140 ' + (BOT + 26) + ') scale(' + (0.35 + fl * 0.9).toFixed(2) + ')"><path d="M0 -40 C-22 -10 -18 10 0 14 C18 10 22 -10 0 -40Z" fill="' + (T >= 300 ? '#f97316' : '#60a5fa') + '"/><path d="M0 -22 C-10 -6 -8 8 0 10 C8 8 10 -6 0 -22Z" fill="' + (T >= 300 ? '#fde047' : '#bfdbfe') + '"/></g>';
    /* cylinder walls */
    h += '<path d="M' + (X0 - 4) + ' 40 V' + (BOT + 4) + ' H' + (X1 + 4) + ' V40" fill="none" stroke="#cbd5e1" stroke-width="5" stroke-linejoin="round"/>';
    h += '<rect x="' + X0 + '" y="' + tp + '" width="' + (X1 - X0) + '" height="' + (BOT - tp) + '" fill="' + (T > 300 ? 'rgba(249,115,22,' + Math.min(0.25, (T - 300) / 1200) + ')' : 'rgba(96,165,250,' + Math.min(0.25, (300 - T) / 600) + ')') + '"/>';
    /* piston */
    h += '<g class="piston" style="cursor:' + (MODES[mode][2] === 'V' ? 'grab' : 'default') + '"><rect x="' + (X1 / 2 + X0 / 2 - 6) + '" y="14" width="12" height="' + (tp - 14) + '" fill="#94a3b8"/><rect x="' + (X0 + 1) + '" y="' + (tp - 12) + '" width="' + (X1 - X0 - 2) + '" height="12" rx="3" fill="#64748b" stroke="#e2e8f0"/>' +
      '<rect x="' + (X1 / 2 + X0 / 2 - 30) + '" y="4" width="60" height="16" rx="8" fill="#a685f2"/>' + (mode === 'gay' ? '<text x="' + (X1 + 18) + '" y="' + (tp - 2) + '" font-size="18">🔒</text>' : MODES[mode][2] === 'V' ? '<text x="' + (X1 / 2 + X0 / 2) + '" y="16" text-anchor="middle" font-size="10" font-weight="800" fill="#14102b">drag me</text>' : '') + '</g>';
    /* liters scale */
    for (var l = 1; l <= 4; l++) h += '<line x1="' + (X0 - 14) + '" y1="' + (BOT - l * PX_L) + '" x2="' + (X0 - 6) + '" y2="' + (BOT - l * PX_L) + '" stroke="#a4aaca"/><text x="' + (X0 - 16) + '" y="' + (BOT - l * PX_L + 4) + '" text-anchor="end" font-size="10" fill="#a4aaca">' + l + ' L</text>';
    /* particles */
    parts.forEach(function (p) { h += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + R + '" fill="#4ab0f5" stroke="#dff1ff"/>'; });
    flashes.forEach(function (f) { h += '<circle cx="' + f.x.toFixed(1) + '" cy="' + f.y.toFixed(1) + '" r="' + (9 - f.a * 5).toFixed(1) + '" fill="none" stroke="#f5c537" stroke-width="2.5" opacity="' + f.a.toFixed(2) + '"/>'; });
    /* pressure gauge */
    var p = P(), ang = Math.PI * (1 - Math.min(p, 4) / 4), gx = 320, gy = 100;
    h += '<circle cx="' + gx + '" cy="' + gy + '" r="48" fill="#151833" stroke="#f5c537" stroke-width="3"/>';
    for (var i = 0; i <= 4; i++) { var a = Math.PI * (1 - i / 4); h += '<line x1="' + (gx + Math.cos(a) * 40) + '" y1="' + (gy - Math.sin(a) * 40) + '" x2="' + (gx + Math.cos(a) * 47) + '" y2="' + (gy - Math.sin(a) * 47) + '" stroke="#f5c537" stroke-width="2"/><text x="' + (gx + Math.cos(a) * 31) + '" y="' + (gy - Math.sin(a) * 31 + 4) + '" text-anchor="middle" font-size="10" fill="#eef0fa">' + i + '</text>'; }
    h += '<line x1="' + gx + '" y1="' + gy + '" x2="' + (gx + Math.cos(ang) * 38).toFixed(1) + '" y2="' + (gy - Math.sin(ang) * 38).toFixed(1) + '" stroke="#ef4444" stroke-width="3.5" stroke-linecap="round"/><circle cx="' + gx + '" cy="' + gy + '" r="5" fill="#ef4444"/>' +
      '<text x="' + gx + '" y="' + (gy + 22) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537">' + f2(p) + ' atm</text><text x="' + gx + '" y="' + (gy - 56) + '" text-anchor="middle" font-size="11" fill="#a4aaca">pressure</text>' +
      '<line x1="' + (X1 + 4) + '" y1="' + (BOT - 20) + '" x2="' + gx + '" y2="' + (BOT - 20) + '" stroke="#94a3b8" stroke-width="4"/><line x1="' + gx + '" y1="' + (BOT - 20) + '" x2="' + gx + '" y2="' + (gy + 48) + '" stroke="#94a3b8" stroke-width="4"/>';
    /* thermometer */
    var ty = function (t) { return 270 - (t - 100) / 500 * 90; };
    h += '<rect x="362" y="170" width="12" height="104" rx="6" fill="#232a4d" stroke="#a4aaca"/><rect x="365" y="' + ty(T).toFixed(1) + '" width="6" height="' + (276 - ty(T)).toFixed(1) + '" fill="#ef4444"/><circle cx="368" cy="278" r="9" fill="#ef4444"/><text x="368" y="304" text-anchor="middle" font-size="11" font-weight="700" fill="#fca5a5">' + T + ' K</text>';
    svg.innerHTML = h;
  }
  function step(dt) {
    var tp = top(), sp = speed(), now = performance.now();
    parts.forEach(function (p) {
      p.x += p.dx * sp * p.f * dt; p.y += p.dy * sp * p.f * dt;
      var hit = 0;
      if (p.x < X0 + R) { p.x = X0 + R; p.dx = Math.abs(p.dx); hit = 1; }
      if (p.x > X1 - R) { p.x = X1 - R; p.dx = -Math.abs(p.dx); hit = 1; }
      if (p.y < tp + R) { p.y = tp + R; p.dy = Math.abs(p.dy); hit = 1; }
      if (p.y > BOT - R) { p.y = BOT - R; p.dy = -Math.abs(p.dy); hit = 1; }
      if (hit) { hits.push(now); if (flashes.length < 30) flashes.push({ x: p.x, y: p.y, a: 1 }); }
    });
    flashes.forEach(function (f) { f.a -= dt * 3; }); flashes = flashes.filter(function (f) { return f.a > 0; });
    while (hits.length && now - hits[0] > 1000) hits.shift();
  }

  C.LAB_GAS = {
    id: 'gaslab', title: 'Gas Lab: Try It Yourself', icon: '🎛️', unit: [1], lab: true,
    blurb: 'Push the piston, turn up the flame and pump in gas. Watch the particles and the pressure gauge, record data, and discover the gas laws yourself.',
    page: function (stage) {
      cancelAnimationFrame(raf); rows = []; parts = [];
      stage.innerHTML = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/unit/1">↩ Return to Unit 1</a><h2>🎛️ Gas Lab: Try It Yourself</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="gMode">' + Object.keys(MODES).map(function (k) { return '<button class="chipbtn' + (k === mode ? ' on' : '') + '" data-v="' + k + '">' + MODES[k][0] + '</button>'; }).join('') + '</div>' +
        '<p class="gtip" id="gWhat" style="margin-top:10px"></p>' +
        '<div class="glab"><svg id="gSvg" viewBox="0 0 400 312" role="img" aria-label="a cylinder of gas with a piston, a flame, a pressure gauge and a thermometer"></svg>' +
        '<div class="gctl"><div class="gread"><div class="big"><small>Pressure</small><b id="rP"></b></div><div><small>Volume</small><b id="rV"></b></div><div><small>Temperature</small><b id="rT"></b></div><div><small>Particles</small><b id="rN"></b></div><div><small>Wall hits / second</small><b id="rH"></b></div></div>' +
        '<div id="cV"><label for="sV">Volume <span id="lV"></span></label><input type="range" id="sV" min="1" max="4" step="0.1"></div>' +
        '<div id="cT"><label for="sT">Temperature (flame) <span id="lT"></span></label><input type="range" id="sT" min="150" max="600" step="10"></div>' +
        '<div id="cN" class="gpump"><b style="flex:1">Gas particles</b><button class="btn small" data-n="-5">− let 5 out</button><button class="btn small" data-n="5">+ pump in 5</button></div>' +
        '<p class="gtip" id="gWhy"></p></div></div>' +
        '<h3 style="margin:14px 0 6px">📋 My data</h3><div class="actions left"><button class="btn primary" id="gRec">Record this row</button><button class="btn small" id="gClr">Clear my data</button></div>' +
        '<div id="gData"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: the gas laws</summary><ul><li><b>Boyle:</b> P₁V₁ = P₂V₂. Squeeze it smaller → more wall hits → higher pressure (inverse).</li><li><b>Charles:</b> V₁/T₁ = V₂/T₂. Heat it → particles move faster → the gas expands (direct).</li><li><b>Gay-Lussac:</b> P₁/T₁ = P₂/T₂. Heat it in a locked container → faster, harder hits → higher pressure (direct).</li><li>Always use kelvin: K = °C + 273.</li><li>Speeds in this lab are exaggerated so you can see the difference.</li></ul></details>';
      var svg = stage.querySelector('#gSvg'), sV = stage.querySelector('#sV'), sT = stage.querySelector('#sT');
      function setMode(m) {
        mode = m; V = 2; T = 300; N = 20; P0 = 1; rows = []; why = ""; mk(N);
        stage.querySelectorAll('#gMode .chipbtn').forEach(function (b) { b.classList.toggle('on', b.dataset.v === m); });
        stage.querySelector('#gWhat').innerHTML = '<b>' + MODES[m][0] + ':</b> ' + MODES[m][1];
        stage.querySelector('#cV').classList.toggle('glock', m === 'charles' || m === 'gay'); sV.disabled = m === 'charles' || m === 'gay';
        stage.querySelector('#cT').classList.toggle('glock', m === 'boyle'); sT.disabled = m === 'boyle';
        stage.querySelector('#cN').style.display = m === 'free' ? '' : 'none';
        sync(); table();
      }
      var why = '';
      function sync(changed) {
        if (mode === 'charles') V = Math.max(1, Math.min(4.4, K * N * T / P0));
        sV.value = V; sT.value = T;
        stage.querySelector('#lV').textContent = V.toFixed(1) + ' L'; stage.querySelector('#lT').textContent = T + ' K (' + (T - 273) + ' °C)';
        stage.querySelector('#rP').textContent = f2(P()) + ' atm'; stage.querySelector('#rV').textContent = V.toFixed(1) + ' L';
        stage.querySelector('#rT').textContent = T + ' K'; stage.querySelector('#rN').textContent = N;
        if (changed) {
          why = changed === 'V' ? (V < 2 ? 'Less room → particles hit the walls more often → <b>higher pressure</b>.' : 'More room → particles hit the walls less often → <b>lower pressure</b>.') :
            changed === 'T' && T === 300 ? 'Back to the starting temperature (300 K) → everything is back where it started.' : changed === 'T' ? (mode === 'charles' ? (T > 300 ? 'Hotter → faster particles push the piston up → <b>bigger volume</b>, same pressure.' : 'Colder → slower particles → the piston sinks → <b>smaller volume</b>.') : (T > 300 ? 'Hotter → faster particles hit harder and more often → <b>higher pressure</b>.' : 'Colder → slower particles hit softer and less often → <b>lower pressure</b>.')) :
            (N > 20 ? 'More particles → more wall hits → <b>higher pressure</b>.' : 'Fewer particles → fewer wall hits → <b>lower pressure</b>.');
        }
        stage.querySelector('#gWhy').innerHTML = why || 'Watch the yellow flashes: every one is a particle hitting the wall. More hits (and harder hits) = more pressure.';
      }
      sV.oninput = function () { V = +sV.value; sync('V'); };
      sT.oninput = function () { T = +sT.value; sync('T'); };
      stage.querySelectorAll('[data-n]').forEach(function (b) { b.onclick = function () { N = Math.max(5, Math.min(60, N + +b.dataset.n)); mk(N); sync('N'); }; });
      stage.querySelectorAll('#gMode .chipbtn').forEach(function (b) { b.onclick = function () { setMode(b.dataset.v); }; });
      /* drag the piston */
      var drag = false;
      function vAt(e) { var r = svg.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * 312; return Math.max(1, Math.min(4, Math.round((BOT - y - 6) / PX_L * 10) / 10)); }
      svg.addEventListener('pointerdown', function (e) { if (MODES[mode][2] !== 'V') return; var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400, y = (e.clientY - r.top) / r.height * 312; if (x > X0 - 10 && x < X1 + 10 && Math.abs(y - top()) < 40 || y < 24) { drag = true; svg.setPointerCapture(e.pointerId); } });
      svg.addEventListener('pointermove', function (e) { if (drag) { V = vAt(e); sync('V'); } });
      svg.addEventListener('pointerup', function () { drag = false; });
      /* data */
      function table() {
        var box = stage.querySelector('#gData');
        if (!rows.length) { box.innerHTML = '<p class="labnote">Change one thing, then press <b>Record this row</b>. Record at least 3 rows to see a graph.</p>'; return; }
        var f = rows[0], xk = mode === 'boyle' ? 'V' : mode === 'free' ? null : 'T', yk = mode === 'charles' ? 'V' : 'P';
        var h = '<table class="gtab"><tr><th>#</th><th>P (atm)</th><th>V (L)</th><th>T (K)</th><th>Particles</th><th>Compared with row 1</th></tr>' + rows.map(function (r, i) {
          var cmp = i ? ['P', 'V', 'T'].filter(function (k) { return Math.abs(r[k] / f[k] - 1) > 0.005; }).map(function (k) { return k + ' ×' + (Math.round(r[k] / f[k] * 100) / 100); }).join(', ') : 'start';
          return '<tr' + (i ? '' : ' class="first"') + '><td>' + (i + 1) + '</td><td>' + f2(r.P) + '</td><td>' + r.V.toFixed(1) + '</td><td>' + r.T + '</td><td>' + r.N + '</td><td>' + (cmp || 'same') + '</td></tr>';
        }).join('') + '</table>';
        if (xk && rows.length >= 3) {
          var xs = rows.map(function (r) { return r[xk]; }), ys = rows.map(function (r) { return r[yk]; }), xm = Math.max.apply(null, xs) * 1.1, ym = Math.max.apply(null, ys) * 1.15;
          var pts = rows.slice().sort(function (a, b) { return a[xk] - b[xk]; }).map(function (r) { return [30 + r[xk] / xm * 250, 150 - r[yk] / ym * 130]; });
          var up = pts[pts.length - 1][1] < pts[0][1];
          h += '<svg viewBox="0 0 300 175" width="320" style="max-width:100%;height:auto;display:block;margin:10px auto"><line x1="30" y1="10" x2="30" y2="150" stroke="#a4aaca"/><line x1="30" y1="150" x2="290" y2="150" stroke="#a4aaca"/>' +
            '<text x="160" y="168" text-anchor="middle" font-size="11" fill="#a4aaca">' + (xk === 'V' ? 'Volume (L)' : 'Temperature (K)') + ' →</text><text transform="translate(14 80) rotate(-90)" text-anchor="middle" font-size="11" fill="#a4aaca">' + (yk === 'P' ? 'Pressure (atm)' : 'Volume (L)') + ' →</text>' +
            '<polyline points="' + pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="none" stroke="#f5c537" stroke-width="2.5"/>' + pts.map(function (q) { return '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="4.5" fill="#f5c537"/>'; }).join('') +
            '<text x="285" y="22" text-anchor="end" font-size="13" font-weight="800" fill="' + (up ? '#86efac' : '#f9a8d4') + '">' + (up ? 'Goes up together: DIRECT' : 'One up, one down: INVERSE') + '</text></svg>';
        }
        box.innerHTML = h;
      }
      stage.querySelector('#gRec').onclick = function () { rows.push({ P: P(), V: V, T: T, N: N }); if (rows.length > 10) rows.shift(); table(); };
      stage.querySelector('#gClr').onclick = function () { rows = []; table(); };
      setMode(mode);
      function loop(now) {
        if (!svg.isConnected) return;
        var dt = lastT ? Math.min(0.5, (now - lastT) / 1000) : 0; lastT = now;
        var tp = top(); parts.forEach(function (p) { if (p.y < tp + R) p.y = tp + R + Math.random() * 4; });
        while (dt > 0) { step(Math.min(0.02, dt)); dt -= 0.02; } draw(svg); stage.querySelector('#rH').textContent = hits.length;
        raf = requestAnimationFrame(loop);
      }
      lastT = 0; raf = requestAnimationFrame(loop);
    }
  };
})();
