/* asl.cool/chem: Molecule Reactor, a hands-on lab (Unit 8: balancing). Pick a reaction, tap to put whole reactant
   molecules into the reactor, press ⚡ React. The molecules shake, break into atoms, and the atoms regroup into as many
   product molecules as they can make; atoms with no partner are LEFT OVER (the lesson: balanced = nothing left over).
   The site writes the equation from what happened and says when it is the smallest balanced set. Different from
   Balance It! (number spinners): here the coefficients are discovered by building. Atoms never appear or vanish. */
(function () {
  'use strict';
  var C = window.Chem;
  var RX = [['Water', 'H2 + O2 -> H2O'], ['Ammonia', 'N2 + H2 -> NH3'], ['Burning methane', 'CH4 + O2 -> CO2 + H2O'], ['Table salt', 'Na + Cl2 -> NaCl'],
    ['Magnesium burns', 'Mg + O2 -> MgO'], ['Splitting water', 'H2O -> H2 + O2'], ['Zinc in acid', 'Zn + HCl -> ZnCl2 + H2'], ['Rust', 'Fe + O2 -> Fe2O3']];
  var ri = 0, eq, n = [], raf = 0, phase = 'build', result = null, atomsA = [], t0 = 0;
  function setRx() { eq = C.parseEquation(RX[ri][1]); n = eq.comps.filter(function (c) { return !c.side; }).map(function () { return 0; }); phase = 'build'; result = null; }
  function reac() { return eq.comps.filter(function (c) { return !c.side; }); }
  function prod() { return eq.comps.filter(function (c) { return c.side; }); }
  function avail() { var a = {}; reac().forEach(function (c, i) { c.order.forEach(function (e) { a[e] = (a[e] || 0) + c.atoms[e] * n[i]; }); }); return a; }
  /* the most product molecules the atoms can make (most atoms used); small search */
  function best() {
    var A = avail(), P = prod(), top = null;
    (function go(i, cnt) {
      if (i === P.length) {
        var used = {}, tot = 0, ok = true;
        P.forEach(function (c, k) { c.order.forEach(function (e) { used[e] = (used[e] || 0) + c.atoms[e] * cnt[k]; }); });
        Object.keys(used).forEach(function (e) { if (used[e] > (A[e] || 0)) ok = false; tot += used[e]; });
        if (ok && (!top || tot > top.tot || (tot === top.tot && cnt.reduce(function (s, x) { return s + x; }, 0) < top.cnt.reduce(function (s, x) { return s + x; }, 0)))) top = { tot: tot, cnt: cnt.slice(), used: used };
        return;
      }
      for (var k = 0; k <= 16; k++) { cnt[i] = k; go(i + 1, cnt); }
    })(0, []);
    var left = {}; Object.keys(A).forEach(function (e) { var l = A[e] - (top.used[e] || 0); if (l) left[e] = l; });
    return { cnt: top.cnt, left: left };
  }
  /* atom layout for one molecule centered at (x, y) */
  function shape(c, x, y) {
    var list = []; c.order.forEach(function (e) { for (var k = 0; k < c.atoms[e]; k++) list.push(e); });
    if (list.length === 1) return [[list[0], x, y]];
    if (list.length === 2) return [[list[0], x - 12, y], [list[1], x + 12, y]];
    var ci = list.findIndex(function (e) { return e !== 'H' && list.filter(function (z) { return z === e; }).length === 1; }); if (ci < 0) {   /* no single center (Fe2O3): a zig-zag chain that alternates the elements, O–Fe–O–Fe–O */
      var by = {}; list.forEach(function (e) { (by[e] = by[e] || []).push(e); }); var ks = Object.keys(by).sort(function (p, q) { return by[q].length - by[p].length; }), ch = [];
      while (ch.length < list.length) ks.forEach(function (k) { if (by[k].length) ch.push(by[k].pop()); });
      return ch.map(function (e, i) { return [e, x + (i - (ch.length - 1) / 2) * 21, y + (i % 2 ? 9 : -9)]; });
    }
    var mid = list[ci], rest = list.filter(function (e, i) { return i !== ci; }), out = [[mid, x, y]], m = rest.length;
    rest.forEach(function (e, i) {
      var a = m === 2 && (mid === 'O' || mid === 'S') ? Math.PI / 2 + (i ? 0.95 : -0.95) : m === 2 ? Math.PI * i : -Math.PI / 2 + 2 * Math.PI * i / m;
      out.push([e, x + Math.cos(a) * 23, y + Math.sin(a) * 23]);
    });
    return out;
  }
  function slots(k, x0, x1, y0, y1) { var cols = Math.max(1, Math.ceil(Math.sqrt(k * (x1 - x0) / (y1 - y0)))), rows = Math.ceil(k / cols), out = []; for (var i = 0; i < k; i++) out.push([x0 + (x1 - x0) * ((i % cols) + 0.5) / cols, y0 + (y1 - y0) * (Math.floor(i / cols) + 0.5) / rows]); return out; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  /* build the atom list with start (reactant) and end (product or leftover) positions */
  function plan() {
    var R = reac(), P = prod(), b = best(), start = [], end = [], mols = 0;
    R.forEach(function (c, i) { mols += n[i]; });
    var sp = slots(mols, 40, 560, 40, 230), si = 0;
    R.forEach(function (c, i) { for (var k = 0; k < n[i]; k++) { var p = sp[si++]; shape(c, p[0], p[1]).forEach(function (a) { start.push({ e: a[0], x: a[1], y: a[2], mol: si }); }); } });
    var pm = b.cnt.reduce(function (s, x) { return s + x; }, 0), hasLeft = Object.keys(b.left).length, ep = slots(pm, 40, hasLeft ? 430 : 560, 40, 230), ei = 0;
    P.forEach(function (c, i) { for (var k = 0; k < b.cnt[i]; k++) { var p = ep[ei++]; shape(c, p[0], p[1]).forEach(function (a) { end.push({ e: a[0], x: a[1], y: a[2], mol: 'p' + ei }); }); } });
    var lk = 0; Object.keys(b.left).forEach(function (e) { for (var k = 0; k < b.left[e]; k++) { end.push({ e: e, x: 474 + (lk % 3) * 36, y: 72 + Math.floor(lk / 3) * 34, left: true }); lk++; } });
    /* match atoms of the same element */
    atomsA = [];
    var pool = {}; end.forEach(function (q) { (pool[q.e] = pool[q.e] || []).push(q); });
    start.forEach(function (s) { var q = pool[s.e].shift(); atomsA.push({ e: s.e, s: s, t: q, mid: [rnd(60, 540), rnd(50, 220)] }); });
    return b;
  }
  function r(e) { return e === 'H' ? 9 : 13.5; }
  function draw(f) {
    var h = '<rect x="10" y="10" width="580" height="250" rx="18" fill="#151833" stroke="#5d6390" stroke-width="2.5"/>';
    if (phase === 'build') {
      var R = reac(), mols = n.reduce(function (s, x) { return s + x; }, 0), sp = slots(mols, 40, 560, 40, 230), si = 0;
      if (!mols) h += '<text x="300" y="140" text-anchor="middle" font-size="15" fill="#a4aaca">Tap the buttons below to put molecules in the reactor.</text>';
      R.forEach(function (c, i) { for (var k = 0; k < n[i]; k++) { var p = sp[si++], at = shape(c, p[0], p[1]); h += bondsOf(at) + at.map(function (a) { return C.ball(a[0], a[1], a[2], r(a[0]), true); }).join(''); } });
      return svgw(h);
    }
    /* reacting: 0-.25 shake, .25-.55 fly apart, .55-1 regroup */
    var shake = f < 0.25 ? Math.sin(f * 120) * 3 : 0, mid = f >= 0.25 && f < 0.55, ease = function (u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; };
    if (f < 0.2) { var groups = {}; atomsA.forEach(function (a) { (groups[a.s.mol] = groups[a.s.mol] || []).push([a.e, a.s.x, a.s.y]); }); Object.keys(groups).forEach(function (g) { h += bondsOf(groups[g], 1 - f / 0.2); }); }
    if (f >= 0.97) { var pg = {}; atomsA.forEach(function (a) { if (!a.t.left) (pg[a.t.mol] = pg[a.t.mol] || []).push([a.e, a.t.x, a.t.y]); }); Object.keys(pg).forEach(function (g) { h += bondsOf(pg[g]); }); }
    if (result && Object.keys(result.left).length && f > 0.6) h += '<rect x="450" y="40" width="120" height="190" rx="12" fill="rgba(248,113,113,.1)" stroke="#f87171" stroke-dasharray="5 4"/><text x="510" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#fca5a5">left over</text>';
    atomsA.forEach(function (a, i) {
      var x, y;
      if (f < 0.25) { x = a.s.x + shake * (i % 2 ? 1 : -1); y = a.s.y + shake * (i % 3 ? -1 : 1); }
      else if (f < 0.55) { var u = ease((f - 0.25) / 0.3); x = a.s.x + (a.mid[0] - a.s.x) * u; y = a.s.y + (a.mid[1] - a.s.y) * u; }
      else { var u2 = ease(Math.min(1, (f - 0.55) / 0.42)); x = a.mid[0] + (a.t.x - a.mid[0]) * u2; y = a.mid[1] + (a.t.y - a.mid[1]) * u2; }
      h += C.ball(a.e, x, y, r(a.e), true);
    });
    if (mid) h += '<text x="300" y="250" text-anchor="middle" font-size="12" fill="#f5c537">bonds break… atoms rearrange…</text>';
    return svgw(h);
  }
  function bondsOf(at, op) { if (at.length < 2) return ''; var chain = at.length > 2 && at[0][2] !== at[1][2] && Math.abs(at[1][1] - at[0][1]) === 21, s = ''; for (var i = 1; i < at.length; i++) { var c = chain ? at[i - 1] : at[0]; s += '<line x1="' + c[1].toFixed(1) + '" y1="' + c[2].toFixed(1) + '" x2="' + at[i][1].toFixed(1) + '" y2="' + at[i][2].toFixed(1) + '" stroke="#cbd5e1" stroke-width="4" opacity="' + (op == null ? 1 : op).toFixed(2) + '"/>'; } return s; }
  function svgw(h) { return '<svg viewBox="0 0 600 270" role="img" aria-label="reactor">' + h + '</svg>'; }
  function eqText(rc, pc) {
    var R = reac(), P = prod(), co = function (k) { return k > 1 ? '<b style="color:#f5c537">' + k + '</b> ' : ''; };
    return R.map(function (c, i) { return co(rc[i]) + C.fmt(c.f); }).join(' + ') + ' → ' + P.map(function (c, i) { return co(pc[i]) + C.fmt(c.f); }).join(' + ');
  }
  var CSS = '<style>.rlab svg{width:100%;height:auto;display:block}.rlab .rbox{max-width:680px;margin:0 auto}.rtray{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:8px 0}.rtray .rt{display:flex;align-items:center;gap:6px;background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:6px 10px}.rtray .rt b{font-size:20px;min-width:64px;text-align:center}.rtray .rt b sub{font-size:.6em}.rtray .rt span{font-size:20px;font-weight:900;min-width:22px;text-align:center}' +
    '.rmsg{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:8px 10px;font-size:15px;margin-top:8px;min-height:40px}.rmsg.good{border-color:#22c55e}.rmsg.warn{border-color:#f5c537}.req{font-size:22px;text-align:center;margin:6px 0}.req sub{font-size:.6em}</style>';
  C.LAB_REACT = {
    id: 'reactlab', title: 'Molecule Reactor', icon: '⚗️', unit: [8], lab: true,
    blurb: 'Put whole molecules in the reactor and press React. Atoms break apart and regroup. Can you get the amounts right so NO atoms are left over?',
    page: function (stage) {
      cancelAnimationFrame(raf); setRx();
      stage.innerHTML = CSS + '<div class="card rlab"><div class="levelhead"><a class="back" href="#/unit/8">↩ Return to Unit 8</a><h2>⚗️ Molecule Reactor</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="rR">' + RX.map(function (x, i) { return '<button class="chipbtn" data-v="' + i + '">' + x[0] + '</button>'; }).join('') + '</div>' +
        '<div class="req" id="rEq"></div><div class="rbox" id="rS"></div><div class="rtray" id="rT"></div><div class="actions"><button class="btn primary" id="rGo">⚡ React!</button><button class="btn small" id="rRs">↺ Empty the reactor</button></div><div class="rmsg" id="rM" aria-live="polite"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: why we balance</summary><ul><li>In a reaction, bonds break and atoms <b>rearrange</b>. No atom is ever created or destroyed (conservation of mass).</li><li>You can only use <b>whole molecules</b>: you can’t add half an O₂.</li><li>A balanced equation is the amounts where <b>every atom gets used</b>: nothing left over.</li><li>The big numbers (coefficients) count molecules. The small numbers (subscripts) are part of the formula and never change.</li><li>Use the smallest set that works: 4 H₂ + 2 O₂ works, but 2 H₂ + O₂ is the balanced equation.</li></ul></details>';
      var S = stage.querySelector('#rS'), T = stage.querySelector('#rT'), M = stage.querySelector('#rM'), E = stage.querySelector('#rEq');
      stage.querySelectorAll('#rR .chipbtn').forEach(function (b) { b.onclick = function () { if (phase === 'react') return; ri = +b.dataset.v; setRx(); paint(); }; });
      stage.querySelector('#rRs').onclick = function () { if (phase === 'react') return; n = n.map(function () { return 0; }); phase = 'build'; result = null; paint(); };
      stage.querySelector('#rGo').onclick = function () {
        if (phase === 'react') return;
        if (phase === 'done') { phase = 'build'; result = null; paint(); }
        if (n.some(function (x) { return !x; })) { msg('Put at least one of each reactant in the reactor first.', 'warn'); return; }
        result = plan(); phase = 'react'; t0 = performance.now(); msg('');
        (function step(t) { if (!S.isConnected) return; var f = Math.min(1, (t - t0) / 3200); S.innerHTML = draw(f); if (f < 1) raf = requestAnimationFrame(step); else { phase = 'done'; report(); } })(t0);
      };
      function msg(t, k) { M.innerHTML = t; M.className = 'rmsg' + (k ? ' ' + k : ''); }
      function tray() {
        T.innerHTML = reac().map(function (c, i) { return '<div class="rt"><button class="btn small" data-i="' + i + '" data-d="-1" aria-label="take one ' + c.f + ' out">−</button><b>' + C.fmt(c.f) + '</b><span>' + n[i] + '</span><button class="btn small" data-i="' + i + '" data-d="1" aria-label="add one ' + c.f + '">+</button></div>'; }).join('');
        T.querySelectorAll('button').forEach(function (b) { b.onclick = function () { if (phase === 'react') return; var i = +b.dataset.i; n[i] = Math.max(0, Math.min(8, n[i] + +b.dataset.d)); phase = 'build'; result = null; paint(); }; });
      }
      function paint() {
        stage.querySelectorAll('#rR .chipbtn').forEach(function (b) { b.classList.toggle('on', +b.dataset.v === ri); });
        E.innerHTML = eqText(reac().map(function () { return 1; }), prod().map(function () { return 1; })).replace(/<b[^>]*>\d+<\/b> /g, '') + ' <span style="font-size:13px;color:#a4aaca">(not balanced yet)</span>';
        tray(); S.innerHTML = draw(0);
        if (phase === 'build') msg(n.every(function (x) { return !x; }) ? 'Add some of each reactant, then press ⚡ React.' : 'Ready? Press ⚡ React and watch where every atom goes.');
      }
      function report() {
        var b = result, lefts = Object.keys(b.left), made = b.cnt.some(function (x) { return x; });
        E.innerHTML = 'What happened: ' + eqText(n, b.cnt) + (lefts.length ? ' <span style="color:#fca5a5">+ leftovers</span>' : '');
        if (!made) { msg('Nothing could be made: there are not enough atoms for even one product molecule. Add more.', 'warn'); return; }
        if (lefts.length) {
          var lt = lefts.map(function (e) { return b.left[e] + ' ' + e; }).join(' and ');
          msg('🔁 <b>Left over: ' + lt + '.</b> That is <b>extra reactant</b>: ' + (reac().length > 1 ? 'there wasn’t enough of the other reactant to use it all.' : 'those atoms weren’t enough to build one more whole product set.') + ' Every atom is still here (atoms are conserved), and in a real reaction the extra stays as whole molecules. The <b>balanced equation</b> uses the numbers where nothing is left over: change how many molecules you put in (whole molecules only) and react again.', 'warn');
          return;
        }
        var all = n.concat(b.cnt), g = all.reduce(C.gcd);
        if (g > 1) { msg('✅ Nothing left over! But every number can be divided by ' + g + '. The balanced equation uses the smallest set: ' + eqText(n.map(function (x) { return x / g; }), b.cnt.map(function (x) { return x / g; })) + '.', 'good'); return; }
        msg('🎉 <b>Nothing left over: balanced!</b> ' + eqText(n, b.cnt) + '. Count them: the same atoms went in and came out, just rearranged.', 'good'); C.confetti();
      }
      paint();
    }
  };
  C._rx = { set: function (i, counts) { ri = i; setRx(); n = counts.slice(); }, best: function () { return best(); }, RX: RX };
})();
