/* asl.cool/chem: Element Classifier (Chem Prep 2.2: metal / nonmetal / metalloid from location and properties, groups and periods,
   families, valence electrons and typical ion charge for a family). */
(function () {
  'use strict';
  var C = window.Chem;
  var METALLOID = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te'], NONMETAL = ['H', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl', 'Se', 'Br', 'I', 'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'];
  var POOL = ['Li', 'Na', 'K', 'Rb', 'Cs', 'Be', 'Mg', 'Ca', 'Sr', 'Ba', 'B', 'Al', 'Ga', 'C', 'Si', 'Ge', 'Sn', 'Pb', 'N', 'P', 'As', 'Sb', 'O', 'S', 'Se', 'Te', 'F', 'Cl', 'Br', 'I',
    'He', 'Ne', 'Ar', 'Kr', 'Xe', 'Fe', 'Cu', 'Zn', 'Ag', 'Au', 'Ni', 'Ti', 'Cr', 'Mn', 'Co', 'Pt', 'Hg'];
  function kind(s) { return METALLOID.indexOf(s) >= 0 ? 'Metalloid' : NONMETAL.indexOf(s) >= 0 ? 'Nonmetal' : 'Metal'; }
  function family(e) {
    if (e.g === 1 && e.s !== 'H') return 'Alkali metal';
    if (e.g === 2) return 'Alkaline earth metal';
    if (e.g >= 3 && e.g <= 12) return 'Transition metal';
    if (e.g === 17) return 'Halogen';
    if (e.g === 18) return 'Noble gas';
    return 'Other representative element';
  }
  function val(e) { return e.g <= 2 ? e.g : e.g >= 13 ? (e.s === 'He' ? 2 : e.g - 10) : null; }
  function charge(e) {
    var m = { 1: '1+', 2: '2+', 13: '3+', 15: '3−', 16: '2−', 17: '1−', 18: '0' };
    if (e.g === 14 || (e.g >= 3 && e.g <= 12)) return null;
    return m[e.g] || null;
  }
  function mini(sym) {
    var cw = 17, h = '';
    C.PT.forEach(function (e) {
      if (!e.g || e.per > 6) return;
      var on = e.s === sym, x = (e.g - 1) * cw, y = (e.per - 1) * cw;
      h += '<rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="' + (cw - 2) + '" height="' + (cw - 2) + '" rx="2" fill="' + (on ? '#f5c537' : '#2a2f57') + '"/>' + (on ? '<text x="' + (x + cw / 2) + '" y="' + (y + cw / 2 + 4) + '" text-anchor="middle" font-size="9" font-weight="800" fill="#1c1400" font-family="system-ui,sans-serif">' + e.s + '</text>' : '');
    });
    /* the staircase line between metals and nonmetals */
    var st = [[12, 1], [12, 2], [13, 2], [13, 4], [14, 4], [14, 5], [15, 5], [15, 6]].map(function (p) { return p[0] * cw + ',' + p[1] * cw; }).join(' ');
    h += '<polyline points="' + st + '" fill="none" stroke="#f2668b" stroke-width="2.5"/>';
    var ticks = '';
    for (var g = 1; g <= 18; g++) ticks += '<text x="' + ((g - 1) * cw + cw / 2) + '" y="-3" text-anchor="middle" font-size="7" fill="#a4aaca" font-family="system-ui,sans-serif">' + g + '</text>';
    for (var p = 1; p <= 6; p++) ticks += '<text x="-4" y="' + ((p - 1) * cw + cw / 2 + 3) + '" text-anchor="end" font-size="7" fill="#a4aaca" font-family="system-ui,sans-serif">' + p + '</text>';
    return '<svg viewBox="-12 -10 ' + (18 * cw + 14) + ' ' + (6 * cw + 12) + '" width="' + (18 * cw + 14) * 1.5 + '" style="max-width:100%;height:auto" role="img" aria-label="Periodic table with ' + sym + ' highlighted">' + ticks + h + '</svg>';
  }
  function locProb(sym) {
    var e = C.ptBy[sym], k = kind(sym), fam = family(e), v = val(e), q = charge(e);
    var steps = [
      { type: 'choice', label: 'Type:', q: 'Is <b>' + e.n + '</b> (' + sym + ') a metal, nonmetal or metalloid?', cols: 3,
        opts: C.opts(k, ['Metal', 'Nonmetal', 'Metalloid'].filter(function (x) { return x !== k; }).map(function (x) { return { h: x, fb: 'Find the pink staircase. Metals are left of it. The metalloids sit just right of the stairs (B, Si, Ge, As, Sb, Te); nonmetals are farther right.' }; })),
        hint: 'Left of the pink staircase → metal. Just right of the stairs → metalloid (B, Si, Ge, As, Sb, Te). Farther right → nonmetal. Hydrogen is a nonmetal even though it sits on the left.',
        why: sym + ' is ' + (k === 'Metal' ? 'left of the staircase' : k === 'Nonmetal' ? (sym === 'H' ? 'hydrogen, a nonmetal even though it sits on the left' : 'right of the staircase') : 'right along the staircase') + ' → <b>' + k.toLowerCase() + '</b>.' },
      { type: 'num', label: 'Period:', q: 'What <b>period</b> is it in?', ans: e.per, hint: 'Periods are the rows. Count down from the top: H and He are period 1.', why: 'It is in row ' + e.per + ' → <b>period ' + e.per + '</b>.' },
      { type: 'num', label: 'Group:', q: 'What <b>group</b> (family) number is it in?', ans: e.g, fb: function (x) { return x === e.per ? 'That’s the period (row). Groups are the columns.' : ''; }, hint: 'Groups are the columns, numbered 1 to 18 from left to right.', why: 'It is in column ' + e.g + ' → <b>group ' + e.g + '</b>.' },
      { type: 'choice', label: 'Family:', q: 'What family does it belong to?', cols: 2,
        opts: C.opts(fam, C.shuffle(['Alkali metal', 'Alkaline earth metal', 'Transition metal', 'Halogen', 'Noble gas', 'Other representative element'].filter(function (x) { return x !== fam; })).slice(0, 3).map(function (x) { return { h: x, fb: 'Group 1 = alkali metals, group 2 = alkaline earth metals, groups 3–12 = transition metals, group 17 = halogens, group 18 = noble gases.' }; })),
        hint: 'Group 1 (not H) = alkali metals. Group 2 = alkaline earth metals. Groups 3–12 = transition metals. Group 17 = halogens. Group 18 = noble gases. Other tall-column elements are “representative elements.”', why: 'Group ' + e.g + ' → <b>' + fam.toLowerCase() + '</b>.' }
    ];
    if (v != null) steps.push({ type: 'num', label: 'Valence electrons:', q: 'How many <b>valence electrons</b> does it have? (The yellow ring is the outer ring: count the electrons on it.)', art: C.valencePic(sym, 170), ans: v, fb: function (x) { return x === e.g ? 'For groups 13–18, drop the 1: group ' + e.g + ' has ' + v + '.' : ''; },
      hint: 'Group 1 → 1, group 2 → 2, group 13 → 3, 14 → 4, 15 → 5, 16 → 6, 17 → 7, 18 → 8 (He has 2).', why: 'Group ' + e.g + ' → <b>' + v + '</b> valence electron' + (v === 1 ? '' : 's') + '.' });
    if (q) steps.push({ type: 'choice', label: 'Ion charge:', q: 'What charge does its ion usually have? (Fewer than 4 on the outer ring: easier to lose them. More than 4: easier to fill the empty spots.)', art: C.valencePic(sym, 170), cols: 4,
      opts: C.opts(q, ['1+', '2+', '3+', '3−', '2−', '1−', '0'].filter(function (x) { return x !== q; }).sort(function () { return Math.random() - 0.5; }).slice(0, 3).map(function (x) { return { h: x, fb: 'Metals lose their valence electrons (+). Nonmetals gain enough to reach 8 (−).' }; })),
      hint: 'Group 1 → 1+, group 2 → 2+, group 13 → 3+, group 15 → 3−, group 16 → 2−, group 17 → 1−, group 18 → 0 (already full).',
      why: q === '0' ? 'Noble gases already have a full outer shell, so they don’t form ions: <b>0</b>.' : (q.indexOf('+') > 0 ? 'It loses ' + q.charAt(0) + ' electron' + (q.charAt(0) === '1' ? '' : 's') : 'It gains ' + q.charAt(0) + ' electron' + (q.charAt(0) === '1' ? '' : 's')) + ' → <b>' + q + '</b>.' });
    return { intro: '<p class="given-line">Find <b>' + e.n + ' (' + sym + ')</b> on the table.</p><div class="art center">' + mini(sym) + '</div>', steps: steps,
      done: '<div class="final">' + sym + ': ' + k.toLowerCase() + ', period ' + e.per + ', group ' + e.g + ', ' + fam.toLowerCase() + (q ? ', ion ' + q : '') + '</div>' };
  }
  var PROPS = [
    ['Shiny, bends without breaking, and conducts electricity and heat well', 'Metal'], ['Silvery luster, can be pulled into wires, conducts electricity', 'Metal'],
    ['Malleable, shiny, and a good conductor; it is a solid at room temperature', 'Metal'], ['Dull, brittle when solid, and does not conduct electricity', 'Nonmetal'],
    ['A colorless gas at room temperature that does not conduct', 'Nonmetal'], ['A yellow, crumbly solid that does not conduct electricity or heat', 'Nonmetal'],
    ['Shiny like a metal but brittle, and conducts electricity only a little (a semiconductor)', 'Metalloid'], ['Gray and shiny, shatters when hit, and is used in computer chips because it conducts somewhat', 'Metalloid']
  ];
  function propProb(p) {
    return { intro: '<p class="given-line">A scientist tested an element. Here is what they found:</p><p class="big"><b>' + p[0] + '.</b></p>',
      steps: [{ type: 'choice', label: 'Type:', q: 'Is it most likely a metal, a nonmetal or a metalloid?', cols: 3,
        opts: C.opts(p[1], ['Metal', 'Nonmetal', 'Metalloid'].filter(function (x) { return x !== p[1]; }).map(function (x) { return { h: x, fb: 'Metals: shiny (luster), malleable, ductile, good conductors. Nonmetals: dull, brittle, poor conductors. Metalloids: a mix (shiny but brittle, semiconductors).' }; })),
        hint: 'Metals: luster, malleable, ductile, conduct. Nonmetals: dull, brittle, don’t conduct, often gases. Metalloids: some of each.',
        why: p[1] === 'Metal' ? 'Luster, malleability and conducting are the signs of a <b>metal</b>.' : p[1] === 'Nonmetal' ? 'Dull, brittle or a gas, and no conducting → <b>nonmetal</b>.' : 'Some metal properties and some nonmetal ones → <b>metalloid</b>.' }],
      done: '<div class="final">' + p[1] + '</div>' };
  }
  var MODE_KEY = 'aslcool-chem-classify', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return locProb('Ca'); }, function () { return locProb('Cl'); }, function () { return propProb(PROPS[6]); }];
  C.ACT_CLASSIFY = {
    id: 'classify', title: 'Element Classifier', icon: '🗺️', unit: [2], blurb: 'Metal, nonmetal or metalloid? Period, group, family, valence electrons and ion charge from where it sits.',
    top: '<div class="chips" id="clMode">' + [['mix', 'Mixed'], ['loc', 'From the table'], ['prop', 'From properties']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['loc', 'loc', 'loc', 'prop']) : mode; return m === 'loc' ? locProb(C.pick(POOL)) : propProb(C.pick(PROPS)); },
    mount: function (stage) {
      var b = stage.querySelector('#clMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_CLASSIFY.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: reading the periodic table</summary><ul>' +
      '<li><b>Periods</b> = rows (1–7). <b>Groups/families</b> = columns (1–18).</li>' +
      '<li>Metals: left of the staircase. Nonmetals: right of it, plus H. Metalloids: B, Si, Ge, As, Sb, Te.</li>' +
      '<li>Group 1 alkali metals, group 2 alkaline earth metals, groups 3–12 transition metals, group 17 halogens, group 18 noble gases. The two rows at the bottom are the inner transition (rare earth) metals.</li>' +
      '<li>Valence electrons: group 1 → 1, 2 → 2, 13 → 3 … 18 → 8.</li><li>Ion charges: 1+, 2+, 3+, (skip 14), 3−, 2−, 1−, 0.</li>' +
      '<li>Open the 🧪 Periodic Table and pick “Families” or “Ion charges” to see it in color.</li></ul></details>'
  };
})();
