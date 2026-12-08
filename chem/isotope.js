/* asl.cool/chem: Atom & Isotope Table (Chem Prep 1.3 isotopic notation table, 2.1 ions).
   A table row fills in as the student works, step by step; the atom is drawn as a Bohr model at the end (elements 1-20). */
(function () {
  'use strict';
  var C = window.Chem;
  var EL = [[1, 'H', 'Hydrogen', [1, 2, 3]], [2, 'He', 'Helium', [3, 4]], [3, 'Li', 'Lithium', [6, 7]], [4, 'Be', 'Beryllium', [9]], [5, 'B', 'Boron', [10, 11]],
    [6, 'C', 'Carbon', [12, 13, 14]], [7, 'N', 'Nitrogen', [14, 15]], [8, 'O', 'Oxygen', [16, 17, 18]], [9, 'F', 'Fluorine', [19]], [10, 'Ne', 'Neon', [20, 21, 22]],
    [11, 'Na', 'Sodium', [23, 24]], [12, 'Mg', 'Magnesium', [24, 25, 26]], [13, 'Al', 'Aluminum', [27]], [14, 'Si', 'Silicon', [28, 29, 30]], [15, 'P', 'Phosphorus', [31, 32]],
    [16, 'S', 'Sulfur', [32, 33, 34]], [17, 'Cl', 'Chlorine', [35, 37]], [18, 'Ar', 'Argon', [36, 38, 40]], [19, 'K', 'Potassium', [39, 40, 41]], [20, 'Ca', 'Calcium', [40, 42, 44]],
    [26, 'Fe', 'Iron', [54, 56, 57]], [29, 'Cu', 'Copper', [63, 65]], [30, 'Zn', 'Zinc', [64, 66]], [35, 'Br', 'Bromine', [79, 81]], [47, 'Ag', 'Silver', [107, 109]],
    [53, 'I', 'Iodine', [127, 131]], [79, 'Au', 'Gold', [197]], [92, 'U', 'Uranium', [235, 238]]];
  var BYZ = {}; EL.forEach(function (e) { BYZ[e[0]] = e; });
  var ION = { Li: 1, Na: 1, K: 1, Be: 2, Mg: 2, Ca: 2, Al: 3, N: -3, O: -2, F: -1, P: -3, S: -2, Cl: -1, Br: -1, I: -1 };
  C.ELEMENTS = EL;

  function shells(e) { var out = [], cap = [2, 8, 8, 2]; for (var i = 0; i < cap.length && e > 0; i++) { out.push(Math.min(e, cap[i])); e -= cap[i]; } return out; }
  function iso(sym, A, Z, q) {
    return '<span class="iso"><span class="iso-n"><span>' + A + '</span><span>' + Z + '</span></span><span class="iso-s">' + sym + '</span>' + (q ? '<sup class="iso-q">' + C.chargeTxt(q) + '</sup>' : '') + '</span>';
  }
  function qTxt(q) { return q === 0 ? '0' : (q > 0 ? '+' : '−') + Math.abs(q); }
  var uid = 0;

  /* one problem. kind: 'name' (Carbon-14), 'symbol' (the notation, maybe an ion), 'pne' (protons, neutrons, electrons given) */
  function make(kind, e, A, q) {
    var Z = e[0], sym = e[1], nm = e[2], N = A - Z, E = Z - q, id = 'iso' + (++uid), isIon = !!q;
    var cols = [['name', 'Isotope name'], ['sym', 'Symbol'], ['z', 'Atomic #'], ['a', 'Mass #'], ['p', 'Protons'], ['n', 'Neutrons'], ['e', 'Electrons']];
    if (isIon || kind === 'pne') cols.push(['q', 'Charge']);
    var val = { name: nm + '-' + A, sym: iso(sym, A, Z, q), z: Z, a: A, p: Z, n: N, e: E, q: qTxt(q) };
    var given = kind === 'name' ? ['name'] : kind === 'symbol' ? ['sym', 'q'] : ['p', 'n', 'e'];
    function fill(k) { return function () { var td = document.querySelector('#' + id + ' [data-c="' + k + '"]'); if (td) { td.innerHTML = val[k]; td.classList.add('filled'); } }; }
    var table = '<div class="tablewrap"><table class="isotab" id="' + id + '"><tr>' + cols.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '</tr><tr>' +
      cols.map(function (c) { var g = given.indexOf(c[0]) >= 0; return '<td data-c="' + c[0] + '" class="' + (g ? 'given' : '') + '">' + (g ? val[c[0]] : '?') + '</td>'; }).join('') + '</tr></table></div>';
    var intro, steps = [];
    var zStep = { type: 'num', label: 'Atomic number:', q: 'What is the <b>atomic number</b> of ' + nm.toLowerCase() + '?', ans: Z,
      hint: 'Find ' + nm.toLowerCase() + ' (' + sym + ') on your periodic table. The atomic number is the whole number in its box.',
      why: nm + ' (' + sym + ') is element number <b>' + Z + '</b> on the periodic table.', after: fill('z') };
    var pStep = { type: 'num', label: 'Protons:', q: 'How many <b>protons</b>?', ans: Z, hint: 'Protons always equal the atomic number.',
      why: 'Protons = atomic number = <b>' + Z + '</b>. The number of protons is what makes it ' + nm.toLowerCase() + '.', after: fill('p') };
    var aStepName = { type: 'num', label: 'Mass number:', q: 'What is the <b>mass number</b>?', ans: A, hint: 'Look at the number after the dash in ' + nm + '-' + A + '.',
      why: 'The number after the name is the mass number: <b>' + A + '</b>. Mass number = protons + neutrons.', after: fill('a') };
    var nStep = { type: 'num', label: 'Neutrons:', q: 'How many <b>neutrons</b>?', ans: N,
      hint: 'Neutrons = mass number − atomic number.',
      fb: function (v) { return v === A + Z ? 'You added. Neutrons = mass number <b>minus</b> atomic number.' : v === A ? 'That’s the mass number (protons + neutrons together). Take away the protons.' : v === Z ? 'That’s the number of protons. Neutrons = mass number − atomic number.' : ''; },
      why: 'Neutrons = mass number − atomic number = ' + A + ' − ' + Z + ' = <b>' + N + '</b>.', after: fill('n') };
    var eStep = { type: 'num', label: 'Electrons:', q: 'How many <b>electrons</b>?', ans: E,
      hint: isIon ? 'Electrons are negative. A ' + (q > 0 ? 'positive' : 'negative') + ' charge means the atom ' + (q > 0 ? 'lost' : 'gained') + ' electrons. Start with the protons.' : 'This atom has no charge, so the + and − cancel out.',
      fb: function (v) { return isIon && v === Z + q ? 'Other way! A ' + (q > 0 ? 'positive charge means electrons were <b>lost</b>' : 'negative charge means electrons were <b>gained</b>') + '.' : isIon && v === Z ? 'That would be a neutral atom. This one has a charge of ' + C.chargeTxt(q) + '.' : ''; },
      why: isIon ? (q > 0 ? 'A charge of ' + C.chargeTxt(q) + ' means it <b>lost</b> ' + q + ' electron' + (q > 1 ? 's' : '') + ': ' + Z + ' − ' + q + ' = <b>' + E + '</b>. More protons than electrons makes it positive.'
        : 'A charge of ' + C.chargeTxt(q) + ' means it <b>gained</b> ' + (-q) + ' electron' + (q < -1 ? 's' : '') + ': ' + Z + ' + ' + (-q) + ' = <b>' + E + '</b>. More electrons than protons makes it negative.')
        : 'A neutral atom has the same number of electrons as protons: <b>' + E + '</b>. The + and − cancel.', after: fill('e') };
    var others = EL.filter(function (x) { return x[0] !== Z; });
    var symStep = { type: 'choice', label: 'Isotope symbol:', q: 'Which is the correct <b>isotope symbol</b>?', cols: 4, show: iso(sym, A, Z, q),
      opts: C.opts(iso(sym, A, Z, q), [{ h: iso(sym, Z, A, q), fb: 'The top and bottom are switched. The mass number (bigger) goes on top.' }, { h: iso(sym, N, Z, q), fb: 'The top number is the mass number (protons + neutrons), not just the neutrons.' },
        { h: iso(C.pick(others)[1], A, Z, q), fb: 'Check the element symbol. The atomic number decides the element.' }]),
      hint: 'Mass number on top, atomic number on the bottom, then the element symbol' + (isIon ? ', and the charge at the top right' : '') + '.',
      why: 'Mass number (' + A + ') on top, atomic number (' + Z + ') on the bottom' + (isIon ? ', charge (' + C.chargeTxt(q) + ') at the top right' : '') + '.', after: fill('sym') };
    if (kind === 'name') {
      intro = '<p class="given-line">Fill in the row for <b>' + nm + '-' + A + '</b>.</p>' + table;
      steps = [zStep, pStep, aStepName, nStep, eStep, symStep];
    } else if (kind === 'symbol') {
      intro = '<p class="given-line">Fill in the row for ' + iso(sym, A, Z, q) + (isIon ? ' <span class="note">(an ion: it has a charge)</span>' : '') + '</p>' + table;
      var pS = Object.assign({}, pStep, { hint: 'Protons = the atomic number: the <b>bottom</b> number.', why: 'Protons = the bottom number (atomic number) = <b>' + Z + '</b>.' });
      var aS = { type: 'num', label: 'Mass number:', q: 'What is the <b>mass number</b>?', ans: A, hint: 'It’s the top number.', why: 'The mass number is the <b>top</b> number: <b>' + A + '</b>.', after: fill('a') };
      var zS = Object.assign({}, zStep, { hint: 'It’s the bottom number in the symbol.', why: 'The bottom number is the atomic number: <b>' + Z + '</b>.' });
      var nameS = { type: 'choice', label: 'Isotope name:', q: 'What is its <b>isotope name</b>?', cols: 2,
        opts: C.opts(nm + '-' + A, [{ h: nm + '-' + Z, fb: 'The name uses the mass number (the top number), not the atomic number.' }, { h: nm + '-' + N, fb: 'The name uses the mass number (protons + neutrons), not the neutrons.' }, { h: C.pick(others)[2] + '-' + A, fb: 'Check which element has atomic number ' + Z + '.' }]),
        hint: 'Element name, a dash, then the mass number.', why: 'Element name + mass number: <b>' + nm + '-' + A + '</b>.' + (isIon ? ' (The charge doesn’t change the isotope name.)' : ''), after: fill('name') };
      steps = [zS, pS, aS, nStep, eStep, nameS];
      if (isIon) { steps.splice(5, 0, { type: 'choice', label: 'Kind of ion:', q: 'Is ' + iso(sym, A, Z, q) + ' a <b>cation</b> or an <b>anion</b>?', cols: 2,
        opts: C.opts(q > 0 ? 'Cation (positive)' : 'Anion (negative)', [{ h: q > 0 ? 'Anion (negative)' : 'Cation (positive)', fb: 'Look at the sign of the charge.' }]),
        hint: 'Cation = positive ion (metals lose electrons). Anion = negative ion (nonmetals gain electrons).',
        why: q > 0 ? 'Positive = <b>cation</b>. ' + nm + ' is a metal: it loses electrons.' : 'Negative = <b>anion</b>. ' + nm + ' is a nonmetal: it gains electrons. Its name becomes ' + ionName(nm) + '.' }); }
    } else {
      intro = '<p class="given-line">An atom has <b>' + Z + ' protons</b>, <b>' + N + ' neutrons</b> and <b>' + E + ' electrons</b>. Fill in the rest of its row.</p>' + table;
      var near = [BYZ[Z - 1], BYZ[Z + 1], BYZ[N], BYZ[E]].filter(function (x) { return x && x[0] !== Z; });
      while (near.length < 3) near.push(C.pick(others));
      var elS = { type: 'choice', label: 'Element:', q: 'Which <b>element</b> is it?', cols: 2,
        opts: C.opts(nm + ' (' + sym + ')', near.map(function (x) { return { h: x[2] + ' (' + x[1] + ')', fb: x[0] === N ? 'That element has ' + N + ' protons. Neutrons don’t decide the element.' : x[0] === E && E !== Z ? 'Electrons can change when an atom becomes an ion. Protons decide the element.' : 'Count the protons again. Which element has ' + Z + '?' }; })),
        hint: 'Only the <b>protons</b> decide the element. Find atomic number ' + Z + ' on the periodic table.',
        why: Z + ' protons = atomic number ' + Z + ' = <b>' + nm + '</b>, every time.', after: function () { fill('z')(); } };
      var aS2 = { type: 'num', label: 'Mass number:', q: 'What is the <b>mass number</b>?', ans: A, hint: 'Mass number = protons + neutrons.',
        fb: function (v) { return v === Z + N + E ? 'Electrons are so light they don’t count. Add only protons and neutrons.' : ''; },
        why: 'Mass number = protons + neutrons = ' + Z + ' + ' + N + ' = <b>' + A + '</b>. Electrons are too light to count.', after: function () { fill('a')(); fill('name')(); } };
      var qS = { type: 'num', label: 'Charge:', q: 'What is its <b>charge</b>? (Type 0 if it has none. Use − for negative, like -2.)', ans: q,
        hint: 'Charge = protons − electrons.', fb: function (v) { return v === -q && q ? 'Right size, wrong sign. Protons (+) minus electrons (−).' : ''; },
        why: 'Charge = protons − electrons = ' + Z + ' − ' + E + ' = <b>' + qTxt(q) + '</b>.' + (q ? ' ' + (q > 0 ? 'It lost electrons, so it is a cation.' : 'It gained electrons, so it is an anion.') : ' Equal numbers, so it is neutral.'), after: fill('q') };
      steps = [elS, aS2, qS, symStep];
    }
    return {
      intro: intro, steps: steps,
      done: function () { return Z <= 20 ? '<div class="bohrbox">' + C.bohr(Z, N, shells(E), 190, nm + '-' + A + (q ? ' ion (' + C.chargeTxt(q) + ')' : '')) + '<div class="bohrkey"><span class="k p">+</span> proton <span class="k n"></span> neutron <span class="k e">−</span> electron<br><small>(a big nucleus is drawn with fewer balls)</small></div></div>' : ''; }
    };
  }
  function ionName(nm) { var r = { Nitrogen: 'nitride', Oxygen: 'oxide', Fluorine: 'fluoride', Phosphorus: 'phosphide', Sulfur: 'sulfide', Chlorine: 'chloride', Bromine: 'bromide', Iodine: 'iodide' }; return r[nm] || nm.toLowerCase(); }

  var exN = 0, EXAMPLES = [function () { return make('name', BYZ[6], 14, 0); }, function () { return make('symbol', BYZ[12], 24, 2); }, function () { return make('pne', BYZ[17], 35, -1); }];
  C.ACT_ISOTOPE = {
    id: 'isotope', title: 'Atom & Isotope Table', icon: '⚛️', unit: [1, 2], blurb: 'Protons, neutrons, electrons, mass number and isotope symbols, one box at a time. Includes ions.',
    example: function () { return EXAMPLES[exN++ % EXAMPLES.length](); },
    make: function () {
      var kind = C.pick(['name', 'symbol', 'symbol', 'pne']), e = C.pick(Math.random() < 0.8 ? EL.slice(0, 20) : EL), A = C.pick(e[3]), q = 0;
      if (kind !== 'name' && ION[e[1]] && Math.random() < 0.5) q = ION[e[1]];
      return make(kind, e, A, q);
    },
    ref: '<details class="card help"><summary>Cheat sheet: the parts of an atom</summary><ul>' +
      '<li><b>Protons</b> (+): in the nucleus. Protons = atomic number. They decide the element.</li>' +
      '<li><b>Neutrons</b> (no charge): in the nucleus. Neutrons = mass number − atomic number.</li>' +
      '<li><b>Electrons</b> (−): in the electron cloud around the nucleus. Neutral atom: electrons = protons. Ion: electrons = protons − charge.</li>' +
      '<li><b>Mass number</b> = protons + neutrons. <b>Isotopes</b> = same element, different number of neutrons (Carbon-12 and Carbon-14).</li>' +
      '<li><b>Isotope symbol</b>: mass number top left, atomic number bottom left, charge top right.</li></ul></details>'
  };
})();
