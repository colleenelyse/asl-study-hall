/* asl.cool/chem: Equation Basics (Chem Prep Unit 5.1-5.2 targets). Count atoms in a formula with a coefficient,
   check the Law of Conservation of Mass (is it balanced?), read the symbols of a chemical equation, and match a word
   equation to its balanced formula equation with states. Our own examples only. */
(function () {
  'use strict';
  var C = window.Chem;
  var NM = function (e) { return C.ptBy[e].n.toLowerCase(); };
  /* ---------- counting atoms ---------- */
  var CNT = ['H2O', 'CO2', 'NH3', 'CH4', 'O2', 'H2SO4', 'Ca(OH)2', 'Al2(SO4)3', 'C6H12O6', 'Mg(NO3)2', 'NaHCO3', '(NH4)2SO4', 'Fe2O3', 'C3H8', 'Ba(OH)2', 'Cu(NO3)2', 'K3PO4', 'H2O2', 'NaCl', 'CaCO3'];
  /* counting, acted out: k copies of the formula, each a box of its atoms. The asked-for atoms light up, then hop out of
     each copy into a counting row while the running total grows (one, then one × 2, …). 9 s loop. */
  var SUBD = '₀₁₂₃₄₅₆₇₈₉';
  function countPic(f, k, el, p) {
    var W = 320, D = 9, list = [], one = p.atoms[el], tot = one * k;
    p.order.forEach(function (e) { for (var i = 0; i < p.atoms[e]; i++) list.push(e); });
    var N = list.length, gapB = 10, bw = Math.min(k > 2 ? 110 : 140, (W - 20 - gapB * (k - 1)) / k), sp = k > 2 ? 11 : 16, rr = sp * 0.39, cols = Math.max(2, Math.floor((bw - 8) / sp)), rows = Math.ceil(N / cols);
    var by = 40, bh = rows * sp + 12, ty = by + bh + 44, tc = Math.min(tot, 15), trows = Math.ceil(tot / tc), H = ty + trows * 13 + 30, h = '';
    function k_(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(k_).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var x0 = (W - (k * bw + (k - 1) * gapB)) / 2, boxDur = Math.min(1.3, 4.6 / k), st = Math.min(0.16, (boxDur - 0.55) / one), n = 0, fF = f.replace(/\d/g, function (d) { return SUBD[d]; });
    var ts2 = Math.max(13, rr * 2 + 3), tx0 = W / 2 - (tc - 1) * ts2 / 2;
    for (var b = 0; b < k; b++) {
      var bx = x0 + b * (bw + gapB), tb = 1.9 + b * boxDur, iw = Math.min(N, cols) * sp;
      h += '<rect x="' + bx.toFixed(1) + '" y="' + by + '" width="' + bw.toFixed(1) + '" height="' + bh + '" rx="7" fill="#1e2142" stroke="#5d6390"/>' +
        '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (by - 6) + '" text-anchor="middle" font-size="' + (bw < 70 ? 9.5 : 11.5) + '" font-weight="800" fill="#a4aaca" font-family="system-ui,sans-serif">' + fF + '</text>';
      var j = 0;
      list.forEach(function (e, i) {
        var ax = bx + bw / 2 - iw / 2 + sp / 2 + (i % cols) * sp, ay = by + 6 + sp / 2 + Math.floor(i / cols) * sp, me = e === el;
        if (!me) { h += '<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="' + rr.toFixed(1) + '" fill="' + C.col(e) + '">' + an('opacity', [1, 1, 0.22, 0.22, 1], [0, 1.2, 1.6, D - 0.4, D]) + '</circle>'; return; }
        var t0 = tb + j * st, ex = tx0 + (n % tc) * ts2, ey = ty + Math.floor(n / tc) * 13; j++; n++;
        h += '<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="' + rr.toFixed(1) + '" fill="' + C.col(e) + '" stroke="#f5c537" stroke-width="0">' + an('stroke-width', [0, 0, 2, 2, 0], [0, 1.2, 1.6, D - 0.4, D]) +
          an('cx', [ax.toFixed(1), ax.toFixed(1), ex.toFixed(1), ex.toFixed(1), ax.toFixed(1)], [0, t0, t0 + 0.45, D - 0.4, D]) + an('cy', [ay.toFixed(1), ay.toFixed(1), ey.toFixed(1), ey.toFixed(1), ay.toFixed(1)], [0, t0, t0 + 0.45, D - 0.4, D]) + '</circle>';
      });
      /* running total after this copy */
      var tEnd = tb + (one - 1) * st + 0.5, last = b === k - 1;
      h += '<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (by + bh + 17) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tEnd, tEnd + 0.15, D - 0.4, D - 0.3, D]) + (b ? '+' + one : one) + '</text>';
    }
    var tFin = 1.9 + (k - 1) * boxDur + (one - 1) * st + 0.6;
    h += '<text x="' + W / 2 + '" y="18" text-anchor="middle" font-size="12.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + (k > 1 ? k + ' copies of ' + fF : 'One ' + fF) + ': count the ' + el + '</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 8) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tFin, tFin + 0.2, D - 0.4, D - 0.3, D]) + (k > 1 ? one + ' × ' + k + ' = ' : '') + tot + ' ' + el + (tot > 1 ? ' atoms' : ' atom') + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Counting the ' + el + ' atoms">' + h + '</svg></div>';
  }
  function countProb(f, k, el) {
    f = f || C.pick(CNT); k = k || C.pick([1, 2, 2, 3, 4, 5]);
    var p = C.parseFormula(f); el = el || C.pick(p.order);
    var one = p.atoms[el], tot = one * k, paren = /\(/.test(f) && new RegExp('\\([^)]*' + el + '[^)]*\\)').test(f);
    var mol = C.molecule(p.atoms, p.order, { px: 46, label: f }), pic = '';
    if (mol && k <= 4) { pic = '<div class="art center"><div class="valrow">'; for (var i = 0; i < k; i++) pic += mol; pic += '</div></div>'; }
    var steps = [
      { type: 'num', label: 'In one ' + C.fmt(f) + ':', q: 'How many <b>' + NM(el) + ' (' + el + ')</b> atoms are in ONE ' + C.fmt(f) + '?', ans: one,
        hint: paren ? 'The small number after the ( ) multiplies everything inside. Multiply the ' + el + ' inside by it.' : 'The small number right after ' + el + ' counts it. No number means 1.',
        fb: function (v) { return paren && v * 2 <= one ? 'Don’t forget the number after the ( ): it multiplies everything inside.' : ''; },
        why: 'One ' + C.fmt(f) + ' has <b>' + one + ' ' + el + '</b>.' }];
    if (k > 1) steps.push({ type: 'num', label: 'In ' + k + ' ' + C.fmt(f) + ':', q: 'The big number <b>' + k + '</b> in front means ' + k + ' of them. How many ' + el + ' atoms in all?', ans: tot,
      hint: 'Multiply: ' + one + ' × ' + k + '. The coefficient multiplies the whole formula.', fb: function (v) { return v === one ? 'The ' + k + ' in front means ' + k + ' copies. Multiply.' : ''; }, why: one + ' × ' + k + ' = <b>' + tot + '</b>' });
    return {
      intro: '<p class="given-line">How many <b>' + NM(el) + ' (' + el + ')</b> atoms are in <b>' + (k > 1 ? k + ' ' : '') + C.fmt(f) + '</b>?</p>' + pic,
      steps: steps,
      done: '<div class="final">' + (k > 1 ? k + ' ' : '') + C.fmt(f) + ' has ' + tot + ' ' + el + '</div><p class="labnote">Subscript (small number) = atoms in one. Coefficient (big number in front) = how many copies.</p>' + countPic(f, k, el, p)
    };
  }
  /* ---------- conservation of mass: balanced or not? ---------- */
  var BEQ = ['N2 + H2 -> NH3', 'H2 + O2 -> H2O', 'CH4 + O2 -> CO2 + H2O', 'Fe2O3 + CO -> Fe + CO2', 'Na + Cl2 -> NaCl', 'Mg + HCl -> MgCl2 + H2', 'KClO3 -> KCl + O2',
    'Al + O2 -> Al2O3', 'Zn + HCl -> ZnCl2 + H2', 'CaCO3 -> CaO + CO2', 'Al + CuCl2 -> AlCl3 + Cu', 'H2O2 -> H2O + O2', 'C3H8 + O2 -> CO2 + H2O', 'Fe + O2 -> Fe2O3', 'P4 + O2 -> P4O10', 'Na + H2O -> NaOH + H2'];
  function side(e, co, s) { var t = {}; e.comps.forEach(function (c, i) { if (c.side !== s) return; c.order.forEach(function (el) { t[el] = (t[el] || 0) + c.atoms[el] * co[i]; }); }); return t; }
  function eqText(e, co) {
    var L = [], R = [];
    e.comps.forEach(function (c, i) { (c.side ? R : L).push((co[i] > 1 ? co[i] + ' ' : '') + C.fmt(c.f)); });
    return L.join(' + ') + ' → ' + R.join(' + ');
  }
  /* conservation of mass, acted out: every atom on the left drops into the left pan, every atom on the right into the
     right pan (one dot per atom, colored by element), then the beam tips by the real mass difference. Balanced
     equation → same atoms → the beam stays level. 8 s loop. */
  function scalePic(e, co, ok) {
    var W = 320, H = 254, D = 8, px = 160, py = 62, arm = 100, panY = 140, h = '';
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var sides = [[], []], mass = [0, 0];
    e.comps.forEach(function (c, i) { c.order.forEach(function (el) { var n = c.atoms[el] * co[i]; for (var j = 0; j < n; j++) sides[c.side].push(el); mass[c.side] += n * parseFloat(C.ptBy[el].m); }); });
    var diff = mass[1] - mass[0], ang = ok ? 0 : Math.sign(diff) * Math.max(6, Math.min(16, Math.abs(diff) / Math.max(mass[0], mass[1]) * 60));
    var t0 = 4.0, t1 = 4.9, dy = arm * Math.sin(ang * Math.PI / 180);
    /* stand and beam */
    h += '<path d="M' + (px - 30) + ' 206 H' + (px + 30) + ' M' + px + ' 206 V' + py + '" stroke="#a4aaca" stroke-width="5" stroke-linecap="round"/><polygon points="' + (px - 9) + ',' + (py + 10) + ' ' + (px + 9) + ',' + (py + 10) + ' ' + px + ',' + (py - 4) + '" fill="#f5c537"/>';
    h += '<g><animateTransform attributeName="transform" type="rotate" values="0 ' + px + ' ' + py + ';0 ' + px + ' ' + py + ';' + ang.toFixed(1) + ' ' + px + ' ' + py + ';' + ang.toFixed(1) + ' ' + px + ' ' + py + ';0 ' + px + ' ' + py + '" keyTimes="' + [0, t0, t1, D - 0.4, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;.4 0 .2 1;0 0 1 1;.4 0 .6 1"/>' +
      '<rect x="' + (px - arm - 4) + '" y="' + (py - 3) + '" width="' + (2 * arm + 8) + '" height="7" rx="3" fill="#cfd3ea"/></g>';
    [-1, 1].forEach(function (s, si) {
      var cx = px + s * arm, sh = s * dy, list = sides[si], cols = 8, n = list.length, sp = 10;
      var g = '<line x1="' + (cx - 34) + '" y1="' + (panY) + '" x2="' + cx + '" y2="' + py + '" stroke="#5d6390" stroke-width="1.5"/><line x1="' + (cx + 34) + '" y1="' + panY + '" x2="' + cx + '" y2="' + py + '" stroke="#5d6390" stroke-width="1.5"/>' +
        '<path d="M' + (cx - 46) + ' ' + panY + ' Q' + cx + ' ' + (panY + 22) + ' ' + (cx + 46) + ' ' + panY + ' Z" fill="#2a2f57" stroke="#a4aaca" stroke-width="2"/>';
      list.forEach(function (el, i) {
        var r = Math.floor(i / cols), c = i % cols, rowN = Math.min(cols, n - r * cols), x = cx - (rowN - 1) * sp / 2 + c * sp, y = panY - 5 - r * 9, tt = 0.4 + si * 1.8 + i * Math.min(0.08, 1.5 / n);
        g += '<circle cx="' + x.toFixed(1) + '" cy="' + (y - 80) + '" r="4.6" fill="' + C.col(el) + '" stroke="rgba(0,0,0,.35)" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tt, tt + 0.05, D - 0.4, D - 0.3, D]) + an('cy', [y - 80, y - 80, y, y], [0, tt, tt + 0.35, D]) + '</circle>';
      });
      var tm = 0.4 + si * 1.8 + 1.6;
      g += '<text x="' + cx + '" y="' + (panY + 34) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tm, tm + 0.2, D - 0.4, D - 0.3, D]) + n + ' atoms, ' + C.fmtNum(Math.round(mass[si] * 10) / 10) + ' u</text>' +
        '<text x="' + cx + '" y="' + (panY + 49) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#a4aaca" font-family="system-ui,sans-serif">' + (si ? 'right (products)' : 'left (reactants)') + '</text>';
      h += '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 ' + sh.toFixed(1) + ';0 ' + sh.toFixed(1) + ';0 0" keyTimes="' + [0, t0, t1, D - 0.4, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;.4 0 .2 1;0 0 1 1;.4 0 .6 1"/>' + g + '</g>';
    });
    var leg = e.els.map(function (el, i) { var x = W / 2 - (e.els.length - 1) * 23 + i * 46; return '<circle cx="' + (x - 8) + '" cy="16" r="5" fill="' + C.col(el) + '"/><text x="' + (x - 1) + '" y="20" font-size="11.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + el + '</text>'; }).join('');
    h += leg + '<text x="' + W / 2 + '" y="' + (H - 4) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + (ok ? '#4ade80' : '#f2668b') + '" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, t1, t1 + 0.2, D - 0.4, D - 0.3, D]) + (ok ? 'Same atoms on both sides → same mass ✓' : 'The atoms don’t match → the masses don’t either') + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="A balance weighing both sides of the equation">' + h + '</svg></div>';
  }
  function balProb() {
    var e = C.parseEquation(C.pick(BEQ)), co = e.answer.slice(), ok = Math.random() < 0.45;
    if (!ok) { var tries = 0; do { co = e.answer.slice(); var i = Math.floor(Math.random() * co.length); co[i] = Math.max(1, co[i] + C.pick([1, -1, 1])); tries++; } while (co.join() === e.answer.join() || (co.join() !== e.answer.join() && e.els.every(function (el) { return side(e, co, 0)[el] === side(e, co, 1)[el]; })) && tries < 20); }
    var Lt = side(e, co, 0), Rt = side(e, co, 1), bad = e.els.filter(function (el) { return Lt[el] !== Rt[el]; });
    if (!bad.length) ok = true;
    var el = bad.length ? C.pick(bad) : C.pick(e.els);
    var tbl = '<table class="avgtbl"><tr><th>Element</th><th>Left</th><th>Right</th><th></th></tr>' + e.els.map(function (x) { var same = Lt[x] === Rt[x]; return '<tr><td><b>' + x + '</b></td><td>' + Lt[x] + '</td><td>' + Rt[x] + '</td><td style="color:' + (same ? '#3ecf8e' : '#f2668b') + '">' + (same ? '✓' : '✗') + '</td></tr>'; }).join('') + '</table>';
    return {
      intro: '<p class="given-line">Does this equation follow the <b>Law of Conservation of Mass</b>?</p><div class="final eqbig">' + eqText(e, co) + '</div>',
      steps: [
        { type: 'num', label: el + ' on the left:', q: 'Count the <b>' + el + '</b> atoms on the LEFT side (reactants).', ans: Lt[el], hint: 'For each formula: coefficient × subscript of ' + el + '. Then add them up.', why: '<b>' + Lt[el] + ' ' + el + '</b> on the left.' },
        { type: 'num', label: el + ' on the right:', q: 'Count the <b>' + el + '</b> atoms on the RIGHT side (products).', ans: Rt[el], hint: 'For each formula: coefficient × subscript of ' + el + '. Then add them up.', why: '<b>' + Rt[el] + ' ' + el + '</b> on the right.' },
        { type: 'choice', label: 'Balanced?', q: 'Check every element the same way. Is the equation <b>balanced</b>?', cols: 1,
          opts: C.opts(ok ? 'Yes: every element has the same number on both sides' : 'No: at least one element doesn’t match', [{ h: ok ? 'No: at least one element doesn’t match' : 'Yes: every element has the same number on both sides', fb: 'Count every element on both sides (the table at the end shows them all).' }]),
          hint: 'Atoms can’t appear or disappear. Balanced = EVERY element has the same count on the left and right.', why: (ok ? '<b>Balanced.</b> ' : '<b>Not balanced.</b> ') + tbl }],
      done: tbl + '<div class="final">' + (ok ? 'Balanced: mass is conserved' : 'Not balanced') + '</div>' + scalePic(e, co, ok) + (ok ? '' : '<p class="labnote">The balanced version: ' + eqText(e, e.answer) + '</p>')
    };
  }
  /* ---------- symbols ---------- */
  var SYM = [['(s)', 'Solid'], ['(l)', 'Liquid'], ['(g)', 'Gas'], ['(aq)', 'Aqueous: dissolved in water'], ['→', 'Yields (makes, produces)'], ['+', 'And (plus, reacts with)'],
    ['Δ written over the arrow', 'Heat is added'], ['The big number in front of a formula (the coefficient)', 'How many molecules or units of that substance'], ['The small number after a symbol (the subscript)', 'How many atoms of that element in one formula'],
    ['Substances on the LEFT of the arrow', 'Reactants (what you start with)'], ['Substances on the RIGHT of the arrow', 'Products (what is made)'], ['A solid that forms when two solutions mix', 'A precipitate']];
  function symProb() {
    var x = C.pick(SYM), w = C.shuffle(SYM.filter(function (y) { return y !== x; })).slice(0, 3);
    return { intro: '<p class="given-line">In a chemical equation, what does <b>' + x[0] + '</b> mean?</p><div class="final eqbig">' + C.fmt('2 Na(s) + Cl2(g) → 2 NaCl(s)') + '</div>',
      steps: [{ type: 'choice', label: 'Meaning:', q: 'What does <b>' + x[0] + '</b> mean?', cols: 1, opts: C.opts(x[1], w.map(function (y) { return { h: y[1], fb: 'That one is ' + y[0] + '.' }; })),
        hint: '(s) solid, (l) liquid, (g) gas, (aq) dissolved in water. → yields. Left = reactants, right = products. Coefficient = how many; subscript = atoms in one.', why: x[0] + ' = <b>' + x[1] + '</b>' }],
      done: '<div class="final">' + x[0] + ': ' + x[1] + '</div>' };
  }
  /* ---------- word equations ---------- */
  var WORDS = [
    ['Solid sodium reacts with chlorine gas to produce solid sodium chloride.', '2 Na(s) + Cl2(g) → 2 NaCl(s)', [['Na(s) + Cl(g) → NaCl(s)', 'Chlorine is diatomic: chlorine gas is Cl₂.'], ['Na(s) + Cl2(g) → NaCl2(s)', 'Sodium chloride is NaCl (Na⁺ and Cl⁻). Balance with coefficients, not by changing the formula.'], ['2 Na(s) + Cl2(g) → 2 NaCl(aq)', 'The words say SOLID sodium chloride: (s).']], 'Synthesis'],
    ['Hydrogen gas and oxygen gas react to form liquid water.', '2 H2(g) + O2(g) → 2 H2O(l)', [['H2(g) + O2(g) → H2O(l)', 'Count the O: 2 on the left, 1 on the right. Not balanced.'], ['2 H(g) + O(g) → H2O(l)', 'Hydrogen and oxygen gas are diatomic: H₂ and O₂.'], ['2 H2(g) + O2(g) → 2 H2O(g)', 'The words say LIQUID water: (l).']], 'Synthesis'],
    ['Solid magnesium burns in oxygen gas to make solid magnesium oxide.', '2 Mg(s) + O2(g) → 2 MgO(s)', [['Mg(s) + O(g) → MgO(s)', 'Oxygen gas is diatomic: O₂.'], ['Mg(s) + O2(g) → MgO2(s)', 'Magnesium oxide is MgO (Mg²⁺ and O²⁻). Balance with coefficients.'], ['2 Mg(s) + O2(g) → 2 MgO(aq)', 'The words say SOLID magnesium oxide.']], 'Synthesis'],
    ['Solid calcium carbonate breaks down into solid calcium oxide and carbon dioxide gas.', 'CaCO3(s) → CaO(s) + CO2(g)', [['CaO(s) + CO2(g) → CaCO3(s)', 'That is backwards. What you START with (calcium carbonate) goes on the left.'], ['CaCO3(aq) → CaO(s) + CO2(g)', 'The words say SOLID calcium carbonate.'], ['CaCO3(s) → Ca(s) + CO3(g)', 'The products are calcium OXIDE (CaO) and carbon DIOXIDE (CO₂).']], 'Decomposition'],
    ['Aqueous silver nitrate and aqueous sodium chloride react to form solid silver chloride and aqueous sodium nitrate.', 'AgNO3(aq) + NaCl(aq) → AgCl(s) + NaNO3(aq)', [['AgNO3(aq) + NaCl(aq) → AgCl(aq) + NaNO3(s)', 'Silver chloride is the SOLID (the precipitate). Sodium nitrate stays dissolved.'], ['AgNO3(s) + NaCl(s) → AgCl(s) + NaNO3(s)', '“Aqueous” means dissolved in water: (aq).'], ['AgNO3(aq) + NaCl(aq) → AgNa(s) + ClNO3(aq)', 'The partners swap: Ag goes with Cl, Na goes with NO₃.']], 'Double replacement'],
    ['Solid zinc is added to hydrochloric acid, making aqueous zinc chloride and hydrogen gas.', 'Zn(s) + 2 HCl(aq) → ZnCl2(aq) + H2(g)', [['Zn(s) + HCl(aq) → ZnCl(aq) + H(g)', 'Zinc chloride is ZnCl₂ (Zn²⁺), and hydrogen gas is H₂.'], ['Zn(s) + 2 HCl(aq) → ZnCl2(aq) + 2 H(g)', 'Hydrogen gas is diatomic: one H₂, not 2 H.'], ['Zn(s) + HCl(aq) → ZnCl2(aq) + H2(g)', 'Count the Cl and H: 1 on the left, 2 on the right.']], 'Single replacement'],
    ['Methane gas burns in oxygen gas to produce carbon dioxide gas and water vapor.', 'CH4(g) + 2 O2(g) → CO2(g) + 2 H2O(g)', [['CH4(g) + O2(g) → CO2(g) + H2O(g)', 'Count the H: 4 on the left, 2 on the right. Not balanced.'], ['CH4(g) + 2 O(g) → CO2(g) + 2 H2O(g)', 'Oxygen gas is diatomic: O₂.'], ['CH4(g) + 2 O2(g) → CO(g) + 2 H2O(g)', 'Carbon DIoxide is CO₂.']], 'Combustion'],
    ['Liquid water breaks down into hydrogen gas and oxygen gas.', '2 H2O(l) → 2 H2(g) + O2(g)', [['H2O(l) → H2(g) + O(g)', 'Oxygen gas is diatomic: O₂.'], ['H2O(l) → H2(g) + O2(g)', 'Count the O: 1 on the left, 2 on the right. Not balanced.'], ['2 H2(g) + O2(g) → 2 H2O(l)', 'That is backwards. Water breaks down, so it goes on the left.']], 'Decomposition'],
    ['Solid aluminum reacts with aqueous copper(II) chloride to make aqueous aluminum chloride and solid copper.', '2 Al(s) + 3 CuCl2(aq) → 2 AlCl3(aq) + 3 Cu(s)', [['Al(s) + CuCl2(aq) → AlCl2(aq) + Cu(s)', 'Aluminum chloride is AlCl₃ (Al³⁺). Balance with coefficients.'], ['2 Al(s) + 3 CuCl2(aq) → 2 AlCl3(s) + 3 Cu(aq)', 'The words say AQUEOUS aluminum chloride and SOLID copper.'], ['Al(s) + CuCl(aq) → AlCl(aq) + Cu(s)', 'Copper(II) means Cu²⁺, so copper(II) chloride is CuCl₂.']], 'Single replacement'],
    ['Nitrogen gas and hydrogen gas combine to form ammonia gas.', 'N2(g) + 3 H2(g) → 2 NH3(g)', [['N(g) + 3 H(g) → NH3(g)', 'Nitrogen and hydrogen gas are diatomic: N₂ and H₂.'], ['N2(g) + H2(g) → NH3(g)', 'Count the N and H: they don’t match. Not balanced.'], ['N2(g) + 3 H2(g) → 2 NH3(l)', 'The words say ammonia GAS.']], 'Synthesis'],
    ['Solid potassium chlorate is heated and breaks down into solid potassium chloride and oxygen gas.', '2 KClO3(s) → 2 KCl(s) + 3 O2(g)', [['KClO3(s) → KCl(s) + O2(g)', 'Count the O: 3 on the left, 2 on the right. Not balanced.'], ['2 KClO3(s) → 2 KCl(s) + 6 O(g)', 'Oxygen gas is diatomic: O₂.'], ['2 KCl(s) + 3 O2(g) → 2 KClO3(s)', 'That is backwards. Potassium chlorate breaks down, so it goes on the left.']], 'Decomposition'],
    ['Aqueous sodium hydroxide and hydrochloric acid react to make aqueous sodium chloride and liquid water.', 'NaOH(aq) + HCl(aq) → NaCl(aq) + H2O(l)', [['NaOH(aq) + HCl(aq) → NaCl(s) + H2O(l)', 'The words say AQUEOUS sodium chloride.'], ['NaOH(aq) + HCl(aq) → NaH(aq) + ClOH(l)', 'The partners swap: Na goes with Cl, and H with OH makes water.'], ['NaOH(aq) + HCl(aq) → NaCl(aq) + H2O(g)', 'The words say LIQUID water.']], 'Double replacement']
  ];
  var TYPES = ['Synthesis', 'Decomposition', 'Single replacement', 'Double replacement', 'Combustion'];
  function wordProb(x) {
    x = x || C.pick(WORDS);
    return {
      intro: '<p class="given-line">Write this as a balanced formula equation with states:</p><p class="given-line"><b>“' + x[0] + '”</b></p>',
      steps: [
        { type: 'choice', label: 'Formula equation:', q: 'Which formula equation matches the words, is balanced, and has the right states?', cols: 1,
          opts: C.opts(C.fmt(x[1]), x[2].map(function (w) { return { h: C.fmt(w[0]), fb: w[1] }; })),
          hint: 'Check four things: (1) the right formulas from the charges, (2) diatomic gases H₂ N₂ O₂ F₂ Cl₂ Br₂ I₂, (3) the states (s) (l) (g) (aq) from the words, (4) the same atoms on both sides.',
          why: '<b>' + C.fmt(x[1]) + '</b>' },
        { type: 'choice', label: 'Type:', q: 'What type of reaction is it?', cols: 2,
          opts: C.opts(x[3], TYPES.filter(function (t) { return t !== x[3] && !(x[3] === 'Synthesis' && t === 'Combustion' && /O2/.test(x[1])); }).map(function (t) { return { h: t, fb: 'Synthesis: A + B → AB. Decomposition: AB → A + B. Single: A + BC → AC + B. Double: AB + CD → AD + CB. Combustion: burns in O₂.' }; })),
          hint: 'One product from two reactants = synthesis. One reactant breaking apart = decomposition. An element swaps in = single. Partners swap = double. Burns in O₂ = combustion.', why: '<b>' + x[3] + '</b>' }],
      done: '<div class="final eqbig">' + C.fmt(x[1]) + '</div><p class="labnote">' + x[3] + '.</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-eqbasics', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return countProb('Ca(OH)2', 3, 'H'); }, function () { return balProb(); }, function () { return wordProb(WORDS[0]); }, function () { return symProb(); }];
  C.ACT_EQBASICS = {
    id: 'eqbasics', title: 'Equation Basics', icon: '🔢', unit: [8],
    blurb: 'Count atoms, check if mass is conserved, read the symbols, and turn word equations into formula equations.',
    top: '<div class="chips" id="ebMode">' + [['mix', 'Mixed'], ['count', 'Count atoms'], ['bal', 'Balanced or not?'], ['sym', 'Symbols'], ['word', 'Word equations']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['count', 'count', 'bal', 'bal', 'sym', 'word', 'word']) : mode; return C.tw(m === 'count' ? countProb() : m === 'bal' ? balProb() : m === 'sym' ? symProb() : wordProb(), m); },
    mount: function (stage) {
      var b = stage.querySelector('#ebMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_EQBASICS.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: equation basics</summary><ul>' +
      '<li><b>Subscript</b> (small number) = atoms in one formula. A number after ( ) multiplies everything inside.</li>' +
      '<li><b>Coefficient</b> (big number in front) = how many copies. Multiply it by every subscript.</li>' +
      '<li><b>Law of Conservation of Mass</b>: atoms are not made or destroyed, so every element has the same count on both sides.</li>' +
      '<li>(s) solid, (l) liquid, (g) gas, (aq) dissolved in water. → yields. Reactants on the left, products on the right.</li>' +
      '<li>Diatomic gases: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂.</li></ul></details>'
  };
})();
