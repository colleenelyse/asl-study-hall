/* asl.cool/chem: Predict the Products (Chem Prep Unit 5.2). Our own problems only (never a typed-in reaction).
   Single replacement: check the activity series, then build the new compound from the charges.
   Double replacement: swap partners, then use the solubility rules to find the solid (precipitate), or no reaction. */
(function () {
  'use strict';
  var C = window.Chem;
  function chg(s) { return C.ION[s]; }
  function ionTxt(s) { return C.fmt(s) + '<sup>' + C.chargeTxt(chg(s)) + '</sup>'; }
  function nm(s) { return C.POLY[s] || C.NAMES[s] || s; }
  /* the free element as it is written: H2, Cl2, Cu */
  function elem(s) { return C.DIATOMIC.indexOf(s) >= 0 ? s + '2' : s; }
  function formOpts(cat, an, fbExtra) {
    var right = C.compound(cat, an), n = C.counts(cat, an);
    var w = [C.formulaOf(cat, 1, an, 1), C.formulaOf(cat, n[1], an, n[0]), C.formulaOf(cat, 1, an, 2), C.formulaOf(cat, 2, an, 1), C.formulaOf(cat, 2, an, 3)]
      .filter(function (x, i, a) { return x !== right && a.indexOf(x) === i; }).slice(0, 3);
    var fb = 'Check the charges: ' + ionTxt(cat) + ' and ' + ionTxt(an) + '. The total charge has to be zero.' + (fbExtra || '');
    return C.opts(C.fmt(right), w.map(function (x) { return { h: C.fmt(x), fb: fb }; }));
  }
  function chargeWhy(cat, an) {
    var n = C.counts(cat, an), p = chg(cat), q = -chg(an);
    return ionTxt(cat) + ' and ' + ionTxt(an) + ': ' + (n[0] > 1 ? n[0] + ' × (+' + p + ')' : '+' + p) + ' and ' + (n[1] > 1 ? n[1] + ' × (−' + q + ')' : '−' + q) + ' make zero, so <b>' + C.fmt(C.compound(cat, an)) + '</b>.';
  }
  /* ---------- the activity series, drawn ---------- */
  function series(list, a, b, label) {
    return '<div class="series"><div class="series-cap">' + label + '</div><div class="series-row">' + list.map(function (s) {
      return '<span class="schip' + (s === a ? ' sa' : s === b ? ' sb' : '') + '">' + s + '</span>';
    }).join('') + '</div><div class="series-ends"><span>← more active</span><span>less active →</span></div></div>';
  }
  /* ---------- single replacement ---------- */
  var FREE = ['Mg', 'Al', 'Zn', 'Cu', 'Ag'];
  var SALTS = [];
  ['Zn', 'Cu', 'Ag', 'Mg', 'Al', 'Fe', 'Pb', 'H'].forEach(function (c) {
    ['Cl', 'NO3', 'SO4'].forEach(function (a) {
      if (c === 'H' && a === 'NO3') return;
      if (C.soluble(c, a) || c === 'H') SALTS.push([c, a]);
    });
  });
  function srMetal(A, salt) {
    if (!A) {
      var t = 0;
      var want = Math.random() < 0.65, S0 = C.METAL_SERIES;     /* about 2 in 3 react */
      do { A = C.pick(FREE); salt = C.pick(SALTS); t++; }
      while (t < 300 && (salt[0] === A || !C.soluble(A, salt[1]) || (S0.indexOf(A) < S0.indexOf(salt[0])) !== want));
    }
    var B = salt[0], an = salt[1], S = C.METAL_SERIES, goes = S.indexOf(A) < S.indexOf(B);
    var comp = C.compound(B, an), newComp = C.compound(A, an), out = elem(B);
    var eq = goes ? A + ' + ' + comp + ' -> ' + newComp + ' + ' + out : null;
    var steps = [
      { type: 'choice', label: 'Type:', q: 'An <b>element by itself</b> plus a <b>compound</b>. What type of reaction would this be?', cols: 2,
        opts: C.opts('Single replacement', [{ h: 'Double replacement', fb: 'Double replacement is two compounds. Here one reactant is an element alone.' }, { h: 'Synthesis', fb: 'Synthesis makes one product. An element plus a compound is the single replacement pattern.' }]),
        hint: 'Element + compound → single replacement (A + BC → AC + B).', why: 'Element + compound: <b>single replacement</b>. ' + A + ' tries to take the place of ' + B + '.' },
      { type: 'choice', label: 'Activity series:', q: 'Can <b>' + A + '</b> kick out <b>' + (B === 'H' ? 'H (hydrogen)' : B) + '</b>?', cols: 1, art: series(S, A, B, 'Activity series of metals'),
        opts: C.opts(goes ? 'Yes: ' + A + ' is higher (more active), so it reacts' : 'No: ' + A + ' is lower (less active): no reaction',
          [{ h: goes ? 'No: ' + A + ' is lower (less active): no reaction' : 'Yes: ' + A + ' is higher (more active), so it reacts', fb: 'Find both on the list. The one farther LEFT is more active. A metal can only replace one that is less active.' }]),
        hint: 'A metal can only replace a metal (or H) that is <b>lower</b> on the activity series. Find both on the list.',
        why: goes ? A + ' is more active than ' + B + ', so it takes ' + B + '’s place.' : A + ' is less active than ' + B + ', so nothing happens: <b>no reaction</b>.' }
    ];
    if (goes) {
      steps.push({ type: 'choice', label: 'New compound:', q: A + ' takes the place of ' + B + ' and joins <b>' + nm(an) + '</b> (' + ionTxt(an) + '). ' + A + ' makes the ion ' + ionTxt(A) + '. What is the new compound?', cols: 2,
        opts: formOpts(A, an, ' Don’t copy the old numbers: the charges are different now.'),
        hint: 'Use the charges, not the old formula. ' + ionTxt(A) + ' with ' + ionTxt(an) + ': cross the numbers so the total is zero.', why: chargeWhy(A, an) });
      var outW = [B === 'H' ? 'H' : B + '2', A].map(function (x) { return { h: C.fmt(x), fb: x === A ? A + ' went INTO the compound. What came out of it?' : (B === 'H' ? 'Hydrogen by itself is diatomic: it travels in pairs.' : 'Metals by themselves are written as one atom.') }; });
      steps.push({ type: 'choice', label: 'Other product:', q: 'What comes out by itself?', cols: 3, opts: C.opts(C.fmt(out), outW),
        hint: B === 'H' ? 'The H gets kicked out. Hydrogen alone is H₂ (it is one of the 7 diatomic elements).' : 'The metal that got kicked out is left by itself. A metal alone is just its symbol.',
        why: B === 'H' ? 'Hydrogen comes out as <b>H₂</b> gas (it is diatomic).' : '<b>' + B + '</b> comes out as the plain metal.' });
    }
    return {
      intro: '<p class="given-line">Predict the products:</p><div class="final eqbig">' + A + ' + ' + C.fmt(comp) + ' → ?</div>',
      steps: steps,
      done: goes ? '<div class="final eqbig">' + C.eqHtml(eq) + '</div>' + C.eqStrip(eq) + '<p class="labnote">Balanced with the smallest whole numbers. Practice that part in ⚖️ Balance It!</p>'
        : '<div class="final eqbig">' + A + ' + ' + C.fmt(comp) + ' → no reaction</div>'
    };
  }
  function srHalogen(X, salt) {
    var H = C.HALOGEN_SERIES;
    if (!X) { var want2 = Math.random() < 0.65, Y; do { X = C.pick(H); Y = C.pick(H); } while (Y === X || (H.indexOf(X) < H.indexOf(Y)) !== want2); salt = [C.pick(['Na', 'K']), Y]; }
    var M = salt[0], Y2 = salt[1], goes = H.indexOf(X) < H.indexOf(Y2), comp = C.compound(M, Y2), newComp = C.compound(M, X);
    var eq = goes ? X + '2 + ' + comp + ' -> ' + newComp + ' + ' + Y2 + '2' : null;
    var steps = [
      { type: 'choice', label: 'Who swaps?', q: C.fmt(X + '2') + ' is a <b>nonmetal</b>. Which part of ' + C.fmt(comp) + ' could it replace?', cols: 2,
        opts: C.opts(nm(Y2).charAt(0).toUpperCase() + nm(Y2).slice(1) + ' (' + Y2 + ')', [{ h: nm(M).charAt(0).toUpperCase() + nm(M).slice(1) + ' (' + M + ')', fb: 'Like replaces like: a nonmetal replaces the nonmetal (the negative part).' }]),
        hint: 'Like replaces like. A metal replaces a metal; a halogen replaces a halogen.', why: 'A halogen replaces the other <b>halogen</b>.' },
      { type: 'choice', label: 'Activity series:', q: 'Can <b>' + X + '</b> replace <b>' + Y2 + '</b>?', cols: 1, art: series(H, X, Y2, 'Halogens (top of group 17 is most active)'),
        opts: C.opts(goes ? 'Yes: ' + X + ' is more active' : 'No: ' + X + ' is less active: no reaction', [{ h: goes ? 'No: ' + X + ' is less active: no reaction' : 'Yes: ' + X + ' is more active', fb: 'Halogens get LESS active going down the group: F > Cl > Br > I.' }]),
        hint: 'F > Cl > Br > I. A halogen only replaces one below it.', why: goes ? X + ' is above ' + Y2 + ', so it reacts.' : X + ' is below ' + Y2 + ': <b>no reaction</b>.' }
    ];
    if (goes) {
      steps.push({ type: 'choice', label: 'New compound:', q: ionTxt(M) + ' now joins ' + ionTxt(X) + '. What is the new compound?', cols: 2, opts: formOpts(M, X), hint: 'Same charges as before, just a different halogen.', why: chargeWhy(M, X) });
      steps.push({ type: 'choice', label: 'Other product:', q: 'What comes out by itself?', cols: 3,
        opts: C.opts(C.fmt(Y2 + '2'), [{ h: Y2, fb: 'Halogens alone are diatomic: they travel in pairs.' }, { h: C.fmt(X + '2'), fb: X + ' went INTO the compound.' }]),
        hint: 'The halogen that got kicked out is alone. Halogens alone come in pairs.', why: '<b>' + C.fmt(Y2 + '2') + '</b> (diatomic).' });
    }
    return {
      intro: '<p class="given-line">Predict the products:</p><div class="final eqbig">' + C.fmt(X + '2') + ' + ' + C.fmt(comp) + ' → ?</div>',
      steps: steps,
      done: goes ? '<div class="final eqbig">' + C.eqHtml(eq) + '</div>' + C.eqStrip(eq) : '<div class="final eqbig">' + C.fmt(X + '2') + ' + ' + C.fmt(comp) + ' → no reaction</div>'
    };
  }
  /* ---------- double replacement ---------- */
  var CATS = ['Na', 'K', 'Ag', 'Ba', 'Ca', 'Pb', 'Cu', 'Mg', 'Zn', 'Fe', 'Al'], ANS = ['Cl', 'NO3', 'SO4', 'CO3', 'OH', 'PO4', 'I', 'Br'];
  function solTxt(c, a) { return C.soluble(c, a) ? 'dissolves (aq)' : 'solid (s)'; }
  var RULES = '<div class="solrules"><b>Solubility rules</b><ul><li>Na⁺, K⁺, NH₄⁺ and NO₃⁻ compounds: <b>always dissolve</b>.</li><li>Cl⁻, Br⁻, I⁻: dissolve, <b>except</b> with Ag⁺ and Pb²⁺.</li><li>SO₄²⁻: dissolve, <b>except</b> with Ba²⁺, Pb²⁺, Ca²⁺, Ag⁺.</li><li>OH⁻, CO₃²⁻, PO₄³⁻: <b>solid</b>, except with Na⁺, K⁺, NH₄⁺ (and Ba(OH)₂ dissolves).</li></ul></div>';
  function dr(r1, r2) {
    if (!r1) {
      var t = 0;
      do {
        r1 = [C.pick(CATS), C.pick(ANS)]; r2 = [C.pick(CATS), C.pick(ANS)]; t++;
      } while (t < 400 && (r1[0] === r2[0] || r1[1] === r2[1] || !C.soluble(r1[0], r1[1]) || !C.soluble(r2[0], r2[1]) ||
        (C.soluble(r1[0], r2[1]) && C.soluble(r2[0], r1[1]) && Math.random() < 0.85)));
    }
    var c1 = r1[0], a1 = r1[1], c2 = r2[0], a2 = r2[1];
    var p1 = C.compound(c1, a2), p2 = C.compound(c2, a1), s1 = C.soluble(c1, a2), s2 = C.soluble(c2, a1), none = s1 && s2;
    var ansTxt = none ? 'Neither: no reaction' : !s1 && !s2 ? 'Both' : !s1 ? C.fmt(p1) + ' only' : C.fmt(p2) + ' only';
    var reac = C.fmt(C.compound(c1, a1)) + ' + ' + C.fmt(C.compound(c2, a2));
    var eq = C.compound(c1, a1) + ' + ' + C.compound(c2, a2) + ' -> ' + p1 + ' + ' + p2;
    var steps = [
      { type: 'choice', label: 'Swap partners (1):', q: 'Two compounds: <b>double replacement</b>. The positive ions swap partners. ' + ionTxt(c1) + ' now joins ' + ionTxt(a2) + '. What is that compound?', cols: 2,
        opts: formOpts(c1, a2), hint: 'Use the charges: ' + ionTxt(c1) + ' and ' + ionTxt(a2) + '. Cross the numbers so the total is zero.', why: chargeWhy(c1, a2) },
      { type: 'choice', label: 'Swap partners (2):', q: 'And ' + ionTxt(c2) + ' joins ' + ionTxt(a1) + '. What is that compound?', cols: 2,
        opts: formOpts(c2, a1), hint: 'Use the charges: ' + ionTxt(c2) + ' and ' + ionTxt(a1) + '.', why: chargeWhy(c2, a1) },
      { type: 'choice', label: 'Solid?', q: 'Use the solubility rules. Which product is a <b>solid</b> (a precipitate)?', cols: 2, art: RULES,
        opts: C.opts(ansTxt, [C.fmt(p1) + ' only', C.fmt(p2) + ' only', 'Both', 'Neither: no reaction'].filter(function (x) { return x !== ansTxt; }).map(function (x) {
          return { h: x, fb: 'Check each product on the rules. ' + C.fmt(p1) + ': ' + solTxt(c1, a2) + '? ' + C.fmt(p2) + ': ' + solTxt(c2, a1) + '?' }; })),
        hint: 'Check each product separately. Look at its negative ion first, then the exceptions.',
        why: C.fmt(p1) + ' ' + solTxt(c1, a2) + '. ' + C.fmt(p2) + ' ' + solTxt(c2, a1) + '.' + (none ? ' Nothing forms a solid, so all the ions just stay dissolved: <b>no reaction</b>.' : ' A solid forms, so the reaction happens.') }
    ];
    var st = function (c, a) { return C.soluble(c, a) ? '(aq)' : '(s)'; };
    return {
      intro: '<p class="given-line">Predict the products:</p><div class="final eqbig">' + reac + ' → ?</div><p class="labnote">Both reactants are dissolved in water (aq).</p>',
      steps: steps,
      done: none ? '<div class="final eqbig">' + reac + ' → no reaction</div><p class="labnote">If you mixed them, every ion would stay dissolved. Nothing new forms.</p>'
        : '<div class="final eqbig">' + C.eqHtml(eq) + '</div>' + C.eqStrip(eq) + '<p class="labnote">' + C.fmt(p1) + ' ' + st(c1, a2) + ', ' + C.fmt(p2) + ' ' + st(c2, a1) + '. Balanced with the smallest whole numbers.</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-predict', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return srMetal('Zn', ['Cu', 'SO4']); }, function () { return srMetal('Cu', ['Zn', 'Cl']); }, function () { return srHalogen('Cl', ['K', 'Br']); }, function () { return dr(['Ag', 'NO3'], ['Na', 'Cl']); }, function () { return dr(['K', 'NO3'], ['Na', 'Cl']); }];
  C.ACT_PREDICT = {
    id: 'predict', title: 'Predict the Products', icon: '🔮', unit: [5],
    blurb: 'Single replacement with the activity series, double replacement with the solubility rules. Or no reaction!',
    top: '<div class="chips" id="prMode">' + [['mix', 'Mixed'], ['sr', 'Single replacement'], ['dr', 'Double replacement']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['sr', 'dr']) : mode; return m === 'dr' ? dr() : Math.random() < 0.25 ? srHalogen() : srMetal(); },
    mount: function (stage) {
      var b = stage.querySelector('#prMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_PREDICT.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: predicting products</summary><ul>' +
      '<li><b>Single replacement</b> (A + BC → AC + B): the element alone only replaces one that is <b>less active</b>. Metals: ' + C.METAL_SERIES.join(' &gt; ') + '. Halogens: F &gt; Cl &gt; Br &gt; I.</li>' +
      '<li><b>Double replacement</b> (AB + CD → AD + CB): the positive ions swap partners. It only happens if a <b>solid</b> (precipitate), water or a gas forms. Otherwise: no reaction.</li>' +
      '<li>Always build new formulas from the <b>charges</b>, never by copying the old numbers.</li>' +
      '<li>Elements alone that come in pairs: H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂.</li></ul>' + RULES + '</details>'
  };
})();
