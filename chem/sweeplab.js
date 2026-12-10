/* asl.cool/chem: Trend Sweep, a hands-on lab (Unit 4.3). A main-group periodic table (groups 1, 2, 13–18, periods 1–6)
   colored as a heat map for atom size, electronegativity or ionization energy. Students slide a finger or mouse across it:
   the atom under the pointer is drawn to its real size (rings = period, blue valence electrons, red +Z nucleus) with
   the value on a meter, and every element they pass is added to a trail graph, so a sweep across a row or down a column
   draws the trend as a line. "Sweep a row / column" buttons animate a sweep and then ask what they saw.
   Real data: radii in pm (same values as Trend Ranker), first ionization energies in kJ/mol, Pauling EN from C.PT. */
(function () {
  'use strict';
  var C = window.Chem;
  var COLS = [1, 2, 13, 14, 15, 16, 17, 18];
  var RAD = { H: 37, He: 31, Li: 152, Be: 112, B: 85, C: 77, N: 75, O: 73, F: 71, Ne: 69, Na: 186, Mg: 160, Al: 143, Si: 118, P: 110, S: 103, Cl: 99, Ar: 97,
    K: 227, Ca: 197, Ga: 135, Ge: 122, As: 120, Se: 117, Br: 114, Kr: 110, Rb: 248, Sr: 215, In: 167, Sn: 140, Sb: 140, Te: 143, I: 133, Xe: 130,
    Cs: 265, Ba: 222, Tl: 170, Pb: 175, Bi: 155, Po: 167, At: 140, Rn: 145 };
  var IE = { H: 1312, He: 2372, Li: 520, Be: 900, B: 801, C: 1086, N: 1402, O: 1314, F: 1681, Ne: 2081, Na: 496, Mg: 738, Al: 578, Si: 787, P: 1012, S: 1000, Cl: 1251, Ar: 1521,
    K: 419, Ca: 590, Ga: 579, Ge: 762, As: 947, Se: 941, Br: 1140, Kr: 1351, Rb: 403, Sr: 550, In: 558, Sn: 709, Sb: 834, Te: 869, I: 1008, Xe: 1170,
    Cs: 376, Ba: 503, Tl: 589, Pb: 716, Bi: 703, Po: 812, At: 899, Rn: 1037 };
  var TR = {
    rad: { n: 'Atom size', unit: 'pm', icon: '⚪', lo: 25, hi: 270, val: function (e) { return RAD[e.s]; }, across: 'smaller', down: 'bigger',
      whyA: 'Across a row, every atom has the <b>same number of rings</b> but <b>more protons</b>. The stronger + nucleus pulls the electrons in, so atoms get <b>smaller</b>.',
      whyD: 'Down a column, each atom has <b>one more ring</b> of electrons, so atoms get <b>bigger</b>.' },
    en: { n: 'Electronegativity', unit: '', icon: '🧲', lo: 0.7, hi: 4.0, val: function (e) { return e.g === 18 ? null : e.en; }, across: 'bigger', down: 'smaller',
      whyA: 'Across a row, more protons and smaller atoms pull <b>harder</b> on shared electrons, so electronegativity <b>goes up</b>. (Noble gases don’t share, so they have no value.)',
      whyD: 'Down a column, the outer electrons are <b>farther away</b> and blocked by inner rings, so the pull is <b>weaker</b>.' },
    ie: { n: 'Ionization energy', unit: 'kJ/mol', icon: '⚡', lo: 350, hi: 2400, val: function (e) { return IE[e.s]; }, across: 'bigger', down: 'smaller',
      whyA: 'Across a row, more protons hold the electrons <b>tighter</b>, so it takes <b>more energy</b> to pull one off.',
      whyD: 'Down a column, the outer electron is <b>farther from the nucleus</b>, so it is <b>easier</b> (less energy) to pull off.' }
  };
  var CW = 46, CH = 40, TX = 8, TY = 22;
  function cells() { return C.PT.filter(function (e) { return e.per <= 6 && COLS.indexOf(e.g) >= 0; }); }
  function cx(e) { return TX + COLS.indexOf(e.g) * CW; }
  function cy(e) { return TY + (e.per - 1) * CH; }
  function heat(f) { /* low = deep blue, high = hot yellow */
    var a = [[37, 52, 148], [124, 58, 237], [219, 39, 119], [245, 158, 11], [253, 230, 138]], t = Math.max(0, Math.min(0.999, f)) * 4, i = Math.floor(t), u = t - i, p = a[i], q = a[i + 1];
    return 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(p[k] + (q[k] - p[k]) * u); }).join(',') + ')';
  }
  function fmt(tr, v) { return v == null ? '—' : tr === 'en' ? v.toFixed(2) : String(v); }
  var CSS = '<style>.swl{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:12px;align-items:start}@media (max-width:760px){.swl{grid-template-columns:1fr}}.swl svg{width:100%;height:auto;display:block}#swT svg{touch-action:none;cursor:crosshair}' +
    '.swq{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px;margin-top:10px}.swq .chips{margin-top:6px}.swq.good{border-color:#22c55e}</style>';
  var tr = 'rad', trail = [], color = true, sweepIx = { row: 0, col: 0 }, busy = false, cur = null;
  var ROWS = [3, 2, 4, 5], COLSW = [1, 17, 2, 16];
  C.LAB_SWEEP = {
    id: 'sweeplab', title: 'Trend Sweep', icon: '🌈', unit: [4], lab: true,
    blurb: 'Slide across the periodic table and watch atom size, electronegativity and ionization energy change. Your path draws the trend as a graph.',
    page: function (stage) {
      trail = []; cur = C.ptBy.Na; busy = false;
      stage.innerHTML = CSS + '<div class="card"><div class="levelhead"><a class="back" href="#/unit/4">↩ Return to Unit 4</a><h2>🌈 Trend Sweep</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="swTr">' + Object.keys(TR).map(function (k) { return '<button class="chipbtn" data-v="' + k + '">' + TR[k].icon + ' ' + TR[k].n + '</button>'; }).join('') + '</div>' +
        '<div class="chips" style="margin-top:6px"><button class="chipbtn" id="swRow">▶ Sweep across a row</button><button class="chipbtn" id="swCol">▶ Sweep down a column</button><button class="chipbtn" id="swClr">🧹 Clear my path</button><label class="chipbtn" style="cursor:pointer"><input type="checkbox" id="swCo" checked> Show the colors</label></div>' +
        '<div class="swl" style="margin-top:10px"><div id="swT"></div><div id="swA"></div></div><div id="swG" style="margin-top:8px"></div><div id="swQ" aria-live="polite"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: periodic trends</summary><ul><li><b>Atom size</b>: smaller → across a row, bigger ↓ down a column.</li><li><b>Electronegativity</b> (pull on shared electrons): bigger → across, smaller ↓ down. Fluorine is the strongest.</li><li><b>Ionization energy</b> (energy to pull off an electron): bigger → across, smaller ↓ down.</li><li>Why? Across a row: more protons, same rings. Down a column: one more ring each time.</li><li>Real data have a few small bumps (like B and Al, or N and O). The big pattern still wins.</li></ul></details>';
      var T = stage.querySelector('#swT'), A = stage.querySelector('#swA'), G = stage.querySelector('#swG'), Q = stage.querySelector('#swQ');
      stage.querySelectorAll('#swTr .chipbtn').forEach(function (b) { b.onclick = function () { if (busy) return; tr = b.dataset.v; trail = []; Q.innerHTML = ''; all(); }; });
      stage.querySelector('#swCo').onchange = function () { color = this.checked; table(); };
      stage.querySelector('#swClr').onclick = function () { if (busy) return; trail = []; Q.innerHTML = ''; all(); };
      stage.querySelector('#swRow').onclick = function () { sweep('row'); };
      stage.querySelector('#swCol').onclick = function () { sweep('col'); };
      function table() {
        var t = TR[tr], h = '';
        COLS.forEach(function (g, i) { h += '<text x="' + (TX + i * CW + CW / 2) + '" y="14" text-anchor="middle" font-size="10" fill="#a4aaca">' + g + '</text>'; });
        for (var p = 1; p <= 6; p++) h += '<text x="2" y="' + (TY + (p - 1) * CH + CH / 2 + 4) + '" font-size="10" fill="#a4aaca">' + p + '</text>';
        cells().forEach(function (e) {
          var v = t.val(e), f = v == null ? null : (v - t.lo) / (t.hi - t.lo), on = cur && cur.s === e.s, inT = trail.indexOf(e.s) >= 0;
          h += '<g data-s="' + e.s + '"><rect x="' + (cx(e) + 1.5) + '" y="' + (cy(e) + 1.5) + '" width="' + (CW - 3) + '" height="' + (CH - 3) + '" rx="5" fill="' + (f == null ? '#2a2f57' : color ? heat(f) : '#2a2f57') + '" stroke="' + (on ? '#fff' : inT ? '#eef0fa' : 'none') + '" stroke-width="' + (on ? 3 : 1.5) + '"/>' +
            '<text x="' + (cx(e) + CW / 2) + '" y="' + (cy(e) + 17) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + (color && f != null && f > 0.55 ? '#1c1400' : '#fff') + '">' + e.s + '</text>' +
            '<text x="' + (cx(e) + CW / 2) + '" y="' + (cy(e) + 31) + '" text-anchor="middle" font-size="9" font-weight="700" fill="' + (color && f != null && f > 0.55 ? '#3b2a00' : '#cbd5e1') + '">' + fmt(tr, v) + '</text></g>';
        });
        if (color) { h += '<defs><linearGradient id="swGr">' + [0, 0.25, 0.5, 0.75, 1].map(function (o) { return '<stop offset="' + o + '" stop-color="' + heat(o) + '"/>'; }).join('') + '</linearGradient></defs><rect x="' + TX + '" y="' + (TY + 6 * CH + 8) + '" width="' + 8 * CW + '" height="9" rx="4" fill="url(#swGr)"/><text x="' + TX + '" y="' + (TY + 6 * CH + 30) + '" font-size="10" fill="#a4aaca">low</text><text x="' + (TX + 8 * CW) + '" y="' + (TY + 6 * CH + 30) + '" text-anchor="end" font-size="10" fill="#a4aaca">high</text>'; }
        h += '<text x="' + (TX + 4 * CW) + '" y="' + (TY + 6 * CH + 30) + '" text-anchor="middle" font-size="10.5" fill="#f5c537">slide across me</text>';
        T.innerHTML = '<svg viewBox="0 0 ' + (TX + 8 * CW + 4) + ' ' + (TY + 6 * CH + 36) + '" role="img" aria-label="main-group periodic table heat map">' + h + '</svg>';
      }
      function atomView() {
        var e = cur, t = TR[tr], v = t.val(e), R = RAD[e.s] * 0.36, c = 100, h = "", val = e.g <= 2 ? e.g : e.g - 10, nr = Math.min(9, R * 0.5);
        for (var j = 1; j <= e.per; j++) { var r = nr + (R - nr) * j / e.per, out = j === e.per; h += '<circle cx="' + c + '" cy="' + c + '" r="' + r.toFixed(1) + '" fill="' + (out ? 'rgba(245,197,55,.08)' : 'none') + '" stroke="' + (out ? '#f5c537' : '#7d84b0') + '" stroke-width="' + (out ? 2.2 : 1) + '" stroke-dasharray="3 3"/>'; }
        if (e.s === 'He') val = 2;
        for (var q = 0; q < val; q++) { var a = -Math.PI / 2 + 2 * Math.PI * q / val; h += '<circle cx="' + (c + Math.cos(a) * R).toFixed(1) + '" cy="' + (c + Math.sin(a) * R).toFixed(1) + '" r="4.5" fill="#2563eb" stroke="#bfdbfe"/>'; }
        if (tr === 'en' && v != null) for (q = 0; q < 4; q++) { var b = Math.PI / 4 + q * Math.PI / 2, x1 = c + Math.cos(b) * (R + 22), y1 = c + Math.sin(b) * (R + 22), x2 = c + Math.cos(b) * (R + 6), y2 = c + Math.sin(b) * (R + 6); h += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#f472b6" stroke-width="' + (v * 1.4).toFixed(1) + '" marker-end="url(#swAr)" opacity=".9"/>'; }
        if (tr === 'ie' && v != null) { var a2 = -Math.PI / 4, ex = c + Math.cos(a2) * R, ey = c + Math.sin(a2) * R; h += '<line x1="' + ex.toFixed(1) + '" y1="' + ey.toFixed(1) + '" x2="' + (ex + 26).toFixed(1) + '" y2="' + (ey - 26).toFixed(1) + '" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#swAr2)"/>'; }
        h += '<circle cx="' + c + '" cy="' + c + '" r="' + nr.toFixed(1) + '" fill="#dc2626"/><text x="' + c + '" y="' + (c + 3.5) + '" text-anchor="middle" font-size="' + Math.min(8.5, nr * 0.95).toFixed(1) + '" font-weight="900" fill="#fff">+' + e.z + '</text>';
        h += '<defs><marker id="swAr" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#f472b6"/></marker><marker id="swAr2" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill="#fbbf24"/></marker></defs>';
        var f = v == null ? 0 : (v - t.lo) / (t.hi - t.lo);
        A.innerHTML = '<div style="text-align:center"><b style="font-size:20px">' + e.n + ' (' + e.s + ')</b><div style="color:#a4aaca;font-size:13px">period ' + e.per + ' → ' + e.per + ' ring' + (e.per > 1 ? 's' : '') + ' · group ' + e.g + ' · ' + e.z + ' protons</div></div>' +
          '<svg viewBox="0 0 200 200" style="max-width:240px;margin:0 auto" role="img" aria-label="' + e.n + ' drawn to its real size">' + h + '</svg>' +
          '<div style="text-align:center;font-weight:800">' + t.icon + ' ' + t.n + ': <span style="font-size:20px">' + fmt(tr, v) + '</span> ' + (v == null ? '<small>(noble gases don’t share electrons)</small>' : t.unit) + '</div>' +
          '<div style="height:12px;background:var(--card2);border-radius:6px;margin:6px 4px;overflow:hidden"><div style="height:100%;width:' + (Math.max(0, Math.min(1, f)) * 100).toFixed(0) + '%;background:' + heat(f) + ';transition:width .25s"></div></div>' +
          '<div style="text-align:center;font-size:12px;color:#a4aaca">The atom is drawn to its real size' + (tr === 'en' ? '; pink arrows = pull on shared electrons' : tr === 'ie' ? '; the yellow arrow = pulling an electron off' : '') + '.</div>';
      }
      function graph() {
        var t = TR[tr], W = 560, H = 160, L = 52, pts = trail.map(function (s, i) { return [i, t.val(C.ptBy[s]), s]; }), n = Math.max(pts.length, 2), h = '';
        var gx = function (i) { return L + (W - L - 14) * (pts.length < 2 ? 0.5 : i / (pts.length - 1)); }, vs = pts.map(function (p) { return p[1]; }).filter(function (v) { return v != null; }), y0 = vs.length ? Math.min.apply(null, vs) : t.lo, y1 = vs.length ? Math.max.apply(null, vs) : t.hi, need = (t.hi - t.lo) * 0.05;
        if (y1 - y0 < need) { var mid = (y0 + y1) / 2; y0 = mid - need / 2; y1 = mid + need / 2; }
        var pad = (y1 - y0) * 0.12; y0 -= pad; y1 += pad;
        var gy = function (v) { return 24 + (H - 54) * (1 - (v - y0) / (y1 - y0)); };
        h += '<line x1="' + L + '" y1="14" x2="' + L + '" y2="' + (H - 26) + '" stroke="#a4aaca"/><line x1="' + L + '" y1="' + (H - 26) + '" x2="' + (W - 8) + '" y2="' + (H - 26) + '" stroke="#a4aaca"/>' +
          '<text transform="translate(11 ' + (H / 2 - 10) + ') rotate(-90)" text-anchor="middle" font-size="10" fill="#a4aaca">' + t.n + '</text><text x="' + ((L + W) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="#a4aaca">the elements in the order you slid over them →</text>';
        if (vs.length) [y1 - pad, y0 + pad].forEach(function (v) { h += '<text x="' + (L - 4) + '" y="' + (gy(v) + 4).toFixed(1) + '" text-anchor="end" font-size="9.5" fill="#a4aaca">' + fmt(tr, tr === 'en' ? v : Math.round(v)) + '</text><line x1="' + L + '" y1="' + gy(v).toFixed(1) + '" x2="' + (W - 8) + '" y2="' + gy(v).toFixed(1) + '" stroke="#2a3060" stroke-dasharray="3 3"/>'; });
        if (!pts.length) h += '<text x="' + ((L + W) / 2) + '" y="' + (H / 2) + '" text-anchor="middle" font-size="13" fill="#f5c537">Slide across a row or down a column to draw your trend here.</text>';
        var seg = [];
        pts.forEach(function (p) { if (p[1] == null) { if (seg.length > 1) h += '<polyline points="' + seg.join(' ') + '" fill="none" stroke="#a685f2" stroke-width="2.5"/>'; seg = []; return; } seg.push(gx(p[0]).toFixed(1) + ',' + gy(p[1]).toFixed(1)); });
        if (seg.length > 1) h += '<polyline points="' + seg.join(' ') + '" fill="none" stroke="#a685f2" stroke-width="2.5"/>';
        pts.forEach(function (p) { if (p[1] == null) return; var x = gx(p[0]), y = gy(p[1]); h += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="' + heat((p[1] - t.lo) / (t.hi - t.lo)) + '" stroke="#fff"/><text x="' + x.toFixed(1) + '" y="' + (y - 9).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#eef0fa">' + p[2] + '</text>'; });
        G.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="trail graph">' + h + '</svg>';
      }
      function all() { stage.querySelectorAll('#swTr .chipbtn').forEach(function (b) { b.classList.toggle('on', b.dataset.v === tr); }); table(); atomView(); graph(); }
      function visit(e, noFill) {
        if (!e || (cur && cur.s === e.s && trail[trail.length - 1] === e.s)) return;
        var pv = trail.length && C.ptBy[trail[trail.length - 1]];
        if (pv && !noFill && pv.s !== e.s) {   /* a fast slide skips cells: fill in the ones between, in order */
          var mid = [];
          if (pv.per === e.per) { var a = COLS.indexOf(pv.g), b = COLS.indexOf(e.g), d = b > a ? 1 : -1; for (var k = a + d; k !== b; k += d) mid.push(cells().filter(function (x) { return x.per === e.per && x.g === COLS[k]; })[0]); }
          else if (pv.g === e.g) { var d2 = e.per > pv.per ? 1 : -1; for (var pp = pv.per + d2; pp !== e.per; pp += d2) mid.push(cells().filter(function (x) { return x.g === e.g && x.per === pp; })[0]); }
          mid.forEach(function (x) { if (x) { trail.push(x.s); } });
        }
        cur = e; if (trail[trail.length - 1] !== e.s) { trail.push(e.s); while (trail.length > 14) trail.shift(); } table(); atomView(); graph(); }
      function at(ev) { var s = T.querySelector('svg').getBoundingClientRect(), W = TX + 8 * CW + 4, x = (ev.clientX - s.left) / s.width * W, y = (ev.clientY - s.top) / s.height * (TY + 6 * CH + 36); var col = Math.floor((x - TX) / CW), per = Math.floor((y - TY) / CH) + 1; if (col < 0 || col > 7 || per < 1 || per > 6) return null; return cells().filter(function (e) { return e.per === per && e.g === COLS[col]; })[0] || null; }
      var down = false;
      T.addEventListener('pointerdown', function (ev) { if (busy) return; down = true; Q.innerHTML = ''; try { T.setPointerCapture(ev.pointerId); } catch (er) {} visit(at(ev)); });
      T.addEventListener('pointermove', function (ev) { if (busy) return; if (down || ev.pointerType === 'mouse') visit(at(ev)); });
      T.addEventListener('pointerup', function () { down = false; });
      function sweep(kind) {
        if (busy) return; busy = true; trail = []; Q.innerHTML = '';
        var list, label;
        if (kind === 'row') { var p = ROWS[sweepIx.row++ % ROWS.length]; list = cells().filter(function (e) { return e.per === p; }).sort(function (a, b) { return a.g - b.g; }); label = 'across row ' + p + ' (' + list[0].s + ' → ' + list[list.length - 1].s + ')'; }
        else { var g = COLSW[sweepIx.col++ % COLSW.length]; list = cells().filter(function (e) { return e.g === g && e.per >= 2; }).sort(function (a, b) { return a.per - b.per; }); label = 'down group ' + g + ' (' + list[0].s + ' → ' + list[list.length - 1].s + ')'; }
        if (tr === 'en') list = list.filter(function (e) { return e.g !== 18; });
        var i = 0;
        (function step() {
          if (!T.isConnected) { busy = false; return; }
          if (i < list.length) { visit(list[i++]); setTimeout(step, 550); return; }
          busy = false; ask(kind, label);
        })();
      }
      function ask(kind, label) {
        var t = TR[tr], right = kind === 'row' ? t.across : t.down, opts = ['bigger', 'smaller', 'stayed about the same'];
        Q.innerHTML = '<div class="swq"><b>What did you see?</b> Going ' + label + ', the ' + t.n.toLowerCase() + ' got…<div class="chips">' + opts.map(function (o) { return '<button class="chipbtn" data-v="' + o + '">' + o + '</button>'; }).join('') + '</div><div class="swf"></div></div>';
        Q.querySelectorAll('.chipbtn').forEach(function (b) {
          b.onclick = function () {
            var ok = b.dataset.v === right, box = Q.querySelector('.swq');
            box.classList.toggle('good', ok);
            Q.querySelector('.swf').innerHTML = (ok ? '✅ <b>Yes, ' + right + '!</b> ' : '🔁 Look at your graph again: the line goes ' + (right === 'bigger' ? 'up' : 'down') + ', so it got <b>' + right + '</b>. ') + (kind === 'row' ? t.whyA : t.whyD);
          };
        });
      }
      all();
    }
  };
  C._sw = { RAD: RAD, IE: IE };
})();
