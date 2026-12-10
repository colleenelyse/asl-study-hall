/* asl.cool/chem: Dance Floor, a hands-on lab (Unit 8: the five reaction types).
   Familiar first: dancers on a dance floor. Two singles pair up (synthesis), a couple breaks up (decomposition),
   a single cuts in and takes someone's partner (single replacement), two couples swap partners (double replacement).
   Watch the move, name it, then give the chemistry name. Then real reactions animated the same way, plus combustion,
   and the letter patterns (A + B → AB ...). Holding hands = bonded. */
(function () {
  'use strict';
  var C = window.Chem;
  var NAMES = [['Ava', '#a78bfa'], ['Ben', '#60a5fa'], ['Cam', '#34d399'], ['Dee', '#fb923c'], ['Eli', '#f472b6'], ['Fay', '#facc15']];
  var TYPES = {
    synth: { fam: '🤝 Pair up', real: 'Synthesis', pat: 'A + B → AB', clue: 'two things join into one' },
    decomp: { fam: '💔 Break up', real: 'Decomposition', pat: 'AB → A + B', clue: 'one thing splits into two or more' },
    single: { fam: '🕺 Cut in', real: 'Single replacement', pat: 'A + BC → AC + B', clue: 'an element alone takes the place of one in a compound' },
    double: { fam: '🔄 Swap partners', real: 'Double replacement', pat: 'AB + CD → AD + CB', clue: 'two compounds trade partners' },
    comb: { fam: '🔥 Burn', real: 'Combustion', pat: 'fuel + O₂ → CO₂ + H₂O', clue: 'a fuel with C and H reacts with oxygen and makes CO₂ and water' }
  };
  /* scenes: pieces [label, color key], before groups, after groups (piece indexes), balanced equation */
  var FAM = {
    synth: [[[0], [1]], [[0, 1]]],
    decomp: [[[0, 1]], [[0], [1]]],
    single: [[[0], [1, 2]], [[0, 2], [1]]],
    double: [[[0, 1], [2, 3]], [[0, 3], [2, 1]]]
  };
  var REAL = {
    synth: [{ p: ['Na', 'Cl'], b: [[0], [1]], a: [[0, 1]], eq: '2Na + Cl₂ → 2NaCl' }, { p: ['Fe', 'S'], b: [[0], [1]], a: [[0, 1]], eq: 'Fe + S → FeS' }],
    decomp: [{ p: ['H₂O', 'CO₂'], b: [[0, 1]], a: [[0], [1]], eq: 'H₂CO₃ → H₂O + CO₂' }, { p: ['CaO', 'CO₂'], b: [[0, 1]], a: [[0], [1]], eq: 'CaCO₃ → CaO + CO₂' }],
    single: [{ p: ['Zn', 'Cu', 'SO₄'], b: [[0], [1, 2]], a: [[0, 2], [1]], eq: 'Zn + CuSO₄ → ZnSO₄ + Cu' }, { p: ['Mg', 'H', 'Cl'], b: [[0], [1, 2]], a: [[0, 2], [1]], eq: 'Mg + 2HCl → MgCl₂ + H₂' }],
    double: [{ p: ['Ag', 'NO₃', 'Na', 'Cl'], b: [[0, 1], [2, 3]], a: [[0, 3], [2, 1]], eq: 'AgNO₃ + NaCl → AgCl + NaNO₃' }, { p: ['Na', 'OH', 'H', 'Cl'], b: [[0, 1], [2, 3]], a: [[0, 3], [2, 1]], eq: 'NaOH + HCl → NaCl + H₂O' }],
    comb: [{ p: ['CH₄', 'O₂', 'CO₂', 'H₂O'], b: [[0], [1]], a: [[2], [3]], eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O', burn: 1 }, { p: ['C₃H₈', 'O₂', 'CO₂', 'H₂O'], b: [[0], [1]], a: [[2], [3]], eq: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O', burn: 1 }]
  };
  var mode = 'fam', P = null, streak = 0, raf = 0;
  function fam() { return mode === 'fam'; }
  function make() {
    var keys = fam() ? ['synth', 'decomp', 'single', 'double'] : ['synth', 'decomp', 'single', 'double', 'comb'], k = C.pick(keys), p = { type: k, miss: 0, t: 0 };
    if (fam()) {
      var ppl = C.shuffle(NAMES.slice()).slice(0, 4);
      p.p = ppl.map(function (n) { return n[0]; }); p.c = ppl.map(function (n) { return n[1]; }); p.b = FAM[k][0]; p.a = FAM[k][1];
    } else {
      var s = C.pick(REAL[k]); p.p = s.p; p.b = s.b; p.a = s.a; p.eq = s.eq; p.burn = s.burn;
      p.c = s.p.map(function (l) { var m = l.replace(/[₀-₉]/g, '').match(/^[A-Z][a-z]?/); return C.col(m ? m[0] : 'C'); });
    }
    return p;
  }
  var PW = 50, GAP = 54;
  function layout(groups) {
    var w = 0; groups.forEach(function (g, i) { w += g.length * PW + (i ? GAP : 0); });
    var x = -w / 2, pos = {}, plus = [];
    groups.forEach(function (g, i) { if (i) { plus.push(x + GAP / 2); x += GAP; } g.forEach(function (id) { pos[id] = x + PW / 2; x += PW; }); });
    return { pos: pos, plus: plus, w: w };
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function light(hex) { var n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; }
  function scene() {
    var nar = window.innerWidth < 560, W = nar ? 360 : 520, H = 210, cx = W / 2, t = P.t, h = '';
    var B = layout(P.b), A = layout(P.a), e = ease(Math.max(0, Math.min(1, (t - 0.15) / 0.7)));
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="14" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    for (var i = 0; i < 9; i++) h += '<rect x="' + (14 + i * (W - 28) / 9) + '" y="150" width="' + ((W - 28) / 9 - 3) + '" height="40" rx="3" fill="' + ['#a685f2', '#38bdf8', '#f472b6'][i % 3] + '" opacity="' + (0.12 + 0.1 * Math.abs(Math.sin(Date.now() / 400 + i))) + '"/>';
    h += '<text x="16" y="26" font-size="13" font-weight="800" fill="#8b93c7">' + (t < 0.15 ? 'Before' : t < 0.85 ? 'Moving…' : 'After') + '</text>';
    var groups = e < 0.5 ? P.b : P.a, L = e < 0.5 ? B : A, sc = Math.min(1, (W - 30) / Math.max(B.w, A.w, 1));
    var X = function (id) { if (P.burn) return null; var x0 = B.pos[id], x1 = A.pos[id]; return cx + sc * (x0 + (x1 - x0) * e); };
    if (P.burn) {        // combustion: fuel + O2 fade into products, with a flame
      var fb = 1 - e, fa = e, BX = function (id) { return cx + sc * B.pos[id]; }, AX = function (id) { return cx + sc * A.pos[id]; };
      [0, 1].forEach(function (id) { h += pill(id, BX(id), 110, fb); }); [2, 3].forEach(function (id) { h += pill(id, AX(id), 110, fa); });
      h += plusSign(cx + sc * B.plus[0], 112, fb) + plusSign(cx + sc * A.plus[0], 112, fa);
      if (t > 0.1 && t < 0.95) h += '<text x="' + cx + '" y="78" text-anchor="middle" font-size="' + (26 + 8 * Math.sin(Date.now() / 120)) + '">🔥</text>';
    } else {
      L.plus.forEach(function (px) { h += plusSign(cx + sc * px, 112, Math.abs(e - 0.5) * 2); });
      groups.forEach(function (g) { for (var j = 1; j < g.length; j++) { var x1 = X(g[j - 1]), x2 = X(g[j]); if (Math.abs(x2 - x1) < PW * 1.6) h += '<line x1="' + x1 + '" y1="118" x2="' + x2 + '" y2="118" stroke="#f5c537" stroke-width="4" stroke-linecap="round" opacity="' + (Math.abs(e - 0.5) * 2).toFixed(2) + '"/>'; } });
      Object.keys(B.pos).forEach(function (id) { var dx = A.pos[id] - B.pos[id], lift = Math.abs(dx) < 3 ? 0 : Math.sin(e * Math.PI) * (dx > 0 ? 34 : -22); h += pill(+id, X(id), 110 - lift, 1); });
    }
    if (!fam() && t >= 1) h += '<text x="' + cx + '" y="' + (H - 14) + '" text-anchor="middle" font-size="17" font-weight="800" fill="#eef0fa">' + P.eq + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="the dance floor" style="width:100%;max-width:' + (nar ? 420 : 620) + 'px;height:auto;display:block;margin:6px auto">' + h + '</svg>';
  }
  function plusSign(x, y, op) { return '<text x="' + x + '" y="' + (y + 8) + '" text-anchor="middle" font-size="24" font-weight="900" fill="#cbd5e1" opacity="' + op.toFixed(2) + '">+</text>'; }
  function pill(id, x, y, op) {
    var col = P.c[id], lab = P.p[id];
    if (fam()) return '<g opacity="' + op + '"><rect x="' + (x - 15) + '" y="' + (y - 6) + '" width="30" height="34" rx="9" fill="' + col + '"/><circle cx="' + x + '" cy="' + (y - 20) + '" r="14" fill="#e9b98f"/><path d="M' + (x - 14) + ' ' + (y - 23) + ' q14 -16 28 0" fill="#5b3a29"/>' +
      '<text x="' + x + '" y="' + (y + 46) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#eef0fa">' + lab + '</text></g>';
    var r = lab.length > 3 ? 23 : 19;
    return '<g opacity="' + op + '"><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + col + '" stroke="#0008" stroke-width="1.5"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-size="' + (lab.length > 3 ? 12.5 : 15) + '" font-weight="900" fill="' + (light(col) ? '#111827' : '#fff') + '">' + lab + '</text></g>';
  }
  var CSS = '<style>.df .fb{display:block}.df .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.df .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.df .sfb{margin-top:6px;font-size:15px}' +
    '.df table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.df table.map td,.df table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.df table.map th{background:#252a55}</style>';
  C.LAB_DANCE = {
    id: 'dancelab', title: 'Dance Floor', icon: '💃', unit: [8], lab: true,
    blurb: 'Pair up, break up, cut in or swap partners? Watch the dancers and name the move. Then watch real reactions do the same moves (plus one that burns) and name the reaction type.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card df"><div class="levelhead"><a class="back" href="#/unit/8">↩ Return to Unit 8</a><h2>💃 Dance Floor</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="dfM"><button class="chipbtn" data-m="fam">💃 Dancers</button><button class="chipbtn" data-m="real">⚗️ Real reactions</button><span class="streak" id="dfS"></span></div><div id="dfB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: the five reaction types</summary><ul>' + Object.keys(TYPES).map(function (k) { var T = TYPES[k]; return '<li><b>' + T.real + '</b> (' + T.fam.replace(/^\S+ /, '') + '): ' + T.pat + '. ' + T.clue[0].toUpperCase() + T.clue.slice(1) + '.</li>'; }).join('') + '</ul></details>';
      var B = stage.querySelector('#dfB');
      stage.querySelectorAll('#dfM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function play(cb) {
        cancelAnimationFrame(raf); var t0 = performance.now();
        (function st(t) { if (!B.isConnected) return; P.t = Math.min(1, (t - t0) / 2600); B.querySelector('#dfV').innerHTML = scene(); var su = B.querySelector('#dfSum'); su.innerHTML = fam() && P.t >= 1 ? P.b.map(nm).join(' + ') + ' → ' + P.a.map(nm).join(' + ') : '';
          if (P.t < 1) raf = requestAnimationFrame(st); else if (cb) cb(); })(t0);
        function nm(g) { return g.map(function (x) { return P.p[x]; }).join(' 🤝 '); }
      }
      function fresh() {
        stage.querySelectorAll('#dfM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#dfS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div id="dfV"></div><div id="dfSum" style="text-align:center;font-weight:800;font-size:16px;min-height:22px"></div><div class="actions" style="justify-content:center"><button class="btn" id="dfRe">↺ Watch again</button></div><div id="dfQ"></div>';
        B.querySelector('#dfRe').onclick = function () { play(); };
        play(); q1();
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#dfQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function keys() { return fam() ? ['synth', 'decomp', 'single', 'double'] : ['synth', 'decomp', 'single', 'double', 'comb']; }
      function hint() {
        var T = TYPES[P.type], n = function (g) { return g.map(function (x) { return P.p[x]; }).join(' & '); };
        if (P.burn) return 'A fuel (' + P.p[0] + ') + O₂ and a 🔥, ending as CO₂ and H₂O: that’s combustion.';
        return 'Before: ' + P.b.map(n).join(' + ') + '. After: ' + P.a.map(n).join(' + ') + '. ' + T.clue[0].toUpperCase() + T.clue.slice(1) + '.';
      }
      function q1() {
        q('<b>Step 1:</b> Watch the ' + (fam() ? 'dance floor' : 'reaction') + '. What move was that?', keys().map(function (k) { return { h: fam() ? TYPES[k].fam : TYPES[k].real, ok: k === P.type }; }), hint(), q2);
      }
      function q2() {
        if (fam()) q('<b>Step 2:</b> ' + TYPES[P.type].fam + ' is which reaction type in chemistry?', keys().map(function (k) { return { h: TYPES[k].real, ok: k === P.type }; }),
          'Pair up = synthesis, break up = decomposition, cut in = single replacement, swap partners = double replacement.', done);
        else q('<b>Step 2:</b> Which letter pattern matches <b>' + P.eq + '</b>?', C.shuffle(keys().map(function (k) { return { h: TYPES[k].pat, ok: k === P.type }; })),
          TYPES[P.type].real + ': ' + TYPES[P.type].clue + '. Pattern: ' + TYPES[P.type].pat + '.', done);
      }
      function done() {
        var Q = B.querySelector('#dfQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#dfS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 ' + TYPES[P.type].fam + ' = <b>' + TYPES[P.type].real + '</b>.' :
          '🎉 <b>' + TYPES[P.type].real + '</b>: ' + TYPES[P.type].pat + '.' +
          '<table class="map"><tr><th>💃 Dance floor</th><th>⚗️ Reaction type</th><th>Pattern</th></tr>' + Object.keys(TYPES).map(function (k) { var T = TYPES[k]; return '<tr><td>' + T.fam + '</td><td>' + T.real + '</td><td>' + T.pat + '</td></tr>'; }).join('') + '<tr><td>holding hands</td><td colspan="2">bonded together in a compound</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="dfN">Next →</button>' + (fam() ? '<button class="btn" id="dfR">⚗️ Try real reactions</button>' : '') + '</div></div>';
        Q.querySelector('#dfN').onclick = fresh;
        var r = Q.querySelector('#dfR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._df = { make: function (m) { mode = m; return make(); } };
})();
