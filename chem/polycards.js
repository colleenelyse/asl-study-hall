/* asl.cool/chem: Polyatomic ion flashcards (#/ions). Formula on the front, name on the back (or the other way).
   Tap the card to flip it. "Got it" puts the card away; "Not yet" sends it back a few cards later. Known cards are
   saved in this browser only. Decks: the Chem Prep ions, or the full Accel list. */
(function () {
  'use strict';
  var C = window.Chem;
  /* [formula, charge, name, deck: 'p' Prep (also Accel), 'a' Accel, tip] */
  var IONS = [
    ['NH4', 1, 'ammonium', 'p', 'The only common POSITIVE polyatomic ion. It acts like a metal ion.'],
    ['OH', -1, 'hydroxide', 'p', 'Ends in -ide but it is two atoms. Bases have it.'],
    ['NO3', -1, 'nitrate', 'p', '-ate: one more O than nitrite (NO₂⁻).'],
    ['SO4', -2, 'sulfate', 'p', '-ate: one more O than sulfite (SO₃²⁻).'],
    ['CO3', -2, 'carbonate', 'p', 'Add an H and you get hydrogen carbonate, HCO₃⁻.'],
    ['PO4', -3, 'phosphate', 'p', '-ate: one more O than phosphite (PO₃³⁻).'],
    ['NO2', -1, 'nitrite', 'a', '-ite: one less O than nitrate (NO₃⁻). Same charge.'],
    ['SO3', -2, 'sulfite', 'a', '-ite: one less O than sulfate (SO₄²⁻). Same charge.'],
    ['PO3', -3, 'phosphite', 'a', '-ite: one less O than phosphate (PO₄³⁻). Same charge.'],
    ['C2H3O2', -1, 'acetate', 'a', 'The ion in vinegar (acetic acid).'],
    ['HCO3', -1, 'hydrogen carbonate (bicarbonate)', 'a', 'Carbonate + H⁺: the charge goes from 2− to 1−. Baking soda is sodium hydrogen carbonate.'],
    ['HSO4', -1, 'hydrogen sulfate', 'a', 'Sulfate + H⁺: the charge goes from 2− to 1−.'],
    ['HPO4', -2, 'hydrogen phosphate', 'a', 'Phosphate + H⁺: the charge goes from 3− to 2−.'],
    ['H2PO4', -1, 'dihydrogen phosphate', 'a', 'Phosphate + 2 H⁺: the charge goes from 3− to 1−.'],
    ['ClO4', -1, 'perchlorate', 'a', 'per-…-ate: one MORE O than chlorate.'],
    ['ClO3', -1, 'chlorate', 'a', 'The middle of the chlorine family: per-ate (4 O), -ate (3), -ite (2), hypo-ite (1).'],
    ['ClO2', -1, 'chlorite', 'a', '-ite: one less O than chlorate.'],
    ['ClO', -1, 'hypochlorite', 'a', 'hypo-…-ite: one less O than chlorite. It is in bleach.'],
    ['CN', -1, 'cyanide', 'a', 'Ends in -ide but it is two atoms (C and N).'],
    ['MnO4', -1, 'permanganate', 'a', 'Mn = manganese. A deep purple ion.'],
    ['CrO4', -2, 'chromate', 'a', 'Cr = chromium. Two of them stuck together make dichromate.'],
    ['Cr2O7', -2, 'dichromate', 'a', 'di- = two chromium atoms. Still 2−.'],
    ['O2', -2, 'peroxide', 'a', 'Two O atoms with a 2− charge in all (H₂O₂ is hydrogen peroxide).'],
    ['H3O', 1, 'hydronium', 'a', 'Water + H⁺. Acids make it in water.']
  ];
  var KEY = 'aslcool-chem-ions', st = { deck: 'p', dir: 'f', known: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY) || '{}'); if (sv.deck) st.deck = sv.deck; if (sv.dir) st.dir = sv.dir; if (sv.known) st.known = sv.known; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function form(x) { return C.fmt(x[0]) + '<sup>' + C.chargeTxt(x[1]) + '</sup>'; }
  function deck() { return IONS.filter(function (x) { return st.deck === 'a' || x[3] === 'p'; }); }
  var css = '<style>.ion-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 12px}.ion-top .chips{display:flex;gap:6px;flex-wrap:wrap}' +
    '.ion-scene{perspective:1200px;max-width:520px;margin:0 auto}.ion-card{position:relative;height:250px;transition:transform .5s;transform-style:preserve-3d;cursor:pointer;user-select:none;-webkit-user-select:none}' +
    '.ion-card.flip{transform:rotateY(180deg)}.ion-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:20px;border:2px solid var(--line);background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;text-align:center}' +
    '.ion-face.back{transform:rotateY(180deg);background:var(--card2);border-color:var(--purple)}.ion-big{font-size:64px;font-weight:900;line-height:1.1}.ion-big.nm{font-size:40px}.ion-big sub{font-size:.55em}.ion-big sup{font-size:.5em;color:var(--yellow)}' +
    '.ion-tap{color:var(--mute);font-size:14px;margin-top:14px}.ion-tip{color:var(--mute);font-size:15px;margin-top:12px;max-width:420px}.ion-btns{display:flex;gap:10px;justify-content:center;margin:16px 0 6px}' +
    '.ion-btns .btn{font-size:18px;padding:11px 20px;margin:0}.ion-no{border-color:#f2668b!important}.ion-yes{background:var(--green)!important;color:#08261a!important;border-color:var(--green)!important;font-weight:800}' +
    '.ion-bar{height:10px;border-radius:99px;background:var(--card2);overflow:hidden;max-width:520px;margin:10px auto 4px}.ion-bar i{display:block;height:100%;background:var(--green);transition:width .3s}.ion-count{text-align:center;color:var(--mute);font-size:14px}' +
    '.ion-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;margin-top:8px}.ion-list div{background:var(--card2);border-radius:10px;padding:6px 10px;display:flex;justify-content:space-between;gap:8px}.ion-list b sub{font-size:.7em}.ion-list .k{opacity:.55}' +
    '@media (max-width:520px){.ion-card{height:220px}.ion-big{font-size:52px}.ion-big.nm{font-size:30px}}</style>';
  C.pageIons = function (stage) {
    var queue = [], cur = null, flipped = false;
    function fresh() {
      var d = deck(), left = d.filter(function (x) { return !st.known[x[0]]; });
      queue = C.shuffle(left.length ? left : d);
    }
    function draw() {
      var d = deck(), nk = d.filter(function (x) { return st.known[x[0]]; }).length;
      if (!queue.length) fresh();
      cur = queue[0]; flipped = false;
      var allDone = nk === d.length;
      var front = st.dir === 'f' ? '<div class="ion-big">' + form(cur) + '</div>' : '<div class="ion-big nm">' + cur[2] + '</div>';
      var back = st.dir === 'f' ? '<div class="ion-big nm">' + cur[2] + '</div><div class="ion-big" style="font-size:30px;margin-top:6px">' + form(cur) + '</div>' : '<div class="ion-big">' + form(cur) + '</div><div class="ion-big nm" style="font-size:22px;margin-top:6px">' + cur[2] + '</div>';
      stage.innerHTML = css + '<div class="card"><a class="back" href="#/unit/4">← Unit 4</a><h2 style="margin:6px 0 2px">🃏 Polyatomic Ion Flashcards</h2>' +
        '<p class="lead" style="margin:0">Groups of atoms that stay together as one ion. Learn the formula, the charge and the name.</p>' +
        '<div class="ion-top"><div class="chips" data-g="deck">' + [['p', 'Chem Prep (6)'], ['a', '⚡ Accel (all ' + IONS.length + ')']].map(function (m) { return '<button class="chipbtn' + (st.deck === m[0] ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' +
        '<div class="chips" data-g="dir">' + [['f', 'Formula → name'], ['n', 'Name → formula']].map(function (m) { return '<button class="chipbtn' + (st.dir === m[0] ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div></div>' +
        (allDone ? '<p style="text-align:center;font-size:18px;color:var(--green);font-weight:800;margin:0 0 8px">🎉 You know all ' + d.length + '! Keep going to review, or start over.</p>' : '') +
        '<div class="ion-scene"><div class="ion-card" tabindex="0" role="button" aria-label="Flashcard. Tap to flip."><div class="ion-face">' + front + '<div class="ion-tap">Say it, then tap to flip</div></div>' +
        '<div class="ion-face back">' + back + '<div class="ion-tip">' + cur[4] + '</div></div></div></div>' +
        '<div class="ion-btns"><button class="btn ion-no">↻ Not yet</button><button class="btn ion-yes">✓ Got it</button></div>' +
        '<div class="ion-bar"><i style="width:' + Math.round(nk / d.length * 100) + '%"></i></div><div class="ion-count">' + nk + ' of ' + d.length + ' known · <a href="#" data-reset="1">start over</a></div></div>' +
        '<details class="card help"><summary>See the whole list</summary><div class="ion-list">' + d.map(function (x) { return '<div class="' + (st.known[x[0]] ? 'k' : '') + '"><b>' + form(x) + '</b><span>' + x[2] + '</span></div>'; }).join('') + '</div>' +
        '<p class="labnote" style="margin-top:10px">Patterns: <b>-ate</b> has one more O than <b>-ite</b>, with the same charge. Adding an <b>H</b> (hydrogen …) makes the charge 1 less negative.</p></details>';
      var card = stage.querySelector('.ion-card');
      function flip() { flipped = !flipped; card.classList.toggle('flip', flipped); }
      card.onclick = flip;
      card.onkeydown = function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } };
      stage.querySelector('.ion-yes').onclick = function () { st.known[cur[0]] = 1; save(); queue.shift(); draw(); };
      stage.querySelector('.ion-no').onclick = function () { delete st.known[cur[0]]; save(); queue.shift(); queue.splice(Math.min(3, queue.length), 0, cur); draw(); };
      stage.querySelector('[data-reset]').onclick = function (e) { e.preventDefault(); deck().forEach(function (x) { delete st.known[x[0]]; }); save(); fresh(); draw(); };
      stage.querySelectorAll('.chips[data-g] .chipbtn').forEach(function (b) {
        b.onclick = function () { st[b.parentNode.dataset.g] = b.dataset.v; save(); if (b.parentNode.dataset.g === 'deck') fresh(); draw(); };
      });
    }
    fresh(); draw();
  };
  C.ION_LIST = IONS;
})();
