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
  var MODE_KEY = 'aslcool-chem-moles', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return mmProb('H2O'); }, function () { return mmProb('Ca(OH)2'); }, function () { return gmProb('NaCl', 29.2, true); }, function () { return gmProb('CO2', 2, false); }, function () { return mProb('NaOH', 20, 500); }];
  C.ACT_MOLES = {
    id: 'moles', title: 'Molar Mass & Moles', icon: '🧮', unit: [6],
    blurb: 'Find molar mass from the periodic table, change grams ⇄ moles, and find molarity.',
    top: '<div class="chips" id="moMode">' + [['mix', 'Mixed'], ['mm', 'Molar mass'], ['gm', 'Grams ⇄ moles'], ['m', 'Molarity']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['mm', 'gm', 'gm', 'm']) : mode; return m === 'mm' ? mmProb() : m === 'gm' ? gmProb() : mProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#moMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_MOLES.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: moles</summary><ul>' +
      '<li><b>Molar mass</b> (g/mol): add the atomic mass of every atom in the formula. A number after ( ) multiplies everything inside.</li>' +
      '<li><b>Grams → moles</b>: divide by the molar mass. <b>Moles → grams</b>: multiply by the molar mass.</li>' +
      '<li><b>Molarity</b> (M) = moles of solute ÷ liters of solution. Change mL to L first (÷ 1000).</li>' +
      '<li>Your teacher may round masses differently (like 16 or 16.00 for O). Small differences are OK here.</li></ul></details>'
  };
})();
