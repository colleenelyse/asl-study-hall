/* asl.cool/chem: Bond Type Detective (Chem Prep Unit 4: ionic, covalent and metallic bonding and their properties).
   From a formula, from lab data, or from a particle picture. */
(function () {
  'use strict';
  var C = window.Chem;
  var BT = { i: 'Ionic', c: 'Covalent', m: 'Metallic' };
  var MADE = { i: 'A metal and a nonmetal', c: 'Only nonmetals', m: 'Only metals' };
  var PROP = { i: 'High melting point, brittle crystals, conducts only when melted or dissolved', c: 'Low melting point, often a gas or liquid, usually does not conduct', m: 'Shiny, bendable, conducts electricity even as a solid' };
  var HOW = { i: 'The metal <b>gives</b> electrons to the nonmetal. The + and − ions stick together.', c: 'The nonmetals <b>share</b> electrons.', m: 'The metal atoms share a <b>“sea” of electrons</b> that move freely.' };
  /* formula (as typed for C.fmt), name, type */
  var SUBS = [['NaCl', 'sodium chloride (table salt)', 'i'], ['MgO', 'magnesium oxide', 'i'], ['KBr', 'potassium bromide', 'i'], ['CaCl2', 'calcium chloride (road salt)', 'i'],
    ['Al2O3', 'aluminum oxide', 'i'], ['LiF', 'lithium fluoride', 'i'], ['K2S', 'potassium sulfide', 'i'], ['CaO', 'calcium oxide', 'i'], ['NaF', 'sodium fluoride', 'i'], ['MgCl2', 'magnesium chloride', 'i'],
    ['H2O', 'water', 'c'], ['CO2', 'carbon dioxide', 'c'], ['CH4', 'methane', 'c'], ['NH3', 'ammonia', 'c'], ['CCl4', 'carbon tetrachloride', 'c'], ['SO2', 'sulfur dioxide', 'c'],
    ['CCl4', 'carbon tetrachloride', 'c'], ['PCl3', 'phosphorus trichloride', 'c'], ['C12H22O11', 'sugar (sucrose)', 'c'], ['N2O', 'dinitrogen monoxide', 'c'],
    ['Cu', 'copper', 'm'], ['Fe', 'iron', 'm'], ['Al', 'aluminum', 'm'], ['Au', 'gold', 'm'], ['Zn', 'zinc', 'm'], ['Mg', 'magnesium', 'm'], ['Ag', 'silver', 'm'],
    ['Cu + Zn', 'brass (copper and zinc mixed)', 'm'], ['Cu + Sn', 'bronze (copper and tin mixed)', 'm']];
  var NONMETAL = ['H', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl', 'Se', 'Br', 'I'];
  function els(f) { return f.split(' + ').map(function (x) { return C.parseFormula(x).order; }).reduce(function (a, b) { return a.concat(b); }, []); }
  function show(f) { return f.split(' + ').map(C.fmt).join(' + '); }
  function opts3(right, table, fbf) { return C.opts(table[right], Object.keys(table).filter(function (k) { return k !== right; }).map(function (k) { return { h: table[k], fb: fbf(k) }; })); }
  function propStep(k) {
    return { type: 'choice', label: 'Properties:', q: 'Which properties would you expect?', cols: 1,
      opts: opts3(k, PROP, function (x) { return 'Those are the properties of ' + BT[x].toLowerCase() + ' substances.'; }),
      hint: 'Ionic: hard, brittle, high melting point, conducts only when its ions can move (melted or dissolved). Covalent: separate molecules, low melting point. Metallic: free electrons → conducts as a solid, shiny, bendable.',
      why: k === 'i' ? 'Strong + and − attractions all through the crystal → <b>high melting point</b>. The ions can move only when melted or dissolved, so that is when it conducts.' : k === 'c' ? 'The molecules are only weakly attracted to each other → <b>low melting point</b>. No ions or free electrons → <b>doesn’t conduct</b>.' : 'The free-moving electrons carry current → <b>conducts as a solid</b>. The atoms can slide past each other → bendable.' };
  }
  /* how the bond forms, acted out with the real atoms. Ionic: each metal's outer electrons jump to the nonmetals,
     the metals turn red + and the nonmetals blue −, and they pull together. Covalent: two atoms slide together and
     their two electrons settle between them as a shared pair. Metallic: each metal atom lets go of its outer
     electrons, which wander through the whole piece (the electron sea). 8 s loop. */
  var VAL = { Li: 1, Na: 1, K: 1, Mg: 2, Ca: 2, Al: 3, F: 1, Cl: 1, Br: 1, I: 1, O: 2, S: 2 };
  function supC(n, s) { return (n > 1 ? '⁰¹²³'[n] : '') + s; }
  function bondPic(k, f) {
    var W = 320, H = 210, D = 8, h = '', cy = 100;
    function kt(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    function win(a1, b1) { return an('opacity', [0, 0, 1, 1, 0, 0], [0, a1, a1 + 0.2, b1 - 0.2, b1, D]); }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"', EC = '#f5c537';
    function ring(x, r) { return '<circle cx="' + x + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#5d6390" stroke-dasharray="3 3"/>'; }
    function slot(x, r, i) { var a = -Math.PI / 2 + i * Math.PI / 4; return [x + r * Math.cos(a), cy + r * Math.sin(a)]; }
    var cap;
    if (k === 'i') {
      var p = C.parseFormula(f), met = p.order[0], non = p.order[1];
      if (!VAL[met] || !VAL[non]) { met = 'Na'; non = 'Cl'; p = { atoms: { Na: 1, Cl: 1 } }; }
      var na = p.atoms[met], nn = p.atoms[non], v = VAL[met], w = VAL[non], atoms = [];
      for (var i = 0; i < na; i++) atoms.push([met, true]);
      for (i = 0; i < nn; i++) atoms.push([non, false]);
      var n = atoms.length, gap = Math.min(78, 290 / n), x0 = W / 2 - gap * (n - 1) / 2, R = n > 3 ? 15 : 19, Rr = R + 9, squeeze = n > 3 ? 4 : 10;
      var xs = atoms.map(function (a, j) { return x0 + j * gap; }), xe = xs.map(function (x) { return W / 2 + (x - W / 2) * (1 - squeeze / gap * 2); });
      var mt = [0, 4.4, 5.2, D - 0.3, D];
      /* electrons: each metal gives v; each nonmetal takes w (fills its empty slots) */
      var take = []; atoms.forEach(function (a, j) { if (!a[1]) for (var q = 0; q < w; q++) take.push([j, 8 - w + q]); });
      var e = 0;
      atoms.forEach(function (a, j) {
        if (a[1]) for (var q = 0; q < v; q++) {
          var from = slot(xs[j], Rr, q * 2), dest = take[e], to = slot(xs[dest[0]], Rr, dest[1]), toE = slot(xe[dest[0]], Rr, dest[1]), t0 = 0.8 + e * Math.min(0.5, 2.6 / (na * v)), mid = [(from[0] + to[0]) / 2, cy - 46 - (e % 2) * 8];
          h += '<circle r="3.6" fill="' + EC + '" stroke="#14162b" cx="' + from[0].toFixed(1) + '" cy="' + from[1].toFixed(1) + '">' + an('cx', [from[0], from[0], mid[0], to[0], to[0], toE[0], toE[0], from[0]].map(function (z) { return z.toFixed(1); }), [0, t0, t0 + 0.4, t0 + 0.8, 4.4, 5.2, D - 0.3, D]) +
            an('cy', [from[1], from[1], mid[1], to[1], to[1], toE[1], toE[1], from[1]].map(function (z) { return z.toFixed(1); }), [0, t0, t0 + 0.4, t0 + 0.8, 4.4, 5.2, D - 0.3, D]) + '</circle>';
          e++;
        }
      });
      atoms.forEach(function (a, j) {
        var x = xs[j], X = xe[j], fill0 = a[1] ? '#9ca3af' : '#3ecf8e', fill1 = a[1] ? '#dc2626' : '#2563eb', tC = 0.8 + e * Math.min(0.5, 2.6 / (na * v)) + 0.3;
        var g = '<circle r="' + R + '" cx="0" cy="' + cy + '" fill="' + fill0 + '" stroke="#14162b" stroke-width="1.5">' + an('fill', [fill0, fill0, fill1, fill1, fill0], [0, tC, tC + 0.3, D - 0.3, D]) + '</circle>' +
          '<circle cx="0" cy="' + cy + '" r="' + Rr + '" fill="none" stroke="#5d6390" stroke-dasharray="3 3"/>' +
          '<text x="0" y="' + (cy + 5) + '" font-size="' + (n > 3 ? 12 : 14) + '" fill="#14162b"' + T + '>' + a[0] + '</text>' +
          '<text x="0" y="' + (cy + Rr + 18) + '" font-size="12.5" fill="' + fill1 + '"' + T + ' opacity="0">' + win(tC, D - 0.3) + a[0] + supC(a[1] ? v : w, a[1] ? '⁺' : '⁻') + '</text>';
        if (!a[1]) for (var q = 0; q < 8 - w; q++) { var s = slot(0, Rr, q); g += '<circle r="3.6" fill="' + EC + '" stroke="#14162b" cx="' + s[0].toFixed(1) + '" cy="' + s[1].toFixed(1) + '"/>'; }
        h = '<g><animateTransform attributeName="transform" type="translate" values="' + [x, x, X, X, x].map(function (z) { return z.toFixed(1) + ' 0'; }).join(';') + '" keyTimes="' + mt.map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + g + '</g>' + h;
      });
      cap = ['The metal GIVES electrons to the nonmetal', '+ and − ions attract: an ionic bond'];
    } else if (k === 'c') {
      var q2 = C.parseFormula(f.split(' + ')[0]), A = q2.order[0], B = q2.order[1] || q2.order[0];
      var xa = 104, xb = 216, xa2 = 134, xb2 = 186, Ra = 20, Rra = 29, mt2 = [0, 0.6, 2.2, D - 0.3, D];
      [[A, xa, xa2, 1], [B, xb, xb2, -1]].forEach(function (s) {
        var g = '<circle r="' + Ra + '" cx="0" cy="' + cy + '" fill="#3ecf8e" stroke="#14162b" stroke-width="1.5"/><circle cx="0" cy="' + cy + '" r="' + Rra + '" fill="none" stroke="#5d6390" stroke-dasharray="3 3"/><text x="0" y="' + (cy + 5) + '" font-size="14" fill="#14162b"' + T + '>' + s[0] + '</text>';
        h += '<g><animateTransform attributeName="transform" type="translate" values="' + [s[1], s[1], s[2], s[2], s[1]].map(function (z) { return z + ' 0'; }).join(';') + '" keyTimes="' + mt2.map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + g + '</g>';
        var ex0 = s[1] + s[3] * Rra, ex1 = W / 2, ey = s[3] > 0 ? cy - 6 : cy + 6;
        h += '<circle r="4" fill="' + EC + '" stroke="#14162b" cx="' + ex0 + '" cy="' + cy + '">' + an('cx', [ex0, ex0, ex1, ex1, ex0], [0, 0.6, 2.6, D - 0.3, D]) + an('cy', [cy, cy, ey, ey, cy], [0, 0.6, 2.6, D - 0.3, D]) + '</circle>';
      });
      h += '<ellipse cx="' + W / 2 + '" cy="' + cy + '" rx="11" ry="17" fill="none" stroke="' + EC + '" stroke-width="2" opacity="0">' + win(2.8, D - 0.3) + '</ellipse>' +
        '<text x="' + W / 2 + '" y="' + (cy - 46) + '" font-size="12" fill="' + EC + '"' + T + ' opacity="0">' + win(2.9, D - 0.3) + 'shared pair</text>';
      cap = ['Nonmetals SHARE a pair of electrons', 'Both atoms hold on to it: a covalent bond'];
    } else {
      var ms = f.split(' + ').map(function (x) { return C.parseFormula(x).order[0]; }), cols = 4, rows = 2, gx = 62, gy = 56, mx0 = W / 2 - gx * 1.5, my0 = cy - gy / 2, seed = 5;
      function rnd() { seed++; var vv = Math.sin(seed * 12.9898) * 43758.5453; return vv - Math.floor(vv); }
      for (var rr = 0; rr < rows; rr++) for (var cc = 0; cc < cols; cc++) {
        var X0 = mx0 + cc * gx, Y0 = my0 + rr * gy, sym = ms[(rr + cc) % ms.length];
        h += '<circle r="17" cx="' + X0 + '" cy="' + Y0 + '" fill="#9ca3af" stroke="#14162b" stroke-width="1.5">' + an('fill', ['#9ca3af', '#9ca3af', '#dc2626', '#dc2626', '#9ca3af'], [0, 1.2, 1.6, D - 0.3, D]) + '</circle>' +
          '<text x="' + X0 + '" y="' + (Y0 + 5) + '" font-size="12" fill="#14162b"' + T + '>' + sym + '</text>';
        var path = [[X0 + 22, Y0 - 10]]; for (var s2 = 0; s2 < 5; s2++) path.push([24 + rnd() * 272, cy - 60 + rnd() * 120]);
        var tt = [0, 1.2, 2.4, 3.6, 4.8, 6.0, D - 0.3, D], xs2 = [path[0][0], path[0][0], path[1][0], path[2][0], path[3][0], path[4][0], path[5][0], path[0][0]], ys2 = [path[0][1], path[0][1], path[1][1], path[2][1], path[3][1], path[4][1], path[5][1], path[0][1]];
        h += '<circle r="4" fill="' + EC + '" stroke="#14162b">' + an('cx', xs2.map(function (z) { return z.toFixed(1); }), tt) + an('cy', ys2.map(function (z) { return z.toFixed(1); }), tt) + '</circle>';
      }
      h += '<text x="' + W / 2 + '" y="' + (cy + gy / 2 + 36) + '" font-size="11.5" fill="#a4aaca"' + T + ' opacity="0">' + win(1.8, D - 0.3) + 'red + = metal ions · yellow = free electrons</text>';
      cap = ['Metal atoms let their outer electrons go', 'An electron “sea” holds the + ions: metallic'];
    }
    h += '<text x="' + W / 2 + '" y="22" font-size="12.5" fill="#eef0fa"' + T + '>' + cap[0] + '</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 8) + '" font-size="12.5" fill="#f5c537"' + T + ' opacity="0">' + win(k === 'i' ? 5.3 : 3.2, D - 0.3) + cap[1] + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="How a ' + BT[k].toLowerCase() + ' bond forms">' + h + '</svg></div>';
  }
  function formulaProb(t) {
    var k = t[2], list = els(t[0]), metals = list.filter(function (e) { return NONMETAL.indexOf(e) < 0; }), non = list.filter(function (e) { return NONMETAL.indexOf(e) >= 0; });
    var nm = function (e) { return C.ptBy[e].n; };
    var whyMade = (metals.length ? metals.map(nm).join(' and ') + ' ' + (metals.length > 1 ? 'are metals' : 'is a metal') : '') + (metals.length && non.length ? '; ' : '') + (non.length ? non.map(nm).join(' and ') + ' ' + (non.length > 1 ? 'are nonmetals' : 'is a nonmetal') : '') + '.';
    return {
      intro: '<p class="given-line">What kind of bonding holds this together?</p><p class="big"><b>' + show(t[0]) + '</b>, ' + t[1] + '</p>',
      steps: [
        { type: 'choice', label: 'Made of:', q: 'What kinds of elements is it made of?', cols: 3,
          opts: opts3(k, MADE, function () { return 'Find each element on the periodic table. Metals are left of the staircase; nonmetals are right of it (plus hydrogen).'; }),
          hint: 'Metals are on the left and middle of the table. Nonmetals are on the right, plus H. Use the 🧪 Periodic Table button and pick “Metals & nonmetals.”', why: whyMade },
        { type: 'choice', label: 'Bond type:', q: 'So what kind of bonding is it?', cols: 3,
          opts: opts3(k, BT, function () { return 'Metal + nonmetal → ionic. Only nonmetals → covalent. Only metals → metallic.'; }),
          hint: 'Metal + nonmetal → ionic. Nonmetals only → covalent. Metals only → metallic.', why: '<b>' + BT[k] + '</b>. ' + HOW[k] },
        propStep(k)
      ],
      done: '<div class="final">' + show(t[0]) + ': ' + BT[k] + '</div>' + bondPic(k, t[0])
    };
  }
  function r(a, b) { return Math.round(a + Math.random() * (b - a)); }
  function labProb(k) {
    var mp = k === 'i' ? r(60, 280) * 10 : k === 'c' ? r(-18, 18) * 10 : r(40, 160) * 10;
    var row = function (a, b) { return '<tr><th>' + a + '</th><td>' + b + '</td></tr>'; };
    var dis = k === 'm' ? 'Doesn’t dissolve' : k === 'i' ? 'Yes, conducts' : C.pick(['No, doesn’t conduct', 'Doesn’t dissolve']);
    var look = k === 'i' ? 'Hard crystals that shatter when hit' : k === 'm' ? 'Shiny; bends without breaking' : mp < 20 ? 'A gas or liquid at room temperature' : 'Soft, waxy solid';
    var table = '<table class="dtab labnote">' + row('Melting point', mp + ' °C') + row('Conducts as a solid?', k === 'm' ? 'Yes' : 'No') + row('Conducts when dissolved in water?', dis) + row('What it looks like', look) + '</table>';
    var steps = [{ type: 'choice', label: 'Solid conducts?', q: 'Look at the notebook. Does it conduct electricity as a <b>solid</b>?', cols: 2,
      opts: C.opts(k === 'm' ? 'Yes' : 'No', [{ h: k === 'm' ? 'No' : 'Yes', fb: 'Read the “Conducts as a solid?” row.' }]), hint: 'Read the second row of the notebook.',
      why: k === 'm' ? 'Only <b>metals</b> conduct as solids: their electrons move freely.' : 'It doesn’t, so it is <b>not metallic</b>.' }];
    if (k !== 'm') steps.push({ type: 'choice', label: 'Melting point:', q: 'Is the melting point high (hundreds of degrees) or low?', cols: 2,
      opts: C.opts(k === 'i' ? 'High' : 'Low', [{ h: k === 'i' ? 'Low' : 'High', fb: 'Room temperature is about 20 °C. Water boils at 100 °C.' }]), hint: 'Hundreds or thousands of °C is high. Below about 200 °C is low.',
      why: k === 'i' ? mp + ' °C is high: strong + and − attractions hold the crystal together.' : mp + ' °C is low: the molecules are only weakly held to each other.' });
    steps.push({ type: 'choice', label: 'Bond type:', q: 'What kind of bonding does it have?', cols: 3, opts: opts3(k, BT, function (x) { return x === 'm' ? 'Metals conduct as solids. This one doesn’t.' : x === 'i' ? 'Ionic solids have HIGH melting points and conduct when dissolved.' : 'Covalent substances have LOW melting points and don’t conduct.'; }),
      hint: 'Conducts as a solid → metallic. High melting point and conducts when dissolved → ionic. Low melting point, no conducting → covalent.', why: '<b>' + BT[k] + '</b>. ' + HOW[k] });
    return { intro: '<p class="given-line">A mystery substance was tested in the lab. What kind of bonding does it have?</p>' + table, steps: steps, done: '<div class="final">' + BT[k] + ' bonding</div>' + bondPic(k, ({ i: 'NaCl', c: 'HCl', m: 'Cu' })[k]) };
  }
  var PIC = { i: 'Positive and negative ions packed in a repeating pattern', c: 'Separate molecules made of atoms sharing electrons', m: 'Positive metal ions in a sea of moving electrons' };
  function picture(k) {
    if (k === 'c') return C.particleBox([{ f: C.pick(['H2O', 'CO2', 'NH3', 'CH4']), n: 8 }]);
    var W = 260, H = 200, h = '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="14" fill="#151833" stroke="#5d6390" stroke-width="3"/>';
    function ion(x, y, rr, fill, t) { return '<g class="wp" data-c="' + x + ',' + y + '" data-m="v" data-amp="1.3"><circle cx="' + x + '" cy="' + y + '" r="' + rr + '" fill="' + fill + '" stroke="rgba(0,0,0,.4)"/><text x="' + x + '" y="' + (y + rr * 0.4) + '" text-anchor="middle" font-size="' + rr * 1.1 + '" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + t + '</text></g>'; }
    for (var row = 0; row < 4; row++) for (var c = 0; c < 6; c++) {
      var x = 35 + c * 38, y = 40 + row * 40;
      if (k === 'i') h += (row + c) % 2 ? ion(x, y, 16, '#2563eb', '−') : ion(x, y, 10, '#dc2626', '+');
      else h += ion(x, y, 14, '#dc2626', '+');
    }
    if (k === 'm') for (var e = 0; e < 26; e++) { var ex1 = r(14, 246), ey1 = r(14, 186); h += '<g class="wp" data-c="' + ex1 + ',' + ey1 + '" data-m="w" data-sp="45"><circle cx="' + ex1 + '" cy="' + ey1 + '" r="4" fill="#60a5fa" stroke="#1e3a8a"/></g>'; }
    return '<svg class="pbox wander" data-b="12,248,12,188" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Particles">' + h + '</svg>';
  }
  function picProb(k) {
    return {
      intro: '<p class="given-line">This is a zoomed-in view of a substance. What kind of bonding is it?</p><div class="art center">' + picture(k) + '</div>' + (k === 'c' ? '' : '<p class="tsub" style="text-align:center">' + (k === 'i' ? 'Red + = positive ions. Blue − = negative ions.' : 'Red + = metal ions. Blue dots = electrons.') + '</p>'),
      steps: [
        { type: 'choice', label: 'What you see:', q: 'What does the picture show?', cols: 1, opts: opts3(k, PIC, function () { return 'Look again: are there separate clusters, an alternating + and − pattern, or + ions with loose electrons?'; }),
          hint: 'Alternating + and − in a grid → ions. Separate clusters → molecules. A grid of + with loose electrons everywhere → metal.', why: PIC[k] + '.' },
        { type: 'choice', label: 'Bond type:', q: 'So what kind of bonding is it?', cols: 3, opts: opts3(k, BT, function () { return 'Ions in a pattern → ionic. Molecules → covalent. Electron sea → metallic.'; }), hint: 'Ions in a pattern → ionic. Molecules → covalent. Electron sea → metallic.', why: '<b>' + BT[k] + '</b>. ' + HOW[k] },
        propStep(k)
      ],
      done: '<div class="final">' + BT[k] + ' bonding</div>' + bondPic(k, ({ i: 'NaCl', c: 'HCl', m: 'Cu' })[k])
    };
  }
  /* ---------- Accel 4.2: explain the properties with the bonding models ---------- */
  function lattice(k, shift, e) {
    var W = 290, H = 200, h = '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="14" fill="#151833" stroke="#5d6390" stroke-width="3"/>';
    function ion(x, y, rr, fill, t) { return '<g class="wp" data-c="' + x + ',' + y + '" data-m="v" data-amp="1.3"><circle cx="' + x + '" cy="' + y + '" r="' + rr + '" fill="' + fill + '" stroke="rgba(0,0,0,.4)"/><text x="' + x + '" y="' + (y + rr * 0.4) + '" text-anchor="middle" font-size="' + rr * 1.1 + '" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + t + '</text></g>'; }
    for (var row = 0; row < 4; row++) for (var c = 0; c < 6; c++) {
      var x = 40 + c * 38 + (shift && row < 2 ? 38 : 0), y = 40 + row * 40;
      if (k === 'i') h += (row + c) % 2 ? ion(x, y, 16, '#2563eb', '−') : ion(x, y, 10, '#dc2626', '+');
      else h += ion(x, y, 14, '#dc2626', '+');
    }
    if (k === 'm') { var seed = 7; for (var i = 0; i < 30; i++) { seed = (seed * 37 + 11) % 101; var ex = 14 + (seed * 2.7) % (W - 28), ey = 14 + ((seed * 13) % 97) / 97 * (H - 28); h += '<g class="wp" data-c="' + ex.toFixed(0) + ',' + ey.toFixed(0) + '" data-m="w" data-sp="45"><circle cx="' + ex.toFixed(0) + '" cy="' + ey.toFixed(0) + '" r="4" fill="#60a5fa" stroke="#1e3a8a"/></g>'; } }
    if (shift) {
      h += '<line x1="12" y1="98" x2="' + (W - 12) + '" y2="98" stroke="#f5c537" stroke-width="2" stroke-dasharray="5 4"/>';
      if (k === 'i') for (var c2 = 0; c2 < 5; c2++) h += '<text x="' + (78 + c2 * 38) + '' + '" y="104" text-anchor="middle" font-size="18" font-weight="900" fill="#ff4d4d">✕</text>';
      else h += '<text x="' + (W / 2) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#3ecf8e">electrons slide along too</text>';
    }
    if (shift === 0) h += '<text x="18" y="26" font-size="20">🔨</text><line x1="40" y1="20" x2="80" y2="20" stroke="#f5c537" stroke-width="4" stroke-linecap="round"/><polygon points="90,20 78,13 78,27" fill="#f5c537"/>';
    if (e) h += e;
    return '<svg class="pbox wander" data-b="12,' + (W - 12) + ',12,188" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="ions in a crystal">' + h + '</svg>';
  }
  /* the hammer hit, moving: the top layers slide one spot. Ionic: + lands on +, − on −, they repel and the crystal
     cracks apart. Metal: the electron sea slides along and the metal just changes shape. 6.5 s loop. */
  function hammerPic(k) {
    var W = 310, H = 236, D = 6.5, T = 'dur="' + D + 's" repeatCount="indefinite"', top = '', bot = '', h = '';
    function kt(a) { return a.map(function (t) { return (t / D).toFixed(3); }).join(';'); }
    function ion(x, y, rr, fill, t) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rr + '" fill="' + fill + '" stroke="rgba(0,0,0,.4)"/><text x="' + x + '" y="' + (y + rr * 0.4) + '" text-anchor="middle" font-size="' + rr * 1.1 + '" font-weight="900" fill="#fff">' + t + '</text>'; }
    for (var row = 0; row < 4; row++) for (var c = 0; c < 6; c++) {
      var x = 50 + c * 38, y = 62 + row * 40, s = k === 'i' ? ((row + c) % 2 ? ion(x, y, 16, '#2563eb', '−') : ion(x, y, 10, '#dc2626', '+')) : ion(x, y, 14, '#dc2626', '+');
      if (row < 2) top += s; else bot += s;
    }
    if (k === 'm') { var seed = 7; for (var i = 0; i < 26; i++) { seed = (seed * 37 + 11) % 101; var ex = 34 + (seed * 2.7) % (W - 90), ey = 44 + ((seed * 13) % 97) / 97 * 160, e = '<circle cx="' + ex.toFixed(0) + '" cy="' + ey.toFixed(0) + '" r="4" fill="#60a5fa" stroke="#1e3a8a"/>'; if (ey < 102) top += e; else bot += e; } }
    var slide = '<animateTransform attributeName="transform" type="translate" ' + (k === 'i' ? 'values="0 0;0 0;38 0;38 0;42 -18;42 -18;0 0" keyTimes="' + kt([0, 1.1, 1.8, 2.8, 3.3, D - 0.4, D]) + '"' : 'values="0 0;0 0;38 0;38 0;0 0" keyTimes="' + kt([0, 1.1, 1.8, D - 0.4, D]) + '"') + ' ' + T + '/>';
    var shake = k === 'i' ? '<animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 6;0 6;0 0" keyTimes="' + kt([0, 2.8, 3.3, D - 0.4, D]) + '" ' + T + '/>' : '';
    h += '<g>' + bot + shake + '</g><g>' + top + slide + '</g>';
    /* hammer comes in from the left */
    h += '<g><text x="0" y="0" font-size="26">🔨</text><animateTransform attributeName="transform" type="translate" values="-30 76;-30 76;14 76;-30 76;-30 76" keyTimes="' + kt([0, 0.5, 1.05, 1.6, D]) + '" ' + T + '/></g>';
    function msg(t, col, a, y, b) { return '<text x="' + W / 2 + '" y="' + (y || 22) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + col + '" opacity="0">' + t + '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + kt([0, a, a + 0.15, b || D - 0.4, (b || D - 0.4) + 0.15, D]) + '" ' + T + '/></text>'; }
    if (k === 'i') {
      for (var c2 = 0; c2 < 5; c2++) h += '<text x="' + (88 + c2 * 38) + '" y="' + 126 + '" text-anchor="middle" font-size="18" font-weight="900" fill="#ff4d4d" opacity="0">✕<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + kt([0, 1.9, 2.05, 3.2, 3.35, D]) + '" ' + T + '/></text>';
      h += msg('+ on +, − on −: they REPEL', '#ff4d4d', 1.9, 22, 3.1) + msg('it cracks apart: BRITTLE', '#f5c537', 3.3, 226);
    } else h += msg('the electrons slide along too', '#60a5fa', 1.9) + msg('still held together: MALLEABLE', '#3ecf8e', 3, 226);
    return '<figure class="cylfig" style="margin:0"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%" role="img" aria-label="' + (k === 'i' ? 'an ionic crystal cracking after a hammer hit' : 'a metal bending after a hammer hit') + '"><rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="14" fill="#151833" stroke="#5d6390" stroke-width="3"/>' + h + '</svg></figure>';
  }
  var MODELQ = [
    function () { return { intro: '<p class="given-line">Hit an <b>ionic</b> crystal (like salt) with a hammer. Use the model to explain what happens.</p><div class="art center valrow"><figure>' + lattice('i', 0) + '<figcaption>Before: the top layers get pushed →</figcaption></figure></div>', steps: [
      { type: 'choice', label: 'After the push:', q: 'The top layers slide over by one ion. Now what lines up across the yellow line?', cols: 1, art: lattice('i', true),
        opts: C.opts('+ next to + and − next to −', [{ h: '+ next to −, like before', fb: 'Look straight across the dashed line. Before, every + touched a −. After sliding one spot, what sits on each + now?' }, { h: 'Nothing changes', fb: 'Compare the two pictures across the dashed line.' }]),
        hint: 'Look at the ions right above and below the dashed line. Same charges or opposite?', why: 'After the slide, <b>+ sits on + and − sits on −</b> (the red ✕ marks).' },
      { type: 'choice', label: 'So:', q: 'Like charges push apart. What happens to the crystal?', cols: 1,
        opts: C.opts('It shatters: ionic solids are brittle', [{ h: 'It bends: ionic solids are malleable', fb: 'Like charges repel. Does that hold the layers together or push them apart?' }, { h: 'It melts', fb: 'A hammer tap doesn’t add enough heat. Think about the charges.' }]),
        hint: 'Same charges repel.', why: 'The layers <b>repel</b> and split apart: ionic solids are <b>brittle</b>.' }
    ], done: '<div class="art center">' + hammerPic('i') + '</div><div class="final">Ionic: brittle. A slide lines up like charges, which repel.</div>' }; },
    function () { return { intro: '<p class="given-line">Hit a <b>metal</b> with a hammer. Use the model to explain what happens.</p><div class="art center valrow"><figure>' + lattice('m', 0) + '<figcaption>Before: + metal ions in a sea of electrons</figcaption></figure></div>', steps: [
      { type: 'choice', label: 'After the push:', q: 'The top layers slide over. What is between the + ions now?', cols: 1, art: lattice('m', true),
        opts: C.opts('Still the sea of electrons: they move along with them', [{ h: 'Nothing: the + ions now touch and repel', fb: 'The electrons are free to move. Where do they go when the layers slide?' }, { h: 'Negative ions', fb: 'Metals don’t have negative ions. Look for the blue electrons.' }]),
        hint: 'The blue electrons are free to move anywhere.', why: 'The free electrons flow right along, so they <b>stay between the + ions</b> and keep holding them.' },
      { type: 'choice', label: 'So:', q: 'What happens to the metal?', cols: 1,
        opts: C.opts('It bends: metals are malleable', [{ h: 'It shatters: metals are brittle', fb: 'Nothing lines up to repel. The electron sea keeps holding the ions in their new spots.' }, { h: 'It dissolves', fb: 'Think about the hammer and the electron sea.' }]),
        hint: 'Is there anything that repels after the slide?', why: 'No repulsion, so the shape just changes: metals are <b>malleable</b> (and ductile).' }
    ], done: '<div class="art center">' + hammerPic('m') + '</div><div class="final">Metallic: malleable. The electron sea moves with the ions.</div>' }; },
    function () { var k = C.pick(['i', 'm']); return { intro: '<p class="given-line">Does a solid <b>' + (k === 'i' ? 'ionic compound' : 'metal') + '</b> conduct electricity? Use the model.</p><div class="art center">' + lattice(k) + '</div>', steps: [
      { type: 'choice', label: 'Moving charges:', q: 'To conduct, charged particles must be able to <b>move</b>. In this solid, what charged particles can move?', cols: 1,
        opts: C.opts(k === 'i' ? 'None: the ions are locked in place' : 'The electrons in the sea', [{ h: k === 'i' ? 'The + and − ions' : 'The + metal ions', fb: k === 'i' ? 'They are charged, but in a solid crystal they are stuck in their spots.' : 'The + ions are stuck in place. What else is charged and free?' }, { h: k === 'i' ? 'Free electrons' : 'Nothing moves', fb: k === 'i' ? 'Ionic solids have no free electrons: they were given to the nonmetal.' : 'Look at the blue electrons.' }]),
        hint: 'Charged AND free to move. In a solid, ions can’t move. Electrons in a metal can.', why: k === 'i' ? 'Every ion is charged, but they are <b>locked in the crystal</b>.' : 'The <b>electrons</b> are charged and free to flow.' },
      { type: 'choice', label: 'Conducts?', q: 'So does it conduct as a solid?', cols: 2, opts: C.opts(k === 'i' ? 'No' : 'Yes', [{ h: k === 'i' ? 'Yes' : 'No', fb: 'Moving charges = conducting.' }]), hint: 'Moving charges → conducts.', why: k === 'i' ? 'No moving charges → <b>does not conduct</b> (until it melts or dissolves).' : 'Moving electrons → <b>conducts</b>.' }
    ], done: '<div class="final">' + (k === 'i' ? 'Solid ionic: no (ions stuck)' : 'Solid metal: yes (electrons move)') + '</div>' }; },
    function () { return { intro: '<p class="given-line">Salt (NaCl) dissolves in water. Does the salt water conduct? Use the model.</p>', steps: [
      { type: 'choice', label: 'Dissolving:', q: 'Water is polar. Which end of a water molecule pulls on the <b>negative</b> Cl⁻ ions?', cols: 2,
        opts: C.opts('The δ+ end (the H side)', [{ h: 'The δ− end (the O side)', fb: 'Opposites attract. A negative ion is pulled by the positive end.' }]), hint: 'Opposites attract.', why: 'The <b>δ+ H side</b> of water grabs Cl⁻, and the δ− O side grabs Na⁺, pulling the ions out of the crystal.' },
      { type: 'choice', label: 'Conducts?', q: 'Now the Na⁺ and Cl⁻ ions are spread through the water. Does it conduct?', cols: 1,
        opts: C.opts('Yes: the ions are charged and can move now', [{ h: 'No: ions never conduct', fb: 'Solid ions can’t move. Dissolved ions can.' }, { h: 'No: water blocks electricity', fb: 'Pure water barely conducts, but the free ions carry the current.' }]),
        hint: 'Charged + free to move = conducts.', why: 'Dissolved ions are <b>free to move</b>, so the solution <b>conducts</b>. That is why ionic compounds are electrolytes.' }
    ], done: '<div class="final">Dissolved ionic: conducts (ions move)</div>' }; }
  ];
  var MODE_KEY = 'aslcool-chem-bonds', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return formulaProb(SUBS[0]); }, function () { return labProb('c'); }, function () { return picProb('m'); }];
  C.ACT_BONDS = {
    id: 'bonds', title: 'Bond Type Detective', icon: '🔍', unit: [7], blurb: 'Ionic, covalent or metallic? Decide from the formula, from lab clues, or from a particle picture.',
    accelMake: function () { return C.tw(C.pick(MODELQ)(), 'model'); },
    top: '<div class="chips" id="bdMode">' + [['mix', 'Mixed'], ['f', 'From the formula'], ['lab', 'Lab clues'], ['pic', 'Particle pictures'], ['model', '⚡ Explain with the model']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return mode === 'model' ? MODELQ[exN++ % MODELQ.length]() : EX[exN++ % EX.length](); },
    make: function () {
      var m = mode === 'mix' ? C.pick(['f', 'f', 'lab', 'pic']) : mode, k = C.pick(['i', 'c', 'm']);
      if (m === 'model') return C.tw(C.pick(MODELQ)(), 'model');
      return C.tw(m === 'f' ? formulaProb(C.pick(SUBS.filter(function (s) { return s[2] === k; }))) : m === 'lab' ? labProb(k) : picProb(k), m);
    },
    mount: function (stage) {
      var b = stage.querySelector('#bdMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_BONDS.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: three kinds of bonds</summary><table class="dtab"><tr><th></th><th>Ionic</th><th>Covalent</th><th>Metallic</th></tr>' +
      '<tr><th>Made of</th><td>metal + nonmetal</td><td>nonmetals only</td><td>metals only</td></tr>' +
      '<tr><th>Electrons</th><td>given away (transferred)</td><td>shared</td><td>a free-moving “sea”</td></tr>' +
      '<tr><th>Melting point</th><td>high</td><td>low</td><td>usually high</td></tr>' +
      '<tr><th>Conducts?</th><td>only melted or dissolved</td><td>no</td><td>yes, even solid</td></tr>' +
      '<tr><th>Other</th><td>hard, brittle crystals</td><td>often gas or liquid</td><td>shiny, bendable</td></tr></table></details>'
  };
})();
