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
  /* inside the tester: + ions drift to the − wire and − ions to the + wire (that moving charge IS the current);
     molecules just wander and carry nothing. Strong = many ions, weak = a few, non = none. */
  function elParts(k) {
    var o = '', nI = k === 'strong' ? 8 : k === 'weak' ? 2 : 0, nM = k === 'strong' ? 0 : k === 'weak' ? 5 : 7, i;
    for (i = 0; i < nI; i++) { var pos = i % 2 === 0, x = 46 + (i * 23) % 68, y = 120 + (i * 13) % 34;
      o += '<g class="wp" data-c="' + x + ',' + y + '" data-m="d" data-dir="' + (pos ? -1 : 1) + '" data-sp="16" data-b="44,116,118,154"><circle cx="' + x + '" cy="' + y + '" r="5" fill="' + (pos ? '#dc2626' : '#2563eb') + '"/><text x="' + x + '" y="' + (y + 3.5) + '" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">' + (pos ? '+' : '−') + '</text></g>'; }
    for (i = 0; i < nM; i++) { var mx = 48 + (i * 17) % 64, my = 122 + (i * 11) % 30;
      o += '<g class="wp" data-c="' + mx + ',' + my + '" data-m="w" data-sp="10" data-b="46,114,120,154"><circle cx="' + mx + '" cy="' + my + '" r="5" fill="#a685f2" stroke="#fff6"/></g>'; }
    return '<g class="wander-in">' + o + '</g>';
  }
  function bulb(k) {
    var glow = k === 'strong' ? 1 : k === 'weak' ? 0.4 : 0, fill = k === 'non' ? '#3a3f66' : '#f5c537';
    return '<svg class="wander" viewBox="0 0 160 170" width="160" height="170" role="img" aria-label="conductivity tester: ' + (k === 'strong' ? 'bright' : k === 'weak' ? 'dim' : 'off') + '">' +
      (glow ? '<circle cx="80" cy="42" r="' + (26 + 18 * glow) + '" fill="#f5c537" opacity="' + (0.18 + 0.25 * glow) + '"/>' : '') +
      '<path d="M80 12 a26 26 0 0 1 16 46 v10 h-32 v-10 a26 26 0 0 1 16 -46z" fill="' + fill + '" opacity="' + (k === 'weak' ? 0.65 : 1) + '" stroke="#a4aaca" stroke-width="2"/>' +
      '<rect x="66" y="68" width="28" height="10" rx="2" fill="#a4aaca"/>' +
      '<path d="M40 98 h80 v56 a6 6 0 0 1 -6 6 h-68 a6 6 0 0 1 -6 -6z" fill="rgba(74,176,245,.25)" stroke="#a4aaca" stroke-width="2"/>' +
      '<rect x="40" y="112" width="80" height="48" fill="rgba(74,176,245,.35)"/>' +
      '<path d="M68 78 V150 M92 78 V150" stroke="#a4aaca" stroke-width="3"/><text x="62" y="148" text-anchor="end" font-size="11" font-weight="900" fill="#2563eb">−</text><text x="98" y="148" font-size="11" font-weight="900" fill="#dc2626">+</text>' +
      elParts(k) + '</svg>';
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

  /* a side-by-side race: the same solid dissolving in two beakers. Particles break off and spread into the water,
     FAST on the left (a big, obvious difference in speed is the whole lesson), slow on the right. 8 s loop. */
  function race(kind, fastLab, slowLab) {
    var D = 8, h = '';
    function one(x0, fast) {
      var o = '', i, seed = fast ? 7 : 13, T = 'dur="' + D + 's" repeatCount="indefinite"';
      function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
      var hot = kind === 'hot' && fast, cold = kind === 'hot' && !fast;
      var body = '<rect x="' + (x0 + 16) + '" y="58" width="98" height="92" fill="' + (hot ? 'rgba(242,102,139,.22)' : cold ? 'rgba(96,165,250,.3)' : 'rgba(74,176,245,.22)') + '"/>' +
        '<path d="M' + (x0 + 14) + ' 34 V146 a6 6 0 0 0 6 6 H' + (x0 + 110) + ' a6 6 0 0 0 6 -6 V34" fill="none" stroke="#a4aaca" stroke-width="3"/>';
      var grains = kind === 'crush' || kind === 'gran';
      for (i = 0; i < 12; i++) {
        var sx = grains && fast ? x0 + 24 + i * 7.5 : x0 + 48 + (i % 4) * 8, sy = grains && fast ? 141 - (i % 2) * 3 : 122 + Math.floor(i / 4) * 8;
        var tx = x0 + 24 + rnd() * 80, ty = 64 + rnd() * 72;
        /* FAST: every piece is gone in about 1.5 s. slow: only 3 pieces drift off, lazily, in the whole 8 s */
        if (!fast && i >= 3) { o += '<rect x="' + sx + '" y="' + sy + '" width="6" height="6" rx="1" fill="#f1f5f9"/>'; continue; }
        var t0 = fast ? 0.2 + i * 0.07 : 1.5 + i * 1.9, tr = fast ? 0.5 : 2.6;
        var a = (t0 / D).toFixed(3), b = Math.min(0.9, (t0 + tr) / D).toFixed(3);
        o += '<rect width="6" height="6" rx="1" fill="#f1f5f9"><animate attributeName="x" values="' + sx + ';' + sx + ';' + tx.toFixed(1) + ';' + tx.toFixed(1) + '" keyTimes="0;' + a + ';' + b + ';1" ' + T + '/>' +
          '<animate attributeName="y" values="' + sy + ';' + sy + ';' + ty.toFixed(1) + ';' + ty.toFixed(1) + '" keyTimes="0;' + a + ';' + b + ';1" ' + T + '/>' +
          '<animate attributeName="opacity" values="1;1;' + (0.55) + ';0" keyTimes="0;' + b + ';.94;1" ' + T + '/></rect>';
      }
      o += fast ? '<text x="' + (x0 + 65) + '" y="13" text-anchor="middle" font-size="12" font-weight="800" fill="#3ecf8e" opacity="0">✓ dissolved!<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.22;.25;.94;1" ' + T + '/></text>'
        : '<text x="' + (x0 + 65) + '" y="13" text-anchor="middle" font-size="11" font-weight="700" fill="#a4aaca" opacity="0">still going…<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.22;.25;.94;1" ' + T + '/></text>';
      if (kind === 'stir' && fast) o += '<line x1="' + (x0 + 65) + '" y1="22" x2="' + (x0 + 65) + '" y2="136" stroke="#c7cbe6" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="-14 ' + (x0 + 65) + ' 22;14 ' + (x0 + 65) + ' 22;-14 ' + (x0 + 65) + ' 22" dur=".7s" repeatCount="indefinite"/></line>';
      if (kind === 'hot') o += fast ? '<text x="' + (x0 + 65) + '" y="168" text-anchor="middle" font-size="16">🔥</text>' : '<text x="' + (x0 + 65) + '" y="168" text-anchor="middle" font-size="15">❄️</text>';
      var g = '<g>' + body + o + '</g>';
      if (kind === 'shake' && fast) g = '<g>' + body + o + '<animateTransform attributeName="transform" type="translate" values="-4 0;4 0;-4 0" dur=".18s" repeatCount="indefinite"/></g>';
      return g + '<text x="' + (x0 + 65) + '" y="' + (kind === 'hot' ? 186 : 172) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + (fast ? '#3ecf8e' : '#a4aaca') + '">' + (fast ? 'FAST: ' : 'slow: ') + (fast ? fastLab : slowLab) + '</text>';
    }
    h = one(0, true) + one(140, false);
    return '<figure class="cylfig" style="margin:0"><svg viewBox="0 0 270 ' + (kind === 'hot' ? 192 : 178) + '" width="270" style="max-width:100%" role="img" aria-label="the same solid dissolving fast on the left and slow on the right">' + h + '</svg><figcaption style="max-width:270px">Watch the white solid break up and spread into the water.</figcaption></figure>';
  }
  function fastProb(x) {
    x = x || C.pick(FAST);
    var kind = ['stir', 'hot', 'crush', 'gran', 'shake'][FAST.indexOf(x)];
    var pic = race(kind, { stir: 'stirred', hot: 'hot water', crush: 'powder', gran: 'granules', shake: 'shaken' }[kind], { stir: 'not stirred', hot: 'cold water', crush: 'one lump', gran: 'sugar cube', shake: 'sitting still' }[kind]);
    return {
      intro: '<p class="given-line">You want a solid to dissolve <b>faster</b>.</p>',
      steps: [{ type: 'choice', label: 'Faster:', q: 'Which will make it dissolve faster?', cols: 2,
        opts: C.opts('You ' + x[0], [{ h: 'You ' + x[1], fb: 'Think about what brings more solvent in contact with the solid, or makes particles move faster.' }]),
        hint: 'Three ways to speed it up: stir (or shake), heat it, or make the pieces smaller (more surface area).', why: x[2] + '<div class="art center">' + pic + '</div>' }],
      done: '<div class="art center">' + pic + '</div><div class="final">Faster: ' + x[0] + '</div><p class="labnote">These change how <b>fast</b> it dissolves. For a solid, only temperature changes how <b>much</b> can dissolve. (For a gas, pressure matters too.)</p>'
    };
  }
  /* ---------- the dissolving equation, with a particle picture ---------- */
  var DIS = [['Na', 'Cl'], ['K', 'Br'], ['Ca', 'Cl'], ['Mg', 'Cl'], ['K', 'NO3'], ['Na', 'SO4'], ['Mg', 'SO4'], ['Al', 'Cl'], ['K', 'CO3'], ['Ca', 'NO3'], ['Li', 'Cl'], ['NH4', 'Cl'], ['Ba', 'OH'], ['K', 'PO4'], ['MOL', 'C12H22O11'], ['MOL', 'C6H12O6']]; /* solids only: ethanol is a liquid, not (s) */
  function ionH(s) { return C.fmt(s) + '<sup>' + C.chargeTxt(C.ION[s]) + '</sup>'; }
  function beaker(parts, label) {
    var h = '', n = parts.length, cols = Math.ceil(Math.sqrt(n * 1.6)), k = 0;
    if (n && parts[0].t === 'pair') cols = Math.min(cols, 3);
    function rnd() { k++; var v = Math.sin(k * 91.7 + n * 7.3) * 9137.1; return v - Math.floor(v); }
    parts.forEach(function (pt, i) {
      var cx = 26 + (i % cols + 0.5) * (118 / cols) + (pt.t === 'pair' ? 0 : (rnd() - 0.5) * 8), cy = 50 + (Math.floor(i / cols) + 0.5) * (72 / Math.ceil(n / cols)) + (rnd() - 0.5) * 8;
      if (pt.bottom) { cx = 36 + (i % 5) * 21 + (Math.floor(i / 5) % 2) * 10; cy = 117 - Math.floor(i / 5) * 17; }
      /* a dissolved particle wanders through the water; a solid on the bottom only jiggles in place */
      h += '<g class="wp" data-c="' + cx.toFixed(1) + ',' + cy.toFixed(1) + '" data-m="' + (pt.bottom ? 'v' : 'w') + '" data-sp="' + (pt.t === 'pair' ? 14 : 17) + '"' + (pt.t === 'pair' ? ' data-b="40,130,52,118"' : '') + '>';
      if (pt.t === 'm') h += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="10" fill="#a685f2" stroke="#fff6" stroke-width="1.5"/>';
      else if (pt.t === 'pair') h += '<circle cx="' + (cx - 6).toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="7.5" fill="#dc2626"/><circle cx="' + (cx + 6).toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="7.5" fill="#2563eb"/>';
      else h += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (pt.t === '+' ? 9 : 10) + '" fill="' + (pt.t === '+' ? '#dc2626' : '#2563eb') + '"/><text x="' + cx.toFixed(1) + '" y="' + (cy + 4).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#fff">' + (pt.t === '+' ? '+' : '−') + '</text>';
      h += '</g>';
    });
    return '<figure class="cylfig"><svg class="wander" data-b="30,140,48,120" viewBox="0 0 170 140" width="158" height="130" role="img" aria-label="particles in a beaker of water">' +
      '<rect x="18" y="38" width="134" height="92" fill="rgba(74,176,245,.18)"/><path d="M14 14 V126 a6 6 0 0 0 6 6 H150 a6 6 0 0 0 6 -6 V14" fill="none" stroke="#a4aaca" stroke-width="3"/>' + h + '</svg><figcaption>' + label + '</figcaption></figure>';
  }
  function rep(t, m) { var a = []; for (var i = 0; i < m; i++) a.push({ t: t }); return a; }
  function disProb(x) {
    x = x || C.pick(DIS);
    var mol = x[0] === 'MOL', f, nc, na, units = mol ? 4 : 2;
    if (mol) f = x[1]; else { var c = C.counts(x[0], x[1]); nc = c[0]; na = c[1]; f = C.formulaOf(x[0], nc, x[1], na); if (nc + na > 4) units = 1; if (nc + na === 2) units = 3; }
    var right, wrongPics, rightPic, steps = [], eqR, eqW;
    if (mol) {
      rightPic = beaker(rep('m', units), '');
      wrongPics = [beaker(rep('+', 2).concat(rep('-', 2)), ''), beaker(rep('m', units).map(function (p) { p.bottom = true; return p; }), '')];
      eqR = C.fmt(f) + '(s) → ' + C.fmt(f) + '(aq)';
      eqW = [[C.fmt(f) + '(s) → ' + C.fmt(f) + '<sup>+</sup>(aq) + OH<sup>−</sup>(aq)', 'It is a molecular (covalent) compound. It makes no ions.'], [C.fmt(f) + '(aq) → ' + C.fmt(f) + '(s)', 'Dissolving starts with the solid and ends dissolved (aq).']];
    } else {
      var parts = []; for (var u = 0; u < units; u++) parts = parts.concat(rep('+', nc), rep('-', na));
      rightPic = beaker(parts, '');
      var pairs = []; for (var v = 0; v < Math.max(nc, na) * units; v++) pairs.push({ t: 'pair' });
      var wrongRatio = []; for (var w = 0; w < units; w++) wrongRatio = wrongRatio.concat(rep('+', 1), rep('-', 1));
      wrongPics = [beaker(pairs, ''), nc === na ? beaker(parts.map(function (p) { return { t: p.t, bottom: true }; }), '') : beaker(wrongRatio, '')];
      var co = function (n) { return n > 1 ? n + ' ' : ''; };
      eqR = C.fmt(f) + '(s) → ' + co(nc) + ionH(x[0]) + '(aq) + ' + co(na) + ionH(x[1]) + '(aq)';
      var noCh = C.fmt(f) + '(s) → ' + co(nc) + C.fmt(x[0]) + '(aq) + ' + co(na) + C.fmt(x[1]) + '(aq)';
      var w2 = na > 1 && !C.POLY[x[1]] ? [C.fmt(f) + '(s) → ' + co(nc) + ionH(x[0]) + '(aq) + ' + C.fmt(x[1] + na) + '<sup>' + C.chargeTxt(C.ION[x[1]] * na) + '</sup>(aq)', 'The ' + x[1] + ' come off as separate ions, each ' + C.chargeTxt(C.ION[x[1]]) + ': ' + na + ' ' + ionH(x[1]) + '.'] :
        C.POLY[x[1]] ? [C.fmt(f) + '(s) → ' + co(nc) + ionH(x[0]) + '(aq) + ' + C.parseFormula(x[1]).order.map(function (e) { return co(C.parseFormula(x[1]).atoms[e] * na) + e + '(aq)'; }).join(' + '), 'A polyatomic ion like ' + ionH(x[1]) + ' stays together as one ion.'] :
        [C.fmt(f) + '(s) → ' + co(nc) + C.fmt(x[0]) + '<sup>' + C.chargeTxt(-C.ION[x[0]]) + '</sup>(aq) + ' + co(na) + C.fmt(x[1]) + '<sup>' + C.chargeTxt(-C.ION[x[1]]) + '</sup>(aq)', 'The metal (or NH₄) is the + ion; the nonmetal part is the − ion.'];
      eqW = [[noCh, 'The pieces are IONS: write their charges.'], w2];
      steps.push({ type: 'num', label: 'Ions from one:', q: 'One ' + C.fmt(f) + ' breaks into how many ions in all?', ans: nc + na,
        hint: C.fmt(f) + ' has ' + nc + ' ' + C.fmt(x[0]) + ' and ' + na + ' ' + C.fmt(x[1]) + (C.POLY[x[1]] ? ' (a polyatomic ion counts as ONE ion)' : '') + '. Add them.', why: nc + ' ' + ionH(x[0]) + ' + ' + na + ' ' + ionH(x[1]) + ' = <b>' + (nc + na) + ' ions</b>' });
    }
    steps.unshift({ type: 'choice', label: 'What forms:', q: 'When ' + C.fmt(f) + ' dissolves in water, what particles spread out?', cols: 1,
      opts: C.opts(mol ? 'Whole ' + C.fmt(f) + ' molecules (no ions)' : ionH(x[0]) + ' and ' + ionH(x[1]) + ' ions', [
        { h: mol ? 'Positive and negative ions' : 'Whole ' + C.fmt(f) + ' molecules (no ions)', fb: mol ? 'It is molecular (made of nonmetals). Molecules spread out but stay whole.' : 'It is ionic (metal + nonmetal, or NH₄⁺). The ions come apart in water.' },
        { h: 'Single neutral atoms', fb: 'Dissolving does not break things into atoms. Ionic compounds give ions; molecular ones stay as molecules.' }]),
      hint: 'Ionic (metal + nonmetal, or a polyatomic ion) → it breaks into its ions. Molecular (only nonmetals) → the molecules spread out but stay whole.',
      why: mol ? C.fmt(f) + ' is molecular: the <b>molecules stay whole</b> (a nonelectrolyte).' : C.fmt(f) + ' is ionic: it splits into <b>' + ionH(x[0]) + ' and ' + ionH(x[1]) + '</b> ions.' });
    steps.push({ type: 'choice', label: 'Dissolving equation:', q: 'Which is the <b>dissolving equation</b>?', cols: 1,
      opts: C.opts(eqR, eqW.map(function (w) { return { h: w[0], fb: w[1] }; })),
      hint: mol ? 'Molecular: (s) on the left, the same formula (aq) on the right.' : 'Solid on the left. On the right: each ion with its charge, (aq), and a coefficient for how many.', why: '<b>' + eqR + '</b>' });
    var order = C.shuffle([0, 1, 2]), pics = [rightPic].concat(wrongPics), L = ['A', 'B', 'C'], ri = order.indexOf(0);
    var row = '<div class="art center"><div class="valrow">' + order.map(function (o, i) { return pics[o].replace('<figcaption></figcaption>', '<figcaption>' + L[i] + '</figcaption>'); }).join('') + '</div></div>';
    steps.push({ type: 'choice', label: 'Particle picture:', q: 'Which beaker shows ' + C.fmt(f) + ' dissolved in water?', cols: 3, art: row,
      opts: C.opts(L[ri], L.filter(function (l, i) { return i !== ri; }).map(function (l) { return { h: l, fb: mol ? 'Molecular: whole molecules (purple), spread through the water, no + or −.' : 'Look for separate + and − ions spread out, in a ' + nc + ' to ' + na + ' ratio, not stuck together or sitting on the bottom.' }; })),
      hint: mol ? 'Molecules spread out evenly and stay whole. No charges.' : 'Separate ions, spread out, not touching, and ' + nc + ' red + for every ' + na + ' blue −.', why: '<b>' + L[ri] + '</b>' });
    return {
      intro: '<p class="given-line">' + C.fmt(f) + ' dissolves in water. What happens to the particles?</p>',
      steps: steps,
      done: '<div class="art center">' + rightPic.replace('<figcaption></figcaption>', '<figcaption>' + C.fmt(f) + '(aq)</figcaption>') + '</div><div class="final eqbig">' + eqR + '</div><p class="labnote">' + (mol ? 'No ions → it does not conduct electricity (nonelectrolyte).' : 'Red + and blue − ions spread out → it conducts electricity (electrolyte).') + '</p>'
    };
  }
  /* ---------- chromatography ---------- */
  var DYES = [['red', '#e0203f'], ['blue', '#3d7bff'], ['yellow', '#ffd21a'], ['green', '#3ecf8e'], ['purple', '#9b5cff'], ['orange', '#ff7a1f']];
  /* lanes: [{label, spots:[[colorIndex, height 0-1]]}], front 0-1 */
  var paperN = 0;
  function paper(lanes, cm) {
    var pid = 'pp' + (++paperN), go = 'begin="0s;' + pid + '.click"', D = 3;
    var W = Math.max(cm ? 260 : 200, 70 * lanes.length + 50), H = 230, base = 200, top = 30, h = '';
    h += '<rect x="20" y="10" width="' + (W - 30) + '" height="210" rx="4" fill="#f4f1e8"/>';
    h += '<rect x="20" y="' + top + '" width="' + (W - 30) + '" height="' + (base + 18 - top) + '" fill="#9cc4ff" opacity=".28"><animate attributeName="y" from="' + (base + 18) + '" to="' + top + '" dur="' + D + 's" ' + go + ' fill="freeze"/><animate attributeName="height" from="0" to="' + (base + 18 - top) + '" dur="' + D + 's" ' + go + ' fill="freeze"/></rect>';
    h += '<line x1="20" y1="' + top + '" x2="' + (W - 10) + '" y2="' + top + '" stroke="#3d7bff" stroke-width="2" stroke-dasharray="6 4"><animate attributeName="y1" from="' + (base + 18) + '" to="' + top + '" dur="' + D + 's" ' + go + ' fill="freeze"/><animate attributeName="y2" from="' + (base + 18) + '" to="' + top + '" dur="' + D + 's" ' + go + ' fill="freeze"/></line><text x="' + (W - 12) + '" y="' + (top - 5) + '" text-anchor="end" font-size="10" fill="#2a3a7a">solvent front</text>';
    h += '<line x1="20" y1="' + base + '" x2="' + (W - 10) + '" y2="' + base + '" stroke="#555" stroke-width="1.5"/><text x="' + (W - 12) + '" y="' + (base + 13) + '" text-anchor="end" font-size="10" fill="#444">pencil line (start)</text>';
    lanes.forEach(function (L, i) {
      var x = 55 + i * 70;
      L.spots.forEach(function (sp) { var y = base - sp[1] * (base - top); h += '<ellipse cx="' + x + '" cy="' + y.toFixed(1) + '" rx="11" ry="8" fill="' + DYES[sp[0]][1] + '" opacity=".9"><animate attributeName="cy" from="' + base + '" to="' + y.toFixed(1) + '" dur="' + D + 's" ' + go + ' fill="freeze"/></ellipse>'; });
      h += '<circle cx="' + x + '" cy="' + base + '" r="2.5" fill="#555"/><text x="' + x + '" y="' + (H - 0) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#eef0fa">' + L.label + '</text>';
    });
    if (cm) {
      var sy = base - cm[0] / cm[1] * (base - top), ax = 120, bx = 175;
      h += '<defs><marker id="chA" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8z" fill="#7a3fd1"/></marker></defs>';
      h += '<line x1="' + ax + '" y1="' + (base - 3) + '" x2="' + ax + '" y2="' + (sy + 3) + '" stroke="#7a3fd1" stroke-width="2.5" marker-start="url(#chA)" marker-end="url(#chA)"/><text x="' + (ax + 6) + '" y="' + ((base + sy) / 2 + 4) + '" font-size="13" font-weight="800" fill="#7a3fd1">' + cm[0] + ' cm</text>';
      h += '<line x1="' + bx + '" y1="' + (base - 3) + '" x2="' + bx + '" y2="' + (top + 3) + '" stroke="#2a3a7a" stroke-width="2.5" marker-start="url(#chA)" marker-end="url(#chA)"/><text x="' + (bx + 6) + '" y="' + ((base + top) / 2 + 4) + '" font-size="13" font-weight="800" fill="#2a3a7a">' + cm[1] + ' cm</text>';
    }
    return '<svg id="' + pid + '" viewBox="0 0 ' + W + ' ' + (H + 6) + '" width="' + W + '" height="' + (H + 6) + '" style="max-width:100%;cursor:pointer" role="img" aria-label="paper chromatography (tap to watch it again)">' + h + '</svg><p class="labnote" style="text-align:center;margin:2px 0 0">Tap the paper to watch it run again.</p>';
  }
  var CHQ = [
    ['Why is the starting line drawn in PENCIL, not pen?', 'Pencil (graphite) won’t dissolve and run up the paper with the solvent', [['Pencil is easier to erase', 'The real reason: ink is a mixture of dyes, so a pen line would separate and run too.'], ['Pen would tear the paper', 'The real reason: pen ink would dissolve and move with the solvent.']]],
    ['Why must the solvent start BELOW the spots?', 'Otherwise the spots dissolve into the solvent pool instead of moving up the paper', [['So the solvent moves faster', 'If the spots sit IN the solvent, they wash out into the beaker.'], ['It doesn’t matter where the solvent is', 'It matters: spots under the solvent dissolve away into the pool.']]],
    ['A dye travels FARTHEST up the paper. Why?', 'It dissolves best in the solvent and sticks to the paper the least', [['It is the heaviest dye', 'It’s about attraction: more attracted to the solvent, less to the paper → travels farther.'], ['It was put on the paper first', 'All the spots start together on the pencil line.']]],
    ['An ink makes ONE spot that doesn’t split. What does that tell you?', 'It is probably a single dye (a pure substance in that solvent)', [['It is a mixture of many dyes', 'A mixture would split into more than one spot.'], ['The experiment didn’t work', 'One spot is a real result: likely just one dye.']]],
    ['What does chromatography separate?', 'The parts of a mixture, by how well each one dissolves and moves with the solvent', [['The atoms inside a compound', 'Chromatography is a PHYSICAL separation: it can’t break bonds.'], ['Solids from liquids', 'That’s filtration. Chromatography separates dissolved parts (like ink dyes).']]]
  ];
  function chromProb() {
    var r = Math.random();
    if (r < 0.4) {
      var dyes = C.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 4), hts = C.shuffle([0.22, 0.4, 0.58, 0.78]), inX = C.shuffle([0, 1, 2, 3]).slice(0, 2).sort();
      var lanes = [{ label: 'X', spots: inX.map(function (i) { return [dyes[i], hts[i]]; }) }].concat(dyes.map(function (d, i) { return { label: 'ABCD'[i], spots: [[d, hts[i]]] }; }));
      var right = 'ABCD'[inX[0]] + ' and ' + 'ABCD'[inX[1]], far = hts.indexOf(Math.max.apply(null, hts));
      var pairs = []; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) pairs.push('ABCD'[i] + ' and ' + 'ABCD'[j]);
      return {
        intro: '<p class="given-line">Ink <b>X</b> was run next to four pure dyes <b>A–D</b>. Which dyes are in ink X?</p><div class="art center">' + paper(lanes) + '</div>',
        steps: [
          { type: 'choice', label: 'Spots in X:', q: 'How many spots did ink X split into?', cols: 3, opts: C.opts('2', [{ h: '1', fb: 'Count the colored spots in lane X.' }, { h: '3', fb: 'Count the colored spots in lane X.' }]), hint: 'Count the spots above the pencil line in lane X.', why: '<b>2 spots</b>: ink X is a mixture of two dyes.' },
          { type: 'choice', label: 'Which dyes:', q: 'Match each spot in X to a pure dye at the SAME color and height. Which dyes are in X?', cols: 2,
            opts: C.opts(right, C.shuffle(pairs.filter(function (p) { return p !== right; })).slice(0, 3).map(function (p) { return { h: p, fb: 'A match needs the same color AND the same height as the spot in X.' }; })),
            hint: 'Slide across from each spot in X. The pure dye with a spot at the same height and color is in X.', why: 'Ink X has <b>' + right + '</b>.' },
          { type: 'choice', label: 'Farthest:', q: 'Which pure dye is the MOST attracted to the solvent?', cols: 4, opts: C.opts('ABCD'[far], 'ABCD'.split('').filter(function (l, i) { return i !== far; }).map(function (l) { return { h: l, fb: 'More attracted to the solvent → carried farther up the paper.' }; })),
            hint: 'The dye that traveled the farthest up dissolves best in the solvent.', why: '<b>' + 'ABCD'[far] + '</b> traveled the farthest.' }],
        done: '<div class="final">X = ' + right + '</div><p class="labnote">Chromatography is a physical separation: the dyes don’t change, they just travel different distances.</p>'
      };
    }
    if (r < 0.75) {
      var dc = C.pick([0, 1, 2, 3, 4, 5]), D = C.pick([8, 9, 10, 12]), d = Math.round(D * (0.2 + Math.random() * 0.65) * 10) / 10, Rf = d / D;
      return {
        intro: '<p class="given-line">The solvent traveled <b>' + D + ' cm</b> from the pencil line. The ' + DYES[dc][0] + ' spot traveled <b>' + d + ' cm</b>. What is its R<sub>f</sub> value?</p><div class="art center">' + paper([{ label: DYES[dc][0], spots: [[dc, d / D]] }], [d, D]) + '</div>',
        steps: [
          { type: 'num', label: 'R<sub>f</sub>:', q: 'R<sub>f</sub> = distance the spot moved ÷ distance the solvent moved.', ans: Rf, tol: 0.011, hint: d + ' ÷ ' + D + '. Both measured from the pencil line.',
            fb: function (v) { return v > 1 ? 'Upside down: the spot’s distance goes on top. R<sub>f</sub> is always less than 1.' : ''; }, why: d + ' ÷ ' + D + ' = <b>' + Rf.toFixed(2) + '</b>' },
          { type: 'choice', label: 'What it means:', q: 'A bigger R<sub>f</sub> means the dye…', cols: 1, opts: C.opts('Traveled farther: more attracted to the solvent', [{ h: 'Traveled less: more attracted to the paper', fb: 'Bigger R<sub>f</sub> = closer to the solvent front.' }, { h: 'Is a heavier dye', fb: 'R<sub>f</sub> is about attraction to the solvent vs. the paper.' }]),
            hint: 'R<sub>f</sub> near 1 = almost all the way to the solvent front.', why: 'Bigger R<sub>f</sub> = <b>traveled farther</b> with the solvent.' }],
        done: '<div class="final">R<sub>f</sub> = ' + Rf.toFixed(2) + '</div><p class="labnote">R<sub>f</sub> has no units and is always between 0 and 1. The same dye in the same solvent always has the same R<sub>f</sub>.</p>'
      };
    }
    var x = C.pick(CHQ);
    return { intro: '<p class="given-line">' + x[0] + '</p><div class="art center">' + paper([{ label: 'ink', spots: /ONE spot/.test(x[0]) ? [[2, 0.55]] : [[1, 0.3], [0, 0.6], [2, 0.82]] }]) + '</div>',
      steps: [{ type: 'choice', label: 'Chromatography:', q: x[0], cols: 1, opts: C.opts(x[1], x[2].map(function (w) { return { h: w[0], fb: w[1] }; })),
        hint: 'The solvent climbs the paper and carries each dye. Dyes that dissolve better and stick to the paper less go farther.', why: x[1] + '.' }],
      done: '<div class="final">' + x[1] + '</div>' };
  }
  var MODE_KEY = 'aslcool-chem-solbasics', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return ssProb(SS[0]); }, function () { return likeProb(SOL[0], SOLV[0]); }, function () { return likeProb(SOL[8], SOLV[0]); }, function () { return elProb(EL[0]); }, function () { return elProb(EL[7]); }, function () { return elProb(EL[9]); }];
  C.ACT_SOLBASICS = {
    id: 'solbasics', title: 'Solution Basics', icon: '🥤', unit: [9],
    blurb: 'Solute or solvent, like dissolves like, and strong, weak or nonelectrolytes.',
    top: '<div class="chips" id="sbMode">' + [['mix', 'Mixed'], ['ss', 'Solute & solvent'], ['like', 'Like dissolves like'], ['el', 'Electrolytes'], ['dis', 'Dissolving equation'], ['chrom', 'Chromatography'], ['fast', 'Dissolve faster']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['ss', 'like', 'like', 'el', 'el', 'dis', 'dis', 'chrom', 'fast']) : mode; return m === 'ss' ? ssProb() : m === 'like' ? likeProb() : m === 'el' ? elProb() : m === 'dis' ? disProb() : m === 'chrom' ? chromProb() : fastProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#sbMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_SOLBASICS.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: solutions</summary><ul>' +
      '<li><b>Solute</b>: what gets dissolved (less of it). <b>Solvent</b>: what does the dissolving (more of it). Water is the “universal solvent.”</li>' +
      '<li><b>Like dissolves like</b>: polar and ionic dissolve in polar (water). Nonpolar dissolves in nonpolar (oil, hexane).</li>' +
      '<li><b>Electrolytes</b> make ions in water and conduct electricity. Strong: soluble ionic compounds and strong acids. Weak: weak acids (vinegar), ammonia. Non: sugars, alcohols.</li>' +
      '<li><b>Dissolving equation</b>: CaCl₂(s) → Ca²⁺(aq) + 2 Cl⁻(aq). Polyatomic ions stay together. Molecular: C₆H₁₂O₆(s) → C₆H₁₂O₆(aq).</li>' +
      '<li><b>Chromatography</b>: separates a mixture’s dyes. R<sub>f</sub> = spot distance ÷ solvent distance. Farther = more attracted to the solvent.</li>' +
      '<li>Dissolve <b>faster</b>: stir, heat, smaller pieces.</li></ul></details>'
  };
})();
