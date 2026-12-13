/* asl.cool/chem: Molar Mass & Moles (Chem Prep Unit 6.3). Molar mass from the periodic table, grams ⇄ moles, and molarity.
   Masses come from the site's periodic table (ptable.js). Answers allow small rounding differences (1 or 2 decimals). */
(function () {
  'use strict';
  var C = window.Chem;
  var POOL = [['H2O', 'water'], ['CO2', 'carbon dioxide'], ['NaCl', 'sodium chloride'], ['CaCO3', 'calcium carbonate'], ['C6H12O6', 'glucose'], ['NH3', 'ammonia'],
    ['H2SO4', 'sulfuric acid'], ['Mg(OH)2', 'magnesium hydroxide'], ['CuSO4', 'copper(II) sulfate'], ['NaOH', 'sodium hydroxide'], ['KCl', 'potassium chloride'],
    ['CH4', 'methane'], ['Ca(OH)2', 'calcium hydroxide'], ['Al2O3', 'aluminum oxide'], ['C2H6O', 'ethanol'], ['NaHCO3', 'baking soda (sodium bicarbonate)'],
    ['Fe2O3', 'iron(III) oxide (rust)'], ['KNO3', 'potassium nitrate'], ['MgCl2', 'magnesium chloride'], ['CaCl2', 'calcium chloride'], ['(NH4)2SO4', 'ammonium sulfate'], ['C12H22O11', 'sucrose (table sugar)']];
  var SOLUTES = ['NaCl', 'NaOH', 'KCl', 'CuSO4', 'KNO3', 'MgCl2', 'CaCl2', 'C6H12O6', 'NaHCO3', 'C12H22O11'];
  function mass(s) { return parseFloat(C.ptBy[s].m); }
  function mm(f) { var p = C.parseFormula(f); return p.order.reduce(function (t, e) { return t + p.atoms[e] * mass(e); }, 0); }
  C.molarMass = mm;
  function r2(x) { return Math.round(x * 100) / 100; }
  function f2(x) { return r2(x).toFixed(2); }
  function sig(x) { return x >= 100 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(3); }
  function tolOf(x) { return Math.max(0.011, Math.abs(x) * 0.012); }
  function nameOf(f) { var x = POOL.filter(function (p) { return p[0] === f; })[0]; return x ? x[1] : f; }
  function breakdown(f) {
    var p = C.parseFormula(f);
    return p.order.map(function (e) { return p.atoms[e] + ' × ' + mass(e).toFixed(2) + ' (' + e + ')'; }).join(' + ') + ' = <b>' + f2(mm(f)) + ' g/mol</b>';
  }
  function mmStep(f) {
    return { type: 'num', label: 'Molar mass of ' + C.fmt(f) + ':', q: 'What is the <b>molar mass</b> of ' + C.fmt(f) + '?', unit: 'g/mol', ans: mm(f), tol: tolOf(mm(f)),
      hint: 'Add up the mass of every atom: ' + breakdown(f).replace(/ = <b>.*$/, '') + '. Open the 🧪 Periodic Table and tap an element to see its mass.',
      why: breakdown(f) };
  }
  /* ---------- molar mass, one element at a time ---------- */
  /* molar mass, acted out: the atoms of one formula drop onto a scale, one element at a time; the display adds each
     element's share and a line "2 H × 1.01 = 2.02" joins the list, until the total. 9 s loop. */
  function weighPic(f) {
    var p = C.parseFormula(f), W = 320, H = 226, D = 9, h = '', tot = 0, nAll = 0, g0 = 0.5, gd = Math.min(1.5, 5.6 / p.order.length);
    p.order.forEach(function (e) { nAll += p.atoms[e]; });
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    function win(a, b) { return an('opacity', [0, 0, 1, 1, 0, 0], [0, a, a + 0.15, b - 0.01, b, D]); }
    var sx = 74, panY = 150, cols = 10, sp = 10.5, idx = 0, subs = [0], tEnds = [];
    /* scale body */
    h += '<rect x="' + (sx - 70) + '" y="' + (panY + 6) + '" width="140" height="52" rx="8" fill="#2a2f57" stroke="#a4aaca"/><rect x="' + (sx - 46) + '" y="' + (panY + 18) + '" width="92" height="26" rx="4" fill="#0b1f14"/>' +
      '<rect x="' + (sx - 62) + '" y="' + panY + '" width="124" height="7" rx="2" fill="#a4aaca"/>' +
      '<text x="' + (sx + 58) + '" y="' + (panY + 36) + '" text-anchor="end" font-size="9" fill="#a4aaca" font-family="system-ui,sans-serif">g</text>';
    var rows = Math.ceil(nAll / cols);
    p.order.forEach(function (e, gi) {
      var n = p.atoms[e], tg = g0 + gi * gd, st = Math.min(0.09, (gd - 0.6) / n), m = parseFloat(C.ptBy[e].m), r = n > 20 ? 4 : 4.6;
      for (var i = 0; i < n; i++, idx++) {
        var row = Math.floor(idx / cols), c = idx % cols, inRow = Math.min(cols, nAll - row * cols), x = sx - (inRow - 1) * sp / 2 + c * sp, y = panY - 5 - row * 9.5, tt = tg + i * st;
        h += '<circle cx="' + x.toFixed(1) + '" cy="' + (y - 90).toFixed(1) + '" r="' + r + '" fill="' + C.col(e) + '" stroke="rgba(0,0,0,.35)" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tt, tt + 0.05, D - 0.4, D - 0.3, D]) + an('cy', [(y - 90).toFixed(1), (y - 90).toFixed(1), y.toFixed(1), y.toFixed(1)], [0, tt, tt + 0.3, D]) + '</circle>';
      }
      tot += n * m; subs.push(tot);
      var te = tg + (n - 1) * st + 0.35; tEnds.push(te);
      h += '<text x="152" y="' + (58 + gi * 22) + '" font-size="12" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, te, te + 0.2, D - 0.4, D - 0.3, D]) +
        '<tspan fill="' + C.col(e) + '">●</tspan> ' + n + ' ' + e + ' × ' + m.toFixed(2) + ' = ' + (n * m).toFixed(2) + '</text>';
    });
    /* the display: 0.00, then each running subtotal */
    var ts = [0].concat(tEnds);
    subs.forEach(function (v, i) {
      var a = ts[i], b = i < subs.length - 1 ? ts[i + 1] : D - 0.3;
      h += '<text x="' + (sx + 8) + '" y="' + (panY + 36) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#4ade80" font-family="ui-monospace,monospace" opacity="' + (i ? 0 : 1) + '">' + (i ? win(a, b) : an('opacity', [1, 1, 0, 0, 1], [0, b - 0.01, b, D - 0.3, D])) + v.toFixed(2) + '</text>';
    });
    var tF = tEnds[tEnds.length - 1] + 0.3, ly = 58 + p.order.length * 22;
    h += '<g opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tF, tF + 0.2, D - 0.4, D - 0.3, D]) + '<line x1="152" x2="316" y1="' + (ly - 12) + '" y2="' + (ly - 12) + '" stroke="#a4aaca"/>' +
      '<text x="152" y="' + (ly + 6) + '" font-size="14" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">Total: ' + tot.toFixed(2) + ' g/mol</text></g>';
    h += '<text x="' + W / 2 + '" y="20" text-anchor="middle" font-size="12.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">Add every atom in ' + f.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }) + ' → grams in 1 mole</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Adding up the molar mass">' + h + '</svg></div>';
  }
  function mmProb(f) {
    f = f || C.pick(POOL)[0];
    var p = C.parseFormula(f), steps = [];
    p.order.forEach(function (e) {
      var n = p.atoms[e];
      steps.push({ type: 'num', label: e + ' atoms:', q: 'How many <b>' + C.ptBy[e].n.toLowerCase() + ' (' + e + ')</b> atoms are in one ' + C.fmt(f) + '?', ans: n,
        hint: f.indexOf('(') >= 0 ? 'A small number after ( ) multiplies everything inside. In (NH₄)₂ there are 2 × 4 = 8 H.' : 'The small number after a symbol counts that atom. No number means 1.',
        fb: function () { return f.indexOf('(') >= 0 ? 'Don’t forget: the number after the ( ) multiplies everything inside.' : ''; }, why: n + ' ' + e });
      steps.push({ type: 'num', label: 'Mass from ' + e + ':', q: n + ' × the mass of ' + e + ' (' + mass(e).toFixed(2) + ' g/mol) = ?', unit: 'g/mol', ans: n * mass(e), tol: tolOf(n * mass(e)),
        hint: 'Multiply: ' + n + ' × ' + mass(e).toFixed(2) + '.', why: n + ' × ' + mass(e).toFixed(2) + ' = <b>' + f2(n * mass(e)) + '</b>' });
    });
    steps.push({ type: 'num', label: 'Molar mass:', q: 'Add them up. What is the <b>molar mass</b> of ' + C.fmt(f) + '?', unit: 'g/mol', ans: mm(f), tol: tolOf(mm(f)),
      hint: 'Add the masses from each element in the steps above.', why: breakdown(f) });
    return {
      intro: '<p class="given-line">Find the <b>molar mass</b> of ' + C.fmt(f) + ' (' + nameOf(f) + ').</p>' + (C.molecule(p.atoms, p.order, { px: 60, label: f }) ? '<div class="art center">' + C.molecule(p.atoms, p.order, { px: 60, label: f }) + '</div>' : ''),
      steps: steps,
      done: '<div class="final">' + C.fmt(f) + ': ' + f2(mm(f)) + ' g/mol</div><p class="labnote">One mole of ' + nameOf(f) + ' has a mass of ' + f2(mm(f)) + ' grams.</p>' + weighPic(f)
    };
  }
  /* ---------- grams to moles and back ---------- */
  /* grams ⇄ moles, acted out: the mass is a bar; one mole is a bag that holds exactly M grams. Grams → moles: the bar
     is cut every M grams and each piece drops into its own bag (count the bags). Moles → grams: each bag pours its
     M grams up into the bar (add up the grams). 8 s loop. */
  function bagPic(f, M, mol, grams, toMol) {
    var W = 320, H = 232, D = 8, x0 = 20, bw = 280, by = 52, bh = 26, s = bw / grams, n = Math.ceil(mol - 1e-9), h = '';
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.map(function (v) { return typeof v === 'number' ? v.toFixed(1) : v; }).join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var bagW = 58, gap = 14, bx0 = W / 2 - (n * bagW + (n - 1) * gap) / 2, bagTop = 124, bagH = 60, fU = f.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; });
    /* the bar outline and the bags */
    h += '<rect x="' + x0 + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="4" fill="none" stroke="#5d6390" stroke-dasharray="4 3"/>';
    for (var i = 0; i < n; i++) {
      var bx = bx0 + i * (bagW + gap), frac = Math.min(1, mol - i);
      h += '<path d="M' + bx + ' ' + bagTop + ' V' + (bagTop + bagH) + ' H' + (bx + bagW) + ' V' + bagTop + '" fill="none" stroke="#cfd3ea" stroke-width="2.5"/>';
      var ta = toMol ? 1.9 + i * 0.55 : 1.5 + i * 0.55, tb = ta + 0.6, sx = x0 + i * M * s, sw = Math.min(M * s, bw - i * M * s);
      var fx = bx + 2, fw = bagW - 4, fh = (bagH - 3) * frac, fy = bagTop + bagH - 2 - fh;
      var A = [sx, by + 1, sw, bh - 2], B = [fx, fy, fw, fh];
      var P = toMol ? [A, A, B, B, A] : [B, B, A, A, B], T = [0, ta, tb, D - 0.4, D];
      h += '<rect fill="#f5c537" fill-opacity=".85" stroke="#14162b" stroke-width="1.5" rx="3" x="' + P[0][0].toFixed(1) + '" y="' + P[0][1].toFixed(1) + '" width="' + P[0][2].toFixed(1) + '" height="' + P[0][3].toFixed(1) + '">' +
        an('x', P.map(function (p) { return p[0]; }), T) + an('y', P.map(function (p) { return p[1]; }), T) + an('width', P.map(function (p) { return p[2]; }), T) + an('height', P.map(function (p) { return p[3]; }), T) + '</rect>';
      var lab = frac >= 1 ? '1 mol' : sig(frac) + ' mol', tl = toMol ? tb : 0.2;
      h += '<text x="' + (bx + bagW / 2) + '" y="' + (bagTop + bagH + 17) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tl, tl + 0.2, D - 0.4, D - 0.3, D]) + lab + '</text>';
      if (toMol && i < n - 1) h += '<line x1="' + (sx + sw) + '" x2="' + (sx + sw) + '" y1="' + (by - 6) + '" y2="' + (by + bh + 6) + '" stroke="#f2668b" stroke-width="2.5" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, 1.0 + i * 0.15, 1.1 + i * 0.15, ta, ta + 0.1, D]) + '</line>';
    }
    var tEnd = (toMol ? 1.9 : 1.5) + (n - 1) * 0.55 + 0.8;
    h += '<text x="' + x0 + '" y="' + (by - 10) + '" font-size="12.5" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="' + (toMol ? 1 : 0) + '">' + (toMol ? an('opacity', [1, 1, 0.5, 0.5, 1], [0, 1.8, 2.0, D - 0.4, D]) : an('opacity', [0, 0, 1, 1, 0, 0], [0, tEnd, tEnd + 0.2, D - 0.4, D - 0.3, D])) + sig(grams) + ' g of ' + fU + '</text>' +
      '<text x="' + (x0 + bw) + '" y="' + (by - 10) + '" text-anchor="end" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">1 bag = 1 mol = ' + f2(M) + ' g</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 6) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tEnd, tEnd + 0.2, D - 0.4, D - 0.3, D]) +
      (toMol ? sig(grams) + ' g ÷ ' + f2(M) + ' g/mol = ' + sig(mol) + ' mol' : mol + ' mol × ' + f2(M) + ' g/mol = ' + sig(grams) + ' g') + '</text>' +
      '<text x="' + W / 2 + '" y="20" text-anchor="middle" font-size="12.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + (toMol ? 'Cut the grams into 1-mole bags' : 'Pour each 1-mole bag onto the pile') + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Grams and moles as bags">' + h + '</svg></div>';
  }
  function gmProb(f, g, toMol) {
    f = f || C.pick(POOL)[0];
    if (toMol == null) toMol = Math.random() < 0.6;
    var M = mm(f), mol, grams;
    if (toMol) { grams = g || r2(M * C.pick([0.25, 0.5, 1.5, 2, 2.5, 3, 0.1, 0.75]) * (0.9 + Math.random() * 0.2)); grams = Math.round(grams * 10) / 10; mol = grams / M; }
    else { mol = g || C.pick([0.25, 0.5, 1.5, 2, 2.5, 3, 0.2, 0.75, 4]); grams = mol * M; }
    var steps = [mmStep(f)];
    if (toMol) steps.push({ type: 'num', label: 'Moles:', q: grams + ' g ÷ ' + f2(M) + ' g/mol = ? <br><small>Grams to moles: <b>divide</b> by the molar mass.</small>', unit: 'mol', ans: mol, tol: tolOf(mol),
      hint: 'Grams → moles: divide. ' + grams + ' ÷ ' + f2(M) + '.', fb: function (v) { return Math.abs(v - grams * M) < tolOf(grams * M) * 3 ? 'You multiplied. Going from grams to moles, divide by the molar mass.' + (window.Chem.umix ? window.Chem.umix({ n: grams, u: 'g', top: [f2(M), 'g'], bot: [1, 'mol'], want: 'mol', flip: true }) : '') : ''; },
      why: grams + ' g × (1 mol / ' + f2(M) + ' g) = <b>' + sig(mol) + ' mol</b>. The grams cancel.' });
    else steps.push({ type: 'num', label: 'Grams:', q: mol + ' mol × ' + f2(M) + ' g/mol = ? <br><small>Moles to grams: <b>multiply</b> by the molar mass.</small>', unit: 'g', ans: grams, tol: tolOf(grams),
      hint: 'Moles → grams: multiply. ' + mol + ' × ' + f2(M) + '.', fb: function (v) { return Math.abs(v - mol / M) < tolOf(mol / M) * 3 ? 'You divided. Going from moles to grams, multiply by the molar mass.' + (window.Chem.umix ? window.Chem.umix({ n: mol, u: 'mol', top: [1, 'mol'], bot: [f2(M), 'g'], want: 'g', flip: true }) : '') : ''; },
      why: mol + ' mol × (' + f2(M) + ' g / 1 mol) = <b>' + sig(grams) + ' g</b>. The moles cancel.' });
    return {
      intro: '<p class="given-line">' + (toMol ? 'How many <b>moles</b> are in <b>' + grams + ' g</b> of ' + C.fmt(f) + ' (' + nameOf(f) + ')?' : 'What is the mass of <b>' + mol + ' mol</b> of ' + C.fmt(f) + ' (' + nameOf(f) + ')?') + '</p>' + bridge(toMol ? 'g' : 'mol'),
      steps: steps,
      done: '<div class="final">' + (toMol ? grams + ' g = ' + sig(mol) + ' mol' : mol + ' mol = ' + sig(grams) + ' g') + '</div>' + bagPic(f, M, mol, grams, toMol)
    };
  }
  function bridge(from) {
    var on = function (k) { return k === from ? ' on' : ''; };
    return '<div class="bridge"><span class="bx' + on('g') + '">grams</span><span class="barrow">÷ molar mass →<br>← × molar mass</span><span class="bx' + on('mol') + '">moles</span></div>';
  }
  /* ---------- molarity ---------- */
  /* molarity, acted out: each tank holds exactly 1 L; dots are moles of solute (one dot = u mol). Under 1 L, the
     solution is topped up to a full liter at the SAME strength (new dots join as the level rises); over 1 L, we
     look at just one liter. Either way: count the moles in ONE liter = the molarity. 8 s loop. */
  function literPic(f, mol, L, molar) {
    var W = 320, H = 236, D = 8, bw = 118, bh = 130, top = 44, nb = Math.max(1, Math.ceil(L - 1e-9)), h = '', seed = Math.round(mol * 977 + L * 131);
    var u = [0.01, 0.02, 0.025, 0.05, 0.1, 0.2, 0.25, 0.5].filter(function (x) { return molar / x <= 30 && Math.max(L, 1) * molar / x <= 60; })[0] || 0.5;
    function rnd() { seed++; var v = Math.sin(seed * 12.9898 + 1.3) * 43758.5453; return v - Math.floor(v); }
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.map(function (v) { return typeof v === 'number' ? v.toFixed(1) : v; }).join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var gx = nb === 1 ? W / 2 - bw / 2 : W / 2 - bw - 8, t1 = 2.6, t2 = 4.6, perL = Math.round(molar / u), fU = f.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; });
    function dots(x, y0, y1, n, appear) {
      var out = '', cols = Math.max(1, Math.round(Math.sqrt(n * (bw - 12) / Math.max(8, y1 - y0)))), rows = Math.ceil(n / cols);
      for (var i = 0; i < n; i++) {
        var c = i % cols, r = Math.floor(i / cols), dx = x + 6 + (c + 0.2 + rnd() * 0.6) * (bw - 12) / cols, dy = y1 - 5 - (r + 0.2 + rnd() * 0.6) * (y1 - y0 - 8) / rows;
        out += '<circle cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="4" fill="#f5c537" stroke="#14162b" stroke-width="1"' + (appear ? ' opacity="0">' + appear(dy) + '</circle>' : '/>');
      }
      return out;
    }
    if (L < 1) {
      var yL = top + bh - bh * L;
      h += '<rect x="' + gx + '" width="' + bw + '" fill="#38bdf8" fill-opacity=".28" y="' + yL.toFixed(1) + '" height="' + (bh * L).toFixed(1) + '">' + an('y', [yL, yL, top, top, yL], [0, t1, t2, D - 0.4, D]) + an('height', [bh * L, bh * L, bh, bh, bh * L], [0, t1, t2, D - 0.4, D]) + '</rect>';
      var n0 = Math.max(1, Math.round(perL * L));
      h += dots(gx, yL, top + bh, n0);
      h += dots(gx, top, yL, perL - n0, function (dy) { var ta = t1 + (t2 - t1) * (top + bh - dy - bh * L) / (bh * (1 - L)); return an('opacity', [0, 0, 1, 1, 0, 0], [0, ta, ta + 0.15, D - 0.4, D - 0.3, D]); });
      h += '<line x1="' + (gx - 6) + '" x2="' + (gx + bw + 6) + '" y1="' + yL.toFixed(1) + '" y2="' + yL.toFixed(1) + '" stroke="#f2668b" stroke-width="2" stroke-dasharray="4 3"/><text x="' + (gx + bw + 10) + '" y="' + (yL + 4).toFixed(1) + '" font-size="11" font-weight="800" fill="#f2668b" font-family="system-ui,sans-serif">' + (L * 1000) + ' mL</text>';
    } else {
      for (var b = 0; b < nb; b++) {
        var x = gx + b * (bw + 16), fr = Math.min(1, L - b), y0 = top + bh - bh * fr;
        h += '<rect x="' + x + '" width="' + bw + '" y="' + y0.toFixed(1) + '" height="' + (bh * fr).toFixed(1) + '" fill="#38bdf8" fill-opacity=".28"/>';
        h += '<g' + (b ? '>' + an('opacity', [1, 1, 0.25, 0.25, 1], [0, t1, t1 + 0.4, D - 0.4, D]) : '>') + dots(x, y0, top + bh, Math.round(molar * fr / u)) + '</g>';
      }
      h += '<rect x="' + (gx - 4) + '" y="' + (top - 4) + '" width="' + (bw + 8) + '" height="' + (bh + 8) + '" rx="6" fill="none" stroke="#f5c537" stroke-width="3" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, t1, t1 + 0.3, D - 0.4, D - 0.3, D]) + '</rect>';
    }
    for (b = 0; b < nb; b++) { var xx = gx + b * (bw + 16); h += '<path d="M' + xx + ' ' + (top - 6) + ' V' + (top + bh) + ' H' + (xx + bw) + ' V' + (top - 6) + '" fill="none" stroke="#cfd3ea" stroke-width="2.5"/><text x="' + (xx + bw / 2) + '" y="' + (top + bh + 15) + '" text-anchor="middle" font-size="10.5" fill="#a4aaca" font-family="system-ui,sans-serif">1 L tank</text>'; }
    var c1 = sig(mol) + ' mol in ' + L + ' L', c2 = (L < 1 ? 'Topped up to 1 L: ' : 'Just 1 L holds ') + sig(molar) + ' mol';
    h += '<text x="' + W / 2 + '" y="20" text-anchor="middle" font-size="12.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + fU + ' solution · <tspan fill="#f5c537">●</tspan> = ' + u + ' mol</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 26) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + c1 + '</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 7) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, t2, t2 + 0.2, D - 0.4, D - 0.3, D]) + c2 + ' → ' + sig(molar) + ' M</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Moles in one liter">' + h + '</svg></div>';
  }
  function mProb(f, gr, mL) {
    f = f || C.pick(SOLUTES);
    var M = mm(f);
    mL = mL || C.pick([100, 200, 250, 500, 750, 1000, 1500, 2000]);
    gr = gr || Math.round(M * C.pick([0.1, 0.2, 0.25, 0.5, 0.75, 1]) * (mL / 1000) * C.pick([1, 2]) * 10) / 10;
    var mol = gr / M, L = mL / 1000, molar = mol / L;
    var steps = [
      mmStep(f),
      { type: 'num', label: 'Moles:', q: 'Change ' + gr + ' g into <b>moles</b>.', unit: 'mol', ans: mol, tol: tolOf(mol), hint: 'Grams → moles: divide by the molar mass. ' + gr + ' ÷ ' + f2(M) + '.', why: gr + ' ÷ ' + f2(M) + ' = <b>' + sig(mol) + ' mol</b>' },
      { type: 'num', label: 'Liters:', q: 'Change ' + mL + ' mL into <b>liters</b>.', unit: 'L', ans: L, tol: 0.0001, hint: '1000 mL = 1 L, so divide by 1000.', fb: function (v) { return v === mL ? 'Molarity needs liters. Divide mL by 1000.' : ''; }, why: mL + ' ÷ 1000 = <b>' + L + ' L</b>' },
      { type: 'num', label: 'Molarity:', q: 'Molarity = moles ÷ liters. What is the <b>molarity</b>?', unit: 'M', ans: molar, tol: tolOf(molar), hint: 'M = mol ÷ L = ' + sig(mol) + ' ÷ ' + L + '.', why: sig(mol) + ' mol ÷ ' + L + ' L = <b>' + sig(molar) + ' M</b> (mol/L)' }
    ];
    return {
      intro: '<p class="given-line">You dissolve <b>' + gr + ' g</b> of ' + C.fmt(f) + ' (' + nameOf(f) + ') in enough water to make <b>' + mL + ' mL</b> of solution. What is the <b>molarity</b>?</p>',
      steps: steps,
      done: '<div class="final">' + sig(molar) + ' M ' + C.fmt(f) + '</div><p class="labnote">' + sig(molar) + ' M means ' + sig(molar) + ' moles in every liter of solution.</p>' + literPic(f, mol, L, molar)
    };
  }
  /* ---------- what is a mole? (Avogadro's number) ---------- */
  var AV = '6.02 × 10²³';
  function sci(x) { var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); m = Math.round(m * 100) / 100; if (m >= 10) { m /= 10; e++; } return m.toFixed(2).replace(/\.?0+$/, '') + ' × 10' + String(e).replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]; }).replace('-', '⁻'); }
  var THINGS = [['H2O', 'molecules of water'], ['CO2', 'molecules of carbon dioxide'], ['Fe', 'atoms of iron'], ['Cu', 'atoms of copper'], ['NaCl', 'formula units of salt'], ['C6H12O6', 'molecules of glucose'], ['He', 'atoms of helium'], ['NH3', 'molecules of ammonia']];
  var avBridge = '<div class="bridge"><span class="bx">moles</span><span class="barrow">× ' + AV + ' →<br>← ÷ ' + AV + '</span><span class="bx">particles</span></div>';
  /* the mole as a counting crate. dozenPic: a carton fills with 12 eggs, then a counter races up past a thousand, a
     million … to 6.02 × 10²³ (how HUGE a mole is). cratePic: n crates of 1 mol each drop in one at a time; the running
     count shows particles (mode 'p') or crates = moles (mode 'm'). 8 s loop. */
  function sup(e) { return String(e).replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]; }); }
  function mk8(D) {
    return {
      k: function (t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); },
      win: function (a, b) { var k = this.k; return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a, a + 0.15, b - 0.15, b, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    };
  }
  var TXT = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"';
  function dozenPic() {
    var W = 320, H = 214, D = 9, A = mk8(D), h = '', i;
    h += '<text x="80" y="20" font-size="12.5" fill="#eef0fa"' + TXT + '>1 dozen</text><text x="240" y="20" font-size="12.5" fill="#eef0fa"' + TXT + '>1 mole</text>';
    h += '<rect x="20" y="34" width="120" height="58" rx="6" fill="#3b3f63" stroke="#cfd3ea" stroke-width="2"/>';
    for (i = 0; i < 12; i++) {
      var ex = 31 + (i % 6) * 19.6, ey = 50 + Math.floor(i / 6) * 26, t = 0.3 + i * 0.17;
      h += '<ellipse cx="' + ex.toFixed(1) + '" cy="' + ey + '" rx="7.5" ry="9.5" fill="#fbf3e2" stroke="#14162b" opacity="0">' + A.win(t, D - 0.3) + '</ellipse>';
    }
    h += '<text x="80" y="112" font-size="15" fill="#f5c537"' + TXT + ' opacity="0">' + A.win(2.4, D - 0.3) + '= 12 eggs</text>';
    h += '<rect x="180" y="34" width="120" height="58" rx="6" fill="#3b3f63" stroke="#cfd3ea" stroke-width="2"/>';
    var seed = 7; function rnd() { seed++; var v = Math.sin(seed * 12.9898) * 43758.5453; return v - Math.floor(v); }
    for (i = 0; i < 90; i++) h += '<circle cx="' + (186 + rnd() * 108).toFixed(1) + '" cy="' + (40 + rnd() * 46).toFixed(1) + '" r="2.2" fill="#f5c537" opacity="0">' + A.win(2.8 + i * 0.03, D - 0.3) + '</circle>';
    var steps = ['12', '1,000', '1,000,000', '1 billion', '1 trillion', '10¹⁸', '10²¹', '6.02 × 10²³'];
    steps.forEach(function (s, j) { var a = 2.8 + j * 0.45, b = j < steps.length - 1 ? a + 0.45 : D - 0.3; h += '<text x="240" y="112" font-size="' + (j < steps.length - 1 ? 14 : 15) + '" fill="' + (j < steps.length - 1 ? '#a4aaca' : '#f5c537') + '"' + TXT + ' opacity="0">' + A.win(a, b) + '= ' + s + '</text>'; });
    h += '<text x="160" y="148" font-size="11.5" fill="#eef0fa"' + TXT + ' opacity="0">' + A.win(6.6, D - 0.3) + 'Both are counting numbers. A mole is just HUGE:</text>' +
      '<text x="160" y="170" font-size="12.5" fill="#eef0fa"' + TXT + ' opacity="0">' + A.win(6.6, D - 0.3) + 'counting one per second would take</text>' +
      '<text x="160" y="194" font-size="14" fill="#f5c537"' + TXT + ' opacity="0">' + A.win(6.6, D - 0.3) + 'about 19 million billion years</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="A dozen and a mole are both counting numbers">' + h + '</svg></div>';
  }
  function cratePic(n, mode) {
    var W = 320, H = 196, D = 8, A = mk8(D), nc = Math.ceil(n - 1e-9), gap = 8, cw = Math.min(58, (300 - (nc - 1) * gap) / nc), ch = 74, x0 = W / 2 - (nc * cw + (nc - 1) * gap) / 2, top = 40, h = '';
    var st = Math.min(0.9, 4.4 / nc), seed = 3;
    function rnd() { seed++; var v = Math.sin(seed * 12.9898) * 43758.5453; return v - Math.floor(v); }
    function num(x) { return String(Math.round(x * 100) / 100); }
    h += '<text x="' + W / 2 + '" y="20" font-size="12" fill="#a4aaca"' + TXT + '>1 crate = 1 mol = 6.02 × 10²³ particles</text>';
    for (var i = 0; i < nc; i++) {
      var fr = Math.min(1, n - i), x = x0 + i * (cw + gap), ta = 0.4 + i * st, nd = Math.max(1, Math.round(30 * fr)), g = '';
      g += '<rect x="' + x.toFixed(1) + '" y="' + top + '" width="' + cw.toFixed(1) + '" height="' + ch + '" rx="5" fill="#3b3f63" stroke="#cfd3ea" stroke-width="2"/>';
      for (var d = 0; d < nd; d++) { var r = Math.floor(d / 5), c = d % 5; g += '<circle cx="' + (x + 6 + (c + 0.5) * (cw - 12) / 5 + (rnd() - 0.5) * 3).toFixed(1) + '" cy="' + (top + ch - 7 - (r + 0.5) * (ch - 12) / 6 + (rnd() - 0.5) * 3).toFixed(1) + '" r="3" fill="#f5c537"/>'; }
      g += '<text x="' + (x + cw / 2).toFixed(1) + '" y="' + (top + ch + 16) + '" font-size="11.5" fill="#eef0fa"' + TXT + '>' + num(fr) + ' mol</text>';
      h += '<g opacity="0">' + A.win(ta, D - 0.3) + '<animateTransform attributeName="transform" type="translate" values="0 -24;0 -24;0 0;0 0" keyTimes="' + [0, ta, ta + 0.3, D].map(A.k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + g + '</g>';
      var tot = Math.min(n, i + 1), b = i < nc - 1 ? ta + st : D - 0.3;
      h += '<text x="' + W / 2 + '" y="' + (top + ch + 44) + '" font-size="14" fill="' + (i < nc - 1 ? '#a4aaca' : '#f5c537') + '"' + TXT + ' opacity="0">' + A.win(ta + 0.15, b) +
        (mode === 'p' ? 'Count so far: ' + num(tot * 6.02) + ' × 10²³' : num(tot) + (tot <= 1 ? ' crate' : ' crates') + ' = ' + num(tot) + ' mol') + '</text>';
    }
    var te = 0.4 + (nc - 1) * st + 0.6, fin = n * 6.02, ex = Math.floor(Math.log10(fin)), fs = String(Math.round(fin / Math.pow(10, ex) * 100) / 100) + ' × 10' + sup(23 + ex);
    h += '<text x="' + W / 2 + '" y="' + (H - 8) + '" font-size="13" fill="#eef0fa"' + TXT + ' opacity="0">' + A.win(te, D - 0.3) +
      (mode === 'p' ? num(n) + ' mol × 6.02 × 10²³ = ' + fs + ' particles' : fs + ' ÷ 6.02 × 10²³ per crate = ' + num(n) + ' mol') + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Moles as crates of particles">' + h + '</svg></div>';
  }
  function moleProb() {
    var r = Math.random(), t = C.pick(THINGS);
    if (r < 0.2) {
      var Q = C.pick([['A mole is…', 'A counting number: 6.02 × 10²³ particles', [['The mass of one atom', 'That’s the atomic mass. A mole is a NUMBER of particles.'], ['1 gram of anything', 'One mole has a different mass for each substance (its molar mass).'], ['The volume of one liter', 'A mole counts particles, like a dozen counts eggs.']]],
        ['1 mole of copper and 1 mole of water have the same…', 'Number of particles (6.02 × 10²³)', [['Mass', 'Each has its own molar mass: 63.55 g vs. 18.02 g.'], ['Volume', 'Different substances take up different space. The NUMBER is what is the same.']]],
        ['Why do chemists count in moles?', 'Atoms are so tiny that we need a huge counting number', [['Moles are lighter than atoms', 'A mole is a number, like a dozen. It isn’t lighter or heavier.'], ['Atoms can’t be weighed at all', 'We weigh lots of them at once: that’s the molar mass.']]],
        ['The molar mass of carbon is 12.01 g/mol. That means…', '6.02 × 10²³ carbon atoms have a mass of 12.01 g', [['One carbon atom has a mass of 12.01 g', 'One atom is far too tiny. 12.01 g is a whole mole of atoms.'], ['12.01 carbon atoms make one mole', 'One mole is always 6.02 × 10²³ particles.']]]]);
      return { intro: '<p class="given-line">' + Q[0].replace(/…$/, '…?') + '</p><p class="labnote">1 dozen = 12 things. 1 mole = ' + AV + ' things.</p>',
        steps: [{ type: 'choice', label: 'The mole:', q: Q[0], cols: 1, opts: C.opts(Q[1], Q[2].map(function (w) { return { h: w[0], fb: w[1] }; })), hint: 'A mole is a counting number, like a dozen: 1 mole = ' + AV + ' particles. Its mass in grams = the molar mass.', why: Q[1] + '.' }],
        done: '<div class="final">1 mol = ' + AV + ' particles</div>' + dozenPic() };
    }
    if (r < 0.55) {
      var n = C.pick([0.5, 1.5, 2, 3, 0.25, 4, 2.5]), front = n * 6.02;
      return { intro: '<p class="given-line">How many ' + t[1] + ' are in <b>' + n + ' mol</b> of ' + C.fmt(t[0]) + '?</p>' + avBridge,
        steps: [{ type: 'num', label: 'Particles:', q: n + ' mol × ' + AV + ' = <b>?</b> × 10²³', unit: '× 10²³', scale: 1e23, ans: front, tol: 0.02,
          hint: 'Moles → particles: multiply by ' + AV + '. Just multiply the front numbers: ' + n + ' × 6.02. The × 10²³ stays.', fb: function (v) { return Math.abs(v - 6.02 / n) < 0.05 ? 'Moles → particles: multiply, don’t divide.' : ''; },
          why: n + ' × 6.02 = ' + C.fmtNum(front) + ', so <b>' + C.fmtNum(front) + ' × 10²³</b> = ' + sci(front * 1e23) }],
        done: '<div class="final">' + sci(front * 1e23) + ' ' + t[1] + '</div>' + cratePic(n, 'p') };
    }
    if (r < 0.8) {
      var m = C.pick([0.5, 1.5, 2, 3, 0.25, 5, 0.1]), P = m * 6.02e23;
      return { intro: '<p class="given-line">How many <b>moles</b> are <b>' + sci(P) + '</b> ' + t[1] + '?</p>' + avBridge,
        steps: [{ type: 'num', label: 'Moles:', q: sci(P) + ' ÷ ' + AV + ' = ?', unit: 'mol', ans: m, tol: Math.max(0.005, m * 0.01),
          hint: 'Particles → moles: divide by ' + AV + '. Write ' + sci(P) + ' as ' + C.fmtNum(Math.round(m * 6.02 * 100) / 100) + ' × 10²³, then divide the front numbers: ' + C.fmtNum(Math.round(m * 6.02 * 100) / 100) + ' ÷ 6.02.', why: '<b>' + m + ' mol</b>' }],
        done: '<div class="final">' + m + ' mol</div>' + cratePic(m, 'm') };
    }
    var f = C.pick(['H2O', 'CO2', 'NH3', 'CH4', 'C6H12O6', 'H2SO4']), p = C.parseFormula(f), el = C.pick(p.order), k = C.pick([1, 2, 0.5]), am = p.atoms[el] * k;
    return { intro: '<p class="given-line">How many <b>' + el + ' atoms</b> are in <b>' + k + ' mol</b> of ' + C.fmt(f) + '?</p>' + (C.molecule(p.atoms, p.order, { px: 50, label: f }) ? '<div class="art center">' + C.molecule(p.atoms, p.order, { px: 50, label: f }) + '</div>' : ''),
      steps: [
        { type: 'num', label: 'Moles of ' + el + ':', q: 'Each ' + C.fmt(f) + ' has ' + p.atoms[el] + ' ' + el + '. So ' + k + ' mol of ' + C.fmt(f) + ' has how many mol of ' + el + ' atoms?', unit: 'mol', ans: am, tol: 0.001,
          hint: 'Multiply by the subscript: ' + k + ' × ' + p.atoms[el] + '.', why: k + ' × ' + p.atoms[el] + ' = <b>' + C.fmtNum(am) + ' mol ' + el + '</b>' },
        { type: 'num', label: el + ' atoms:', q: C.fmtNum(am) + ' mol × ' + AV + ' = <b>?</b> × 10²³', unit: '× 10²³', scale: 1e23, ans: am * 6.02, tol: 0.02,
          hint: 'Multiply the front numbers: ' + C.fmtNum(am) + ' × 6.02.', why: '<b>' + C.fmtNum(Math.round(am * 602) / 100) + ' × 10²³</b> = ' + sci(am * 6.02e23) + ' ' + el + ' atoms' }],
      done: '<div class="final">' + sci(am * 6.02e23) + ' ' + el + ' atoms</div>' };
  }
  /* making the solution, acted out: weigh the solid on a balance (the display counts up), tip it into the volumetric
     flask, add water up TO the line, stopper and swirl until it is all one color. 10 s loop. */
  var fuid = 0;
  function flaskPic(f, g, mL, Mo) {
    var W = 320, H = 246, D = 10, fx = 236, ncy = 158, br = 40, lineY = 70, id = 'fk' + (++fuid);
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts, extra) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"' + (extra || '') + '/>'; }
    var flaskPath = 'M' + (fx - 8) + ' 34 V' + (ncy - br + 6) + ' A' + br + ' ' + br + ' 0 1 0 ' + (fx + 8) + ' ' + (ncy - br + 6) + ' V34 Z';
    var h = '<defs><clipPath id="' + id + '"><path d="' + flaskPath + '"/></clipPath></defs>';
    /* balance */
    h += '<rect x="22" y="176" width="112" height="34" rx="6" fill="#2a2f57" stroke="#a4aaca"/><rect x="34" y="186" width="58" height="16" rx="3" fill="#0b1f14"/>' +
      '<rect x="30" y="168" width="96" height="8" rx="2" fill="#a4aaca"/><text x="112" y="199" text-anchor="middle" font-size="9" fill="#a4aaca" font-family="system-ui,sans-serif">g</text>';
    [0, 0.35, 0.75, 1].forEach(function (fr, i, a) {
      var t0 = i === 0 ? 0 : 0.4 + i * 0.45, t1 = i === a.length - 1 ? 3.0 : 0.4 + (i + 1) * 0.45;
      var on = i === 0 ? [1, 1, 0, 0, 1] : [0, 0, 1, 1, 0, 0], ts = i === 0 ? [0, t1, t1 + 0.01, D - 0.01, D] : [0, t0, t0 + 0.01, t1, t1 + 0.01, D];
      h += '<text x="63" y="199" text-anchor="middle" font-size="12" font-weight="800" fill="#4ade80" font-family="ui-monospace,monospace" opacity="' + on[0] + '">' + an('opacity', on, ts) + (g * fr).toFixed(2) + '</text>';
    });
    /* the powder: a pile on the balance pan, then falling into the flask */
    var fall = '';
    for (var i = 0; i < 9; i++) {
      var px = 66 + (i % 5) * 6 - (i > 4 ? -3 : 0), py = 163 - (i > 4 ? 5 : 0), ta = 0.45 + i * 0.2;
      h += '<circle cx="' + px + '" cy="' + py + '" r="3.2" fill="#f5c537" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, ta, ta + 0.1, 2.9, 3.0, D]) + '</circle>';
      var tx = fx - 5 + (i % 3) * 5, tf = 3.0 + i * 0.07, by2 = ncy + br - 8 - (i % 3) * 3, bx2 = fx - 14 + i * 3.4;
      fall += '<circle cx="' + tx + '" cy="30" r="3.2" fill="#f5c537" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, tf, tf + 0.05, 6.4, 7.6, D]) +
        an('cy', [30, 30, by2, by2], [0, tf, tf + 0.6, D]) + an('cx', [tx, tx, bx2, bx2], [0, tf, tf + 0.6, D]) + '</circle>';
    }
    /* the flask (it swirls at the end) */
    var water = '<rect x="' + (fx - br) + '" width="' + (2 * br) + '" y="' + (ncy + br) + '" height="160" clip-path="url(#' + id + ')" fill="rgba(56,189,248,.35)">' +
      an('y', [ncy + br, ncy + br, ncy - 10, lineY + 10, lineY, lineY, ncy + br], [0, 3.8, 5.0, 5.8, 6.3, D - 0.3, D]) +
      an('fill', ['rgba(56,189,248,.35)', 'rgba(56,189,248,.35)', 'rgba(166,133,242,.55)', 'rgba(166,133,242,.55)', 'rgba(56,189,248,.35)'], [0, 6.6, 7.8, D - 0.3, D]) + '</rect>';
    var flask = water + fall + '<path d="' + flaskPath + '" fill="none" stroke="#cfd3ea" stroke-width="2.5"/>' +
      '<line x1="' + (fx - 13) + '" x2="' + (fx + 13) + '" y1="' + lineY + '" y2="' + lineY + '" stroke="#f2668b" stroke-width="2.5"/>' +
      '<rect x="' + (fx - 10) + '" y="22" width="20" height="13" rx="3" fill="#a4aaca" opacity="0">' + an('opacity', [0, 0, 1, 1, 0], [0, 6.4, 6.5, D - 0.3, D]) + '</rect>' +
      '<text x="' + fx + '" y="' + (ncy + 12) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + mL + ' mL</text>';
    h += '<g>' + '<animateTransform attributeName="transform" type="rotate" values="' + ['0', '0', '-14', '14', '-14', '14', '0', '0'].map(function (a) { return a + ' ' + fx + ' ' + ncy; }).join(';') + '" keyTimes="' + [0, 6.6, 6.85, 7.15, 7.45, 7.75, 8.0, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + flask + '</g>';
    h += '<text x="' + (fx + 18) + '" y="' + (lineY + 4) + '" font-size="10.5" font-weight="800" fill="#f2668b" font-family="system-ui,sans-serif">← the line</text>';
    /* water pouring in */
    h += '<rect x="' + (fx - 2) + '" y="6" width="4" height="0" fill="rgba(56,189,248,.8)">' + an('height', [0, 0, 64, 64, 0, 0], [0, 3.8, 3.9, 6.2, 6.3, D]) + '</rect>' +
      '<text x="' + (fx - 12) + '" y="14" text-anchor="end" font-size="10" fill="#38bdf8" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, 3.8, 3.9, 6.2, 6.3, D]) + 'water</text>';
    var caps = [['1. Weigh ' + sig(g) + ' g of ' + uni(f), 0, 2.9], ['2. Into the flask, then add water up TO the line', 2.9, 6.4], ['3. Stopper and mix: ' + mL + ' mL of ' + Mo + ' M ' + uni(f), 6.4, D]];
    caps.forEach(function (c, j) {
      var on = j === 0 ? [1, 1, 0, 0] : [0, 0, 1, 1, 0, 0], ts = j === 0 ? [0, c[2], c[2] + 0.01, D] : [0, c[1], c[1] + 0.01, c[2] - 0.01, c[2], D];
      if (j === 2) { on = [0, 0, 1, 1]; ts = [0, c[1], c[1] + 0.01, D]; }
      h += '<text x="' + W / 2 + '" y="' + (H - 4) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="' + on[0] + '">' + an('opacity', on, ts) + c[0] + '</text>';
    });
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Weigh, add to the flask, fill to the line, mix">' + h + '</svg></div>';
  }
  /* ---------- how to make a solution of a set molarity ---------- */
  function makeProb() {
    var f = C.pick(SOLUTES), M = mm(f), Mo = C.pick([0.1, 0.2, 0.25, 0.5, 1, 1.5]), mL = C.pick([100, 250, 500, 1000]), L = mL / 1000, mol = Mo * L, g = mol * M;
    return {
      intro: '<p class="given-line">You need <b>' + mL + ' mL</b> of a <b>' + Mo + ' M</b> ' + C.fmt(f) + ' (' + nameOf(f) + ') solution. How do you make it?</p>' +
        '<div class="bridge"><span class="bx on">M × L</span><span class="barrow">→</span><span class="bx">mol</span><span class="barrow">× molar mass →</span><span class="bx">grams to weigh</span></div>',
      steps: [
        { type: 'num', label: 'Liters:', q: 'Change ' + mL + ' mL to liters.', unit: 'L', ans: L, tol: 0.0001, hint: '÷ 1000.', fb: function (v) { return v === mL ? 'Divide by 1000.' : ''; }, why: '<b>' + L + ' L</b>' },
        { type: 'num', label: 'Moles needed:', q: 'Molarity = mol ÷ L, so mol = M × L. How many moles of ' + C.fmt(f) + '?', unit: 'mol', ans: mol, tol: Math.max(0.0005, mol * 0.01), hint: Mo + ' × ' + L + '.', why: Mo + ' × ' + L + ' = <b>' + sig(mol) + ' mol</b>' },
        mmStep(f),
        { type: 'num', label: 'Grams to weigh:', q: 'Moles → grams: ' + sig(mol) + ' mol × ' + f2(M) + ' g/mol = ?', unit: 'g', ans: g, tol: tolOf(g), hint: 'Multiply the moles by the molar mass.', why: sig(mol) + ' × ' + f2(M) + ' = <b>' + sig(g) + ' g</b>' },
        { type: 'choice', label: 'How to mix it:', q: 'Now how do you make the solution?', cols: 1,
          opts: C.opts('Weigh ' + sig(g) + ' g, put it in a ' + mL + ' mL volumetric flask, then add water up to the line and mix', [
            { h: 'Weigh ' + sig(g) + ' g and add it to ' + mL + ' mL of water', fb: 'Then the total volume would be MORE than ' + mL + ' mL. Molarity uses the volume of the whole solution, so fill up TO the line.' },
            { h: 'Weigh ' + sig(mol) + ' g, put it in a ' + mL + ' mL volumetric flask, then add water up to the line', fb: sig(mol) + ' is the MOLES. A balance weighs grams: multiply by the molar mass.' }]),
          hint: 'Molarity is moles per liter of SOLUTION (solute + water together). Put the solid in first, then add water up to the mark.', why: 'Weigh <b>' + sig(g) + ' g</b>, then add water <b>up to the ' + mL + ' mL line</b>.' + flaskPic(f, g, mL, Mo) }],
      done: '<div class="final">' + sig(g) + ' g ' + C.fmt(f) + ' → water up to ' + mL + ' mL</div><p class="labnote">The flask’s line marks exactly ' + mL + ' mL of solution.</p>' + flaskPic(f, g, mL, Mo)
    };
  }
  /* ---------- ⚡ percent composition and empirical formula (Accel) ---------- */
  var SEG = ['#6b7bd6', '#3fb5a3', '#e0a03a', '#b277d9'];
  function uni(f) { return String(f).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); }
  function massBar(parts, hi, title) {
    var tot = parts.reduce(function (t, x) { return t + x[1]; }, 0), x = 10, W = 300, h = '';
    parts.forEach(function (pt, i) {
      var w = pt[1] / tot * W, isH = pt[0] === hi;
      h += '<rect x="' + x + '" y="22" width="' + w + '" height="34" fill="' + SEG[i % 4] + '"' + (isH ? ' stroke="#f5c537" stroke-width="4"' : ' stroke="#141833" stroke-width="2"') + '/>';
      if (w > 26) h += '<text x="' + (x + w / 2) + '" y="44" text-anchor="middle" font-size="14" font-weight="800" fill="#141833">' + pt[0] + '</text>';
      h += '<text x="' + (x + w / 2) + '" y="74" text-anchor="middle" font-size="12" fill="' + (isH ? '#f5c537' : '#eef0fa') + '">' + pt[2] + '</text>';
      x += w;
    });
    return '<svg viewBox="0 0 320 84" width="320" height="84" style="max-width:100%" role="img" aria-label="' + title + '"><text x="10" y="14" font-size="11" fill="#a4aaca">' + title + '</text>' + h + '</svg>';
  }
  function pctProb(f) {
    f = f || C.pick(POOL.filter(function (x) { return C.parseFormula(x[0]).order.length > 1; }))[0];
    var p = C.parseFormula(f), el = C.pick(p.order), n = p.atoms[el], part = n * mass(el), M = mm(f), pct = part / M * 100;
    var parts = p.order.map(function (e) { var v = p.atoms[e] * mass(e); return [e, v, (v / M * 100).toFixed(1) + '%']; });
    return {
      intro: '<p class="given-line">What <b>percent of the mass</b> of ' + C.fmt(f) + ' (' + nameOf(f) + ') is <b>' + C.ptBy[el].n.toLowerCase() + ' (' + el + ')</b>?</p>' + (C.molecule(p.atoms, p.order, { px: 60, label: f }) ? '<div class="art center">' + C.molecule(p.atoms, p.order, { px: 60, label: f }) + '</div>' : ''),
      steps: [
        { type: 'num', label: 'Mass from ' + el + ':', q: 'One ' + C.fmt(f) + ' has <b>' + n + ' ' + el + '</b>. ' + n + ' × ' + mass(el).toFixed(2) + ' g/mol = ?', unit: 'g/mol', ans: part, tol: tolOf(part),
          hint: 'Count the ' + el + ' atoms (' + n + '), then multiply by the mass of ' + el + ' (' + mass(el).toFixed(2) + ').', why: n + ' × ' + mass(el).toFixed(2) + ' = <b>' + f2(part) + '</b>' },
        mmStep(f),
        { type: 'num', label: 'Percent ' + el + ':', q: 'Percent = part ÷ whole × 100 = ' + f2(part) + ' ÷ ' + f2(M) + ' × 100 = ?', unit: '%', ans: pct, tol: Math.max(0.15, pct * 0.01),
          art: '<div class="art center">' + massBar(parts.map(function (x) { return [x[0], x[1], x[0] === el ? '?' : '']; }), el, 'the mass of one ' + uni(f) + ', split by element') + '</div>',
          hint: 'Divide the ' + el + ' part by the whole molar mass, then × 100: ' + f2(part) + ' ÷ ' + f2(M) + ' × 100.',
          fb: function (v) { return v < 1.01 && pct > 1.5 ? 'Don’t forget to multiply by 100.' : v > 100 ? 'Upside down: the part (' + el + ') goes on top.' : ''; },
          why: f2(part) + ' ÷ ' + f2(M) + ' × 100 = <b>' + pct.toFixed(1) + '%</b>' }],
      done: '<div class="art center">' + massBar(parts, el, 'percent composition of ' + uni(f)) + '</div><div class="final">' + pct.toFixed(1) + '% ' + el + '</div><p class="labnote">All the percents add up to 100%.</p>'
    };
  }
  /* empirical formula, molecular formula (if given), compound name */
  var EMP = [['Fe2O3', null, 'iron(III) oxide (rust)'], ['P2O5', 'P4O10', 'tetraphosphorus decoxide'], ['N2O5', null, 'dinitrogen pentoxide'], ['Al2O3', null, 'aluminum oxide'],
    ['Fe3O4', null, 'magnetite'], ['C3H8', null, 'propane'], ['CH2O', 'C6H12O6', 'glucose'], ['CH', 'C6H6', 'benzene'], ['CH2', 'C2H4', 'ethylene'], ['NO2', 'N2O4', 'dinitrogen tetroxide'],
    ['HO', 'H2O2', 'hydrogen peroxide'], ['C2H6O', null, 'ethanol'], ['K2O', null, 'potassium oxide'], ['SO3', null, 'sulfur trioxide'], ['CH4', null, 'methane'], ['C2H5', 'C4H10', 'butane'],
    ['CaCl2', null, 'calcium chloride'], ['C3H4', 'C9H12', 'trimethylbenzene'], ['Cr2O3', null, 'chromium(III) oxide'], ['NH2', 'N2H4', 'hydrazine']];
  function build(order, cnt) { return order.map(function (e, i) { return e + (cnt[i] === 1 ? '' : cnt[i]); }).join(''); }
  /* "percent to mass, mass to mole, divide by small, multiply till whole", acted out as bars: grams (out of 100 g) →
     moles (÷ atomic mass) → ratio (÷ smallest; gridlines at 1, 2, 3 …) → × to whole (the bars land exactly on the
     gridlines) → the formula. 10 s loop. */
  function empPic(order, pc, mol, rat, cnt, mult, right) {
    var W = 320, H = 246, D = 10, base = 186, top = 64, hmax = base - top, n = order.length, cw = 62, gap = 26, x0 = W / 2 - (n * cw + (n - 1) * gap) / 2, h = '';
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.map(function (v) { return typeof v === 'number' ? v.toFixed(1) : v; }).join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    function win(a, b) { return an('opacity', [0, 0, 1, 1, 0, 0], [0, a, a + 0.2, b - 0.2, b, D]); }
    var T = mult > 1 ? [0.3, 1.4, 2.4, 3.4, 4.4, 5.4, 6.4, 7.3] : [0.3, 1.4, 2.4, 3.4, 4.4, 5.4, 5.4, 6.3];
    var u = hmax / Math.max.apply(null, cnt), gM = Math.max.apply(null, pc), mM = Math.max.apply(null, mol);
    var COLS = ['#4ab0f5', '#f2668b', '#4ade80'];
    /* gridlines at whole numbers, from the ratio stage on */
    for (var g = 1; g <= Math.max.apply(null, cnt); g++) {
      var gy = base - g * u;
      h += '<g opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, T[4], T[4] + 0.3, D - 0.4, D - 0.3, D]) + '<line x1="' + (x0 - 22) + '" x2="' + (x0 + n * cw + (n - 1) * gap + 4) + '" y1="' + gy.toFixed(1) + '" y2="' + gy.toFixed(1) + '" stroke="#5d6390" stroke-dasharray="3 3"/>' +
        '<text x="' + (x0 - 26) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="#a4aaca" font-family="system-ui,sans-serif">' + g + '</text></g>';
    }
    order.forEach(function (e, i) {
      var x = x0 + i * (cw + gap), hs = [pc[i] / gM * hmax, mol[i] / mM * hmax, rat[i] * u, cnt[i] * u];
      var HV = [0, hs[0], hs[0], hs[1], hs[1], hs[2], hs[2], hs[3], hs[3], 0], TV = [0, T[0], T[1], T[1] + 0.6, T[3], T[3] + 0.6, T[5], T[5] + 0.6, D - 0.4, D];
      if (mult === 1) { HV = [0, hs[0], hs[0], hs[1], hs[1], hs[2], hs[2], 0]; TV = [0, T[0], T[1], T[1] + 0.6, T[3], T[3] + 0.6, D - 0.4, D]; }
      h += '<rect x="' + x + '" width="' + cw + '" rx="4" fill="' + COLS[i] + '" fill-opacity=".85" y="' + base + '" height="0">' + an('height', HV, TV) + an('y', HV.map(function (v) { return base - v; }), TV) + '</rect>' +
        '<text x="' + (x + cw / 2) + '" y="' + (base + 18) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif">' + e + '</text>';
      var labs = [[pc[i] + ' g', hs[0], T[0] + 0.2, T[1] + 0.2], [sig(mol[i]) + ' mol', hs[1], T[1] + 0.6, T[3] + 0.2], [rat[i].toFixed(2), hs[2], T[3] + 0.6, mult > 1 ? T[5] + 0.2 : D - 0.4]];
      if (mult > 1) labs.push([String(cnt[i]), hs[3], T[5] + 0.6, D - 0.4]);
      labs.forEach(function (L) { h += '<text x="' + (x + cw / 2) + '" y="' + (base - L[1] - 6).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="0">' + win(L[2], L[3]) + L[0] + '</text>'; });
    });
    var caps = [['Pretend you have 100 g: % → grams', T[0], T[1] + 0.3], ['÷ each atomic mass → moles', T[1] + 0.3, T[3] + 0.3], ['÷ the smallest → ratio', T[3] + 0.3, mult > 1 ? T[5] + 0.3 : T[7]]];
    if (mult > 1) caps.push(['× ' + mult + ' → every bar lands on a whole number', T[5] + 0.3, T[7]]);
    caps.forEach(function (c) { h += '<text x="' + W / 2 + '" y="22" text-anchor="middle" font-size="12.5" font-weight="800" fill="#eef0fa" font-family="system-ui,sans-serif" opacity="0">' + win(c[1], c[2]) + c[0] + '</text>'; });
    h += '<text x="' + W / 2 + '" y="' + (H - 8) + '" text-anchor="middle" font-size="18" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, T[7], T[7] + 0.3, D - 0.4, D - 0.3, D]) + right.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }) + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Percent to empirical formula, as bars">' + h + '</svg></div>';
  }
  function empProb(x) {
    x = x || C.pick(EMP);
    var p = C.parseFormula(x[0]), order = p.order, M = mm(x[0]);
    var pc = order.map(function (e) { return Math.round(p.atoms[e] * mass(e) / M * 1000) / 10; });
    var mol = order.map(function (e, i) { return pc[i] / mass(e); }), small = Math.min.apply(null, mol), rat = mol.map(function (m) { return m / small; });
    var mult = [1, 2, 3].filter(function (k) { return rat.every(function (r) { return Math.abs(r * k - Math.round(r * k)) < 0.12; }); })[0];
    var cnt = order.map(function (e) { return p.atoms[e]; }), right = build(order, cnt);
    var steps = [];
    order.forEach(function (e, i) {
      steps.push({ type: 'num', label: 'Moles of ' + e + ':', q: 'In 100 g there are <b>' + pc[i] + ' g of ' + e + '</b>. Change it to moles: ' + pc[i] + ' ÷ ' + mass(e).toFixed(2) + ' = ?', unit: 'mol', ans: mol[i], tol: tolOf(mol[i]),
        hint: 'Percent → grams (pretend you have 100 g), then grams → moles: divide by the mass of ' + e + ' (' + mass(e).toFixed(2) + ').', why: pc[i] + ' ÷ ' + mass(e).toFixed(2) + ' = <b>' + sig(mol[i]) + ' mol</b>' });
    });
    var sm = order[mol.indexOf(small)];
    order.forEach(function (e, i) {
      steps.push({ type: 'num', label: e + ' ÷ smallest:', q: 'Divide every mole amount by the <b>smallest</b> one (' + sig(small) + ' mol ' + sm + '). ' + sig(mol[i]) + ' ÷ ' + sig(small) + ' = ?', ans: rat[i], tol: 0.06,
        hint: 'The smallest is ' + sig(small) + ' (the ' + sm + '). ' + sig(mol[i]) + ' ÷ ' + sig(small) + '.', why: sig(mol[i]) + ' ÷ ' + sig(small) + ' = <b>' + rat[i].toFixed(2) + '</b>' });
    });
    var M3 = { 1: '× 1 (they are already whole numbers)', 2: '× 2 (that fixes a .5)', 3: '× 3 (that fixes a .33 or .67)' };
    steps.push({ type: 'choice', label: 'Whole numbers:', q: 'Your ratios are <b>' + rat.map(function (r) { return r.toFixed(2); }).join(' : ') + '</b>. What do you multiply by to make them whole numbers?', cols: 1,
      opts: C.opts(M3[mult], [1, 2, 3].filter(function (k) { return k !== mult; }).map(function (k) { return { h: M3[k], fb: k === 1 ? 'Rounding 1.5 to 2 (or 1.33 to 1) changes the formula. Multiply instead.' : 'Try it: does that make EVERY number whole?' }; })),
      hint: 'Close to a whole number (like 1.98)? Round it. Ends in .5? × 2. Ends in .33 or .67? × 3.',
      why: rat.map(function (r) { return r.toFixed(2); }).join(' : ') + ' × ' + mult + ' = <b>' + cnt.join(' : ') + '</b>' });
    var wr = [build(order, rat.map(function (r) { return Math.max(1, Math.round(r)); })), build(order, cnt.slice().reverse()), build(order, cnt.map(function (c) { return c * 2; }))];
    if (order.length > 1) wr.push(build(order, cnt.map(function (c, i) { return i === 0 ? c + 1 : c; })));
    wr = wr.filter(function (w, i) { return w !== right && wr.indexOf(w) === i; }).slice(0, 3);
    steps.push({ type: 'choice', label: 'Empirical formula:', q: 'Use the whole numbers as subscripts. What is the <b>empirical formula</b>?', cols: 2,
      opts: C.opts(C.fmt(right), wr.map(function (w) { return { h: C.fmt(w), fb: 'Use the whole numbers ' + cnt.join(' : ') + ' in order: ' + order.join(', ') + '.' }; })),
      hint: 'The whole numbers ' + cnt.join(' : ') + ' go after ' + order.join(', ') + ' in that order. A 1 is not written.', why: 'Empirical formula: <b>' + C.fmt(right) + '</b>' });
    var mf = x[1], k = mf ? Math.round(mm(mf) / M) : 0;
    if (mf) {
      steps.push({ type: 'num', label: 'How many units:', q: 'The real molecule’s molar mass is <b>' + f2(mm(mf)) + ' g/mol</b>. The empirical formula ' + C.fmt(right) + ' is ' + f2(M) + ' g/mol. How many empirical units fit?', ans: k, tol: 0.06,
        hint: 'Divide the big molar mass by the empirical molar mass: ' + f2(mm(mf)) + ' ÷ ' + f2(M) + '.', why: f2(mm(mf)) + ' ÷ ' + f2(M) + ' = <b>' + k + '</b>' });
      steps.push({ type: 'choice', label: 'Molecular formula:', q: 'Multiply every subscript by ' + k + '. What is the <b>molecular formula</b>?', cols: 2,
        opts: C.opts(C.fmt(mf), [build(order, cnt.map(function (c) { return c * (k + 1); })), right, build(order, cnt.map(function (c, i) { return i === 0 ? c * k : c; }))].filter(function (w, i, a) { return w !== mf && a.indexOf(w) === i; }).map(function (w) { return { h: C.fmt(w), fb: 'Multiply EVERY subscript in ' + C.fmt(right) + ' by ' + k + '.' }; })),
        hint: 'Every subscript in ' + C.fmt(right) + ' × ' + k + '.', why: C.fmt(right) + ' × ' + k + ' = <b>' + C.fmt(mf) + '</b>' });
    }
    var bar = massBar(order.map(function (e, i) { return [e, pc[i], pc[i] + ' g']; }), '', 'pretend you have 100 g');
    return {
      intro: '<p class="given-line">A compound is ' + order.map(function (e, i) { return '<b>' + pc[i] + '% ' + C.ptBy[e].n.toLowerCase() + '</b>'; }).join(' and ').replace(/ and (?=.* and )/g, ', ') + ' by mass.' + (mf ? ' Its molar mass is <b>' + f2(mm(mf)) + ' g/mol</b>.' : '') + ' Find the <b>empirical formula</b>' + (mf ? ' and the <b>molecular formula</b>' : '') + '.</p><div class="art center">' + bar + '</div>' +
        '<div class="bridge"><span class="bx on">% → g</span><span class="barrow">÷ atomic mass</span><span class="bx">mol</span><span class="barrow">÷ smallest</span><span class="bx">ratio</span><span class="barrow">× to whole</span><span class="bx">formula</span></div>',
      steps: steps,
      done: '<div class="final">Empirical: ' + C.fmt(right) + (mf ? ' · Molecular: ' + C.fmt(mf) : '') + '</div><p class="labnote">This is ' + x[2] + '. "Percent to mass, mass to mole, divide by small, multiply till whole."</p>' + empPic(order, pc, mol, rat, cnt, mult, right)
    };
  }
  var MODE_KEY = 'aslcool-chem-moles', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return mmProb('H2O'); }, function () { return mmProb('Ca(OH)2'); }, function () { return gmProb('NaCl', 29.2, true); }, function () { return gmProb('CO2', 2, false); }, function () { return mProb('NaOH', 20, 500); }];
  C.ACT_MOLES = {
    id: 'moles', title: 'Molar Mass & Moles', icon: '🧮', unit: [9],
    blurb: 'Find molar mass from the periodic table, change grams ⇄ moles, and find molarity.',
    top: '<div class="chips" id="moMode">' + [['mix', 'Mixed'], ['mole', 'What is a mole?'], ['mm', 'Molar mass'], ['gm', 'Grams ⇄ moles'], ['m', 'Molarity'], ['make', 'Make a solution'], ['pct', '⚡ Percent composition'], ['emp', '⚡ Empirical formula']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['mole', 'mm', 'gm', 'gm', 'm', 'make']) : mode; return C.tw(m === 'mole' ? moleProb() : m === 'make' ? makeProb() : m === 'pct' ? pctProb() : m === 'emp' ? empProb() : m === 'mm' ? mmProb() : m === 'gm' ? gmProb() : mProb(), m); },
    accelMake: function () { return Math.random() < 0.4 ? pctProb() : empProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#moMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_MOLES.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: moles</summary><ul>' +
      '<li>A <b>mole</b> is a counting number: 1 mol = 6.02 × 10²³ particles. Moles → particles: × 6.02 × 10²³.</li>' +
      '<li><b>Molar mass</b> (g/mol): add the atomic mass of every atom in the formula. A number after ( ) multiplies everything inside.</li>' +
      '<li><b>Grams → moles</b>: divide by the molar mass. <b>Moles → grams</b>: multiply by the molar mass.</li>' +
      '<li><b>Molarity</b> (M) = moles of solute ÷ liters of solution. Change mL to L first (÷ 1000).</li>' +
      '<li><b>Make a solution</b>: mol = M × L, grams = mol × molar mass. Put the solid in a volumetric flask, then add water up to the line.</li>' +
      '<li>⚡ <b>Percent composition</b> = mass of the element in one formula ÷ molar mass × 100.</li>' +
      '<li>⚡ <b>Empirical formula</b>: percent → grams (100 g) → moles → ÷ smallest → × 2 or × 3 if needed. <b>Molecular formula</b> = empirical × (molar mass ÷ empirical mass).</li>' +
      '<li>Your teacher may round masses differently (like 16 or 16.00 for O). Small differences are OK here.</li></ul></details>'
  };
})();
