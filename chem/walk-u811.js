/* asl.cool/chem: "Watch it step by step" walkthroughs for Semester 2, Units 8 to 11 (2026-12-12).
   Unit 8 Reactions (eqbasics, rxtypes, predict, predict-a), Unit 9 Solutions and Moles (solbasics, solcurves, moles, moles-a),
   Unit 10 Stoichiometry (stoich, stoich-a), Unit 11 Acids and Bases (acids, acids-a, ph).
   Each skill has a plain walkthrough; the main mode chips also have 'skill:mode' ones. Every example uses its OWN substances
   and numbers, so a walkthrough never hands a student the answer to the problem they just missed. Player: walk.js. */
(function () {
  var C = window.Chem; if (!C || !C.walk) return;
  var W = C.wd, K = C.WC;
  var RED = '#dc2626', BLU = '#2563eb', MOLC = '#a685f2', CARD = '#1e2142', EDGE = '#5d6390', CU = '#c2763a';
  var SUBS = '₀₁₂₃₄₅₆₇₈₉';

  /* ---------- small helpers ---------- */
  function u(f) { return String(f).replace(/\d/g, function (d) { return SUBS.charAt(+d); }); }
  function t(x, y, s, o) { return W.t(+(+x).toFixed(1), +(+y).toFixed(1), s, o); }
  function grp(inner, cls, st) { return '<g' + (cls ? ' class="' + cls + '"' : '') + (st ? ' style="' + st + '"' : '') + '>' + inner + '</g>'; }
  function dl(s) { return 'animation-delay:' + s + 's'; }
  function Y_(s) { return '<tspan fill="' + K.yellow + '">' + s + '</tspan>'; }
  function G_(s) { return '<tspan fill="' + K.good + '">' + s + '</tspan>'; }
  function B_(s) { return '<tspan fill="' + K.blue + '">' + s + '</tspan>'; }
  function R_(s) { return '<tspan fill="' + K.bad + '">' + s + '</tspan>'; }
  var OK = ' ' + G_('✓'), NO = ' ' + R_('✗');
  /* subscript letter inside SVG text (M with a small a) */
  function sb(s) { return '<tspan dy="6" font-size="16">' + s + '</tspan><tspan dy="-6"></tspan>'; }
  function sp(s) { return '<tspan dy="-9" font-size="16">' + s + '</tspan><tspan dy="9"></tspan>'; }
  /* fade in with SMIL (playing step) or just the picture (earlier step) */
  function fade(inner, now, begin, dur) {
    if (!now) return inner;
    return '<g opacity="0"><animate attributeName="opacity" from="0" to="1" begin="' + (begin || 0) + 's" dur="' + (dur || 0.5) + 's" fill="freeze"/>' + inner + '</g>';
  }
  function vanish(inner, now, begin, dur) {
    if (!now) return '';
    return '<g><animate attributeName="opacity" from="1" to="0" begin="' + (begin || 0) + 's" dur="' + (dur || 0.4) + 's" fill="freeze"/>' + inner + '</g>';
  }
  /* inner is drawn at its END place; while playing it slides there from (dx, dy) */
  function from(inner, dx, dy, now, dur, begin) { return W.slide(inner, +dx.toFixed(1), +dy.toFixed(1), 0, 0, now, dur || 1, begin || 0); }
  /* the same, along a bent path through (mx, my) */
  function arc(inner, dx, dy, mx, my, now, dur, begin) {
    if (!now) return inner;
    var a = dx.toFixed(1) + ' ' + dy.toFixed(1);
    return '<g transform="translate(' + a + ')"><animateTransform attributeName="transform" type="translate" values="' + a + ';' + mx.toFixed(1) + ' ' + my.toFixed(1) + ';0 0" keyTimes="0;.5;1" dur="' + (dur || 1.4) + 's" begin="' + (begin || 0) + 's" fill="freeze"/>' + inner + '</g>';
  }
  function colorTo(attr, c1, c2, now, begin, dur) { return now ? '<animate attributeName="' + attr + '" from="' + c1 + '" to="' + c2 + '" begin="' + (begin || 0) + 's" dur="' + (dur || 0.8) + 's" fill="freeze"/>' : ''; }
  /* rough text width, to place pieces of a line */
  function tw(s, size) {
    var p = String(s).replace(/<[^>]*>/g, ''), n = 0;
    for (var i = 0; i < p.length; i++) { var ch = p.charAt(i); n += ch === ' ' ? 0.3 : '₀₁₂₃₄₅₆₇₈₉⁺⁻²³'.indexOf(ch) >= 0 ? 0.45 : /[MmWw]/.test(ch) ? 0.88 : /[il.,:;|()]/.test(ch) ? 0.3 : 0.6; }
    return n * size;
  }
  function line(x1, y1, x2, y2, c, w, extra) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || K.ink) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"' + (extra || '') + '/>'; }
  function strike(x, y, w, delay) { return '<line class="w-tr" x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + (x + w).toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + K.bad + '" stroke-width="2.5" stroke-linecap="round" style="' + dl(delay || 0) + '"/>'; }
  function tile(cx, cy, w, h, label, col, size) { return W.box(cx - w / 2, cy - h / 2, w, h, { c: col || EDGE, fill: CARD, sw: 2 }) + t(cx, cy + (size || 20) * 0.36, label, { size: size || 20 }); }

  /* atoms: the site's shaded balls (C.ball). Radius keeps the symbol 16px or bigger. */
  function rad(e) { return e === 'H' ? 16 : e.length > 1 ? 19 : 18; }
  function ball(e, x, y, r) { return C.ball(e, x, y, r || rad(e), true); }
  var SH = {
    H2: [['H', -14, 0], ['H', 14, 0]], O2: [['O', -16, 0], ['O', 16, 0]], Cl2: [['Cl', -17, 0], ['Cl', 17, 0]],
    CO: [['C', -16, 0], ['O', 16, 0]], CO2: [['O', -32, 0], ['C', 0, 0], ['O', 32, 0]], H2O: [['H', -21, 15], ['H', 21, 15], ['O', 0, 0]],
    Ca: [['Ca', 0, 0]], Li: [['Li', 0, 0]], Ag: [['Ag', 0, 0]], S: [['S', 0, 0]], Mg: [['Mg', 0, 0]], Cu: [['Cu', 0, 0]],
    CaO: [['Ca', -18, 0], ['O', 18, 0]], LiCl: [['Li', -18, 0], ['Cl', 18, 0]], AgCl: [['Ag', -18, 0], ['Cl', 18, 0]],
    SO2: [['O', -28, 13], ['O', 28, 13], ['S', 0, 0]], N2O: [['N', -34, 0], ['N', 0, 0], ['O', 34, 0]],
    HBr: [['H', -16, 0], ['Br', 17, 0]], LiOH: [['Li', -30, 0], ['O', 6, 0], ['H', 32, 0]], HF: [['H', -15, 0], ['F', 16, 0]],
    Ag2S: [['Ag', -36, 14], ['Ag', 36, 14], ['S', 0, 0]]
  };
  function mol(f, x, y) { return SH[f].map(function (a) { return ball(a[0], x + a[1], y + a[2]); }).join(''); }
  /* an ion: red = positive, blue = negative (the site's colors) */
  function ion(x, y, lab, pos, r) {
    r = r || 22;
    return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + (pos ? RED : BLU) + '" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>' + t(x, y + 6, lab, { size: 16, c: '#fff', w: 800 });
  }
  /* a small + or − particle, like the site's beaker pictures */
  function pm(x, y, pos) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="12" fill="' + (pos ? RED : BLU) + '"/>' + t(x, y + 6, pos ? '+' : '−', { size: 18, c: '#fff', w: 900 }); }
  function molDot(x, y, r) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (r || 11) + '" fill="' + MOLC + '" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/>'; }
  function beaker(x1, x2, top, bot, wt, tint) {
    return '<rect x="' + (x1 + 2) + '" y="' + wt + '" width="' + (x2 - x1 - 4) + '" height="' + (bot - wt - 1) + '" fill="' + (tint || 'rgba(74,176,245,.18)') + '"/>' +
      '<path d="M' + x1 + ' ' + top + ' V' + (bot - 6) + ' a6 6 0 0 0 6 6 H' + (x2 - 6) + ' a6 6 0 0 0 6 -6 V' + top + '" fill="none" stroke="#a4aaca" stroke-width="3"/>';
  }
  /* a line of unit math: num unit × (top / bottom) = result, with canceled units struck out */
  function calc(yc, o, delay) {
    var S = o.size || 18, x = o.x || 24, h = '', gap = 6, d = delay || 0;
    h += t(x, yc + 6, o.num, { a: 'start', size: S }); x += tw(o.num, S) + gap;
    var ux = x, uw = tw(o.unit, S); h += t(x, yc + 6, o.unit, { a: 'start', size: S }); x += uw + 14;
    h += t(x, yc + 6, '×', { size: S }); x += 16;
    var topW = tw(o.tnum, S) + gap + tw(o.tunit, S), botW = tw(o.bnum, S) + gap + tw(o.bunit, S), fw = Math.max(topW, botW) + 12, fx = x + fw / 2;
    var tx = fx - topW / 2, bx = fx - botW / 2, bux = bx + tw(o.bnum, S) + gap, buw = tw(o.bunit, S);
    h += t(tx, yc - 7, o.tnum, { a: 'start', size: S, c: o.tc || K.ink }) + t(tx + tw(o.tnum, S) + gap, yc - 7, o.tunit, { a: 'start', size: S, c: o.tc || K.ink });
    h += t(bx, yc + 21, o.bnum, { a: 'start', size: S }) + t(bux, yc + 21, o.bunit, { a: 'start', size: S });
    h += line(x.toFixed(1), yc, (x + fw).toFixed(1), yc, K.ink, 2);
    x += fw + 14; h += t(x, yc + 6, '=', { size: S }); x += 16;
    h += t(x, yc + 6, o.res, { a: 'start', size: S, c: K.yellow }); calc.last = { x: x, w: tw(o.res, S), y: yc };
    h += strike(ux - 2, yc, uw + 4, d + 0.7) + strike(bux - 2, yc + 15, buw + 4, d + 1.0);
    return grp(h, 'w-in', dl(d));
  }
  /* a row of molecules for an equation: items [[formula, x, copies]]; fresh = index whose 2nd copy is new this step */
  function molRow(items, plus, arrow, fresh, now) {
    var h = '';
    plus.forEach(function (x) { h += t(x, 136, '+', { size: 30 }); });
    h += W.arrow(arrow[0], 126, arrow[1], 126, { c: K.ink });
    items.forEach(function (it, i) {
      var f = it[0], x = it[1], n = it[2];
      if (n === 1) h += mol(f, x, 126);
      else if (i === fresh && now) h += from(mol(f, x, 100), 0, 26, true, 0.8, 0.2) + fade(from(mol(f, x, 152), 0, 40, true, 0.8, 0.7), true, 0.7, 0.4);
      else h += mol(f, x, 100) + mol(f, x, 152);
      h += t(x, 206, (n > 1 ? Y_(n) + ' ' : '') + u(f), { size: 22 });
    });
    return h;
  }
  function heads(lx, rx) { return t(lx, 34, 'reactants (start)', { size: 18, c: K.mute }) + t(rx, 34, 'products (made)', { size: 18, c: K.mute }); }

  /* =====================================================================================
     UNIT 8: REACTIONS
     ===================================================================================== */

  /* ---------- Equation Basics: balance 2 CO + O2 -> 2 CO2, drawn as atom balls ---------- */
  function coRow(n, fresh, now) {
    return heads(190, 515) + t(390, 112, 'yields', { size: 16, c: K.mute }) +
      molRow([['CO', 105, n[0]], ['O2', 280, n[1]], ['CO2', 515, n[2]]], [190], [355, 425], fresh, now);
  }
  function cnt2(a, b) { return t(320, 248, a, { size: 19 }) + t(320, 282, b, { size: 19 }); }
  C.walk.reg('eqbasics', { title: 'Balance an equation by counting atoms', steps: [
    { cap: 'The <b>reactants</b> (what you start with) go on the left. The <b>products</b> (what is made) go on the right. The arrow means <b>yields</b>.',
      svg: function (now) { return grp(coRow([1, 1, 1], -1, now), 'w-pop'); } },
    { cap: 'The small number is a <b>subscript</b>: atoms in ONE molecule. O₂ is 2 O atoms stuck together. Never change a subscript: that makes a different substance.',
      svg: function (now) {
        return '<circle cx="280" cy="126" r="46" fill="none" stroke="' + K.yellow + '" stroke-width="3" stroke-dasharray="7 6" class="w-pulse"/>' +
          grp(t(320, 262, 'O₂: the small ' + Y_('2') + ' = 2 O atoms in one molecule', { size: 19 }), 'w-in', dl(0.3));
      } },
    { clear: true, cap: 'Count each element on both sides. C: 1 and 1. O: <b>3 on the left</b> (1 + 2) but <b>2 on the right</b>. Not balanced yet.',
      svg: function (now) { return coRow([1, 1, 1], -1, false) + grp(cnt2('C:  1 on the left,  1 on the right' + OK, 'O:  1 + 2 = 3 on the left,  2 on the right' + NO), 'w-in'); } },
    { clear: true, cap: 'Put a <b>coefficient</b> (a big number in front): <b>2 CO₂</b> means 2 whole molecules. Now O is 4 on the right, but C is 2 on the right and only 1 on the left.',
      svg: function (now) { return coRow([1, 1, 2], 2, now) + grp(cnt2('C:  1 on the left,  2 on the right' + NO, 'O:  3 on the left,  2 × 2 = 4 on the right' + NO), 'w-in', dl(1.2)); } },
    { clear: true, cap: 'Put a <b>2 in front of CO</b>. C: 2 and 2. O: 2 + 2 = 4 on the left and 4 on the right. Every element matches.',
      svg: function (now) { return coRow([2, 1, 2], 0, now) + grp(cnt2('C:  2 on the left,  2 on the right' + OK, 'O:  2 + 2 = 4 on the left,  4 on the right' + OK), 'w-in', dl(1.2)); } },
    { cap: 'Rule: change only the <b>coefficients</b>, never the subscripts. Balanced = <b>every element</b> has the same count on both sides: 2 CO + O₂ → 2 CO₂.',
      svg: function (now) { return grp(W.box(26, 48, 588, 172, { c: K.good, sw: 3 }) + t(320, 72, '✓ balanced', { size: 18, c: K.good }), 'w-pop'); } }
  ] });

  /* counting atoms: 3 Al(OH)3, count the O */
  function alBox(bx, by, ghostO) {
    var h = W.box(bx, by, 175, 95, { c: EDGE, fill: CARD }) + t(bx + 87, by - 8, 'Al(OH)₃', { size: 16, c: K.mute }) + ball('Al', bx + 32, by + 48);
    for (var i = 0; i < 3; i++) {
      h += ball('H', bx + 78 + i * 36, by + 64);
      if (!ghostO) h += ball('O', bx + 78 + i * 36, by + 30);
      else h += '<circle cx="' + (bx + 78 + i * 36) + '" cy="' + (by + 30) + '" r="18" fill="none" stroke="' + EDGE + '" stroke-width="2" stroke-dasharray="4 4"/>';
    }
    return h;
  }
  var AL_X = [40, 233, 426];
  C.walk.reg('eqbasics:count', { title: 'Count atoms: coefficient × subscript', steps: [
    { cap: 'Two kinds of numbers. The big <b>coefficient</b> in front counts copies. A small <b>subscript</b> after ( ) multiplies <b>everything inside</b> the ( ).',
      svg: function (now) {
        return grp(t(190, 132, '3', { size: 56, c: K.yellow }) + t(320, 132, 'Al(OH)', { size: 56 }) + t(434, 146, '3', { size: 36, c: K.blue }), 'w-pop') +
          grp(W.arrow(165, 210, 188, 150, { c: K.yellow }) + t(150, 236, 'coefficient = 3 copies', { size: 18, c: K.yellow }), 'w-in', dl(0.6)) +
          grp(W.arrow(470, 210, 440, 156, { c: K.blue }) + t(480, 236, '× everything in ( )', { size: 18, c: K.blue }), 'w-in', dl(1.1));
      } },
    { clear: true, cap: 'One Al(OH)₃: each <b>OH</b> group has 1 O and 1 H, and the 3 after the ( ) means 3 groups. So one Al(OH)₃ has <b>3 O</b>.',
      svg: function (now) {
        return t(320, 28, '3 Al(OH)₃: count the O atoms', { size: 18, c: K.mute }) + grp(alBox(AL_X[0], 60), 'w-pop') +
          grp(t(320, 190, 'one Al(OH)₃:  3 O,  3 H,  1 Al', { size: 20 }), 'w-in', dl(0.5));
      } },
    { cap: 'The coefficient <b>3</b> means 3 copies of the whole formula.',
      svg: function (now) { return fade(from(alBox(AL_X[1], 60), 240, 0, now, 0.9, 0.1), now, 0.1, 0.4) + fade(from(alBox(AL_X[2], 60), 240, 0, now, 0.9, 0.7), now, 0.7, 0.4); } },
    { clear: true, cap: 'Pull out every O: <b>3 in each copy × 3 copies = 9 O atoms</b>.',
      svg: function (now) {
        var h = t(320, 28, '3 Al(OH)₃: count the O atoms', { size: 18, c: K.mute });
        AL_X.forEach(function (x) { h += alBox(x, 60, true); });
        for (var b = 0; b < 3; b++) for (var i = 0; i < 3; i++) {
          var k = b * 3 + i, tx = 176 + k * 36, ty = 222, sx = AL_X[b] + 78 + i * 36, sy = 90;
          h += from(ball('O', tx, ty), sx - tx, sy - ty, now, 0.6, 0.3 + k * 0.2);
        }
        return h + fade(t(320, 280, '3 × 3 = 9 O atoms', { size: 24, c: K.yellow }), now, 2.3, 0.5);
      } },
    { cap: 'Same way for the others: H = 3 × 3 = 9, Al = 1 × 3 = 3. Rule: <b>coefficient × subscript</b>. No number means 1.',
      svg: function (now) { return grp(t(220, 184, 'H:  3 × 3 = 9', { size: 18, c: K.blue }) + t(420, 184, 'Al:  1 × 3 = 3', { size: 18, c: K.blue }), 'w-in'); } }
  ] });

  /* conservation of mass: Ca + O2 -> 2 CaO is not balanced; 2 Ca + O2 -> 2 CaO is */
  function caRow(nCa, fresh, now) { return heads(185, 515) + molRow([['Ca', 105, nCa], ['O2', 265, 1], ['CaO', 515, 2]], [182], [345, 415], fresh, now); }
  /* a pan balance: left and right atom lists, beam angle (deg, + = right side down), from = start angle while playing */
  function balance(left, right, ang, a0, now, lm, rm) {
    var px = 320, py = 70, L = 160, h = '';
    h += line(px, py, px, 252, '#a4aaca', 5) + line(px - 40, 252, px + 40, 252, '#a4aaca', 5) + '<polygon points="' + (px - 10) + ',' + (py + 12) + ' ' + (px + 10) + ',' + (py + 12) + ' ' + px + ',' + (py - 4) + '" fill="' + K.yellow + '"/>';
    function rot(a) { return a + ' ' + px + ' ' + py; }
    var beam = '<rect x="' + (px - L - 4) + '" y="' + (py - 3) + '" width="' + (2 * L + 8) + '" height="7" rx="3" fill="#cfd3ea"/>';
    h += now && a0 !== ang ? '<g transform="rotate(' + rot(a0) + ')"><animateTransform attributeName="transform" type="rotate" from="' + rot(a0) + '" to="' + rot(ang) + '" begin=".4s" dur="1.2s" fill="freeze"/>' + beam + '</g>' : '<g transform="rotate(' + rot(ang) + ')">' + beam + '</g>';
    [[-1, left, lm], [1, right, rm]].forEach(function (s) {
      var cx = px + s[0] * L, list = s[1], g = line(cx - 66, 142, cx, py, EDGE, 1.5) + line(cx + 66, 142, cx, py, EDGE, 1.5) +
        '<path d="M' + (cx - 72) + ' 142 Q' + cx + ' 168 ' + (cx + 72) + ' 142 Z" fill="#2a2f57" stroke="#a4aaca" stroke-width="2"/>';
      var x0 = cx - (list.length - 1) * 17;
      list.forEach(function (e, i) { g += ball(e, x0 + i * 34, 124, e === 'O' ? 16 : 19); });
      g += t(cx, 196, s[2], { size: 18 });
      var d1 = s[0] * L * Math.sin(a0 * Math.PI / 180), d2 = s[0] * L * Math.sin(ang * Math.PI / 180);
      h += now && a0 !== ang ? '<g transform="translate(0 ' + d1.toFixed(1) + ')"><animateTransform attributeName="transform" type="translate" from="0 ' + d1.toFixed(1) + '" to="0 ' + d2.toFixed(1) + '" begin=".4s" dur="1.2s" fill="freeze"/>' + g + '</g>' : '<g transform="translate(0 ' + d2.toFixed(1) + ')">' + g + '</g>';
    });
    return h;
  }
  C.walk.reg('eqbasics:bal', { title: 'Is it balanced? Conservation of mass', steps: [
    { cap: 'Atoms are never made or destroyed: the <b>Law of Conservation of Mass</b>. To check an equation, count every element on both sides.',
      svg: function (now) { return grp(caRow(1, -1, now), 'w-pop'); } },
    { cap: '<b>Ca</b>: 1 on the left. On the right, 2 CaO × 1 Ca = 2. They don’t match.',
      svg: function (now) { return grp(t(320, 248, 'Ca:  1 on the left,  2 × 1 = 2 on the right' + NO, { size: 19 }), 'w-in'); } },
    { cap: '<b>O</b>: 2 on the left (one O₂). On the right, 2 CaO × 1 O = 2. O matches.',
      svg: function (now) { return grp(t(320, 282, 'O:  2 on the left,  2 × 1 = 2 on the right' + OK, { size: 19 }), 'w-in'); } },
    { clear: true, cap: 'One element doesn’t match, so it is <b>not balanced</b>. The right side would weigh more: 112.16 u vs. 72.08 u. Mass can’t appear from nowhere.',
      svg: function (now) {
        return balance(['Ca', 'O', 'O'], ['Ca', 'Ca', 'O', 'O'], 10, 0, now, '72.08 u', '112.16 u') +
          t(160, 285, 'left: Ca + O₂', { size: 16, c: K.mute }) + t(480, 285, 'right: 2 CaO', { size: 16, c: K.mute }) +
          fade(t(320, 30, 'not balanced', { size: 20, c: K.bad }), now, 1.6);
      } },
    { clear: true, cap: 'Fix it with a coefficient: <b>2 Ca</b> + O₂ → 2 CaO. Ca: 2 and 2. O: 2 and 2. Rule: balanced only when <b>every</b> element matches.',
      svg: function (now) {
        return balance(['Ca', 'Ca', 'O', 'O'], ['Ca', 'Ca', 'O', 'O'], 0, 10, now, '112.16 u', '112.16 u') +
          t(320, 285, Y_('2') + ' Ca + O₂ → 2 CaO', { size: 20 }) + fade(t(320, 30, 'balanced ✓', { size: 20, c: K.good }), now, 1.6);
      } }
  ] });

  /* word equation to formula equation: lithium + chlorine */
  C.walk.reg('eqbasics:word', { title: 'Words to a formula equation', steps: [
    { cap: 'Find the substances. What you start with are the <b>reactants</b>; what is made is the <b>product</b>. “Reacts with” means +. “To make” means →.',
      svg: function (now) {
        return t(320, 46, '“Solid lithium reacts with chlorine gas to make', { size: 20, c: K.mute }) + t(320, 74, 'solid lithium chloride.”', { size: 20, c: K.mute }) +
          grp(t(110, 150, 'lithium', { size: 20 }) + t(212, 150, '+', { size: 24 }) + t(310, 150, 'chlorine', { size: 20 }) + W.arrow(392, 144, 450, 144) + t(545, 150, 'lithium chloride', { size: 20 }), 'w-in', dl(0.4));
      } },
    { cap: 'Write the formulas. A metal alone is just its symbol: <b>Li</b>. Chlorine gas is diatomic: <b>Cl₂</b>. Lithium chloride comes from the charges: Li⁺ and Cl⁻ make <b>LiCl</b>.',
      svg: function (now) {
        return grp(t(110, 205, 'Li', { size: 30, c: K.yellow }) + t(110, 240, 'metal alone:', { size: 16, c: K.mute }) + t(110, 262, 'just the symbol', { size: 16, c: K.mute }), 'w-in') +
          grp(t(310, 205, 'Cl₂', { size: 30, c: K.yellow }) + t(310, 240, 'diatomic gas', { size: 16, c: K.mute }) + t(310, 262, '(comes in pairs)', { size: 16, c: K.mute }), 'w-in', dl(0.5)) +
          grp(t(545, 205, 'LiCl', { size: 30, c: K.yellow }) + t(545, 240, 'Li⁺ and Cl⁻', { size: 16, c: K.mute }) + t(545, 262, '(+1) + (−1) = 0', { size: 16, c: K.mute }), 'w-in', dl(1));
      } },
    { clear: true, cap: 'Add the <b>states</b> from the words: solid (s), gas (g). Then count: Cl is <b>2 on the left</b> but 1 on the right.',
      svg: function (now) {
        return t(320, 60, 'Li' + B_('(s)') + ' + Cl₂' + B_('(g)') + ' → LiCl' + B_('(s)'), { size: 30 }) +
          grp(t(220, 108, 'Li:  1 and 1' + OK, { size: 19 }) + t(420, 108, 'Cl:  2 and 1' + NO, { size: 19 }), 'w-in', dl(0.4)) +
          grp(mol('Li', 115, 210) + t(205, 220, '+', { size: 30 }) + mol('Cl2', 300, 210) + W.arrow(370, 210, 430, 210) + mol('LiCl', 530, 210), 'w-pop', dl(0.2));
      } },
    { clear: true, cap: 'Put a <b>2 in front of LiCl</b> for the 2 Cl. Now Li is 2 on the right, so put a <b>2 in front of Li</b>. Both match.',
      svg: function (now) {
        return t(320, 60, Y_('2') + ' Li' + B_('(s)') + ' + Cl₂' + B_('(g)') + ' → ' + Y_('2') + ' LiCl' + B_('(s)'), { size: 30 }) +
          grp(t(220, 108, 'Li:  2 and 2' + OK, { size: 19 }) + t(420, 108, 'Cl:  2 and 2' + OK, { size: 19 }), 'w-in', dl(1.3)) +
          mol('Li', 95, 210) + fade(from(mol('Li', 140, 210), 0, 40, now, 0.7, 0.6), now, 0.6) + t(205, 220, '+', { size: 30 }) + mol('Cl2', 300, 210) + W.arrow(370, 210, 430, 210) +
          mol('LiCl', 490, 210) + fade(from(mol('LiCl', 570, 210), 0, 40, now, 0.7, 0.1), now, 0.1);
      } },
    { clear: true, cap: 'Check four things: the right <b>formulas</b>, <b>diatomic</b> gases (H₂ N₂ O₂ F₂ Cl₂ Br₂ I₂), the <b>states</b>, and the <b>same atoms</b> on both sides. Two elements join into one product: this is <b>synthesis</b>.',
      svg: function (now) {
        var L = ['✓ formulas from the charges (LiCl)', '✓ diatomic gas written in pairs (Cl₂)', '✓ states from the words: (s) (g) (s)', '✓ same atoms on both sides'], h = t(320, 50, '2 Li(s) + Cl₂(g) → 2 LiCl(s)', { size: 28, c: K.good });
        L.forEach(function (s, i) { h += grp(t(140, 100 + i * 38, s, { size: 19, a: 'start' }), 'w-in', dl(0.3 + i * 0.4)); });
        return h + grp(t(320, 280, 'two elements → one product: synthesis', { size: 18, c: K.yellow }), 'w-in', dl(2));
      } }
  ] });

  /* ---------- Reaction Types: the lettered atoms of the site's "dance" pictures ---------- */
  var LCOL = { A: '#a685f2', B: '#3ecf8e', C: '#f59e42', D: '#f2668b' };
  function lb(L, x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="20" fill="' + LCOL[L] + '" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>' + t(x, y + 6, L, { size: 18, c: '#141833', w: 800 }); }
  function typeCard(name, pattern, ex, clue, motion) {
    return t(320, 36, name, { size: 26, c: K.yellow }) + motion + grp(t(320, 195, pattern, { size: 26 }), 'w-in', dl(1.2)) +
      grp(t(320, 238, 'Example: ' + ex, { size: 19, c: K.mute }), 'w-in', dl(1.6)) + grp(t(320, 280, clue, { size: 18, c: K.blue }), 'w-in', dl(2));
  }
  function flame(x, y) { return '<path class="w-pulse" d="M' + x + ' ' + (y - 34) + ' C' + (x + 22) + ' ' + (y - 8) + ' ' + (x + 20) + ' ' + (y + 22) + ' ' + x + ' ' + (y + 26) + ' C' + (x - 20) + ' ' + (y + 22) + ' ' + (x - 22) + ' ' + (y - 8) + ' ' + x + ' ' + (y - 34) + ' Z" fill="#fb923c" stroke="' + K.yellow + '" stroke-width="2"/>'; }
  C.walk.reg('rxtypes', { title: 'The five reaction types', steps: [
    { clear: true, cap: '<b>Synthesis</b>: two (or more) things join into <b>one</b> product. A + B → AB.',
      svg: function (now) { return typeCard('Synthesis', 'A + B → AB', '2 Ca + O₂ → 2 CaO', 'clue: only ONE product', from(lb('A', 300, 105), -100, 0, now, 1, 0.3) + from(lb('B', 340, 105), 100, 0, now, 1, 0.3)); } },
    { clear: true, cap: '<b>Decomposition</b>: <b>one</b> reactant breaks apart into two or more products. AB → A + B.',
      svg: function (now) { return typeCard('Decomposition', 'AB → A + B', 'CuCO₃ → CuO + CO₂', 'clue: only ONE reactant', from(lb('A', 200, 105), 100, 0, now, 1, 0.3) + from(lb('B', 440, 105), -100, 0, now, 1, 0.3)); } },
    { clear: true, cap: '<b>Single replacement</b>: an <b>element by itself</b> kicks another element out of a compound. A + BC → AC + B.',
      svg: function (now) {
        return typeCard('Single replacement', 'A + BC → AC + B', 'Mg + CuSO₄ → MgSO₄ + Cu', 'clue: an element alone + a compound',
          lb('C', 420, 105) + from(lb('B', 560, 105), -180, 0, now, 0.9, 0.3) + from(lb('A', 380, 105), -250, 0, now, 1, 0.6));
      } },
    { clear: true, cap: '<b>Double replacement</b>: two compounds <b>swap partners</b>. AB + CD → AD + CB.',
      svg: function (now) {
        return typeCard('Double replacement', 'AB + CD → AD + CB', 'AgNO₃ + KBr → AgBr + KNO₃', 'clue: two compounds trade partners',
          lb('A', 140, 105) + lb('C', 420, 105) + arc(lb('B', 460, 105), -280, 0, -140, -50, now, 1.6, 0.3) + arc(lb('D', 180, 105), 280, 0, 140, 50, now, 1.6, 0.3));
      } },
    { clear: true, cap: '<b>Combustion</b>: a fuel made of C and H burns in <b>oxygen</b>. It always makes <b>carbon dioxide and water</b>.',
      svg: function (now) {
        var m = flame(320, 105) + t(320, 158, 'fuel (C, H)', { size: 16, c: K.mute });
        m += now ? '<g>' + from(mol('O2', 240, 105), -140, 0, true, 1, 0.2) + '<animate attributeName="opacity" from="1" to="0" begin="1s" dur=".3s" fill="freeze"/></g>' : mol('O2', 110, 105);
        m += fade(from(mol('CO2', 450, 90), -110, 0, now, 0.9, 1.2), now, 1.2) + fade(from(mol('H2O', 560, 100), -200, 0, now, 0.9, 1.4), now, 1.4);
        return typeCard('Combustion', 'fuel + O₂ → CO₂ + H₂O', 'C₂H₄ + 3 O₂ → 2 CO₂ + 2 H₂O', 'clue: O₂ goes in, CO₂ and H₂O come out', m);
      } },
    { clear: true, cap: 'Quick check: count what goes in and what comes out. 2 → 1 is synthesis. 1 → 2 is decomposition. 2 → 2: an element alone? single. Fuel + O₂? combustion. Otherwise double.',
      svg: function (now) {
        var L = [['2 things → 1 thing', 'synthesis'], ['1 thing → 2 things', 'decomposition'], ['element alone + compound', 'single replacement'], ['fuel + O₂ → CO₂ + H₂O', 'combustion'], ['two compounds trade partners', 'double replacement']], h = t(320, 36, 'Quick check', { size: 24, c: K.yellow });
        L.forEach(function (r, i) { h += grp(t(330, 82 + i * 44, r[0], { size: 19, a: 'end' }) + t(345, 82 + i * 44, '→ ' + r[1], { size: 19, a: 'start', c: K.good }), 'w-in', dl(0.2 + i * 0.35)); });
        return h;
      } }
  ] });

  /* ---------- Predict the Products ---------- */
  var SER = C.METAL_SERIES || ['Li', 'K', 'Ba', 'Ca', 'Na', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
  function seriesRow(list, x0, y, w, hi, lo) {
    var h = '';
    list.forEach(function (s, i) {
      var x = x0 + i * w, c = s === hi ? K.good : s === lo ? K.bad : EDGE;
      h += W.box(x, y, w - 3, 32, { c: c, fill: CARD, sw: s === hi || s === lo ? 3 : 1.5, r: 5 }) + t(x + (w - 3) / 2, y + 22, s, { size: 16, c: s === hi || s === lo ? K.ink : K.mute });
    });
    return h;
  }
  /* plain: single replacement and double replacement */
  C.walk.reg('predict', { title: 'Predict the products', steps: [
    { cap: 'Two kinds here. An element alone + a compound → <b>single replacement</b>. Two compounds → <b>double replacement</b>. Either one might be <b>no reaction</b>!',
      svg: function (now) {
        return grp(t(320, 46, 'Single replacement', { size: 22, c: K.yellow }) + t(320, 78, 'element + compound', { size: 18, c: K.mute }) + t(320, 114, 'A + BC → AC + B', { size: 26 }), 'w-in') +
          grp(t(320, 168, 'Double replacement', { size: 22, c: K.yellow }) + t(320, 200, 'compound + compound', { size: 18, c: K.mute }) + t(320, 236, 'AB + CD → AD + CB', { size: 26 }), 'w-in', dl(0.6)) +
          grp(t(320, 282, '…or no reaction', { size: 18, c: K.bad }), 'w-in', dl(1.2));
      } },
    { clear: true, cap: 'Single replacement: the element alone can only replace one that is <b>less active</b> (farther right on the activity series). Mg is ahead of Cu, so Mg pushes Cu out.',
      svg: function (now) {
        var x0 = 26, w = 42, iM = SER.indexOf('Mg'), iC = SER.indexOf('Cu'), xm = x0 + iM * w + 19, xc = x0 + iC * w + 19;
        return t(320, 46, 'Mg + CuSO₄ → ?', { size: 26 }) + t(110, 116, '← more active', { size: 16, c: K.mute }) + seriesRow(SER, x0, 128, w, 'Mg', 'Cu') +
          '<path class="w-tr" d="M' + xm + ' 166 Q' + ((xm + xc) / 2) + ' 214 ' + xc + ' 166" fill="none" stroke="' + K.yellow + '" stroke-width="3"/>' +
          grp(t(320, 236, 'Mg is ahead of Cu → it reacts', { size: 20, c: K.good }), 'w-in', dl(1.2));
      } },
    { cap: 'Mg takes Cu’s place. Build the new formula from the charges: Mg²⁺ and SO₄²⁻ make <b>MgSO₄</b>. Copper comes out as the plain metal, <b>Cu</b>.',
      svg: function (now) { return grp(t(320, 272, 'Mg + CuSO₄ → MgSO₄ + Cu', { size: 24, c: K.yellow }) + t(320, 294, 'Mg²⁺ + SO₄²⁻ → MgSO₄', { size: 16, c: K.mute }), 'w-in'); } },
    { clear: true, cap: 'Double replacement: the + ions <b>swap partners</b>. Ag⁺ goes with Br⁻, and K⁺ goes with NO₃⁻.',
      svg: function (now) {
        return t(320, 44, 'AgNO₃ + KBr → ?', { size: 26 }) + ion(110, 120, 'Ag⁺', true) + ion(420, 120, 'K⁺', true) +
          arc(ion(468, 120, 'NO₃⁻', false), -310, 0, -155, -55, now, 1.6, 0.4) + arc(ion(158, 120, 'Br⁻', false), 310, 0, 155, 55, now, 1.6, 0.4) +
          fade(t(134, 180, 'AgBr', { size: 22, c: K.yellow }) + t(444, 180, 'KNO₃', { size: 22, c: K.yellow }), now, 2);
      } },
    { cap: 'Check the <b>solubility rules</b>. AgBr is a solid (a <b>precipitate</b>), so the reaction happens. If nothing forms a solid, water, or a gas, it is <b>no reaction</b>.',
      svg: function (now) {
        return grp(t(320, 228, 'AgBr: Br⁻ dissolves, EXCEPT with Ag⁺ or Pb²⁺ → solid (s)', { size: 17 }), 'w-in') +
          grp(t(320, 258, 'KNO₃: K⁺ and NO₃⁻ always dissolve → (aq)', { size: 17 }), 'w-in', dl(0.5)) +
          grp(t(320, 288, 'AgNO₃ + KBr → AgBr(s) + KNO₃', { size: 18, c: K.good }), 'w-in', dl(1));
      } }
  ] });

  /* single replacement in a beaker: a Mg strip in CuSO4 */
  var CU_AT = [[80, 125], [250, 170], [115, 220]], SO4_AT = [[245, 115], [95, 172], [252, 228]], CU_ON = [[142, 118], [198, 165], [142, 180]];
  function srBeaker(after, now) {
    var h = beaker(40, 300, 60, 250, 92) + '<rect x="160" y="44" width="20" height="190" rx="3" fill="#94a3b8"/>' + t(170, 36, 'Mg strip', { size: 16, c: K.mute });
    SO4_AT.forEach(function (p) { h += ion(p[0], p[1], 'SO₄²⁻', false, 24); });
    if (!after) { CU_AT.forEach(function (p) { h += ion(p[0], p[1], 'Cu²⁺', true, 21); }); return h; }
    CU_AT.forEach(function (p, i) {
      var q = CU_ON[i];
      if (now) h += '<g>' + from(ion(q[0], q[1], 'Cu²⁺', true, 21), p[0] - q[0], p[1] - q[1], true, 1, 0.3 + i * 0.3) + '<animate attributeName="opacity" from="1" to="0" begin="' + (1.3 + i * 0.3) + 's" dur=".3s" fill="freeze"/></g>';
      h += fade(ball('Cu', q[0], q[1]), now, 1.3 + i * 0.3, 0.3);
      h += fade(from(ion(p[0], p[1], 'Mg²⁺', true, 21), 170 - p[0], q[1] - p[1], now, 1, 1.6 + i * 0.3), now, 1.6 + i * 0.3, 0.3);
    });
    return h;
  }
  C.walk.reg('predict:sr', { title: 'Single replacement: the activity series', steps: [
    { cap: 'Put a strip of magnesium (<b>Mg</b>) into copper(II) sulfate, <b>CuSO₄</b>. The water holds Cu²⁺ ions and SO₄²⁻ ions. Will Mg kick the Cu out?',
      svg: function (now) { return srBeaker(false, now) + grp(t(480, 64, 'Mg + CuSO₄ → ?', { size: 24 }) + t(480, 100, 'element + compound:', { size: 18, c: K.mute }) + t(480, 124, 'single replacement', { size: 18, c: K.mute }), 'w-in'); } },
    { cap: 'Find both on the <b>activity series</b>. Mg is more active (farther left) than Cu, so Mg <b>can</b> replace Cu.',
      svg: function (now) {
        var L = ['Mg', 'Al', 'Zn', 'Fe', 'Pb', 'H', 'Cu', 'Ag', 'Au'];
        return grp(t(395, 164, '← more active', { size: 16, c: K.mute }) + t(334, 198, '…', { size: 18, c: K.mute }) + seriesRow(L, 345, 176, 31, 'Mg', 'Cu') +
          t(480, 236, 'Mg is ahead of Cu: it reacts ✓', { size: 18, c: K.good }), 'w-in');
      } },
    { clear: true, cap: 'Each Mg atom gives 2 electrons to a Cu²⁺ ion. <b>Copper metal</b> coats the strip, and <b>Mg²⁺</b> ions go into the water. SO₄²⁻ just watches.',
      svg: function (now) {
        return srBeaker(true, now) + grp(t(480, 70, 'Cu²⁺ ions → Cu metal', { size: 18, c: CU }) + t(480, 104, '(on the strip)', { size: 16, c: K.mute }), 'w-in', dl(1.2)) +
          grp(t(480, 150, 'Mg atoms → Mg²⁺ ions', { size: 18, c: K.bad }) + t(480, 184, '(into the water)', { size: 16, c: K.mute }), 'w-in', dl(1.9)) +
          grp(t(480, 230, 'SO₄²⁻ just watches', { size: 18, c: K.blue }), 'w-in', dl(2.4));
      } },
    { clear: true, cap: 'Write it with states. The new compound comes from the charges: Mg²⁺ and SO₄²⁻ make <b>MgSO₄</b>. Copper comes out alone, so it is just <b>Cu</b>.',
      svg: function (now) {
        return t(320, 60, 'Mg(s) + CuSO₄(aq) → MgSO₄(aq) + Cu(s)', { size: 24, c: K.yellow }) +
          grp(t(320, 102, 'new compound from the charges: Mg²⁺ + SO₄²⁻ → MgSO₄', { size: 18 }) + t(320, 130, 'the metal kicked out is alone: just Cu', { size: 18 }), 'w-in', dl(0.3)) +
          grp(ball('Mg', 70, 205) + t(110, 212, '+', { size: 26 }) + ion(160, 205, 'Cu²⁺', true, 21) + ion(206, 205, 'SO₄²⁻', false, 24) + W.arrow(258, 205, 318, 205) +
            ion(370, 205, 'Mg²⁺', true, 21) + ion(416, 205, 'SO₄²⁻', false, 24) + t(468, 212, '+', { size: 26 }) + ball('Cu', 510, 205), 'w-in', dl(0.8));
      } },
    { cap: 'Rule: the element alone replaces only one that is <b>less active</b>. Gold (Au) is after Cu, so Au + CuSO₄ → <b>no reaction</b>. Halogens work the same way: F > Cl > Br > I.',
      svg: function (now) { return grp(t(320, 278, 'Au + CuSO₄ → no reaction  (Au is less active than Cu)', { size: 18, c: K.bad }), 'w-in'); } }
  ] });

  /* double replacement in a beaker: AgNO3 + KBr */
  var DR1 = { a: [[65, 140], [125, 215]], n: [[125, 140], [65, 215]], k: [[220, 140], [285, 215]], b: [[285, 140], [220, 215]] };
  var DR2 = { a: [[75, 140], [190, 215]], b: [[119, 140], [234, 215]], k: [[250, 135], [130, 210]], n: [[190, 135], [285, 205]] };
  var DRS = { a: [[110, 228], [198, 228]], b: [[154, 228], [242, 228]], k: [[80, 130], [250, 170]], n: [[175, 125], [290, 120]] };
  function drIons(pos, move, now, solid) {
    var h = '';
    ['a', 'b', 'k', 'n'].forEach(function (k) {
      pos[k].forEach(function (p, i) {
        var lab = k === 'a' ? 'Ag⁺' : k === 'b' ? 'Br⁻' : k === 'k' ? 'K⁺' : 'NO₃⁻', pos_ = k === 'a' || k === 'k', m = move && move[k] ? move[k][i] : null, g;
        g = solid && (k === 'a' || k === 'b') ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="22" fill="#f3e9a6" stroke="' + (pos_ ? RED : BLU) + '" stroke-width="4"/>' + t(p[0], p[1] + 6, lab, { size: 16, c: '#141833', w: 800 }) : ion(p[0], p[1], lab, pos_);
        h += m ? from(g, m[0] - p[0], m[1] - p[1], now, 1.3, 0.3 + i * 0.2) : g;
      });
    });
    return h;
  }
  C.walk.reg('predict:dr', { title: 'Double replacement: will a solid form?', steps: [
    { cap: 'Two solutions: silver nitrate (Ag⁺ and NO₃⁻ ions) and potassium bromide (K⁺ and Br⁻ ions). Each is dissolved in water.',
      svg: function (now) {
        return beaker(30, 165, 80, 250, 100) + beaker(185, 320, 80, 250, 100) + t(97, 70, 'AgNO₃(aq)', { size: 18 }) + t(252, 70, 'KBr(aq)', { size: 18 }) +
          grp(drIons(DR1, null, now), 'w-pop') + grp(t(485, 70, 'AgNO₃ + KBr → ?', { size: 24 }) + t(485, 110, 'two compounds:', { size: 18, c: K.mute }) + t(485, 134, 'double replacement', { size: 18, c: K.mute }), 'w-in', dl(0.5));
      } },
    { clear: true, cap: 'Mix them. The + ions <b>swap partners</b>: AB + CD → AD + CB. The possible products are <b>AgBr</b> and <b>KNO₃</b>.',
      svg: function (now) {
        return beaker(30, 320, 80, 250, 100) + t(175, 70, 'mixed', { size: 18, c: K.mute }) + drIons(DR2, DR1, now) +
          grp(t(485, 70, 'AgNO₃ + KBr → ?', { size: 24 }) + t(485, 120, '+ ions swap partners', { size: 18, c: K.yellow }), 'w-in', dl(1.5));
      } },
    { cap: 'Build each product from the charges. Ag⁺ and Br⁻: (+1) + (−1) = 0, so <b>AgBr</b>. K⁺ and NO₃⁻: <b>KNO₃</b>.',
      svg: function (now) { return grp(t(485, 170, 'Ag⁺ + Br⁻ → AgBr', { size: 20 }), 'w-in') + grp(t(485, 206, 'K⁺ + NO₃⁻ → KNO₃', { size: 20 }), 'w-in', dl(0.5)); } },
    { clear: true, cap: 'Check the solubility rules. Br⁻ compounds dissolve, <b>except with Ag⁺</b> and Pb²⁺. So AgBr is a <b>solid</b> (a precipitate) and sinks. KNO₃ stays dissolved.',
      svg: function (now) {
        return beaker(30, 320, 80, 250, 100) + drIons(DRS, DR2, now, true) +
          grp(t(485, 64, 'Solubility rules', { size: 20, c: K.yellow }) + t(485, 100, 'Br⁻ dissolves,', { size: 18 }) + t(485, 124, 'except with Ag⁺ or Pb²⁺', { size: 18 }) +
            t(485, 154, 'AgBr → solid (s)', { size: 18, c: K.good }) + t(485, 196, 'K⁺ and NO₃⁻ always dissolve', { size: 17 }) + t(485, 222, 'KNO₃ → (aq)', { size: 18, c: K.blue }), 'w-in', dl(0.8));
      } },
    { cap: 'A solid forms, so the reaction happens. Rule: double replacement needs a <b>solid</b>, water, or a gas. If every product dissolves (like KCl + NaNO₃), it is <b>no reaction</b>.',
      svg: function (now) { return grp(t(320, 282, 'AgNO₃(aq) + KBr(aq) → AgBr(s) + KNO₃(aq)', { size: 20, c: K.good }), 'w-in'); } }
  ] });

  /* Accel: synthesis, decomposition, combustion */
  C.walk.reg('predict-a', { title: 'Synthesis, decomposition, and combustion', steps: [
    { clear: true, cap: 'Two <b>elements</b> go in: <b>synthesis</b>. Build the product from the charges: Ag⁺ and S²⁻ make <b>Ag₂S</b>, because 2 × (+1) + (−2) = 0. It is the black tarnish on silver!',
      svg: function (now) {
        return t(320, 40, 'Ag + S → ?', { size: 26 }) + ball('Ag', 140, 118) + t(205, 128, '+', { size: 30 }) + ball('S', 265, 118) + W.arrow(320, 118, 385, 118) +
          fade(from(mol('Ag2S', 490, 110), -150, 0, now, 1, 0.3), now, 0.3) +
          grp(t(320, 205, 'Ag⁺ and S²⁻:  2 × (+1) + (−2) = 0  →  Ag₂S', { size: 20 }), 'w-in', dl(1.2)) + grp(t(320, 240, 'the black tarnish on old silver', { size: 17, c: K.mute }), 'w-in', dl(1.6));
      } },
    { cap: 'Balance it and add states. Metals and ionic compounds are solids (s). Sulfur is a solid too.',
      svg: function (now) { return grp(t(320, 282, '2 Ag(s) + S(s) → Ag₂S(s)', { size: 22, c: K.good }), 'w-in'); } },
    { clear: true, cap: 'One compound goes in: <b>decomposition</b>. A metal <b>carbonate</b> breaks into the <b>metal oxide + CO₂</b>. CO₃ = CO₂ + O: the extra O stays with the metal.',
      svg: function (now) {
        var co2 = ball('O', 192, 165) + ball('C', 224, 165) + ball('O', 256, 165);
        return t(320, 40, 'Li₂CO₃ → ?  (heated)', { size: 24 }) + ball('Li', 110, 140) + ball('Li', 110, 190) + ball('O', 150, 165) +
          (now ? '<g>' + co2 + '<animateTransform attributeName="transform" type="translate" from="0 0" to="246 -55" begin=".5s" dur="1.3s" fill="freeze"/></g>' : '<g transform="translate(246 -55)">' + co2 + '</g>') +
          fade(t(470, 150, 'CO₂ gas leaves', { size: 18, c: K.blue }) + t(128, 238, 'Li₂O stays', { size: 18, c: K.yellow }), now, 1.6) +
          grp(t(320, 282, 'Li₂CO₃(s) → Li₂O(s) + CO₂(g)', { size: 22, c: K.good }), 'w-in', dl(2));
      } },
    { clear: true, cap: 'A compound of two elements breaks back into its <b>elements</b>. Write each the way it is alone: Ag is a metal (one atom), and Cl₂ is diatomic.',
      svg: function (now) {
        var h = t(320, 40, 'AgCl → ?  (light breaks it apart)', { size: 22 }) + '<g opacity=".3">' + mol('AgCl', 150, 110) + mol('AgCl', 150, 170) + '</g>' + W.arrow(250, 140, 320, 140);
        h += from(ball('Ag', 400, 110), -268, 0, now, 1.1, 0.3) + from(ball('Ag', 400, 170), -268, 0, now, 1.1, 0.3) +
          from(ball('Cl', 513, 140), 168 - 513, -30, now, 1.3, 0.5) + from(ball('Cl', 547, 140), 168 - 547, 30, now, 1.3, 0.5);
        return h + fade(t(400, 215, 'Ag (metal)', { size: 18, c: K.yellow }) + t(530, 215, 'Cl₂ (diatomic)', { size: 18, c: K.yellow }), now, 1.6) +
          grp(t(320, 278, '2 AgCl(s) → 2 Ag(s) + Cl₂(g)', { size: 22, c: K.good }), 'w-in', dl(2));
      } },
    { clear: true, cap: 'A fuel of C and H + O₂: <b>combustion</b>. It always makes CO₂ + H₂O. Balance <b>C first</b>, then <b>H</b>, then <b>O last</b>.',
      svg: function (now) {
        var L = ['always makes:  CO₂ + H₂O', 'C:  7 C → 7 CO₂', 'H:  16 H ÷ 2 → 8 H₂O', 'O:  7 × 2 + 8 = 22 O → 22 ÷ 2 = 11 O₂'], h = t(320, 40, 'C₇H₁₆ + O₂ → ?', { size: 26 }) + flame(70, 140);
        L.forEach(function (s, i) { h += grp(t(140, 88 + i * 40, s, { size: 20, a: 'start', c: i ? K.ink : K.blue }), 'w-in', dl(0.3 + i * 0.6)); });
        return h + grp(t(320, 268, 'C₇H₁₆ + 11 O₂ → 7 CO₂ + 8 H₂O', { size: 24, c: K.good }), 'w-in', dl(2.8));
      } },
    { clear: true, cap: 'Rule: 2 elements → <b>synthesis</b> (use the charges). 1 compound → <b>decomposition</b> (carbonate → oxide + CO₂). Fuel + O₂ → <b>combustion</b> (CO₂ + H₂O; balance C, then H, then O).',
      svg: function (now) {
        var R = [['element + element → synthesis', 'build the product from the charges'], ['one compound → decomposition', 'carbonate → metal oxide + CO₂; or back to elements'], ['fuel + O₂ → combustion', 'CO₂ + H₂O; balance C, then H, then O last']], h = '';
        R.forEach(function (r, i) { h += grp(t(320, 62 + i * 82, r[0], { size: 22, c: K.yellow }) + t(320, 90 + i * 82, r[1], { size: 18, c: K.mute }), 'w-in', dl(0.2 + i * 0.5)); });
        return h;
      } }
  ] });

  /* combustion balancing, step by step: hexane */
  function tally(eq, rows) {
    var h = t(320, 52, eq, { size: 26 }) + t(300, 100, 'left', { size: 18, c: K.mute }) + t(450, 100, 'right', { size: 18, c: K.mute });
    rows.forEach(function (r, i) {
      var y = 140 + i * 44;
      h += ball(r[0], 175, y - 7) + t(300, y, r[1], { size: 22 }) + t(450, y, r[2], { size: 22 }) + (r[3] == null ? '' : t(540, y, r[3] ? '✓' : '✗', { size: 24, c: r[3] ? K.good : K.bad }));
    });
    return h;
  }
  C.walk.reg('predict:comb', { title: 'Balance a combustion reaction', steps: [
    { cap: 'Hexane, C₆H₁₄, burns in O₂: <b>combustion</b>. Burning a fuel of C and H always makes <b>CO₂ + H₂O</b>.',
      svg: function (now) {
        return t(320, 52, 'C₆H₁₄ + O₂ → ? ', { size: 26 }) + flame(200, 160) + t(200, 220, 'hexane burns', { size: 16, c: K.mute }) + mol('O2', 90, 160) +
          fade(from(mol('CO2', 400, 140), -150, 0, now, 1, 0.5), now, 0.5) + fade(from(mol('H2O', 520, 150), -270, 0, now, 1, 0.8), now, 0.8) +
          fade(t(460, 220, 'CO₂ + H₂O', { size: 22, c: K.yellow }), now, 1.6) + grp(t(320, 278, 'C₆H₁₄ + O₂ → CO₂ + H₂O   (not balanced yet)', { size: 19, c: K.mute }), 'w-in', dl(2));
      } },
    { clear: true, cap: 'Balance <b>C</b> first. Start with 1 C₆H₁₄: it has 6 C, so make <b>6 CO₂</b>.',
      svg: function (now) { return tally('1 C₆H₁₄ + ? O₂ → ' + Y_('6') + ' CO₂ + ? H₂O', [['C', '6', '6', true], ['H', '14', '?', null], ['O', '?', '?', null]]); } },
    { clear: true, cap: 'Balance <b>H</b> next. 14 H, and each H₂O holds 2 H: 14 ÷ 2 = <b>7 H₂O</b>.',
      svg: function (now) { return tally('1 C₆H₁₄ + ? O₂ → 6 CO₂ + ' + Y_('7') + ' H₂O', [['C', '6', '6', true], ['H', '14', '7 × 2 = 14', true], ['O', '?', '?', null]]); } },
    { clear: true, cap: 'Balance <b>O last</b>. The right has 6 × 2 + 7 = <b>19 O</b>. Each O₂ is 2 O, so 19 ÷ 2 = <b>9½ O₂</b>. A half is OK for a moment.',
      svg: function (now) { return tally('1 C₆H₁₄ + ' + Y_('9½') + ' O₂ → 6 CO₂ + 7 H₂O', [['C', '6', '6', true], ['H', '14', '14', true], ['O', '9½ × 2 = 19', '12 + 7 = 19', true]]); } },
    { clear: true, cap: 'You can’t have half a molecule. Multiply <b>every</b> number by 2, including the 1 in front of the fuel.',
      svg: function (now) { return tally(Y_('2') + ' C₆H₁₄ + ' + Y_('19') + ' O₂ → ' + Y_('12') + ' CO₂ + ' + Y_('14') + ' H₂O', [['C', '12', '12', true], ['H', '28', '28', true], ['O', '38', '24 + 14 = 38', true]]); } },
    { cap: 'Add the states: the water comes off as steam (g) because burning is hot. Order to remember: <b>C, then H, then O last</b>.',
      svg: function (now) { return grp(t(320, 282, '2 C₆H₁₄(l) + 19 O₂(g) → 12 CO₂(g) + 14 H₂O(g)', { size: 20, c: K.good }), 'w-in'); } }
  ] });

  /* =====================================================================================
     UNIT 9: SOLUTIONS AND MOLES
     ===================================================================================== */

  /* ---------- Solution Basics ---------- */
  function spread(n, x1, x2, y1, y2, seed) {
    var out = [], s = seed || 3, cols = Math.ceil(Math.sqrt(n * (x2 - x1) / (y2 - y1))), rows = Math.ceil(n / cols);
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < n; i++) out.push([x1 + ((i % cols) + 0.5) * (x2 - x1) / cols + (rnd() - 0.5) * 14, y1 + (Math.floor(i / cols) + 0.5) * (y2 - y1) / rows + (rnd() - 0.5) * 10]);
    return out;
  }
  C.walk.reg('solbasics', { title: 'Solute, solvent, and like dissolves like', steps: [
    { cap: 'Stir sugar into iced coffee. The <b>solute</b> is what gets dissolved (the sugar, less of it). The <b>solvent</b> does the dissolving (the water, more of it).',
      svg: function (now) {
        var h = beaker(60, 300, 60, 250, 110, 'rgba(194,118,58,.25)') + t(180, 282, 'iced coffee', { size: 18, c: K.mute });
        [[150, 236], [178, 236], [205, 236]].forEach(function (p, i) { h += from('<rect x="' + (p[0] - 8) + '" y="' + (p[1] - 8) + '" width="16" height="16" rx="2" fill="#f4f4f5"/>', 0, -190, now, 1, 0.2 + i * 0.3); });
        return h + grp(t(470, 90, 'solute = sugar', { size: 22, c: K.yellow }) + t(470, 118, 'less of it, gets dissolved', { size: 17, c: K.mute }), 'w-in', dl(1.2)) +
          grp(t(470, 172, 'solvent = water', { size: 22, c: K.blue }) + t(470, 200, 'more of it, does the dissolving', { size: 17, c: K.mute }), 'w-in', dl(1.8));
      } },
    { clear: true, cap: 'Up close: sugar <b>molecules</b> break off and spread out evenly through the water. Each molecule stays <b>whole</b>.',
      svg: function (now) {
        var h = beaker(60, 300, 60, 250, 110), P = spread(12, 75, 285, 125, 240, 5);
        P.forEach(function (p, i) { h += from(molDot(p[0], p[1]), 180 - p[0] + (i % 3) * 14 - 14, 236 - p[1] - Math.floor(i / 3) * 4, now, 1.6, 0.2 + i * 0.08); });
        return h + molDot(380, 120) + t(400, 126, 'sugar molecule', { size: 18, a: 'start', c: MOLC }) + grp(t(470, 180, 'spread out, stay whole', { size: 18, c: K.mute }), 'w-in', dl(1.5));
      } },
    { clear: true, cap: 'An ionic solid like KCl does something different: water pulls it apart into <b>ions</b>, K⁺ and Cl⁻, that spread out.',
      svg: function (now) {
        var h = beaker(60, 300, 60, 250, 110), P = spread(12, 75, 285, 125, 240, 11);
        P.forEach(function (p, i) { var cx = 150 + (i % 4) * 22, cy = 205 + Math.floor(i / 4) * 20; h += from(pm(p[0], p[1], (i + Math.floor(i / 4)) % 2 === 0), cx - p[0], cy - p[1], now, 1.4, 0.4 + i * 0.07); });
        return h + t(470, 80, 'KCl(s) → K⁺(aq) + Cl⁻(aq)', { size: 20 }) + pm(400, 128, true) + t(420, 134, '= K⁺', { size: 18, a: 'start' }) + pm(400, 168, false) + t(420, 174, '= Cl⁻', { size: 18, a: 'start' }) +
          grp(t(470, 220, 'water pulls the ions apart', { size: 18, c: K.mute }), 'w-in', dl(1.6));
      } },
    { clear: true, cap: 'Water is <b>polar</b>. Polar and ionic things dissolve in it. Grease is <b>nonpolar</b>, so it floats on top, like oil and water. Grease does dissolve in a nonpolar solvent like hexane.',
      svg: function (now) {
        var h = beaker(30, 170, 75, 250, 110) + beaker(190, 330, 75, 250, 110) + t(100, 62, 'KCl + water', { size: 16, c: K.mute }) + t(260, 62, 'grease + water', { size: 16, c: K.mute });
        spread(8, 42, 158, 125, 240, 7).forEach(function (p, i) { h += pm(p[0], p[1], i % 2 === 0); });
        h += '<rect x="193" y="94" width="134" height="18" fill="#facc15" opacity=".85"/>';
        [[215, 230], [260, 210], [300, 235]].forEach(function (p, i) { h += now ? '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="9" ry="6" fill="#facc15"><animate attributeName="cy" from="' + p[1] + '" to="104" begin="' + (0.3 + i * 0.4) + 's" dur="1.6s" fill="freeze"/><animate attributeName="opacity" from="1" to="0" begin="' + (1.8 + i * 0.4) + 's" dur=".2s" fill="freeze"/></ellipse>' : ''; });
        return h + grp(t(490, 80, 'water is polar', { size: 20 }) + t(490, 124, '✓ ionic and polar dissolve', { size: 18, c: K.good }) + t(490, 160, '✗ nonpolar floats on top', { size: 18, c: K.bad }) +
          t(490, 206, 'grease dissolves in', { size: 17, c: K.mute }) + t(490, 230, 'hexane (nonpolar)', { size: 17, c: K.mute }), 'w-in', dl(0.6));
      } },
    { cap: 'Rule: <b>like dissolves like</b>. Polar and ionic dissolve in polar solvents (water). Nonpolar dissolves in nonpolar solvents (oil, hexane).',
      svg: function (now) { return grp(W.box(170, 258, 300, 36, { c: K.yellow, sw: 3, fill: '#12142a' }) + t(320, 283, 'Like dissolves like', { size: 22, c: K.yellow }), 'w-pop'); } }
  ] });

  /* dissolving equations */
  C.walk.reg('solbasics:dis', { title: 'Write a dissolving equation', steps: [
    { cap: 'MgBr₂ is <b>ionic</b> (a metal with a nonmetal). In the solid, the ions are packed together: 1 Mg²⁺ for every 2 Br⁻.',
      svg: function (now) {
        var h = beaker(40, 300, 60, 250, 100);
        [[110, 195], [150, 195], [190, 195], [110, 232], [150, 232], [190, 232]].forEach(function (p, i) { h += i % 3 === 1 ? ion(p[0], p[1], '2+', true, 19) : ion(p[0], p[1], '−', false, 19); });
        return h + grp(t(470, 70, 'MgBr₂(s) in water', { size: 22 }) + t(470, 108, 'metal + nonmetal → ionic', { size: 18, c: K.mute }) + ion(400, 150, '2+', true, 19) + t(428, 156, '= Mg²⁺', { size: 18, a: 'start' }) + ion(400, 196, '−', false, 19) + t(428, 202, '= Br⁻', { size: 18, a: 'start' }), 'w-in', dl(0.3));
      } },
    { clear: true, cap: 'In water the ions come apart and spread out. Each MgBr₂ gives <b>1 Mg²⁺</b> and <b>2 Br⁻</b>.',
      svg: function (now) {
        var h = beaker(40, 300, 60, 250, 100), S = [[110, 195], [150, 195], [190, 195], [110, 232], [150, 232], [190, 232]], E = [[90, 130], [170, 150], [255, 125], [80, 215], [215, 200], [260, 230]];
        S.forEach(function (p, i) { var e = E[i]; h += from(i % 3 === 1 ? ion(e[0], e[1], '2+', true, 19) : ion(e[0], e[1], '−', false, 19), p[0] - e[0], p[1] - e[1], now, 1.4, 0.3 + i * 0.1); });
        return h + ion(400, 150, '2+', true, 19) + t(428, 156, '= Mg²⁺', { size: 18, a: 'start' }) + ion(400, 196, '−', false, 19) + t(428, 202, '= Br⁻', { size: 18, a: 'start' }) +
          grp(t(470, 80, '1 Mg²⁺ : 2 Br⁻', { size: 22, c: K.yellow }), 'w-in', dl(1.5));
      } },
    { cap: 'The equation: solid on the left; each ion with its charge, <b>(aq)</b>, and a coefficient for how many on the right. 1 + 2 = <b>3 ions</b> from each MgBr₂.',
      svg: function (now) { return grp(t(320, 282, 'MgBr₂(s) → Mg²⁺(aq) + ' + Y_('2') + ' Br⁻(aq)', { size: 24, c: K.good }), 'w-in') + grp(t(470, 245, '1 + 2 = 3 ions', { size: 18 }), 'w-in', dl(0.5)); } },
    { clear: true, cap: 'A <b>polyatomic ion</b> stays together as ONE ion. K₂SO₄ gives 2 K⁺ and 1 SO₄²⁻, not S and O atoms.',
      svg: function (now) {
        var h = beaker(40, 300, 60, 250, 100), S = [[120, 225], [210, 225], [165, 225]], E = [[90, 140], [250, 200], [160, 160]];
        S.forEach(function (p, i) { var e = E[i]; h += from(i < 2 ? ion(e[0], e[1], 'K⁺', true, 20) : ion(e[0], e[1], 'SO₄²⁻', false, 26), p[0] - e[0], p[1] - e[1], now, 1.3, 0.3 + i * 0.15); });
        return h + grp(t(470, 90, 'SO₄²⁻ stays together', { size: 20, c: K.yellow }) + t(470, 118, 'as ONE ion', { size: 18, c: K.mute }), 'w-in', dl(1.2)) +
          grp(t(320, 282, 'K₂SO₄(s) → ' + Y_('2') + ' K⁺(aq) + SO₄²⁻(aq)', { size: 24, c: K.good }), 'w-in', dl(1.7));
      } },
    { clear: true, cap: 'Rule: <b>ionic</b> → it breaks into its ions (count them with coefficients). <b>Molecular</b> (only nonmetals, like sugar) → the molecules spread out but stay whole: (s) → (aq), same formula.',
      svg: function (now) {
        return grp(t(320, 70, 'ionic:  breaks into ions', { size: 22, c: K.yellow }) + pm(250, 112, true) + pm(290, 112, false) + pm(330, 112, false) + t(380, 118, 'ions spread out', { size: 17, a: 'start', c: K.mute }), 'w-in') +
          grp(t(320, 190, 'molecular:  molecules stay whole', { size: 22, c: K.yellow }) + molDot(270, 232) + molDot(310, 232) + t(345, 238, 'no ions', { size: 17, a: 'start', c: K.mute }), 'w-in', dl(0.7));
      } }
  ] });

  /* electrolytes: a conductivity tester */
  function tester(kind, now) {
    var h = beaker(60, 300, 60, 250, 100) + '<rect x="114" y="62" width="12" height="160" fill="#94a3b8"/><rect x="234" y="62" width="12" height="160" fill="#94a3b8"/>' +
      '<path d="M120 62 V36 H162 M198 36 H240 V62" fill="none" stroke="#cfd3ea" stroke-width="3"/>' + t(100, 80, '−', { size: 22 }) + t(262, 80, '+', { size: 22 });
    var bulb = kind === 'strong' ? '#fde047' : kind === 'weak' ? '#a1882e' : '#3a3f63';
    h += (kind === 'strong' ? '<circle cx="180" cy="34" r="30" fill="#fde047" opacity=".25" class="w-pulse"/>' : '') + '<circle cx="180" cy="34" r="17" fill="' + bulb + '" stroke="#cfd3ea" stroke-width="2"/>';
    var nI = kind === 'strong' ? 4 : kind === 'weak' ? 1 : 0, nM = kind === 'strong' || kind === 'none' ? 0 : kind === 'weak' ? 5 : 7;
    var P = spread(nI * 2 + nM, 140, 225, 115, 240, kind.length * 7);
    P.forEach(function (p, i) {
      if (i < nI * 2) {
        var pos = i % 2 === 0, dx = pos ? -26 : 26;
        h += '<g>' + pm(p[0], p[1], pos) + '<animateTransform attributeName="transform" type="translate" values="0 0;' + dx + ' 0" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="2.4s" repeatCount="indefinite"/></g>';
      } else h += molDot(p[0], p[1], 10) + molDot(p[0] + 14, p[1], 7);
    });
    return h;
  }
  C.walk.reg('solbasics:el', { title: 'Electrolytes: does it make ions?', steps: [
    { clear: true, cap: 'An <b>electrolyte</b> makes ions in water, and moving ions carry electricity. This tester lights up only when there are ions. Pure water: no light.',
      svg: function (now) { return tester('none', now) + grp(t(470, 90, 'pure water', { size: 22 }) + t(470, 124, 'no ions → bulb off', { size: 18, c: K.mute }), 'w-in', dl(0.3)); } },
    { clear: true, cap: 'KBr is ionic: <b>all</b> of it breaks into ions. + ions move to the − wire and − ions to the + wire. Lots of ions → bright bulb: a <b>strong electrolyte</b>.',
      svg: function (now) { return tester('strong', now) + grp(t(470, 90, 'KBr (ionic)', { size: 22 }) + t(470, 124, 'all ions → bright', { size: 18, c: K.yellow }) + t(470, 160, 'strong electrolyte', { size: 20, c: K.good }), 'w-in', dl(0.3)); } },
    { clear: true, cap: 'A <b>weak acid</b> like HF breaks apart only a little. Most stays as whole molecules (purple). A few ions → dim bulb: a <b>weak electrolyte</b>.',
      svg: function (now) { return tester('weak', now) + grp(t(470, 90, 'HF (weak acid)', { size: 22 }) + t(470, 124, 'a few ions → dim', { size: 18, c: '#d6b84a' }) + t(470, 160, 'weak electrolyte', { size: 20, c: K.good }), 'w-in', dl(0.3)); } },
    { clear: true, cap: 'Rubbing alcohol is <b>molecular</b>: the molecules stay whole and make no ions. Bulb off: a <b>nonelectrolyte</b>. Sugars and alcohols are nonelectrolytes.',
      svg: function (now) { return tester('non', now) + grp(t(470, 90, 'rubbing alcohol', { size: 22 }) + t(470, 124, 'no ions → off', { size: 18, c: K.mute }) + t(470, 160, 'nonelectrolyte', { size: 20, c: K.good }), 'w-in', dl(0.3)); } },
    { cap: 'Rule: more ions → brighter bulb. <b>Strong</b>: soluble ionic compounds and strong acids. <b>Weak</b>: weak acids (vinegar) and ammonia. <b>Non</b>: sugars and alcohols.',
      svg: function (now) { return grp(t(470, 230, 'more ions → brighter', { size: 20, c: K.yellow }), 'w-pop'); } }
  ] });

  /* ---------- Solubility Curves and Dilution ---------- */
  var NH4CL = [29, 33, 37, 41, 46, 50, 55, 60, 66, 71, 77];
  function gx(T) { return 80 + T * 3; }
  function gy(g) { return 262 - g * 2.6; }
  function graph(trace) {
    var h = '';
    for (var T = 0; T <= 100; T += 20) h += line(gx(T), gy(0), gx(T), gy(80), '#2a2f57', 1) + t(gx(T), 284, T === 100 ? '100 °C' : String(T), { size: 16, c: K.mute, w: 600 });
    for (var g = 0; g <= 80; g += 20) h += line(gx(0), gy(g), gx(100), gy(g), '#2a2f57', 1) + t(70, gy(g) + 6, String(g), { size: 16, c: K.mute, a: 'end', w: 600 });
    h += line(gx(0), gy(0), gx(100), gy(0), '#a4aaca', 2) + line(gx(0), gy(0), gx(0), gy(80), '#a4aaca', 2) + t(80, 30, 'grams per 100 g of water', { size: 16, c: K.mute, a: 'start' });
    var pts = NH4CL.map(function (v, i) { return gx(i * 10).toFixed(1) + ',' + gy(v).toFixed(1); }).join(' ');
    h += '<polyline' + (trace ? ' class="w-tr"' : '') + ' points="' + pts + '" fill="none" stroke="' + K.good + '" stroke-width="3.5" stroke-linejoin="round"/>' + t(gx(100) + 6, gy(77) + 6, 'NH₄Cl', { size: 16, c: K.good, a: 'start' });
    return h;
  }
  function dot(T, g, c, cls) { return '<circle cx="' + gx(T) + '" cy="' + gy(g).toFixed(1) + '" r="8" fill="' + c + '" stroke="#12142a" stroke-width="2"' + (cls ? ' class="' + cls + '"' : '') + '/>'; }
  C.walk.reg('solcurves', { title: 'Read a solubility curve', steps: [
    { cap: 'A <b>solubility curve</b> shows the most grams that dissolve in <b>100 g of water</b> at each temperature. This one is NH₄Cl.',
      svg: function (now) { return graph(true) + grp(t(525, 90, 'solubility curve', { size: 20, c: K.yellow }) + t(525, 118, 'the most that dissolves', { size: 16, c: K.mute }) + t(525, 140, 'in 100 g of water', { size: 16, c: K.mute }), 'w-in', dl(0.8)); } },
    { cap: 'Read it at 60 °C: go <b>up</b> from 60 °C to the line, then straight <b>left</b>. About <b>55 g</b> dissolves in 100 g of water.',
      svg: function (now) {
        return '<path class="w-tr" d="M' + gx(60) + ' ' + gy(0) + ' V' + gy(55).toFixed(1) + ' H' + gx(0) + '" fill="none" stroke="' + K.yellow + '" stroke-width="2.5" stroke-dasharray="7 5"/>' +
          fade(dot(60, 55, K.yellow) + t(gx(0) + 8, gy(55) - 8, '55 g', { size: 16, c: K.yellow, a: 'start' }), now, 1.3) + grp(t(525, 190, '60 °C → 55 g', { size: 22 }), 'w-in', dl(1.5));
      } },
    { clear: true, cap: '40 g dissolved at 60 °C is <b>below</b> the curve: <b>unsaturated</b>. 55 − 40 = 15 g more could still dissolve.',
      svg: function (now) {
        return graph(false) + t(525, 48, 'At 60 °C (holds 55 g):', { size: 18, c: K.mute }) + grp(dot(60, 40, K.blue), 'w-pop') +
          grp(t(525, 190, '● 40 g: unsaturated', { size: 18, c: K.blue }) + t(525, 214, 'room for 15 g more', { size: 16, c: K.mute }), 'w-in', dl(0.4));
      } },
    { cap: 'A point <b>on</b> the curve is <b>saturated</b>: it holds all it can. <b>Above</b> the curve, with everything still dissolved, is <b>supersaturated</b>: it is unstable.',
      svg: function (now) {
        return grp(dot(60, 55, K.good), 'w-pop', dl(0.1)) + grp(t(525, 150, '● 55 g: saturated', { size: 18, c: K.good }), 'w-in', dl(0.3)) +
          grp(dot(60, 70, K.bad), 'w-pop', dl(0.8)) + grp(t(525, 110, '● 70 g: supersaturated', { size: 18, c: K.bad }), 'w-in', dl(1));
      } },
    { clear: true, cap: 'Cool a saturated solution from 60 °C to 30 °C. It can only hold <b>41 g</b> now, so 55 − 41 = <b>14 g</b> come out as crystals.',
      svg: function (now) {
        var path = 'M' + gx(60) + ' ' + gy(55).toFixed(1) + ' L' + gx(50) + ' ' + gy(50).toFixed(1) + ' L' + gx(40) + ' ' + gy(46).toFixed(1) + ' L' + gx(30) + ' ' + gy(41).toFixed(1);
        var h = graph(false) + '<circle cx="' + gx(60) + '" cy="' + gy(55).toFixed(1) + '" r="7" fill="none" stroke="' + K.good + '" stroke-width="2" stroke-dasharray="3 3"/>';
        h += now ? '<circle r="8" fill="' + K.good + '" stroke="#12142a" stroke-width="2"><animateMotion path="' + path + '" begin=".3s" dur="1.6s" fill="freeze"/></circle><circle cx="' + gx(60) + '" cy="' + gy(55).toFixed(1) + '" r="8" fill="' + K.good + '"><set attributeName="opacity" to="0" begin=".3s" fill="freeze"/></circle>' : dot(30, 41, K.good);
        h += grp(line(gx(30), gy(55).toFixed(1), gx(30), gy(41).toFixed(1), K.bad, 3) + line(gx(30), gy(55).toFixed(1), gx(60), gy(55).toFixed(1), K.bad, 1.5, ' stroke-dasharray="4 4"') + t(gx(30) - 8, gy(48) + 6, '14 g', { size: 16, c: K.bad, a: 'end' }), 'w-in', dl(2));
        h += grp(t(525, 70, 'cool 60 °C → 30 °C', { size: 18 }) + t(525, 100, 'holds 55 g → 41 g', { size: 18, c: K.mute }) + t(525, 134, '55 − 41 = 14 g', { size: 22, c: K.yellow }) + t(525, 158, 'of crystals', { size: 16, c: K.mute }), 'w-in', dl(1.9));
        h += beaker(470, 580, 190, 270, 205);
        [[500, 260], [522, 260], [544, 260], [511, 248], [533, 248]].forEach(function (p, i) { h += from('<rect x="' + (p[0] - 7) + '" y="' + (p[1] - 7) + '" width="14" height="14" fill="#f4f4f5" transform="rotate(45 ' + p[0] + ' ' + p[1] + ')"/>', 0, -40, now, 0.8, 2.4 + i * 0.15); });
        return h;
      } },
    { clear: true, cap: 'Rule: <b>below</b> the curve = unsaturated, <b>on</b> it = saturated, <b>above</b> it = supersaturated. Most solids dissolve <b>more</b> when hot. Gases dissolve <b>less</b> when hot.',
      svg: function (now) {
        var pts = NH4CL.map(function (v, i) { return gx(i * 10).toFixed(1) + ',' + gy(v).toFixed(1); }).join(' ');
        return '<polygon points="' + gx(0) + ',' + gy(0) + ' ' + pts + ' ' + gx(100) + ',' + gy(0) + '" fill="rgba(74,176,245,.16)"/>' +
          '<polygon points="' + gx(0) + ',' + gy(80) + ' ' + pts + ' ' + gx(100) + ',' + gy(80) + '" fill="rgba(242,102,139,.14)"/>' + graph(false) +
          grp(t(160, 84, 'supersaturated', { size: 17, c: K.bad }) + t(300, 236, 'unsaturated', { size: 17, c: K.blue }) + t(525, 90, 'on the line: saturated', { size: 17, c: K.good }), 'w-in', dl(0.3)) +
          grp(t(525, 150, 'Most solids: more', { size: 17 }) + t(525, 172, 'dissolves when hot', { size: 17 }) + t(525, 214, 'Gases: less', { size: 17 }) + t(525, 236, 'dissolves when hot', { size: 17 }), 'w-in', dl(1));
      } }
  ] });
  C.walk.reg('solcurves:curve', C.walk.get('solcurves'));

  /* dilution: M1V1 = M2V2 */
  var DOTS_L = [[78, 205], [100, 222], [122, 205], [78, 232], [122, 232], [100, 196]];
  var DOTS_R = [[255, 110], [305, 128], [270, 165], [310, 190], [250, 215], [295, 232]];
  function dilBeaker(x, top, bot, mL) { var wt = bot - mL; return beaker(x, x + 100, top, bot, wt) + t(x + 50, top - 10, mL + ' mL', { size: 18 }); }
  C.walk.reg('solcurves:dil', { title: 'Dilution: M₁V₁ = M₂V₂', steps: [
    { cap: 'Start with the stock: <b>50 mL</b> of <b>3.0 M</b> NaCl. The dots are the solute particles.',
      svg: function (now) {
        var h = dilBeaker(50, 80, 245, 50);
        DOTS_L.forEach(function (p) { h += molDot(p[0], p[1], 8); });
        return h + t(100, 272, '3.0 M', { size: 20, c: K.yellow }) + grp(t(505, 90, 'stock solution', { size: 20 }) + t(505, 118, 'strong (concentrated)', { size: 16, c: K.mute }), 'w-in', dl(0.3));
      } },
    { cap: 'Pour it into a bigger beaker and add water up to <b>150 mL</b>. Water to add = 150 − 50 = <b>100 mL</b>. The same 6 dots just spread out.',
      svg: function (now) {
        var x = 230, top = 80, bot = 245, h = W.arrow(165, 160, 215, 160, { c: K.blue });
        h += now ? '<rect x="' + (x + 2) + '" y="' + (bot - 50) + '" width="96" height="50" fill="rgba(74,176,245,.18)"><animate attributeName="y" from="' + (bot - 50) + '" to="' + (bot - 150) + '" begin=".4s" dur="1.6s" fill="freeze"/><animate attributeName="height" from="50" to="149" begin=".4s" dur="1.6s" fill="freeze"/></rect>' +
          '<path d="M' + x + ' ' + top + ' V' + (bot - 6) + ' a6 6 0 0 0 6 6 H' + (x + 94) + ' a6 6 0 0 0 6 -6 V' + top + '" fill="none" stroke="#a4aaca" stroke-width="3"/>' + fade(t(x + 50, top - 10, '150 mL', { size: 18 }), true, 1.8) : dilBeaker(x, top, bot, 150);
        DOTS_R.forEach(function (p, i) { var s = DOTS_L[i]; h += from(molDot(p[0], p[1], 8), s[0] + 180 - p[0], s[1] - p[1], now, 1.6, 0.4); });
        return h + t(280, 272, '? M', { size: 20, c: K.yellow }) + grp(t(505, 160, 'water added:', { size: 18, c: K.mute }) + t(505, 186, '150 − 50 = 100 mL', { size: 20, c: K.blue }), 'w-in', dl(1.8));
      } },
    { cap: 'Adding water doesn’t change the moles of solute; it only spreads them out. So <b>M₁V₁ = M₂V₂</b> (1 = before, 2 = after).',
      svg: function (now) { return grp(t(505, 226, 'same dots (moles)', { size: 17, c: K.mute }) + t(505, 262, 'M₁V₁ = M₂V₂', { size: 26, c: K.yellow }), 'w-in'); } },
    { clear: true, cap: 'Put in the numbers: 3.0 × 50 = M₂ × 150. Divide both sides by 150: <b>M₂ = 1.0 M</b>.',
      svg: function (now) {
        return t(320, 56, 'M₁V₁ = M₂V₂', { size: 28, c: K.yellow }) + grp(t(320, 106, '3.0 M × 50 mL = M₂ × 150 mL', { size: 24 }), 'w-in', dl(0.3)) +
          grp(t(320, 156, 'M₂ = (3.0 × 50) ÷ 150', { size: 24 }), 'w-in', dl(1)) +
          grp(W.box(180, 182, 280, 48, { c: K.good, sw: 3 }) + t(320, 215, 'M₂ = 150 ÷ 150 = 1.0 M', { size: 24, c: K.good }), 'w-pop', dl(1.7));
      } },
    { cap: 'Check: 3 times the volume, so one third the molarity. More water always means a <b>lower</b> molarity. Keep V₁ and V₂ in the same units.',
      svg: function (now) { return grp(t(320, 272, 'check: 3 × the volume → ⅓ the molarity (3.0 → 1.0)  ✓', { size: 19, c: K.mute }), 'w-in'); } }
  ] });

  /* ---------- Molar Mass and Moles ---------- */
  function dozen(now) {
    var h = W.box(48, 88, 224, 92, { c: '#a4aaca', fill: '#2a2f57' });
    for (var i = 0; i < 12; i++) h += grp('<ellipse cx="' + (70 + (i % 6) * 36) + '" cy="' + (112 + Math.floor(i / 6) * 44) + '" rx="13" ry="16" fill="#f4ede0"/>', 'w-pop', dl(0.1 + i * 0.07));
    return h + t(160, 214, '1 dozen = 12', { size: 22 }) + grp(t(460, 120, '1 mole =', { size: 24 }) + t(460, 168, '6.02 × 10²³', { size: 36, c: K.yellow }) + t(460, 200, 'particles', { size: 20, c: K.mute }), 'w-in', dl(1.1)) +
      grp(t(320, 262, '602,000,000,000,000,000,000,000', { size: 18, c: K.mute }), 'w-in', dl(1.7));
  }
  C.walk.reg('moles', { title: 'Molar mass and grams to moles', steps: [
    { cap: 'A <b>mole</b> is a counting number, like a dozen. 1 dozen = 12. <b>1 mole = 6.02 × 10²³</b> particles (atoms, molecules, or ions).',
      svg: function (now) { return dozen(now); } },
    { clear: true, cap: 'The <b>molar mass</b> is the mass of 1 mole in grams. Add the atomic masses from the periodic table: S 32.06 + 2 × O 16.00 = <b>64.06 g/mol</b> for SO₂.',
      svg: function (now) {
        var h = '<rect x="90" y="196" width="180" height="36" rx="6" fill="#2a2f57" stroke="#a4aaca" stroke-width="2"/><rect x="100" y="186" width="160" height="10" rx="3" fill="#cfd3ea"/>' +
          '<rect x="140" y="204" width="80" height="22" rx="3" fill="#0b0d1f"/>' + fade(t(180, 222, '64.06 g', { size: 16, c: K.good }), now, 1.3);
        h += from(mol('SO2', 180, 160), 0, -100, now, 1, 0.2) + t(180, 262, '1 mol SO₂', { size: 18, c: K.mute });
        return h + grp(t(460, 80, 'S:  1 × 32.06 = 32.06', { size: 20 }), 'w-in', dl(0.5)) + grp(t(460, 116, 'O:  2 × 16.00 = 32.00', { size: 20 }), 'w-in', dl(0.9)) +
          grp(line(340, 132, 580, 132, K.mute, 1.5) + t(460, 166, 'molar mass = 64.06 g/mol', { size: 22, c: K.yellow }), 'w-in', dl(1.3));
      } },
    { clear: true, cap: 'The bridge: grams → moles, <b>divide</b> by the molar mass. Moles → grams, <b>multiply</b> by it.',
      svg: function (now) {
        return tile(130, 120, 130, 56, 'grams', K.yellow, 24) + tile(510, 120, 130, 56, 'moles', K.blue, 24) +
          grp(W.arrow(205, 104, 435, 104, { c: K.yellow }) + t(320, 92, '÷ molar mass', { size: 18, c: K.yellow }), 'w-in', dl(0.3)) +
          grp(W.arrow(435, 140, 205, 140, { c: K.blue }) + t(320, 166, '× molar mass', { size: 18, c: K.blue }), 'w-in', dl(0.8));
      } },
    { cap: 'Example: 32.03 g of SO₂ × (1 mol ÷ 64.06 g) = <b>0.500 mol</b>. The grams cancel, so the answer is in moles.',
      svg: function (now) { return calc(222, { x: 110, num: '32.03', unit: 'g SO₂', tnum: '1', tunit: 'mol SO₂', bnum: '64.06', bunit: 'g SO₂', res: '0.500 mol SO₂', size: 20 }); } },
    { cap: 'Check: 32.03 g is half of 64.06 g, so it is half a mole. ✓ If you multiplied by mistake, you would get a huge number of moles.',
      svg: function (now) { return grp(t(320, 286, 'half of 64.06 g → half a mole  ✓', { size: 18, c: K.good }), 'w-in'); } }
  ] });
  C.walk.reg('moles:gm', C.walk.get('moles'));

  function crate(x, y, w, fill) {
    return W.box(x, y, w, 64, { c: '#c2a36b', fill: '#3b3221', sw: 2.5 }) + (fill != null ? '<rect x="' + (x + 3) + '" y="' + (y + 64 - 61 * fill) + '" width="' + (w - 6) + '" height="' + (61 * fill - 3).toFixed(1) + '" fill="rgba(245,197,55,.25)"/>' : '') + t(x + w / 2, y + 38, '6.02 × 10²³', { size: 16, c: '#f3dfb0' });
  }
  C.walk.reg('moles:mole', { title: 'The mole: counting particles', steps: [
    { cap: 'A <b>mole</b> is a counting number, like a dozen. 1 dozen = 12. <b>1 mole = 6.02 × 10²³</b> particles.',
      svg: function (now) { return dozen(now); } },
    { clear: true, cap: 'Moles → particles: <b>multiply</b> by 6.02 × 10²³. 3.0 mol of carbon is 3 “crates”: 3.0 × 6.02 = 18.06, so <b>18.06 × 10²³ = 1.806 × 10²⁴ atoms</b>.',
      svg: function (now) {
        var h = '';
        [40, 170, 300].forEach(function (x, i) { h += fade(from(crate(x, 60, 115, 1), -60, 0, now, 0.7, 0.2 + i * 0.4), now, 0.2 + i * 0.4); });
        return h + t(220, 152, '3.0 mol C = 3 crates', { size: 18, c: K.mute }) + grp(t(530, 84, 'moles → particles', { size: 18, c: K.mute }) + t(530, 112, '× 6.02 × 10²³', { size: 22, c: K.yellow }), 'w-in', dl(1.2)) +
          grp(t(320, 200, '3.0 × 6.02 × 10²³ = 18.06 × 10²³', { size: 22 }), 'w-in', dl(1.6)) + grp(t(320, 244, '= 1.806 × 10²⁴ carbon atoms', { size: 22, c: K.yellow }), 'w-in', dl(2.1));
      } },
    { clear: true, cap: 'Particles → moles: <b>divide</b> by 6.02 × 10²³. 3.01 × 10²³ atoms ÷ 6.02 × 10²³ = 3.01 ÷ 6.02 = <b>0.500 mol</b> (half a crate). The 10²³ cancel.',
      svg: function (now) {
        return crate(40, 100, 130, 0.5) + t(105, 196, 'half a crate', { size: 18, c: K.mute }) + grp(t(420, 80, 'particles → moles:  ÷ 6.02 × 10²³', { size: 18, c: K.mute }), 'w-in', dl(0.2)) +
          grp(t(420, 130, '3.01 × 10²³ ÷ 6.02 × 10²³', { size: 22 }), 'w-in', dl(0.6)) + grp(t(420, 176, '= 3.01 ÷ 6.02 = 0.500 mol', { size: 22, c: K.yellow }), 'w-in', dl(1.2)) +
          grp(t(420, 216, '(the 10²³ cancel)', { size: 16, c: K.mute }), 'w-in', dl(1.6));
      } },
    { clear: true, cap: 'Atoms inside a compound: multiply by the <b>subscript</b> first. 1 SO₂ has 2 O, so 2.0 mol SO₂ has 4.0 mol O = 4.0 × 6.02 × 10²³ = <b>2.408 × 10²⁴ O atoms</b>.',
      svg: function (now) {
        return mol('SO2', 100, 110) + '<circle cx="72" cy="123" r="24" fill="none" stroke="' + K.yellow + '" stroke-width="2.5" class="w-pulse"/><circle cx="128" cy="123" r="24" fill="none" stroke="' + K.yellow + '" stroke-width="2.5" class="w-pulse"/>' +
          t(100, 176, '1 SO₂ has 2 O', { size: 18, c: K.yellow }) + grp(t(420, 80, '2.0 mol SO₂ × 2 = 4.0 mol O', { size: 21 }), 'w-in', dl(0.5)) +
          grp(t(420, 128, '4.0 × 6.02 × 10²³ = 24.08 × 10²³', { size: 21 }), 'w-in', dl(1.1)) + grp(t(420, 176, '= 2.408 × 10²⁴ O atoms', { size: 21, c: K.yellow }), 'w-in', dl(1.7));
      } },
    { cap: 'Rule: moles → particles, <b>multiply</b> by 6.02 × 10²³. Particles → moles, <b>divide</b>. For atoms inside a compound, × the subscript first.',
      svg: function (now) { return grp(tile(140, 262, 170, 44, 'moles', K.blue, 20) + tile(500, 262, 170, 44, 'particles', K.yellow, 20) + W.arrow(232, 252, 408, 252, { c: K.yellow }) + W.arrow(408, 274, 232, 274, { c: K.blue }) + t(320, 244, '× 6.02 × 10²³', { size: 16, c: K.yellow }) + t(320, 296, '÷ 6.02 × 10²³', { size: 16, c: K.blue }), 'w-in'); } }
  ] });

  /* molar mass with ( ): Ca(NO3)2 */
  function no3(cx, cy) { return ball('O', cx, cy - 36) + ball('O', cx - 31, cy + 18) + ball('O', cx + 31, cy + 18) + ball('N', cx, cy); }
  C.walk.reg('moles:mm', { title: 'Molar mass with parentheses', steps: [
    { cap: 'Count the atoms first. The 2 after ( ) multiplies <b>everything inside</b>: Ca(NO₃)₂ has 1 Ca, 1 × 2 = <b>2 N</b>, and 3 × 2 = <b>6 O</b>.',
      svg: function (now) {
        return t(320, 52, 'Ca(NO₃)₂', { size: 36 }) + grp(ball('Ca', 110, 150) + no3(260, 150) + no3(430, 150) + t(345, 232, '2 groups of NO₃', { size: 16, c: K.mute }), 'w-pop', dl(0.2)) +
          grp(t(120, 274, 'Ca: 1', { size: 20, c: K.yellow }) + t(300, 274, 'N: 1 × 2 = 2', { size: 20, c: K.yellow }) + t(500, 274, 'O: 3 × 2 = 6', { size: 20, c: K.yellow }), 'w-in', dl(1));
      } },
    { clear: true, cap: 'Multiply each count by the atomic mass from the periodic table.',
      svg: function (now) {
        var R = [['Ca', '1 × 40.08 = 40.08'], ['N', '2 × 14.01 = 28.02'], ['O', '6 × 16.00 = 96.00']], h = t(320, 36, 'Ca(NO₃)₂', { size: 26 });
        R.forEach(function (r, i) { h += grp(ball(r[0], 200, 80 + i * 46) + t(240, 87 + i * 46, r[1], { size: 22, a: 'start' }), 'w-in', dl(0.2 + i * 0.5)); });
        return h;
      } },
    { cap: 'Add them all up: 40.08 + 28.02 + 96.00 = <b>164.10 g/mol</b>. One mole of Ca(NO₃)₂ has a mass of 164.10 grams.',
      svg: function (now) { return grp(line(190, 196, 470, 196, K.mute, 2) + W.box(160, 210, 320, 48, { c: K.yellow, sw: 3 }) + t(320, 243, '164.10 g/mol', { size: 26, c: K.yellow }), 'w-in'); } },
    { cap: 'Rule: <b>molar mass</b> = add the mass of every atom. A number after ( ) multiplies everything inside. The unit is <b>g/mol</b>.',
      svg: function (now) { return grp(t(320, 288, 'count every atom → × atomic mass → add', { size: 18, c: K.mute }), 'w-in'); } }
  ] });

  /* molarity */
  function flask(x, y, fill, mL) {
    var h = '<path d="M' + (x - 14) + ' ' + y + ' V' + (y + 40) + ' L' + (x - 60) + ' ' + (y + 130) + ' a8 8 0 0 0 7 12 H' + (x + 53) + ' a8 8 0 0 0 7 -12 L' + (x + 14) + ' ' + (y + 40) + ' V' + y + '" fill="' + (fill || 'rgba(74,176,245,.18)') + '" stroke="#a4aaca" stroke-width="3"/>';
    return h + line(x - 14, y + 18, x + 14, y + 18, K.yellow, 2) + t(x + 22, y + 24, mL, { size: 16, a: 'start', c: K.yellow });
  }
  C.walk.reg('moles:m', { title: 'Molarity: moles per liter', steps: [
    { cap: '<b>Molarity (M)</b> = moles of solute ÷ liters of solution. Here: <b>17.00 g</b> of NaNO₃ dissolved to make <b>250 mL</b> of solution.',
      svg: function (now) {
        var h = flask(130, 70, null, '250 mL');
        [[110, 190], [150, 200], [128, 172], [100, 206]].forEach(function (p, i) { h += fade(molDot(p[0], p[1], 8), now, 0.3 + i * 0.2); });
        return h + t(320, 36, 'M = moles of solute ÷ liters of solution', { size: 20, c: K.yellow }) + grp(t(470, 100, '17.00 g NaNO₃', { size: 22 }) + t(470, 130, 'in 250 mL of solution', { size: 18, c: K.mute }), 'w-in', dl(0.6));
      } },
    { cap: 'Grams → moles. NaNO₃: 22.99 + 14.01 + 3 × 16.00 = 85.00 g/mol. Then 17.00 g ÷ 85.00 g/mol = <b>0.200 mol</b>.',
      svg: function (now) { return grp(t(470, 172, 'NaNO₃ = 85.00 g/mol', { size: 18, c: K.mute }), 'w-in') + grp(t(470, 204, '17.00 ÷ 85.00 = 0.200 mol', { size: 20, c: K.yellow }), 'w-in', dl(0.6)); } },
    { cap: 'Change mL to <b>liters</b>: 250 mL ÷ 1000 = <b>0.250 L</b>.',
      svg: function (now) { return grp(t(470, 244, '250 mL ÷ 1000 = 0.250 L', { size: 20, c: K.blue }), 'w-in'); } },
    { clear: true, cap: 'M = 0.200 mol ÷ 0.250 L = <b>0.800 M</b>. Picture it: 4 cups of 0.250 L make 1 liter, and 4 × 0.200 = 0.800 mol in that liter.',
      svg: function (now) {
        var h = '', tx = 360, top = 70, bot = 250, sl = (bot - top) / 4;
        for (var i = 0; i < 4; i++) {
          var cx = 30 + i * 66;
          h += W.box(cx, 190, 56, 60, { c: '#a4aaca', fill: 'rgba(74,176,245,.18)', r: 4 }) + molDot(cx + 18, 225, 7) + molDot(cx + 38, 214, 7);
          h += fade('<rect x="' + (tx + 2) + '" y="' + (bot - sl * (i + 1)).toFixed(1) + '" width="136" height="' + sl.toFixed(1) + '" fill="rgba(74,176,245,.18)"/>' + molDot(tx + 40 + (i % 2) * 50, bot - sl * i - 14, 7) + molDot(tx + 70 + (i % 2) * 20, bot - sl * i - 32, 7), now, 0.3 + i * 0.4);
        }
        h += t(147, 178, '0.250 L = 0.200 mol each', { size: 16, c: K.mute }) + '<path d="M' + tx + ' ' + top + ' V' + (bot - 6) + ' a6 6 0 0 0 6 6 H' + (tx + 134) + ' a6 6 0 0 0 6 -6 V' + top + '" fill="none" stroke="#a4aaca" stroke-width="3"/>' + t(tx + 70, top - 10, '1 L', { size: 18 }) + W.arrow(300, 220, 350, 220, { c: K.blue });
        return h + t(320, 36, 'M = 0.200 mol ÷ 0.250 L', { size: 22 }) + fade(t(570, 160, '0.800', { size: 24, c: K.yellow }) + t(570, 188, 'mol in 1 L', { size: 16, c: K.mute }), now, 2) + grp(t(320, 286, '= 0.800 M', { size: 24, c: K.yellow }), 'w-in', dl(2.2));
      } },
    { cap: 'Rule: <b>M = mol ÷ L</b>. Change grams to moles and mL to liters <b>first</b>.',
      svg: function (now) { return grp(W.box(250, 262, 140, 34, { c: K.good, sw: 3 }), 'w-pop'); } }
  ] });

  /* Accel: percent composition and empirical formula */
  var PCT_STEPS = [
    { clear: true, cap: '<b>Percent composition</b>: what part of the mass is each element? N₂O (laughing gas): 2 N = 2 × 14.01 = 28.02, and 1 O = 16.00. The whole molar mass is 44.02 g/mol.',
      svg: function (now) {
        var x0 = 80, W0 = 480, wN = W0 * 28.02 / 44.02;
        var bar = now ? '<rect x="' + x0 + '" y="160" width="0" height="40" fill="' + BLU + '"><animate attributeName="width" from="0" to="' + wN.toFixed(1) + '" begin=".4s" dur="1s" fill="freeze"/></rect><rect x="' + (x0 + wN).toFixed(1) + '" y="160" width="0" height="40" fill="' + RED + '"><animate attributeName="width" from="0" to="' + (W0 - wN).toFixed(1) + '" begin="1.4s" dur=".8s" fill="freeze"/></rect>' :
          '<rect x="' + x0 + '" y="160" width="' + wN.toFixed(1) + '" height="40" fill="' + BLU + '"/><rect x="' + (x0 + wN).toFixed(1) + '" y="160" width="' + (W0 - wN).toFixed(1) + '" height="40" fill="' + RED + '"/>';
        return t(320, 40, 'N₂O', { size: 26 }) + mol('N2O', 320, 92) + bar + W.box(x0, 160, W0, 40, { c: '#a4aaca', r: 2 }) +
          fade(t(x0 + wN / 2, 186, 'N: 2 × 14.01 = 28.02', { size: 16, c: '#fff' }), now, 1.3) + fade(t(x0 + wN + (W0 - wN) / 2, 186, 'O: 16.00', { size: 16, c: '#fff' }), now, 2.1) +
          grp(t(320, 232, 'whole N₂O: 44.02 g/mol', { size: 18, c: K.mute }), 'w-in', dl(2.2));
      } },
    { cap: '% N = part ÷ whole × 100 = 28.02 ÷ 44.02 × 100 = <b>63.7%</b>. The rest is O: 100 − 63.7 = <b>36.3%</b>. The percents add up to 100%.',
      svg: function (now) { return grp(t(320, 270, '% N = 28.02 ÷ 44.02 × 100 = 63.7%', { size: 22, c: K.yellow }) + t(320, 294, '% O = 100 − 63.7 = 36.3%', { size: 17, c: K.mute }), 'w-in'); } }
  ];
  var EMP_COL = { lab: 80, N: 245, O: 475 };
  function empRow(y, lab, a, b, col) { return t(EMP_COL.lab, y, lab, { size: 17, c: K.mute }) + t(EMP_COL.N, y, a, { size: a.length > 10 ? 18 : 20, c: col || K.ink }) + t(EMP_COL.O, y, b, { size: b.length > 10 ? 18 : 20, c: col || K.ink }); }
  var EMP_STEPS = [
    { clear: true, cap: '<b>Empirical formula</b> from percents: 36.9% N and 63.1% O. Pretend you have <b>100 g</b>, so the percents become grams.',
      svg: function (now) {
        return ball('N', EMP_COL.N, 48) + ball('O', EMP_COL.O, 48) + grp(empRow(100, 'percent', '36.9%', '63.1%'), 'w-in', dl(0.2)) +
          from(empRow(140, 'grams', '36.9 g', '63.1 g'), 0, -40, now, 0.8, 0.9);
      } },
    { cap: 'Grams → moles: divide by each atomic mass. N: 36.9 ÷ 14.01 = <b>2.634</b>. O: 63.1 ÷ 16.00 = <b>3.944</b>.',
      svg: function (now) { return grp(empRow(180, 'moles', '36.9 ÷ 14.01 = 2.634', '63.1 ÷ 16.00 = 3.944'), 'w-in'); } },
    { cap: 'Divide by the <b>smallest</b> (2.634). N: 1. O: 3.944 ÷ 2.634 = <b>1.50</b>. A .5 is not a whole number yet.',
      svg: function (now) { return grp(empRow(220, '÷ smallest', '2.634 ÷ 2.634 = 1', '3.944 ÷ 2.634 = 1.50'), 'w-in'); } },
    { cap: 'Ends in .5? Multiply <b>both</b> by 2: 1 × 2 = 2 N and 1.50 × 2 = 3 O. The empirical formula is <b>N₂O₃</b>.',
      svg: function (now) { return grp(empRow(260, '× 2', '2', '3', K.yellow), 'w-in') + grp(t(590, 262, 'N₂O₃', { size: 26, c: K.good }), 'w-pop', dl(0.8)); } },
    { cap: 'Rule: <b>percent to mass, mass to mole, divide by small, multiply till whole</b>. Close to whole (like 1.98)? Round. Ends in .5? × 2. Ends in .33 or .67? × 3.',
      svg: function (now) { return grp(W.box(552, 232, 76, 42, { c: K.good, sw: 3 }), 'w-pop'); } }
  ];
  C.walk.reg('moles:pct', { title: 'Percent composition', steps: PCT_STEPS.concat([
    { cap: 'Rule: <b>% = mass of the element in one formula ÷ molar mass × 100</b>. Count the atoms (subscripts) first.',
      svg: function (now) { return grp(W.box(110, 248, 420, 30, { c: K.good, sw: 3 }), 'w-pop'); } }]) });
  C.walk.reg('moles:emp', { title: 'Empirical formula from percents', steps: EMP_STEPS });
  C.walk.reg('moles-a', { title: 'Percent composition and empirical formula', steps: PCT_STEPS.concat(EMP_STEPS.slice(0, 4)) });

  /* =====================================================================================
     UNIT 10: STOICHIOMETRY
     ===================================================================================== */
  function caoRow(now) { return molRow([['Ca', 110, 2], ['O2', 265, 1], ['CaO', 515, 2]], [185], [345, 415], -1, now); }
  function bridge4(labels, ops) {
    var X = [85, 245, 405, 565], h = '';
    X.forEach(function (x, i) { h += grp(tile(x, 64, 116, 46, labels[i], i % 3 ? K.blue : K.yellow, 19), 'w-pop', dl(i * 0.3)); });
    for (var i = 0; i < 3; i++) h += grp(W.arrow(X[i] + 60, 64, X[i + 1] - 60, 64, { c: K.ink }) + t((X[i] + X[i + 1]) / 2, 112, ops[i], { size: 16, c: K.mute }), 'w-in', dl(1 + i * 0.3));
    return h;
  }
  var CAO3 = { num: '0.500', unit: 'mol CaO', tnum: '56.08', tunit: 'g CaO', bnum: '1', bunit: 'mol CaO', res: '28.04 g CaO' };
  C.walk.reg('stoich', { title: 'Grams to grams: the mole bridge', steps: [
    { cap: 'Start with the <b>balanced</b> equation. The coefficients give the <b>mole ratio</b>: 1 mol O₂ makes 2 mol CaO.',
      svg: function (now) { return heads(188, 515) + grp(caoRow(now), 'w-pop') + grp(W.box(170, 232, 300, 44, { c: K.yellow, sw: 2.5 }) + t(320, 261, '1 mol O₂ → 2 mol CaO', { size: 22, c: K.yellow }), 'w-in', dl(0.6)); } },
    { clear: true, cap: 'You can’t go straight from grams to grams. Take the bridge: <b>grams → moles → moles → grams</b>.',
      svg: function (now) { return bridge4(['g O₂', 'mol O₂', 'mol CaO', 'g CaO'], ['÷ 32.00', '× 2 ÷ 1', '× 56.08']); } },
    { cap: '8.00 g O₂ ÷ the molar mass (32.00 g/mol) = <b>0.250 mol O₂</b>. The g O₂ cancel.',
      svg: function (now) { return calc(150, { num: '8.00', unit: 'g O₂', tnum: '1', tunit: 'mol O₂', bnum: '32.00', bunit: 'g O₂', res: '0.250 mol O₂' }); } },
    { cap: 'Use the mole ratio with what you <b>want</b> (CaO) on <b>top</b>: 0.250 × 2 ÷ 1 = <b>0.500 mol CaO</b>. The mol O₂ cancel.',
      svg: function (now) { return calc(205, { num: '0.250', unit: 'mol O₂', tnum: '2', tunit: 'mol CaO', bnum: '1', bunit: 'mol O₂', res: '0.500 mol CaO' }); } },
    { cap: 'Moles → grams: × the molar mass of CaO (40.08 + 16.00 = 56.08 g/mol). 0.500 × 56.08 = <b>28.04 g CaO</b>.',
      svg: function (now) { return calc(260, CAO3); } },
    { cap: 'Check: every unit cancels except <b>g CaO</b>, the unit you want. Rule: grams ÷ molar mass, × mole ratio (want on top), × molar mass.',
      svg: function (now) { calc(260, CAO3); var L = calc.last; return grp(W.box(L.x - 8, L.y - 16, L.w + 16, 32, { c: K.good, sw: 3 }) + t(L.x + L.w + 20, L.y + 6, '✓', { size: 22, c: K.good, a: 'start' }), 'w-pop'); } }
  ] });
  C.walk.reg('stoich:gg', C.walk.get('stoich'));

  /* mole to mole */
  function wheel(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="18" fill="none" stroke="#cfd3ea" stroke-width="4"/><circle cx="' + x + '" cy="' + y + '" r="3" fill="#cfd3ea"/>'; }
  function feTile(x, y) { return tile(x, y, 84, 40, 'Fe₂O₃', '#ea580c', 18); }
  C.walk.reg('stoich:mol', { title: 'Mole to mole: use the ratio', steps: [
    { cap: 'Think of a recipe: a bike needs <b>2 wheels</b>. With 6 wheels you can build 6 × 1/2 = <b>3 bikes</b>. A balanced equation is a recipe in moles.',
      svg: function (now) {
        var h = t(320, 44, 'recipe:  2 wheels → 1 bike', { size: 22, c: K.yellow });
        for (var i = 0; i < 6; i++) h += wheel(120 + i * 60 + Math.floor(i / 2) * 20, 120);
        for (var b = 0; b < 3; b++) { var x = 150 + b * 140; h += grp('<path d="M' + (x - 40) + ' 148 Q' + x + ' 178 ' + (x + 40) + ' 148" fill="none" stroke="' + K.blue + '" stroke-width="3"/>' + t(x, 200, 'bike ' + (b + 1), { size: 18, c: K.blue }), 'w-in', dl(0.4 + b * 0.4)); }
        return h + grp(t(320, 256, '6 wheels × (1 bike ÷ 2 wheels) = 3 bikes', { size: 22 }), 'w-in', dl(1.8));
      } },
    { clear: true, cap: 'Here is the recipe: 4 Fe + 3 O₂ → 2 Fe₂O₃. Read the coefficients: <b>3 mol O₂ make 2 mol Fe₂O₃</b>.',
      svg: function (now) {
        var h = t(320, 50, '4 Fe + ' + Y_('3') + ' O₂ → ' + Y_('2') + ' Fe₂O₃', { size: 30 }) + grp(t(320, 100, '3 mol O₂ → 2 mol Fe₂O₃', { size: 22, c: K.yellow }), 'w-in', dl(0.3));
        [90, 175, 260].forEach(function (x, i) { h += grp(mol('O2', x, 170), 'w-pop', dl(0.6 + i * 0.2)); });
        return h + W.arrow(320, 170, 380, 170) + fade(feTile(440, 170) + feTile(540, 170), now, 1.4);
      } },
    { cap: 'You have <b>6.0 mol O₂</b>. Put what you <b>want</b> (Fe₂O₃) on top of the ratio and what you have (O₂) on the bottom, so mol O₂ cancels: <b>4.0 mol Fe₂O₃</b>.',
      svg: function (now) { return calc(250, { x: 60, num: '6.0', unit: 'mol O₂', tnum: '2', tunit: 'mol Fe₂O₃', bnum: '3', bunit: 'mol O₂', res: '4.0 mol Fe₂O₃', size: 20 }); } },
    { clear: true, cap: 'Check with the picture: 6 O₂ is 2 sets of 3. Each set makes 2 Fe₂O₃, so 2 × 2 = <b>4 Fe₂O₃</b>. ✓',
      svg: function (now) {
        var h = '', G1 = [60, 130, 200], G2 = [300, 370, 440];
        G1.concat(G2).forEach(function (x, i) { h += mol('O2', x, 70); });
        h += grp('<path d="M30 102 Q130 128 230 102" fill="none" stroke="' + K.yellow + '" stroke-width="3"/><path d="M270 102 Q370 128 470 102" fill="none" stroke="' + K.yellow + '" stroke-width="3"/>', 'w-tr');
        h += fade(feTile(85, 180) + feTile(175, 180), now, 0.8) + fade(feTile(325, 180) + feTile(415, 180), now, 1.3);
        return h + grp(t(560, 78, '6 O₂', { size: 20 }) + t(560, 102, '= 2 sets', { size: 17, c: K.mute }) + t(560, 186, '4 Fe₂O₃', { size: 20, c: K.yellow }), 'w-in', dl(1.6)) +
          grp(t(320, 262, '6.0 mol O₂ → 4.0 mol Fe₂O₃  ✓', { size: 22, c: K.good }), 'w-in', dl(2));
      } },
    { cap: 'Rule: the mole ratio comes from the coefficients of the <b>balanced</b> equation. mol you want = mol you have × (coefficient you want ÷ coefficient you have).',
      svg: function (now) { return grp(t(320, 292, 'mol want = mol have × (coef want ÷ coef have)', { size: 18, c: K.yellow }), 'w-in'); } }
  ] });

  /* percent yield */
  C.walk.reg('stoich:py', { title: 'Percent yield', steps: [
    { cap: 'A recipe says it makes <b>24 cookies</b>, but you only get <b>20</b> (some stuck to the pan). You got 20 ÷ 24 × 100 = <b>83.3%</b> of what the recipe promised.',
      svg: function (now) {
        var h = '';
        for (var i = 0; i < 24; i++) { var x = 70 + (i % 8) * 42, y = 70 + Math.floor(i / 8) * 46, lost = i >= 20; h += '<circle cx="' + x + '" cy="' + y + '" r="16" fill="' + (lost ? 'none' : '#c08a4b') + '" stroke="' + (lost ? K.bad : '#7c5225') + '" stroke-width="2"' + (lost ? ' stroke-dasharray="4 4"' : '') + '/>'; }
        return h + grp(t(510, 90, 'promised: 24', { size: 20 }) + t(510, 126, 'you got: 20', { size: 20, c: K.yellow }), 'w-in', dl(0.4)) + grp(t(320, 250, '20 ÷ 24 × 100 = 83.3%', { size: 24, c: K.yellow }), 'w-in', dl(1));
      } },
    { clear: true, cap: 'In chemistry: the math (stoichiometry) predicts the <b>theoretical yield</b>, here 28.04 g CaO. In the lab you really collect the <b>actual yield</b>: 24.00 g.',
      svg: function (now) {
        var base = 240, s = 5.5, hT = 28.04 * s, hA = 24.00 * s;
        var bars = now ? '<rect x="160" y="' + base + '" width="90" height="0" fill="' + K.blue + '"><animate attributeName="y" from="' + base + '" to="' + (base - hT).toFixed(1) + '" begin=".3s" dur="1s" fill="freeze"/><animate attributeName="height" from="0" to="' + hT.toFixed(1) + '" begin=".3s" dur="1s" fill="freeze"/></rect>' +
          '<rect x="390" y="' + base + '" width="90" height="0" fill="' + K.yellow + '"><animate attributeName="y" from="' + base + '" to="' + (base - hA).toFixed(1) + '" begin="1.2s" dur="1s" fill="freeze"/><animate attributeName="height" from="0" to="' + hA.toFixed(1) + '" begin="1.2s" dur="1s" fill="freeze"/></rect>' :
          '<rect x="160" y="' + (base - hT).toFixed(1) + '" width="90" height="' + hT.toFixed(1) + '" fill="' + K.blue + '"/><rect x="390" y="' + (base - hA).toFixed(1) + '" width="90" height="' + hA.toFixed(1) + '" fill="' + K.yellow + '"/>';
        return bars + line(100, base, 540, base, '#a4aaca', 2) + t(205, 266, 'theoretical (math)', { size: 18 }) + t(435, 266, 'actual (collected)', { size: 18 }) +
          fade(t(205, base - hT - 10, '28.04 g', { size: 18, c: K.blue }), now, 1.3) + fade(t(435, base - hA - 10, '24.00 g', { size: 18, c: K.yellow }), now, 2.2);
      } },
    { cap: '<b>Percent yield = actual ÷ theoretical × 100</b> = 24.00 ÷ 28.04 × 100 = <b>85.6%</b>.',
      svg: function (now) { return grp(t(320, 292, '% yield = 24.00 ÷ 28.04 × 100 = 85.6%', { size: 22, c: K.good }), 'w-in'); } },
    { cap: 'Check: the <b>actual</b> goes on top, so the answer is almost always <b>under 100%</b>. Over 100% means the fraction is upside down (or the product was still wet).',
      svg: function (now) { return grp(t(320, 30, 'actual on top → under 100% ✓', { size: 18, c: K.good }), 'w-in'); } }
  ] });

  /* Accel: limiting reactant, with runs */
  function bread(x, y) { return '<rect x="' + (x - 13) + '" y="' + (y - 13) + '" width="26" height="26" rx="6" fill="#e3b778" stroke="#9a6a2c" stroke-width="2"/>'; }
  function cheese(x, y) { return '<polygon points="' + (x - 14) + ',' + (y + 11) + ' ' + (x + 14) + ',' + (y + 11) + ' ' + x + ',' + (y - 13) + '" fill="#facc15" stroke="#a16207" stroke-width="2"/>'; }
  function runsBar(y, runs, col, now, begin) {
    var w = runs * 100, b = now ? '<rect x="150" y="' + y + '" width="0" height="30" rx="4" fill="' + col + '"><animate attributeName="width" from="0" to="' + w + '" begin="' + begin + 's" dur="1s" fill="freeze"/></rect>' : '<rect x="150" y="' + y + '" width="' + w + '" height="30" rx="4" fill="' + col + '"/>';
    for (var i = 1; i < runs; i++) b += line(150 + i * 100, y, 150 + i * 100, y + 30, '#12142a', 2);
    return b;
  }
  var LIM = [
    { clear: true, cap: 'A sandwich needs <b>2 bread + 1 cheese</b>. With 10 bread and 3 cheese you can make only <b>3</b> sandwiches. The cheese runs out first: it is the <b>limiting</b> part.',
      svg: function (now) {
        var h = t(320, 36, 'recipe:  2 bread + 1 cheese → 1 sandwich', { size: 20, c: K.yellow }), k;
        for (var i = 0; i < 10; i++) {
          var sx = 50 + i * 34, sy = 90;
          if (i < 6) { k = Math.floor(i / 2); var ex = 460 + (i % 2) * 64, ey = 100 + k * 56; h += from(bread(ex, ey), sx - ex, sy - ey, now, 1, 0.4 + k * 0.5); }
          else h += bread(sx, sy);
        }
        for (k = 0; k < 3; k++) { var cx = 70 + k * 50, cy = 150, ex2 = 492, ey2 = 100 + k * 56; h += from(cheese(ex2, ey2), cx - ex2, cy - ey2, now, 1, 0.5 + k * 0.5); }
        return h + fade(t(493, 280, '3 sandwiches', { size: 18, c: K.good }) + t(270, 130, '4 bread left', { size: 18, c: K.mute }) + t(140, 230, 'no cheese left:', { size: 18, c: K.bad }) + t(140, 254, 'limiting', { size: 18, c: K.bad }), now, 2);
      } },
    { clear: true, cap: 'Now chemistry: 2 Ca + O₂ → 2 CaO with 5.0 mol Ca and 2.0 mol O₂. Divide each reactant’s moles by its coefficient: how many <b>runs</b> of the reaction can it do?',
      svg: function (now) {
        return t(320, 40, Y_('2') + ' Ca + ' + Y_('1') + ' O₂ → 2 CaO', { size: 24 }) + t(320, 72, 'you have 5.0 mol Ca and 2.0 mol O₂', { size: 18, c: K.mute }) +
          t(120, 130, 'Ca', { size: 20, a: 'end' }) + runsBar(108, 2.5, K.blue, now, 0.4) + t(420, 130, '5.0 ÷ 2 = 2.5 runs', { size: 18, a: 'start' }) +
          t(120, 186, 'O₂', { size: 20, a: 'end' }) + runsBar(164, 2, K.purple, now, 1.2) + t(420, 186, '2.0 ÷ 1 = 2.0 runs', { size: 18, a: 'start' });
      } },
    { cap: 'Fewest runs = runs out first. O₂ (2.0 runs) is the <b>limiting reactant</b>. Ca is the <b>excess</b>. Compare runs, not grams!',
      svg: function (now) {
        return '<line class="w-tr" x1="350" y1="96" x2="350" y2="212" stroke="' + K.bad + '" stroke-width="3" stroke-dasharray="6 5"/>' +
          grp(t(120, 152, 'excess', { size: 16, a: 'end', c: K.mute }) + t(120, 208, 'limiting', { size: 16, a: 'end', c: K.bad }) + t(350, 232, 'O₂ is used up here', { size: 16, c: K.bad }), 'w-in', dl(0.8));
      } },
    { cap: 'Use the <b>limiting</b> reactant’s runs. Each run makes 2 mol CaO: 2.0 × 2 = <b>4.0 mol CaO</b>. Ca used: 2.0 × 2 = 4.0 mol, so 1.0 mol Ca is left over.',
      svg: function (now) { return grp(t(320, 264, '2.0 runs × 2 mol CaO = 4.0 mol CaO', { size: 22, c: K.yellow }), 'w-in') + grp(t(320, 292, 'Ca used: 2.0 × 2 = 4.0 mol, so 1.0 mol Ca is left', { size: 17, c: K.mute }), 'w-in', dl(0.6)); } },
    { cap: 'Rule: <b>moles ÷ coefficient = runs</b>. The fewest runs is the limiting reactant; use it to find the product. Starting with grams? Change them to moles first.',
      svg: function (now) { return grp(W.box(130, 240, 380, 36, { c: K.good, sw: 3 }), 'w-pop'); } }
  ];
  C.walk.reg('stoich-a', { title: 'Limiting reactant: count the runs', steps: LIM });
  C.walk.reg('stoich:lim', C.walk.get('stoich-a'));

  /* =====================================================================================
     UNIT 11: ACIDS AND BASES
     ===================================================================================== */
  function litmus(x, y, c1, c2, now, begin) { return '<rect x="' + x + '" y="' + y + '" width="110" height="22" rx="4" fill="' + (now ? c1 : c2) + '">' + colorTo('fill', c1, c2, now, begin, 1) + '</rect>'; }
  function splitPic(f, key, a, b, now) {
    /* a molecule that splits into a + ion and a − ion */
    return t(170, 64, f, { size: 22 }) + (now ? vanish(mol(key, 170, 120), true, 0.5, 0.3) : '') +
      fade(from(ion(110, 190, a, true), 50, -70, now, 1, 0.6), now, 0.6, 0.3) + fade(from(ion(240, 190, b, false, 24), -60, -70, now, 1, 0.6), now, 0.6, 0.3);
  }
  C.walk.reg('acids', { title: 'Acids, bases, and neutralization', steps: [
    { clear: true, cap: 'An <b>acid</b> makes <b>H⁺</b> ions in water. HBr → H⁺ + Br⁻. Acids taste sour (like lemon juice), have pH below 7, and turn blue litmus <b>red</b>.',
      svg: function (now) {
        return splitPic('HBr → H⁺ + Br⁻', 'HBr', 'H⁺', 'Br⁻', now) + grp(t(490, 80, 'Acid', { size: 26, c: K.bad }) + t(490, 116, 'makes H⁺ in water', { size: 18 }) + t(490, 146, 'sour, pH below 7', { size: 18, c: K.mute }) + t(490, 176, 'blue litmus → red', { size: 18, c: K.mute }), 'w-in', dl(0.3)) +
          litmus(435, 200, '#3b82f6', '#ef4444', now, 1.5);
      } },
    { clear: true, cap: 'A <b>base</b> makes <b>OH⁻</b> ions in water. LiOH → Li⁺ + OH⁻. Bases taste bitter, feel slippery, have pH above 7, and turn red litmus <b>blue</b>.',
      svg: function (now) {
        return splitPic('LiOH → Li⁺ + OH⁻', 'LiOH', 'Li⁺', 'OH⁻', now) + grp(t(490, 80, 'Base', { size: 26, c: K.purple }) + t(490, 116, 'makes OH⁻ in water', { size: 18 }) + t(490, 146, 'bitter, slippery, pH above 7', { size: 17, c: K.mute }) + t(490, 176, 'red litmus → blue', { size: 18, c: K.mute }), 'w-in', dl(0.3)) +
          litmus(435, 200, '#ef4444', '#3b82f6', now, 1.5);
      } },
    { clear: true, cap: 'Mix them. Each <b>H⁺</b> meets an <b>OH⁻</b>, and they join into <b>water</b>: H⁺ + OH⁻ → H₂O.',
      svg: function (now) {
        var h = beaker(40, 320, 70, 252, 88);
        [110, 185].forEach(function (y, i) {
          if (now) h += vanish(from(ion(158, y, 'H⁺', true, 20), -78, 0, true, 1, 0.3 + i * 0.4), true, 1.4 + i * 0.4) + vanish(from(ion(202, y, 'OH⁻', false, 22), 58, 0, true, 1, 0.3 + i * 0.4), true, 1.4 + i * 0.4);
          h += fade(mol('H2O', 180, y - 4), now, 1.5 + i * 0.4, 0.4);
        });
        h += ion(95, 148, 'Li⁺', true, 20) + ion(265, 148, 'Br⁻', false, 22) + ion(130, 228, 'Li⁺', true, 20) + ion(235, 228, 'Br⁻', false, 22);
        return h + grp(t(480, 90, 'H⁺ + OH⁻ → H₂O', { size: 22, c: K.yellow }), 'w-in', dl(1.8));
      } },
    { cap: 'The ions left over, Li⁺ and Br⁻, make a <b>salt</b>: LiBr. So acid + base → <b>salt + water</b>. It is a double replacement.',
      svg: function (now) { return grp(t(480, 140, 'Li⁺ and Br⁻ stay:', { size: 18, c: K.mute }) + t(480, 166, 'the salt, LiBr', { size: 20 }), 'w-in') + grp(t(320, 286, 'HBr + LiOH → LiBr + H₂O', { size: 22, c: K.good }), 'w-in', dl(0.6)); } },
    { cap: 'Rule: acids make H⁺, bases make OH⁻. In <b>neutralization</b>, H⁺ + OH⁻ → H₂O, and the other ions make a salt: <b>acid + base → salt + water</b>.',
      svg: function (now) { return grp(t(480, 214, 'acid + base →', { size: 20 }) + t(480, 242, 'salt + water', { size: 22, c: K.good }), 'w-pop'); } }
  ] });
  C.walk.reg('acids:neut', C.walk.get('acids'));

  /* acid or base from the formula */
  C.walk.reg('acids:ab', { title: 'Acid or base? Read the formula', steps: [
    { cap: 'Acids usually <b>start with H</b>: the H comes off as H⁺ in water.',
      svg: function (now) {
        return t(165, 46, 'Acid', { size: 26, c: K.bad }) + grp(t(165, 104, Y_('H') + 'Br', { size: 32 }), 'w-in', dl(0.2)) + grp(t(165, 154, Y_('H₂') + 'SO₃', { size: 32 }), 'w-in', dl(0.6)) +
          grp(t(165, 196, 'starts with H', { size: 17, c: K.mute }), 'w-in', dl(1));
      } },
    { cap: 'Some acids end in <b>COOH</b> instead, like C₂H₅COOH. It ends in OH, but COOH is an acid group, so it is an acid.',
      svg: function (now) { return grp(t(165, 244, 'C₂H₅' + Y_('COOH'), { size: 32 }), 'w-in') + grp(t(165, 280, 'ends in COOH: acid', { size: 17, c: K.mute }), 'w-in', dl(0.5)); } },
    { cap: 'Bases are usually a <b>metal + OH</b> (hydroxide). The OH comes off as OH⁻ in water.',
      svg: function (now) {
        return t(475, 46, 'Base', { size: 26, c: K.purple }) + grp(t(475, 104, 'Li' + Y_('OH'), { size: 32 }), 'w-in', dl(0.2)) + grp(t(475, 154, 'Sr(' + Y_('OH') + ')₂', { size: 32 }), 'w-in', dl(0.6)) +
          grp(t(475, 196, 'metal + OH', { size: 17, c: K.mute }), 'w-in', dl(1));
      } },
    { cap: '<b>Ammonia, NH₃</b>, is a base too, even with no OH: it takes an H⁺ from water and leaves OH⁻ behind.',
      svg: function (now) { return grp(t(475, 244, 'NH₃', { size: 32, c: K.yellow }), 'w-in') + grp(t(475, 280, 'ammonia: a base', { size: 17, c: K.mute }), 'w-in', dl(0.5)); } },
    { clear: true, cap: 'Rule: starts with H (or ends in COOH) → <b>acid</b>: sour, pH below 7, blue litmus → red. Metal + OH (or NH₃) → <b>base</b>: bitter, slippery, pH above 7, red litmus → blue.',
      svg: function (now) {
        return grp(t(165, 60, 'Acid', { size: 26, c: K.bad }) + t(165, 100, 'starts with H, or COOH', { size: 18 }) + t(165, 134, 'sour, pH below 7', { size: 17, c: K.mute }) + t(165, 166, 'blue litmus → red', { size: 17, c: K.mute }) + litmus(110, 186, '#3b82f6', '#ef4444', now, 0.8), 'w-in') +
          grp(t(475, 60, 'Base', { size: 26, c: K.purple }) + t(475, 100, 'metal + OH, or NH₃', { size: 18 }) + t(475, 134, 'bitter, slippery, pH above 7', { size: 17, c: K.mute }) + t(475, 166, 'red litmus → blue', { size: 17, c: K.mute }) + litmus(420, 186, '#ef4444', '#3b82f6', now, 1.4), 'w-in', dl(0.5));
      } }
  ] });

  /* strong vs weak, concentrated vs dilute */
  function acidBeaker(x, whole, broken, X, now, seed) {
    var h = beaker(x, x + 270, 70, 240, 86), n = whole + broken, rows = Math.ceil(n / 3), P = [], k = 0;
    for (var r = 0; r < rows; r++) { var m = Math.min(3, n - r * 3); for (var j = 0; j < m; j++) { var o = (seed + k * 7) % 5 - 2; P.push([x + 135 + (j - (m - 1) / 2) * 85 + o * 2, 163 + (r - (rows - 1) / 2) * 50 + o]); k++; } }
    P.forEach(function (p, i) {
      if (i < whole) h += ball('H', p[0] - 15, p[1]) + ball(X, p[0] + 16, p[1]);
      else h += from(ball('H', p[0] - 20, p[1] - 12), 5, 12, now, 0.9, 0.5 + (i - whole) * 0.15) + from(ball(X, p[0] + 22, p[1] + 10), -6, -10, now, 0.9, 0.5 + (i - whole) * 0.15);
    });
    return h;
  }
  C.walk.reg('acids:sw', { title: 'Strong or weak? Concentrated or dilute?', steps: [
    { clear: true, cap: '<b>Strong</b> acid = breaks apart <b>100%</b> into ions. In HBr, every molecule splits into H⁺ and Br⁻.',
      svg: function (now) { return acidBeaker(30, 0, 5, 'Br', now, 9) + t(165, 56, 'HBr: strong', { size: 20, c: K.yellow }) + grp(t(165, 270, 'every one broke apart', { size: 17, c: K.mute }), 'w-in', dl(1.2)); } },
    { cap: '<b>Weak</b> acid = only a little breaks apart. In HF, most molecules stay whole; only a few make ions.',
      svg: function (now) { return acidBeaker(340, 4, 1, 'F', now, 4) + t(475, 56, 'HF: weak', { size: 20, c: K.yellow }) + grp(t(475, 270, 'most stay whole', { size: 17, c: K.mute }), 'w-in', dl(1.2)); } },
    { clear: true, cap: 'A different question: <b>concentrated</b> = lots of acid particles in the water; <b>dilute</b> = only a few. Both beakers here are still weak HF.',
      svg: function (now) {
        return acidBeaker(30, 8, 1, 'F', false, 21) + acidBeaker(340, 3, 0, 'F', false, 5) + t(165, 56, 'concentrated HF', { size: 20, c: K.yellow }) + t(475, 56, 'dilute HF', { size: 20, c: K.yellow }) +
          grp(t(165, 270, 'lots of acid', { size: 17, c: K.mute }) + t(475, 270, 'a little acid', { size: 17, c: K.mute }), 'w-in', dl(0.4));
      } },
    { clear: true, cap: 'Rule: <b>strong/weak</b> is about breaking apart. <b>Concentrated/dilute</b> is about how much is dissolved. The six strong acids: HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄.',
      svg: function (now) {
        return grp(t(320, 56, 'strong = breaks apart 100%', { size: 22, c: K.yellow }) + t(320, 86, 'HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄;  NaOH, KOH', { size: 17, c: K.mute }), 'w-in') +
          grp(t(320, 140, 'weak = only a little breaks apart', { size: 22, c: K.yellow }) + t(320, 170, 'vinegar, HF, NH₃', { size: 17, c: K.mute }), 'w-in', dl(0.5)) +
          grp(t(320, 224, 'concentrated / dilute = how much is dissolved', { size: 22, c: K.yellow }) + t(320, 254, 'a different question!', { size: 17, c: K.mute }), 'w-in', dl(1));
      } }
  ] });

  /* titration */
  function titPic(now) {
    var h = '<rect x="150" y="16" width="22" height="140" rx="3" fill="rgba(166,133,242,.25)" stroke="#a4aaca" stroke-width="2"/><path d="M155 156 L161 176 L167 156" fill="#a4aaca"/>';
    for (var i = 1; i < 7; i++) h += line(150, 16 + i * 20, 158, 16 + i * 20, '#a4aaca', 1.5);
    h += '<path d="M146 192 V214 L96 280 a6 6 0 0 0 5 9 H221 a6 6 0 0 0 5 -9 L176 214 V192" fill="rgba(74,176,245,.15)" stroke="#a4aaca" stroke-width="3"/>';
    h += '<path d="M102 278 L128 244 H194 L220 278 Z" fill="#f472b6" opacity="' + (now ? 0 : 0.55) + '">' + (now ? '<animate attributeName="opacity" from="0" to=".55" begin="2.2s" dur=".8s" fill="freeze"/>' : '') + '</path>';
    if (now) for (var d = 0; d < 3; d++) h += '<circle cx="161" cy="180" r="4" fill="' + MOLC + '"><animate attributeName="cy" from="180" to="248" begin="' + (0.3 + d * 0.6) + 's" dur=".6s" repeatCount="3"/></circle>';
    return h + t(210, 70, 'NaOH', { size: 18, a: 'start', c: MOLC }) + t(210, 94, '0.10 M', { size: 18, a: 'start', c: MOLC }) + t(240, 250, 'HCl', { size: 18, a: 'start' }) + t(240, 274, '15.0 mL, 0.30 M', { size: 16, a: 'start', c: K.mute });
  }
  var MaVa = 'M' + sb('a') + 'V' + sb('a'), MbVb = 'M' + sb('b') + 'V' + sb('b');
  C.walk.reg('acids:tit', { title: 'Titration: MₐVₐ = M_bV_b', steps: [
    { cap: 'A <b>titration</b>: drip a base of known molarity into an acid until the acid is exactly neutralized. The indicator turns <b>pink</b> at that point.',
      svg: function (now) { return titPic(now); } },
    { cap: 'At the end point, moles of H⁺ = moles of OH⁻. For a 1 to 1 acid and base (like HCl and NaOH): <b>MₐVₐ = M_bV_b</b>.',
      svg: function (now) { return grp(t(480, 70, 'moles H⁺ = moles OH⁻', { size: 20 }), 'w-in') + grp(t(480, 112, MaVa + ' = ' + MbVb, { size: 26, c: K.yellow }), 'w-in', dl(0.5)); } },
    { cap: 'Put in the numbers. Acid: 0.30 M × 15.0 mL = 4.5. Base: 0.10 M × V_b.',
      svg: function (now) { return grp(t(480, 160, '0.30 × 15.0 = 0.10 × V' + sb('b'), { size: 22 }), 'w-in') + grp(t(480, 196, '4.5 = 0.10 × V' + sb('b'), { size: 22 }), 'w-in', dl(0.6)); } },
    { cap: 'Divide by 0.10: V_b = 4.5 ÷ 0.10 = <b>45 mL</b> of NaOH.',
      svg: function (now) { return grp(W.box(385, 216, 210, 44, { c: K.good, sw: 3 }) + t(490, 246, 'V' + sb('b') + ' = 45 mL', { size: 24, c: K.good }), 'w-pop'); } },
    { cap: 'Check: the base is weaker (0.10 M vs. 0.30 M), so it takes <b>more</b> of it: 45 mL is more than 15.0 mL. ✓',
      svg: function (now) { return grp(t(480, 286, 'weaker base → more mL ✓', { size: 18, c: K.good }), 'w-in'); } }
  ] });

  /* Accel: Bronsted-Lowry conjugate pairs */
  var CJ = [[90, 'HCN'], [230, 'H₂O'], [410, 'CN⁻'], [550, 'H₃O⁺']];
  C.walk.reg('acids-a', { title: 'Conjugate acid-base pairs', steps: [
    { cap: 'Brønsted-Lowry: an <b>acid gives away H⁺</b>, and a <b>base takes H⁺</b>. Watch the H⁺ in HCN + H₂O → CN⁻ + H₃O⁺.',
      svg: function (now) {
        var h = '';
        CJ.forEach(function (c, i) { h += grp(tile(c[0], 112, 110, 54, c[1], EDGE, 24), 'w-pop', dl(i * 0.25)); });
        return h + t(160, 120, '+', { size: 26 }) + t(480, 120, '+', { size: 26 }) + W.arrow(296, 112, 344, 112);
      } },
    { cap: 'HCN gives its H⁺ to water. HCN is the <b>acid</b>. H₂O takes the H⁺, so here water is the <b>base</b>.',
      svg: function (now) {
        return arc('<circle cx="230" cy="70" r="16" fill="' + RED + '"/>' + t(230, 76, 'H⁺', { size: 16, c: '#fff', w: 800 }), -140, 0, -70, -40, now, 1.4, 0.3) +
          grp(t(90, 163, 'acid', { size: 18, c: K.bad }) + t(230, 163, 'base', { size: 18, c: K.purple }), 'w-in', dl(1.6));
      } },
    { cap: 'HCN minus one H⁺ = <b>CN⁻</b>, its <b>conjugate base</b>. One H fewer, and the charge goes down by 1 (0 → −).',
      svg: function (now) { return '<path class="w-tr" d="M90 176 Q250 236 410 176" fill="none" stroke="' + K.bad + '" stroke-width="3"/>' + grp(t(410, 163, 'conjugate base', { size: 16, c: K.bad }) + t(160, 222, '− H⁺', { size: 16, c: K.bad }), 'w-in', dl(1)); } },
    { cap: 'H₂O plus one H⁺ = <b>H₃O⁺</b>, its <b>conjugate acid</b>. One more H, and the charge goes up by 1 (0 → +).',
      svg: function (now) { return '<path class="w-tr" d="M230 176 Q390 250 550 176" fill="none" stroke="' + K.purple + '" stroke-width="3"/>' + grp(t(550, 163, 'conjugate acid', { size: 16, c: K.purple }) + t(470, 226, '+ H⁺', { size: 16, c: K.purple }), 'w-in', dl(1)); } },
    { cap: 'Rule: a conjugate pair is the same thing with and without one H⁺, one on each side. Another example: NH₃ (base) and NH₄⁺ (its conjugate acid).',
      svg: function (now) { return grp(t(320, 262, 'acid − H⁺ → conjugate base', { size: 19, c: K.bad }) + t(320, 290, 'base + H⁺ → conjugate acid', { size: 19, c: K.purple }), 'w-in'); } }
  ] });
  C.walk.reg('acids:conj', C.walk.get('acids-a'));

  /* ---------- pH and pOH ---------- */
  var PHC = ['#e11d48', '#f43f5e', '#f97316', '#f59e0b', '#facc15', '#a3e635', '#4ade80', '#22c55e', '#2dd4bf', '#22d3ee', '#38bdf8', '#3b82f6', '#6366f1', '#8b5cf6'];
  function px(v) { return 40 + v * 40; }
  function phScale(y, labels) {
    var h = '';
    for (var i = 0; i < 14; i++) h += '<rect x="' + px(i) + '" y="' + y + '" width="40.5" height="28" fill="' + PHC[i] + '"/>';
    if (labels !== false) for (i = 0; i <= 14; i++) h += t(px(i), y + 48, String(i), { size: 16, c: K.mute, w: 600 });
    return h;
  }
  function marker(v, y, lab, c) { return '<path d="M' + px(v) + ' ' + y + ' l-8 -12 h16 z" fill="' + (c || '#fff') + '"/>' + (lab ? t(px(v), y - 18, lab, { size: 16, c: c || K.ink }) : ''); }
  var TEN = '10' + sp('−pH');
  C.walk.reg('ph', { title: 'pH, pOH, and −log', steps: [
    { cap: 'The <b>pH scale</b> runs from 0 to 14. Below 7 is <b>acidic</b> (lemon juice is about 2). 7 is <b>neutral</b> (pure water). Above 7 is <b>basic</b> (soapy water is about 10).',
      svg: function (now) {
        return phScale(70) + grp(marker(2, 66, 'lemon', K.ink) + marker(7, 66, 'water', K.ink) + marker(10, 66, 'soap', K.ink), 'w-in', dl(0.4)) +
          grp(t(px(3), 150, 'acidic', { size: 20, c: K.bad }) + t(px(7), 150, 'neutral', { size: 20, c: K.good }) + t(px(11), 150, 'basic', { size: 20, c: K.purple }), 'w-in', dl(0.9));
      } },
    { cap: 'Each step down the scale means <b>10 times</b> more H⁺. pH 3 has 10 × 10 = <b>100 times</b> the H⁺ of pH 5.',
      svg: function (now) {
        return '<path class="w-tr" d="M' + px(5) + ' 170 Q' + px(4.5) + ' 200 ' + px(4) + ' 170" fill="none" stroke="' + K.yellow + '" stroke-width="3"/><path class="w-tr" d="M' + px(4) + ' 170 Q' + px(3.5) + ' 200 ' + px(3) + ' 170" fill="none" stroke="' + K.yellow + '" stroke-width="3" style="' + dl(0.8) + '"/>' +
          grp(t(px(4.5), 216, '×10', { size: 16, c: K.yellow }), 'w-in', dl(0.8)) + grp(t(px(3.5), 216, '×10', { size: 16, c: K.yellow }), 'w-in', dl(1.6)) +
          grp(t(320, 262, 'pH 3 has 10 × 10 = 100 times the H⁺ of pH 5', { size: 19 }), 'w-in', dl(2));
      } },
    { clear: true, cap: '<b>pH = −log[H⁺]</b>. Shortcut: if [H⁺] = 1 × 10⁻⁴ M, the pH is just 4. For 3.0 × 10⁻⁵ M, use the calculator: −log(3.0 × 10⁻⁵) = <b>4.52</b>.',
      svg: function (now) {
        return t(320, 52, 'pH = −log[H⁺]', { size: 28, c: K.yellow }) + grp(t(320, 104, '[H⁺] = 1 × 10⁻⁴ M  →  pH = 4', { size: 21 }), 'w-in', dl(0.4)) +
          grp(t(320, 150, '[H⁺] = 3.0 × 10⁻⁵ M', { size: 21 }), 'w-in', dl(1)) + grp(t(320, 190, 'pH = −log(3.0 × 10⁻⁵) = 4.52', { size: 21, c: K.yellow }), 'w-in', dl(1.5)) +
          grp(t(320, 236, '4.52 is below 7: acidic', { size: 18, c: K.bad }), 'w-in', dl(2));
      } },
    { clear: true, cap: '<b>pH + pOH = 14</b>. The 14-long bar splits into pH and pOH: pOH = 14 − 4.52 = <b>9.48</b>.',
      svg: function (now) {
        var xm = px(4.52), h = phScale(56) + marker(4.52, 52, 'pH 4.52', '#fff');
        h += now ? '<rect x="' + px(0) + '" y="140" width="0" height="34" fill="' + RED + '"><animate attributeName="width" from="0" to="' + (xm - px(0)).toFixed(1) + '" begin=".4s" dur="1s" fill="freeze"/></rect><rect x="' + xm.toFixed(1) + '" y="140" width="0" height="34" fill="' + BLU + '"><animate attributeName="width" from="0" to="' + (px(14) - xm).toFixed(1) + '" begin="1.4s" dur="1.2s" fill="freeze"/></rect>' :
          '<rect x="' + px(0) + '" y="140" width="' + (xm - px(0)).toFixed(1) + '" height="34" fill="' + RED + '"/><rect x="' + xm.toFixed(1) + '" y="140" width="' + (px(14) - xm).toFixed(1) + '" height="34" fill="' + BLU + '"/>';
        return h + W.box(px(0), 140, px(14) - px(0), 34, { c: '#a4aaca', r: 2 }) + fade(t((px(0) + xm) / 2, 163, 'pH 4.52', { size: 16, c: '#fff' }), now, 1.3) + fade(t((xm + px(14)) / 2, 163, 'pOH 9.48', { size: 16, c: '#fff' }), now, 2.6) +
          grp(t(320, 222, 'pOH = 14 − 4.52 = 9.48', { size: 22, c: K.yellow }), 'w-in', dl(2.6));
      } },
    { cap: 'Rule: <b>pH = −log[H⁺]</b>, <b>pH + pOH = 14</b>, and going back, [H⁺] = 10 to the −pH. Below 7 acidic, 7 neutral, above 7 basic.',
      svg: function (now) { return grp(t(130, 274, 'pH = −log[H⁺]', { size: 19, c: K.good }) + t(320, 274, 'pH + pOH = 14', { size: 19, c: K.good }) + t(510, 274, '[H⁺] = ' + TEN, { size: 19, c: K.good }), 'w-in'); } }
  ] });
  C.walk.reg('ph:h', C.walk.get('ph'));

  C.walk.reg('ph:oh', { title: 'From [OH⁻] to pH', steps: [
    { cap: 'You have [OH⁻], not [H⁺]. OH⁻ goes with <b>pOH</b>. Plan: find pOH first, then pH = 14 − pOH.',
      svg: function (now) {
        return grp(tile(110, 70, 120, 48, '[OH⁻]', K.blue, 22), 'w-pop') + grp(tile(320, 70, 120, 48, 'pOH', K.blue, 22), 'w-pop', dl(0.4)) + grp(tile(530, 70, 120, 48, 'pH', K.yellow, 22), 'w-pop', dl(0.8)) +
          grp(W.arrow(172, 70, 258, 70) + t(215, 118, '−log', { size: 16, c: K.mute }) + W.arrow(382, 70, 468, 70) + t(425, 118, '14 − pOH', { size: 16, c: K.mute }), 'w-in', dl(1.2));
      } },
    { cap: '[OH⁻] = 7.0 × 10⁻³ M. pOH = −log(7.0 × 10⁻³) = <b>2.15</b>.',
      svg: function (now) { return grp(t(320, 166, 'pOH = −log(7.0 × 10⁻³) = 2.15', { size: 22 }), 'w-in'); } },
    { cap: 'pH = 14 − pOH = 14 − 2.15 = <b>11.85</b>.',
      svg: function (now) { return grp(t(320, 206, 'pH = 14 − 2.15 = 11.85', { size: 22, c: K.yellow }), 'w-in'); } },
    { cap: 'Check: lots of OH⁻ means basic, and 11.85 is above 7. ✓ Watch out: −log[OH⁻] gives pOH, not pH.',
      svg: function (now) {
        var s = '';
        for (var i = 0; i < 14; i++) s += '<rect x="' + (110 + i * 30) + '" y="248" width="30.5" height="18" fill="' + PHC[i] + '"/>';
        var mx = 110 + 11.85 * 30, m7 = 110 + 7 * 30;
        return s + t(110, 288, '0', { size: 16, c: K.mute }) + t(m7, 288, '7', { size: 16, c: K.mute }) + t(530, 288, '14', { size: 16, c: K.mute }) +
          from('<path d="M' + mx.toFixed(1) + ' 246 l-8 -12 h16 z" fill="#fff"/>', m7 - mx, 0, now, 1.2, 0.3) + fade(t(mx, 232, 'basic ✓', { size: 16, c: K.good }), now, 1.5);
      } }
  ] });

  C.walk.reg('ph:back', { title: 'From pH back to [H⁺]', steps: [
    { cap: 'Going back: <b>[H⁺] = 10 to the −pH</b>. For a whole-number pH it is easy: pH 6 → [H⁺] = 1 × 10⁻⁶ M.',
      svg: function (now) { return t(320, 56, '[H⁺] = ' + TEN, { size: 30, c: K.yellow }) + grp(t(320, 112, 'pH 6  →  [H⁺] = 1 × 10⁻⁶ M', { size: 22 }), 'w-in', dl(0.5)); } },
    { cap: 'pH 3.4: on the calculator, 10^(−3.4) = 3.98 × 10⁻⁴, so [H⁺] ≈ <b>4.0 × 10⁻⁴ M</b>.',
      svg: function (now) {
        return grp(t(320, 160, 'pH 3.4  →  [H⁺] = 10' + sp('−3.4'), { size: 22 }), 'w-in') + grp(t(320, 200, '= 3.98 × 10⁻⁴ ≈ 4.0 × 10⁻⁴ M', { size: 22, c: K.yellow }), 'w-in', dl(0.7));
      } },
    { cap: 'Check: pH 3.4 is between 3 and 4, so [H⁺] must be between 1 × 10⁻⁴ and 1 × 10⁻³. 4.0 × 10⁻⁴ fits. ✓',
      svg: function (now) {
        return line(120, 250, 520, 250, '#a4aaca', 3) + line(120, 240, 120, 260, '#a4aaca', 3) + line(520, 240, 520, 260, '#a4aaca', 3) +
          t(120, 234, 'pH 3', { size: 16, c: K.mute }) + t(520, 234, 'pH 4', { size: 16, c: K.mute }) + t(120, 284, '1 × 10⁻³', { size: 16, c: K.mute }) + t(520, 284, '1 × 10⁻⁴', { size: 16, c: K.mute }) +
          from('<circle cx="280" cy="250" r="8" fill="' + K.yellow + '"/>', -160, 0, now, 1, 0.3) + fade(t(280, 234, 'pH 3.4', { size: 16, c: K.yellow }) + t(280, 284, '4.0 × 10⁻⁴', { size: 16, c: K.yellow }), now, 1.3);
      } },
    { cap: 'Rule: pH → [H⁺], use <b>10 to the −pH</b>. A smaller pH means a <b>bigger</b> [H⁺] (more acidic). Write the answer in scientific notation.',
      clear: true, svg: function (now) {
        return t(320, 60, '[H⁺] = ' + TEN, { size: 30, c: K.yellow }) + grp(t(320, 124, 'pH 2  →  [H⁺] = 1 × 10⁻² M  (more H⁺)', { size: 20 }), 'w-in', dl(0.3)) +
          grp(t(320, 164, 'pH 5  →  [H⁺] = 1 × 10⁻⁵ M  (less H⁺)', { size: 20 }), 'w-in', dl(0.8)) + grp(t(320, 228, 'smaller pH → bigger [H⁺]', { size: 22, c: K.good }), 'w-in', dl(1.3));
      } }
  ] });

  C.walk.reg('ph:cmp', { title: 'Compare pH values', steps: [
    { cap: 'Which is more acidic, pH 2 or pH 5? The <b>lower</b> pH is more acidic: pH 2.',
      svg: function (now) { return phScale(80) + grp(marker(2, 76, 'pH 2', K.ink) + marker(5, 76, 'pH 5', K.ink), 'w-in', dl(0.3)) + grp(t(px(2), 172, 'more acidic', { size: 18, c: K.bad }), 'w-in', dl(0.9)); } },
    { cap: 'Hop from pH 5 down to pH 2. Each step is <b>10 times</b> more H⁺: 10 × 10 × 10.',
      svg: function (now) {
        var h = '';
        [[5, 4], [4, 3], [3, 2]].forEach(function (s, i) {
          h += '<path class="w-tr" d="M' + px(s[0]) + ' 182 Q' + px((s[0] + s[1]) / 2) + ' 214 ' + px(s[1]) + ' 182" fill="none" stroke="' + K.yellow + '" stroke-width="3" style="' + dl(i * 0.7) + '"/>' +
            grp(t(px((s[0] + s[1]) / 2), 232, '×10', { size: 16, c: K.yellow }), 'w-in', dl(0.4 + i * 0.7));
        });
        return h;
      } },
    { cap: '3 steps: 10 × 10 × 10 = <b>1000</b>. pH 2 has <b>1000 times</b> the H⁺ of pH 5.',
      svg: function (now) { return grp(t(320, 276, 'pH 2 has 10 × 10 × 10 = 1000 times the H⁺ of pH 5', { size: 19, c: K.good }), 'w-in'); } },
    { cap: 'Rule: lower pH = more acidic. Find the difference in pH, then multiply 10 that many times (1 step = 10, 2 steps = 100, 3 steps = 1000).',
      svg: function (now) { return grp(t(px(11), 172, '1 step = ×10', { size: 17, c: K.mute }) + t(px(11), 196, '2 steps = ×100', { size: 17, c: K.mute }) + t(px(11), 220, '3 steps = ×1000', { size: 17, c: K.mute }), 'w-in'); } }
  ] });
})();
