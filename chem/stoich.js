/* asl.cool/chem: Stoichiometry (Chem Prep Unit 7.1-7.2). Mole ratios from a balanced equation, moles to moles, grams to grams
   (the mole bridge), percent yield, and endothermic or exothermic. Our own equations only. */
(function () {
  'use strict';
  var C = window.Chem;
  var EQS = ['N2 + H2 -> NH3', 'H2 + O2 -> H2O', 'CH4 + O2 -> CO2 + H2O', 'C3H8 + O2 -> CO2 + H2O', 'Fe2O3 + CO -> Fe + CO2', 'Na + Cl2 -> NaCl',
    'Mg + HCl -> MgCl2 + H2', 'KClO3 -> KCl + O2', 'Al + O2 -> Al2O3', 'C6H12O6 + O2 -> CO2 + H2O', 'Zn + HCl -> ZnCl2 + H2', 'CaCO3 -> CaO + CO2',
    'AgNO3 + NaCl -> AgCl + NaNO3', 'Al + CuCl2 -> AlCl3 + Cu', 'H2O2 -> H2O + O2', 'Mg + O2 -> MgO'];
  function eq(str) { var e = C.parseEquation(str); e.str = str; return e; }
  function mm(f) { return C.molarMass(f); }
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function sig(x) { return x >= 100 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(3); }
  function tolOf(x) { return Math.max(0.011, Math.abs(x) * 0.015); }
  function pair(e) { var i = Math.floor(Math.random() * e.comps.length), j; do { j = Math.floor(Math.random() * e.comps.length); } while (j === i); return [i, j]; }
  function F(e, i) { return C.fmt(e.comps[i].f); }
  function ratioStep(e, a, b) {
    var ca = e.answer[a], cb = e.answer[b];
    var right = cb + ' mol ' + F(e, b) + ' : ' + ca + ' mol ' + F(e, a);
    var w = [ca + ' mol ' + F(e, b) + ' : ' + cb + ' mol ' + F(e, a), '1 mol ' + F(e, b) + ' : 1 mol ' + F(e, a), (cb * 2) + ' mol ' + F(e, b) + ' : ' + ca + ' mol ' + F(e, a)];
    return { type: 'choice', label: 'Mole ratio:', q: 'From the balanced equation, what is the mole ratio of <b>' + F(e, b) + '</b> to <b>' + F(e, a) + '</b>?', cols: 1,
      opts: C.opts(right, w.filter(function (x) { return x !== right; }).map(function (x) { return { h: x, fb: 'Use the big numbers (coefficients) in front of each formula in the balanced equation. No number means 1.' }; })),
      hint: 'Read the coefficients: ' + F(e, b) + ' has <b>' + cb + '</b> in front, ' + F(e, a) + ' has <b>' + ca + '</b>. (No number means 1.)',
      why: 'The equation says ' + cb + ' ' + F(e, b) + ' for every ' + ca + ' ' + F(e, a) + '.' };
  }
  /* ---------- moles to moles ---------- */
  function molProb(str, a, b, n) {
    var e = eq(str || C.pick(EQS)); if (a == null) { var p = pair(e); a = p[0]; b = p[1]; }
    n = n || C.pick([1, 2, 3, 4, 5, 6, 0.5, 1.5, 2.5, 10]);
    var ans = n * e.answer[b] / e.answer[a];
    return {
      intro: '<p class="given-line">' + C.eqHtml(e.str) + '</p><p class="given-line">How many moles of <b>' + F(e, b) + '</b> go with <b>' + n + ' mol ' + F(e, a) + '</b>?</p>',
      steps: [ratioStep(e, a, b),
        { type: 'num', label: 'Moles of ' + C.fmt(e.comps[b].f) + ':', q: n + ' mol ' + F(e, a) + ' × (' + e.answer[b] + ' mol ' + F(e, b) + ' / ' + e.answer[a] + ' mol ' + F(e, a) + ') = ?', unit: 'mol', ans: ans, tol: tolOf(ans),
          hint: 'Multiply by the ratio with what you WANT on top: ' + n + ' × ' + e.answer[b] + ' ÷ ' + e.answer[a] + '.',
          fb: function (v) { return Math.abs(v - n * e.answer[a] / e.answer[b]) < tolOf(ans) ? 'The ratio is upside down. Put what you want (' + e.comps[b].f + ') on top.' : ''; },
          why: n + ' × ' + e.answer[b] + ' ÷ ' + e.answer[a] + ' = <b>' + C.fmtNum(ans) + ' mol</b>. The mol ' + F(e, a) + ' cancels.' }],
      done: '<div class="final">' + C.fmtNum(ans) + ' mol ' + F(e, b) + '</div>'
    };
  }
  /* ---------- grams to grams ---------- */
  function ggProb(str, a, b, g) {
    var e = eq(str || C.pick(EQS)); if (a == null) { var p = pair(e); a = p[0]; b = p[1]; }
    var Ma = mm(e.comps[a].f), Mb = mm(e.comps[b].f);
    g = g || Math.round(Ma * C.pick([0.5, 1, 1.5, 2, 2.5, 3, 0.25]) * (0.9 + Math.random() * 0.2));
    var molA = g / Ma, molB = molA * e.answer[b] / e.answer[a], gB = molB * Mb;
    return {
      intro: '<p class="given-line">' + C.eqHtml(e.str) + '</p><p class="given-line">How many <b>grams of ' + F(e, b) + '</b> go with <b>' + g + ' g of ' + F(e, a) + '</b>?</p>' +
        '<div class="bridge"><span class="bx on">g ' + F(e, a) + '</span><span class="barrow">÷ molar mass</span><span class="bx">mol ' + F(e, a) + '</span><span class="barrow">× mole ratio</span><span class="bx">mol ' + F(e, b) + '</span><span class="barrow">× molar mass</span><span class="bx">g ' + F(e, b) + '</span></div>',
      steps: [
        { type: 'num', label: 'Molar mass of ' + C.fmt(e.comps[a].f) + ':', q: 'Find the molar mass of <b>' + F(e, a) + '</b>.', unit: 'g/mol', ans: Ma, tol: tolOf(Ma), hint: 'Add the atomic masses of every atom in ' + F(e, a) + ' (use the 🧪 Periodic Table).', why: '<b>' + f2(Ma) + ' g/mol</b>' },
        { type: 'num', label: 'Moles of ' + C.fmt(e.comps[a].f) + ':', q: 'Grams → moles: ' + g + ' g ÷ ' + f2(Ma) + ' g/mol = ?', unit: 'mol', ans: molA, tol: tolOf(molA), hint: 'Divide the grams by the molar mass.', why: g + ' ÷ ' + f2(Ma) + ' = <b>' + sig(molA) + ' mol</b>' },
        ratioStep(e, a, b),
        { type: 'num', label: 'Moles of ' + C.fmt(e.comps[b].f) + ':', q: sig(molA) + ' mol × (' + e.answer[b] + ' / ' + e.answer[a] + ') = ?', unit: 'mol', ans: molB, tol: tolOf(molB), hint: 'Multiply by the ratio, with what you want on top: × ' + e.answer[b] + ' ÷ ' + e.answer[a] + '.', why: sig(molA) + ' × ' + e.answer[b] + ' ÷ ' + e.answer[a] + ' = <b>' + sig(molB) + ' mol</b>' },
        { type: 'num', label: 'Molar mass of ' + C.fmt(e.comps[b].f) + ':', q: 'Find the molar mass of <b>' + F(e, b) + '</b>.', unit: 'g/mol', ans: Mb, tol: tolOf(Mb), hint: 'Add the atomic masses of every atom in ' + F(e, b) + '.', why: '<b>' + f2(Mb) + ' g/mol</b>' },
        { type: 'num', label: 'Grams of ' + C.fmt(e.comps[b].f) + ':', q: 'Moles → grams: ' + sig(molB) + ' mol × ' + f2(Mb) + ' g/mol = ?', unit: 'g', ans: gB, tol: Math.max(0.05, gB * 0.025), hint: 'Multiply the moles by the molar mass.', why: sig(molB) + ' × ' + f2(Mb) + ' = <b>' + sig(gB) + ' g</b>' }
      ],
      done: '<div class="final">' + g + ' g ' + F(e, a) + ' → ' + sig(gB) + ' g ' + F(e, b) + '</div><p class="labnote">The bridge: grams → moles → (mole ratio) → moles → grams. You can only use the ratio with <b>moles</b>.</p>'
    };
  }
  /* ---------- percent yield ---------- */
  function pyProb(theo, act) {
    theo = theo || Math.round((10 + Math.random() * 90) * 10) / 10;
    act = act || Math.round(theo * (0.55 + Math.random() * 0.4) * 10) / 10;
    var pct = act / theo * 100;
    var what = C.pick([['aspirin', 'a lab'], ['copper', 'the reaction of aluminum with copper(II) chloride'], ['silver chloride', 'a precipitate lab'], ['water', 'burning hydrogen'], ['magnesium oxide', 'burning magnesium ribbon']]);
    return {
      intro: '<p class="given-line">In ' + what[1] + ', your calculation says you should make <b>' + theo + ' g</b> of ' + what[0] + '. You actually collect <b>' + act + ' g</b>. What is the percent yield?</p>',
      steps: [
        { type: 'choice', label: 'Which is which?', q: 'Which number is the <b>theoretical yield</b>?', cols: 2,
          opts: C.opts(theo + ' g (what the math predicts)', [{ h: act + ' g (what you collected)', fb: 'That is the ACTUAL yield: what you really got.' }]),
          hint: 'Theoretical = what the calculation predicts. Actual = what you really collected (usually less).', why: 'Theoretical yield = <b>' + theo + ' g</b>. Actual yield = <b>' + act + ' g</b>.' },
        { type: 'num', label: 'Percent yield:', q: 'Percent yield = actual ÷ theoretical × 100.', unit: '%', ans: pct, tol: Math.max(0.15, pct * 0.005),
          hint: act + ' ÷ ' + theo + ' × 100.', fb: function (v) { return v > 100 ? 'Upside down: actual goes on top. Percent yield is almost never over 100%.' : v < 1.5 ? 'Don’t forget to multiply by 100.' : ''; },
          why: act + ' ÷ ' + theo + ' × 100 = <b>' + pct.toFixed(1) + '%</b>' }
      ],
      done: '<div class="final">' + pct.toFixed(1) + '% yield</div><p class="labnote">Less than 100% is normal: some product sticks to the glassware, spills, or the reaction doesn’t finish.</p>'
    };
  }
  /* ---------- endothermic or exothermic ---------- */
  var THERMO = [
    ['A cold pack gets cold when you squeeze it.', 'endo', 'It takes in heat from your hand, so it feels cold.'],
    ['Wood burns in a campfire.', 'exo', 'Burning gives off heat and light.'],
    ['A hand warmer heats up when you open it.', 'exo', 'It gives off heat.'],
    ['Ice melts in your hand.', 'endo', 'Melting takes in heat (your hand feels cold).'],
    ['Water freezes into ice.', 'exo', 'Freezing gives off heat to the surroundings.'],
    ['Baking soda and vinegar fizz, and the cup feels cooler.', 'endo', 'The cup feels cooler, so heat is being taken in.'],
    ['Photosynthesis: plants use energy from sunlight.', 'endo', 'Energy (light) is taken in to build sugar.'],
    ['Your body burns glucose (cellular respiration).', 'exo', 'It releases energy that keeps you warm.'],
    ['Water boils on the stove.', 'endo', 'Boiling needs heat to keep going.'],
    ['Steam condenses on a cold window.', 'exo', 'Condensing releases heat.'],
    ['A reaction has ΔH = −890 kJ.', 'exo', 'A negative ΔH means energy leaves the system.'],
    ['A reaction has ΔH = +178 kJ.', 'endo', 'A positive ΔH means energy is taken in.'],
    ['2 H₂ + O₂ → 2 H₂O + energy', 'exo', 'Energy is written as a product: it is given off.'],
    ['CaCO₃ + energy → CaO + CO₂', 'endo', 'Energy is written as a reactant: it is taken in.']
  ];
  function diagram(k) {
    var hiL = k === 'endo' ? 120 : 60, hiR = k === 'endo' ? 60 : 120;
    return '<svg viewBox="0 0 260 170" width="260" height="170" role="img" aria-label="energy diagram">' +
      '<line x1="30" y1="10" x2="30" y2="150" stroke="#a4aaca" stroke-width="2"/><line x1="30" y1="150" x2="250" y2="150" stroke="#a4aaca" stroke-width="2"/>' +
      '<text transform="translate(16 80) rotate(-90)" text-anchor="middle" font-size="11" fill="#a4aaca">Energy</text>' +
      '<path d="M40 ' + hiL + ' H90 C120 ' + hiL + ' 120 30 140 30 C160 30 160 ' + hiR + ' 190 ' + hiR + ' H240" fill="none" stroke="#f5c537" stroke-width="3"/>' +
      '<text x="62" y="' + (hiL - 6) + '" text-anchor="middle" font-size="11" fill="#eef0fa">reactants</text><text x="218" y="' + (hiR - 6) + '" text-anchor="middle" font-size="11" fill="#eef0fa">products</text></svg>';
  }
  function thProb(x, pic) {
    x = x || C.pick(THERMO); if (pic == null) pic = Math.random() < 0.3;
    var k = pic ? C.pick(['endo', 'exo']) : x[1];
    var right = k === 'endo' ? 'Endothermic (takes in heat)' : 'Exothermic (gives off heat)', wrong = k === 'endo' ? 'Exothermic (gives off heat)' : 'Endothermic (takes in heat)';
    return {
      intro: pic ? '<p class="given-line">Look at the energy diagram.</p><div class="art center">' + diagram(k) + '</div>' : '<p class="given-line">' + x[0] + '</p>',
      steps: [{ type: 'choice', label: 'Energy:', q: pic ? 'Are the products higher or lower in energy than the reactants? So the reaction is…' : 'Is this endothermic or exothermic?', cols: 2,
        opts: C.opts(right, [{ h: wrong, fb: pic ? 'Products higher = energy was taken in. Products lower = energy was given off.' : 'Feels cold = heat is going INTO it (endo). Feels hot = heat is coming OUT (exo).' }]),
        hint: pic ? 'Products <b>higher</b> than reactants → energy taken in (endothermic). Products <b>lower</b> → energy given off (exothermic).' : 'Endo = energy goes <b>in</b> (feels cold, ΔH +). Exo = energy goes <b>out</b> (feels hot, ΔH −).',
        why: pic ? (k === 'endo' ? 'The products end <b>higher</b>: energy was taken in. <b>Endothermic</b>, ΔH is positive.' : 'The products end <b>lower</b>: energy was given off. <b>Exothermic</b>, ΔH is negative.') : x[2] }],
      done: '<div class="final">' + right + '</div>'
    };
  }
  var MODE_KEY = 'aslcool-chem-stoich', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return molProb('N2 + H2 -> NH3', 0, 2, 3); }, function () { return ggProb('H2 + O2 -> H2O', 0, 2, 8); }, function () { return pyProb(50, 42.5); }, function () { return thProb(THERMO[0], false); }];
  C.ACT_STOICH = {
    id: 'stoich', title: 'Stoichiometry', icon: '🌉', unit: [7],
    blurb: 'Mole ratios, the grams → moles → moles → grams bridge, percent yield, and endothermic or exothermic.',
    top: '<div class="chips" id="stMode">' + [['mix', 'Mixed'], ['mol', 'Mole to mole'], ['gg', 'Grams to grams'], ['py', 'Percent yield'], ['th', 'Endo or exo']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['mol', 'gg', 'gg', 'py', 'th']) : mode; return m === 'mol' ? molProb() : m === 'gg' ? ggProb() : m === 'py' ? pyProb() : thProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#stMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_STOICH.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: stoichiometry</summary><ul>' +
      '<li>The <b>mole ratio</b> comes from the coefficients in the <b>balanced</b> equation.</li>' +
      '<li>Grams to grams: g A ÷ molar mass A → mol A × (coef B / coef A) → mol B × molar mass B → g B.</li>' +
      '<li>Put what you <b>want</b> on top of the ratio, so the units cancel.</li>' +
      '<li><b>Percent yield</b> = actual ÷ theoretical × 100.</li>' +
      '<li><b>Endothermic</b>: takes in heat, feels cold, ΔH +. <b>Exothermic</b>: gives off heat, feels hot, ΔH −.</li></ul></details>'
  };
})();
