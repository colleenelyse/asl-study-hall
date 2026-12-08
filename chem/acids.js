/* asl.cool/chem: Acids & Bases (Chem Prep Unit 8.1 and 8.3). Acid or base from properties and formulas, strong vs. weak and
   concentrated vs. dilute (particle pictures), and neutralization: acid + base → salt + water, plus titration (MaVa = MbVb). */
(function () {
  'use strict';
  var C = window.Chem;
  /* ---------- acid or base? ---------- */
  var PROPS = [
    ['Tastes sour (like lemon juice)', 'acid'], ['Tastes bitter (like baking soda)', 'base'], ['Feels slippery (like soap)', 'base'],
    ['Turns blue litmus paper red', 'acid'], ['Turns red litmus paper blue', 'base'], ['pH less than 7', 'acid'], ['pH more than 7', 'base'],
    ['Makes H⁺ (H₃O⁺) ions in water', 'acid'], ['Makes OH⁻ ions in water', 'base'], ['Reacts with metals like zinc to make hydrogen gas', 'acid'],
    ['Turns phenolphthalein pink', 'base'], ['Fizzes with baking soda (makes CO₂)', 'acid']
  ];
  var FORMS = [['HCl', 'acid', 'hydrochloric acid'], ['HNO3', 'acid', 'nitric acid'], ['H2SO4', 'acid', 'sulfuric acid'], ['H3PO4', 'acid', 'phosphoric acid'], ['CH3COOH', 'acid', 'acetic acid (vinegar)'],
    ['HF', 'acid', 'hydrofluoric acid'], ['NaOH', 'base', 'sodium hydroxide'], ['KOH', 'base', 'potassium hydroxide'], ['Ca(OH)2', 'base', 'calcium hydroxide'], ['Mg(OH)2', 'base', 'magnesium hydroxide (milk of magnesia)'], ['NH3', 'base', 'ammonia'], ['Ba(OH)2', 'base', 'barium hydroxide']];
  var NAME = { acid: 'Acid', base: 'Base' };
  function propProb(x) {
    x = x || C.pick(PROPS);
    return { intro: '<p class="given-line">A substance: <b>' + x[0] + '</b>.</p>',
      steps: [{ type: 'choice', label: 'Acid or base?', q: 'Is it an acid or a base?', cols: 2,
        opts: C.opts(NAME[x[1]], [{ h: NAME[x[1] === 'acid' ? 'base' : 'acid'], fb: 'Acids: sour, pH under 7, blue litmus → red, make H⁺. Bases: bitter, slippery, pH over 7, red litmus → blue, make OH⁻.' }]),
        hint: 'Acids: sour, pH &lt; 7, turn blue litmus <b>r</b>ed (“acid = red”), make H⁺, react with metals. Bases: bitter, slippery, pH &gt; 7, turn red litmus <b>b</b>lue (“base = blue”), make OH⁻.',
        why: '<b>' + NAME[x[1]] + '</b>.' }],
      done: '<div class="final">' + x[0] + ' → ' + NAME[x[1]] + '</div>' };
  }
  function formProb(x) {
    x = x || C.pick(FORMS);
    var k = x[1];
    return { intro: '<p class="given-line">Is <b>' + C.fmt(x[0]) + '</b> an acid or a base?</p>',
      steps: [
        { type: 'choice', label: 'The clue:', q: 'What do you notice about the formula?', cols: 1,
          opts: C.opts(x[0] === 'NH3' ? 'It’s ammonia (it takes an H⁺ from water and makes OH⁻)' : x[0] === 'CH3COOH' ? 'It ends in COOH (an acid group)' : k === 'acid' ? 'It starts with H' : 'It ends in OH (hydroxide)',
            ['It starts with H', 'It ends in OH (hydroxide)', 'It ends in COOH (an acid group)'].map(function (h) { return { h: h, fb: 'Look at the very start and end of the formula.' }; })),
          hint: 'Acids usually start with H (HCl, H₂SO₄) or end in COOH. Bases usually end in OH (NaOH). Ammonia, NH₃, is a base too.',
          why: k === 'acid' ? 'That’s the acid pattern.' : 'That’s the base pattern.' },
        { type: 'choice', label: 'Acid or base?', q: 'So ' + C.fmt(x[0]) + ' is…', cols: 2, opts: C.opts(NAME[k], [{ h: NAME[k === 'acid' ? 'base' : 'acid'], fb: 'Starts with H → acid. Ends in OH → base.' }]),
          hint: 'Starts with H (or ends in COOH) → acid. Ends with OH (or is NH₃) → base.', why: C.fmt(x[0]) + ' is ' + x[2] + ': a <b>' + k + '</b>. In water it makes ' + (k === 'acid' ? 'H⁺' : 'OH⁻') + ' ions.' }],
      done: '<div class="final">' + C.fmt(x[0]) + ': ' + NAME[k] + '</div>' };
  }
  /* ---------- strong / weak, concentrated / dilute ---------- */
  /* a beaker of particles: n whole acid molecules (HA) and m broken into H+ and A- */
  function beaker(X, whole, broken) {
    var g = [];
    if (whole) g.push({ f: 'H' + X, n: whole, region: [0.06, 0.08, 0.94, 0.94], px: 26 });
    if (broken) { g.push({ f: 'H', n: broken, region: [0.06, 0.08, 0.94, 0.94], px: 14 }); g.push({ f: X, n: broken, region: [0.06, 0.08, 0.94, 0.94], px: 18 }); }
    return C.particleBox ? C.particleBox(g) : '';
  }
  var SW = [
    { s: 'strong', c: 'conc', w: 0, b: 9 }, { s: 'strong', c: 'dil', w: 0, b: 3 }, { s: 'weak', c: 'conc', w: 8, b: 1 }, { s: 'weak', c: 'dil', w: 3, b: 1 }
  ];
  function swProb(x) {
    x = x || C.pick(SW);
    var strong = x.s === 'strong', conc = x.c === 'conc';
    return {
      intro: '<p class="given-line">This box is a zoomed-in look at ' + (strong ? 'hydrochloric acid, HCl' : 'hydrofluoric acid, HF') + ', in water (water molecules not shown). An H stuck to its partner is a <b>whole acid molecule</b>. Separate H and ' + (strong ? 'Cl' : 'F') + ' balls are <b>ions</b> (H⁺ and ' + (strong ? 'Cl⁻' : 'F⁻') + ').</p><div class="art center">' + beaker(strong ? 'Cl' : 'F', x.w, x.b) + '</div>',
      steps: [
        { type: 'choice', label: 'Strong or weak?', q: 'Did (almost) <b>all</b> of the acid break into ions, or only a <b>little</b>?', cols: 1,
          opts: C.opts(strong ? 'All of it broke apart: strong acid' : 'Only a little broke apart: weak acid', [{ h: strong ? 'Only a little broke apart: weak acid' : 'All of it broke apart: strong acid', fb: 'Look for whole molecules still stuck together. Strong = none left whole.' }]),
          hint: '<b>Strong</b> = 100% breaks into ions. <b>Weak</b> = most stays as whole molecules. Strength is about breaking apart, not about how much is there.',
          why: strong ? 'No whole molecules: every one broke apart. <b>Strong</b>.' : 'Most molecules are still whole: <b>weak</b>.' },
        { type: 'choice', label: 'Concentrated or dilute?', q: 'Is there a <b>lot</b> of acid in the water, or just a <b>little</b>?', cols: 1,
          opts: C.opts(conc ? 'A lot of acid: concentrated' : 'A little acid: dilute', [{ h: conc ? 'A little acid: dilute' : 'A lot of acid: concentrated', fb: 'Count the acid particles, whole or broken. Concentration is about HOW MUCH acid.' }]),
          hint: '<b>Concentrated</b> = lots of acid particles in the water. <b>Dilute</b> = only a few. This is a different question from strong or weak.',
          why: conc ? 'Lots of acid particles: <b>concentrated</b>.' : 'Only a few acid particles: <b>dilute</b>.' }
      ],
      done: '<div class="final">' + (conc ? 'Concentrated' : 'Dilute') + ', ' + (strong ? 'strong' : 'weak') + ' acid</div><p class="labnote">Strong/weak = how much breaks into ions. Concentrated/dilute = how much acid is in the water. A dilute strong acid is possible!</p>'
    };
  }
  /* ---------- neutralization ---------- */
  var ACIDS = [['HCl', 'Cl'], ['HNO3', 'NO3'], ['H2SO4', 'SO4'], ['H3PO4', 'PO4']], BASES = [['NaOH', 'Na'], ['KOH', 'K'], ['Ca(OH)2', 'Ca'], ['Ba(OH)2', 'Ba'], ['Mg(OH)2', 'Mg']];
  function salt(cat, an) { return C.compound(cat, an); }
  function neutProb(a, b) {
    a = a || C.pick(ACIDS); b = b || C.pick(BASES);
    var s = salt(b[1], a[1]), eq = a[0] + ' + ' + b[0] + ' -> ' + s + ' + H2O';
    var n = C.counts(b[1], a[1]);
    var wrongs = [C.formulaOf(b[1], 1, a[1], 1), C.formulaOf(b[1], n[1], a[1], n[0]), C.formulaOf(b[1], 2, a[1], 1)].filter(function (x, i, arr) { return x !== s && arr.indexOf(x) === i; }).slice(0, 2);
    return {
      intro: '<p class="given-line">Neutralization: <b>' + C.fmt(a[0]) + '</b> + <b>' + C.fmt(b[0]) + '</b> → ?</p>',
      steps: [
        { type: 'choice', label: 'Products:', q: 'An acid plus a base always makes…', cols: 1,
          opts: C.opts('A salt + water', [{ h: 'Hydrogen gas + a salt', fb: 'That’s an acid with a METAL. With a base, the H⁺ and OH⁻ make water.' }, { h: 'Carbon dioxide + water', fb: 'That’s combustion (or an acid with a carbonate).' }]),
          hint: 'Acid + base → salt + water. The H⁺ from the acid and the OH⁻ from the base join into H₂O.', why: 'H⁺ + OH⁻ → H₂O, and the leftover ions make a <b>salt</b>. It is a double replacement.' },
        { type: 'choice', label: 'The salt:', q: 'The salt is the base’s metal ion (' + C.fmt(b[1]) + '<sup>' + C.chargeTxt(C.ION[b[1]]) + '</sup>) with the acid’s negative ion (' + C.fmt(a[1]) + '<sup>' + C.chargeTxt(C.ION[a[1]]) + '</sup>). What is its formula?', cols: 3,
          opts: C.opts(C.fmt(s), wrongs.map(function (w) { return { h: C.fmt(w), fb: 'Balance the charges so the total is zero.' }; })),
          hint: 'Use the charges, then cross the numbers: ' + C.fmt(b[1]) + '<sup>' + C.chargeTxt(C.ION[b[1]]) + '</sup> and ' + C.fmt(a[1]) + '<sup>' + C.chargeTxt(C.ION[a[1]]) + '</sup>.',
          why: '<b>' + C.fmt(s) + '</b>' }
      ],
      done: '<div class="final eqbig">' + C.eqHtml(eq) + '</div><p class="labnote">Balanced with the smallest whole numbers.</p>'
    };
  }
  function titProb(Ma, Va, Mb) {
    Ma = Ma || C.pick([0.1, 0.2, 0.25, 0.5, 1]); Va = Va || C.pick([10, 20, 25, 50]);
    var Vb = C.pick([10, 12.5, 15, 20, 25, 30, 40, 50]); Mb = Mb || Ma * Va / Vb;
    var want = C.pick(['Mb', 'Vb']), ans = want === 'Mb' ? Mb : Vb;
    var q = want === 'Mb' ? 'It takes <b>' + Vb + ' mL</b> of NaOH to neutralize <b>' + Va + ' mL</b> of <b>' + Ma + ' M</b> HCl. What is the molarity of the NaOH?' :
      'How many mL of <b>' + C.fmtNum(Mb) + ' M</b> NaOH does it take to neutralize <b>' + Va + ' mL</b> of <b>' + Ma + ' M</b> HCl?';
    var calc = want === 'Mb' ? 'M<sub>b</sub> = M<sub>a</sub>V<sub>a</sub> ÷ V<sub>b</sub> = ' + Ma + ' × ' + Va + ' ÷ ' + Vb : 'V<sub>b</sub> = M<sub>a</sub>V<sub>a</sub> ÷ M<sub>b</sub> = ' + Ma + ' × ' + Va + ' ÷ ' + C.fmtNum(Mb);
    return {
      intro: '<p class="given-line">Titration: ' + q + '</p><div class="final" style="font-size:18px">M<sub>a</sub>V<sub>a</sub> = M<sub>b</sub>V<sub>b</sub></div><p class="labnote">(HCl and NaOH react 1 to 1.)</p>',
      steps: [
        { type: 'num', label: 'Moles of acid (×1000):', q: 'First, M<sub>a</sub> × V<sub>a</sub> = ' + Ma + ' × ' + Va + ' = ?', ans: Ma * Va, tol: 0.001, hint: 'Multiply the acid’s molarity by its volume.', why: Ma + ' × ' + Va + ' = <b>' + C.fmtNum(Ma * Va) + '</b>' },
        { type: 'num', label: want === 'Mb' ? 'Molarity of NaOH:' : 'Volume of NaOH:', q: 'Now solve: ' + (want === 'Mb' ? 'M<sub>b</sub> = M<sub>a</sub>V<sub>a</sub> ÷ V<sub>b</sub>' : 'V<sub>b</sub> = M<sub>a</sub>V<sub>a</sub> ÷ M<sub>b</sub>'), unit: want === 'Mb' ? 'M' : 'mL', ans: ans, tol: Math.max(0.001, ans * 0.01),
          hint: calc + '.', why: calc + ' = <b>' + C.fmtNum(ans) + (want === 'Mb' ? ' M' : ' mL') + '</b>' }
      ],
      done: '<div class="final">' + C.fmtNum(ans) + (want === 'Mb' ? ' M NaOH' : ' mL of NaOH') + '</div><p class="labnote">At the end point, moles of H⁺ = moles of OH⁻. The indicator changes color.</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-acids', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return propProb(PROPS[3]); }, function () { return formProb(FORMS[0]); }, function () { return swProb(SW[3]); }, function () { return neutProb(ACIDS[0], BASES[0]); }, function () { return neutProb(ACIDS[2], BASES[1]); }, function () { return titProb(0.1, 25, null); }];
  C.ACT_ACIDS = {
    id: 'acids', title: 'Acids & Bases', icon: '🍋', unit: [8],
    blurb: 'Acid or base, strong vs. weak and concentrated vs. dilute, neutralization and titration.',
    top: '<div class="chips" id="abMode">' + [['mix', 'Mixed'], ['ab', 'Acid or base?'], ['sw', 'Strong or weak'], ['neut', 'Neutralization'], ['tit', 'Titration']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['ab', 'ab', 'sw', 'neut', 'neut', 'tit']) : mode; return m === 'ab' ? (Math.random() < 0.5 ? propProb() : formProb()) : m === 'sw' ? swProb() : m === 'neut' ? neutProb() : titProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#abMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_ACIDS.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: acids and bases</summary><ul>' +
      '<li><b>Acids</b>: sour, pH &lt; 7, blue litmus → red, make H⁺, react with metals. Formula usually starts with H.</li>' +
      '<li><b>Bases</b>: bitter, slippery, pH &gt; 7, red litmus → blue, make OH⁻. Formula usually ends in OH.</li>' +
      '<li><b>Strong</b> = breaks completely into ions (HCl, HNO₃, H₂SO₄, NaOH, KOH). <b>Weak</b> = only a little (vinegar, NH₃). <b>Concentrated/dilute</b> = how much is dissolved.</li>' +
      '<li><b>Neutralization</b>: acid + base → salt + water.</li>' +
      '<li><b>Titration</b> (1 to 1): M<sub>a</sub>V<sub>a</sub> = M<sub>b</sub>V<sub>b</sub>.</li></ul></details>'
  };
})();
