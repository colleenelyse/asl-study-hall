/* asl.cool/chem: Your Grade Average, a hands-on lab (Unit 3: average atomic mass as a weighted average).
   Grade first: tests count more than homework, so your grade leans toward your test score. Same steps as atomic mass:
   guess the side, % → decimal, multiply each, add. The seesaw (C.avgBeam, the same drawing as Average Atomic Mass)
   balances at the answer. Then real isotopes with the same steps, compared with the periodic table. */
(function () {
  'use strict';
  var C = window.Chem;
  var ISO = { Li: [6, 7, 8], B: [10, 11, 20], Cl: [35, 37, 76], Cu: [63, 65, 69], Ga: [69, 71, 60], Rb: [85, 87, 72], Sb: [121, 123, 57] };   // [light, heavy, % of light] rounded
  var GC = ['#f5c537', '#3ecf8e'], IC = ['#f2668b', '#4ab0f5'];
  var mode = 'grade', P = null, streak = 0;
  function fn(x) { return String(Math.round(x * 100) / 100); }
  function dec(p) { return (p / 100).toFixed(2); }
  function make() {
    var p = {};
    if (mode === 'grade') {
      var w = C.pick([60, 65, 70, 75, 80]), a, b;
      do { a = 55 + 5 * Math.floor(Math.random() * 10); b = 55 + 5 * Math.floor(Math.random() * 10); } while (Math.abs(a - b) < 15);
      if (Math.random() < 0.3) w = 100 - w;          // sometimes homework counts more
      p.items = [['Tests', a, w], ['Homework', b, 100 - w]];
    } else {
      var s = C.pick(Object.keys(ISO)), d = ISO[s];
      p.sym = s; p.items = [[s + '-' + d[0], d[0], d[2]], [s + '-' + d[1], d[1], 100 - d[2]]];
      p.pt = C.ptBy[s] ? C.ptBy[s].m : '';
    }
    p.prods = p.items.map(function (i) { return i[1] * i[2] / 100; });
    p.avg = p.prods[0] + p.prods[1];
    p.big = p.items[0][2] > p.items[1][2] ? 0 : 1;
    return p;
  }
  function grade() { return mode === 'grade'; }
  function seesaw(items) {
    var list = items.map(function (i) { return [i[1], i[2]]; }), avg = list[0][0] * list[0][1] / 100 + list[1][0] * list[1][1] / 100;
    if (grade()) return C.avgBeam('grade', list, avg, { lo: 50, hi: 100, step: 5, col: GC,
      half: function (m) { return 'Halfway (' + m + ')? It tips toward the part that counts more.'; },
      bal: function (v) { return 'It balances at ' + v + ' = your grade'; } });
    return C.avgBeam(P.sym, list, avg, { col: IC });
  }
  var CSS = '<style>.gl .qbox{background:#1d2247;border-left:4px solid #a685f2;border-radius:8px;padding:10px;margin-top:10px;font-size:16px}.gl .qbox .choices{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.gl .sfb{margin-top:6px;font-size:15px}' +
    '.gl .pair{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}.gl .pc{background:#1d2247;border-radius:10px;padding:10px;text-align:center;border-top:5px solid var(--c)}.gl .pc b{font-size:22px;display:block}.gl .pc small{font-size:14px;opacity:.85}' +
    '.gl #glV{margin-top:8px;text-align:center}.gl .play{background:#161a3a;border-radius:10px;padding:10px;margin-top:10px}.gl .play input{width:100%}' +
    '.gl table.map{width:100%;border-collapse:collapse;margin-top:8px;font-size:14.5px}.gl table.map td,.gl table.map th{border:1px solid #2f3566;padding:6px;text-align:left}.gl table.map th{background:#252a55}</style>';
  C.LAB_GRADE = {
    id: 'gradelab', title: 'Your Grade Average', icon: '💯', unit: [3], lab: true,
    blurb: 'Tests count more than homework, so your grade leans toward your test score. Atomic mass works the same way: it leans toward the most common isotope. Watch the seesaw balance.',
    page: function (stage) {
      stage.innerHTML = CSS + '<div class="card gl"><div class="levelhead"><a class="back" href="#/unit/3">↩ Return to Unit 3</a><h2>💯 Your Grade Average</h2><span class="blurb">' + this.blurb + '</span></div>' +
        '<div class="chips" id="glM"><button class="chipbtn" data-m="grade">💯 Your grade</button><button class="chipbtn" data-m="iso">⚛️ Atomic mass</button><span class="streak" id="glS"></span></div><div id="glB"></div></div>' +
        '<details class="card help"><summary>Cheat sheet: weighted averages</summary><ul><li>A <b>weighted average</b> counts some parts more than others.</li><li>Steps: change each percent to a decimal (70% → 0.70), multiply each value by its decimal, then add.</li><li>The answer always lands <b>closer to the part that counts more</b>: the bigger category, or the more common isotope.</li><li>Average atomic mass = (mass × decimal) + (mass × decimal). It is the mass on the periodic table.</li></ul></details>';
      var B = stage.querySelector('#glB');
      stage.querySelectorAll('#glM [data-m]').forEach(function (b) { b.onclick = function () { mode = b.dataset.m; fresh(); }; });
      function fresh() {
        stage.querySelectorAll('#glM [data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === mode); });
        stage.querySelector('#glS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        P = make(); P.miss = 0;
        var cols = grade() ? GC : IC;
        B.innerHTML = '<div class="pair">' + P.items.map(function (i, k) {
          return '<div class="pc" style="--c:' + cols[k] + '">' + (grade() ? (k ? '📝 ' : '📄 ') + i[0] + '<b>' + i[1] + '</b><small>counts ' + i[2] + '%</small>' : '⚛️ ' + i[0] + '<b>' + i[1] + ' amu</b><small>' + i[2] + '% of atoms</small>') + '</div>';
        }).join('') + '</div><div id="glV"></div><div id="glQ"></div>';
        q0();
      }
      function q(html, opts, how, cb) {
        var Q = B.querySelector('#glQ');
        Q.innerHTML = '<div class="qbox"><div>' + html + '</div><div class="choices">' + opts.map(function (o, i) { return '<button class="btn" data-i="' + i + '">' + o.h + '</button>'; }).join('') + '<button class="btn showhow"><span class="q">?</span> Show me how</button></div><div class="sfb"></div></div>';
        Q.querySelector('.showhow').onclick = function () { Q.querySelector('.sfb').innerHTML = '💡 ' + how; };
        Q.querySelectorAll('[data-i]').forEach(function (b) { b.onclick = function () { if (opts[+b.dataset.i].ok) cb(); else { P.miss++; b.disabled = true; b.style.opacity = .45; Q.querySelector('.sfb').innerHTML = '❌ Not quite. ' + how; } }; });
      }
      function nm(i) { return grade() ? 'your ' + (i[0] === 'Tests' ? 'test' : 'homework') + ' score (' + i[1] + ')' : i[0] + ' (' + i[1] + ')'; }
      function q0() {
        var it = P.items, bg = it[P.big];
        q('<b>Step 1: Guess first.</b> Will ' + (grade() ? 'your grade' : 'the average atomic mass of ' + P.sym) + ' be closer to ' + nm(it[0]) + ' or ' + nm(it[1]) + '?',
          C.shuffle([{ h: 'Closer to ' + it[0][1], ok: P.big === 0 }, { h: 'Closer to ' + it[1][1], ok: P.big === 1 }, { h: 'Right in the middle (' + fn((it[0][1] + it[1][1]) / 2) + ')', ok: false }]),
          (grade() ? bg[0] + ' counts ' + bg[2] + '%, more than half' : bg[0] + ' is ' + bg[2] + '% of the atoms, the most common') + ', so it pulls harder. The answer lands closer to <b>' + bg[1] + '</b>.', q1);
      }
      function q1() {
        var a = P.items[0][2], b = P.items[1][2];
        q('<b>Step 2:</b> Change the percents to decimals: ' + a + '% and ' + b + '%.', C.opts(dec(a) + ' and ' + dec(b), [a + ' and ' + b, (a / 10).toFixed(1) + ' and ' + (b / 10).toFixed(1), (a / 1000).toFixed(3) + ' and ' + (b / 1000).toFixed(3)]),
          'Percent means “out of 100,” so divide by 100: move the decimal point two places left. ' + a + '% → <b>' + dec(a) + '</b>.', q2);
      }
      function q2() {
        var it = P.items, d = it.map(function (i) { return dec(i[2]); });
        var right = d[0] + ' × ' + it[0][1] + ' = ' + fn(P.prods[0]) + '<br>' + d[1] + ' × ' + it[1][1] + ' = ' + fn(P.prods[1]);
        var swap = d[0] + ' × ' + it[1][1] + ' = ' + fn(it[1][1] * it[0][2] / 100) + '<br>' + d[1] + ' × ' + it[0][1] + ' = ' + fn(it[0][1] * it[1][2] / 100);
        q('<b>Step 3:</b> Multiply each ' + (grade() ? 'score' : 'mass') + ' by <b>its own</b> decimal.', C.opts(right, [swap, it[0][1] + ' + ' + it[1][1] + ' = ' + (it[0][1] + it[1][1]) + '<br>(just add them)']),
          'Keep each pair together: ' + it[0][0] + ' goes with ' + d[0] + ', ' + it[1][0] + ' goes with ' + d[1] + '.', q3);
      }
      function q3() {
        var plain = (P.items[0][1] + P.items[1][1]) / 2, A = fn(P.avg), w = [fn(plain), fn(P.avg + (grade() ? 6 : 0.6)), fn(P.avg - (grade() ? 4 : 0.4))].filter(function (x) { return x !== A; });
        q('<b>Step 4:</b> Add them: ' + fn(P.prods[0]) + ' + ' + fn(P.prods[1]) + ' = ?', C.opts(A, w.slice(0, 3)),
          fn(P.prods[0]) + ' + ' + fn(P.prods[1]) + ' = <b>' + A + '</b>. (Not ' + fn(plain) + ': that’s the plain average, which pretends both count the same.)', done);
      }
      function done() {
        var Q = B.querySelector('#glQ'), plain = fn((P.items[0][1] + P.items[1][1]) / 2); if (!P.miss) { streak++; C.confetti(); } else streak = 0;
        stage.querySelector('#glS').textContent = streak ? '🔥 ' + streak + ' in a row' : '';
        B.querySelector('#glV').innerHTML = seesaw(P.items);
        var html = grade() ? '🎉 Your grade is <b>' + fn(P.avg) + '</b>. The plain average would be ' + plain + ', but ' + P.items[P.big][0].toLowerCase() + ' counts more, so it pulls your grade toward ' + P.items[P.big][1] + '.' :
          '🎉 The average atomic mass of ' + P.sym + ' is about <b>' + fn(P.avg) + ' amu</b>. The periodic table says <b>' + P.pt + '</b> (close: real isotope masses aren’t exact whole numbers, and the percents here are rounded).' +
          '<table class="map"><tr><th>💯 Your grade</th><th>⚛️ Atomic mass</th></tr><tr><td>each score</td><td>each isotope’s mass</td></tr><tr><td>how much it counts (%)</td><td>how common it is (%)</td></tr><tr><td>leans toward the part that counts more</td><td>leans toward the most common isotope</td></tr><tr><td>your grade</td><td>the mass on the periodic table</td></tr></table>';
        var play = grade() ? '<div class="play">🔧 <b>Play with it:</b> make tests count <span id="glPv">' + P.items[0][2] + '</span>%. Your grade: <b id="glPa">' + fn(P.avg) + '</b><input type="range" id="glP" min="10" max="90" step="5" value="' + P.items[0][2] + '"></div>' : '';
        Q.innerHTML = '<div class="qbox" style="border-color:#22c55e">' + html + play + '<div class="actions"><button class="btn primary" id="glN">Next →</button>' + (grade() ? '<button class="btn" id="glR">⚛️ Try atomic mass</button>' : '') + '</div></div>';
        Q.querySelector('#glN').onclick = fresh;
        var r = Q.querySelector('#glR'); if (r) r.onclick = function () { mode = 'iso'; fresh(); };
        var s = Q.querySelector('#glP');
        if (s) s.oninput = function () {
          var w = +s.value, it = [[P.items[0][0], P.items[0][1], w], [P.items[1][0], P.items[1][1], 100 - w]];
          Q.querySelector('#glPv').textContent = w; Q.querySelector('#glPa').textContent = fn(it[0][1] * w / 100 + it[1][1] * (100 - w) / 100);
          B.querySelector('#glV').innerHTML = seesaw(it);
        };
      }
      fresh();
    }
  };
  C._gl = { make: function (m) { mode = m; return make(); } };
})();
