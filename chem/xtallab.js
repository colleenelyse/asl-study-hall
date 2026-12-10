/* asl.cool/chem: Crystal Builder, a hands-on lab (Unit 7: ionic formulas). Pick a metal ion and a nonmetal (or
   polyatomic) ion. Drag or tap + ions onto the left pan and − ions onto the right pan of a CHARGE SEESAW: it tips toward
   the side with more charge and levels out (green) when the + and − charges are equal. Then the formula is written from
   the counts (smallest whole-number ratio, parentheses for 2+ polyatomic ions), the name is given, and "Grow the
   crystal" flies formula units into a simplified 2D slice of the crystal. Ion sizes follow real radii (cations small). */
(function () {
  'use strict';
  var C = window.Chem;
  var RED = '#dc2626', BLUE = '#2563eb';
  /* symbol, charge, name, radius (pm, for drawing) */
  var CATS = [['Na', 1, 'sodium', 102], ['K', 1, 'potassium', 138], ['Li', 1, 'lithium', 76], ['Mg', 2, 'magnesium', 72], ['Ca', 2, 'calcium', 100], ['Ba', 2, 'barium', 135], ['Al', 3, 'aluminum', 54], ['NH4', 1, 'ammonium', 148, 1]];
  var ANS = [['Cl', -1, 'chloride', 181], ['F', -1, 'fluoride', 133], ['Br', -1, 'bromide', 196], ['O', -2, 'oxide', 140], ['S', -2, 'sulfide', 184], ['N', -3, 'nitride', 146],
    ['OH', -1, 'hydroxide', 137, 1], ['NO3', -1, 'nitrate', 179, 1], ['SO4', -2, 'sulfate', 230, 1], ['CO3', -2, 'carbonate', 178, 1], ['PO4', -3, 'phosphate', 238, 1]];
  var ci = 3, ai = 0, np = 0, nn = 0, raf = 0, tilt = 0, grow = 0, simp = false;
  var BAD = { 'NH4 O': 1, 'NH4 N': 1, 'Al CO3': 1 };
  function bad() { return BAD[CATS[ci][0] + ' ' + ANS[ai][0]]; }
  function cat() { return CATS[ci]; } function an() { return ANS[ai]; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function qtxt(q) { return C.chargeTxt(q); }
  function ionLabel(x) { return C.fmt(x[0]) + '<tspan dy="-8" font-size="0.6em">' + qtxt(x[1]) + '</tspan>'; }
  function rr(x) { return 9 + x[3] * 0.075; }
  function ball(x, cx, cy, s) {
    var r = rr(x) * (s || 1), pos = x[1] > 0;
    return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + (pos ? RED : BLUE) + '" stroke="' + (pos ? '#fecaca' : '#bfdbfe') + '" stroke-width="1.5"/><text x="' + cx.toFixed(1) + '" y="' + (cy + 4).toFixed(1) + '" text-anchor="middle" font-size="' + Math.max(8, r * 0.62).toFixed(1) + '" font-weight="900" fill="#fff">' + x[0].replace(/(\d)/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }) + '</text>';
  }
  function formula() {
    var g = gcd(np, nn), a = np / g, b = nn / g, c = cat(), x = an();
    function part(sym, n, poly) { return n > 1 ? (poly ? '(' + C.fmt(sym) + ')<sub>' + n + '</sub>' : C.fmt(sym) + '<sub>' + n + '</sub>') : C.fmt(sym); }
    return part(c[0], a, c[4]) + part(x[0], b, x[4]);
  }
  /* the seesaw */
  function seesaw() {
    var c = cat(), x = an(), plus = np * c[1], minus = nn * -x[1], diff = plus - minus, h = '', px = 300, py = 210, L = 200;
    var ang = tilt * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang);
    function P(d, up) { return [px + d * ca - up * sa, py + d * sa + up * ca]; }
    var bal = np > 0 && diff === 0;
    h += '<path d="M' + (px - 26) + ' 290 L' + px + ' ' + (py + 6) + ' L' + (px + 26) + ' 290Z" fill="#475569"/>';
    var a = P(-L, 0), b = P(L, 0);
    h += '<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + (bal ? '#22c55e' : '#94a3b8') + '" stroke-width="8" stroke-linecap="round"/>';
    /* pans: + on the left, − on the right; ions stacked on them */
    [[-1, np, c], [1, nn, x]].forEach(function (sd) {
      var base = P(sd[0] * (L - 70), 0), n = sd[1], ion = sd[2], r = rr(ion), per = Math.max(1, Math.floor(120 / (2 * r + 3)));
      h += '<line x1="' + (base[0] - 66).toFixed(1) + '" y1="' + (base[1] - 6).toFixed(1) + '" x2="' + (base[0] + 66).toFixed(1) + '" y2="' + (base[1] - 6).toFixed(1) + '" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round" transform="rotate(' + tilt.toFixed(2) + ' ' + base[0].toFixed(1) + ' ' + (base[1] - 6).toFixed(1) + ')"/>';
      for (var i = 0; i < n; i++) {
        var row = Math.floor(i / per), col = i % per, inRow = Math.min(per, n - row * per), off = (col - (inRow - 1) / 2) * (2 * r + 3);
        var q = P(sd[0] * (L - 70) + off, -(10 + r + row * (2 * r + 2)));
        h += '<g data-rm="' + (sd[0] < 0 ? 'p' : 'n') + '" style="cursor:pointer">' + ball(ion, q[0], q[1]) + '</g>';
      }
      var lab = P(sd[0] * (L - 70), 26);
      h += '<text x="' + lab[0].toFixed(1) + '" y="' + (lab[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="15" font-weight="900" fill="' + (sd[0] < 0 ? '#f87171' : '#60a5fa') + '">' + (sd[0] < 0 ? '+' + plus : '−' + minus) + '</text>';
    });
    h += '<text x="' + px + '" y="26" text-anchor="middle" font-size="15" font-weight="900" fill="' + (bal ? '#86efac' : '#a4aaca') + '">' + (np + nn === 0 ? 'Add ions to the pans' : bal ? 'Balanced: total charge 0 ✓' : 'Total charge: ' + (diff > 0 ? '+' + diff : '−' + (-diff))) + '</text>';
    return '<svg viewBox="40 0 520 300" role="img" aria-label="charge seesaw">' + h + '</svg>';
  }
  /* a simplified 2D slice of the crystal, filled one formula unit at a time */
  function crystal(f) {
    var c = cat(), x = an(), g = gcd(np, nn), a = np / g, b = nn / g, h = '', cols = 10, rows = 6, cell = 40, seq = [];
    var units = Math.floor(cols * rows / (a + b)), shown = Math.floor(units * f);
    /* place ions so neighbors are mostly opposite: checkerboard of + and − sites, extra sites of the bigger count fill the rest */
    var sites = []; for (var r = 0; r < rows; r++) for (var k = 0; k < cols; k++) sites.push([k, r, (k + r) % 2]);
    var posS, negS, black = sites.filter(function (s) { return s[2] === 0; }), white = sites.filter(function (s) { return s[2] === 1; });
    if (a === b) { posS = black; negS = white; }
    else {   /* the ion there is less of sits only on "black" squares, spread out evenly, so it only touches the other ion */
      var minP = a < b, mFrac = Math.min(a, b) / (a + b), m = Math.round(sites.length * mFrac), mine = [], rest = white.slice();
      var ord = black.map(function (s, i) { return [s, (i * 0.6180339887 + 0.3) % 1]; }).sort(function (p, q) { return p[1] - q[1]; });
      ord.forEach(function (o2, i) { if (i < m) mine.push(o2[0]); else rest.push(o2[0]); });
      mine.sort(function (p, q) { return p[1] - q[1] || p[0] - q[0]; });
      rest.sort(function (p, q) { return p[1] - q[1] || p[0] - q[0]; });
      if (minP) { posS = mine; negS = rest; } else { negS = mine; posS = rest; }
    }
    var pi = 0, ni = 0;
    for (var u = 0; u < shown; u++) { for (var i = 0; i < a; i++) if (posS[pi]) seq.push([posS[pi++], c]); for (var j = 0; j < b; j++) if (negS[ni]) seq.push([negS[ni++], x]); }
    seq.forEach(function (it) { h += ball(it[1], 30 + it[0][0] * cell, 26 + it[0][1] * cell, 0.85); });
    return '<svg viewBox="0 0 430 260" role="img" aria-label="slice of the crystal">' + h + '</svg>';
  }
  var CSS = '<style>.xl svg{width:100%;height:auto;display:block}.xl .xs{max-width:620px;margin:0 auto;touch-action:none}.xtray{display:flex;gap:14px;justify-content:center;flex-wrap:wrap;margin:6px 0}.xtray button{border:2px solid;border-radius:12px;padding:10px 16px;font-size:20px;font-weight:900;cursor:pointer}.xtray .p{background:rgba(220,38,38,.18);border-color:#dc2626;color:#fecaca}.xtray .n{background:rgba(37,99,235,.2);border-color:#2563eb;color:#bfdbfe}.xtray small{display:block;font-size:11px;font-weight:600;opacity:.8}' +
    '.xmsg{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px;margin-top:8px;min-height:40px}.xmsg.good{border-color:#22c55e}.xf{font-size:40px;font-weight:900;text-align:center;margin:6px 0}.xf sub{font-size:.55em}.xsel{font-size:15px;padding:6px 8px;border-radius:8px;background:var(--card2);color:inherit;border:1px solid var(--line)}</style>';
  C.LAB_XTAL = {
    id: 'xtallab', title: 'Crystal Builder', icon: '🧊', unit: [7], lab: true,
    blurb: 'Put + ions and − ions on the charge seesaw until it balances. That ratio is the formula. Then grow the crystal.',
    page: function (stage) {
      cancelAnimationFrame(raf); np = 0; nn = 0; tilt = 0; grow = 0; simp = false;
      var copt = CATS.map(function (x, i) { return '<option value="' + i + '">' + x[2] + ' (' + x[0].replace(/(\d)/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }) + ' ' + qtxt(x[1]) + ')</option>'; }).join('');
      var aopt = ANS.map(function (x, i) { return '<option value="' + i + '">' + (x[4] ? '⚡ ' : '') + x[2] + ' (' + x[0].replace(/(\d)/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }) + ' ' + qtxt(x[1]) + ')</option>'; }).join('');
      stage.innerHTML = CSS + '<div class="card xl"><div class="levelhead"><a class="back" href="#/unit/7">↩ Return to Unit 7</a><h2>🧊 Crystal Builder</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips"><label>+ ion: <select class="xsel" id="xC">' + copt + '</select></label><label>− ion: <select class="xsel" id="xA">' + aopt + '</select></label><button class="chipbtn" id="xR">🎲 Surprise me</button></div>' +
        '<div class="xtray" id="xT"></div><div class="xs" id="xS"></div><div class="xmsg" id="xM" aria-live="polite"></div><div id="xOut"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: ionic formulas</summary><ul><li>An ionic compound has <b>zero total charge</b>: the + charges and − charges must be equal.</li><li>Use the <b>smallest</b> whole-number ratio: Mg₂O₂ → MgO.</li><li>Shortcut (crisscross): the number of one charge becomes the little number of the other ion. Al³⁺ + O²⁻ → Al₂O₃. Then simplify if you can.</li><li>Two or more polyatomic ions go in parentheses: Ca(NO₃)₂, (NH₄)₃PO₄.</li><li>Name: + ion first, then − ion (nonmetal ions end in -ide). No di- or tri- in ionic names.</li><li>The crystal is a repeating pattern of the formula unit, with + ions next to − ions.</li></ul></details>';
      var S = stage.querySelector('#xS'), M = stage.querySelector('#xM'), O = stage.querySelector('#xOut'), T = stage.querySelector('#xT'), sc = stage.querySelector('#xC'), sa = stage.querySelector('#xA');
      sc.value = ci; sa.value = ai;
      sc.onchange = function () { ci = +sc.value; fresh(); }; sa.onchange = function () { ai = +sa.value; fresh(); };
      stage.querySelector('#xR').onclick = function () { do { ci = Math.floor(Math.random() * CATS.length); ai = Math.floor(Math.random() * ANS.length); } while (bad()); sc.value = ci; sa.value = ai; fresh(); };
      function fresh() { np = 0; nn = 0; grow = 0; simp = false; O.innerHTML = ''; if (bad()) { T.innerHTML = ''; S.innerHTML = ''; msg('🚫 ' + cat()[2] + ' and ' + an()[2] + ' don’t make a stable compound you can put in a jar, so chemists don’t use this one. Pick a different pair.'); return; } tray(); paint(); }
      function tray() {
        var c = cat(), x = an();
        T.innerHTML = '<button class="p" data-a="p">➕ ' + C.fmt(c[0]) + '<sup>' + qtxt(c[1]) + '</sup><small>tap to add to the + pan</small></button><button class="n" data-a="n">➕ ' + C.fmt(x[0]) + '<sup>' + qtxt(x[1]) + '</sup><small>tap to add to the − pan</small></button>';
        T.querySelectorAll('button').forEach(function (b) {
          b.onclick = function () { add(b.dataset.a); };
        });
      }
      function add(k) { if (grow) return; if (k === 'p') { if (np >= 12) return msg('That is plenty on this side!'); np++; } else { if (nn >= 12) return msg('That is plenty on this side!'); nn++; } simp = false; O.innerHTML = ''; paint(); }
      function msg(t, good) { M.innerHTML = t; M.classList.toggle('good', !!good); }
      function paint() {
        var c = cat(), x = an(), plus = np * c[1], minus = nn * -x[1], diff = plus - minus;
        var target = Math.max(-14, Math.min(14, -diff * 3));
        (function ease() { if (!S.isConnected) return; tilt += (target - tilt) * 0.2; S.innerHTML = seesaw(); S.querySelectorAll('[data-rm]').forEach(function (g) { g.onclick = function () { if (grow) return; if (g.dataset.rm === 'p') np--; else nn--; O.innerHTML = ''; paint(); }; }); if (Math.abs(target - tilt) > 0.05) { cancelAnimationFrame(raf); raf = requestAnimationFrame(ease); } })();
        if (!np && !nn) return msg('Each ' + C.fmt(c[0]) + ' is <b style="color:#f87171">' + qtxt(c[1]) + '</b>. Each ' + C.fmt(x[0]) + ' is <b style="color:#60a5fa">' + qtxt(x[1]) + '</b>. Add ions until the seesaw is level. (Tap an ion on a pan to take it off.)');
        if (diff !== 0 || !np || !nn) return msg(diff > 0 ? 'Too much <b style="color:#f87171">+</b> charge (+' + plus + ' vs −' + minus + '). Add more ' + C.fmt(x[0]) + ' or take off some ' + C.fmt(c[0]) + '.' : 'Too much <b style="color:#60a5fa">−</b> charge (+' + plus + ' vs −' + minus + '). Add more ' + C.fmt(c[0]) + ' or take off some ' + C.fmt(x[0]) + '.');
        var g = gcd(np, nn);
        if (g > 1) { msg('⚖️ Balanced! +' + plus + ' and −' + minus + '. But you used ' + np + ' and ' + nn + ': both can be divided by ' + g + '. Chemists use the <b>smallest</b> ratio. <button class="btn small" id="xSimp">÷ ' + g + ' Simplify</button>'); stage.querySelector('#xSimp').onclick = function () { np /= g; nn /= g; paint(); }; return; }
        var f = formula(), nm = c[2] + ' ' + x[2];
        msg('🎉 <b>Balanced with the smallest ratio:</b> ' + np + ' ' + C.fmt(c[0]) + ' (' + np + ' × +' + c[1] + ' = +' + plus + ') and ' + nn + ' ' + C.fmt(x[0]) + ' (' + nn + ' × −' + (-x[1]) + ' = −' + minus + ').', true);
        O.innerHTML = '<div class="xf">' + f + '</div><div style="text-align:center;font-size:20px;font-weight:800">' + nm + '</div>' +
          (c[4] && np > 1 || x[4] && nn > 1 ? '<p style="text-align:center;color:#a4aaca;margin:4px 0">The parentheses keep the polyatomic ion together: the little number counts the whole ion.</p>' : '') +
          '<div class="actions"><button class="btn primary" id="xG">🧊 Grow the crystal</button></div><div id="xCr" style="max-width:520px;margin:0 auto"></div>';
        stage.querySelector('#xG').onclick = function () {
          var box = stage.querySelector('#xCr'), t0 = performance.now(); grow = 1; this.disabled = true;
          (function step(t) { if (!box.isConnected) { grow = 0; return; } var f2 = Math.min(1, (t - t0) / 3500); box.innerHTML = crystal(f2); if (f2 < 1) requestAnimationFrame(step); else { grow = 0; box.insertAdjacentHTML('beforeend', '<p style="text-align:center;color:#a4aaca;margin:4px 0">A flat slice of the crystal (simplified). ' + (np === nn ? 'Every + ion touches only − ions, and every − ion touches only + ions. ' : 'Each ' + (np < nn ? cat()[0] : an()[0]) + ' ion touches only ' + (np < nn ? an()[0] : cat()[0]) + ' ions. ') + 'The whole crystal keeps the ' + np + ' : ' + nn + ' ratio, so it stays neutral.</p>'); C.confetti(); } })(t0);
        };
      }
      tray(); paint();
    }
  };
  C._xl = { set: function (c, a, p, n) { ci = c; ai = a; np = p; nn = n; }, formula: formula, CATS: CATS, ANS: ANS };
})();
