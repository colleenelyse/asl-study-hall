/* asl.cool/chem: Times Ten, a hands-on lab (Unit 11: the pH scale is a times-ten scale).
   Money first: two savings amounts like $100 and $100,000. Count the zeros = the number of ×10 steps; watch base-ten
   blocks grow (one → rod → flat → cube → …); answer "how many times more?".
   Then the real thing with the same blocks: two liquids on the pH scale. Lower pH = more H⁺; pH steps apart = ×10 steps. */
(function () {
  'use strict';
  var C = window.Chem;
  var LIQ = [['Stomach acid', 1], ['Lemon juice', 2], ['Soda', 3], ['Tomato juice', 4], ['Black coffee', 5], ['Milk', 6], ['Pure water', 7], ['Sea water', 8], ['Baking soda', 9], ['Antacid', 10], ['Ammonia', 11], ['Soapy water', 12], ['Bleach', 13]];
  var KIDS = ['Jordan', 'Maya', 'Leo', 'Priya', 'Sam', 'Ava'];
  var mode = 'money', P = null, streak = 0;
  function num(k) { return Math.pow(10, k).toLocaleString('en-US'); }
  function make() {
    var d = 1 + Math.floor(Math.random() * 5), p = { d: d };
    if (mode === 'money') {
      var lo = Math.floor(Math.random() * (7 - d)), two = C.shuffle(KIDS.slice()).slice(0, 2);
      p.lo = lo; p.hi = lo + d; p.loName = two[0]; p.hiName = two[1];
    } else {
      var i; do { i = Math.floor(Math.random() * LIQ.length); } while (i + d >= LIQ.length);
      var a = LIQ[i], b = LIQ[i + d]; p.acid = a; p.base = b;              // a has the LOWER pH = more H⁺
      p.order = Math.random() < 0.5;                                       // which one is named first
    }
    return p;
  }
  /* base-ten blocks: k = 0 one, 1 rod of 10, 2 flat of 100, 3 cube of 1,000, 4 ten cubes, 5 a hundred cubes */
  function cube(x, y, s, fill) {
    var o = s * 0.45;
    return '<path d="M' + x + ' ' + y + 'h' + s + 'v' + s + 'h-' + s + 'z" fill="' + fill + '" stroke="#0007"/>' +
      '<path d="M' + x + ' ' + y + 'l' + o + ' -' + o + 'h' + s + 'l-' + o + ' ' + o + 'z" fill="' + fill + '" stroke="#0007" opacity=".8"/>' +
      '<path d="M' + (x + s) + ' ' + y + 'l' + o + ' -' + o + 'v' + s + 'l-' + o + ' ' + o + 'z" fill="' + fill + '" stroke="#0007" opacity=".6"/>';
  }
  function block(k, fill) {
    var h = '', W, H, i, j;
    if (k === 0) { W = 24; H = 24; h = '<rect x="5" y="5" width="14" height="14" rx="2" fill="' + fill + '" stroke="#0007"/>'; }
    else if (k === 1) { W = 24; H = 92; for (i = 0; i < 10; i++) h += '<rect x="7" y="' + (5 + i * 8.2) + '" width="9" height="8" fill="' + fill + '" stroke="#0007" stroke-width=".8"/>'; }
    else if (k === 2) { W = 92; H = 92; for (i = 0; i < 10; i++) for (j = 0; j < 10; j++) h += '<rect x="' + (5 + j * 8.2) + '" y="' + (5 + i * 8.2) + '" width="8" height="8" fill="' + fill + '" stroke="#0007" stroke-width=".6"/>'; }
    else if (k === 3) { W = 100; H = 100; h = cube(8, 34, 58, fill); for (i = 1; i < 10; i++) h += '<line x1="' + (8 + i * 5.8) + '" y1="34" x2="' + (8 + i * 5.8) + '" y2="92" stroke="#0005" stroke-width=".7"/><line x1="8" y1="' + (34 + i * 5.8) + '" x2="66" y2="' + (34 + i * 5.8) + '" stroke="#0005" stroke-width=".7"/>'; }
    else if (k === 4) { W = 150; H = 70; for (i = 0; i < 10; i++) h += cube(6 + (i % 5) * 27, 18 + Math.floor(i / 5) * 28, 20, fill); }
    else { W = 150; H = 150; for (i = 0; i < 100; i++) h += cube(5 + (i % 10) * 13.5, 10 + Math.floor(i / 10) * 13.5, 9.5, fill); }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" style="max-width:100%;height:auto">' + h + '</svg>';
  }
  /* the staircase: from the small amount, d steps of ×10 */
  function stairs(d, fill, unit, startLbl) {
    var h = '<div class="tlst">';
    for (var k = 0; k <= d; k++) {
      if (k) h += '<div class="tlx" style="animation-delay:' + (k * 0.9 - 0.45) + 's">×10 →</div>';
      h += '<div class="tlp" style="animation-delay:' + (k * 0.9) + 's">' + block(k, fill) + '<div class="tll">' + (k ? num(k) + ' ' + unit : startLbl) + '</div></div>';
    }
    return h + '</div>';
  }
  function phStrip() {
    var h = '', W = 560, x0 = 20, w = (W - 40) / 14;
    for (var i = 0; i <= 14; i++) {
      var hue = i < 7 ? 0 + i * 14 : i === 7 ? 120 : 120 + (i - 7) * 22;
      if (i < 14) h += '<rect x="' + (x0 + i * w) + '" y="26" width="' + w + '" height="22" fill="hsl(' + hue + ',75%,50%)"/>';
      h += '<text x="' + (x0 + i * w) + '" y="64" text-anchor="middle" font-size="12" fill="#a4aaca">' + i + '</text>';
    }
    [[P.acid, '#dc2626'], [P.base, '#2563eb']].forEach(function (q) {
      var x = x0 + q[0][1] * w;
      var anc = P.d <= 2 ? (q[1] === '#dc2626' ? 'end' : 'start') : 'middle', tx = anc === 'end' ? x + 6 : anc === 'start' ? x - 6 : x;
      h += '<path d="M' + x + ' 24 l-7 -10 h14z" fill="#fff"/><text x="' + tx + '" y="10" text-anchor="' + anc + '" font-size="12.5" font-weight="800" fill="#eef0fa">' + q[0][0] + '</text>';
    });
    h += '<text x="20" y="82" font-size="11.5" fill="#dc2626" font-weight="800">← more acidic (more H⁺)</text><text x="' + (W - 20) + '" y="82" text-anchor="end" font-size="11.5" fill="#2563eb" font-weight="800">more basic →</text>';
    return '<svg viewBox="0 0 ' + W + ' 88" style="width:100%;height:auto;display:block;margin:6px 0">' + h + '</svg>';
  }
  var CSS = '<style>.tl .fb{display:block}.tl .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.tl .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tl .sfb{margin-top:6px;font-size:15px}' +
    '.tl .tlst{display:flex;flex-wrap:wrap;align-items:flex-end;gap:6px 8px;justify-content:center;margin:10px 0;min-height:60px}.tl .tlp{display:flex;flex-direction:column;align-items:center;opacity:0;animation:tlin .5s forwards}.tl .tlx{align-self:center;font-weight:900;color:#f5c537;font-size:17px;opacity:0;animation:tlin .4s forwards}' +
    '.tl .tll{font-size:13px;font-weight:800;margin-top:3px;text-align:center}@keyframes tlin{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}' +
    '.tl .pair{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.tl .pc{background:#1d2247;border-radius:10px;padding:10px;text-align:center}.tl .pc b{font-size:22px;display:block}' +
    '.tl table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.tl table.map td,.tl table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.tl table.map th{background:#252a55}</style>';
  C.LAB_TEN = {
    id: 'tenlab', title: 'Times Ten', icon: '🔟', unit: [11], lab: true,
    blurb: 'Why is pH 2 a thousand times more acidic than pH 5? Count zeros with money first, watch the blocks grow ×10, then do it with real liquids.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card tl"><div class="levelhead"><a class="back" href="#/unit/11">↩ Return to Unit 11</a><h2>🔟 Times Ten</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="tlM"><button class="chipbtn" data-m="money">💵 Money</button><button class="chipbtn" data-m="ph">🍋 pH</button><span class="streak" id="tlS"></span></div><div id="tlB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: the times-ten pH scale</summary><ul><li><b>Lower pH = more H⁺ = more acidic.</b> pH 7 is neutral.</li><li>Each step of 1 on the pH scale is <b>10 times</b> the H⁺.</li><li>Steps apart → times more: 1 → 10×, 2 → 100×, 3 → 1,000×, 4 → 10,000×. The number of steps = the number of zeros.</li><li>Same as money: $100 and $100,000 are 3 zeros apart, so one is 1,000 times the other.</li></ul></details>';
      var B = stage.querySelector('#tlB');
      stage.querySelectorAll('#tlM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#tlM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#tlS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0;
        if (mode === 'money') {
          B.innerHTML = '<div class="pair"><div class="pc">💵 ' + P.loName + ' saved<b>$' + num(P.lo) + '</b></div><div class="pc">💰 ' + P.hiName + ' saved<b>$' + num(P.hi) + '</b></div></div><div id="tlV"></div><div id="tlQ"></div>';
          moneyQ1();
        } else {
          var f = P.order ? [P.acid, P.base] : [P.base, P.acid];
          B.innerHTML = '<div class="pair">' + f.map(function (q) { return '<div class="pc">' + q[0] + '<b>pH ' + q[1] + '</b></div>'; }).join('') + '</div>' + phStrip() + '<div id="tlV"></div><div id="tlQ"></div>';
          phQ1();
        }
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#tlQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) cb(); else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function stepOpts() { var d = P.d; return C.opts(String(d), [d + 1, d - 1, d + 2, d * 10].filter(function (x) { return x > 0 && x !== d; }).slice(0, 3).map(String)); }
      function timesOpts() { var d = P.d, r = num(d); return C.opts(r + '×', [String(d) + '×', String(d * 10) + '×', num(d + 1) + '×', num(d - 1) + '×'].filter(function (x) { return x !== r + '×' && x !== '1×'; }).slice(0, 3)); }
      function moneyQ1() {
        q('<b>Step 1:</b> Count the zeros. $' + num(P.lo) + ' has <b>' + P.lo + '</b>. $' + num(P.hi) + ' has <b>' + P.hi + '</b>. How many <b>×10 steps</b> apart are they?', stepOpts(),
          P.hi + ' zeros − ' + P.lo + ' zeros = <b>' + P.d + ' steps</b>. Each extra zero means ×10.', function () {
            B.querySelector('#tlV').innerHTML = stairs(P.d, '#22c55e', '× ' + P.loName + '’s', P.loName + '’s $' + num(P.lo));
            setTimeout(moneyQ2, P.d * 900 + 700);
          });
      }
      function moneyQ2() {
        q('<b>Step 2:</b> ' + P.d + ' steps of ×10. How many times more did ' + P.hiName + ' save?', timesOpts(),
          'Multiply by 10 once for each step: ' + Array(P.d + 1).join('10 × ').slice(0, -3) + ' = <b>' + num(P.d) + '</b>. That’s a 1 with ' + P.d + ' zero' + (P.d > 1 ? 's' : '') + '.', function () {
            finish('🎉 ' + P.hiName + ' saved <b>' + num(P.d) + ' times</b> as much as ' + P.loName + '. ' + P.d + ' zeros apart → ' + num(P.d) + '×.' + (P.d >= 3 ? ' (That’s why adding zeros feels small but isn’t!)' : ''));
          });
      }
      function phQ1() {
        var a = P.acid, b = P.base;
        q('<b>Step 1:</b> Which has <b>more H⁺</b>' + (b[1] > 7 && a[1] > 7 ? ' (is less basic)?' : a[1] >= 7 ? '?' : ' (is more acidic)?'), C.shuffle([{ h: a[0] + ' (pH ' + a[1] + ')', ok: true }, { h: b[0] + ' (pH ' + b[1] + ')', ok: false }]),
          'On the pH scale, <b>lower = more H⁺</b> (more acidic, or less basic). pH ' + a[1] + ' is lower than pH ' + b[1] + ', so ' + a[0].toLowerCase() + ' has more H⁺.', phQ2);
      }
      function phQ2() {
        q('<b>Step 2:</b> pH ' + P.acid[1] + ' and pH ' + P.base[1] + '. How many pH steps apart?', stepOpts(),
          P.base[1] + ' − ' + P.acid[1] + ' = <b>' + P.d + ' steps</b>. Each pH step is ×10 (like each zero in money).', function () {
            B.querySelector('#tlV').innerHTML = stairs(P.d, '#dc2626', '× the H⁺', P.base[0] + '’s H⁺');
            setTimeout(phQ3, P.d * 900 + 700);
          });
      }
      function phQ3() {
        q('<b>Step 3:</b> How many times more H⁺ does ' + P.acid[0].toLowerCase() + ' have than ' + P.base[0].toLowerCase() + '?', timesOpts(),
          P.d + ' steps of ×10: ' + Array(P.d + 1).join('10 × ').slice(0, -3) + ' = <b>' + num(P.d) + '</b>.', function () {
            finish('🎉 ' + P.acid[0] + ' has <b>' + num(P.d) + ' times</b> the H⁺ of ' + P.base[0].toLowerCase() + '.' +
              '<table class="map"><tr><th>💵 Money</th><th>🍋 pH</th></tr><tr><td>count the zeros</td><td>count the pH steps</td></tr><tr><td>each zero = ×10</td><td>each pH step = ×10</td></tr><tr><td>more zeros = more money</td><td><b>lower</b> pH = more H⁺</td></tr></table>');
          });
      }
      function finish(html) {
        var Q = B.querySelector('#tlQ'); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#tlS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + '<div class="actions"><button class="btn primary" id="tlN">Next →</button>' + (mode === 'money' ? '<button class="btn" id="tlR">🍋 Try pH</button>' : '') + '</div></div>';
        Q.querySelector('#tlN').onclick = fresh;
        var r = Q.querySelector('#tlR'); if (r) r.onclick = function () { mode = 'ph'; fresh(); };
      }
      fresh();
    }
  };
  C._tl = { make: function (m) { mode = m; return make(); } };
})();
