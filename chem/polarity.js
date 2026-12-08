/* asl.cool/chem: Bond Polarity (Chem Prep Unit 3.1). Look up electronegativity, find the difference, name the bond
   (nonpolar covalent / polar covalent / ionic) and say which atom pulls the electrons closer. Cutoffs: under 0.5 nonpolar,
   0.5 to 1.7 polar, over 1.7 ionic. Bonds close to a cutoff are left out, so a class chart with slightly different
   cutoffs (or one-decimal values) still gives the same answer. */
(function () {
  'use strict';
  var C = window.Chem;
  var BONDS = [
    ['H', 'H'], ['Cl', 'Cl'], ['O', 'O'], ['N', 'N'], ['F', 'F'], ['Br', 'Br'], ['I', 'I'], ['C', 'H'], ['C', 'S'], ['P', 'H'], ['S', 'H'], ['C', 'C'],
    ['O', 'H'], ['N', 'H'], ['C', 'O'], ['C', 'Cl'], ['H', 'Cl'], ['C', 'F'], ['H', 'Br'], ['S', 'O'], ['P', 'Cl'], ['P', 'O'], ['N', 'F'], ['S', 'F'],
    ['Na', 'Cl'], ['K', 'F'], ['Mg', 'O'], ['Li', 'F'], ['Ca', 'Cl'], ['Na', 'F'], ['K', 'Br'], ['Ca', 'O'], ['Li', 'Cl'], ['Ba', 'O'], ['Mg', 'Cl'], ['K', 'Cl']
  ];
  function en(s) { return C.ptBy[s].en; }
  function diff(b) { return Math.abs(en(b[0]) - en(b[1])); }
  function kind(d) { return d < 0.5 ? 'non' : d <= 1.7 ? 'polar' : 'ionic'; }
  var NAME = { non: 'Nonpolar covalent', polar: 'Polar covalent', ionic: 'Ionic' };
  /* keep only bonds well inside a band */
  BONDS = BONDS.filter(function (b) { var d = diff(b); return !((d > 0.4 && d < 0.6) || (d > 1.5 && d < 2.0)); });
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function pic(b) {
    var a = b[0], c = b[1], d = diff(b), k = kind(d), W = 300, H = 150, cy = 70, x1 = 105, x2 = 195;
    var neg = en(a) >= en(c) ? a : c, toRight = neg === c;
    var shift = k === 'non' ? 0 : k === 'polar' ? 22 : 40, cx = (x1 + x2) / 2 + (toRight ? shift : -shift);
    var h = '';
    if (k === 'ionic') {
      h += C.ball(a, x1 - 12, cy, 30, true) + C.ball(c, x2 + 12, cy, 30, true);
      var pa = en(a) < en(c) ? '+' : '−', pc = pa === '+' ? '−' : '+';
      h += '<text x="' + (x1 + 18) + '" y="' + (cy - 26) + '" font-size="20" font-weight="900" fill="' + (pa === '+' ? '#f2668b' : '#4ab0f5') + '">' + pa + '</text>';
      h += '<text x="' + (x2 + 42) + '" y="' + (cy - 26) + '" font-size="20" font-weight="900" fill="' + (pc === '+' ? '#f2668b' : '#4ab0f5') + '">' + pc + '</text>';
      h += '<text x="150" y="' + (H - 12) + '" text-anchor="middle" font-size="13" fill="#a4aaca" font-family="system-ui,sans-serif">The electron moves all the way over: two ions.</text>';
    } else {
      h += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (68 - shift / 3) + '" ry="34" fill="rgba(166,133,242,.28)" stroke="rgba(166,133,242,.6)" stroke-dasharray="4 4"/>';
      h += C.ball(a, x1, cy, 26, true) + C.ball(c, x2, cy, 26, true);
      if (k === 'polar') {
        var lx = toRight ? x1 : x2, rx = toRight ? x2 : x1;
        h += '<text x="' + lx + '" y="' + (cy - 38) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#f2668b" font-family="system-ui,sans-serif">δ+</text>';
        h += '<text x="' + rx + '" y="' + (cy - 38) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#4ab0f5" font-family="system-ui,sans-serif">δ−</text>';
        /* dipole arrow: crossed tail at δ+, head at δ− */
        var ay = cy + 50, s = toRight ? 1 : -1, t0 = lx - 10 * s, t1 = rx + 4 * s;
        h += '<line x1="' + t0 + '" y1="' + ay + '" x2="' + t1 + '" y2="' + ay + '" stroke="#f5c537" stroke-width="3"/>' +
          '<line x1="' + (t0 + 12 * s) + '" y1="' + (ay - 8) + '" x2="' + (t0 + 12 * s) + '" y2="' + (ay + 8) + '" stroke="#f5c537" stroke-width="3"/>' +
          '<path d="M' + (t1 + 6 * s) + ' ' + ay + ' L' + (t1 - 8 * s) + ' ' + (ay - 7) + ' L' + (t1 - 8 * s) + ' ' + (ay + 7) + 'Z" fill="#f5c537"/>';
      } else {
        h += '<text x="150" y="' + (H - 12) + '" text-anchor="middle" font-size="13" fill="#a4aaca" font-family="system-ui,sans-serif">Shared evenly: no δ+ or δ−.</text>';
      }
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" style="max-width:100%;height:auto" role="img" aria-label="' + a + '–' + c + ' bond: ' + NAME[k] + '">' + h + '</svg>';
  }
  function look(s) { return 'Open the 🧪 Periodic Table, pick <b>Electronegativity</b>, and tap ' + s + '. It is <b>' + en(s).toFixed(2) + '</b>.'; }
  function bondProb(b) {
    if (!b) { b = C.pick(BONDS).slice(); if (Math.random() < 0.5) b.reverse(); }
    var a = b[0], c = b[1], same = a === c, d = diff(b), k = kind(d), neg = en(a) >= en(c) ? a : c, pos = neg === a ? c : a;
    var steps = [
      { type: 'num', label: 'Electronegativity of ' + a + ':', q: 'Look up the <b>electronegativity</b> of <b>' + C.ptBy[a].n + ' (' + a + ')</b>.', ans: en(a), tol: 0.06, hint: look(a), why: a + ' = <b>' + en(a).toFixed(2) + '</b>' }
    ];
    if (!same) steps.push({ type: 'num', label: 'Electronegativity of ' + c + ':', q: 'Now look up <b>' + C.ptBy[c].n + ' (' + c + ')</b>.', ans: en(c), tol: 0.06, hint: look(c), why: c + ' = <b>' + en(c).toFixed(2) + '</b>' });
    steps.push({ type: 'num', label: 'Difference:', q: same ? 'Both atoms are ' + a + '. What is the <b>difference</b> in electronegativity?' : 'Subtract: <b>bigger − smaller</b>. What is the difference?', ans: d, tol: 0.11,
      hint: same ? 'Same atom, same number. What is a number minus itself?' : 'Big minus small: ' + Math.max(en(a), en(c)).toFixed(2) + ' − ' + Math.min(en(a), en(c)).toFixed(2) + '.',
      fb: function (v) { return v < 0 ? 'Always subtract the smaller one from the bigger one, so the difference is never negative.' : ''; },
      why: same ? '0. The same atom pulls the same amount.' : Math.max(en(a), en(c)).toFixed(2) + ' − ' + Math.min(en(a), en(c)).toFixed(2) + ' = <b>' + f2(d) + '</b>' });
    steps.push({ type: 'choice', label: 'Bond type:', q: 'A difference of <b>' + f2(d) + '</b> means the bond is…', cols: 3,
      opts: C.opts(NAME[k], ['non', 'polar', 'ionic'].filter(function (x) { return x !== k; }).map(function (x) {
        return { h: NAME[x], fb: 'Use the cutoffs: under 0.5 = nonpolar covalent, 0.5 to 1.7 = polar covalent, over 1.7 = ionic.' }; })),
      hint: 'Under 0.5: nonpolar covalent (shared evenly). 0.5 to 1.7: polar covalent (shared unevenly). Over 1.7: ionic (electrons transferred).',
      why: k === 'non' ? 'Under 0.5: the electrons are shared (about) <b>evenly</b>.' : k === 'polar' ? 'Between 0.5 and 1.7: the electrons are shared, but <b>unevenly</b>.' : 'Over 1.7: one atom takes the electron. That makes <b>ions</b>.' });
    if (k === 'polar') steps.push({ type: 'choice', label: 'Partial charges:', q: 'Which atom gets the <b>δ−</b> (partial negative) end?', cols: 2,
      opts: C.opts(neg, [{ h: pos, fb: 'The atom with the HIGHER electronegativity pulls the shared electrons closer. Electrons are negative.' }]),
      hint: 'Higher electronegativity = pulls the shared electrons closer = δ−.',
      why: neg + ' has the higher electronegativity, so the shared electrons spend more time near it: ' + neg + ' is <b>δ−</b> and ' + pos + ' is <b>δ+</b>. The dipole arrow points toward ' + neg + '.' });
    if (k === 'ionic') steps.push({ type: 'choice', label: 'Which ion?', q: 'Which atom becomes the <b>negative</b> ion?', cols: 2,
      opts: C.opts(neg, [{ h: pos, fb: 'The atom with the HIGHER electronegativity takes the electron. Gaining an electron makes it negative.' }]),
      hint: 'Higher electronegativity = takes the electron = negative ion. (It is usually the nonmetal.)',
      why: neg + ' takes the electron and becomes negative. ' + pos + ' loses it and becomes positive.' });
    return {
      intro: '<p class="given-line">What kind of bond is <b>' + a + '–' + c + '</b>?</p>',
      steps: steps,
      done: '<div class="art center">' + pic(b) + '</div><div class="final">' + a + '–' + c + ': ' + NAME[k] + ' (difference ' + f2(d) + ')</div>'
    };
  }
  function compareProb(pair) {
    if (!pair) {
      var tries = 0;
      do { pair = C.shuffle(BONDS.filter(function (b) { return b[0] !== b[1]; })).slice(0, 2); tries++; }
      while (tries < 50 && (Math.abs(diff(pair[0]) - diff(pair[1])) < 0.3 || kind(diff(pair[0])) === 'ionic' && kind(diff(pair[1])) === 'ionic'));
    }
    var lab = function (b) { return b[0] + '–' + b[1]; };
    var more = diff(pair[0]) > diff(pair[1]) ? pair[0] : pair[1], less = more === pair[0] ? pair[1] : pair[0];
    return {
      intro: '<p class="given-line">Which bond is <b>more polar</b>: <b>' + lab(pair[0]) + '</b> or <b>' + lab(pair[1]) + '</b>?</p>',
      steps: [
        { type: 'num', label: lab(pair[0]) + ' difference:', q: 'Find the electronegativity <b>difference</b> for <b>' + lab(pair[0]) + '</b>.', ans: diff(pair[0]), tol: 0.11,
          hint: pair[0][0] + ' = ' + en(pair[0][0]).toFixed(2) + ', ' + pair[0][1] + ' = ' + en(pair[0][1]).toFixed(2) + '. Big minus small.', why: '<b>' + f2(diff(pair[0])) + '</b>' },
        { type: 'num', label: lab(pair[1]) + ' difference:', q: 'Now <b>' + lab(pair[1]) + '</b>.', ans: diff(pair[1]), tol: 0.11,
          hint: pair[1][0] + ' = ' + en(pair[1][0]).toFixed(2) + ', ' + pair[1][1] + ' = ' + en(pair[1][1]).toFixed(2) + '. Big minus small.', why: '<b>' + f2(diff(pair[1])) + '</b>' },
        { type: 'choice', label: 'More polar:', q: 'Which bond is <b>more polar</b>?', cols: 2,
          opts: C.opts(lab(more), [{ h: lab(less), fb: 'The bigger the difference, the more unevenly the electrons are shared.' }]),
          hint: 'Bigger difference = more polar.', why: lab(more) + ' has the bigger difference (' + f2(diff(more)) + ' vs. ' + f2(diff(less)) + '), so it is more polar.' }
      ],
      done: '<div class="art center">' + pic(more) + pic(less) + '</div><div class="final">' + lab(more) + ' is more polar.</div>'
    };
  }
  var MODE_KEY = 'aslcool-chem-polarity', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return bondProb(['H', 'Cl']); }, function () { return bondProb(['Na', 'Cl']); }, function () { return bondProb(['C', 'H']); }, function () { return compareProb([['O', 'H'], ['N', 'H']]); }];
  C.ACT_POLARITY = {
    id: 'polarity', title: 'Bond Polarity', icon: '⚖️', unit: [3],
    blurb: 'Use electronegativity to decide if a bond is nonpolar, polar or ionic, and which end is δ−.',
    top: '<div class="chips" id="poMode">' + [['mix', 'Mixed'], ['bond', 'Name the bond'], ['compare', 'Which is more polar?']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['bond', 'bond', 'compare']) : mode; return m === 'compare' ? compareProb() : bondProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#poMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_POLARITY.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: bond polarity</summary><ul>' +
      '<li><b>Electronegativity</b>: how hard an atom pulls on shared electrons. Highest at the top right (fluorine, 3.98).</li>' +
      '<li><b>Difference</b> = bigger − smaller.</li>' +
      '<li>Under <b>0.5</b>: <b>nonpolar covalent</b> (shared evenly). <b>0.5 to 1.7</b>: <b>polar covalent</b> (shared unevenly). Over <b>1.7</b>: <b>ionic</b> (electron moves over). Your teacher’s chart may use slightly different cutoffs. Go with your teacher.</li>' +
      '<li>In a polar bond, the atom with higher electronegativity is <b>δ−</b>; the other is <b>δ+</b>. The dipole arrow (+→) points to δ−.</li>' +
      '<li><b>Whole molecule</b>: if every bond is nonpolar, the molecule is nonpolar. If there are polar bonds, the molecule is <b>polar</b> when the outside atoms are different or the central atom has a lone pair; otherwise it is nonpolar. (Practice that in Lewis Structures.)</li></ul></details>'
  };
})();
