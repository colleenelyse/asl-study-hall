/* asl.cool/chem: Equation Basics (Chem Prep Unit 5.1-5.2 targets). Count atoms in a formula with a coefficient,
   check the Law of Conservation of Mass (is it balanced?), read the symbols of a chemical equation, and match a word
   equation to its balanced formula equation with states. Our own examples only. */
(function () {
  'use strict';
  var C = window.Chem;
  var NM = function (e) { return C.ptBy[e].n.toLowerCase(); };
  /* ---------- counting atoms ---------- */
  var CNT = ['H2O', 'CO2', 'NH3', 'CH4', 'O2', 'H2SO4', 'Ca(OH)2', 'Al2(SO4)3', 'C6H12O6', 'Mg(NO3)2', 'NaHCO3', '(NH4)2SO4', 'Fe2O3', 'C3H8', 'Ba(OH)2', 'Cu(NO3)2', 'K3PO4', 'H2O2', 'NaCl', 'CaCO3'];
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
      done: '<div class="final">' + (k > 1 ? k + ' ' : '') + C.fmt(f) + ' has ' + tot + ' ' + el + '</div><p class="labnote">Subscript (small number) = atoms in one. Coefficient (big number in front) = how many copies.</p>'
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
      done: tbl + '<div class="final">' + (ok ? 'Balanced: mass is conserved' : 'Not balanced') + '</div>' + (ok ? '' : '<p class="labnote">The balanced version: ' + eqText(e, e.answer) + '</p>')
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
          opts: C.opts(x[3], TYPES.filter(function (t) { return t !== x[3]; }).map(function (t) { return { h: t, fb: 'Synthesis: A + B → AB. Decomposition: AB → A + B. Single: A + BC → AC + B. Double: AB + CD → AD + CB. Combustion: burns in O₂.' }; })),
          hint: 'One product from two reactants = synthesis. One reactant breaking apart = decomposition. An element swaps in = single. Partners swap = double. Burns in O₂ = combustion.', why: '<b>' + x[3] + '</b>' }],
      done: '<div class="final eqbig">' + C.fmt(x[1]) + '</div><p class="labnote">' + x[3] + '.</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-eqbasics', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return countProb('Ca(OH)2', 3, 'H'); }, function () { return balProb(); }, function () { return wordProb(WORDS[0]); }, function () { return symProb(); }];
  C.ACT_EQBASICS = {
    id: 'eqbasics', title: 'Equation Basics', icon: '🔢', unit: [5],
    blurb: 'Count atoms, check if mass is conserved, read the symbols, and turn word equations into formula equations.',
    top: '<div class="chips" id="ebMode">' + [['mix', 'Mixed'], ['count', 'Count atoms'], ['bal', 'Balanced or not?'], ['sym', 'Symbols'], ['word', 'Word equations']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['count', 'count', 'bal', 'bal', 'sym', 'word', 'word']) : mode; return m === 'count' ? countProb() : m === 'bal' ? balProb() : m === 'sym' ? symProb() : wordProb(); },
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
