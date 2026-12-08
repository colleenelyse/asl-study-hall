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
      done: '<div class="final">' + C.fmt(f) + ': ' + f2(mm(f)) + ' g/mol</div><p class="labnote">One mole of ' + nameOf(f) + ' has a mass of ' + f2(mm(f)) + ' grams.</p>'
    };
  }
  /* ---------- grams to moles and back ---------- */
  function gmProb(f, g, toMol) {
    f = f || C.pick(POOL)[0];
    if (toMol == null) toMol = Math.random() < 0.6;
    var M = mm(f), mol, grams;
    if (toMol) { grams = g || r2(M * C.pick([0.25, 0.5, 1.5, 2, 2.5, 3, 0.1, 0.75]) * (0.9 + Math.random() * 0.2)); grams = Math.round(grams * 10) / 10; mol = grams / M; }
    else { mol = g || C.pick([0.25, 0.5, 1.5, 2, 2.5, 3, 0.2, 0.75, 4]); grams = mol * M; }
    var steps = [mmStep(f)];
    if (toMol) steps.push({ type: 'num', label: 'Moles:', q: grams + ' g ÷ ' + f2(M) + ' g/mol = ? <br><small>Grams to moles: <b>divide</b> by the molar mass.</small>', unit: 'mol', ans: mol, tol: tolOf(mol),
      hint: 'Grams → moles: divide. ' + grams + ' ÷ ' + f2(M) + '.', fb: function (v) { return Math.abs(v - grams * M) < tolOf(grams * M) * 3 ? 'You multiplied. Going from grams to moles, divide by the molar mass.' : ''; },
      why: grams + ' g × (1 mol / ' + f2(M) + ' g) = <b>' + sig(mol) + ' mol</b>. The grams cancel.' });
    else steps.push({ type: 'num', label: 'Grams:', q: mol + ' mol × ' + f2(M) + ' g/mol = ? <br><small>Moles to grams: <b>multiply</b> by the molar mass.</small>', unit: 'g', ans: grams, tol: tolOf(grams),
      hint: 'Moles → grams: multiply. ' + mol + ' × ' + f2(M) + '.', fb: function (v) { return Math.abs(v - mol / M) < tolOf(mol / M) * 3 ? 'You divided. Going from moles to grams, multiply by the molar mass.' : ''; },
      why: mol + ' mol × (' + f2(M) + ' g / 1 mol) = <b>' + sig(grams) + ' g</b>. The moles cancel.' });
    return {
      intro: '<p class="given-line">' + (toMol ? 'How many <b>moles</b> are in <b>' + grams + ' g</b> of ' + C.fmt(f) + ' (' + nameOf(f) + ')?' : 'What is the mass of <b>' + mol + ' mol</b> of ' + C.fmt(f) + ' (' + nameOf(f) + ')?') + '</p>' + bridge(toMol ? 'g' : 'mol'),
      steps: steps,
      done: '<div class="final">' + (toMol ? grams + ' g = ' + sig(mol) + ' mol' : mol + ' mol = ' + sig(grams) + ' g') + '</div>'
    };
  }
  function bridge(from) {
    var on = function (k) { return k === from ? ' on' : ''; };
    return '<div class="bridge"><span class="bx' + on('g') + '">grams</span><span class="barrow">÷ molar mass →<br>← × molar mass</span><span class="bx' + on('mol') + '">moles</span></div>';
  }
  /* ---------- molarity ---------- */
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
      done: '<div class="final">' + sig(molar) + ' M ' + C.fmt(f) + '</div><p class="labnote">' + sig(molar) + ' M means ' + sig(molar) + ' moles in every liter of solution.</p>'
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
      done: '<div class="final">Empirical: ' + C.fmt(right) + (mf ? ' · Molecular: ' + C.fmt(mf) : '') + '</div><p class="labnote">This is ' + x[2] + '. "Percent to mass, mass to mole, divide by small, multiply till whole."</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-moles', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return mmProb('H2O'); }, function () { return mmProb('Ca(OH)2'); }, function () { return gmProb('NaCl', 29.2, true); }, function () { return gmProb('CO2', 2, false); }, function () { return mProb('NaOH', 20, 500); }];
  C.ACT_MOLES = {
    id: 'moles', title: 'Molar Mass & Moles', icon: '🧮', unit: [6],
    blurb: 'Find molar mass from the periodic table, change grams ⇄ moles, and find molarity.',
    top: '<div class="chips" id="moMode">' + [['mix', 'Mixed'], ['mm', 'Molar mass'], ['gm', 'Grams ⇄ moles'], ['m', 'Molarity'], ['pct', '⚡ Percent composition'], ['emp', '⚡ Empirical formula']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['mm', 'gm', 'gm', 'm']) : mode; return m === 'pct' ? pctProb() : m === 'emp' ? empProb() : m === 'mm' ? mmProb() : m === 'gm' ? gmProb() : mProb(); },
    accelMake: function () { return Math.random() < 0.4 ? pctProb() : empProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#moMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_MOLES.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: moles</summary><ul>' +
      '<li><b>Molar mass</b> (g/mol): add the atomic mass of every atom in the formula. A number after ( ) multiplies everything inside.</li>' +
      '<li><b>Grams → moles</b>: divide by the molar mass. <b>Moles → grams</b>: multiply by the molar mass.</li>' +
      '<li><b>Molarity</b> (M) = moles of solute ÷ liters of solution. Change mL to L first (÷ 1000).</li>' +
      '<li>⚡ <b>Percent composition</b> = mass of the element in one formula ÷ molar mass × 100.</li>' +
      '<li>⚡ <b>Empirical formula</b>: percent → grams (100 g) → moles → ÷ smallest → × 2 or × 3 if needed. <b>Molecular formula</b> = empirical × (molar mass ÷ empirical mass).</li>' +
      '<li>Your teacher may round masses differently (like 16 or 16.00 for O). Small differences are OK here.</li></ul></details>'
  };
})();
