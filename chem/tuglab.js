/* asl.cool/chem: Tug of War, a hands-on lab (Unit 6: bond polarity from electronegativity difference).
   Familiar first: two friends both holding one bag of chips, each with a pull strength. Even pull: the bag stays in the
   middle (shared evenly). One a bit stronger: the bag ends up closer to them (shared unevenly). Much stronger: they
   snatch it (taken). Then real bonds: the bag is the shared electron pair, strength is electronegativity, and the same
   cutoffs as the Bond Polarity activity: under 0.5 nonpolar, 0.5 to 1.7 polar, over 1.7 ionic (near-cutoff bonds left out). */
(function () {
  'use strict';
  var C = window.Chem;
  var RED = '#dc2626', BLUE = '#2563eb';
  var BONDS = [['H', 'H'], ['Cl', 'Cl'], ['O', 'O'], ['N', 'N'], ['F', 'F'], ['Br', 'Br'], ['C', 'H'], ['C', 'S'], ['S', 'H'], ['C', 'C'],
    ['O', 'H'], ['N', 'H'], ['C', 'O'], ['H', 'Cl'], ['C', 'F'], ['S', 'O'], ['P', 'Cl'], ['P', 'O'], ['N', 'F'], ['S', 'F'],
    ['Na', 'Cl'], ['K', 'F'], ['Mg', 'O'], ['Li', 'F'], ['Ca', 'Cl'], ['Na', 'F'], ['K', 'Br'], ['Ca', 'O'], ['Li', 'Cl'], ['Ba', 'O'], ['Mg', 'Cl'], ['K', 'Cl']];
  var KIDS = [['Ava', '#a78bfa'], ['Ben', '#60a5fa'], ['Cam', '#34d399'], ['Dee', '#fb923c'], ['Eli', '#f472b6'], ['Fay', '#facc15']];
  function en(s) { return C.ptBy[s].en; }
  function kind(d) { return d < 0.5 ? 'non' : d <= 1.7 ? 'polar' : 'ionic'; }
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  var OK = null;
  function bonds() { if (!OK) OK = BONDS.filter(function (b) { var d = Math.abs(en(b[0]) - en(b[1])); return !((d > 0.4 && d < 0.6) || (d > 1.5 && d < 2.0)); }); return OK; }
  var FAM = { non: '🤝 They share it evenly', polar: '↔️ They share it, but unevenly', ionic: '😤 One of them snatches it' };
  var REAL = { non: 'Nonpolar covalent', polar: 'Polar covalent', ionic: 'Ionic' };
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function make() {
    var b = C.pick(bonds()).slice(); if (Math.random() < 0.5) b.reverse();
    var p = { b: b, s: [en(b[0]), en(b[1])], miss: 0, pos: 0, done: false };
    p.d = Math.abs(p.s[0] - p.s[1]); p.k = kind(p.d);
    if (fam()) { var k = C.shuffle(KIDS.slice()); p.n = [k[0][0], k[1][0]]; p.c = [k[0][1], k[1][1]]; }
    else { p.n = b.slice(); p.c = [C.col(b[0]), C.col(b[1])]; }
    var sign = p.s[1] > p.s[0] ? 1 : -1;
    p.end = p.d === 0 ? 0 : sign * (p.k === 'non' ? 0.06 + 0.1 * p.d / 0.5 : p.k === 'polar' ? 0.3 + 0.35 * (p.d - 0.5) / 1.2 : 1);
    p.win = sign > 0 ? 1 : 0;
    return p;
  }
  function light(hex) { var n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; }
  function scene() {
    var nar = window.innerWidth < 560, W = nar ? 360 : 520, H = 200, L = nar ? 62 : 90, R = W - L, mid = W / 2, half = (R - L) / 2 - 36, h = '';
    var bx = mid + P.pos * half, snatched = P.done && P.k === 'ionic';
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="14" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    h += '<line x1="' + mid + '" y1="54" x2="' + mid + '" y2="150" stroke="#f5c537" stroke-dasharray="4 4" opacity=".6"/><text x="' + mid + '" y="168" text-anchor="middle" font-size="11" fill="#f5c537">middle</text>';
    if (!snatched) h += '<line x1="' + (L + 22) + '" y1="104" x2="' + (R - 22) + '" y2="104" stroke="' + (fam() ? '#d6b48a' : '#e5e7eb') + '" stroke-width="' + (fam() ? 5 : 4) + '" stroke-linecap="round"/>';
    [0, 1].forEach(function (i) {
      var x = i ? R : L, lean = P.anim ? (i ? 6 : -6) : 0;
      if (fam()) h += '<g transform="translate(' + lean + ' 0)"><rect x="' + (x - 16) + '" y="92" width="32" height="40" rx="10" fill="' + P.c[i] + '"/><circle cx="' + x + '" cy="76" r="16" fill="#e9b98f"/><path d="M' + (x - 16) + ' 72 q16 -18 32 0" fill="#5b3a29"/></g>' +
        '<text x="' + x + '" y="150" text-anchor="middle" font-size="15" font-weight="800" fill="#eef0fa">' + P.n[i] + '</text>';
      else h += '<circle cx="' + x + '" cy="104" r="30" fill="' + P.c[i] + '" stroke="#0008" stroke-width="2"/><text x="' + x + '" y="112" text-anchor="middle" font-size="22" font-weight="900" fill="' + (light(P.c[i]) ? '#111827' : '#fff') + '">' + P.n[i] + '</text>';
      h += '<text x="' + x + '" y="' + (fam() ? 170 : 158) + '" text-anchor="middle" font-size="14" fill="#cbd5e1">' + (fam() ? 'pull ' : 'EN ') + '<tspan font-weight="900" fill="#fff">' + P.s[i].toFixed(2) + '</tspan></text>';
      if (P.done && !fam() && P.k !== 'non') {
        var neg = i === P.win, sym = P.k === 'ionic' ? (neg ? '−' : '+') : (neg ? 'δ−' : 'δ+');
        h += '<text x="' + x + '" y="62" text-anchor="middle" font-size="20" font-weight="900" fill="' + (neg ? BLUE : RED) + '">' + sym + '</text>';
      }
    });
    var by = snatched ? 112 : 104;
    if (fam()) h += '<g transform="translate(' + bx.toFixed(1) + ' ' + by + ')"><path d="M-17 -20 h34 l-3 40 h-28 z" fill="#facc15" stroke="#a16207" stroke-width="1.5"/><path d="M-17 -20 l3 -4 h28 l3 4" fill="#fde68a" stroke="#a16207"/><text x="0" y="4" text-anchor="middle" font-size="9" font-weight="900" fill="#991b1b">CHIPS</text></g>';
    else h += '<circle cx="' + (bx - 7).toFixed(1) + '" cy="' + by + '" r="7" fill="' + BLUE + '" stroke="#fff" stroke-width="1.5"/><circle cx="' + (bx + 7).toFixed(1) + '" cy="' + by + '" r="7" fill="' + BLUE + '" stroke="#fff" stroke-width="1.5"/>' +
      (P.done ? '' : '<text x="' + bx.toFixed(1) + '" y="' + (by - 14) + '" text-anchor="middle" font-size="11" fill="#93c5fd">shared e⁻</text>');
    if (P.done) h += '<text x="' + mid + '" y="34" text-anchor="middle" font-size="16" font-weight="900" fill="#f5c537">' + (fam() ? FAM[P.k] : REAL[P.k]) + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="tug of war" style="width:100%;max-width:' + (nar ? 420 : 620) + 'px;height:auto;display:block;margin:6px auto">' + h + '</svg>';
  }
  var CSS = '<style>.tw .fb{display:block}.tw .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.tw .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tw .sfb{margin-top:6px;font-size:15px}' +
    '.tw table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.tw table.map td,.tw table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.tw table.map th{background:#252a55}</style>';
  C.LAB_TUG = {
    id: 'tuglab', title: 'Tug of War', icon: '🪢', unit: [6], lab: true,
    blurb: 'Two friends, one bag of chips. Do they share it evenly, unevenly, or does one snatch it? Then real bonds: the bag is the shared electrons and the pull is electronegativity.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card tw"><div class="levelhead"><a class="back" href="#/unit/6">↩ Return to Unit 6</a><h2>🪢 Tug of War</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="twM"><button class="chipbtn" data-m="fam">🍟 Chips</button><button class="chipbtn" data-m="real">⚛️ Real bonds</button><span class="streak" id="twS"></span></div><div id="twB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: bond polarity</summary><ul><li><b>Electronegativity (EN)</b> = how hard an atom pulls on shared electrons. Find it in the 🧪 Periodic Table (pick Electronegativity).</li><li>Difference = big − small.</li><li>Under <b>0.5</b>: <b>nonpolar covalent</b> (shared evenly). <b>0.5 to 1.7</b>: <b>polar covalent</b> (shared unevenly; δ− on the stronger puller, δ+ on the other). Over <b>1.7</b>: <b>ionic</b> (the electron is taken: − and + ions).</li></ul></details>';
      var B = stage.querySelector('#twB');
      stage.querySelectorAll('#twM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function draw() { B.querySelector('#twV').innerHTML = scene(); }
      function fresh() {
        stage.querySelectorAll('#twM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#twS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div class="qbox">📏 <b>The rule:</b> difference under <b>0.5</b> → ' + (fam() ? 'shared evenly' : 'nonpolar covalent') + ' · <b>0.5 to 1.7</b> → ' + (fam() ? 'shared unevenly' : 'polar covalent') + ' · over <b>1.7</b> → ' + (fam() ? 'snatched' : 'ionic') + '</div><div id="twV"></div><div id="twQ"></div>';
        draw(); q1();
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#twQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function q1() {
        var big = Math.max(P.s[0], P.s[1]), small = Math.min(P.s[0], P.s[1]), sums = [f2(P.s[0] + P.s[1]), f2(big), f2(small), f2(P.d + 0.5)];
        var right = f2(P.d), seen = {}, opts = [{ h: right, ok: true }]; seen[right] = 1;
        sums.forEach(function (s) { if (!seen[s] && opts.length < 4) { seen[s] = 1; opts.push({ h: s, ok: false }); } });
        q('<b>Step 1:</b> ' + (fam() ? P.n[0] + ' pulls with <b>' + P.s[0].toFixed(2) + '</b>, ' + P.n[1] + ' with <b>' + P.s[1].toFixed(2) + '</b>.' : 'Electronegativity: ' + P.n[0] + ' = <b>' + P.s[0].toFixed(2) + '</b>, ' + P.n[1] + ' = <b>' + P.s[1].toFixed(2) + '</b>.') + ' What is the <b>difference</b>?',
          C.shuffle(opts), 'Big minus small: ' + big.toFixed(2) + ' − ' + small.toFixed(2) + ' = <b>' + right + '</b>.', q2);
      }
      function q2() {
        var keys = ['non', 'polar', 'ionic'];
        q('<b>Step 2: Predict.</b> Difference ' + f2(P.d) + '. What will happen when they pull?', keys.map(function (k) { return { h: fam() ? FAM[k].replace(/^\S+ /, '') : REAL[k], ok: k === P.k }; }),
          'Under 0.5: ' + (fam() ? 'shared evenly' : 'nonpolar covalent') + '. 0.5 to 1.7: ' + (fam() ? 'shared unevenly' : 'polar covalent') + '. Over 1.7: ' + (fam() ? 'snatched' : 'ionic (the electron is taken)') + '.', pull);
      }
      function pull() {
        var t0 = performance.now(); P.anim = true;
        (function st(t) {
          if (!B.isConnected) return; var f = Math.min(1, (t - t0) / 2200);
          P.pos = f < 0.6 ? 0.12 * Math.sin(f * 30) : P.end * Math.min(1, (f - 0.6) / 0.35);
          draw(); if (f < 1) requestAnimationFrame(st); else { P.anim = false; P.done = true; P.pos = P.end; draw(); setTimeout(q3, 500); }
        })(t0);
      }
      function q3() {
        var w = P.n[P.win];
        if (P.k === 'non') { done(); return; }
        q('<b>Step 3:</b> ' + (fam() ? 'Who ends up with more of the chips?' : 'Which atom gets the <b>' + (P.k === 'ionic' ? '− charge' : 'δ− (partial negative)') + '</b>?'), C.shuffle([{ h: w, ok: true }, { h: P.n[1 - P.win], ok: false }]),
          (fam() ? 'The stronger puller, ' + w + ' (' + P.s[P.win].toFixed(2) + ').' : 'The atom with the higher electronegativity pulls the electrons closer: ' + w + ' (' + P.s[P.win].toFixed(2) + '). Electrons are negative, so it gets the ' + (P.k === 'ionic' ? '−' : 'δ−') + '.'), done);
      }
      function done() {
        var Q = B.querySelector('#twQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#twS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 ' + FAM[P.k] + '. In chemistry that’s ' + (P.k === 'ionic' ? 'an' : 'a') + ' <b>' + REAL[P.k].toLowerCase() + '</b> bond.' :
          '🎉 ' + P.n.join('–') + ': ' + REAL[P.k] + '.' +
          '<table class="map"><tr><th>🍟 Chips</th><th>⚛️ Bond</th></tr><tr><td>the bag of chips</td><td>the shared electron pair</td></tr><tr><td>pull strength</td><td>electronegativity</td></tr><tr><td>shared evenly (difference under 0.5)</td><td>nonpolar covalent</td></tr><tr><td>shared unevenly (0.5 to 1.7)</td><td>polar covalent: δ− and δ+</td></tr><tr><td>snatched (over 1.7)</td><td>ionic: − and + ions</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="twN">Next →</button>' + (fam() ? '<button class="btn" id="twR">⚛️ Try real bonds</button>' : '') + '</div></div>';
        Q.querySelector('#twN').onclick = fresh;
        var r = Q.querySelector('#twR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._tw = { make: function (m) { mode = m; return make(); }, bonds: bonds };
})();
