/* asl.cool/chem: Movie Night, a hands-on lab (Unit 9: unsaturated, saturated, supersaturated; cooling a solution).
   Familiar first: a movie theater. Seats = how much can dissolve. Fewer people than seats: unsaturated. Every seat
   full: saturated. Extra people stand in the back: undissolved solid at the bottom. The movie moves to a smaller room
   (cooling): the people who don't fit have to stand (crystals form). Squeeze everyone in anyway: supersaturated,
   until one bump and the extras pop up (a seed crystal). Then the real thing: grams in 100 g of water on the same
   solubility curves the Solubility Curves activity uses (C._sc.graph). */
(function () {
  'use strict';
  var C = window.Chem;
  var SHIRT = ['#a78bfa', '#60a5fa', '#34d399', '#fb923c', '#f472b6', '#facc15'];
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function solI(k, T) { var d = C._sc.CUR[k].d, i = Math.min(9, Math.floor(T / 10)), f = T / 10 - i; return d[i] + (d[i + 1] - d[i]) * f; }
  function sub(s) { return s.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); }
  function make() {
    var p = { miss: 0, step: 1, sq: false, shake: false };
    if (fam()) { var pr = C.pick([[24, 12], [30, 18], [36, 18], [24, 18]]); p.S1 = pr[0]; p.S2 = pr[1]; p.S = p.S1; p.N = C.pick([6, 12]) ; p.max = p.S1 + 12; }
    else {
      var opts = [];
      [['KNO3', [40, 50, 60, 70]], ['NH4Cl', [50, 60, 70, 80, 90]], ['KCl', [50, 60, 70, 80, 90]], ['KClO3', [70, 80, 90, 100]]].forEach(function (s) { s[1].forEach(function (T) { [20, 30, 40].forEach(function (d) { if (T - d >= 10) opts.push([s[0], T, T - d]); }); }); });
      var o = C.pick(opts); p.k = o[0]; p.T1 = o[1]; p.T2 = o[2]; p.T = p.T1; p.g = Math.round(C._sc.sol(p.k, p.T1) * 0.4); p.max = Math.min(150, C._sc.sol(p.k, p.T1) + 30);
      p.dots = []; for (var i = 0; i < 70; i++) p.dots.push([Math.random(), Math.random()]);
    }
    return p;
  }
  /* ---------- the theater ---------- */
  function person(x, y, i, sitting) {
    var c = SHIRT[i % 6];
    return '<rect x="' + (x - 7) + '" y="' + (y - 1) + '" width="14" height="' + (sitting ? 10 : 16) + '" rx="4" fill="' + c + '"/><circle cx="' + x + '" cy="' + (y - 7) + '" r="6" fill="#e9b98f"/><path d="M' + (x - 6) + ' ' + (y - 8) + ' q6 -8 12 0" fill="#5b3a29"/>';
  }
  function room() {
    var S = P.S, N = P.N, cols = 6, CW = 38, RH = 34, rows = Math.ceil(S / cols), seated = P.sq ? N : Math.min(N, S), stand = N - seated, W = 300;
    var sy = 64, h = '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (sy + rows * RH + 80) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>' +
      '<rect x="40" y="12" width="' + (W - 80) + '" height="22" rx="3" fill="#e2e8f0" opacity=".85"/><text x="' + W / 2 + '" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#111827">🎬 SCREEN</text>' +
      '<text x="' + W / 2 + '" y="54" text-anchor="middle" font-size="13" font-weight="800" fill="#cbd5e1">' + S + ' seats</text>';
    var x0 = W / 2 - (cols - 1) * CW / 2;
    for (var s = 0; s < S; s++) {
      var x = x0 + (s % cols) * CW, y = sy + Math.floor(s / cols) * RH + 16;
      h += '<rect x="' + (x - 13) + '" y="' + (y - 2) + '" width="26" height="16" rx="4" fill="#475569"/><rect x="' + (x - 13) + '" y="' + (y - 10) + '" width="26" height="8" rx="3" fill="#334155"/>';
    }
    for (var i = 0; i < seated; i++) {
      var slot = i < S ? i : i - S, x2 = x0 + (slot % cols) * CW + (i < S ? 0 : 8), y2 = sy + Math.floor(slot / cols) * RH + 12 - (i < S ? 0 : 5);
      h += '<g>' + (P.shake && i >= S ? '<animateTransform attributeName="transform" type="translate" values="0 0;2 -1;-2 1;0 0" dur="0.18s" repeatCount="indefinite"/>' : '') + person(x2, y2, i, true) + '</g>';
    }
    var by = sy + rows * RH + 22;
    if (stand) h += '<text x="14" y="' + (by - 2) + '" font-size="11" fill="#f87171" font-weight="800">standing in the back: ' + stand + '</text>';
    for (var j = 0; j < stand; j++) h += person(26 + (j % 11) * 24, by + 18 + Math.floor(j / 11) * 26, seated + j, false);
    var st = P.sq && N > S ? ['😬 Squeezed past full: supersaturated', '#f5c537'] : N < S ? ['🙂 Empty seats: unsaturated', '#38bdf8'] : N === S ? ['✅ Every seat full: saturated', '#22c55e'] : ['🧍 Full, with people standing: saturated', '#22c55e'];
    var Hh = sy + rows * RH + 80 + Math.max(0, Math.ceil(stand / 11) - 1) * 26 + 30;
    h = h.replace('height="' + (sy + rows * RH + 80) + '"', 'height="' + (Hh - 34) + '"');
    h += '<text x="' + W / 2 + '" y="' + (Hh - 10) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + st[1] + '">' + st[0] + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="the theater" style="width:100%;max-width:360px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  /* ---------- the beaker ---------- */
  function beaker() {
    var s = solI(P.k, P.T), dis = P.sq ? P.g : Math.min(P.g, s), solid = Math.max(0, P.g - dis), W = 240, H = 250, col = C._sc.CUR[P.k].c, h = '';
    h += '<path d="M40 30 V220 Q40 236 56 236 H184 Q200 236 200 220 V30" fill="none" stroke="#cbd5e1" stroke-width="3"/><rect x="43" y="70" width="154" height="163" rx="10" fill="#3b82f633"/>';
    var nd = Math.round(dis / 2.2); for (var i = 0; i < Math.min(nd, P.dots.length); i++) h += '<circle cx="' + (52 + P.dots[i][0] * 136).toFixed(1) + '" cy="' + (80 + P.dots[i][1] * 120).toFixed(1) + '" r="3" fill="' + col + '"/>';
    var nc = Math.round(solid / 2.2); for (var j = 0; j < nc; j++) { var cx = 50 + (j % 14) * 10, cy = 224 - Math.floor(j / 14) * 9; h += '<rect x="' + cx + '" y="' + cy + '" width="9" height="8" fill="' + col + '" stroke="#fff" stroke-width=".8"/>'; }
    h += '<text x="120" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#eef0fa">' + Math.round(P.T) + ' °C · 100 g water</text>';
    var st = P.sq && P.g > s + 0.5 ? ['😬 Supersaturated', '#f5c537'] : P.g < s - 0.5 ? ['Unsaturated', '#38bdf8'] : ['Saturated', '#22c55e'];
    h += '<text x="120" y="56" text-anchor="middle" font-size="15" font-weight="900" fill="' + st[1] + '">' + st[0] + '</text>';
    h += '<text x="120" y="' + (H - 0) + '" text-anchor="middle" font-size="12.5" fill="#cbd5e1">dissolved ' + Math.round(dis) + ' g' + (solid >= 0.5 ? ' · on the bottom ' + Math.round(solid) + ' g' : '') + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + (H + 6) + '" role="img" aria-label="the beaker" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  var CSS = '<style>.mv .fb{display:block}.mv .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.mv .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.mv .sfb{margin-top:6px;font-size:15px}' +
    '.mv .grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:center}@media(max-width:620px){.mv .grid2{grid-template-columns:1fr}}.mv .ctl{display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap;margin-top:6px}.mv .ctl b{font-size:20px;min-width:120px;text-align:center}.mv .ctl input{width:100%;max-width:420px}' +
    '.mv table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.mv table.map td,.mv table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.mv table.map th{background:#252a55}</style>';
  C.LAB_MOVIE = {
    id: 'movielab', title: 'Movie Night', icon: '🎬', unit: [9], lab: true,
    blurb: 'Fill a movie theater: empty seats, every seat full, or people standing in the back? Move to a smaller room and see who has to stand. Then do it with grams of solid in hot water on a solubility curve.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card mv"><div class="levelhead"><a class="back" href="#/unit/9">↩ Return to Unit 9</a><h2>🎬 Movie Night</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="mvM"><button class="chipbtn" data-m="fam">🎬 Theater</button><button class="chipbtn" data-m="real">🧪 Real solutions</button><span class="streak" id="mvS"></span></div><div id="mvB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: saturated or not?</summary><ul><li>A solubility curve tells how many grams dissolve in 100 g of water at each temperature.</li><li><b>Unsaturated</b>: below the curve. More can dissolve. <b>Saturated</b>: on the curve. Extra stays on the bottom. <b>Supersaturated</b>: above the curve. Unstable: one seed crystal and the extra crystallizes out.</li><li>Cooling a saturated solution: grams that crystallize = solubility at the start − solubility at the end.</li></ul></details>';
      var B = stage.querySelector('#mvB');
      stage.querySelectorAll('#mvM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function draw() {
        B.querySelector('#mvV').innerHTML = fam() ? room() : beaker();
        var g = B.querySelector('#mvG'); if (g) g.innerHTML = C._sc.graph([P.T, P.sq ? P.g : Math.min(P.g, solI(P.k, P.T))]);
        var n = B.querySelector('#mvN'); if (n) n.textContent = fam() ? P.N + (P.N === 1 ? ' person' : ' people') : P.g + ' g';
      }
      function fresh() {
        stage.querySelectorAll('#mvM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#mvS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        var s1 = fam() ? 0 : C._sc.sol(P.k, P.T1);
        B.innerHTML = '<div class="qbox" id="mvI"><b>Step 1:</b> ' + (fam() ? 'This theater has <b>' + P.S + ' seats</b>. Let people in until it is <b>exactly full</b>: saturated.' :
          'Make a <b>saturated</b> solution of <b>' + sub(P.k) + '</b> in 100 g of water at <b>' + P.T1 + ' °C</b>. Read the curve: how many grams is that?') + ' <button class="btn showhow" id="mvH"><span class="q">?</span> Show me how</button><div class="sfb"></div></div>' +
          '<div class="' + (fam() ? '' : 'grid2') + '"><div id="mvV"></div><div>' + (fam() ? '' : '<div id="mvG"></div>') + '<div class="ctl" id="mvCtl"><button class="btn" id="mvMi">− 1</button><b id="mvN"></b><button class="btn" id="mvPl">+ 1</button><input type="range" id="mvIn" min="0" max="' + P.max + '" value="' + (fam() ? P.N : P.g) + '"></div></div></div><div id="mvQ"></div>';
        B.querySelector('#mvH').onclick = function () { B.querySelector('#mvI .sfb').innerHTML = '💡 ' + (fam() ? 'Saturated means every seat is taken and nobody is standing: ' + P.S + ' people.' : 'Find ' + P.T1 + ' °C on the bottom, go up to the ' + sub(P.k) + ' curve, then read across: about <b>' + s1 + ' g</b>.'); };
        var In = B.querySelector('#mvIn');
        function set(v) { v = Math.max(0, Math.min(P.max, v)); In.value = v; if (fam()) P.N = v; else P.g = v; draw(); check(); }
        In.oninput = function () { set(+In.value); };
        B.querySelector('#mvMi').onclick = function () { set((fam() ? P.N : P.g) - 1); };
        B.querySelector('#mvPl').onclick = function () { set((fam() ? P.N : P.g) + 1); };
        draw();
      }
      function check() {
        if (P.step !== 1) return;
        var ok = fam() ? P.N === P.S : Math.abs(P.g - C._sc.sol(P.k, P.T1)) <= 1;
        if (ok) { P.step = 2; if (!fam()) P.g = C._sc.sol(P.k, P.T1); B.querySelector('#mvCtl').style.display = 'none'; draw(); setTimeout(q2, 500); }
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#mvQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function nums(right, others) { var seen = {}, out = [{ h: right, ok: true }]; seen[right] = 1; others.forEach(function (o) { if (!seen[o] && parseFloat(o) >= 0) { seen[o] = 1; out.push({ h: o, ok: false }); } }); return C.shuffle(out.slice(0, 4)); }
      function cool(to, cb) {
        var a = P.T, t0 = performance.now();
        (function st(t) { if (!B.isConnected) return; var f = Math.min(1, (t - t0) / 1800); P.T = a + (to - a) * f; draw(); if (f < 1) requestAnimationFrame(st); else cb(); })(t0);
      }
      function pause(msg, cb) { var Q = B.querySelector('#mvQ'); Q.innerHTML = '<div class="qbox">' + msg + '<div class="actions"><button class="btn primary" id="mvGo">Next step →</button></div></div>'; Q.querySelector('#mvGo').onclick = cb; }
      function q2() {
        if (fam()) {
          var x = P.S1 - P.S2;
          q('🎯 Saturated! <b>Step 2:</b> The movie moves to a <b>smaller room</b> with only <b>' + P.S2 + ' seats</b>. How many of the ' + P.S1 + ' people will have to stand?', nums(x, [P.S2, P.S1, 0, x + 6]),
            P.S1 + ' people − ' + P.S2 + ' seats = <b>' + x + '</b> standing.', function () { P.S = P.S2; draw(); pause('👀 ' + x + ' people now stand in the back. Every seat is still full, so it’s still <b>saturated</b>.', q3); });
        } else {
          var a = C._sc.sol(P.k, P.T1), b = C._sc.sol(P.k, P.T2), x2 = a - b;
          q('🎯 Saturated at ' + a + ' g! <b>Step 2:</b> Now cool it to <b>' + P.T2 + ' °C</b>. How many grams will crystallize (come out as solid)?', nums(x2 + ' g', [b + ' g', a + ' g', (a + b) + ' g', '0 g']),
            'At ' + P.T2 + ' °C only <b>' + b + ' g</b> can stay dissolved. ' + a + ' − ' + b + ' = <b>' + x2 + ' g</b> crystallize.', function () { cool(P.T2, function () { pause('👀 At ' + P.T2 + ' °C only ' + b + ' g can stay dissolved, so ' + x2 + ' g came out as crystals on the bottom. The dot sits <b>on</b> the curve: still saturated.', q3); }); });
        }
      }
      function q3() {
        var resetTo = fam() ? null : P.T1;
        if (!fam()) { P.T = P.T1; P.sq = false; }
        else { P.S = P.S2; }
        var go = function () {
          if (fam()) { P.sq = true; P.shake = true; draw(); }
          else { P.sq = true; cool(P.T2, function () {}); }
          q('<b>Step 3:</b> ' + (fam() ? 'Next night, everyone moves <b>super carefully</b> and squeezes into the ' + P.S2 + ' seats anyway (some are sharing). That’s called…' :
            'Start over at ' + P.T1 + ' °C and cool it <b>very slowly</b> with nothing to bump it. No crystals form! The dot is <b>above</b> the curve. That’s called…'),
            C.opts('Supersaturated', ['Unsaturated', 'Saturated', 'Dilute']), 'More is dissolved than the curve allows. It holds together only until something bumps it: <b>supersaturated</b>.', q4);
        };
        if (fam()) go(); else { draw(); setTimeout(go, 300); }
      }
      function q4() {
        q('<b>Step 4:</b> ' + (fam() ? 'Someone bumps the popcorn. 🍿 What happens?' : 'You drop in one tiny <b>seed crystal</b>. What happens?'),
          C.opts(fam() ? 'The extra people pop up and stand in the back' : 'The extra comes out as crystals all at once', [fam() ? 'Nothing: they stay squeezed in' : 'Nothing happens', fam() ? 'More people squeeze in' : 'More solid dissolves', fam() ? 'Everyone leaves' : 'The water boils']),
          'A supersaturated solution is unstable. One bump or seed crystal and the extra crashes out, back down to saturated (on the curve).',
          function () { P.sq = false; P.shake = false; draw(); setTimeout(done, 900); });
      }
      function done() {
        var Q = B.querySelector('#mvQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#mvS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 Empty seats = unsaturated, full = saturated, squeezed = supersaturated. Smaller room = some have to stand.' :
          '🎉 Below the curve: unsaturated. On it: saturated. Above it: supersaturated. Cooling = less can stay dissolved.' +
          '<table class="map"><tr><th>🎬 Theater</th><th>🧪 Solution</th></tr><tr><td>people</td><td>grams of solute</td></tr><tr><td>seats</td><td>how much can dissolve (the curve)</td></tr><tr><td>empty seats</td><td>unsaturated</td></tr><tr><td>every seat full</td><td>saturated</td></tr><tr><td>standing in the back</td><td>solid on the bottom</td></tr><tr><td>moving to a smaller room</td><td>cooling it down</td></tr><tr><td>squeezed in, until a bump</td><td>supersaturated, until a seed crystal</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="mvNx">Next →</button>' + (fam() ? '<button class="btn" id="mvR">🧪 Try real solutions</button>' : '') + '</div></div>';
        Q.querySelector('#mvNx').onclick = fresh;
        var r = Q.querySelector('#mvR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._mv = { make: function (m) { mode = m; return make(); }, solI: solI };
})();
