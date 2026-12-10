/* asl.cool/chem: Who Gets the Seat?, a hands-on lab (Unit 8: single replacement and the activity series).
   Lunch table version: a pair sits together; a newcomer walks up. The ENERGY LADDER decides: if the newcomer is higher
   on the ladder than the one sitting, they take the seat and the other one leaves (A + BC → AC + B). If lower, they
   walk away (no reaction). Students predict yes/no, watch, then read it as A + BC → AC + B.
   Real metals version: the same table, the activity series as the ladder, and real products (Zn + CuSO4 → ZnSO4 + Cu,
   Cu + ZnSO4 → no reaction, metals with acids → H2). */
(function () {
  'use strict';
  var C = window.Chem;
  var KIDS = [['Jordan', '#f472b6'], ['Maya', '#fb923c'], ['Leo', '#facc15'], ['Priya', '#34d399'], ['Sam', '#60a5fa'], ['Ava', '#a78bfa']];   // top of the ladder first
  var MET = ['Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag'];   // the activity series part we use, most active first
  var AN = ['Cl', 'NO3', 'SO4'];
  var MCOL = { Mg: '#cbd5e1', Al: '#e2e8f0', Zn: '#94a3b8', Cu: '#c87533', Ag: '#f1f5f9', Fe: '#8a8079', Pb: '#7b8798', H: '#fca5a5' };
  var mode = 'lunch', P = null, streak = 0, raf = 0;
  function real() { return mode === 'real'; }
  function sf(x) { return String(x).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); }   // subscripts that work inside SVG text
  function make() {
    var L = real() ? MET : KIDS.map(function (k) { return k[0]; }), i, j;
    do { i = Math.floor(Math.random() * L.length); j = Math.floor(Math.random() * L.length); } while (i === j);
    var p = { newIdx: i, oldIdx: j, newc: L[i], oldc: L[j], goes: i < j };
    if (real()) {
      if (p.newc === 'H' || p.newc === 'Fe') return make();
      if (p.oldc === 'Fe' && (p.newc === 'Cu' || p.newc === 'Ag')) return make();   // Cu really does react with Fe³⁺ salts (it makes Fe²⁺), so never key that as “no reaction”   // hydrogen only sits in the compound (acids); iron walking in makes Fe2+, not the Fe3+ in our charge table, so it only appears inside compounds
      p.an = p.oldc === 'H' ? 'Cl' : C.pick(AN);
      if (p.oldc === 'Ag' && p.an !== 'NO3') p.an = 'NO3';   // silver chloride / sulfate barely dissolve: use silver nitrate
      if (p.oldc === 'Pb' && p.an !== 'NO3') p.an = 'NO3';
      p.start = C.compound(p.oldc, p.an); p.prod = C.compound(p.newc, p.an); p.left = p.oldc === 'H' ? 'H2' : p.oldc;
    } else p.partner = 'Riley';
    return p;
  }
  function col(x) { if (real()) return MCOL[x] || '#cbd5e1'; var k = KIDS.filter(function (q) { return q[0] === x; })[0]; return k ? k[1] : '#94a3b8'; }
  function who(x, X, Y, s) {
    s = s || 1;
    if (real()) { var r = 19 * s, t = sf(x); return '<g transform="translate(' + X.toFixed(1) + ' ' + Y.toFixed(1) + ')"><circle r="' + r + '" fill="' + col(x) + '" stroke="#0008" stroke-width="2"/><text y="6" text-anchor="middle" font-size="' + (16 * s) + '" font-weight="900" fill="#1f2937">' + t + '</text></g>'; }
    return '<g transform="translate(' + X.toFixed(1) + ' ' + Y.toFixed(1) + ')"><circle cy="10" r="20" fill="' + col(x) + '" stroke="#0008" stroke-width="2"/><circle cy="-16" r="13" fill="#f5d0b5" stroke="#0006"/><circle cx="-4" cy="-18" r="1.8" fill="#1f2937"/><circle cx="4" cy="-18" r="1.8" fill="#1f2937"/><path d="M-4 -11 Q0 -8 4 -11" stroke="#1f2937" stroke-width="1.5" fill="none"/><text y="-36" text-anchor="middle" font-size="12" font-weight="800" fill="#eef0fa">' + x + '</text></g>';
  }
  function partner(X, Y) {
    if (real()) return '<g transform="translate(' + X + ' ' + Y + ')"><circle r="21" fill="#2563eb" stroke="#bfdbfe" stroke-width="2"/><text y="6" text-anchor="middle" font-size="' + (P.an.length > 2 ? 12 : 15) + '" font-weight="900" fill="#fff">' + sf(P.an) + '</text></g>';
    return '<g transform="translate(' + X + ' ' + Y + ')"><circle cy="10" r="20" fill="#64748b" stroke="#0008" stroke-width="2"/><circle cy="-16" r="13" fill="#e8b996" stroke="#0006"/><circle cx="-4" cy="-18" r="1.8" fill="#1f2937"/><circle cx="4" cy="-18" r="1.8" fill="#1f2937"/><path d="M-4 -11 Q0 -8 4 -11" stroke="#1f2937" stroke-width="1.5" fill="none"/><text y="-36" text-anchor="middle" font-size="12" font-weight="800" fill="#eef0fa">' + P.partner + '</text></g>';
  }
  function ladder() {
    var L = real() ? MET : KIDS.map(function (k) { return k[0]; }), h = '', y0 = 30, dy = real() ? 26 : 34;
    h += '<text x="70" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537">' + (real() ? '⚡ ACTIVITY SERIES' : '⚡ ENERGY LADDER') + '</text>';
    h += '<line x1="20" y1="' + (y0 - 6) + '" x2="20" y2="' + (y0 + dy * (L.length - 1) + 12) + '" stroke="#64748b" stroke-width="4"/><line x1="120" y1="' + (y0 - 6) + '" x2="120" y2="' + (y0 + dy * (L.length - 1) + 12) + '" stroke="#64748b" stroke-width="4"/>';
    L.forEach(function (x, i) {
      var y = y0 + i * dy, hl = x === P.newc ? '#f5c537' : x === P.oldc ? '#f87171' : null;
      h += '<line x1="20" y1="' + (y + 10) + '" x2="120" y2="' + (y + 10) + '" stroke="#475569" stroke-width="3"/>';
      h += '<rect x="30" y="' + (y - 6) + '" width="80" height="' + (dy - 6) + '" rx="8" fill="' + (hl ? hl : '#1e2347') + '" opacity="' + (hl ? 0.9 : 1) + '" stroke="' + col(x) + '" stroke-width="2"/><text x="70" y="' + (y + dy / 2 - 1) + '" text-anchor="middle" font-size="' + (real() ? 13 : 13) + '" font-weight="800" fill="' + (hl ? '#111827' : '#eef0fa') + '">' + (real() ? sf(x) : x) + '</text>';
    });
    var yb = y0 + dy * L.length + 8;
    h += '<text x="70" y="' + yb + '" text-anchor="middle" font-size="10.5" fill="#a4aaca">▲ higher grabs the seat</text><rect x="14" y="' + (yb + 10) + '" width="10" height="10" rx="2" fill="#f5c537"/><text x="28" y="' + (yb + 19) + '" font-size="10.5" fill="#eef0fa">walking up</text><rect x="14" y="' + (yb + 26) + '" width="10" height="10" rx="2" fill="#f87171"/><text x="28" y="' + (yb + 35) + '" font-size="10.5" fill="#eef0fa">' + (real() ? 'in the compound' : 'sitting now') + '</text>';
    return '<svg viewBox="0 0 140 ' + (yb + 42) + '" role="img" aria-label="ladder">' + h + '</svg>';
  }
  /* the table scene; f = 0..1 animation progress */
  function scene(f) {
    var h = '', seatX = 330, partX = 420, tableY = 150;
    h += '<rect x="250" y="' + (tableY + 30) + '" width="260" height="22" rx="8" fill="#8b5e34" stroke="#5b3a1e" stroke-width="2"/><rect x="270" y="' + (tableY + 52) + '" width="10" height="50" fill="#5b3a1e"/><rect x="480" y="' + (tableY + 52) + '" width="10" height="50" fill="#5b3a1e"/>';
    if (!real()) h += '<text x="380" y="' + (tableY + 47) + '" text-anchor="middle" font-size="16">🍕 🥤</text>';
    h += '<text x="380" y="40" text-anchor="middle" font-size="14" font-weight="800" fill="#a4aaca">' + (real() ? sf(P.start) + ' (the compound)' : 'the table: ' + P.oldc + ' & ' + P.partner) + '</text>';
    h += partner(partX, tableY);
    var nx, ny = tableY, ox = seatX, oy = tableY, ex = '';
    if (f <= 0) nx = 70;
    else if (P.goes) {
      var a = Math.min(1, f / 0.45), b = Math.max(0, (f - 0.45) / 0.55);
      nx = 70 + (seatX - 70) * a; ny = tableY - Math.sin(a * Math.PI) * 6;
      ox = seatX + b * 260; oy = tableY + b * 30 - Math.sin(b * Math.PI) * 30;
      if (a >= 1 && f < 0.5) ex = '<text x="' + seatX + '" y="' + (tableY - 50) + '" text-anchor="middle" font-size="22">💥</text>';
    } else {
      var c = f < 0.5 ? f / 0.5 : 1 - (f - 0.5) / 0.5;
      nx = 70 + (seatX - 70 - 60) * c;
      if (f > 0.4 && f < 0.75) ex = '<text x="' + (nx + 26) + '" y="' + (tableY - 44) + '" text-anchor="middle" font-size="20">' + (real() ? '🚫' : '😕') + '</text>';
    }
    if (P.goes && f >= 1) h += '<text x="' + (seatX + 50) + '" y="' + (tableY - 52) + '" text-anchor="middle" font-size="18">' + (real() ? '' : '😄') + '</text>';
    h += who(P.oldc, ox, oy) + who(P.newc, nx, ny) + ex;
    if (real() && P.goes && f >= 1 && P.left === 'H2') h += '<text x="600" y="' + (tableY - 40) + '" text-anchor="middle" font-size="13" fill="#fca5a5">H₂ gas bubbles off 🫧</text>';
    return '<svg viewBox="20 20 640 220" role="img" aria-label="the table">' + h + '</svg>';
  }
  var CSS = '<style>.st svg{width:100%;height:auto;display:block}.st .stgrid{display:grid;grid-template-columns:150px minmax(0,1fr);gap:12px;align-items:start}@media(max-width:560px){.st .stgrid{grid-template-columns:1fr;gap:4px}.st #stL{order:2;width:130px;margin:0 auto}}' +
    '.st .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.st .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.st .sfb{margin-top:6px;font-size:15px}.st .eqn{font-size:20px;font-weight:800;text-align:center;margin:8px 0}.st .eqn sub{font-size:.6em}</style>';
  C.LAB_SEAT = {
    id: 'seatlab', title: 'Who Gets the Seat?', icon: '🪑', unit: [8], lab: true,
    blurb: 'Single replacement is someone taking a seat at the lunch table. The one higher on the ladder gets the seat. Then try it with real metals and the activity series.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card st"><div class="levelhead"><a class="back" href="#/unit/8">↩ Return to Unit 8</a><h2>🪑 Who Gets the Seat?</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="stM"><button class="chipbtn" data-m="lunch">🍕 Lunch table</button><button class="chipbtn" data-m="real">⚗️ Real metals</button><span class="streak" id="stS"></span></div><div id="stB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: single replacement</summary><ul><li><b>A + BC → AC + B.</b> A lone element takes the place of one in a compound.</li><li>It only happens if A is <b>more active</b> (higher on the activity series) than B. If not: <b>no reaction</b>.</li><li>Metals replace metals (or hydrogen in an acid, which then bubbles off as H₂ gas).</li><li>The partner (Cl, NO₃, SO₄) stays at the table. Write the new compound from the charges: Al³⁺ + Cl⁻ → AlCl₃.</li><li>Activity series used here: Mg > Al > Zn > Fe > Pb > H > Cu > Ag.</li></ul></details>';
      var B = stage.querySelector('#stB');
      stage.querySelectorAll('#stM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        cancelAnimationFrame(raf);
        stage.querySelectorAll('#stM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#stS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0;
        B.innerHTML = '<div class="stgrid"><div id="stL">' + ladder() + '</div><div><div id="stT">' + scene(0) + '</div></div></div><div id="stQ"></div>';
        ask1();
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#stQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { var o = opts[+b.dataset.i]; if (o.ok) cb(); else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function ask1() {
        var nm = real() ? C.fmt(P.newc) : '<b>' + P.newc + '</b>', om = real() ? C.fmt(P.oldc) : '<b>' + P.oldc + '</b>';
        var txt = real() ? 'A piece of <b>' + (C.NAMES[P.newc] || P.newc) + ' (' + C.fmt(P.newc) + ')</b> goes into <b>' + C.fmt(P.start) + '</b>. Will ' + C.fmt(P.newc) + ' take ' + C.fmt(P.oldc) + '’s place?' :
          '<b>' + P.oldc + '</b> is sitting with ' + P.partner + '. <b>' + P.newc + '</b> walks up and wants that seat. Does ' + P.newc + ' get it?';
        var how = (real() ? 'Find both on the activity series. ' : 'Find both on the energy ladder. ') + nm + ' is ' + (P.goes ? '<b>higher</b> than ' : '<b>lower</b> than ') + om + ', so ' + (P.goes ? nm + ' takes the seat.' : nm + ' can’t take it: <b>no reaction</b>.');
        q('<b>Step 1:</b> ' + txt, C.shuffle([{ h: '✅ Yes, ' + (real() ? 'it replaces it' : 'they get the seat'), ok: P.goes }, { h: '🚫 No, ' + (real() ? 'no reaction' : 'they walk away'), ok: !P.goes }]), how, function () { play(); });
      }
      function play() {
        var T = B.querySelector('#stT'), t0 = performance.now(), Q = B.querySelector('#stQ');
        Q.innerHTML = '<div class="qbox">Watch…</div>';
        cancelAnimationFrame(raf);
        (function st(t) { if (!T.isConnected) return; var f = Math.min(1, (t - t0) / 2200); T.innerHTML = scene(f); if (f < 1) raf = requestAnimationFrame(st); else after(); })(t0);
      }
      function after() {
        if (!real()) {
          var eq = P.goes ? '<b>' + P.newc + '</b> + (' + P.oldc + ' & ' + P.partner + ') → (<b>' + P.newc + '</b> & ' + P.partner + ') + ' + P.oldc : P.newc + ' + (' + P.oldc + ' & ' + P.partner + ') → no change';
          finish((P.goes ? '😄 <b>' + P.newc + ' got the seat!</b> ' + P.oldc + ' had to leave.' : '😕 <b>' + P.newc + ' walked away.</b> ' + P.oldc + ' was higher on the ladder and kept the seat.') +
            '<div class="eqn">' + eq + '</div><div style="text-align:center;color:#a4aaca;font-size:14px">That’s <b>A + BC → AC + B</b> (or no reaction). Chemists call it <b>single replacement</b>.</div>');
          return;
        }
        if (!P.goes) { finish('🚫 <b>No reaction.</b> ' + C.fmt(P.newc) + ' is below ' + C.fmt(P.oldc) + ' on the activity series, so nothing happens.<div class="eqn">' + C.fmt(P.newc) + ' + ' + C.fmt(P.start) + ' → no reaction</div>'); return; }
        var right = C.fmt(P.prod) + ' + ' + C.fmt(P.left), o = C.opts(right, [C.fmt(P.start) + ' + ' + C.fmt(P.newc), C.fmt(P.newc + P.oldc) + ' + ' + C.fmt(P.an), C.fmt(P.newc + P.an) + ' + ' + C.fmt(P.left)].filter(function (w) { return w !== right; }));
        var how = C.fmt(P.newc) + ' takes the seat next to ' + C.fmt(P.an) + '. Use the charges: ' + C.fmt(P.newc) + '<sup>' + C.chargeTxt(C.ION[P.newc]) + '</sup> and ' + C.fmt(P.an) + '<sup>' + C.chargeTxt(C.ION[P.an]) + '</sup> make <b>' + C.fmt(P.prod) + '</b>. ' + (P.left === 'H2' ? 'The hydrogen leaves as <b>H₂</b> gas (it’s diatomic).' : C.fmt(P.oldc) + ' leaves as the plain metal.');
        q('<b>Step 2:</b> ' + C.fmt(P.newc) + ' + ' + C.fmt(P.start) + ' → ?', o, how, function () { finish('🎉 <div class="eqn">' + C.fmt(P.newc) + ' + ' + C.fmt(P.start) + ' → ' + right + '</div><div style="text-align:center;color:#a4aaca;font-size:14px">(Not balanced yet: balance it in ⚖️ Balance It!)</div>'); });
      }
      function finish(html) {
        var Q = B.querySelector('#stQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#stS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="stN">Next →</button>' + (real() ? '' : '<button class="btn" id="stR">⚗️ Try real metals</button>') + '</div></div>';
        Q.querySelector('#stN').onclick = fresh;
        var r = Q.querySelector('#stR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._st = { make: function (m) { mode = m; return make(); } };
})();
