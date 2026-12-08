/* asl.cool/chem: Reaction Types (Chem Prep Unit 5.1). Look at a balanced equation, count what goes in and what comes out,
   spot the clue, and name it: synthesis, decomposition, single replacement, double replacement or combustion.
   Also C.eqStrip: an equation drawn as molecules, shared with Predict the Products. */
(function () {
  'use strict';
  var C = window.Chem;
  /* balanced text: 2 H2 + O2 -> 2 H2O, as HTML. A side may be the words "No reaction". */
  C.eqHtml = function (str) {
    try {
      var e = C.parseEquation(str), l = [], r = [];
      e.comps.forEach(function (c, i) { var n = e.answer[i]; (c.side ? r : l).push((n > 1 ? n + ' ' : '') + C.fmt(c.f)); });
      return l.join(' + ') + ' → ' + r.join(' + ');
    } catch (x) { return C.fmt(str).replace('-&gt;', '→').replace('->', '→'); }
  };
  /* the equation drawn: each substance as balls with its formula under it */
  var NONMETALS = ['H', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl', 'Se', 'Br', 'I', 'B', 'Si'];
  C.eqStrip = function (str) {
    var e; try { e = C.parseEquation(str); } catch (x) { return ''; }
    var h = '', side = 0, drawn = 0;
    e.comps.forEach(function (c, i) {
      if (c.side !== side) { h += '<span class="eqop">→</span>'; side = c.side; }
      else if (i) h += '<span class="eqop">+</span>';
      /* ionic compounds (a metal with nonmetals) are not drawn as one molecule: just the formula */
      var ionic = c.order.length > 1 && c.order.some(function (x) { return NONMETALS.indexOf(x) < 0; });
      var n = e.answer[i], pic = ionic ? '' : C.molecule(c.atoms, c.order, { px: 40, label: c.f });
      if (pic) drawn++;
      h += '<span class="eqsp">' + (pic ? '<span class="eqpic">' + (n > 1 ? '<b class="eqn">' + n + '×</b>' : '') + pic + '</span>' : '') + '<span class="eqf' + (pic ? '' : ' big') + '">' + (n > 1 && !pic ? n + ' ' : '') + C.fmt(c.f) + '</span></span>';
    });
    return drawn ? '<div class="eqstrip">' + h + '</div>' : '';
  };
  var TYPES = {
    syn: { n: 'Synthesis', p: 'A + B → AB', why: 'Two (or more) things join into <b>one</b> product.' },
    dec: { n: 'Decomposition', p: 'AB → A + B', why: '<b>One</b> reactant breaks apart into two or more products.' },
    sr: { n: 'Single replacement', p: 'A + BC → AC + B', why: 'An <b>element by itself</b> kicks another element out of a compound.' },
    dr: { n: 'Double replacement', p: 'AB + CD → AD + CB', why: 'Two compounds <b>swap partners</b>.' },
    com: { n: 'Combustion', p: 'fuel + O₂ → CO₂ + H₂O', why: 'A fuel made of C and H (sometimes O) burns in <b>oxygen</b>, making <b>carbon dioxide and water</b>.' }
  };
  var EXTRA = {
    syn: ['CaO + H2O -> Ca(OH)2', 'SO3 + H2O -> H2SO4', 'Cu + O2 -> CuO', 'H2 + Cl2 -> HCl', 'C + O2 -> CO2'],
    dec: ['CaCO3 -> CaO + CO2', 'H2CO3 -> H2O + CO2', 'MgCO3 -> MgO + CO2', 'Ag2O -> Ag + O2', 'NH3 -> N2 + H2'],
    sr: ['Cu + AgNO3 -> Cu(NO3)2 + Ag', 'Zn + CuSO4 -> ZnSO4 + Cu', 'Mg + HCl -> MgCl2 + H2', 'F2 + NaCl -> NaF + Cl2', 'Fe + CuCl2 -> FeCl2 + Cu'],
    dr: ['NaOH + HCl -> NaCl + H2O', 'AgNO3 + NaCl -> AgCl + NaNO3', 'KOH + HNO3 -> KNO3 + H2O', 'Na2S + ZnCl2 -> ZnS + NaCl', 'CuSO4 + NaOH -> Cu(OH)2 + Na2SO4'],
    com: ['C5H12 + O2 -> CO2 + H2O', 'CH3OH + O2 -> CO2 + H2O', 'C3H6 + O2 -> CO2 + H2O']
  };
  var POOL = [];
  (C.BAL_LEVELS || []).forEach(function (lv) { if (TYPES[lv.id]) lv.eqs.forEach(function (q) { POOL.push([lv.id, q]); }); });
  Object.keys(EXTRA).forEach(function (k) { EXTRA[k].forEach(function (q) { POOL.push([k, q]); }); });
  function count(q) { var s = q.split('->'); return [s[0].split('+').length, s[1].split('+').length]; }
  function prob(item) {
    item = item || C.pick(POOL);
    var k = item[0], q = item[1], n = count(q), cnt = n[0] + ' → ' + n[1];
    var countWrongs = ['2 → 1', '1 → 2', '2 → 2', '1 → 1'].filter(function (x) { return x !== cnt; }).slice(0, 2).map(function (x) { return { h: x, fb: 'Count the substances (the things between the + signs) on each side. Ignore the big numbers in front.' }; });
    var steps = [
      { type: 'choice', label: 'Count:', q: 'How many different substances go <b>in</b> (reactants) and come <b>out</b> (products)?', cols: 3,
        opts: C.opts(cnt, countWrongs), hint: 'Count the things separated by + signs on each side. A big number in front (like the 2 in 2 H₂O) does not make it a new substance.',
        why: n[0] + ' in, ' + n[1] + ' out.' + (n[0] === 2 && n[1] === 1 ? ' Two things become one: that looks like synthesis.' : n[0] === 1 ? ' One thing breaks into more: that looks like decomposition.' : ' 2 → 2 could be single replacement, double replacement or combustion. Look closer.') }
    ];
    if (n[0] === 2 && n[1] === 2) {
      var clue = { sr: 'An element by itself on each side', dr: 'Two compounds on each side, partners swapped', com: 'A fuel and O₂ make CO₂ and H₂O' };
      steps.push({ type: 'choice', label: 'The clue:', q: 'Which of these is true?', cols: 1,
        opts: C.opts(clue[k], Object.keys(clue).filter(function (x) { return x !== k; }).map(function (x) { return { h: clue[x], fb: x === 'com' ? 'Look for O₂ going in and BOTH CO₂ and H₂O coming out.' : x === 'sr' ? 'An element by itself has only one kind of atom, like Zn, Cl₂ or H₂.' : 'Is every substance a compound (two or more kinds of atoms)?' }; })),
        hint: 'An element alone has one kind of atom (Zn, Cu, H₂, Cl₂). Combustion always makes CO₂ and H₂O.',
        why: k === 'sr' ? 'Yes: one element alone goes in, and a different element alone comes out.' : k === 'dr' ? 'Every substance is a compound, and the positive parts trade negative partners.' : 'O₂ goes in, and CO₂ and H₂O come out.' });
    }
    steps.push({ type: 'choice', label: 'Type:', q: 'What type of reaction is it?', cols: 2,
      opts: C.opts(TYPES[k].n, Object.keys(TYPES).filter(function (x) { return x !== k; }).map(function (x) { return { h: TYPES[x].n, fb: 'That one looks like ' + TYPES[x].p + '.' }; })),
      hint: Object.keys(TYPES).map(function (x) { return TYPES[x].n + ': ' + TYPES[x].p; }).join('<br>'),
      why: '<b>' + TYPES[k].n + '</b> (' + TYPES[k].p + '). ' + TYPES[k].why });
    return {
      intro: '<p class="given-line">What type of reaction is this?</p><div class="final eqbig">' + C.eqHtml(q) + '</div>' + C.eqStrip(q),
      steps: steps,
      done: '<div class="final">' + TYPES[k].n + ': ' + TYPES[k].p + '</div>'
    };
  }
  var exN = 0, EX = [['syn', 'H2 + O2 -> H2O'], ['dec', 'CaCO3 -> CaO + CO2'], ['sr', 'Zn + HCl -> ZnCl2 + H2'], ['dr', 'AgNO3 + NaCl -> AgCl + NaNO3'], ['com', 'CH4 + O2 -> CO2 + H2O']];
  C.ACT_RXTYPES = {
    id: 'rxtypes', title: 'Reaction Types', icon: '🧩', unit: [5],
    blurb: 'Synthesis, decomposition, single replacement, double replacement or combustion? Count, find the clue, name it.',
    example: function () { return prob(EX[exN++ % EX.length]); },
    make: function () { return prob(); },
    ref: '<details class="card help"><summary>Cheat sheet: five reaction types</summary><ul>' +
      Object.keys(TYPES).map(function (k) { return '<li><b>' + TYPES[k].n + '</b>: ' + TYPES[k].p + '. ' + TYPES[k].why + '</li>'; }).join('') +
      '<li>Quick check: 2 → 1 is synthesis. 1 → 2 is decomposition. 2 → 2: element alone? single replacement. Fuel + O₂ → CO₂ + H₂O? combustion. Otherwise double replacement.</li></ul></details>'
  };
})();
