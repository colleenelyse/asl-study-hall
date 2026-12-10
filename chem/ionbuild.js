/* asl.cool/chem: Word builder for the Polyatomic Ion Flashcards (#/ions, third mode "🧩 Word builder", her ask 2026-12-09).
   A whole ionic compound is shown (Na₂SO₄, NH₄Cl, Ca(NO₃)₂). One part at a time is highlighted in yellow and the
   student answers choices about it: what kind of part it is, what it is called, and whether the little numbers change
   the name. Each right answer drops a word tile into the name, which builds below the formula.
   Every step has "? Show me how". Uses the deck the student picked (Chem Prep 6 or Accel 12) plus a few -ide ions. */
(function () {
  'use strict';
  var C = window.Chem;
  var CAT = [['Li', 1, 'lithium'], ['Na', 1, 'sodium'], ['K', 1, 'potassium'], ['Mg', 2, 'magnesium'], ['Ca', 2, 'calcium'], ['Ba', 2, 'barium'], ['Al', 3, 'aluminum'], ['NH4', 1, 'ammonium', 1]];
  var MONO = [['Cl', -1, 'chloride', 'chlorine', ['chlorate', 'chlorite']], ['Br', -1, 'bromide', 'bromine', ['bromate', 'bromite']], ['O', -2, 'oxide', 'oxygen', ['hydroxide', 'carbonate']], ['S', -2, 'sulfide', 'sulfur', ['sulfate', 'sulfite']]];
  /* wrong-but-tempting names for each polyatomic ion */
  var NEAR = { hydroxide: ['hydrogen', 'oxide', 'hydrate'], nitrate: ['nitrite', 'nitride', 'nitrogen'], nitrite: ['nitrate', 'nitride', 'nitrogen'], sulfate: ['sulfite', 'sulfide', 'sulfur'], sulfite: ['sulfate', 'sulfide', 'sulfur'],
    carbonate: ['carbonite', 'carbide', 'carbon'], phosphate: ['phosphite', 'phosphide', 'phosphorus'], phosphite: ['phosphate', 'phosphide', 'phosphorus'], chlorate: ['chlorite', 'chloride', 'chlorine'], chlorite: ['chlorate', 'chloride', 'chlorine'],
    acetate: ['acetite', 'carbonate', 'carbide'] };
  /* hydroxide and acetate break the -ate/-ite pattern: their own feedback */
  var NEARFB = { hydroxide: { hydrogen: 'OH⁻ is hydrogen and oxygen stuck together as one ion. Its name is one to memorize: hydroxide.', oxide: 'Oxide is a single O²⁻. OH⁻ has a hydrogen too: hydroxide (one of the few polyatomic ions that ends in -ide).', hydrate: 'A hydrate is a crystal with water in it, not an ion. OH⁻ is hydroxide.' },
    acetate: { acetite: 'There is no “acetite.” C₂H₃O₂⁻ is acetate.', carbonate: 'Carbonate is CO₃²⁻: one carbon and a 2− charge. C₂H₃O₂⁻ (two carbons, 1−) is acetate.', carbide: 'Carbide is a single carbon ion. This group has C, H, and O: acetate.' } };
  var METALNEAR = { lithium: 'lithide', sodium: 'sodide', potassium: 'potasside', magnesium: 'magneside', calcium: 'calcide', barium: 'baride', aluminum: 'aluminide' };
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function make(deck) {
    var polys = deck.filter(function (x) { return x[1] < 0; }), cat, an, mono = false;
    cat = C.pick(CAT);
    if (Math.random() < 0.22 || (cat[3] && Math.random() < 0.3)) { var m = C.pick(MONO); an = [m[0], m[1], m[2], null, '', m[3], m[4]]; mono = true; }
    else an = C.pick(polys);
    if ({ 'Al CO3': 1, 'NH4 O': 1, 'Al SO3': 1, 'Al CO3 ': 1 }[cat[0] + ' ' + an[0]]) return make(deck); /* these don't exist as stable compounds */
    var qc = cat[1], qa = -an[1], l = qc * qa / gcd(qc, qa), nc = l / qc, na = l / qa;
    return { cat: cat, an: an, mono: mono, nc: nc, na: na, name: cat[2] + ' ' + an[2] };
  }
  var CSS = '<style>.wb-f{font-size:58px;font-weight:900;text-align:center;line-height:1.25;margin:6px 0 2px;letter-spacing:1px}.wb-f sub{font-size:.5em}.wb-p{border-radius:12px;padding:0 6px;transition:background .3s,box-shadow .3s}.wb-p.hot{background:rgba(245,197,55,.22);box-shadow:0 0 0 3px #f5c537}.wb-p.cat{background:rgba(220,38,38,.22)}.wb-p.an{background:rgba(37,99,235,.25)}.wb-n.hot{background:rgba(245,197,55,.3);box-shadow:0 0 0 3px #f5c537;border-radius:6px}' +
    '.wb-tiles{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:8px 0 12px;min-height:46px}.wb-tile{border:2px dashed var(--line);border-radius:12px;padding:6px 16px;font-size:22px;font-weight:800;min-width:110px;text-align:center;color:var(--mute)}.wb-tile.cat{border:2px solid #dc2626;color:#fecaca;background:rgba(220,38,38,.12)}.wb-tile.an{border:2px solid #2563eb;color:#bfdbfe;background:rgba(37,99,235,.15)}' +
    '.wb-q{font-size:18px;font-weight:700;margin:4px 0 8px;text-align:center}.wb-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;max-width:620px;margin:0 auto}.wb-opts button{font-size:17px;padding:12px;border-radius:12px;border:2px solid var(--line);background:var(--card2);color:inherit;cursor:pointer;font-weight:700}.wb-opts button:hover:not(:disabled){border-color:#a685f2}.wb-opts button.no{border-color:#f87171;opacity:.6}.wb-opts button.yes{border-color:#22c55e;background:rgba(34,197,94,.15)}' +
    '.wb-fb{max-width:620px;margin:10px auto 0;font-size:15px;min-height:22px;text-align:center}.wb-help{text-align:center;margin-top:8px}.wb-steps{display:flex;gap:6px;justify-content:center;margin:4px 0}.wb-steps i{width:28px;height:6px;border-radius:9px;background:var(--card2)}.wb-steps i.on{background:#f5c537}.wb-steps i.done{background:#22c55e}.wb-done{text-align:center;font-size:20px;margin-top:6px}' +
    '@media (max-width:520px){.wb-f{font-size:44px}.wb-tile{font-size:18px;min-width:90px}}</style>';
  var streak = 0;
  C.ionBuilder = function (stage, head, deck, wire) {
    var P = make(deck), step = 0, tiles = { cat: null, an: null }, miss = 0;
    var cat = P.cat, an = P.an, catPoly = !!cat[3];
    var steps = [];
    /* 1. the first part */
    steps.push({ hot: 'cat', q: 'This highlighted part comes first. What is it?',
      opts: [[catPoly ? 'A polyatomic ion (+)' : 'A metal ion (+)', 1], [catPoly ? 'A metal ion (+)' : 'A polyatomic ion (+)', 0, catPoly ? 'Look closer: it is more than one kind of atom (N and H), stuck together as one ion.' : 'It is just one element. Polyatomic means many atoms.'], ['A nonmetal (−)', 0, 'The positive part is always written first. Nonmetal ions are negative and come second.']],
      how: catPoly ? 'NH₄ is <b>ammonium</b>, the one positive polyatomic ion on your list. Positive ions are always written first.' : cat[0] + ' is a metal on the left side of the periodic table. Metals lose electrons and make <b>positive</b> ions, and the positive part is written first.' });
    steps.push({ hot: 'cat', q: 'What is this part called?',
      opts: catPoly ? [['ammonium', 1], ['ammonia', 0, 'Close! Ammonia is NH₃, a gas that cleans windows. The ion NH₄⁺ is ammonium.'], ['ammonide', 0, '-ide is only for negative ions.'], ['nitrogen hydride', 0, 'NH₄ is a polyatomic ion with its own name.']]
        : [[cat[2], 1], [METALNEAR[cat[2]], 0, 'Only negative ions get -ide. Metal (positive) ions keep the element’s name.'], [cat[2] + ' ion', 0, 'Inside a compound name, just say the element: no word “ion.”'], [C.pick(CAT.filter(function (x) { return x[2] !== cat[2] && !x[3]; }))[2], 0, 'Check the symbol on the periodic table.']],
      how: catPoly ? 'NH₄⁺ = <b>ammonium</b>.' : 'A metal ion keeps the element’s name: ' + cat[0] + ' = <b>' + cat[2] + '</b>.', tile: 'cat' });
    /* 2. the second part */
    steps.push({ hot: 'an', q: 'Now this highlighted part. What is it?',
      opts: P.mono ? [['A single nonmetal (−)', 1], ['A polyatomic ion (−)', 0, 'It is only one element: ' + an[0] + '.'], ['A metal ion (+)', 0, an[0] + ' is a nonmetal, on the right side of the table.']]
        : [['A polyatomic ion (−)', 1], ['A single nonmetal (−)', 0, 'Count the elements: ' + an[0].replace(/\d/g, '') + ' has more than one kind of atom. They stay together as one ion.'], ['A metal ion (+)', 0, 'The second part is the negative ion.']],
      how: P.mono ? an[0] + ' is one nonmetal atom that gained electrons: a <b>negative</b> ion.' : C.fmt(an[0]) + ' is a group of atoms that stays together with one charge: a <b>polyatomic ion</b>. You learned it on your flashcards!' });
    var anOpts = P.mono ? [[an[2], 1], [an[5], 0, 'That is the element. As an ion, the ending changes to -ide.'], [an[6][0], 0, an[6][0] + ' is a polyatomic ion with oxygen in it. This is just one ' + an[0] + ' atom.'], [an[6][1], 0, an[6][1] + ' is a polyatomic ion with oxygen in it. This is just one ' + an[0] + ' atom.']]
      : [[an[2], 1]].concat((NEAR[an[2]] || ['oxide', 'hydride', 'nitride']).map(function (w) { var why = NEARFB[an[2]] && NEARFB[an[2]][w] ? NEARFB[an[2]][w] : /ide$/.test(w) ? '-ide is for a single atom. This ion has oxygen in it, so it ends in -ate or -ite.' : /ite$/.test(w) ? '-ite has one LESS oxygen. Count the O’s in ' + an[0] + '.' : /ate$/.test(w) ? '-ate has one MORE oxygen. Count the O’s in ' + an[0] + '.' : 'That is just an element. The polyatomic ion has its own name.'; return [w, 0, why]; }));
    steps.push({ hot: 'an', q: 'What is this part called?', opts: anOpts, tile: 'an',
      how: P.mono ? 'One nonmetal atom: use the element’s name and change the ending to <b>-ide</b>: ' + an[5] + ' → <b>' + an[2] + '</b>.' : C.fmt(an[0]) + '<sup>' + C.chargeTxt(an[1]) + '</sup> = <b>' + an[2] + '</b>. ' + (an[4] || '') });
    /* 3. the little numbers */
    if (P.nc > 1 || P.na > 1) {
      steps.push({ hot: 'num', q: 'These small numbers tell how many of each ion. Do they change the name?',
        opts: [['No: ionic names never count the ions', 1], ['Yes: add di-, tri- (like di' + cat[2] + ')', 0, 'Prefixes like di- and tri- are only for compounds of two NONMETALS (like carbon dioxide). Ionic compounds skip them.'], ['Yes: the ending changes', 0, 'The ion names stay the same no matter how many there are.']],
        how: 'The numbers only make the charges balance: ' + P.nc + ' ' + cat[2] + ' (+' + cat[1] + ' each) = +' + P.nc * cat[1] + ', and ' + P.na + ' ' + an[2] + ' (−' + (-an[1]) + ' each) = −' + P.na * -an[1] + '. For ionic compounds, the name is just <b>positive ion + negative ion</b>.' });
    } else {
      steps.push({ hot: null, q: 'There are no small numbers outside the ions. Why is that?',
        opts: [['One of each already balances the charges', 1], ['Small numbers are never used in ionic formulas', 0, 'They are used when the charges don’t match, like CaCl₂.'], ['The name tells you there is one', 0, 'Ionic names never count ions.']],
        how: cat[2].charAt(0).toUpperCase() + cat[2].slice(1) + ' is ' + C.chargeTxt(cat[1]) + ' and ' + an[2] + ' is ' + C.chargeTxt(an[1]) + '. Those cancel out with one of each, so no numbers are needed.' });
    }
    function formula() {
      var hot = steps[step] ? steps[step].hot : null;
      function part(k, sym, n, poly) {
        var cls = 'wb-p' + (hot === k ? ' hot' : tiles[k] ? ' ' + k : '');
        var body = C.fmt(sym);
        if (n > 1 && poly) return '<span class="' + cls + '">(' + body + ')</span><sub class="wb-n' + (hot === 'num' ? ' hot' : '') + '">' + n + '</sub>';
        return '<span class="' + cls + '">' + body + '</span>' + (n > 1 ? '<sub class="wb-n' + (hot === 'num' ? ' hot' : '') + '">' + n + '</sub>' : '');
      }
      return part('cat', cat[0], P.nc, catPoly) + part('an', an[0], P.na, !P.mono);
    }
    function paint(fb) {
      var s = steps[step], done = step >= steps.length;
      var h = CSS + head + '<div class="wb-f" aria-label="formula">' + formula() + '</div>' +
        '<div class="wb-tiles"><div class="wb-tile' + (tiles.cat ? ' cat' : '') + '">' + (tiles.cat || 'first word') + '</div><div class="wb-tile' + (tiles.an ? ' an' : '') + '">' + (tiles.an || 'second word') + '</div></div>' +
        '<div class="wb-steps">' + steps.map(function (x, i) { return '<i class="' + (i < step ? 'done' : i === step ? 'on' : '') + '"></i>'; }).join('') + '</div>';
      if (done) {
        h += '<div class="wb-done">🎉 It is <b style="font-size:26px">' + P.name + '</b>' + (miss ? '' : ' · first try! 🔥 streak ' + streak) + '</div><div class="ion-btns"><button class="btn primary" id="wbNext">Next compound →</button></div>';
      } else {
        h += '<div class="wb-q">' + s.q + '</div><div class="wb-opts">' + C.shuffle(s.opts.map(function (o, i) { return i; })).map(function (i) { return '<button data-i="' + i + '">' + s.opts[i][0] + '</button>'; }).join('') + '</div>' +
          '<div class="wb-fb" aria-live="polite">' + (fb || '') + '</div><div class="wb-help"><button class="btn small" id="wbHow">? Show me how</button></div>';
      }
      h += '</div><details class="card help"><summary>How to name an ionic compound</summary><ol><li>Positive part first: a metal keeps its name (sodium); NH₄⁺ is ammonium.</li><li>Negative part second: one nonmetal ends in <b>-ide</b> (chloride); a polyatomic ion keeps its own name (sulfate, nitrate).</li><li>Ignore the small numbers: no di- or tri- in ionic names.</li></ol></details>';
      stage.innerHTML = h; wire();
      if (done) { stage.querySelector('#wbNext').onclick = function () { C.ionBuilder(stage, head, deck, wire); }; if (!miss) C.confetti(); return; }
      stage.querySelectorAll('.wb-opts button').forEach(function (b) {
        b.onclick = function () {
          var o = s.opts[+b.dataset.i];
          if (o[1]) {
            b.classList.add('yes');
            if (s.tile) tiles[s.tile] = o[0];
            setTimeout(function () { step++; if (step >= steps.length) { if (!miss) streak++; else streak = 0; } paint(); }, 450);
          } else { miss++; b.classList.add('no'); b.disabled = true; stage.querySelector('.wb-fb').innerHTML = '🔁 ' + (o[2] || 'Not this one.'); }
        };
      });
      stage.querySelector('#wbHow').onclick = function () { miss++; stage.querySelector('.wb-fb').innerHTML = '💡 ' + s.how; stage.querySelectorAll('.wb-opts button').forEach(function (b) { if (s.opts[+b.dataset.i][1]) b.classList.add('yes'); }); };
    }
    paint();
  };
  C._wb = { make: make };
})();
