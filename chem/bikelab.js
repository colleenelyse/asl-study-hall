/* asl.cool/chem: Bike Shop, a hands-on lab (Unit 10: mole ratios and gram-to-gram stoichiometry).
   Familiar first: a bike takes 1 frame + 2 wheels. Step 1: build K bikes with + and − and watch the parts list grow
   (the ratio). Step 2: the staircase. Parts come by weight: pounds of A → how many A (÷ weight each) → how many B
   (× the recipe ratio) → pounds of B (× weight each). Then real reactions: grams → moles → moles → grams, same stairs. */
(function () {
  'use strict';
  var C = window.Chem;
  /* familiar: [product, [[part, lb each, count per product], ...]] */
  var FAM = [['bike', [['frame', 9, 1], ['wheel', 4, 2]]], ['trike', [['frame', 12, 1], ['wheel', 3, 3]]], ['wagon', [['wagon bed', 10, 1], ['wheel', 2, 4]]], ['scooter', [['deck', 5, 1], ['handlebar', 2, 1], ['wheel', 1, 2]]]];
  /* real: [[formula, molar mass, coefficient, side 0 reactant / 1 product], ...] */
  var REAL = [
    [['H₂', 2.02, 2, 0], ['O₂', 32.00, 1, 0], ['H₂O', 18.02, 2, 1]],
    [['N₂', 28.02, 1, 0], ['H₂', 2.02, 3, 0], ['NH₃', 17.04, 2, 1]],
    [['CH₄', 16.05, 1, 0], ['O₂', 32.00, 2, 0], ['CO₂', 44.01, 1, 1], ['H₂O', 18.02, 2, 1]],
    [['Na', 22.99, 2, 0], ['Cl₂', 70.90, 1, 0], ['NaCl', 58.44, 2, 1]],
    [['Fe', 55.85, 4, 0], ['O₂', 32.00, 3, 0], ['Fe₂O₃', 159.70, 2, 1]],
    [['Mg', 24.31, 2, 0], ['O₂', 32.00, 1, 0], ['MgO', 40.31, 2, 1]],
    [['C₃H₈', 44.10, 1, 0], ['O₂', 32.00, 5, 0], ['CO₂', 44.01, 3, 1], ['H₂O', 18.02, 4, 1]],
    [['Al', 26.98, 4, 0], ['O₂', 32.00, 3, 0], ['Al₂O₃', 101.96, 2, 1]]];
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function nf(x) { return String(+(+x).toFixed(2)); }
  function eq(r) { var L = r.filter(function (s) { return !s[3]; }), R = r.filter(function (s) { return s[3]; }); var f = function (s) { return (s[2] > 1 ? s[2] + ' ' : '') + s[0]; }; return L.map(f).join(' + ') + ' → ' + R.map(f).join(' + '); }
  function make() {
    var p = { miss: 0, k: 0 };
    if (fam()) {
      var v = C.pick(FAM); p.prod = v[0]; p.sp = v[1].map(function (s) { return { n: s[0], m: s[1], c: s[2] }; }).concat([{ n: v[0], c: 1, prod: true }]);
      p.goal = C.pick([3, 4, 5, 6]); var ab = C.shuffle(p.sp.filter(function (s) { return !s.prod; })); p.A = ab[0]; p.B = ab[1];
      p.mult = C.pick([2, 3, 4, 5, 6, 8]);
    } else {
      var r = C.pick(REAL); p.r = r; p.sp = r.map(function (s) { return { n: s[0], m: s[1], c: s[2], prod: !!s[3] }; });
      var prods = p.sp.filter(function (s) { return s.prod; }); p.P = C.pick(prods); p.goal = C.pick([2, 3, 4, 5, 6]) * (p.P.c > 1 ? 1 : 1);
      var reac = p.sp.filter(function (s) { return !s.prod; }); p.A = C.pick(reac); var others = p.sp.filter(function (s) { return s !== p.A; }); p.B = C.pick(others);
      p.mult = C.pick([0.5, 1, 1.5, 2, 2.5, 3]);
    }
    p.nA = p.A.c * p.mult; p.massA = +(p.nA * p.A.m).toFixed(2); p.nB = p.nA * p.B.c / p.A.c; p.massB = +(p.nB * p.B.m).toFixed(2);
    return p;
  }
  function mm(s) { return fam() ? String(s.m) : s.m.toFixed(2); }
  function unitWord(s, n) { return fam() ? (n === 1 ? s.n : s.n + 's') : 'mol ' + s.n; }
  function massWord(s) { return fam() ? 'lb of ' + s.n + 's' : 'g ' + s.n; }
  /* familiar pictures: small part icons */
  function icon(n, x, y) {
    if (n === 'wheel') return '<circle cx="' + x + '" cy="' + y + '" r="9" fill="none" stroke="#e2e8f0" stroke-width="3"/><circle cx="' + x + '" cy="' + y + '" r="2" fill="#e2e8f0"/>';
    if (n === 'frame') return '<path d="M' + (x - 10) + ' ' + (y + 7) + ' L' + x + ' ' + (y - 8) + ' L' + (x + 10) + ' ' + (y + 7) + ' Z" fill="none" stroke="#dc2626" stroke-width="3"/>';
    if (n === 'wagon bed') return '<rect x="' + (x - 11) + '" y="' + (y - 6) + '" width="22" height="12" rx="2" fill="#dc2626"/>';
    if (n === 'deck') return '<rect x="' + (x - 12) + '" y="' + (y - 3) + '" width="24" height="6" rx="3" fill="#38bdf8"/>';
    if (n === 'handlebar') return '<path d="M' + x + ' ' + (y + 9) + ' V' + (y - 7) + ' M' + (x - 8) + ' ' + (y - 7) + ' H' + (x + 8) + '" stroke="#a4aaca" stroke-width="3" fill="none"/>';
    return '';
  }
  function veh(x, y) {
    var w = function (cx, cy) { return '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="none" stroke="#22c55e" stroke-width="2"/>'; }, k = P.prod;
    if (k === 'bike') return w(x - 9, y + 5) + w(x + 9, y + 5) + '<path d="M' + (x - 9) + ' ' + (y + 5) + ' L' + x + ' ' + (y - 6) + ' L' + (x + 9) + ' ' + (y + 5) + ' Z" fill="none" stroke="#22c55e" stroke-width="2"/>';
    if (k === 'trike') return w(x - 11, y + 5) + w(x, y + 5) + w(x + 11, y + 5) + '<path d="M' + (x - 11) + ' ' + (y + 5) + ' L' + x + ' ' + (y - 7) + ' L' + (x + 11) + ' ' + (y + 5) + '" fill="none" stroke="#22c55e" stroke-width="2"/>';
    if (k === 'wagon') return '<rect x="' + (x - 12) + '" y="' + (y - 7) + '" width="24" height="9" rx="2" fill="#22c55e"/>' + w(x - 8, y + 6) + w(x + 8, y + 6);
    return '<rect x="' + (x - 12) + '" y="' + (y + 1) + '" width="24" height="4" rx="2" fill="#22c55e"/><path d="M' + (x + 10) + ' ' + (y + 2) + ' V' + (y - 10) + ' M' + (x + 5) + ' ' + (y - 10) + ' H' + (x + 15) + '" stroke="#22c55e" stroke-width="2" fill="none"/>' + w(x - 10, y + 8) + w(x + 10, y + 8);
  }
  function bin() {
    var rows = P.sp, W = 380, H = 34 + rows.length * 46, h = '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    h += '<text x="' + W / 2 + '" y="22" text-anchor="middle" font-size="12" fill="#a4aaca">' + (fam() ? 'parts used (recipe × ' + P.k + ')' : 'moles (coefficient × ' + P.k + ')') + '</text>';
    rows.forEach(function (s, i) {
      var y = 52 + i * 46, n = s.c * P.k, col = s.prod ? '#22c55e' : '#eef0fa';
      h += '<text x="14" y="' + (y + 5) + '" font-size="14" font-weight="800" fill="' + col + '">' + (fam() ? s.n + (s.prod ? 's 🎉' : 's') : s.n) + '</text><text x="' + (W - 14) + '" y="' + (y + 5) + '" text-anchor="end" font-size="17" font-weight="900" fill="' + col + '">' + n + (fam() ? '' : ' mol') + '</text>';
      if (fam() && !s.prod) var mm = Math.min(n, 30), sp = Math.min(23, 205 / Math.max(1, mm)), sc = Math.min(1, sp / 23); for (var j = 0; j < mm; j++) { var ix = 130 + j * sp; h += '<g transform="translate(' + ix.toFixed(1) + ' ' + y + ') scale(' + sc.toFixed(2) + ') translate(' + (-ix).toFixed(1) + ' ' + (-y) + ')">' + icon(s.n, +ix.toFixed(1), y) + '</g>'; }
      if (fam() && s.prod) for (var q = 0; q < Math.min(n, 6); q++) h += veh(140 + q * 36, y);
    });
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="the parts" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  var CSS = '<style>.bk .fb{display:block}.bk .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.bk .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.bk .sfb{margin-top:6px;font-size:15px}' +
    '.bk .ctl{display:flex;gap:10px;align-items:center;justify-content:center;margin-top:6px}.bk .ctl b{font-size:18px;min-width:150px;text-align:center}.bk .eqn{text-align:center;font-size:20px;font-weight:900;color:#f5c537;margin:6px 0}' +
    '.bk .stairs{display:flex;align-items:flex-start;gap:4px;margin-top:10px;flex-wrap:nowrap}.bk .st{flex:1;background:#151935;border:2px solid #3a3f6b;border-radius:10px;padding:8px 4px;text-align:center;font-size:13.5px;min-height:62px}.bk .st b{display:block;font-size:17px;color:#f5c537;margin-top:4px}.bk .st.on{border-color:#a685f2;box-shadow:0 0 0 2px #a685f2}.bk .st.ok{border-color:#22c55e}' +
    '.bk .ar{align-self:center;font-size:12px;color:#a4aaca;text-align:center;min-width:52px}.bk .ar i{display:block;font-style:normal;font-size:18px;color:#eef0fa}' +
    '@media(max-width:620px){.bk .stairs{flex-direction:column;align-items:stretch}.bk .st{margin:0!important}.bk .ar{display:flex;gap:6px;justify-content:center;align-items:center}.bk .ar i{display:none}.bk .ar::before{content:"↓";font-size:18px;color:#eef0fa}}' +
    '.bk table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.bk table.map td,.bk table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.bk table.map th{background:#252a55}</style>';
  C.LAB_BIKE = {
    id: 'bikelab', title: 'Bike Shop', icon: '🚲', unit: [10], lab: true,
    blurb: 'A bike takes 1 frame and 2 wheels, and parts come by the pound. How many pounds of frames go with 40 pounds of wheels? Climb the same three stairs to go from grams of one chemical to grams of another.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card bk"><div class="levelhead"><a class="back" href="#/unit/10">↩ Return to Unit 10</a><h2>🚲 Bike Shop</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="bkM"><button class="chipbtn" data-m="fam">🚲 Bike shop</button><button class="chipbtn" data-m="real">⚗️ Real reactions</button><span class="streak" id="bkS"></span></div><div id="bkB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: grams to grams</summary><ul><li>The balanced equation’s coefficients are the <b>recipe</b>: they compare <b>moles</b>, not grams.</li><li>Stair 1: grams A ÷ molar mass of A = moles A.</li><li>Stair 2: moles A × (coefficient of B ÷ coefficient of A) = moles B.</li><li>Stair 3: moles B × molar mass of B = grams B.</li><li>You can’t jump straight from grams A to grams B: always go through moles.</li></ul></details>';
      var B = stage.querySelector('#bkB');
      stage.querySelectorAll('#bkM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#bkM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#bkS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); step1();
      }
      function prodSp() { return fam() ? P.sp[P.sp.length - 1] : P.P; }
      function step1() {
        var ps = prodSp(), target = ps.c * P.goal;
        B.innerHTML = '<div class="qbox"><b>Step 1: The recipe.</b> ' + (fam() ? 'One ' + P.prod + ' = ' + P.sp.filter(function (s) { return !s.prod; }).map(function (s) { return s.c + ' ' + (s.c > 1 ? s.n + 's' : s.n); }).join(' + ') + '. Build <b>' + P.goal + ' ' + P.prod + 's</b>.' :
          'Run the reaction until it makes <b>' + target + ' mol ' + ps.n + '</b>.') + '</div>' + (fam() ? '' : '<div class="eqn">' + eq(P.r) + '</div>') +
          '<div id="bkV"></div><div class="ctl" id="bkC"><button class="btn" id="bkMi">−</button><b id="bkX"></b><button class="btn" id="bkPl">+</button></div><div id="bkQ"></div>';
        function draw() { B.querySelector('#bkV').innerHTML = bin(); B.querySelector('#bkX').textContent = fam() ? P.k + ' ' + P.prod + (P.k === 1 ? '' : 's') : 'run × ' + P.k; }
        function set(v) { if (P.done1) return; P.k = Math.max(0, Math.min(10, v)); draw(); if (ps.c * P.k === target) { P.done1 = true; B.querySelectorAll('#bkC button').forEach(function (b) { b.disabled = true; }); setTimeout(ratioQ, 500); } }
        B.querySelector('#bkMi').onclick = function () { set(P.k - 1); };
        B.querySelector('#bkPl').onclick = function () { set(P.k + 1); };
        draw();
      }
      function q(html, opts, how, cb, where) {
        var Q = where || B.querySelector('#bkQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function choices(right, wrongs) { var seen = {}, out = [{ h: nf(right), ok: true }]; seen[nf(right)] = 1; wrongs.forEach(function (w) { var s = nf(w); if (w > 0 && !seen[s]) { seen[s] = 1; out.push({ h: s, ok: false }); } }); return C.shuffle(out.slice(0, 4)); }
      function ratioQ() {
        var A = P.A, B2 = P.B, nA = 6 * A.c, nB = 6 * B2.c;
        q('🎯 Done! <b>Look at the list:</b> for every <b>' + A.c + ' ' + unitWord(A, A.c) + '</b>, how many <b>' + (fam() ? B2.n + 's' : 'mol ' + B2.n) + '</b>? (That’s the ratio.)',
          choices(B2.c, [A.c, B2.c + 1, B2.c * 2]), 'Read the recipe' + (fam() ? '' : ' (the coefficients)') + ': ' + A.c + ' ' + A.n + ' goes with <b>' + B2.c + ' ' + B2.n + '</b>. Run it 6 times: ' + nA + ' and ' + nB + '. The ratio stays the same.', stairs);
      }
      function stairs() {
        var A = P.A, B2 = P.B;
        B.innerHTML = '<div class="qbox"><b>Step 2: Climb the stairs.</b> ' + (fam() ? 'You have <b>' + nf(P.massA) + ' lb of ' + A.n + 's</b> (' + A.m + ' lb each). How many pounds of <b>' + B2.n + 's</b> do you need? (' + B2.m + ' lb each)' :
          'You have <b>' + nf(P.massA) + ' g ' + A.n + '</b>. How many grams of <b>' + B2.n + '</b> ' + (B2.prod ? 'can you make' : 'react with it') + '?') + '</div>' + (fam() ? '' : '<div class="eqn">' + eq(P.r) + '</div><div style="text-align:center;font-size:14px;color:#a4aaca">molar masses: ' + A.n + ' ' + A.m.toFixed(2) + ' g/mol · ' + B2.n + ' ' + B2.m.toFixed(2) + ' g/mol</div>') +
          '<div class="stairs"><div class="st ok" id="s0">' + massWord(A) + '<b>' + nf(P.massA) + '</b></div><div class="ar"><i>→</i>÷ ' + mm(A) + '</div>' +
          '<div class="st" id="s1" style="margin-top:22px">' + (fam() ? A.n + 's' : 'mol ' + A.n) + '<b>?</b></div><div class="ar"><i>→</i>× ' + B2.c + '/' + A.c + '</div>' +
          '<div class="st" id="s2" style="margin-top:44px">' + (fam() ? B2.n + 's' : 'mol ' + B2.n) + '<b>?</b></div><div class="ar"><i>→</i>× ' + mm(B2) + '</div>' +
          '<div class="st" id="s3" style="margin-top:66px">' + massWord(B2) + '<b>?</b></div></div><div id="bkQ"></div>';
        function fill(i, v) { var s = B.querySelector('#s' + i); s.querySelector('b').textContent = nf(v); s.classList.remove('on'); s.classList.add('ok'); var n = B.querySelector('#s' + (i + 1)); if (n) n.classList.add('on'); }
        B.querySelector('#s1').classList.add('on');
        q('<b>Stair 1:</b> ' + nf(P.massA) + ' ' + (fam() ? 'lb' : 'g') + ' ÷ ' + mm(A) + ' = how many ' + (fam() ? A.n + 's' : 'mol ' + A.n) + '?', choices(P.nA, [P.massA * A.m, P.nA * 2, P.nA + 1]),
          (fam() ? 'Each ' + A.n + ' weighs ' + A.m + ' lb' : 'Each mole of ' + A.n + ' is ' + A.m + ' g') + ', so divide: ' + nf(P.massA) + ' ÷ ' + A.m + ' = <b>' + nf(P.nA) + '</b>.', function () {
            fill(1, P.nA);
            q('<b>Stair 2:</b> ' + nf(P.nA) + ' ' + (fam() ? A.n + 's' : 'mol ' + A.n) + ' × ' + B2.c + '/' + A.c + ' = how many ' + (fam() ? B2.n + 's' : 'mol ' + B2.n) + '?', choices(P.nB, [P.nA, P.nA * A.c / B2.c, P.nB * 2]),
              'The recipe ratio is ' + A.c + ' ' + A.n + ' : ' + B2.c + ' ' + B2.n + '. ' + nf(P.nA) + ' × ' + B2.c + ' ÷ ' + A.c + ' = <b>' + nf(P.nB) + '</b>.', function () {
                fill(2, P.nB);
                q('<b>Stair 3:</b> ' + nf(P.nB) + ' ' + (fam() ? B2.n + 's' : 'mol ' + B2.n) + ' × ' + mm(B2) + ' = how many ' + (fam() ? 'pounds' : 'grams') + '?', choices(P.massB, [P.nB / B2.m, P.nA * B2.m, P.massA * B2.c / A.c]),
                  (fam() ? 'Each ' + B2.n + ' weighs ' + B2.m + ' lb' : 'Each mole of ' + B2.n + ' is ' + B2.m + ' g') + ', so multiply: ' + nf(P.nB) + ' × ' + B2.m + ' = <b>' + nf(P.massB) + '</b>.', function () { fill(3, P.massB); done(); });
              });
          });
      }
      function done() {
        var Q = B.querySelector('#bkQ'), A = P.A, B2 = P.B; if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#bkS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 ' + nf(P.massA) + ' lb of ' + A.n + 's → <b>' + nf(P.massB) + ' lb of ' + B2.n + 's</b>. You can’t compare pounds directly: count the parts first, use the recipe, then weigh.' :
          '🎉 ' + nf(P.massA) + ' g ' + A.n + ' → <b>' + nf(P.massB) + ' g ' + B2.n + '</b>.' +
          '<table class="map"><tr><th>🚲 Bike shop</th><th>⚗️ Reaction</th></tr><tr><td>the recipe (1 frame + 2 wheels)</td><td>the coefficients in the balanced equation</td></tr><tr><td>pounds each</td><td>molar mass (g/mol)</td></tr><tr><td>how many parts</td><td>moles</td></tr><tr><td>lb → parts → parts → lb</td><td>g → mol → mol → g</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="bkN">Next →</button>' + (fam() ? '<button class="btn" id="bkR">⚗️ Try real reactions</button>' : '') + '</div></div>';
        Q.querySelector('#bkN').onclick = fresh;
        var r = Q.querySelector('#bkR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
        Q.scrollIntoView({ block: 'nearest' });
      }
      fresh();
    }
  };
  C._bk = { REAL: REAL, make: function (m) { mode = m; return make(); } };
})();
