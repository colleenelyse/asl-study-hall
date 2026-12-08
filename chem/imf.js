/* asl.cool/chem: Intermolecular Forces (Chem Prep Unit 3.3). Name a molecule's strongest force between molecules
   (London dispersion, dipole-dipole, hydrogen bonding), then compare two substances: boiling point, evaporation,
   surface tension, vapor pressure. Boiling points are real values (°C, rounded). */
(function () {
  'use strict';
  var C = window.Chem;
  /* formula, name, polar molecule?, H bonded to N/O/F?, boiling point °C, note on shape */
  var M = {
    H2O: ['water', 1, 1, 100, 'bent, with 2 lone pairs on O'],
    NH3: ['ammonia', 1, 1, -33, 'a pyramid, with a lone pair on N'],
    HF: ['hydrogen fluoride', 1, 1, 20, 'one polar bond'],
    CH3OH: ['methanol', 1, 1, 65, 'has an O–H group'],
    H2S: ['hydrogen sulfide', 1, 0, -60, 'bent, like water'],
    HCl: ['hydrogen chloride', 1, 0, -85, 'one polar bond'],
    HBr: ['hydrogen bromide', 1, 0, -67, 'one polar bond'],
    CH2O: ['formaldehyde', 1, 0, -19, 'H atoms on C, polar C=O'],
    PH3: ['phosphine', 1, 0, -88, 'a pyramid, with a lone pair on P'],
    SO2: ['sulfur dioxide', 1, 0, -10, 'bent, with a lone pair on S'],
    CH3Cl: ['chloromethane', 1, 0, -24, 'different atoms around C'],
    CH4: ['methane', 0, 0, -162, 'tetrahedral, all H the same'],
    CO2: ['carbon dioxide', 0, 0, null, 'linear: the two polar C=O bonds cancel'],
    CCl4: ['carbon tetrachloride', 0, 0, 77, 'tetrahedral: four polar C–Cl bonds cancel'],
    F2: ['fluorine', 0, 0, -188, 'two of the same atom'],
    Cl2: ['chlorine', 0, 0, -34, 'two of the same atom'],
    Br2: ['bromine', 0, 0, 59, 'two of the same atom'],
    I2: ['iodine', 0, 0, 184, 'two of the same atom'],
    N2: ['nitrogen', 0, 0, -196, 'two of the same atom'],
    O2: ['oxygen', 0, 0, -183, 'two of the same atom'],
    C2H6: ['ethane', 0, 0, -89, 'only C and H'],
    C8H18: ['octane', 0, 0, 126, 'a long chain of only C and H']
  };
  var F = { ldf: 'London dispersion', dd: 'Dipole-dipole', hb: 'Hydrogen bonding' };
  var RANK = { ldf: 1, dd: 2, hb: 3 };
  function force(f) { var m = M[f]; return m[2] ? 'hb' : m[1] ? 'dd' : 'ldf'; }
  function sub(f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); }
  function lab(f) { return '<b>' + sub(f) + '</b> (' + M[f][0] + ')'; }
  function classSteps(f, short) {
    var m = M[f], k = force(f), pre = short ? sub(f) + ': ' : '';
    var polarWhy = m[1] ? sub(f) + ' is <b>polar</b>: ' + m[4] + '.' :
      (f === 'CO2' || f === 'CCl4' ? sub(f) + ' has polar bonds, but it is <b>nonpolar</b>: ' + m[4] + '.' : sub(f) + ' is <b>nonpolar</b>: ' + m[4] + '.');
    var steps = [];
    if (!short) {
      steps.push({ type: 'choice', label: 'Polar?', q: 'Is ' + lab(f) + ' a <b>polar</b> molecule?', cols: 2,
        opts: C.opts(m[1] ? 'Polar' : 'Nonpolar', [{ h: m[1] ? 'Nonpolar' : 'Polar', fb: m[1] ? 'Look for polar bonds that do NOT cancel: a lone pair on the central atom, or different atoms around it.' : (f === 'CO2' || f === 'CCl4' ? 'The bonds are polar, but the shape is symmetric, so they cancel out.' : 'Are there any polar bonds? Equal atoms, or only C and H, share evenly.') }]),
        hint: 'All bonds nonpolar → nonpolar molecule. Polar bonds + (different outside atoms OR a lone pair on the center) → polar. Otherwise the polar bonds cancel.',
        why: polarWhy });
      steps.push({ type: 'choice', label: 'H on N, O or F?', q: 'Does ' + sub(f) + ' have a hydrogen bonded <b>directly</b> to N, O or F?', cols: 2,
        opts: C.opts(m[2] ? 'Yes' : 'No', [{ h: m[2] ? 'No' : 'Yes', fb: m[2] ? 'Look again: find the H atoms. What are they attached to?' : (f === 'CH2O' ? 'There is an O, but the H atoms are attached to C, not to O.' : 'The H must be attached right to N, O or F. Having one of those letters somewhere is not enough.') }]),
        hint: 'Hydrogen bonding needs H attached right to N, O or F (“H-FON”).',
        why: m[2] ? 'Yes: the H is attached to ' + (f === 'NH3' ? 'N' : f === 'HF' ? 'F' : 'O') + '.' : (f === 'CH2O' ? 'No. The H atoms are on C, not O.' : 'No.') });
    }
    steps.push({ type: 'choice', label: pre + 'Strongest force:', q: 'What is the <b>strongest</b> force between ' + sub(f) + ' molecules?', cols: 3,
      opts: C.opts(F[k], ['ldf', 'dd', 'hb'].filter(function (x) { return x !== k; }).map(function (x) {
        return { h: F[x], fb: x === 'hb' ? 'Hydrogen bonding needs H attached right to N, O or F.' : x === 'dd' ? (k === 'hb' ? 'It is polar, but it can do something even stronger.' : 'Dipole-dipole needs a polar molecule.') : 'Every molecule has London dispersion, but is there something stronger here?' }; })),
      hint: 'H on N, O or F → hydrogen bonding. Otherwise polar → dipole-dipole. Otherwise (nonpolar) → London dispersion only.',
      why: k === 'hb' ? '<b>Hydrogen bonding</b> (it also has dipole-dipole and London dispersion, but hydrogen bonding is the strongest).' :
        k === 'dd' ? '<b>Dipole-dipole</b>: polar, but no H on N, O or F. (It also has London dispersion.)' : '<b>London dispersion</b> only: nonpolar molecules have nothing stronger.' });
    return steps;
  }
  function classProb(f) {
    f = f || C.pick(Object.keys(M));
    return { intro: '<p class="given-line">What forces hold ' + lab(f) + ' molecules to each other?</p>', steps: classSteps(f),
      done: '<div class="final">' + sub(f) + ': ' + F[force(f)] + '</div>' };
  }
  var PAIRS = [['H2O', 'H2S'], ['NH3', 'CH4'], ['HF', 'HCl'], ['HCl', 'F2'], ['CH2O', 'C2H6'], ['CH3OH', 'C2H6'], ['I2', 'F2'], ['Br2', 'Cl2'],
    ['C8H18', 'CH4'], ['H2O', 'CH4'], ['CH3Cl', 'C2H6'], ['NH3', 'PH3'], ['Cl2', 'N2'], ['SO2', 'O2'], ['CH3OH', 'CH2O']];
  var PROPS = [
    { q: 'has the <b>higher boiling point</b>', hiWins: true, why: 'Stronger forces hold the molecules together, so it takes more heat to pull them apart into a gas.' },
    { q: '<b>evaporates faster</b>', hiWins: false, why: 'Weaker forces let molecules escape into the air more easily, so it evaporates faster.' },
    { q: 'has the <b>higher surface tension</b>', hiWins: true, why: 'Stronger forces pull the surface molecules together more tightly, so the surface is “tougher.”' },
    { q: 'has the <b>higher vapor pressure</b>', hiWins: false, why: 'Weaker forces let more molecules escape into the gas above the liquid, so the vapor pressure is higher.' }
  ];
  function compareProb(pair, pi) {
    pair = (pair || C.pick(PAIRS)).slice(); if (!arguments.length && Math.random() < 0.5) pair.reverse();
    var p = PROPS[pi == null ? (M[pair[0]][3] == null || M[pair[1]][3] == null ? 1 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * 4)) : pi];
    var a = pair[0], b = pair[1], ka = force(a), kb = force(b), same = ka === kb;
    var strong = M[a][3] > M[b][3] ? a : b, weak = strong === a ? b : a;    /* boiling points decide which forces are stronger */
    var ans = p.hiWins ? strong : weak, other = ans === a ? b : a;
    var steps = classSteps(a, true).concat(classSteps(b, true));
    steps.push({ type: 'choice', label: 'Stronger forces:', q: 'Which has the <b>stronger</b> forces between its molecules?', cols: 2,
      opts: C.opts(sub(strong), [{ h: sub(weak), fb: same ? 'Same kind of force. Which molecule is bigger, with more electrons?' : 'Hydrogen bonding > dipole-dipole > London dispersion.' }]),
      hint: same ? 'Both have ' + F[ka] + '. When the force is the same kind, the <b>bigger</b> molecule (more electrons) wins.' : 'Hydrogen bonding > dipole-dipole > London dispersion.',
      why: same ? 'Both have ' + F[ka] + ', but ' + sub(strong) + ' is bigger, with more electrons, so its London dispersion forces are stronger.' : sub(strong) + ' has ' + F[force(strong)].toLowerCase() + ', which is stronger than ' + F[force(weak)].toLowerCase() + '.' });
    steps.push({ type: 'choice', label: 'So…', q: 'Which one ' + p.q + '?', cols: 2,
      opts: C.opts(sub(ans), [{ h: sub(other), fb: p.hiWins ? 'Stronger forces mean MORE of this.' : 'Stronger forces hold molecules back, so this goes the OTHER way.' }]),
      hint: p.hiWins ? 'Stronger forces → more of this.' : 'Stronger forces → LESS of this (the molecules are held back).',
      why: p.why });
    var bp = function (f) { return M[f][3] == null ? 'turns to gas at −78 °C' : 'boils at ' + (M[f][3] < 0 ? '−' + (-M[f][3]) : M[f][3]) + ' °C'; };
    return {
      intro: '<p class="given-line">' + lab(a) + ' or ' + lab(b) + ': which one ' + p.q + '?</p>',
      steps: steps,
      done: '<div class="final">' + sub(ans) + ' ' + p.q.replace(/<\/?b>/g, '') + '.</div><p class="labnote">Real data: ' + sub(a) + ' ' + bp(a) + '; ' + sub(b) + ' ' + bp(b) + '.</p>'
    };
  }
  /* sanity: the forces must explain the boiling points */
  PAIRS = PAIRS.filter(function (p) { var a = p[0], b = p[1], d = RANK[force(a)] - RANK[force(b)]; return d === 0 || (d > 0) === (M[a][3] > M[b][3]); });
  var MODE_KEY = 'aslcool-chem-imf', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return classProb('H2O'); }, function () { return classProb('CO2'); }, function () { return classProb('CH2O'); }, function () { return compareProb(['NH3', 'CH4'], 0); }, function () { return compareProb(['I2', 'F2'], 1); }];
  C.ACT_IMF = {
    id: 'imf', title: 'Intermolecular Forces', icon: '💧', unit: [3],
    blurb: 'Find the strongest force between molecules, then predict boiling point, evaporation and surface tension.',
    top: '<div class="chips" id="imMode">' + [['mix', 'Mixed'], ['class', 'Name the force'], ['compare', 'Compare two']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['class', 'compare']) : mode; return m === 'compare' ? compareProb() : classProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#imMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_IMF.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: intermolecular forces</summary><ul>' +
      '<li>These are forces <b>between</b> molecules (not the bonds inside one).</li>' +
      '<li><b>London dispersion</b>: every molecule has it. It is the only one for nonpolar molecules. Bigger molecules (more electrons) have stronger dispersion.</li>' +
      '<li><b>Dipole-dipole</b>: polar molecules. The δ+ end of one attracts the δ− end of the next.</li>' +
      '<li><b>Hydrogen bonding</b>: the strongest. Only when H is attached right to <b>N, O or F</b>.</li>' +
      '<li>Strength: hydrogen bonding &gt; dipole-dipole &gt; London dispersion.</li>' +
      '<li><b>Stronger forces</b> → higher boiling point, higher surface tension, slower evaporation, lower vapor pressure.</li>' +
      '<li>A molecule can have polar bonds and still be nonpolar if they cancel (CO<sub>2</sub>, CCl<sub>4</sub>).</li></ul></details>'
  };
})();
