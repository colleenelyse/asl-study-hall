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
  /* ---------- what is a mole? (Avogadro's number) ---------- */
  var AV = '6.02 × 10²³';
  function sci(x) { var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); m = Math.round(m * 100) / 100; if (m >= 10) { m /= 10; e++; } return m.toFixed(2).replace(/\.?0+$/, '') + ' × 10' + String(e).replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]; }).replace('-', '⁻'); }
  var THINGS = [['H2O', 'molecules of water'], ['CO2', 'molecules of carbon dioxide'], ['Fe', 'atoms of iron'], ['Cu', 'atoms of copper'], ['NaCl', 'formula units of salt'], ['C6H12O6', 'molecules of glucose'], ['He', 'atoms of helium'], ['NH3', 'molecules of ammonia']];
  var avBridge = '<div class="bridge"><span class="bx">moles</span><span class="barrow">× ' + AV + ' →<br>← ÷ ' + AV + '</span><span class="bx">particles</span></div>';
  function moleProb() {
    var r = Math.random(), t = C.pick(THINGS);
    if (r < 0.2) {
      var Q = C.pick([['A mole is…', 'A counting number: 6.02 × 10²³ particles', [['The mass of one atom', 'That’s the atomic mass. A mole is a NUMBER of particles.'], ['1 gram of anything', 'One mole has a different mass for each substance (its molar mass).'], ['The volume of one liter', 'A mole counts particles, like a dozen counts eggs.']]],
        ['1 mole of copper and 1 mole of water have the same…', 'Number of particles (6.02 × 10²³)', [['Mass', 'Each has its own molar mass: 63.55 g vs. 18.02 g.'], ['Volume', 'Different substances take up different space. The NUMBER is what is the same.']]],
        ['Why do chemists count in moles?', 'Atoms are so tiny that we need a huge counting number', [['Moles are lighter than atoms', 'A mole is a number, like a dozen. It isn’t lighter or heavier.'], ['Atoms can’t be weighed at all', 'We weigh lots of them at once: that’s the molar mass.']]],
        ['The molar mass of carbon is 12.01 g/mol. That means…', '6.02 × 10²³ carbon atoms have a mass of 12.01 g', [['One carbon atom has a mass of 12.01 g', 'One atom is far too tiny. 12.01 g is a whole mole of atoms.'], ['12.01 carbon atoms make one mole', 'One mole is always 6.02 × 10²³ particles.']]]]);
      return { intro: '<p class="given-line">' + Q[0].replace(/…$/, '…?') + '</p><p class="labnote">1 dozen = 12 things. 1 mole = ' + AV + ' things.</p>',
        steps: [{ type: 'choice', label: 'The mole:', q: Q[0], cols: 1, opts: C.opts(Q[1], Q[2].map(function (w) { return { h: w[0], fb: w[1] }; })), hint: 'A mole is a counting number, like a dozen: 1 mole = ' + AV + ' particles. Its mass in grams = the molar mass.', why: Q[1] + '.' }],
        done: '<div class="final">1 mol = ' + AV + ' particles</div>' };
    }
    if (r < 0.55) {
      var n = C.pick([0.5, 1.5, 2, 3, 0.25, 4, 2.5]), front = n * 6.02;
      return { intro: '<p class="given-line">How many ' + t[1] + ' are in <b>' + n + ' mol</b> of ' + C.fmt(t[0]) + '?</p>' + avBridge,
        steps: [{ type: 'num', label: 'Particles:', q: n + ' mol × ' + AV + ' = <b>?</b> × 10²³', unit: '× 10²³', ans: front, tol: 0.02,
          hint: 'Moles → particles: multiply by ' + AV + '. Just multiply the front numbers: ' + n + ' × 6.02. The × 10²³ stays.', fb: function (v) { return Math.abs(v - 6.02 / n) < 0.05 ? 'Moles → particles: multiply, don’t divide.' : ''; },
          why: n + ' × 6.02 = ' + C.fmtNum(front) + ', so <b>' + C.fmtNum(front) + ' × 10²³</b> = ' + sci(front * 1e23) }],
        done: '<div class="final">' + sci(front * 1e23) + ' ' + t[1] + '</div>' };
    }
    if (r < 0.8) {
      var m = C.pick([0.5, 1.5, 2, 3, 0.25, 5, 0.1]), P = m * 6.02e23;
      return { intro: '<p class="given-line">How many <b>moles</b> are <b>' + sci(P) + '</b> ' + t[1] + '?</p>' + avBridge,
        steps: [{ type: 'num', label: 'Moles:', q: sci(P) + ' ÷ ' + AV + ' = ?', unit: 'mol', ans: m, tol: Math.max(0.005, m * 0.01),
          hint: 'Particles → moles: divide by ' + AV + '. Write ' + sci(P) + ' as ' + C.fmtNum(Math.round(m * 6.02 * 100) / 100) + ' × 10²³, then divide the front numbers: ' + C.fmtNum(Math.round(m * 6.02 * 100) / 100) + ' ÷ 6.02.', why: '<b>' + m + ' mol</b>' }],
        done: '<div class="final">' + m + ' mol</div>' };
    }
    var f = C.pick(['H2O', 'CO2', 'NH3', 'CH4', 'C6H12O6', 'H2SO4']), p = C.parseFormula(f), el = C.pick(p.order), k = C.pick([1, 2, 0.5]), am = p.atoms[el] * k;
    return { intro: '<p class="given-line">How many <b>' + el + ' atoms</b> are in <b>' + k + ' mol</b> of ' + C.fmt(f) + '?</p>' + (C.molecule(p.atoms, p.order, { px: 50, label: f }) ? '<div class="art center">' + C.molecule(p.atoms, p.order, { px: 50, label: f }) + '</div>' : ''),
      steps: [
        { type: 'num', label: 'Moles of ' + el + ':', q: 'Each ' + C.fmt(f) + ' has ' + p.atoms[el] + ' ' + el + '. So ' + k + ' mol of ' + C.fmt(f) + ' has how many mol of ' + el + ' atoms?', unit: 'mol', ans: am, tol: 0.001,
          hint: 'Multiply by the subscript: ' + k + ' × ' + p.atoms[el] + '.', why: k + ' × ' + p.atoms[el] + ' = <b>' + C.fmtNum(am) + ' mol ' + el + '</b>' },
        { type: 'num', label: el + ' atoms:', q: C.fmtNum(am) + ' mol × ' + AV + ' = <b>?</b> × 10²³', unit: '× 10²³', ans: am * 6.02, tol: 0.02,
          hint: 'Multiply the front numbers: ' + C.fmtNum(am) + ' × 6.02.', why: '<b>' + C.fmtNum(Math.round(am * 602) / 100) + ' × 10²³</b> = ' + sci(am * 6.02e23) + ' ' + el + ' atoms' }],
      done: '<div class="final">' + sci(am * 6.02e23) + ' ' + el + ' atoms</div>' };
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
          hint: 'Molarity is moles per liter of SOLUTION (solute + water together). Put the solid in first, then add water up to the mark.', why: 'Weigh <b>' + sig(g) + ' g</b>, then add water <b>up to the ' + mL + ' mL line</b>.' }],
      done: '<div class="final">' + sig(g) + ' g ' + C.fmt(f) + ' → water up to ' + mL + ' mL</div><p class="labnote">The flask’s line marks exactly ' + mL + ' mL of solution.</p>'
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
    top: '<div class="chips" id="moMode">' + [['mix', 'Mixed'], ['mole', 'What is a mole?'], ['mm', 'Molar mass'], ['gm', 'Grams ⇄ moles'], ['m', 'Molarity'], ['make', 'Make a solution'], ['pct', '⚡ Percent composition'], ['emp', '⚡ Empirical formula']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['mole', 'mm', 'gm', 'gm', 'm', 'make']) : mode; return m === 'mole' ? moleProb() : m === 'make' ? makeProb() : m === 'pct' ? pctProb() : m === 'emp' ? empProb() : m === 'mm' ? mmProb() : m === 'gm' ? gmProb() : mProb(); },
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
