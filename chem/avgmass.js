/* asl.cool/chem: Average Atomic Mass (Chem Accel 1.3). Weighted average from isotope masses and percent abundance:
   % → decimal, mass × decimal for each isotope, add. Also: estimate first, and find the missing percent.
   Picture: a number line with each isotope as a ball sized by how common it is, and the average marked, so students
   can see the average lands closest to the most common isotope. */
(function () {
  'use strict';
  var C = window.Chem;
  /* real isotopes: [mass, percent] */
  var REAL = {
    Li: [[6.015, 7.59], [7.016, 92.41]], B: [[10.013, 19.9], [11.009, 80.1]], Mg: [[23.985, 78.99], [24.986, 10.00], [25.983, 11.01]],
    Si: [[27.977, 92.23], [28.976, 4.68], [29.974, 3.09]], Cl: [[34.969, 75.78], [36.966, 24.22]], Cu: [[62.930, 69.15], [64.928, 30.85]],
    Ga: [[68.926, 60.11], [70.925, 39.89]], Br: [[78.918, 50.69], [80.916, 49.31]], Rb: [[84.912, 72.17], [86.909, 27.83]],
    Ag: [[106.905, 51.84], [108.905, 48.16]], Sb: [[120.904, 57.21], [122.904, 42.79]]
  };
  var COL = ['#f2668b', '#4ab0f5', '#3ecf8e'];
  function r2(x) { return Math.round(x * 100) / 100; }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function avgOf(list) { return list.reduce(function (s, i) { return s + i[0] * i[1] / 100; }, 0); }
  function line(sym, list, avg) {
    var lo = Math.floor(Math.min.apply(null, list.map(function (i) { return i[0]; }))) - 1, hi = Math.ceil(Math.max.apply(null, list.map(function (i) { return i[0]; }))) + 1;
    var W = 420, x = function (m) { return 30 + (m - lo) / (hi - lo) * (W - 60); }, h = '';
    h += '<line x1="20" y1="70" x2="' + (W - 20) + '" y2="70" stroke="#a4aaca" stroke-width="2"/>';
    for (var t = lo; t <= hi; t++) h += '<line x1="' + x(t) + '" y1="64" x2="' + x(t) + '" y2="76" stroke="#a4aaca"/><text x="' + x(t) + '" y="92" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">' + t + '</text>';
    list.forEach(function (i, k) {
      var r = 6 + Math.sqrt(i[1]) * 2.2;
      h += '<circle cx="' + x(i[0]).toFixed(1) + '" cy="' + (64 - r) + '" r="' + r.toFixed(1) + '" fill="' + COL[k] + '" fill-opacity=".85" stroke="rgba(0,0,0,.3)"/>' +
        '<text x="' + x(i[0]).toFixed(1) + '" y="' + (64 - r + 4) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + i[1] + '%</text>';
    });
    if (avg != null) h += '<polygon points="' + (x(avg) - 7) + ',108 ' + (x(avg) + 7) + ',108 ' + x(avg) + ',97" fill="#f5c537"/><text x="' + x(avg) + '" y="122" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">average ' + r2(avg) + '</text>';
    return '<svg viewBox="0 -20 ' + W + ' 146" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Isotopes of ' + sym + ' on a number line">' + h + '</svg>';
  }
  /* the same isotopes on a seesaw: balanced on the halfway point it tips toward the common isotope, then the
     balance point slides over until the beam is level. Where it balances is the average atomic mass. */
  function beam(sym, list, avg, o) {
    o = o || {};
    var ms = list.map(function (i) { return i[0]; }), lo = o.lo != null ? o.lo : Math.floor(Math.min.apply(null, ms)) - 1, hi = o.hi != null ? o.hi : Math.ceil(Math.max.apply(null, ms)) + 1, st = o.step || 1, col = o.col || COL;
    var W = 420, by = 70, D = 6.5, x = function (m) { return 30 + (m - lo) / (hi - lo) * (W - 60); }, h = '';
    var mid = (Math.min.apply(null, ms) + Math.max.apply(null, ms)) / 2, tq = list.reduce(function (s, i) { return s + i[1] / 100 * (i[0] - mid); }, 0) / (hi - lo);
    var ang = Math.max(-13, Math.min(13, tq * 90)), f0 = x(mid), f1 = x(avg);
    if (Math.abs(ang) < 4) ang = ang < 0 ? -4 : 4;
    function k(t) { return (t / D).toFixed(3); }
    var kt = [0, 1.4, 3.4, 5.8, D].map(k).join(';');
    var g = '<g transform="rotate(' + ang.toFixed(1) + ' ' + f0.toFixed(1) + ' ' + by + ')"><animateTransform attributeName="transform" type="rotate" values="' +
      [ang.toFixed(1) + ' ' + f0.toFixed(1), ang.toFixed(1) + ' ' + f0.toFixed(1), '0 ' + f1.toFixed(1), '0 ' + f1.toFixed(1), ang.toFixed(1) + ' ' + f0.toFixed(1)].map(function (v) { return v + ' ' + by; }).join(';') +
      '" keyTimes="' + kt + '" dur="' + D + 's" repeatCount="indefinite"/>';
    g += '<rect x="20" y="' + by + '" width="' + (W - 40) + '" height="5" rx="2.5" fill="#a4aaca"/>';
    for (var t = lo; t <= hi; t += st) g += '<line x1="' + x(t) + '" y1="' + by + '" x2="' + x(t) + '" y2="' + (by + 5) + '" stroke="#14162b" stroke-width="1.5"/>';
    list.forEach(function (i, n) {
      var r = 6 + Math.sqrt(i[1]) * 2.2;
      g += '<circle cx="' + x(i[0]).toFixed(1) + '" cy="' + (by - r) + '" r="' + r.toFixed(1) + '" fill="' + col[n] + '" fill-opacity=".9" stroke="rgba(0,0,0,.3)"/>' +
        '<text x="' + x(i[0]).toFixed(1) + '" y="' + (by - r + 4) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + i[1] + '%</text>';
    });
    g += '</g>';
    for (t = lo; t <= hi; t += st) h += '<text x="' + x(t) + '" y="128" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">' + t + '</text>';
    h += '<line x1="20" y1="114" x2="' + (W - 20) + '" y2="114" stroke="#3a3f6b" stroke-width="2"/>';
    var tri = '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;' + (f1 - f0).toFixed(1) + ' 0;' + (f1 - f0).toFixed(1) + ' 0;0 0" keyTimes="' + kt + '" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<polygon points="' + f0.toFixed(1) + ',' + (by + 6) + ' ' + (f0 - 13).toFixed(1) + ',113 ' + (f0 + 13).toFixed(1) + ',113" fill="#f5c537"/></g>';
    function cap(txt, col, on) { return '<text x="' + W / 2 + '" y="148" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + col + '" font-family="system-ui,sans-serif" opacity="' + on[0] + '"><animate attributeName="opacity" values="' + on.join(';') + '" keyTimes="0;' + k(1.3) + ';' + k(1.5) + ';' + k(3.3) + ';' + k(3.5) + ';' + k(5.7) + ';' + k(5.9) + ';1" dur="' + D + 's" repeatCount="indefinite"/>' + txt + '</text>'; }
    h += cap(o.half ? o.half(r2(mid)) : 'Halfway (' + r2(mid) + ')? It tips toward the more common isotope.', '#a4aaca', [1, 1, 0, 0, 0, 0, 1, 1]) +
      cap('Slide the balance point…', '#a4aaca', [0, 0, 1, 1, 0, 0, 0, 0]) +
      cap(o.bal ? o.bal(r2(avg)) : 'It balances at ' + r2(avg) + ' = the average atomic mass', '#f5c537', [0, 0, 0, 0, 1, 1, 0, 0]);
    return '<svg viewBox="0 -24 ' + W + ' 180" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Isotopes of ' + sym + ' on a seesaw that balances at the average">' + h + g + tri + '</svg>';
  }
  C.avgBeam = beam; C.avgReal = REAL;
  function table(sym, list, showAvg) {
    return '<table class="avgtbl"><tr><th>Isotope</th><th>Mass (amu)</th><th>Abundance</th></tr>' + list.map(function (i, k) {
      return '<tr><td><b style="color:' + COL[k] + '">' + sym + '-' + Math.round(i[0]) + '</b></td><td>' + i[0] + '</td><td>' + i[1] + '%</td></tr>';
    }).join('') + '</table>';
  }
  function made() {
    var n = Math.random() < 0.7 ? 2 : 3, mass = 10 + Math.floor(Math.random() * 80), list = [], left = 100;
    for (var k = 0; k < n; k++) {
      var p = k === n - 1 ? left : (n === 2 ? 10 + Math.floor(Math.random() * 16) * 5 : 10 + Math.floor(Math.random() * 10) * 5);
      if (k === 0 && n === 3) p = 40 + Math.floor(Math.random() * 7) * 5;
      if (k === 1 && n === 3) p = Math.min(p, left - 5);
      list.push([mass, p]); mass += 1 + (Math.random() < 0.4 ? 1 : 0); left -= p;
    }
    return ['X', list];
  }
  function calcProb(sym, list) {
    if (!sym) { if (Math.random() < 0.6) { sym = C.pick(Object.keys(REAL)); list = REAL[sym]; } else { var m = made(); sym = m[0]; list = m[1]; } }
    var real = sym !== 'X', avg = avgOf(list), most = list.slice().sort(function (a, b) { return b[1] - a[1]; })[0], steps = [];
    /* made-up element: the estimate must have one clear answer (the most common isotope really is the closest one) */
    var byDist = list.slice().sort(function (a, b) { return Math.abs(a[0] - avg) - Math.abs(b[0] - avg); });
    if (!real && (byDist[0] !== most || Math.abs(Math.abs(byDist[0][0] - avg) - Math.abs(byDist[1][0] - avg)) < 0.15 || list.filter(function (i) { return i[1] === most[1]; }).length > 1)) return calcProb();
    steps.push({ type: 'choice', label: 'Estimate:', q: 'Before you calculate: the average will be closest to which isotope?', cols: list.length,
      opts: C.opts(sym + '-' + Math.round(most[0]), list.filter(function (i) { return i !== most; }).map(function (i) { return { h: sym + '-' + Math.round(i[0]), fb: 'Look at the percents. The most common isotope pulls the average toward it.' }; })),
      hint: 'The biggest percent (the biggest ball) pulls the average toward it.', why: sym + '-' + Math.round(most[0]) + ' is ' + most[1] + '% of all the atoms, so the average lands closest to <b>' + Math.round(most[0]) + '</b>.' });
    list.forEach(function (i, k) {
      var d = i[1] / 100, nm = sym + '-' + Math.round(i[0]);
      steps.push({ type: 'num', label: nm + ' decimal:', q: 'Change <b>' + i[1] + '%</b> (' + nm + ') to a decimal.', ans: d, tol: 0.00001,
        fb: function (v) { return v === i[1] ? 'Divide by 100: move the decimal point 2 places left.' : ''; },
        hint: 'Percent means “out of 100.” Divide by 100: move the decimal point 2 places to the left.', why: i[1] + ' ÷ 100 = <b>' + C.fmtNum(d) + '</b>.' });
      steps.push({ type: 'num', label: nm + ' share:', q: 'Multiply its mass by that decimal: ' + i[0] + ' × ' + C.fmtNum(d) + ' = ?', ans: i[0] * d, tol: Math.max(0.006, i[0] * d * 0.0005),
        hint: 'Mass × decimal. This is how much ' + nm + ' adds to the average. Round to 2 decimal places or more.', why: i[0] + ' × ' + C.fmtNum(d) + ' = <b>' + r3(i[0] * d) + '</b>.' });
    });
    steps.push({ type: 'num', label: 'Average:', q: 'Add up the shares: ' + list.map(function (i) { return r3(i[0] * i[1] / 100); }).join(' + ') + ' = ?', ans: avg, tol: 0.02, unit: 'amu',
      hint: 'Add the numbers you just got. The answer has to land between the smallest and biggest isotope mass.',
      why: list.map(function (i) { return r3(i[0] * i[1] / 100); }).join(' + ') + ' = <b>' + r2(avg) + ' amu</b>.' + (real ? ' Check the periodic table: ' + sym + ' says ' + C.ptBy[sym].m + '. ✓' : '') });
    return { intro: '<p class="given-line">Find the <b>average atomic mass</b> of ' + (real ? C.ptBy[sym].n + ' (' + sym + ')' : 'element X') + '.</p>' + table(sym, list) + '<div class="art center">' + line(sym, list, null) + '</div>', steps: steps,
      done: '<div class="final">Average atomic mass = ' + r2(avg) + ' amu</div><div class="art center">' + beam(sym, list, avg) + '</div><p class="labnote">Average = (mass × decimal) + (mass × decimal)' + (list.length > 2 ? ' + …' : '') + '</p>' };
  }
  /* two isotopes, the average known: find the percent of each */
  function missProb(sym) {
    var two = Object.keys(REAL).filter(function (k) { return REAL[k].length === 2; });
    sym = sym || C.pick(two);
    var L = REAL[sym], m1 = L[0][0], m2 = L[1][0], avg = parseFloat(C.ptBy[sym].m), x = (m2 - avg) / (m2 - m1);
    var steps = [
      { type: 'choice', label: 'Set up:', q: 'Call the fraction of ' + sym + '-' + Math.round(m1) + ' <b>x</b>. What is the fraction of ' + sym + '-' + Math.round(m2) + '?', cols: 3,
        opts: C.opts('1 − x', [{ h: 'x', fb: 'Together they have to make 100% (1 whole).' }, { h: '100 − x', fb: 'Close! As decimals, the whole is 1, not 100.' }]),
        hint: 'The two fractions add up to 1 (100%). If one is x, the other is what’s left.', why: 'x + (1 − x) = 1, so the other one is <b>1 − x</b>.' },
      { type: 'choice', label: 'Equation:', q: 'Which equation matches “average = mass × fraction + mass × fraction”?', cols: 1,
        opts: C.opts(avg + ' = ' + m1 + 'x + ' + m2 + '(1 − x)', [avg + ' = ' + m1 + ' + ' + m2 + 'x', avg + ' = ' + m1 + 'x + ' + m2 + 'x', m1 + ' = ' + avg + 'x + ' + m2 + '(1 − x)'].map(function (h) { return { h: h, fb: 'Each mass gets multiplied by its own fraction: x for the first, (1 − x) for the second. The average (from the periodic table) is alone on one side.' }; })),
        hint: 'Same as always: each mass times its fraction, added. The average is ' + avg + ' (from the periodic table).', why: '<b>' + avg + ' = ' + m1 + 'x + ' + m2 + '(1 − x)</b>' },
      { type: 'num', label: 'x:', q: 'Solve for x. (Distribute, then get the x terms together: ' + avg + ' = ' + m2 + ' − ' + r3(m2 - m1) + 'x.)', ans: x, tol: 0.003,
        hint: avg + ' − ' + m2 + ' = −' + r3(m2 - m1) + 'x, so x = (' + m2 + ' − ' + avg + ') ÷ ' + r3(m2 - m1) + '.', why: 'x = ' + r3(m2 - avg) + ' ÷ ' + r3(m2 - m1) + ' = <b>' + r3(x) + '</b>.' },
      { type: 'num', label: 'Percent:', q: 'So what percent of ' + sym + ' atoms are ' + sym + '-' + Math.round(m1) + '?', ans: x * 100, tol: 0.4, unit: '%',
        hint: 'Multiply the decimal by 100.', why: r3(x) + ' × 100 = <b>' + r2(x * 100) + '%</b>. The other ' + r2(100 - x * 100) + '% are ' + sym + '-' + Math.round(m2) + '. (Real value: ' + L[0][1] + '%.)' }
    ];
    return { intro: '<p class="given-line">' + C.ptBy[sym].n + ' has two isotopes: ' + sym + '-' + Math.round(m1) + ' (' + m1 + ' amu) and ' + sym + '-' + Math.round(m2) + ' (' + m2 + ' amu). Its average atomic mass is <b>' + avg + ' amu</b>. What percent is ' + sym + '-' + Math.round(m1) + '?</p>', steps: steps,
      done: '<div class="final">' + sym + '-' + Math.round(m1) + ': ' + r2(x * 100) + '%, ' + sym + '-' + Math.round(m2) + ': ' + r2(100 - x * 100) + '%</div><div class="art center">' + beam(sym, [[m1, r2(x * 100)], [m2, r2(100 - x * 100)]], avg) + '</div>' };
  }
  var MODE_KEY = 'aslcool-chem-avgmass', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (x) {}
  var exN = 0, EX = [function () { return calcProb('Cl', REAL.Cl); }, function () { return calcProb('Mg', REAL.Mg); }, function () { return missProb('Cu'); }];
  C.ACT_AVGMASS = {
    id: 'avgmass', title: 'Average Atomic Mass', icon: '⚖️', unit: [3], accel: true,
    blurb: 'Why the periodic table says 35.45 for chlorine: a weighted average of its isotopes.',
    top: '<div class="chips" id="amMode">' + [['mix', 'Mixed'], ['calc', 'Find the average'], ['miss', 'Find the percent']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['calc', 'calc', 'calc', 'miss']) : mode; return m === 'miss' ? missProb() : calcProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#amMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (y) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_AVGMASS.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: average atomic mass</summary><ul>' +
      '<li>Average atomic mass = (mass × decimal) + (mass × decimal) + …</li>' +
      '<li>Decimal = percent ÷ 100. The decimals add up to 1.</li>' +
      '<li>The average lands closest to the most common isotope. It is the number on the periodic table.</li>' +
      '<li>Finding a missing percent: call one fraction x and the other 1 − x.</li></ul></details>'
  };
})();
