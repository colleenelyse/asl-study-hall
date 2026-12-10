/* asl.cool/chem: Balance It! The balancer is one piece (Chem.balancer) so Predict the Products can finish with it too. */
(function () {
  'use strict';
  var C = window.Chem;

  /* grouped by the five reaction types from their notes (5.2), plus a mixed Challenge set */
  C.BAL_LEVELS = [
    { id: 'syn', name: 'Synthesis', icon: '➕', blurb: 'A + B → AB. Two things join into one.', eqs: [
      'H2 + O2 -> H2O', 'Na + Cl2 -> NaCl', 'Mg + O2 -> MgO', 'N2 + H2 -> NH3', 'K + Br2 -> KBr', 'Li + O2 -> Li2O',
      'Al + O2 -> Al2O3', 'Fe + O2 -> Fe2O3', 'Ca + N2 -> Ca3N2', 'P4 + O2 -> P2O5'] },
    { id: 'dec', name: 'Decomposition', icon: '✂️', blurb: 'AB → A + B. One thing breaks apart.', eqs: [
      'H2O -> H2 + O2', 'H2O2 -> H2O + O2', 'HgO -> Hg + O2', 'NaCl -> Na + Cl2', 'KClO3 -> KCl + O2',
      'KNO3 -> KNO2 + O2', 'Al2O3 -> Al + O2', 'NaN3 -> Na + N2'] },
    { id: 'sr', name: 'Single Replacement', icon: '🔄', blurb: 'A + BC → AC + B. One element kicks another out.', eqs: [
      'Zn + HCl -> ZnCl2 + H2', 'Na + H2O -> NaOH + H2', 'Mg + AgNO3 -> Mg(NO3)2 + Ag', 'Cl2 + NaBr -> NaCl + Br2', 'Al + HCl -> AlCl3 + H2',
      'K + H2O -> KOH + H2', 'Al + CuCl2 -> AlCl3 + Cu', 'Al + Fe2O3 -> Al2O3 + Fe'] },
    { id: 'dr', name: 'Double Replacement', icon: '👯', blurb: 'AB + CD → AD + CB. The partners swap.', eqs: [
      'BaCl2 + Na2SO4 -> BaSO4 + NaCl', 'Pb(NO3)2 + KI -> PbI2 + KNO3', 'CaCl2 + AgNO3 -> AgCl + Ca(NO3)2', 'H2SO4 + KOH -> K2SO4 + H2O',
      'AgNO3 + Na2CO3 -> Ag2CO3 + NaNO3', 'FeCl3 + NaOH -> Fe(OH)3 + NaCl', 'H3PO4 + NaOH -> Na3PO4 + H2O', 'Na3PO4 + CaCl2 -> Ca3(PO4)2 + NaCl'] },
    { id: 'com', name: 'Combustion', icon: '🔥', blurb: 'Fuel + O₂ → CO₂ + H₂O. Balance C, then H, then O last.', eqs: [
      'CH4 + O2 -> CO2 + H2O', 'C3H8 + O2 -> CO2 + H2O', 'C2H5OH + O2 -> CO2 + H2O', 'C2H6 + O2 -> CO2 + H2O', 'C2H2 + O2 -> CO2 + H2O',
      'C6H12O6 + O2 -> CO2 + H2O', 'C4H10 + O2 -> CO2 + H2O', 'C8H18 + O2 -> CO2 + H2O'] },
    { id: 'hard', name: 'Challenge', icon: '🏆', blurb: 'Bigger numbers and more substances. Take it slow.', eqs: [
      'NH3 + O2 -> NO + H2O', 'Fe2O3 + CO -> Fe + CO2', 'Al2(SO4)3 + Ca(OH)2 -> Al(OH)3 + CaSO4', 'Ca3(PO4)2 + H2SO4 -> CaSO4 + H3PO4',
      'Cu + HNO3 -> Cu(NO3)2 + NO + H2O', 'KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O'] }
  ];
  /* worked examples, one per type: the numbers in front at each step and why */
  C.BAL_EXAMPLES = {
    syn: { eq: 'H2 + O2 -> H2O', steps: [
      [[1, 1, 1], 'Count every element on both sides. H: 2 and 2, it matches. O: <b>2 on the left, 1 on the right</b>. O doesn’t match.'],
      [[1, 1, 2], 'The right side needs 2 O. We can’t write H₂O₂ (that’s a different substance), so put a <b>2 in front of H₂O</b>. O matches now, but H is 2 on the left and <b>4 on the right</b>.'],
      [[2, 1, 2], 'The left side needs 4 H. Each H₂ has 2, so put a <b>2 in front of H₂</b>. 2 × 2 = 4. Every row is green: <b>2 H₂ + O₂ → 2 H₂O</b>.']] },
    dec: { eq: 'KClO3 -> KCl + O2', steps: [
      [[1, 1, 1], 'Count. K: 1 and 1. Cl: 1 and 1. O: <b>3 on the left, 2 on the right</b>.'],
      [[2, 1, 3], 'O comes in 3s on the left and 2s on the right. The smallest number both reach is <b>6</b>: 2 × 3 = 6 and 3 × 2 = 6. Put <b>2 in front of KClO₃</b> and <b>3 in front of O₂</b>. Now K and Cl are 2 on the left but only 1 on the right.'],
      [[2, 2, 3], 'Put a <b>2 in front of KCl</b>. K: 2 and 2. Cl: 2 and 2. O: 6 and 6. Balanced: <b>2 KClO₃ → 2 KCl + 3 O₂</b>.']] },
    sr: { eq: 'Zn + HCl -> ZnCl2 + H2', steps: [
      [[1, 1, 1, 1], 'Count. Zn: 1 and 1. Cl: <b>1 on the left, 2 on the right</b>. H: <b>1 on the left, 2 on the right</b>.'],
      [[1, 2, 1, 1], 'HCl has both H and Cl, so one change can fix both. Put a <b>2 in front of HCl</b>. Cl: 2 and 2. H: 2 and 2. Balanced: <b>Zn + 2 HCl → ZnCl₂ + H₂</b>.']] },
    dr: { eq: 'BaCl2 + Na2SO4 -> BaSO4 + NaCl', steps: [
      [[1, 1, 1, 1], 'SO₄ is on both sides, so count it as <b>one piece</b>. Ba: 1 and 1. SO₄: 1 and 1. Na: <b>2 and 1</b>. Cl: <b>2 and 1</b>.'],
      [[1, 1, 1, 2], 'Na and Cl are both in NaCl. Put a <b>2 in front of NaCl</b>. Na: 2 and 2. Cl: 2 and 2. Balanced: <b>BaCl₂ + Na₂SO₄ → BaSO₄ + 2 NaCl</b>.']] },
    com: { eq: 'CH4 + O2 -> CO2 + H2O', steps: [
      [[1, 1, 1, 1], 'Combustion order: <b>C first, then H, then O last</b> (O is in three places). C: 1 and 1. H: <b>4 on the left, 2 on the right</b>.'],
      [[1, 1, 1, 2], 'Put a <b>2 in front of H₂O</b>: 2 × 2 = 4 H. Now count the O on the right: CO₂ has 2, and 2 H₂O has 2. That’s <b>4 O on the right</b>, but only 2 on the left.'],
      [[1, 2, 1, 2], 'O₂ comes in pairs: 4 ÷ 2 = 2. Put a <b>2 in front of O₂</b>. Balanced: <b>CH₄ + 2 O₂ → CO₂ + 2 H₂O</b>.']] },
    hard: { eq: 'Fe2O3 + CO -> Fe + CO2', steps: [
      [[1, 1, 1, 1], 'Count. Fe: <b>2 on the left, 1 on the right</b>. C: 1 and 1. O: 3 + 1 = <b>4 on the left</b>, 2 on the right.'],
      [[1, 1, 2, 1], 'Put a <b>2 in front of Fe</b>. Fe matches. O is still off.'],
      [[1, 3, 2, 3], 'Think about what happens: each CO grabs <b>one</b> O and becomes CO₂. Fe₂O₃ has <b>3</b> O to give away, so it takes <b>3 CO</b> to make <b>3 CO₂</b>. O: 3 + 3 = 6 and 3 × 2 = 6. Balanced: <b>Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂</b>.']] }
  };

  /* a worked walk-through for ANY equation: fix one element at a time (the ones in the fewest substances first,
     H and O last), putting the final number in front of each substance that holds it. [[coefs], 'why'] like BAL_EXAMPLES. */
  C.balSteps = function (eq) {
    var P = C.parseEquation(eq), ans = P.answer, n = P.comps.length, co = P.comps.map(function () { return 1; }), fixed = [], out = [];
    var F = function (i) { return C.fmt(P.comps[i].f); };
    function tot(c) { var L = {}, R = {}; P.els.forEach(function (e) { L[e] = 0; R[e] = 0; }); P.comps.forEach(function (cp, i) { cp.order.forEach(function (e) { (cp.side ? R : L)[e] += c[i] * cp.atoms[e]; }); }); return { L: L, R: R }; }
    var appear = {}; P.els.forEach(function (e) { appear[e] = P.comps.filter(function (c) { return c.atoms[e]; }).length; });
    var rank = function (e) { return appear[e] + (e === 'H' ? 2 : 0) + (e === 'O' ? 3 : 0); };
    var T = tot(co), bad = P.els.filter(function (e) { return T.L[e] !== T.R[e]; });
    out.push([co.slice(), 'Count every element on both sides (big number × small number). ' + P.els.map(function (e) { return e + ': ' + T.L[e] + ' and ' + T.R[e]; }).join('. ') + '. ' +
      (bad.length ? '<b>' + bad.join(', ') + '</b> ' + (bad.length > 1 ? 'don’t' : 'doesn’t') + ' match yet.' + (bad.some(function (e) { return e === 'H' || e === 'O'; }) && bad.some(function (e) { return e !== 'H' && e !== 'O'; }) ? ' Fix the others first and save H and O for last.' : '') : 'It is already balanced!')]);
    var guard = 0;
    while (co.join() !== ans.join() && guard++ < 12) {
      T = tot(co); bad = P.els.filter(function (e) { return T.L[e] !== T.R[e]; }).sort(function (a, b) { return rank(a) - rank(b); });
      var e = bad[0], idx;
      if (e) idx = P.comps.map(function (c, i) { return i; }).filter(function (i) { return P.comps[i].atoms[e] && co[i] !== ans[i] && fixed.indexOf(i) < 0; });
      if (!e || !idx.length) { e = null; idx = P.comps.map(function (c, i) { return i; }).filter(function (i) { return co[i] !== ans[i]; }); }
      var before = e ? 'Look at <b>' + e + '</b>: ' + T.L[e] + ' on the left, ' + T.R[e] + ' on the right. ' : '';
      idx.forEach(function (i) { co[i] = ans[i]; fixed.push(i); });
      var T2 = tot(co);
      var put = idx.map(function (i) { return '<b>' + ans[i] + ' in front of ' + F(i) + '</b>' + (e && P.comps[i].atoms[e] ? ' (' + ans[i] + ' × ' + P.comps[i].atoms[e] + ' = ' + ans[i] * P.comps[i].atoms[e] + ' ' + e + ')' : ''); }).join(' and ');
      var stillBad = P.els.filter(function (x) { return T2.L[x] !== T2.R[x]; });
      out.push([co.slice(), before + 'Put ' + put + '. ' + (e ? e + ' now: ' + T2.L[e] + ' and ' + T2.R[e] + '. ' : '') +
        (stillBad.length ? 'Still off: ' + stillBad.map(function (x) { return x + ' (' + T2.L[x] + ' and ' + T2.R[x] + ')'; }).join(', ') + '.' : 'Every element matches. Balanced: <b>' + C.eqHtml(eq) + '</b>.')]);
    }
    return out;
  };
  C.balId = function (lv, eq) { return 'bal:' + lv + ':' + eq.replace(/\s/g, ''); };

  var SUBTIP = 'Don’t change the small numbers (subscripts). They tell what the substance IS: H₂O is water, but H₂O₂ is hydrogen peroxide. Change the big number in front instead.';

  /* el: where to draw it. eq: 'H2 + O2 -> H2O'. o = { onWin(stars, shown), states: ['(s)', ...] shown after each formula, next: label for a Next button, onNext } */
  /* the balanced equation acted out: every reactant molecule breaks apart and the SAME atoms re-form the products.
     Nothing appears or disappears: that is what balanced means. Null when there are too many atoms to draw. */
  C.rearrange = function (P, co) {
    var W = 300, H = 150, inst = [[], []], total = 0;
    P.comps.forEach(function (c, i) { var a = []; c.order.forEach(function (e) { for (var k = 0; k < c.atoms[e]; k++) a.push(e); }); for (var m = 0; m < co[i]; m++) inst[c.side].push(a); if (!c.side) total += a.length * co[i]; });
    if (total > 36 || total < 2) return null;
    function lay(list) {
      var n = list.length, cols = Math.min(n, Math.max(2, Math.ceil(Math.sqrt(n * 2.2)))), rows = Math.ceil(n / cols), out = {};
      list.forEach(function (atoms, mi) {
        var r = Math.floor(mi / cols), cIn = mi % cols, inRow = Math.min(cols, n - r * cols);
        var cx = W / 2 + (cIn - (inRow - 1) / 2) * Math.min(70, (W - 40) / cols), cy = H / 2 + 6 + (r - (rows - 1) / 2) * Math.min(58, (H - 40) / rows);
        var k = atoms.length, cnt = {};
        atoms.forEach(function (e) { cnt[e] = (cnt[e] || 0) + 1; });
        /* the middle atom: the rarest one that is not H (C in CO₂, O in H₂O, Zn in ZnCl₂) */
        var mid = Object.keys(cnt).filter(function (e) { return e !== 'H'; }).sort(function (a, b) { return cnt[a] - cnt[b]; })[0] || atoms[0];
        var rest = atoms.slice(); rest.splice(rest.indexOf(mid), 1);
        var place = function (e, x, y) { (out[e] = out[e] || []).push([x, y]); };
        if (k === 1) place(atoms[0], cx, cy);
        else if (k === 2) { place(atoms[0], cx - 9, cy); place(atoms[1], cx + 9, cy); }
        else if (cnt[mid] > 1 || rest.length > 4) {
          /* a chain (like the 3 C in C₃H₈): middle atoms in a row, the others above, below and on the ends */
          var nm = cnt[mid], others = atoms.filter(function (e) { return e !== mid; }), slots = [];
          for (var t = 0; t < nm; t++) {
            var x0 = cx + (t - (nm - 1) / 2) * 17; place(mid, x0, cy);
            slots.push([x0, cy - 15], [x0, cy + 15]);
            if (t === 0) slots.push([x0 - 15, cy]);
            if (t === nm - 1) slots.push([x0 + 15, cy]);
          }
          others.forEach(function (e, j) { var sl = slots[j] || [cx + (j - slots.length - 1) * 8, cy + 26]; place(e, sl[0], sl[1]); });
        } else {
          place(mid, cx, cy);
          rest.forEach(function (e, j) {
            var ang = mid === 'O' && rest.length === 2 ? (j ? 0.5 : -0.5) * 1.9 + Math.PI / 2 : Math.PI + j * Math.PI * 2 / rest.length;
            place(e, cx + Math.cos(ang) * 16, cy + Math.sin(ang) * 16);
          });
        }
      });
      Object.keys(out).forEach(function (e) { out[e].sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); });
      return out;
    }
    var A = lay(inst[0]), B = lay(inst[1]), T = 'dur="6s" repeatCount="indefinite"', h = '';
    Object.keys(A).forEach(function (e) {
      A[e].forEach(function (p, i) {
        var q = B[e][i], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2 + (i % 2 ? 10 : -10);
        var light = e === 'H' || e === 'Ag' || e === 'S' || e === 'F';
        var f = function (z) { return z[0].toFixed(1) + ' ' + z[1].toFixed(1); };
        h += '<g><circle r="' + (e === 'H' ? 6 : 8) + '" fill="' + C.col(e) + '" stroke="#0006"/>' + (e === 'H' ? '' : '<text y="3.5" text-anchor="middle" font-size="' + (e.length > 1 ? 7 : 9) + '" font-weight="800" fill="' + (light ? '#141833' : '#fff') + '">' + e + '</text>') +
          '<animateTransform attributeName="transform" type="translate" values="' + f(p) + ';' + f(p) + ';' + f([mx, my]) + ';' + f(q) + ';' + f(q) + '" keyTimes="0;.22;.42;.62;1" ' + T + '/></g>';
      });
    });
    var tally = P.els.map(function (e) { var n = 0; P.comps.forEach(function (c, i) { if (!c.side) n += (c.atoms[e] || 0) * co[i]; }); return '<b>' + n + ' ' + e + '</b>'; }).join(', ');
    return '<figure class="cylfig" style="margin:8px auto 0"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%" role="img" aria-label="the reactant atoms rearranging into the products">' +
      '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151833" stroke="#5d6390" stroke-width="2"/>' +
      '<text x="12" y="18" font-size="10" font-weight="800" fill="#a4aaca">reactants (before)<animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;.22;.3;.97;1" ' + T + '/></text>' +
      '<text x="12" y="18" font-size="10" font-weight="800" fill="#3ecf8e" opacity="0">products (after)<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.55;.62;.97;1" ' + T + '/></text>' + h + '</svg>' +
      '<figcaption style="max-width:300px">Same atoms before and after (' + tally + '), just rearranged into new molecules.</figcaption></figure>';
  };
  C.balancer = function (el, eq, o) {
    o = o || {};
    var P = C.parseEquation(eq), coefs = P.comps.map(function () { return 1; }), hints = 0, solved = false, shown = false;
    var h = '<div class="equation">', last = 0;
    P.comps.forEach(function (c, i) {
      if (i > 0) h += c.side !== last ? '<div class="arrow">→</div>' : '<div class="op">+</div>';
      last = c.side;
      h += '<div class="comp"><div class="coefbox"><button class="step" data-i="' + i + '" data-d="-1" aria-label="less">−</button>' +
        '<input class="coef" type="number" min="1" max="99" inputmode="numeric" data-i="' + i + '" value="1" aria-label="number in front of ' + c.f + '">' +
        '<button class="step" data-i="' + i + '" data-d="1" aria-label="more">+</button></div>' +
        '<div class="formula" data-i="' + i + '" tabindex="0" role="button" title="Why can’t I change this?">' + C.fmt(c.f) + (o.states && o.states[i] ? '<span class="state">' + o.states[i] + '</span>' : '') + '</div>' +
        '<div class="mols" data-m="' + i + '"></div><div class="count-label" data-l="' + i + '"></div></div>';
    });
    h += '</div><div class="actions">' + (o.how ? '<button class="btn showhow" data-a="how"><span class="q">?</span> Show me how</button>' : '') + '<button class="btn primary" data-a="check">Check Answer</button><button class="btn" data-a="hint">Show Hint</button>' +
      '<button class="btn" data-a="show" hidden>Show answer</button><button class="btn" data-a="reset">Start over</button>' +
      '<button class="btn good" data-a="next" hidden>' + (o.next || 'Next →') + '</button></div><div class="msg"></div>' +
      '<div class="tally"><h3>Atom Counter</h3><div class="sub">Atoms = big number × small number. A row turns green when both sides match.</div>' +
      '<div class="thead"><div>Left side (reactants)</div><div>Element</div><div>Right side (products)</div></div><div class="rows"></div></div>';
    el.innerHTML = h;
    var q = function (s) { return el.querySelector(s); }, qa = function (s) { return el.querySelectorAll(s); };

    function msg(t, kind) { var m = q('.msg'); m.className = 'msg' + (t ? ' show ' + kind : ''); m.innerHTML = t; }
    function totals() {
      var L = {}, R = {}, math = {};
      P.els.forEach(function (e) { L[e] = 0; R[e] = 0; math[e] = [[], []]; });
      P.comps.forEach(function (c, i) { c.order.forEach(function (e) { (c.side ? R : L)[e] += coefs[i] * c.atoms[e]; math[e][c.side].push(coefs[i] + '×' + c.atoms[e]); }); });
      return { L: L, R: R, math: math };
    }
    function dots(e, n) { var cap = 24, s = ''; for (var k = 0; k < Math.min(n, cap); k++) s += C.atom(e, 18); if (n > cap) s += '<span class="more">+' + (n - cap) + '</span>'; return s; }
    function update(typing) {
      var T = totals();
      P.comps.forEach(function (c, i) {
        var inp = q('.coef[data-i="' + i + '"]');
        if (!typing || document.activeElement !== inp) inp.value = coefs[i];
        inp.classList.toggle('one', coefs[i] === 1);
        var one = C.molecule(c.atoms, c.order, { px: 40, label: c.f });
        if (!one) one = '<span class="chips">' + c.order.map(function (e) { return '<span class="chip" style="background:' + C.col(e) + ';color:' + C.textOn(e) + '">' + c.atoms[e] + ' ' + e + '</span>'; }).join('') + '</span>';
        var n = coefs[i], show = Math.min(n, 6), m = '';
        for (var k = 0; k < show; k++) m += '<span class="mol">' + one + '</span>';
        if (n > show) m += '<span class="more">+' + (n - show) + ' more</span>';
        q('[data-m="' + i + '"]').innerHTML = m;
        q('[data-l="' + i + '"]').textContent = n + (n === 1 ? ' molecule' : ' molecules');
      });
      q('.rows').innerHTML = P.els.map(function (e) {
        var ok = T.L[e] === T.R[e];
        return '<div class="trow' + (ok ? ' ok' : '') + '"><div class="tside left"><div class="tdots">' + dots(e, T.L[e]) + '</div><div class="tmath">' + T.math[e][0].join(' + ') + ' = ' + T.L[e] + '</div></div>' +
          '<div class="tmid"><div class="el">' + e + '</div><div class="nums">' + T.L[e] + ' | ' + T.R[e] + '</div><div class="mark">' + (ok ? '✓ matches' : T.L[e] < T.R[e] ? 'left needs more' : 'right needs more') + '</div></div>' +
          '<div class="tside right"><div class="tdots">' + dots(e, T.R[e]) + '</div><div class="tmath">' + T.math[e][1].join(' + ') + ' = ' + T.R[e] + '</div></div></div>';
      }).join('');
      if (!solved && q('.msg').classList.contains('win')) msg('', '');
    }
    function setCoef(i, v) {
      if (solved) return;
      if (v < 1) { C.toast('The smallest number in front is 1. Every substance has to be in the reaction.'); v = 1; }
      coefs[i] = Math.min(v, 99); update();
      var inp = q('.coef[data-i="' + i + '"]'); inp.classList.remove('pop'); void inp.offsetWidth; inp.classList.add('pop');
    }
    function status() { var T = totals(); return { T: T, bad: P.els.filter(function (e) { return T.L[e] !== T.R[e]; }), g: coefs.reduce(C.gcd) }; }
    function eqHtml() {
      var parts = []; P.comps.forEach(function (c, i) { if (i > 0) parts.push(c.side !== P.comps[i - 1].side ? '→' : '+'); parts.push((coefs[i] > 1 ? coefs[i] + ' ' : '') + C.fmt(c.f) + (o.states && o.states[i] ? '<span class="state">' + o.states[i] + '</span>' : '')); });
      return parts.join(' ');
    }
    function check() {
      if (solved) return;
      var st = status();
      if (st.bad.length) { var hb = q('[data-a="how"]'); if (hb) { hb.classList.remove('glow'); void hb.offsetWidth; hb.classList.add('glow'); } msg('Not balanced yet. ' + st.bad.map(function (e) { return '<b>' + e + '</b> (' + st.T.L[e] + ' left, ' + st.T.R[e] + ' right)'; }).join(', ') + (st.bad.length > 1 ? ' don’t' : ' doesn’t') + ' match.', 'warn'); return; }
      if (st.g > 1) { msg('Every element matches. Nice! But these aren’t the smallest numbers: every number can be divided by <b>' + st.g + '</b>. Divide them all and check again.', 'info'); return; }
      win();
    }
    function win() {
      solved = true;
      var stars = shown ? 0 : hints === 0 ? 3 : hints === 1 ? 2 : 1;
      msg((shown ? 'Here is the balanced equation. Study it, then try the next one on your own.' : '<b>Balanced!</b> ' + C.pick(['Great work!', 'You got it!', 'Nailed it!', 'Atoms conserved!', 'Perfect balance!']) + ' ' + C.starRow(stars)) +
        '<div class="final">' + eqHtml() + '</div>' + (C.rearrange(P, coefs) ? '<div class="art center">' + C.rearrange(P, coefs) + '</div>' : ''), 'win');
      ['check', 'hint', 'show', 'how'].forEach(function (a) { var b = q('[data-a="' + a + '"]'); if (b) b.hidden = true; });
      q('[data-a="next"]').hidden = !o.onNext;
      qa('.step').forEach(function (b) { b.disabled = true; }); qa('.coef').forEach(function (b) { b.disabled = true; });
      if (!shown) C.confetti();
      if (o.onWin) o.onWin(stars, shown);
    }
    function hint() {
      var st = status(), ans = P.answer;
      if (!st.bad.length) { msg(st.g > 1 ? 'Hint: all the atoms match. Now divide every number by ' + st.g + ' to get the smallest numbers.' : 'Everything matches. Press <b>Check Answer</b>!', 'info'); return; }
      hints++;
      var appear = {}; P.els.forEach(function (e) { appear[e] = P.comps.filter(function (c) { return c.atoms[e]; }).length; });
      var pick = st.bad.slice().sort(function (a, b) { function s(e) { return appear[e] + (e === 'H' ? 2 : 0) + (e === 'O' ? 3 : 0); } return s(a) - s(b); })[0];
      if (hints === 1) { msg('Hint 1: Look at <b>' + pick + '</b>. The left side has <b>' + st.T.L[pick] + '</b> and the right side has <b>' + st.T.R[pick] + '</b>.' + (pick === 'O' || pick === 'H' ? '' : ' Fix ' + pick + ' before H and O.'), 'info'); return; }
      var wrong = P.comps.map(function (c, i) { return i; }).filter(function (i) { return coefs[i] !== ans[i]; });
      var withEl = wrong.filter(function (i) { return P.comps[i].atoms[pick]; }), i = (withEl.length ? withEl : wrong)[0];
      if (i === undefined) { msg('Hint: compare the rows in the Atom Counter.', 'info'); return; }
      msg('Hint ' + hints + ': Put <b>' + ans[i] + '</b> in front of <b>' + C.fmt(P.comps[i].f) + '</b>. Then watch what changes in the Atom Counter.', 'info');
      q('[data-a="show"]').hidden = false;
    }
    qa('.step').forEach(function (b) { b.onclick = function () { setCoef(+b.dataset.i, coefs[+b.dataset.i] + (+b.dataset.d)); }; });
    qa('.coef').forEach(function (inp) {
      inp.oninput = function () { var v = parseInt(inp.value, 10); if (v >= 1 && v <= 99) { coefs[+inp.dataset.i] = v; update(true); } };
      inp.onblur = function () { inp.value = coefs[+inp.dataset.i]; };
      inp.onfocus = function () { inp.select(); };
    });
    if (!el._subtip) { el._subtip = 1; el.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.formula')) C.toast(SUBTIP); }); el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('formula')) { e.preventDefault(); C.toast(SUBTIP); } }); }
    q('[data-a="check"]').onclick = check;
    if (o.how) q('[data-a="how"]').onclick = o.how;
    q('[data-a="hint"]').onclick = hint;
    q('[data-a="show"]').onclick = function () { coefs = P.answer.slice(); shown = true; update(); win(); };
    q('[data-a="reset"]').onclick = function () { if (solved && !shown) return; coefs = coefs.map(function () { return 1; }); solved = false; shown = false; update(); msg('', '');
      ['check', 'hint'].forEach(function (a) { q('[data-a="' + a + '"]').hidden = false; }); q('[data-a="next"]').hidden = true;
      qa('.step').forEach(function (b) { b.disabled = false; }); qa('.coef').forEach(function (b) { b.disabled = false; }); };
    q('[data-a="next"]').onclick = function () { if (o.onNext) o.onNext(); };
    update();
    /* Watch an example: the controls are locked and a Next step button walks through o.demo = [[coefs], 'why'] */
    if (o.demo) {
      var at = 0;
      ['check', 'hint', 'reset'].forEach(function (a) { q('[data-a="' + a + '"]').hidden = true; });
      qa('.step').forEach(function (b) { b.disabled = true; }); qa('.coef').forEach(function (b) { b.disabled = true; });
      qa('.formula').forEach(function (f) { f.onclick = null; });
      var nb = q('[data-a="next"]');
      var go = function () {
        var s = o.demo[at]; coefs = s[0].slice(); update();
        P.comps.forEach(function (c, i) { var inp = q('.coef[data-i="' + i + '"]'); inp.classList.remove('pop'); void inp.offsetWidth; inp.classList.add('pop'); });
        msg('<div class="steptag">Step ' + (at + 1) + ' of ' + o.demo.length + '</div>' + s[1], at === o.demo.length - 1 ? 'win' : 'info');
        nb.hidden = false; nb.textContent = at === o.demo.length - 1 ? (o.next || 'Now you try →') : 'Next step →';
      };
      nb.onclick = function () { if (at < o.demo.length - 1) { at++; go(); } else if (o.onNext) o.onNext(); };
      go();
    }
  };

  /* ---------- the Balance It! pages ---------- */
  var esc = C.esc;
  C.pageBalance = function (stage, lvId, pz) {
    var lv = C.BAL_LEVELS.filter(function (l) { return l.id === lvId; })[0];
    if (!lv) {      /* the level list */
      stage.innerHTML = '<div class="card"><a class="back" href="#/unit/8">↩ Return to Unit 8</a><h2>⚖️ Balance It!</h2><p class="lead">Atoms are never made or destroyed in a reaction. Make the same atoms show up on both sides by changing <b>only the big numbers in front</b>.</p>' +
        '<div class="grid">' + C.BAL_LEVELS.map(function (l) {
          var t = 0, done = 0; l.eqs.forEach(function (e) { var s = C.stars(C.balId(l.id, e)); if (s !== null) { done++; t += s; } });
          return '<a class="tile" href="#/balance/' + l.id + '"><span class="ticon">' + l.icon + '</span><b>' + l.name + '</b><span class="tsub">' + esc(l.blurb) + '</span><span class="tprog">' + done + ' of ' + l.eqs.length + ' done · ★ ' + t + '</span></a>';
        }).join('') + '</div></div>' + helpCard();
      return;
    }
    if (pz == null || isNaN(pz)) { var f = lv.eqs.findIndex(function (e) { return C.stars(C.balId(lv.id, e)) === null; }); pz = f < 0 ? 0 : f; }
    pz = Math.max(0, Math.min(lv.eqs.length - 1, pz));
    var eq = lv.eqs[pz], id = C.balId(lv.id, eq);
    stage.innerHTML = '<div class="card"><div class="levelhead"><a class="back" href="#/balance">← All types</a><h2>' + lv.icon + ' ' + lv.name + '</h2><span class="blurb">' + esc(lv.blurb) + '</span>' +
      '<div class="pdots">' + lv.eqs.map(function (e, i) { var s = C.stars(C.balId(lv.id, e)); return '<a class="pdot' + (s === null ? '' : s === 0 ? ' seen' : ' s' + s) + (i === pz ? ' on' : '') + '" href="#/balance/' + lv.id + '/' + i + '">' + (i + 1) + '</a>'; }).join('') + '</div></div>' +
      '<div class="modebar"><button class="mode" data-m="ex">👀 Watch an example</button><button class="mode" data-m="go">✏️ Practice</button></div><div id="bal"></div></div>' + helpCard();
    var last = pz === lv.eqs.length - 1, idx = C.BAL_LEVELS.indexOf(lv), nextLv = C.BAL_LEVELS[idx + 1], ex = C.BAL_EXAMPLES[lv.id];
    function mode(m) { stage.querySelectorAll('.mode').forEach(function (b) { b.classList.toggle('on', b.dataset.m === m); }); }
    function practice() {
      mode('go');
      C.balancer(document.getElementById('bal'), eq, {
        how: function () { C.balancer(document.getElementById('bal'), eq, { demo: C.balSteps(eq), next: 'Now try it yourself →', onNext: practice }); },
        next: last ? (nextLv ? 'Next: ' + nextLv.name + ' →' : 'Back to all types') : 'Next puzzle →',
        onWin: function (stars) { C.setStars(id, stars); var d = stage.querySelector('.pdot.on'); if (d) d.className = 'pdot on ' + (stars ? 's' + stars : 'seen'); },
        onNext: function () { location.hash = last ? (nextLv ? '#/balance/' + nextLv.id + '/0' : '#/balance') : '#/balance/' + lv.id + '/' + (pz + 1); }
      });
    }
    function example() { mode('ex'); C.balancer(document.getElementById('bal'), ex.eq, { demo: ex.steps, next: 'Now you try →', onNext: practice }); }
    stage.querySelector('[data-m="ex"]').onclick = example;
    stage.querySelector('[data-m="go"]').onclick = practice;
    /* first visit to a type: start with its worked example */
    var any = lv.eqs.some(function (e) { return C.stars(C.balId(lv.id, e)) !== null; });
    if (!any && pz === 0) example(); else practice();
  };
  function helpCard() {
    return '<details class="card help"><summary>How do I balance an equation?</summary><ol>' +
      '<li>Change only the <b>big numbers in front</b> (coefficients). Use the + and − buttons.</li>' +
      '<li><b>Never change the small numbers</b> (subscripts). H<sub>2</sub>O is water, but H<sub>2</sub>O<sub>2</sub> is hydrogen peroxide.</li>' +
      '<li>Watch the <b>Atom Counter</b>. Each row turns green when that element matches on both sides.</li>' +
      '<li>Start with an element that is in only one substance on each side. Save H and O for last.</li>' +
      '<li>Count with <b>big number × small number</b>. 3 H<sub>2</sub>O has 3 × 2 = 6 H atoms and 3 × 1 = 3 O atoms.</li>' +
      '<li>Keep groups like SO<sub>4</sub> together when they show up on both sides. Count them as one piece.</li>' +
      '<li>When every row is green, use the smallest whole numbers, then press <b>Check Answer</b>.</li></ol></details>';
  }
})();
