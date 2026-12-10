/* asl.cool/chem: Ion Maker (Chem Prep 2.1: how atoms become ions). Students add or take away electrons on a Bohr model
   until the outer shell is full, then name the ion and give its charge. */
(function () {
  'use strict';
  var C = window.Chem;
  /* symbol, name, Z, neutrons (most common isotope), ion name */
  var ELS = [['Li', 'lithium', 3, 4], ['Be', 'beryllium', 4, 5], ['N', 'nitrogen', 7, 7, 'nitride'], ['O', 'oxygen', 8, 8, 'oxide'], ['F', 'fluorine', 9, 10, 'fluoride'],
    ['Na', 'sodium', 11, 12], ['Mg', 'magnesium', 12, 12], ['Al', 'aluminum', 13, 14], ['P', 'phosphorus', 15, 16, 'phosphide'], ['S', 'sulfur', 16, 16, 'sulfide'],
    ['Cl', 'chlorine', 17, 18, 'chloride'], ['K', 'potassium', 19, 20], ['Ca', 'calcium', 20, 20]];
  function shellsOf(z) { var s = [], cap = [2, 8, 8, 2], left = z; for (var i = 0; left > 0; i++) { var n = Math.min(cap[i], left); s.push(n); left -= n; } return s; }
  function ch(q) { return q === 0 ? '0' : Math.abs(q) + (q > 0 ? '+' : '−'); }
  function sup(q) { return q === 0 ? '' : '<sup>' + C.chargeTxt(q) + '</sup>'; }
  function grp(z) { return { 3: 1, 11: 1, 19: 1, 4: 2, 12: 2, 20: 2, 13: 13, 7: 15, 15: 15, 8: 16, 16: 16, 9: 17, 17: 17 }[z]; }
  function prob(el) {
    var sym = el[0], nm = el[1], z = el[2], nn = el[3], sh = shellsOf(z), val = sh[sh.length - 1], metal = val <= 3;
    var change = metal ? -val : 8 - val, q = -change, e = z + change, ionNm = metal ? nm + ' ion' : el[4] + ' ion';
    var g = grp(z);
    var fullShells = metal ? sh.slice(0, -1) : sh.slice(0, -1).concat([8]);
    return {
      intro: '<p class="given-line">Turn a <b>' + nm + '</b> atom (' + sym + ') into an ion.</p><div class="bohrbox"><div>' + C.bohr(z, nn, sh, 190, sym, { outer: true }) + '</div><div class="bohrkey"><b>' + nm.charAt(0).toUpperCase() + nm.slice(1) + ' atom</b><br>' + z + ' protons <span class="k p">+</span><br>' + nn + ' neutrons <span class="k n"></span><br>' + z + ' electrons <span class="k e">−</span><br>Charge: 0 (protons = electrons)</div></div>',
      steps: [
        { type: 'num', label: 'Valence electrons:', q: 'How many <b>valence electrons</b> (electrons in the outer ring) does ' + sym + ' have?', ans: val,
          fb: function (v) { return v === z ? 'That’s ALL the electrons. Count only the outer ring.' : 'Count the dots on the outermost ring only. Group ' + g + ' → ' + (g > 12 ? g - 10 : g) + '.'; },
          hint: 'Count the electrons on the outermost ring. Shortcut: group 1 → 1, group 2 → 2, group 13 → 3 … group 17 → 7.', why: sym + ' is in group ' + g + ': ' + val + ' valence electron' + (val > 1 ? 's' : '') + '.' },
        { type: 'choice', label: 'Lose or gain?', q: 'Atoms want a full outer ring (8, like a noble gas). What is the <b>easiest</b> way for ' + sym + '?', cols: 2,
          opts: C.opts(metal ? 'Lose ' + val + ' electron' + (val > 1 ? 's' : '') : 'Gain ' + (8 - val) + ' electron' + (8 - val > 1 ? 's' : ''),
            [{ h: metal ? 'Gain ' + (8 - val) + ' electrons' : 'Lose ' + val + ' electrons', fb: metal ? 'That works, but ' + (8 - val) + ' is a lot more than ' + val + '. Atoms take the shorter way.' : 'That works, but ' + val + ' is a lot more than ' + (8 - val) + '. Atoms take the shorter way.' },
             { h: metal ? 'Gain ' + val + ' electron' + (val > 1 ? 's' : '') : 'Lose ' + (8 - val) + ' electron' + (8 - val > 1 ? 's' : ''), fb: 'Think about what fills (or empties) the outer ring.' }]),
          hint: 'Metals (left side) have 1–3 valence electrons: it is easier to lose them. Nonmetals (right side) have 5–7: it is easier to gain a few more.',
          why: metal ? sym + ' is a metal. Losing ' + val + ' empties the outer ring, and the ring under it is full.' : sym + ' is a nonmetal. Gaining ' + (8 - val) + ' fills its outer ring to 8.' },
        { type: 'custom', label: 'Build it:', q: 'Now do it! Use the buttons to ' + (metal ? 'take away' : 'add') + ' electrons, then press <b>Check Answer</b>.', show: '<b>' + e + ' electrons</b>',
          render: function (box, ok, bad) { build(box, z, nn, sh, sym, metal, fullShells, ok, bad); },
          hint: metal ? 'Press “Take away” ' + val + ' time' + (val > 1 ? 's' : '') + '.' : 'Press “Add” ' + (8 - val) + ' time' + (8 - val > 1 ? 's' : '') + '.', why: z + ' protons and ' + e + ' electrons.' },
        { type: 'choice', label: 'Charge:', q: 'Now it has <b>' + z + ' protons</b> (+) and <b>' + e + ' electrons</b> (−). What is its charge?', cols: 4,
          opts: C.opts(ch(q), [ch(-q), ch(q > 0 ? q + 1 : q - 1), q > 0 ? (q > 1 ? ch(q - 1) : '0') : ch(q + 1 === 0 ? 2 : q + 1)].map(function (x) { return { h: x, fb: 'Charge = protons − electrons = ' + z + ' − ' + e + '.' }; })),
          hint: 'Charge = protons − electrons. More protons → positive. More electrons → negative.', why: z + ' − ' + e + ' = ' + (q > 0 ? '+' : '−') + Math.abs(q) + ', written <b>' + ch(q) + '</b>. ' + (metal ? 'Losing negative electrons makes it <b>positive</b>.' : 'Gaining negative electrons makes it <b>negative</b>.') },
        { type: 'choice', label: 'Name:', q: 'What is this ion called?', cols: 2,
          opts: C.opts(ionNm, metal ? [{ h: nm + 'ide ion', fb: 'Only NEGATIVE ions (nonmetals) get -ide. Positive metal ions keep the element name.' }, { h: nm + ' atom', fb: 'It isn’t an atom anymore: its charge isn’t 0.' }]
            : [{ h: nm + ' ion', fb: 'Negative ions change the ending to -ide.' }, { h: el[4] + ' atom', fb: 'It has a charge now, so it is an ion.' }]),
          hint: 'Positive (metal) ions keep the element name: sodium ion. Negative (nonmetal) ions end in -ide: chloride ion.', why: metal ? 'Metal ions keep the element’s name.' : 'Nonmetal ions end in <b>-ide</b>.' }
      ],
      done: '<div class="final">' + sym + sup(q) + ': the ' + ionNm + ' (' + z + ' p⁺, ' + e + ' e⁻)</div>'
    };
  }
  function build(box, z, nn, sh, sym, metal, fullShells, ok, bad) {
    var shells = sh.slice();
    function total() { return shells.reduce(function (a, b) { return a + b; }, 0); }
    function draw() {
      var e = total(), q = z - e, outer = shells[shells.length - 1];
      box.innerHTML = '<div class="bohrbox"><div>' + C.bohr(z, nn, shells, 190, sym + (q ? ' ' + ch(q) : ''), { outer: true }) + '</div>' +
        '<div class="bohrkey">' + z + ' protons <span class="k p">+</span><br>' + e + ' electrons <span class="k e">−</span><br><b>Charge: ' + ch(q) + '</b><br>Outer ring: ' + outer + (outer === 8 || (shells.length === 1 && outer === 2) ? ' ✓ full' : '') + '</div></div>' +
        '<div class="actions"><button class="btn" data-rm>➖ Take away an electron</button><button class="btn" data-add>➕ Add an electron</button><button class="btn" data-reset>↺ Reset</button><button class="btn primary" data-ck>Check Answer</button></div>';
      box.querySelector('[data-rm]').onclick = function () { if (total() <= 1) return; shells[shells.length - 1]--; if (!shells[shells.length - 1]) shells.pop(); draw(); };
      box.querySelector('[data-add]').onclick = function () { var n = shells.length, cap = n === 1 ? 2 : 8; if (shells[n - 1] >= cap) { if (n >= 4) return; shells.push(1); } else shells[n - 1]++; draw(); };
      box.querySelector('[data-reset]').onclick = function () { shells = sh.slice(); draw(); };
      box.querySelector('[data-ck]').onclick = function () {
        if (shells.join() === fullShells.join()) return ok();
        var full = shells[shells.length - 1] === 8 || (shells.length === 1 && shells[0] === 2);
        if (full) bad('That ring is full, but it took ' + Math.abs(total() - z) + ' electrons. Atoms take the shorter way. Press Reset and try again.');
        else bad('The outer ring isn’t full yet: it has ' + shells[shells.length - 1] + '. Keep going.');
      };
    }
    draw();
  }
  var exN = 0, EXS = ['Na', 'Cl', 'Mg', 'O'];
  C.ACT_IONMAKER = {
    id: 'ionmaker', title: 'Ion Maker', icon: '⚡', unit: [4], blurb: 'Add or take away electrons until the outer ring is full. Then find the charge and name the ion.',
    example: function () { var s = EXS[exN++ % EXS.length]; return prob(ELS.filter(function (x) { return x[0] === s; })[0]); },
    make: function () { return prob(C.pick(ELS)); },
    ref: '<details class="card help"><summary>Cheat sheet: making ions</summary><ul>' +
      '<li>Atoms are most stable with a <b>full outer ring</b> (8 electrons, like the noble gases).</li>' +
      '<li><b>Metals</b> (groups 1, 2, 13) <b>lose</b> electrons → <b>positive</b> ions (cations): Na⁺, Mg²⁺, Al³⁺.</li>' +
      '<li><b>Nonmetals</b> (groups 15, 16, 17) <b>gain</b> electrons → <b>negative</b> ions (anions): N³⁻, O²⁻, Cl⁻.</li>' +
      '<li>Charge = protons − electrons. The protons never change.</li>' +
      '<li>Positive ions keep the name (sodium ion). Negative ions end in <b>-ide</b> (chloride, oxide, nitride, sulfide).</li></ul></details>'
  };
})();
