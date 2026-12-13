/* asl.cool/chem: Formula & Name Builder (Chem Prep 3.1 covalent naming, 4.1 ionic naming and formulas).
   Ionic: find each ion and its charge, then add drawn ions until the charges cancel. Covalent: the prefixes. Both directions. */
(function () {
  'use strict';
  var C = window.Chem;
  var ROMAN = ['', 'I', 'II', 'III', 'IV'];
  var PRE = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'];
  /* positive ions. g = why it has that charge */
  var CAT = [
    { s: 'Li', n: 'lithium', q: 1, g: 'Lithium is in group 1, so it loses 1 electron' }, { s: 'Na', n: 'sodium', q: 1, g: 'Sodium is in group 1, so it loses 1 electron' },
    { s: 'K', n: 'potassium', q: 1, g: 'Potassium is in group 1, so it loses 1 electron' }, { s: 'Mg', n: 'magnesium', q: 2, g: 'Magnesium is in group 2, so it loses 2 electrons' },
    { s: 'Ca', n: 'calcium', q: 2, g: 'Calcium is in group 2, so it loses 2 electrons' }, { s: 'Ba', n: 'barium', q: 2, g: 'Barium is in group 2, so it loses 2 electrons' },
    { s: 'Al', n: 'aluminum', q: 3, g: 'Aluminum is in group 13, so it loses 3 electrons' }, { s: 'Zn', n: 'zinc', q: 2, g: 'Zinc is always 2+ (no Roman numeral needed)' },
    { s: 'Ag', n: 'silver', q: 1, g: 'Silver is always 1+ (no Roman numeral needed)' }, { s: 'NH4', n: 'ammonium', q: 1, g: 'Ammonium is a polyatomic ion: NH₄⁺ (on your polyatomic ion list)', poly: 1 },
    { s: 'Fe', n: 'iron', q: [2, 3], tm: 1 }, { s: 'Cu', n: 'copper', q: [1, 2], tm: 1 }, { s: 'Pb', n: 'lead', q: [2, 4], tm: 1 }, { s: 'Sn', n: 'tin', q: [2, 4], tm: 1 }, { s: 'Co', n: 'cobalt', q: [2, 3], tm: 1 }];
  var AN = [
    { s: 'F', n: 'fluoride', el: 'fluorine', q: -1, g: 'Fluorine is in group 17, so it gains 1 electron' }, { s: 'Cl', n: 'chloride', el: 'chlorine', q: -1, g: 'Chlorine is in group 17, so it gains 1 electron' },
    { s: 'Br', n: 'bromide', el: 'bromine', q: -1, g: 'Bromine is in group 17, so it gains 1 electron' }, { s: 'I', n: 'iodide', el: 'iodine', q: -1, g: 'Iodine is in group 17, so it gains 1 electron' },
    { s: 'O', n: 'oxide', el: 'oxygen', q: -2, g: 'Oxygen is in group 16, so it gains 2 electrons' }, { s: 'S', n: 'sulfide', el: 'sulfur', q: -2, g: 'Sulfur is in group 16, so it gains 2 electrons' },
    { s: 'N', n: 'nitride', el: 'nitrogen', q: -3, g: 'Nitrogen is in group 15, so it gains 3 electrons' }, { s: 'P', n: 'phosphide', el: 'phosphorus', q: -3, g: 'Phosphorus is in group 15, so it gains 3 electrons' },
    { s: 'OH', n: 'hydroxide', q: -1, poly: 1 }, { s: 'NO3', n: 'nitrate', q: -1, poly: 1 }, { s: 'SO4', n: 'sulfate', q: -2, poly: 1 }, { s: 'CO3', n: 'carbonate', q: -2, poly: 1 }, { s: 'PO4', n: 'phosphate', q: -3, poly: 1 }];
  /* Accel 3.5/4.1 extras: more ions, -ite ions, acetate, more metals with Roman numerals */
  var ACC_CAT = [{ s: 'Rb', n: 'rubidium', q: 1, g: 'Rubidium is in group 1, so it loses 1 electron' }, { s: 'Sr', n: 'strontium', q: 2, g: 'Strontium is in group 2, so it loses 2 electrons' },
    { s: 'Cr', n: 'chromium', q: [2, 3], tm: 1 }, { s: 'Mn', n: 'manganese', q: [2, 3, 4], tm: 1 }];
  var ACC_AN = [{ s: 'NO2', n: 'nitrite', q: -1, poly: 1 }, { s: 'SO3', n: 'sulfite', q: -2, poly: 1 }, { s: 'PO3', n: 'phosphite', q: -3, poly: 1 }, { s: 'C2H3O2', n: 'acetate', q: -1, poly: 1 }, { s: 'ClO3', n: 'chlorate', q: -1, poly: 1 }, { s: 'ClO2', n: 'chlorite', q: -1, poly: 1 },
    { s: 'Se', n: 'selenide', el: 'selenium', q: -2, g: 'Selenium is in group 16, so it gains 2 electrons' }];
  var ALLAN = AN.concat(ACC_AN);
  var FAKE = { NO2: ['NO3', 'N'], SO3: ['SO4', 'S'], PO3: ['PO4', 'P'], C2H3O2: ['CO3', 'OH'], NO3: ['NO2', 'N'], SO4: ['SO3', 'S'], CO3: ['CO2', 'C'], PO4: ['PO3', 'P'], OH: ['O', 'H'], ClO3: ['ClO2', 'Cl'], ClO2: ['ClO3', 'Cl'] };      // look-alikes students mix up
  var COV = [['C', 1, 'O', 1], ['C', 1, 'O', 2], ['N', 2, 'O', 1], ['N', 1, 'O', 1], ['N', 1, 'O', 2], ['N', 2, 'O', 3], ['N', 2, 'O', 4], ['N', 2, 'O', 5], ['S', 1, 'O', 2], ['S', 1, 'O', 3],
    ['C', 1, 'Cl', 4], ['P', 1, 'Cl', 3], ['P', 1, 'Cl', 5], ['S', 1, 'F', 6], ['P', 2, 'O', 5], ['Si', 1, 'O', 2], ['C', 1, 'S', 2], ['N', 1, 'F', 3], ['B', 1, 'F', 3], ['Cl', 2, 'O', 7],
    ['I', 1, 'F', 7], ['Xe', 1, 'F', 4], ['O', 1, 'F', 2], ['Si', 1, 'Cl', 4], ['P', 4, 'O', 10], ['P', 1, 'Br', 3], ['C', 1, 'Br', 4], ['B', 1, 'Cl', 3], ['N', 2, 'F', 4], ['S', 2, 'Cl', 2]];
  var NM = { C: 'carbon', N: 'nitrogen', O: 'oxygen', S: 'sulfur', P: 'phosphorus', Cl: 'chlorine', F: 'fluorine', Si: 'silicon', B: 'boron', Br: 'bromine', I: 'iodine', Xe: 'xenon' };
  var ROOT = { O: 'oxide', N: 'nitride', F: 'fluoride', Cl: 'chloride', Br: 'bromide', I: 'iodide', S: 'sulfide', P: 'phosphide', C: 'carbide' };

  function sup(q) { return '<sup>' + C.chargeTxt(q) + '</sup>'; }
  function ionTxt(s, q) { return C.fmt(s) + sup(q); }
  function pic(s, q, px) { var p = C.parseFormula(s); return C.molecule(p.atoms, p.order, { px: px || 34, charge: q, label: s }); }
  function gcd(a, b) { return C.gcd(a, b); }

  /* ---------- covalent names ---------- */
  function preFor(n, word) { var p = PRE[n]; if (/[ao]$/.test(p) && /^o/.test(word)) p = p.slice(0, -1); return p; }      // mono + oxide = monoxide, tetra + oxide = tetroxide
  function covName(a, n1, b, n2) { return (n1 > 1 ? PRE[n1] : '') + NM[a] + ' ' + preFor(n2, ROOT[b]) + ROOT[b]; }
  function covFormula(a, n1, b, n2) { return a + (n1 > 1 ? n1 : '') + b + (n2 > 1 ? n2 : ''); }

  function typeStep(ionic, nameTxt, parts) {
    return { type: 'choice', label: 'Kind of compound:', q: 'Is <b>' + nameTxt + '</b> ionic or covalent?', cols: 2,
      opts: C.opts(ionic ? 'Ionic (metal + nonmetal)' : 'Covalent (two nonmetals)', [{ h: ionic ? 'Covalent (two nonmetals)' : 'Ionic (metal + nonmetal)', fb: ionic ? 'Look at the first part. Is it a metal (or ammonium)?' : 'Are both elements nonmetals? Find them on the periodic table: right of the staircase. (Boron and silicon sit on the staircase, and they name like nonmetals here.)' }]),
      hint: 'Metal + nonmetal (or a polyatomic ion) = ionic. Two nonmetals = covalent. Only covalent names use prefixes like di- and tri-.',
      why: ionic ? parts + ' → <b>ionic</b>. Ionic names never use prefixes; the charges decide how many.' : parts + ' are both nonmetals → <b>covalent</b>. The prefixes tell you how many of each atom.' };
  }

  /* ---------- ionic ---------- */
  function ionic(dir, mixed, acc) {
    var cat, an, q, tries = 0, cats = acc ? CAT.concat(ACC_CAT) : CAT, ans = acc ? ALLAN : AN;
    do {
      cat = C.pick(cats); an = C.pick(ans); q = Array.isArray(cat.q) ? C.pick(cat.q) : cat.q; tries++;
    } while (tries < 80 && ((acc && ACC_CAT.indexOf(cat) < 0 && ACC_AN.indexOf(an) < 0) ||
      (an.s === 'N' || an.s === 'P') && (cat.tm || cat.poly || cat.s === 'Ag') ||
      q === 4 && (an.poly || an.q === -3) || (cat.s === 'Ag' && an.s === 'OH') || ((cat.s === 'Al' || (cat.s === 'Fe' && q === 3) || cat.s === 'Co') && an.s === 'CO3') ||
      (cat.s === 'NH4' && (an.s === 'OH')) || (cat.s === 'Cu' && q === 1 && an.poly)));
    return ionicProb(dir, mixed, cat, an, q);
  }
  function ionicProb(dir, mixed, cat, an, q) {
    var g = gcd(q, -an.q), nc = -an.q / g, na = q / g, f = C.formulaOf(cat.s, nc, an.s, na);
    var name = cat.n + (cat.tm ? '(' + ROMAN[q] + ')' : '') + ' ' + an.n;
    var catWhy = cat.tm ? 'The Roman numeral <b>(' + ROMAN[q] + ')</b> tells the charge: ' + ionTxt(cat.s, q) + '.' : cat.g + ': <b>' + ionTxt(cat.s, q) + '</b>.';
    var anWhy = an.poly ? '<b>' + C.cap(an.n) + '</b> is a polyatomic ion: <b>' + ionTxt(an.s, an.q) + '</b>. Find it on the back of your periodic table. It stays together as one piece.' :
      'An ending of <b>-ide</b> means one element: ' + an.el + '. ' + an.g + ': <b>' + ionTxt(an.s, an.q) + '</b>.';
    var parts = C.cap(cat.n) + ' is a metal and ' + (an.poly ? an.n + ' is a polyatomic ion' : an.el + ' is a nonmetal');
    if (cat.poly) parts = 'Ammonium (NH₄⁺) is a polyatomic ion, so it acts like a metal ion';
    var steps = [];
    if (dir === 'toF') {
      if (mixed) steps.push(typeStep(true, name, parts));
      var cq = Array.isArray(cat.q) ? cat.q : [cat.q];
      steps.push({ type: 'choice', label: 'Positive ion:', q: 'What is the <b>positive ion</b> in ' + name + '?', cols: 4, show: ionTxt(cat.s, q),
        opts: C.opts(ionTxt(cat.s, q), [1, 2, 3].filter(function (x) { return x !== q; }).map(function (x) { return { h: ionTxt(cat.s, x), fb: cat.tm ? 'Look at the Roman numeral in the name.' : 'Check which group ' + cat.n + ' is in.' }; }).slice(0, 2)
          .concat([{ h: ionTxt(cat.s === 'NH4' ? 'NH3' : cat.s === 'Co' ? 'C' : cat.s.charAt(0), q), fb: 'Check the symbol on the periodic table.' }])),
        hint: cat.tm ? 'Many transition metals (and Pb and Sn) can have more than one charge. The Roman numeral in the name gives it.' : 'Metals lose electrons. Group 1 = 1+, group 2 = 2+, group 13 = 3+.', why: catWhy });
      steps.push({ type: 'choice', label: 'Negative ion:', q: 'What is the <b>negative ion</b> in ' + name + '?', cols: 4, show: ionTxt(an.s, an.q),
        opts: C.opts(ionTxt(an.s, an.q), [{ h: ionTxt(an.s, an.q === -1 ? -2 : an.q + 1), fb: an.poly ? 'Check the charge on your polyatomic ion list.' : 'Check which group ' + (an.el || an.n) + ' is in.' }]
          .concat(an.poly ? FAKE[an.s].map(function (x) { return { h: ionTxt(x, an.q), fb: an.s === 'NO3' && x === 'N' ? 'N³⁻ is nitr<b>ide</b>. Nitr<b>ate</b> is the polyatomic ion.' : 'Close, but check the formula on your polyatomic ion list.' }; })
            : [{ h: ionTxt(an.s, -an.q), fb: 'Nonmetals <b>gain</b> electrons, so their ions are negative.' }])),
        hint: an.poly ? '-ate and -ite endings (and hydroxide) are polyatomic ions. Look on the back of your periodic table.' : '-ide means one element. Nonmetals gain electrons: group 17 = 1−, 16 = 2−, 15 = 3−.', why: anWhy });
      steps.push(buildStep(cat, q, an, nc, na, f));
      var wrong = [];
      if (/\(/.test(f)) wrong.push({ h: C.fmt(f.replace(/[()]/g, '')), fb: 'Without parentheses, the small number only belongs to the last atom. Put the polyatomic ion in ( ).' });
      if (nc !== na) wrong.push({ h: C.fmt(C.formulaOf(cat.s, na, an.s, nc)), fb: 'The counts are switched. Look at your ion counts again.' });
      if (g > 1) wrong.push({ h: C.fmt(C.formulaOf(cat.s, -an.q, an.s, q)), fb: 'Charges cancel, but ionic formulas use the <b>smallest</b> ratio. Reduce it.' });
      if (nc !== 1 || na !== 1) wrong.push({ h: C.fmt(C.formulaOf(cat.s, 1, an.s, 1)), fb: 'The charges don’t cancel with one of each.' });
      wrong.push({ h: C.fmt(an.s + cat.s), fb: 'The positive ion is always written first.' });
      steps.push({ type: 'choice', label: 'Formula:', q: 'Now write the <b>formula</b>.', cols: 2, show: C.fmt(f), opts: C.opts(C.fmt(f), wrong.slice(0, 3)),
        hint: 'Positive ion first. Write the count as a small number after each ion (skip 1). A polyatomic ion with a count of 2 or more goes in parentheses.',
        why: '<b>' + C.fmt(f) + '</b>' + (/\(/.test(f) ? ': the parentheses keep the polyatomic ion together.' : '.') });
      return { intro: '<p class="given-line">Write the formula for <b class="big">' + name + '</b></p>', steps: steps, done: function () { return '<div class="final">' + name + ' = ' + C.fmt(f) + '</div>' + zeroPic(cat.s, q, nc, an.s, an.q, na, f); } };
    }
    /* formula -> name */
    if (mixed) steps.push(typeStep(true, C.fmt(f), parts));
    steps.push({ type: 'choice', label: 'Negative ion:', q: 'What is the <b>negative ion</b> in ' + C.fmt(f) + '? (Start with this one: its charge never changes.)', cols: 2, show: ionTxt(an.s, an.q) + ' ' + an.n,
      opts: C.opts(ionTxt(an.s, an.q) + ' ' + an.n, an.poly ? FAKE[an.s].map(function (x, i) { var real = ALLAN.filter(function (z) { return z.s === x; })[0]; return { h: ionTxt(x, real ? real.q : an.q) + ' ' + (real ? real.n : C.NAMES[x] || x), fb: 'Look for the whole group of atoms in ( ) or after the metal: ' + C.fmt(an.s) + '.' }; })
        .concat([{ h: ionTxt(an.s, an.q) + ' ' + (/ite$/.test(an.n) ? an.n.replace(/ite$/, 'ate') : an.n.replace(/ate$/, 'ite').replace(/ide$/, 'ite')), fb: '-ate and -ite are different ions. Check your polyatomic ion list.' }])
        : [{ h: ionTxt(an.s, an.q) + ' ' + an.el, fb: 'As an ion, ' + an.el + ' gets the ending <b>-ide</b>.' }, { h: ionTxt(an.s, -an.q) + ' ' + an.n, fb: 'Nonmetal ions are negative.' }]),
      hint: an.poly ? 'Is there a group of atoms (often in parentheses)? That’s a polyatomic ion. Find its name on your list.' : 'A single nonmetal at the end gets the ending -ide.', why: anWhy });
    if (cat.tm) {
      var totalNeg = na * -an.q;
      steps.push({ type: 'num', label: 'Charge on ' + cat.n + ':', q: cat.n.charAt(0).toUpperCase() + cat.n.slice(1) + ' can have more than one charge. What is its charge in ' + C.fmt(f) + '? (Type just the number.)', ans: q,
        hint: 'Add up the negative charges: ' + na + ' × ' + (-an.q) + '. The ' + cat.n + ' ion' + (nc > 1 ? 's' : '') + ' must cancel that' + (nc > 1 ? ', shared between ' + nc + ' of them' : '') + '.',
        fb: function (v) { return v === totalNeg && nc > 1 ? 'That’s the total for all ' + nc + '. Divide it between them.' : v === na && na !== q ? 'That’s how many ' + an.n + ' ions there are. Multiply by each one’s charge.' : ''; },
        why: na + ' ' + an.n + (na > 1 ? 's' : '') + ' × (' + C.chargeTxt(an.q) + ') = −' + totalNeg + '. ' + (nc > 1 ? 'The ' + nc + ' ' + cat.n + ' ions share +' + totalNeg + ', so each is <b>+' + q + '</b>.' : 'So the ' + cat.n + ' must be <b>+' + q + '</b>.') + ' The name gets <b>(' + ROMAN[q] + ')</b>.' });
    }
    var bad = [];
    if (cat.tm) { bad.push({ h: cat.n + ' ' + an.n, fb: C.cap(cat.n) + ' can have more than one charge, so the name needs a Roman numeral.' }); bad.push({ h: cat.n + '(' + ROMAN[q === 2 ? 3 : 2] + ') ' + an.n, fb: 'Work out the charge again from the negative ions.' }); }
    else { bad.push({ h: cat.n + '(' + ROMAN[q] + ') ' + an.n, fb: C.cap(cat.n) + ' only has one charge, so it doesn’t get a Roman numeral.' }); }
    if (na > 1) bad.push({ h: cat.n + ' ' + preFor(na, an.n) + an.n, fb: 'Ionic names never use prefixes like di- or tri-. The charges decide how many.' });
    if (!an.poly) bad.push({ h: cat.n + ' ' + an.el, fb: 'The negative ion’s name ends in <b>-ide</b>.' });
    steps.push({ type: 'choice', label: 'Name:', q: 'What is the <b>name</b>?', cols: 2, show: name, opts: C.opts(name, bad.slice(0, 3)),
      hint: 'Name the positive ion (add a Roman numeral only for metals with more than one charge), then the negative ion. No prefixes.',
      why: '<b>' + name + '</b>' + (cat.tm ? ': the Roman numeral shows ' + cat.n + '’s charge.' : '.') });
    return { intro: '<p class="given-line">Name the compound <b class="big">' + C.fmt(f) + '</b></p>', steps: steps, done: function () { return zeroPic(cat.s, q, nc, an.s, an.q, na, f); } };
  }
  /* add drawn ions until the charges add to zero */
  function buildStep(cat, q, an, nc, na, f) {
    var ex = '<b>' + ionTxt(cat.s, q) + '</b> is +' + q + '. Each <b>' + ionTxt(an.s, an.q) + '</b> is \u2212' + (-an.q) + '. ' +
      (nc === 1 && na === 1 ? 'One of each: +' + q + ' + (' + an.q + ') = 0.' : nc + ' × (+' + q + ') + ' + na + ' × (' + an.q + ') = ' + (nc * q) + ' − ' + (na * -an.q) + ' = 0.');
    return { type: 'custom', label: 'Ions needed:', q: 'How many of each ion do you need so the charges add up to <b>zero</b>?', show: nc + ' ' + ionTxt(cat.s, q) + ' and ' + na + ' ' + ionTxt(an.s, an.q),
      hint: 'Use the + and − buttons and watch the charge total. Find the smallest number both charges go into (like 2 and 3 → 6).', why: ex,
      render: function (el, ok, bad) {
        var a = 1, b = 1;
        el.innerHTML = '<div class="builder"><div class="bcol"><div class="bhead">' + ionTxt(cat.s, q) + '</div><div class="bstep"><button class="step" data-w="a" data-d="-1">−</button><span class="bn" data-n="a">1</span><button class="step" data-w="a" data-d="1">+</button></div><div class="bpics" data-p="a"></div></div>' +
          '<div class="bcol"><div class="bhead">' + ionTxt(an.s, an.q) + '</div><div class="bstep"><button class="step" data-w="b" data-d="-1">−</button><span class="bn" data-n="b">1</span><button class="step" data-w="b" data-d="1">+</button></div><div class="bpics" data-p="b"></div></div></div>' +
          '<div class="chargebar"></div><div class="actions left"><button class="btn primary" data-bc>Check Answer</button></div>';
        function paint() {
          el.querySelector('[data-n="a"]').textContent = a; el.querySelector('[data-n="b"]').textContent = b;
          var pa = '', pb = ''; for (var i = 0; i < a; i++) pa += pic(cat.s, q, 50); for (var j = 0; j < b; j++) pb += pic(an.s, an.q, 50);
          el.querySelector('[data-p="a"]').innerHTML = pa; el.querySelector('[data-p="b"]').innerHTML = pb;
          var tot = a * q + b * an.q;
          el.querySelector('.chargebar').className = 'chargebar ' + (tot === 0 ? 'ok' : 'off');
          el.querySelector('.chargebar').innerHTML = 'Charge total: ' + a + ' × (+' + q + ') + ' + b + ' × (' + an.q + ') = <b>' + (tot > 0 ? '+' : '') + tot + '</b>' + (tot === 0 ? ' ✓ cancels' : tot > 0 ? ' (too positive)' : ' (too negative)');
        }
        el.querySelectorAll('.step').forEach(function (s) { s.onclick = function () { if (s.dataset.w === 'a') a = Math.max(1, Math.min(6, a + (+s.dataset.d))); else b = Math.max(1, Math.min(6, b + (+s.dataset.d))); paint(); }; });
        el.querySelector('[data-bc]').onclick = function () {
          var tot = a * q + b * an.q;
          if (tot !== 0) bad('The charges add up to ' + (tot > 0 ? '+' : '\u2212') + Math.abs(tot) + ', not 0. ' + (tot > 0 ? 'Add more negative ions (or fewer positive).' : 'Add more positive ions (or fewer negative).'));
          else if (a !== nc || b !== na) bad('The charges cancel, but you can use fewer. Ionic formulas use the <b>smallest</b> numbers.');
          else ok();
        };
        paint();
      } };
  }
  /* the charges cancelling, acted out: the ions slide in, each red + charge meets one blue − charge and they cancel
     with a flash, until the total is 0. Then the formula. 8 s loop. */
  var SUBD = '₀₁₂₃₄₅₆₇₈₉', SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function uniF(s) { return s.replace(/\d/g, function (d) { return SUBD[d]; }); }
  function uniQ(q) { var a = Math.abs(q); return (a > 1 ? SUPD[a] : '') + (q > 0 ? '⁺' : '⁻'); }
  function zeroPic(cs, q, nc, as, aq, na, f) {
    var W = 320, H = 196, D = 8, s0 = 0.8, s1 = 2.2, yc = 52, ya = 168, tc = 82, ta = 138, mid = 110, h = '', sx = 70;
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    function row(n, lab, y, sign) {
      var w = Math.max(40, lab.length * 8.5 + 14), gap = 14, tot = n * w + (n - 1) * gap, out = [];
      for (var i = 0; i < n; i++) out.push({ x: W / 2 - tot / 2 + w / 2 + i * (w + gap), y: y, w: w });
      return out;
    }
    var cl = uniF(cs) + uniQ(q), al = uniF(as) + uniQ(aq), C1 = row(nc, cl, yc), A1 = row(na, al, ya), plus = [], minus = [];
    function ion(p, lab, fill, dx) {
      return '<g opacity="0"><animateTransform attributeName="transform" type="translate" values="' + dx + ' 0;' + dx + ' 0;0 0;0 0" keyTimes="0;' + k(s0) + ';' + k(s1) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' + an('opacity', [0, 1, 1, 0, 0], [0, 0.5, D - 0.5, D - 0.2, D]) +
        '<rect x="' + (p.x - p.w / 2).toFixed(1) + '" y="' + (p.y - 17) + '" width="' + p.w.toFixed(1) + '" height="34" rx="17" fill="' + fill + '" stroke="rgba(255,255,255,.35)"/>' +
        '<text x="' + p.x.toFixed(1) + '" y="' + (p.y + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">' + lab + '</text></g>';
    }
    C1.forEach(function (p) { h += ion(p, cl, '#dc2626', -sx); for (var j = 0; j < q; j++) plus.push(p.x + (j - (q - 1) / 2) * 17); });
    A1.forEach(function (p) { h += ion(p, al, '#2563eb', sx); for (var j = 0; j < -aq; j++) minus.push(p.x + (j - (-aq - 1) / 2) * 17); });
    var T = plus.length, gap2 = Math.min(0.42, 2.4 / T), c0 = s1 + 0.5, cEnd = c0 + (T - 1) * gap2 + 0.45;
    for (var i = 0; i < T; i++) {
      var tk = c0 + i * gap2, px = plus[i], mx = minus[i], m = (px + mx) / 2;
      [[px, tc, -sx, '#dc2626', '+'], [mx, ta, sx, '#2563eb', '−']].forEach(function (z) {
        h += '<g opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, 0.4, 0.6, tk + 0.35, tk + 0.45, D]) +
          '<animateTransform attributeName="transform" type="translate" values="' + [z[2] + ' 0', z[2] + ' 0', '0 0', '0 0', (m - z[0]).toFixed(1) + ' ' + (mid - z[1]), (m - z[0]).toFixed(1) + ' ' + (mid - z[1])].join(';') + '" keyTimes="' + [0, s0, s1, tk, tk + 0.35, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
          '<circle cx="' + z[0].toFixed(1) + '" cy="' + z[1] + '" r="7.5" fill="' + z[3] + '" stroke="#fff" stroke-width="1.2"/><text x="' + z[0].toFixed(1) + '" y="' + (z[1] + 4) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + z[4] + '</text></g>';
      });
      h += '<circle cx="' + m.toFixed(1) + '" cy="' + mid + '" r="0" fill="#f5c537">' + an('r', [0, 0, 12, 12], [0, tk + 0.33, tk + 0.55, D]) + an('opacity', [0, 0, 0.9, 0, 0], [0, tk + 0.33, tk + 0.36, tk + 0.6, D]) + '</circle>';
    }
    var cap = function (txt, a, b, col, y, size) {
      return '<text x="' + W / 2 + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="800" fill="' + col + '" font-family="system-ui,sans-serif" opacity="0">' + an('opacity', [0, 0, 1, 1, 0, 0], [0, a, a + 0.2, b - 0.2, b, D]) + txt + '</text>';
    };
    h += cap(nc + ' × (+' + q + ') = +' + nc * q + '   and   ' + na + ' × (−' + (-aq) + ') = −' + na * -aq, 0.4, c0, '#eef0fa', 20, 12.5) +
      cap('Each + cancels one −', c0, cEnd + 0.3, '#f5c537', 20, 13) +
      cap('Total charge: 0 ✓', cEnd + 0.3, D - 0.2, '#f5c537', 20, 14) + cap(uniF(f), cEnd + 0.3, D - 0.2, '#eef0fa', mid + 9, 26);
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="The charges cancel to zero">' + h + '</svg></div>';
  }

  /* ---------- covalent ---------- */
  function covalent(dir, mixed, pick) {
    var m = pick || C.pick(COV), a = m[0], n1 = m[1], b = m[2], n2 = m[3], name = covName(a, n1, b, n2), f = covFormula(a, n1, b, n2), steps = [];
    var parts = C.cap(NM[a]) + ' and ' + NM[b];
    var p1 = n1 > 1 ? PRE[n1] : '', p2 = preFor(n2, ROOT[b]);
    if (dir === 'toF') {
      if (mixed) steps.push(typeStep(false, name, parts));
      steps.push({ type: 'num', label: 'How many ' + NM[a] + ':', q: 'How many <b>' + NM[a] + '</b> atoms does <b>' + name.split(' ')[0] + '</b> mean?', ans: n1,
        hint: 'No prefix on the first element means 1. Prefixes: mono 1, di 2, tri 3, tetra 4, penta 5, hexa 6, hepta 7, octa 8, nona 9, deca 10.',
        why: n1 > 1 ? '<b>' + PRE[n1] + '</b> = ' + n1 + '.' : 'No prefix on the first element = <b>1</b>. (We never say mono first.)' });
      steps.push({ type: 'num', label: 'How many ' + NM[b] + ':', q: 'How many <b>' + NM[b] + '</b> atoms does <b>' + name.split(' ')[1] + '</b> mean?', ans: n2,
        hint: 'Mono 1, di 2, tri 3, tetra 4, penta 5, hexa 6, hepta 7, octa 8, nona 9, deca 10.', why: '<b>' + (p2 || PRE[n2]) + '</b> = ' + n2 + '.' });
      var w = [{ h: C.fmt(covFormula(a, n2, b, n1)), fb: 'Switched. The first prefix goes with the first element.' }, { h: C.fmt(a + b), fb: 'Covalent formulas use the prefixes to show how many.' }];
      if (n1 > 1 || n2 > 1) w.push({ h: C.fmt(b + (n2 > 1 ? n2 : '') + a + (n1 > 1 ? n1 : '')), fb: 'Write the elements in the same order as the name.' });
      w.push({ h: C.fmt(covFormula(a, n1, b, n2 + 1)), fb: 'Check the prefix on ' + NM[b] + ' again.' });
      steps.push({ type: 'choice', label: 'Formula:', q: 'Now write the <b>formula</b>.', cols: 2, show: C.fmt(f), opts: C.opts(C.fmt(f), w), hint: 'Symbols in the same order as the name; the count goes after each one as a small number (skip 1).',
        why: '<b>' + C.fmt(f) + '</b>. Don’t reduce a covalent formula: write exactly the numbers the prefixes give you.' });
      return { intro: '<p class="given-line">Write the formula for <b class="big">' + name + '</b></p>', steps: steps, done: function () { var p = C.parseFormula(f), mol = C.molecule(p.atoms, p.order, { px: 70, label: f }); return (mol ? '<div class="ionrow">' + mol + '</div>' : '') + '<div class="final">' + name + ' = ' + C.fmt(f) + '</div>'; } };
    }
    if (mixed) steps.push(typeStep(false, C.fmt(f), parts));
    steps.push({ type: 'choice', label: 'First word:', q: 'How do you name the <b>' + C.fmt(a + (n1 > 1 ? n1 : '')) + '</b> part?', cols: 2, show: p1 + NM[a],
      opts: C.opts(p1 + NM[a], n1 === 1 ? [{ h: 'mono' + NM[a], fb: 'Never put mono on the <b>first</b> element. No prefix means one.' }, { h: 'di' + NM[a], fb: 'There is only one ' + NM[a] + ' atom.' }]
        : [{ h: NM[a], fb: 'There are ' + n1 + ' ' + NM[a] + ' atoms; the prefix shows that.' }, { h: PRE[n1 + 1] + NM[a], fb: 'Count the ' + a + ' atoms again.' }]),
      hint: 'Element name, with a prefix if there is more than one. Never mono on the first element.', why: n1 > 1 ? n1 + ' ' + NM[a] + ' atoms = <b>' + PRE[n1] + NM[a] + '</b>.' : 'One ' + NM[a] + ' and it’s first, so no prefix: <b>' + NM[a] + '</b>.' });
    steps.push({ type: 'choice', label: 'Second word:', q: 'How do you name the <b>' + C.fmt(b + (n2 > 1 ? n2 : '')) + '</b> part?', cols: 2, show: p2 + ROOT[b],
      opts: C.opts(p2 + ROOT[b], [{ h: ROOT[b], fb: 'The second element always gets a prefix, even mono.' }, { h: PRE[n2] + NM[b], fb: 'The second element ends in <b>-ide</b>.' }, { h: preFor(n2 === 1 ? 2 : n2 - 1, ROOT[b]) + ROOT[b], fb: 'Count the ' + b + ' atoms again.' }]),
      hint: 'Prefix + the element’s name ending in -ide. The second element always gets a prefix, even mono.',
      why: n2 + ' ' + NM[b] + ' = <b>' + p2 + ROOT[b] + '</b>' + (p2 !== PRE[n2] ? ' (the extra vowel drops before “oxide”: ' + PRE[n2] + ' + oxide → ' + p2 + 'oxide)' : '') + '.' });
    return { intro: '<p class="given-line">Name the compound <b class="big">' + C.fmt(f) + '</b></p>', steps: steps, done: function () { var p = C.parseFormula(f), mol = C.molecule(p.atoms, p.order, { px: 70, label: f }); return (mol ? '<div class="ionrow">' + mol + '</div>' : '') + '<div class="final">' + C.fmt(f) + ' = ' + name + '</div>'; } };
  }

  C.cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var MODE_KEY = 'aslcool-chem-names', mode = 'mix';
  try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0;
  function byS(list, s) { return list.filter(function (x) { return x.s === s; })[0]; }
  var EXAMPLES = [
    function () { return ionicProb('toF', false, byS(CAT, 'Ca'), byS(AN, 'NO3'), 2); },
    function () { return ionicProb('toN', false, byS(CAT, 'Fe'), byS(AN, 'O'), 3); },
    function () { return covalent('toF', false, ['N', 2, 'O', 4]); },
    function () { return covalent('toN', false, ['P', 1, 'Cl', 5]); }];
  C.ACT_NAMES = {
    id: 'names', title: 'Formula & Name Builder', icon: '🧪', unit: [6, 7], blurb: 'Ionic and covalent compounds: name → formula and formula → name.',
    accelMake: function () { return C.tw(ionic(Math.random() < 0.5 ? 'toF' : 'toN', false, true), 'acc'); },
    top: '<div class="chips" id="nmMode">' + [['mix', 'Mixed (tell ionic from covalent)'], ['ion', 'Ionic only (4.1)'], ['cov', 'Covalent only (3.1)'], ['acc', '⚡ More ions: -ite, acetate, chlorate, Mn, Cr']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EXAMPLES[exN++ % EXAMPLES.length](); },
    make: function () {
      var dir = Math.random() < 0.5 ? 'toF' : 'toN', mixed = mode === 'mix', ionicOne = mode === 'ion' || mode === 'acc' || (mode === 'mix' && Math.random() < 0.6);
      return ionicOne ? C.tw(ionic(dir, mixed, mode === 'acc'), mode === 'acc' ? 'acc' : 'ion') : C.tw(covalent(dir, mixed), 'cov');
    },
    mount: function (stage) {
      var box = stage.querySelector('#nmMode'); if (!box) return;
      box.querySelectorAll('.chipbtn').forEach(function (b) { b.onclick = function () { mode = b.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} box.querySelectorAll('.chipbtn').forEach(function (x) { x.classList.toggle('on', x === b); }); C.ACT_NAMES.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: naming rules</summary><ul>' +
      '<li><b>Ionic</b> (metal + nonmetal, or a polyatomic ion): name the positive ion, then the negative ion. One-element negative ions end in <b>-ide</b>. <b>No prefixes.</b></li>' +
      '<li><b>Roman numerals</b> only for metals with more than one charge (like iron, copper, lead, tin): iron(III) = Fe³⁺.</li>' +
      '<li><b>Ionic formulas</b>: add ions until the charges add to zero, using the smallest numbers. Polyatomic ion with a count of 2+ goes in ( ).</li>' +
      '<li><b>Covalent</b> (two nonmetals; B and Si count too): prefixes tell how many. mono 1, di 2, tri 3, tetra 4, penta 5, hexa 6, hepta 7, octa 8, nona 9, deca 10. Never mono on the first element.</li>' +
      '<li>Common polyatomic ions: NH₄⁺ ammonium, OH⁻ hydroxide, NO₃⁻ nitrate, SO₄²⁻ sulfate, CO₃²⁻ carbonate, PO₄³⁻ phosphate.</li></ul></details>'
  };
})();
