/* asl.cool/chem: Balance the Bill, a hands-on lab (Unit 7: transition metal charges and Roman numerals).
   Familiar first: a register must end at exactly $0. Blue coupons are worth a known minus amount; the red mystery bills
   are all the same value. Turn the dial until the total is $0, then write the bill's value in Roman numerals.
   Then real compounds: red metal ions (+, unknown charge) and blue anions (−, known charge). Set the charge until the
   total is 0, then pick the name: iron(III) chloride. Red + and blue − throughout. */
(function () {
  'use strict';
  var C = window.Chem;
  var RED = '#dc2626', BLUE = '#2563eb', ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  var MET = { Fe: 'iron', Cu: 'copper', Pb: 'lead', Sn: 'tin', Mn: 'manganese', Cr: 'chromium', Co: 'cobalt', Ti: 'titanium', Ni: 'nickel' };
  var AN = { Cl: ['chloride', 1], Br: ['bromide', 1], O: ['oxide', 2], S: ['sulfide', 2], N: ['nitride', 3], NO3: ['nitrate', 1], SO4: ['sulfate', 2] };
  /* [metal, metal count, anion, anion count] */
  var REAL = [['Fe', 1, 'Cl', 2], ['Fe', 1, 'Cl', 3], ['Fe', 1, 'O', 1], ['Fe', 2, 'O', 3], ['Cu', 1, 'Cl', 1], ['Cu', 1, 'Cl', 2], ['Cu', 2, 'O', 1], ['Cu', 1, 'O', 1],
    ['Pb', 1, 'O', 1], ['Pb', 1, 'O', 2], ['Sn', 1, 'Cl', 2], ['Sn', 1, 'Cl', 4], ['Mn', 1, 'O', 2], ['Cr', 1, 'Cl', 3], ['Co', 1, 'S', 1], ['Fe', 2, 'S', 3], ['Cu', 3, 'N', 1],
    ['Ti', 1, 'O', 2], ['Fe', 1, 'NO3', 3], ['Cu', 1, 'SO4', 1], ['Ni', 1, 'Br', 2], ['Pb', 1, 'Br', 4], ['Cr', 2, 'O', 3]];
  var mode = 'fam', P = null, streak = 0;
  function fam() { return mode === 'fam'; }
  function formula(r) { var a = r[2], poly = a.length > 2 || /\d/.test(a); return r[0] + (r[1] > 1 ? r[1] : '') + (r[3] > 1 ? (poly ? '(' + a + ')' + r[3] : a + r[3]) : a); }
  function make() {
    var p = { miss: 0, x: 1, ok: false };
    if (fam()) {
      var tries = 0; do { p.m = C.pick([1, 1, 1, 2]); p.v = C.pick([1, 2, 3]); p.k = C.pick([1, 2, 3, 4, 5, 6]); p.ans = p.k * p.v / p.m; tries++; } while ((p.ans % 1 || p.ans > 6 || p.ans < 1) && tries < 200);
    } else {
      var r = C.pick(REAL); p.r = r; p.m = r[1]; p.k = r[3]; p.v = AN[r[2]][1]; p.ans = p.k * p.v / p.m;
      p.name = MET[r[0]] + '(' + ROM[p.ans] + ') ' + AN[r[2]][0];
    }
    p.x = p.ans === 1 ? 3 : 1;
    return p;
  }
  function tray() {
    var W = 380, n = P.m + P.k, h = '', tot = P.m * P.x - P.k * P.v, H = 210;
    h += '<rect x="2" y="2" width="' + (W - 4) + '" height="' + (H - 4) + '" rx="12" fill="#151935" stroke="#3a3f6b" stroke-width="2"/>';
    var place = function (cnt, y, fn) { for (var i = 0; i < cnt; i++) h += fn(W / 2 - (cnt - 1) * 30 + i * 60, y); };
    place(P.m, 62, function (x, y) {
      if (fam()) return '<rect x="' + (x - 26) + '" y="' + (y - 16) + '" width="52" height="32" rx="4" fill="' + RED + '" stroke="#7f1d1d" stroke-width="2"/><text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">+$' + P.x + '</text>';
      return '<circle cx="' + x + '" cy="' + y + '" r="24" fill="' + RED + '" stroke="#0008" stroke-width="2"/><text x="' + x + '" y="' + (y + 2) + '" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">' + P.r[0] + '</text><text x="' + x + '" y="' + (y + 16) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">' + P.x + '+</text>';
    });
    place(P.k, 132, function (x, y) {
      if (fam()) return '<rect x="' + (x - 26) + '" y="' + (y - 15) + '" width="52" height="30" rx="4" fill="' + BLUE + '" stroke="#1e3a8a" stroke-width="2" stroke-dasharray="4 2"/><text x="' + x + '" y="' + (y + 6) + '" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">−$' + P.v + '</text>';
      var lab = P.r[2].replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; });
      return '<circle cx="' + x + '" cy="' + y + '" r="' + (lab.length > 2 ? 26 : 22) + '" fill="' + BLUE + '" stroke="#0008" stroke-width="2"/><text x="' + x + '" y="' + (y + 2) + '" text-anchor="middle" font-size="' + (lab.length > 2 ? 12 : 14) + '" font-weight="900" fill="#fff">' + lab + '</text><text x="' + x + '" y="' + (y + 16) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">' + P.v + '−</text>';
    });
    var col = tot === 0 ? '#22c55e' : tot > 0 ? '#f87171' : '#60a5fa';
    h += '<text x="' + W / 2 + '" y="' + (H - 18) + '" text-anchor="middle" font-size="17" font-weight="900" fill="' + col + '">' + (fam() ? 'Total: ' + (tot < 0 ? '−$' + -tot : tot > 0 ? '+$' + tot : '$0 ✅') : 'Total charge: ' + (tot > 0 ? '+' + tot : tot < 0 ? '−' + -tot : '0 ✅')) + '</text>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="the tray" style="width:100%;max-width:460px;height:auto;display:block;margin:0 auto">' + h + '</svg>';
  }
  var CSS = '<style>.bb .fb{display:block}.bb .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.bb .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.bb .sfb{margin-top:6px;font-size:15px}' +
    '.bb .ctl{display:flex;gap:10px;align-items:center;justify-content:center;margin-top:6px}.bb .ctl b{font-size:20px;min-width:150px;text-align:center}' +
    '.bb table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.bb table.map td,.bb table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.bb table.map th{background:#252a55}</style>';
  C.LAB_BILL = {
    id: 'billlab', title: 'Balance the Bill', icon: '💵', unit: [7], lab: true,
    blurb: 'Coupons take money off; the mystery bills have to bring the total to exactly $0. What is each bill worth? Then find the charge on iron, copper or lead and name it with a Roman numeral.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card bb"><div class="levelhead"><a class="back" href="#/unit/7">↩ Return to Unit 7</a><h2>💵 Balance the Bill</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="bbM"><button class="chipbtn" data-m="fam">💵 Bills & coupons</button><button class="chipbtn" data-m="real">⚗️ Real compounds</button><span class="streak" id="bbS"></span></div><div id="bbB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: Roman numeral charges</summary><ul><li>Many transition metals (like Fe and Cu), plus lead (Pb) and tin (Sn), can have more than one charge, so the name tells which one: iron(II) = Fe²⁺, iron(III) = Fe³⁺.</li><li>A compound’s charges add up to <b>zero</b>. Total negative = (number of anions) × (anion charge). Split it evenly over the metal ions.</li><li>Fe₂O₃: 3 × 2− = 6−, so 2 Fe = 6+, each Fe = 3+ → iron(III) oxide.</li><li>Roman numerals: I 1, II 2, III 3, IV 4, V 5, VI 6. No prefixes (di, tri) in ionic names.</li></ul></details>';
      var B = stage.querySelector('#bbB');
      stage.querySelectorAll('#bbM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function draw() { B.querySelector('#bbV').innerHTML = tray(); B.querySelector('#bbX').textContent = fam() ? 'each bill: $' + P.x : 'each ' + P.r[0] + ': ' + P.x + '+'; }
      function fresh() {
        stage.querySelectorAll('#bbM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#bbS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make();
        B.innerHTML = '<div class="qbox"><b>Step 1:</b> ' + (fam() ? P.k + ' coupon' + (P.k > 1 ? 's' : '') + ' worth <b>−$' + P.v + '</b> each, and ' + P.m + ' mystery bill' + (P.m > 1 ? 's' : '') + ' (all the same). The total must be exactly <b>$0</b>. What is each bill worth?' :
          '<b>' + C.fmt(formula(P.r)) + '</b>: ' + P.k + ' ' + AN[P.r[2]][0] + ' ion' + (P.k > 1 ? 's' : '') + ', each <b>' + P.v + '−</b>, and ' + P.m + ' ' + MET[P.r[0]] + ' ion' + (P.m > 1 ? 's' : '') + '. Set the ' + MET[P.r[0]] + ' charge so the total is <b>0</b>.') +
          ' <button class="btn showhow" id="bbH"><span class="q">?</span> Show me how</button><div class="sfb"></div></div><div id="bbV"></div><div class="ctl" id="bbC"><button class="btn" id="bbMi">−</button><b id="bbX"></b><button class="btn" id="bbPl">+</button></div><div id="bbQ"></div>';
        B.querySelector('#bbH').onclick = function () { B.querySelector('.qbox .sfb').innerHTML = '💡 The minus side: ' + P.k + ' × ' + P.v + ' = ' + (P.k * P.v) + '. Split that over ' + P.m + ' ' + (fam() ? 'bill' : 'metal ion') + (P.m > 1 ? 's' : '') + ': ' + (P.k * P.v) + ' ÷ ' + P.m + ' = <b>' + P.ans + '</b>.'; };
        B.querySelector('#bbMi').onclick = function () { set(P.x - 1); };
        B.querySelector('#bbPl').onclick = function () { set(P.x + 1); };
        draw();
      }
      function set(v) { if (P.ok) return; P.x = Math.max(1, Math.min(7, v)); draw(); if (P.x === P.ans) { P.ok = true; B.querySelector('#bbC').querySelectorAll('button').forEach(function (b) { b.disabled = true; }); setTimeout(q2, 600); } }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#bbQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) { Q.querySelectorAll('button').forEach(function (x) { x.disabled = true; }); cb(); } else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function uniq(list) { var seen = {}, out = []; list.forEach(function (o) { if (!seen[o.h]) { seen[o.h] = 1; out.push(o); } }); return out; }
      function q2() {
        var a = P.ans;
        if (fam()) q('🎯 $0! <b>Step 2:</b> The register writes the bill’s value in <b>Roman numerals</b>. Which one?', C.shuffle(uniq([{ h: ROM[a], ok: true }, { h: ROM[Math.max(1, a - 1)], ok: false }, { h: ROM[Math.min(7, a + 1)], ok: false }, { h: String(a), ok: false }])),
          'I = 1, II = 2, III = 3, IV = 4, V = 5, VI = 6. Each bill is $' + a + ', so <b>' + ROM[a] + '</b>.', done);
        else {
          var m = MET[P.r[0]], an = AN[P.r[2]][0], pre = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa'];
          var opts = uniq([{ h: P.name, ok: true }, { h: m + '(' + ROM[a === 1 ? 2 : a - 1] + ') ' + an, ok: false }, { h: m + '(' + ROM[Math.min(7, a + 1)] + ') ' + an, ok: false }, { h: m + ' ' + (P.k > 1 ? pre[P.k] : '') + an, ok: false }, { h: m + '(' + a + ') ' + an, ok: false }]);
          q('🎯 Balanced! Each ' + m + ' is <b>' + a + '+</b>. <b>Step 2:</b> What is the name of ' + C.fmt(formula(P.r)) + '?', C.shuffle(opts.slice(0, 4)),
            'Metal name, then its charge in Roman numerals in parentheses, then the anion: <b>' + P.name + '</b>. No prefixes in ionic names.', done);
        }
      }
      function done() {
        var Q = B.querySelector('#bbQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#bbS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        var html = fam() ? '🎉 Each bill is $' + P.ans + ', written ' + ROM[P.ans] + '.' :
          '🎉 ' + C.fmt(formula(P.r)) + ' = <b>' + P.name + '</b>.' +
          '<table class="map"><tr><th>💵 Register</th><th>⚗️ Compound</th></tr><tr><td>blue coupons (−$)</td><td>anions (− charge, known)</td></tr><tr><td>red mystery bills</td><td>metal ions (+ charge, unknown)</td></tr><tr><td>total must be $0</td><td>total charge must be 0</td></tr><tr><td>bill value in Roman numerals</td><td>the (II), (III) in the name</td></tr></table>';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="bbN">Next →</button>' + (fam() ? '<button class="btn" id="bbR">⚗️ Try real compounds</button>' : '') + '</div></div>';
        Q.querySelector('#bbN').onclick = fresh;
        var r = Q.querySelector('#bbR'); if (r) r.onclick = function () { mode = 'real'; fresh(); };
      }
      fresh();
    }
  };
  C._bb = { REAL: REAL, AN: AN, MET: MET, formula: formula, make: function (m) { mode = m; return make(); } };
})();
