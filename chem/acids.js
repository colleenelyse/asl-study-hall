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
          opts: C.opts(x[0] === 'NH3' ? 'It’s ammonia (it takes an H⁺ from water and makes OH⁻)' : x[0] === 'CH3COOH' ? 'It ends in COOH (an acid group)' : k === 'acid' ? 'It starts with H' : 'It’s a metal + OH (hydroxide)',
            ['It starts with H', 'It’s a metal + OH (hydroxide)', 'It ends in COOH (an acid group)'].map(function (h) { return { h: h, fb: 'Look at the very start and end of the formula.' }; })),
          hint: 'Acids usually start with H (HCl, H₂SO₄) or end in COOH. Bases are usually a metal + OH (NaOH). (CH₃COOH ends in OH too, but COOH is an acid group.) Ammonia, NH₃, is a base too.',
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

  /* neutralization, moving: each H⁺ meets an OH⁻ and they become one H₂O; the metal ion and the acid's ion just wander
     (spectators: they are the salt). Uses SMIL for the meeting and the core animator for the wanderers. */
  function neutPic(cat, an, nw, ks) {
    var T = 'dur="4.5s" repeatCount="indefinite"', kt = 'keyTimes="0;.1;.45;.5;1"', h = '', i, ys = [];
    nw = Math.max(1, Math.min(6, nw || 3)); for (i = 0; i < nw; i++) ys.push(Math.round(24 + (i + 0.5) * 112 / nw));
    var sc = nw > 3 ? 0.75 : 1;
    function ion(x, y, r, col, lab, fs) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + col + '"/><text x="' + x + '" y="' + (y + fs * 0.35) + '" text-anchor="middle" font-size="' + fs + '" font-weight="800" fill="#fff">' + lab + '</text>'; }
    var subD = function (t) { return t.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); };
    var supQ = function (q) { var n = Math.abs(q); return (n > 1 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'[n] : '') + (q > 0 ? '⁺' : '⁻'); };
    var cl = subD(cat), al = subD(an), cq = supQ(C.ION[cat]), aq = supQ(C.ION[an]);
    for (i = 0; i < nw; i++) {
      var y = ys[i];
      h += '<g>' + '<g transform="scale(' + sc + ')">' + ion(0, 0, 9, '#dc2626', 'H⁺', 8) + '</g>' + '<animateTransform attributeName="transform" type="translate" values="30 ' + y + ';30 ' + y + ';121 ' + y + ';121 ' + y + ';121 ' + y + '" ' + kt + ' ' + T + '/><animate attributeName="opacity" values="1;1;1;0;0" ' + kt + ' ' + T + '/></g>';
      h += '<g>' + '<g transform="scale(' + sc + ')">' + ion(0, 0, 12, '#2563eb', 'OH⁻', 8) + '</g>' + '<animateTransform attributeName="transform" type="translate" values="230 ' + y + ';230 ' + y + ';141 ' + y + ';141 ' + y + ';141 ' + y + '" ' + kt + ' ' + T + '/><animate attributeName="opacity" values="1;1;1;0;0" ' + kt + ' ' + T + '/></g>';
      h += '<g transform="translate(131 ' + y + ') scale(' + sc + ')" opacity="0"><circle r="10" fill="#ef4444"/><circle cx="-10" cy="-8" r="6" fill="#f1f5f9"/><circle cx="10" cy="-8" r="6" fill="#f1f5f9"/><text y="20" text-anchor="middle" font-size="9" font-weight="800" fill="#eef0fa">H₂O</text>' +
        '<animate attributeName="opacity" values="0;0;0;1;1;0" keyTimes="0;.1;.45;.5;.92;1" ' + T + '/></g>';
    }
    /* spectators: exactly the ions in the salt from the balanced equation */
    var cn = C.counts(cat, an), nc = cn[0] * (ks || 1), na = cn[1] * (ks || 1);
    var spec = []; for (i = 0; i < nc; i++) spec.push(true); for (i = 0; i < na; i++) spec.push(false);
    var ci = 0, ai = 0;
    for (i = 0; i < spec.length; i++) {
      var pos = spec[i], x = pos ? 72 : 190, yy = Math.round(24 + ((pos ? ci++ : ai++) + 0.5) * 112 / Math.max(pos ? nc : na, 1));
      h += '<g class="wp" data-c="' + x + ',' + yy + '" data-m="w" data-sp="12" data-b="' + (pos ? '58,100,26,130' : '160,206,26,130') + '" opacity=".75">' + ion(x, yy, 11, pos ? '#dc2626' : '#2563eb', pos ? cl + cq : al + aq, 7) + '</g>';
    }
    return '<figure class="cylfig" style="margin:0"><svg class="wander" viewBox="0 0 260 150" width="260" height="150" style="max-width:100%" role="img" aria-label="H+ and OH- joining into water">' +
      '<rect x="4" y="12" width="252" height="134" rx="10" fill="rgba(74,176,245,.12)" stroke="#5d6390" stroke-width="2"/>' + h + '</svg>' +
      '<figcaption style="max-width:260px">H⁺ + OH⁻ → H₂O. The ' + cl + cq + ' and ' + al + aq + ' don’t react: they are the salt.</figcaption></figure>';
  }
  function neutProb(a, b) {
    a = a || C.pick(ACIDS); b = b || C.pick(BASES);
    var s = salt(b[1], a[1]), eq = a[0] + ' + ' + b[0] + ' -> ' + s + ' + H2O';
    var n = C.counts(b[1], a[1]), pe = C.parseEquation(eq), nW = pe.answer[pe.answer.length - 1];
    var wrongs = [C.formulaOf(b[1], 1, a[1], 1), C.formulaOf(b[1], n[1], a[1], n[0]), C.formulaOf(b[1], 2, a[1], 1)].filter(function (x, i, arr) { return x !== s && arr.indexOf(x) === i; }).slice(0, 2);
    return {
      intro: '<p class="given-line">Neutralization: <b>' + C.fmt(a[0]) + '</b> + <b>' + C.fmt(b[0]) + '</b> → ?</p>',
      steps: [
        { type: 'choice', label: 'Products:', q: 'An acid plus a hydroxide base makes…', cols: 1,
          opts: C.opts('A salt + water', [{ h: 'Hydrogen gas + a salt', fb: 'That’s an acid with a METAL. With a base, the H⁺ and OH⁻ make water.' }, { h: 'Carbon dioxide + water', fb: 'That’s combustion (or an acid with a carbonate).' }]),
          hint: 'Acid + base → salt + water. The H⁺ from the acid and the OH⁻ from the base join into H₂O.', why: 'H⁺ + OH⁻ → H₂O, and the leftover ions make a <b>salt</b>. It is a double replacement.<div class="art center">' + neutPic(b[1], a[1], nW, pe.answer[2]) + '</div>' },
        { type: 'choice', label: 'The salt:', q: 'The salt is the base’s metal ion (' + C.fmt(b[1]) + '<sup>' + C.chargeTxt(C.ION[b[1]]) + '</sup>) with the acid’s negative ion (' + C.fmt(a[1]) + '<sup>' + C.chargeTxt(C.ION[a[1]]) + '</sup>). What is its formula?', cols: 3,
          opts: C.opts(C.fmt(s), wrongs.map(function (w) { return { h: C.fmt(w), fb: 'Balance the charges so the total is zero.' }; })),
          hint: 'Use the charges, then cross the numbers: ' + C.fmt(b[1]) + '<sup>' + C.chargeTxt(C.ION[b[1]]) + '</sup> and ' + C.fmt(a[1]) + '<sup>' + C.chargeTxt(C.ION[a[1]]) + '</sup>.',
          why: '<b>' + C.fmt(s) + '</b>' }
      ],
      done: '<div class="art center">' + neutPic(b[1], a[1], nW, pe.answer[2]) + '</div><div class="final eqbig">' + C.eqHtml(eq) + '</div><p class="labnote">Balanced with the smallest whole numbers.</p>'
    };
  }
  /* the titration acted out: NaOH drips from the burette into the HCl. Near the end a pink flash swirls away; at the
     end point (moles OH⁻ = moles H⁺) the pink stays. The burette level drops to the volume used. 9 s loop. */
  function titPic(Vb, Ma, Va, Mb) {
    var D = 9, T = 'dur="' + D + 's" repeatCount="indefinite"', top = 22, k = 2.4, end = top + Vb * k, h = '';
    function kt(a) { return a.map(function (t) { return (t / D).toFixed(3); }).join(';'); }
    /* burette scale */
    for (var m = 0; m <= 50; m += 10) h += '<line x1="98" x2="106" y1="' + (top + m * k) + '" y2="' + (top + m * k) + '" stroke="#c7cbe6" stroke-width="1.2"/><text x="94" y="' + (top + m * k + 3.5) + '" text-anchor="end" font-size="9" fill="#a4aaca">' + m + '</text>';
    h += '<rect x="106" y="' + top + '" width="14" height="' + 50 * k + '" fill="#4ab0f5" fill-opacity=".55"><animate attributeName="y" values="' + top + ';' + top + ';' + end + ';' + end + '" keyTimes="' + kt([0, 0.6, 5.6, D]) + '" ' + T + '/><animate attributeName="height" values="' + 50 * k + ';' + 50 * k + ';' + (50 - Vb) * k + ';' + (50 - Vb) * k + '" keyTimes="' + kt([0, 0.6, 5.6, D]) + '" ' + T + '/></rect>';
    h += '<rect x="104" y="10" width="18" height="' + (50 * k + 16) + '" rx="3" fill="none" stroke="#c7cbe6" stroke-width="2"/><path d="M110 ' + (26 + 50 * k) + ' v14 M116 ' + (26 + 50 * k) + ' v14" stroke="#c7cbe6" stroke-width="2"/><rect x="100" y="' + (30 + 50 * k) + '" width="26" height="6" rx="2" fill="#5d6390"/>';
    /* drops (only while it drains) */
    var tip = 40 + 50 * k;
    h += '<g opacity="0"><animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + kt([0, 0.55, 0.6, 5.55, 5.6, D]) + '" ' + T + '/>' +
      '<circle cx="113" r="3" fill="#4ab0f5"><animate attributeName="cy" values="' + tip + ';' + (tip + 40) + '" dur=".35s" repeatCount="indefinite"/></circle></g>';
    /* flask: clear, a pink flash that fades (almost there), then pink that stays */
    var fy = tip + 18;
    h += '<path d="M103 ' + fy + ' v20 l-30 40 a6 6 0 0 0 5 9 h70 a6 6 0 0 0 5 -9 l-30 -40 v-20" fill="none" stroke="#c7cbe6" stroke-width="2.5"/>';
    h += '<path d="M85 ' + (fy + 46) + ' h56 l13 17 a6 6 0 0 1 -5 6 h-72 a6 6 0 0 1 -5 -6 z" fill="#dbeafe" fill-opacity=".25"><animate attributeName="fill" values="#dbeafe;#dbeafe;#f472b6;#dbeafe;#dbeafe;#f472b6;#f472b6;#dbeafe" keyTimes="' + kt([0, 4.6, 4.8, 5.2, 5.5, 5.7, D - 0.2, D]) + '" ' + T + '/><animate attributeName="fill-opacity" values=".25;.25;.6;.25;.25;.75;.75;.25" keyTimes="' + kt([0, 4.6, 4.8, 5.2, 5.5, 5.7, D - 0.2, D]) + '" ' + T + '/></path>';
    function msg(x, y, t, c, a, b) { return '<text x="' + x + '" y="' + y + '" font-size="11" font-weight="800" fill="' + c + '" opacity="0">' + t + '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + kt([0, a, a + 0.1, b, Math.min(D - 0.01, b + 0.1), D]) + '" ' + T + '/></text>'; }
    h += msg(150, fy + 30, 'dripping…', '#a4aaca', 0.6, 4.5) + msg(150, fy + 30, 'pink… swirl… gone', '#f472b6', 4.6, 5.4) + msg(150, fy + 24, 'END POINT:', '#f472b6', 5.7, D - 0.2) + msg(150, fy + 38, 'the pink stays', '#f472b6', 5.7, D - 0.2);
    h += '<text x="128" y="' + (end + 4) + '" font-size="10" font-weight="800" fill="#3ecf8e" opacity="0">← ' + C.fmtNum(Vb) + ' mL used<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="' + kt([0, 5.6, 5.7, D - 0.2, D]) + '" ' + T + '/></text>';
    h += '<text x="113" y="8" text-anchor="middle" font-size="10" font-weight="700" fill="#a4aaca">' + C.fmtNum(Mb) + ' M NaOH</text><text x="113" y="' + (fy + 82) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#a4aaca">' + Va + ' mL of ' + Ma + ' M HCl</text>';
    return '<figure class="cylfig" style="margin:0"><svg viewBox="0 0 270 ' + (fy + 88) + '" width="270" style="max-width:100%" role="img" aria-label="a titration: NaOH drips from the burette until the flask stays pink">' + h + '</svg>' +
      '<figcaption style="max-width:250px">At the end point, moles of OH⁻ added = moles of H⁺ in the flask.</figcaption></figure>';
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
        { type: 'num', label: 'Millimoles of acid (mmol):', q: 'First, M<sub>a</sub> × V<sub>a</sub> = ' + Ma + ' × ' + Va + ' = ?', ans: Ma * Va, tol: 0.001, hint: 'Multiply the acid’s molarity by its volume.', why: Ma + ' × ' + Va + ' = <b>' + C.fmtNum(Ma * Va) + '</b>' },
        { type: 'num', label: want === 'Mb' ? 'Molarity of NaOH:' : 'Volume of NaOH:', q: 'Now solve: ' + (want === 'Mb' ? 'M<sub>b</sub> = M<sub>a</sub>V<sub>a</sub> ÷ V<sub>b</sub>' : 'V<sub>b</sub> = M<sub>a</sub>V<sub>a</sub> ÷ M<sub>b</sub>'), unit: want === 'Mb' ? 'M' : 'mL', ans: ans, tol: Math.max(0.001, ans * 0.01),
          hint: calc + '.', why: calc + ' = <b>' + C.fmtNum(ans) + (want === 'Mb' ? ' M' : ' mL') + '</b><div class="art center">' + titPic(Vb, Ma, Va, Mb) + '</div>' }
      ],
      done: '<div class="art center">' + titPic(Vb, Ma, Va, Mb) + '</div><div class="final">' + C.fmtNum(ans) + (want === 'Mb' ? ' M NaOH' : ' mL of NaOH') + '</div><p class="labnote">At the end point, moles of H⁺ = moles of OH⁻. The indicator changes color.</p>'
    };
  }
  /* ---------- ⚡ Brønsted-Lowry conjugate pairs (Accel) ---------- */
  var PAIRS = { HCl: [['HCl', 0], ['Cl', -1]], HNO3: [['HNO3', 0], ['NO3', -1]], HF: [['HF', 0], ['F', -1]], CH3COOH: [['CH3COOH', 0], ['CH3COO', -1]],
    H2SO4: [['H2SO4', 0], ['HSO4', -1]], HSO4: [['HSO4', -1], ['SO4', -2]], H3PO4: [['H3PO4', 0], ['H2PO4', -1]], H2PO4: [['H2PO4', -1], ['HPO4', -2]],
    H2CO3: [['H2CO3', 0], ['HCO3', -1]], HCO3: [['HCO3', -1], ['CO3', -2]], H2O: [['H2O', 0], ['OH', -1]], H3O: [['H3O', 1], ['H2O', 0]], NH4: [['NH4', 1], ['NH3', 0]] };
  var REACT = [['HCl', 'H3O'], ['HNO3', 'H3O'], ['HF', 'H3O'], ['CH3COOH', 'H3O'], ['H2SO4', 'H3O'], ['H2O', 'NH4'], ['H2O', 'HCO3'], ['HCl', 'NH4'], ['HCO3', 'H2O'], ['H3PO4', 'H3O'], ['NH4', 'H2O'], ['HSO4', 'H2O']];
  function sp(x) { var q = x[1], a = Math.abs(q); return C.fmt(x[0]) + (q ? '<sup>' + (a > 1 ? a : '') + (q > 0 ? '+' : '−') + '</sup>' : ''); }
  function hop(from, to, word) { return '<div class="bridge"><span class="bx on">' + from + '</span><span class="barrow">' + word + '</span><span class="bx">' + to + '</span></div>'; }
  function conjProb() {
    if (Math.random() < 0.45) {
      var k = C.pick(Object.keys(PAIRS)), pr = PAIRS[k], wantBase = Math.random() < 0.5;
      var from = wantBase ? pr[0] : pr[1], to = wantBase ? pr[1] : pr[0];
      var wr = [[to[0], from[1]], [to[0], wantBase ? from[1] - 2 : from[1] + 2]];
      return {
        intro: '<p class="given-line">What is the <b>conjugate ' + (wantBase ? 'base' : 'acid') + '</b> of ' + sp(from) + '?</p>' + hop(sp(from), '?', wantBase ? 'gives away H⁺ →' : 'takes an H⁺ →'),
        steps: [{ type: 'choice', label: 'Conjugate ' + (wantBase ? 'base:' : 'acid:'), q: wantBase ? 'Take away one H⁺ (one H, and the charge goes down by 1).' : 'Add one H⁺ (one more H, and the charge goes up by 1).', cols: 3,
          opts: C.opts(sp(to), wr.map(function (w) { return { h: sp(w), fb: 'H⁺ carries a + charge. ' + (wantBase ? 'Losing it makes the charge 1 lower.' : 'Gaining it makes the charge 1 higher.') }; })),
          hint: wantBase ? 'Remove one H from the formula, then make the charge 1 lower (0 → −, − → 2−, + → 0).' : 'Add one H to the formula, then make the charge 1 higher (2− → −, − → 0, 0 → +).',
          why: sp(from) + (wantBase ? ' loses' : ' gains') + ' one H⁺ → <b>' + sp(to) + '</b>' }],
        done: hop(sp(from), sp(to), wantBase ? 'gives away H⁺ →' : 'takes an H⁺ →') + '<div class="final">' + sp(to) + '</div>'
      };
    }
    var r = C.pick(REACT), A = PAIRS[r[0]], B = PAIRS[r[1]];
    var acid = A[0], cbase = A[1], base = B[1], cacid = B[0], flip = Math.random() < 0.3;
    var L = flip ? [base, acid] : [acid, base], R = Math.random() < 0.5 ? [cbase, cacid] : [cacid, cbase];
    var eq = sp(L[0]) + ' + ' + sp(L[1]) + ' → ' + sp(R[0]) + ' + ' + sp(R[1]);
    function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }
    return {
      intro: '<p class="given-line">Label the acid, the base and their conjugates.</p><div class="final eqbig">' + eq + '</div>',
      steps: [
        { type: 'choice', label: 'Acid:', q: 'Which reactant is the <b>acid</b> (it gives away an H⁺)?', cols: 2,
          opts: C.opts(sp(acid), [{ h: sp(base), fb: 'Compare each reactant with the products. Which one LOST an H?' }]),
          hint: 'Match each reactant with the product that looks almost the same. The acid’s partner has one FEWER H (and a charge 1 lower).', why: sp(acid) + ' gives away an H⁺ and becomes ' + sp(cbase) + '. It is the <b>acid</b>.' },
        { type: 'choice', label: 'Conjugate base:', q: 'What does the acid ' + sp(acid) + ' turn into (its <b>conjugate base</b>)?', cols: 2,
          opts: C.opts(sp(cbase), [{ h: sp(cacid), fb: 'That one has an EXTRA H. The acid LOST an H.' }]),
          hint: 'Take one H off ' + sp(acid) + ' and lower the charge by 1.', why: sp(acid) + ' − H⁺ = <b>' + sp(cbase) + '</b>' },
        { type: 'choice', label: 'Conjugate acid:', q: 'The base ' + sp(base) + ' takes the H⁺. What does it become (its <b>conjugate acid</b>)?', cols: 2,
          opts: C.opts(sp(cacid), [{ h: sp(cbase), fb: 'That came from the acid. The base GAINED an H.' }]),
          hint: 'Add one H to ' + sp(base) + ' and raise the charge by 1.', why: sp(base) + ' + H⁺ = <b>' + sp(cacid) + '</b>' },
        { type: 'choice', label: 'Conjugate pair:', q: 'Which two are a <b>conjugate acid–base pair</b>?', cols: 1,
          opts: C.opts(sp(acid) + ' and ' + sp(cbase), [{ h: sp(acid) + ' and ' + sp(base), fb: 'Those are the two reactants. A conjugate pair is ONE substance before and after the H⁺ moves.' }, { h: sp(acid) + ' and ' + sp(cacid), fb: 'A conjugate pair differs by exactly one H⁺: the same substance before and after.' }]),
          hint: 'A conjugate pair is the same substance with and without one H⁺. One is on the left, one on the right.', why: '<b>' + sp(acid) + ' / ' + sp(cbase) + '</b> is one pair, and ' + sp(cacid) + ' / ' + sp(base) + ' is the other.' }],
      done: hop(sp(acid), sp(base), 'H⁺ jumps →') + '<div class="conjrow">' + L.concat(R).map(function (x, i) { var isA = same(x, acid) || same(x, cbase), nm = same(x, acid) ? 'acid' : same(x, base) ? 'base' : same(x, cbase) ? 'conjugate base' : 'conjugate acid'; return (i === 2 ? '<span class="cjarrow">→</span>' : i ? '<span class="cjarrow">+</span>' : '') + '<span class="cjchip' + (isA ? ' a' : '') + '"><b>' + sp(x) + '</b><small>' + nm + '</small></span>'; }).join('') + '</div><p class="labnote">Same color = a conjugate pair (one H⁺ apart).</p><p class="labnote">Water can be an acid OR a base, depending on what it reacts with.</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-acids', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return propProb(PROPS[3]); }, function () { return formProb(FORMS[0]); }, function () { return swProb(SW[3]); }, function () { return neutProb(ACIDS[0], BASES[0]); }, function () { return neutProb(ACIDS[2], BASES[1]); }, function () { return titProb(0.1, 25, null); }];
  C.ACT_ACIDS = {
    id: 'acids', title: 'Acids & Bases', icon: '🍋', unit: [11],
    blurb: 'Acid or base, strong vs. weak and concentrated vs. dilute, neutralization and titration.',
    top: '<div class="chips" id="abMode">' + [['mix', 'Mixed'], ['ab', 'Acid or base?'], ['sw', 'Strong or weak'], ['neut', 'Neutralization'], ['tit', 'Titration'], ['conj', '⚡ Conjugate pairs']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['ab', 'ab', 'sw', 'neut', 'neut', 'tit']) : mode; return C.tw(m === 'ab' ? (Math.random() < 0.5 ? propProb() : formProb()) : m === 'sw' ? swProb() : m === 'neut' ? neutProb() : m === 'conj' ? conjProb() : titProb(), m); },
    accelMake: function () { return conjProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#abMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_ACIDS.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: acids and bases</summary><ul>' +
      '<li><b>Acids</b>: sour, pH &lt; 7, blue litmus → red, make H⁺, react with metals. Formula usually starts with H.</li>' +
      '<li><b>Bases</b>: bitter, slippery, pH &gt; 7, red litmus → blue, make OH⁻. Formula is usually a metal + OH, like NaOH (but COOH, as in CH₃COOH, is an acid).</li>' +
      '<li><b>Strong</b> = breaks completely into ions. The six strong acids: HCl, HBr, HI, HNO₃, H₂SO₄, HClO₄. Strong bases: NaOH, KOH (group 1 and 2 hydroxides). <b>Weak</b> = only a little (vinegar, NH₃). <b>Concentrated/dilute</b> = how much is dissolved.</li>' +
      '<li><b>Neutralization</b>: acid + base → salt + water.</li>' +
      '<li>⚡ <b>Brønsted-Lowry</b>: acid = gives away H⁺, base = takes H⁺. Conjugate base = acid minus one H⁺; conjugate acid = base plus one H⁺.</li>' +
      '<li><b>Titration</b> (1 to 1): M<sub>a</sub>V<sub>a</sub> = M<sub>b</sub>V<sub>b</sub>.</li></ul></details>'
  };
})();
