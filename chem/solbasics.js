/* asl.cool/chem: Solution Basics (Chem Prep Unit 6.1). Solute and solvent, "like dissolves like" (polar and ionic in water,
   nonpolar in nonpolar), electrolytes (strong, weak, non) with a conductivity tester, and what makes things dissolve faster. */
(function () {
  'use strict';
  var C = window.Chem;
  /* ---------- solute and solvent ---------- */
  var SS = [
    ['Salt water', 'salt', 'water'], ['Sweet tea', 'sugar', 'water (the tea)'], ['Soda (the fizz)', 'carbon dioxide gas', 'water'],
    ['Lemonade made from powder', 'the powder', 'water'], ['Hand sanitizer gel with a little water', 'water', 'alcohol'],
    ['Air', 'oxygen (and other gases)', 'nitrogen'], ['Brass (a metal alloy)', 'zinc', 'copper'], ['Ocean water', 'salts', 'water'],
    ['Iodine dissolved in alcohol (tincture)', 'iodine', 'alcohol'], ['Hot cocoa from a mix', 'cocoa mix', 'hot water']
  ];
  function ssProb(x) {
    x = x || C.pick(SS);
    var others = C.shuffle(SS.filter(function (y) { return y !== x; })).slice(0, 2).map(function (y) { return y[1]; });
    return {
      intro: '<p class="given-line"><b>' + x[0] + '</b> is a solution.</p>',
      steps: [
        { type: 'choice', label: 'Solvent:', q: 'What is the <b>solvent</b> (the part that does the dissolving)?', cols: 2,
          opts: C.opts(x[2], [{ h: x[1], fb: 'That one is dissolved. The solvent is usually the part there is MORE of.' }].concat(x[2].indexOf('water') < 0 ? [{ h: 'water', fb: 'Water is the most common solvent, but not in this one.' }] : [])),
          hint: 'The solvent does the dissolving. It is the part there is <b>more</b> of.', why: '<b>' + x[2] + '</b> is the solvent: there is more of it.' },
        { type: 'choice', label: 'Solute:', q: 'What is the <b>solute</b> (the part that gets dissolved)?', cols: 2,
          opts: C.opts(x[1], [{ h: x[2], fb: 'That is the solvent (the bigger part).' }].concat(others.map(function (o) { return { h: o, fb: 'That isn’t in ' + x[0].toLowerCase() + '.' }; })).slice(0, 3)),
          hint: 'The solute is the smaller part that gets dissolved.', why: '<b>' + x[1] + '</b> is the solute.' }
      ],
      done: '<div class="final">Solute: ' + x[1] + ' · Solvent: ' + x[2] + '</div>'
    };
  }
  /* ---------- like dissolves like ---------- */
  /* name, formula, kind: ionic / polar / nonpolar */
  var SOL = [
    ['table salt', 'NaCl', 'ionic'], ['potassium nitrate', 'KNO3', 'ionic'], ['baking soda', 'NaHCO3', 'ionic'], ['calcium chloride', 'CaCl2', 'ionic'],
    ['sugar', 'C12H22O11', 'polar'], ['ethanol', 'C2H5OH', 'polar'], ['ammonia', 'NH3', 'polar'], ['vinegar (acetic acid)', 'CH3COOH', 'polar'],
    ['vegetable oil', '', 'nonpolar'], ['iodine', 'I2', 'nonpolar'], ['candle wax', '', 'nonpolar'], ['gasoline', '', 'nonpolar'], ['methane', 'CH4', 'nonpolar'], ['butter', '', 'nonpolar']
  ];
  var SOLV = [['water', 'polar'], ['hexane', 'nonpolar'], ['cooking oil', 'nonpolar']];
  function likeProb(s, v) {
    s = s || C.pick(SOL); v = v || (Math.random() < 0.65 ? SOLV[0] : /oil|butter/.test(s[0]) ? SOLV[1] : C.pick(SOLV.slice(1)));
    var sp = s[2] === 'nonpolar' ? 'nonpolar' : 'polar', dis = sp === v[1];
    var nm = s[0] + (s[1] ? ' (' + C.fmt(s[1]) + ')' : '');
    return {
      intro: '<p class="given-line">Will <b>' + nm + '</b> dissolve in <b>' + v[0] + '</b>?</p>',
      steps: [
        { type: 'choice', label: 'Solute:', q: 'Is ' + s[0] + ' ionic, polar or nonpolar?', cols: 3,
          opts: C.opts(s[2] === 'ionic' ? 'Ionic' : s[2] === 'polar' ? 'Polar' : 'Nonpolar', ['Ionic', 'Polar', 'Nonpolar'].filter(function (x) { return x.toLowerCase() !== s[2]; }).map(function (x) {
            return { h: x, fb: s[2] === 'ionic' ? 'It is a metal with a nonmetal: ionic.' : s[2] === 'polar' ? 'Its molecules have polar bonds that don’t cancel (often O–H or N–H).' : 'Oils, fats, waxes and fuels are mostly C and H: nonpolar.' }; })),
          hint: 'Metal + nonmetal → ionic. Molecules with O–H or N–H → usually polar. Oils, fats, waxes, fuels (mostly C and H) → nonpolar.',
          why: s[2] === 'ionic' ? 'A metal and a nonmetal: <b>ionic</b>. Ionic compounds act like polar ones here: water pulls the ions apart.' : s[2] === 'polar' ? '<b>Polar</b>.' : '<b>Nonpolar</b>: mostly carbon and hydrogen.' },
        { type: 'choice', label: 'Solvent:', q: 'Is ' + v[0] + ' polar or nonpolar?', cols: 2,
          opts: C.opts(v[1] === 'polar' ? 'Polar' : 'Nonpolar', [{ h: v[1] === 'polar' ? 'Nonpolar' : 'Polar', fb: v[1] === 'polar' ? 'Water is bent with polar O–H bonds: very polar.' : 'Hexane and oils are only C and H: nonpolar.' }]),
          hint: 'Water is polar. Hexane and oils are nonpolar.', why: v[0] + ' is <b>' + v[1] + '</b>.' },
        { type: 'choice', label: 'Dissolve?', q: 'So, will it dissolve?', cols: 2,
          opts: C.opts(dis ? 'Yes, it dissolves' : 'No, it won’t dissolve', [{ h: dis ? 'No, it won’t dissolve' : 'Yes, it dissolves', fb: '“Like dissolves like.” Do they match?' }]),
          hint: '“Like dissolves like”: polar (and ionic) dissolve in polar; nonpolar dissolves in nonpolar.',
          why: dis ? 'They match, so it <b>dissolves</b>. Like dissolves like.' : 'They don’t match, so it <b>won’t dissolve</b> (like oil and water).' }
      ],
      done: '<div class="final">' + s[0] + ' in ' + v[0] + ': ' + (dis ? 'dissolves' : 'doesn’t dissolve') + '</div>'
    };
  }
  /* ---------- electrolytes ---------- */
  var EL = [
    ['NaCl', 'table salt', 'strong', 'ionic'], ['KNO3', 'potassium nitrate', 'strong', 'ionic'], ['CaCl2', 'calcium chloride', 'strong', 'ionic'], ['NaOH', 'sodium hydroxide', 'strong', 'ionic'],
    ['MgSO4', 'magnesium sulfate (Epsom salt)', 'strong', 'ionic'], ['HCl', 'hydrochloric acid', 'strong', 'acid'], ['HNO3', 'nitric acid', 'strong', 'acid'],
    ['CH3COOH', 'acetic acid (vinegar)', 'weak', 'acid'], ['NH3', 'ammonia', 'weak', 'base'],
    ['C12H22O11', 'sugar (sucrose)', 'non', 'molecular'], ['C2H5OH', 'ethanol', 'non', 'molecular'], ['C6H12O6', 'glucose', 'non', 'molecular'], ['CH3OH', 'methanol', 'non', 'molecular']
  ];
  var ELN = { strong: 'Strong electrolyte', weak: 'Weak electrolyte', non: 'Nonelectrolyte' };
  function bulb(k) {
    var glow = k === 'strong' ? 1 : k === 'weak' ? 0.4 : 0, fill = k === 'non' ? '#3a3f66' : '#f5c537';
    return '<svg viewBox="0 0 160 170" width="160" height="170" role="img" aria-label="conductivity tester: ' + (k === 'strong' ? 'bright' : k === 'weak' ? 'dim' : 'off') + '">' +
      (glow ? '<circle cx="80" cy="42" r="' + (26 + 18 * glow) + '" fill="#f5c537" opacity="' + (0.18 + 0.25 * glow) + '"/>' : '') +
      '<path d="M80 12 a26 26 0 0 1 16 46 v10 h-32 v-10 a26 26 0 0 1 16 -46z" fill="' + fill + '" opacity="' + (k === 'weak' ? 0.65 : 1) + '" stroke="#a4aaca" stroke-width="2"/>' +
      '<rect x="66" y="68" width="28" height="10" rx="2" fill="#a4aaca"/>' +
      '<path d="M68 78 V108 M92 78 V108" stroke="#a4aaca" stroke-width="3"/>' +
      '<path d="M40 98 h80 v56 a6 6 0 0 1 -6 6 h-68 a6 6 0 0 1 -6 -6z" fill="rgba(74,176,245,.25)" stroke="#a4aaca" stroke-width="2"/>' +
      '<rect x="40" y="112" width="80" height="48" fill="rgba(74,176,245,.35)"/></svg>';
  }
  function elProb(x) {
    x = x || C.pick(EL);
    var k = x[2];
    var ions = k === 'strong' ? 'All of it breaks apart into ions' : k === 'weak' ? 'Only a little of it breaks into ions' : 'It stays as whole molecules (no ions)';
    return {
      intro: '<p class="given-line"><b>' + C.fmt(x[0]) + '</b> (' + x[1] + ') is dissolved in water. Is it an electrolyte?</p>',
      steps: [
        { type: 'choice', label: 'What is it?', q: 'What kind of substance is ' + C.fmt(x[0]) + '?', cols: 2,
          opts: C.opts(x[3] === 'ionic' ? 'Ionic compound' : x[3] === 'acid' ? 'An acid' : x[3] === 'base' ? 'A base' : 'Molecular (covalent), not an acid', ['Ionic compound', 'An acid', 'Molecular (covalent), not an acid'].filter(function (o) {
            return o !== (x[3] === 'ionic' ? 'Ionic compound' : x[3] === 'acid' ? 'An acid' : 'Molecular (covalent), not an acid'); }).map(function (o) { return { h: o, fb: 'Metal + nonmetal = ionic. A formula starting with H (or ending in COOH) is usually an acid. Sugars and alcohols are molecular.' }; })),
          hint: 'Metal + nonmetal → ionic. Formula starts with H (HCl, HNO₃) or has COOH → acid. Sugars and alcohols → molecular.',
          why: x[3] === 'ionic' ? 'Ionic: a metal with a nonmetal (or polyatomic ion).' : x[3] === 'acid' ? 'An acid.' : x[3] === 'base' ? 'Ammonia is a base.' : 'Molecular: a sugar or alcohol.' },
        { type: 'choice', label: 'In water:', q: 'What happens to it in water?', cols: 1,
          opts: C.opts(ions, ['All of it breaks apart into ions', 'Only a little of it breaks into ions', 'It stays as whole molecules (no ions)'].filter(function (o) { return o !== ions; }).map(function (o) {
            return { h: o, fb: 'Soluble ionic compounds and strong acids break apart completely. Weak acids and ammonia only a little. Sugars and alcohols not at all.' }; })),
          hint: 'Soluble ionic compounds and strong acids (HCl, HNO₃, H₂SO₄): all ions. Weak acids (vinegar) and ammonia: a few ions. Sugars and alcohols: no ions.',
          why: ions + '.' },
        { type: 'choice', label: 'Electrolyte?', q: 'The tester’s bulb lights only when ions carry the electricity. What is ' + C.fmt(x[0]) + '?', cols: 1, art: '<div class="art center">' + bulb(k) + '</div>',
          opts: C.opts(ELN[k], Object.keys(ELN).filter(function (o) { return o !== k; }).map(function (o) { return { h: ELN[o], fb: 'More ions → brighter bulb. Lots of ions = strong; a few = weak; none = nonelectrolyte.' }; })),
          hint: 'Bright bulb: lots of ions (strong). Dim: a few ions (weak). Off: no ions (nonelectrolyte).',
          why: '<b>' + ELN[k] + '</b>: the bulb is ' + (k === 'strong' ? 'bright' : k === 'weak' ? 'dim' : 'off') + '.' }
      ],
      done: '<div class="final">' + C.fmt(x[0]) + ': ' + ELN[k] + '</div>'
    };
  }
  /* ---------- dissolving faster ---------- */
  var FAST = [
    ['stir it', 'not stir it', 'Stirring brings fresh solvent to the solute.'],
    ['use hot water', 'use cold water', 'Hotter particles move faster and hit the solute more (for solids).'],
    ['crush it into powder', 'leave it as one big lump', 'Smaller pieces have more surface area touching the solvent.'],
    ['use a sugar packet (granules)', 'use a sugar cube', 'Granules have more surface area than a cube.'],
    ['shake the jar', 'let the jar sit', 'Shaking is like stirring: it mixes in fresh solvent.']
  ];
  function fastProb(x) {
    x = x || C.pick(FAST);
    return {
      intro: '<p class="given-line">You want a solid to dissolve <b>faster</b>.</p>',
      steps: [{ type: 'choice', label: 'Faster:', q: 'Which will make it dissolve faster?', cols: 2,
        opts: C.opts('You ' + x[0], [{ h: 'You ' + x[1], fb: 'Think about what brings more solvent in contact with the solid, or makes particles move faster.' }]),
        hint: 'Three ways to speed it up: stir (or shake), heat it, or make the pieces smaller (more surface area).', why: x[2] }],
      done: '<div class="final">Faster: ' + x[0] + '</div><p class="labnote">These change how <b>fast</b> it dissolves. Only temperature changes how <b>much</b> can dissolve.</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-solbasics', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return ssProb(SS[0]); }, function () { return likeProb(SOL[0], SOLV[0]); }, function () { return likeProb(SOL[8], SOLV[0]); }, function () { return elProb(EL[0]); }, function () { return elProb(EL[7]); }, function () { return elProb(EL[9]); }];
  C.ACT_SOLBASICS = {
    id: 'solbasics', title: 'Solution Basics', icon: '🥤', unit: [6],
    blurb: 'Solute or solvent, like dissolves like, and strong, weak or nonelectrolytes.',
    top: '<div class="chips" id="sbMode">' + [['mix', 'Mixed'], ['ss', 'Solute & solvent'], ['like', 'Like dissolves like'], ['el', 'Electrolytes'], ['fast', 'Dissolve faster']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['ss', 'like', 'like', 'el', 'el', 'fast']) : mode; return m === 'ss' ? ssProb() : m === 'like' ? likeProb() : m === 'el' ? elProb() : fastProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#sbMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_SOLBASICS.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: solutions</summary><ul>' +
      '<li><b>Solute</b>: what gets dissolved (less of it). <b>Solvent</b>: what does the dissolving (more of it). Water is the “universal solvent.”</li>' +
      '<li><b>Like dissolves like</b>: polar and ionic dissolve in polar (water). Nonpolar dissolves in nonpolar (oil, hexane).</li>' +
      '<li><b>Electrolytes</b> make ions in water and conduct electricity. Strong: soluble ionic compounds and strong acids. Weak: weak acids (vinegar), ammonia. Non: sugars, alcohols.</li>' +
      '<li>Dissolve <b>faster</b>: stir, heat, smaller pieces.</li></ul></details>'
  };
})();
