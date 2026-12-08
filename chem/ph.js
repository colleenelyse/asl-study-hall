/* asl.cool/chem: pH & pOH (Chem Prep Unit 8.2). pH = −log[H⁺], pOH = −log[OH⁻], pH + pOH = 14, back from pH to [H⁺],
   and acidic / neutral / basic on a drawn pH scale. Concentrations can be typed as 2.5e-4 or 2.5×10^-4. */
(function () {
  'use strict';
  var C = window.Chem;
  function sci(x) {
    var e = Math.floor(Math.log10(x)), a = x / Math.pow(10, e);
    a = Math.round(a * 10) / 10; if (a >= 10) { a = 1; e++; }
    return (a === 1 ? '1' : a.toFixed(1)) + ' × 10<sup>' + (e < 0 ? '−' + (-e) : e) + '</sup>';
  }
  function p2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function kind(pH) { return pH < 6.995 ? 'acidic' : pH > 7.005 ? 'basic' : 'neutral'; }
  var KN = { acidic: 'Acidic', neutral: 'Neutral', basic: 'Basic' };
  function scale(pH) {
    var W = 360, H = 70, L = 14, w = W - 2 * L, h = '', cols = ['#e11d48', '#f43f5e', '#f97316', '#f59e0b', '#facc15', '#a3e635', '#4ade80', '#22c55e', '#2dd4bf', '#22d3ee', '#38bdf8', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7'];
    for (var i = 0; i < 14; i++) h += '<rect x="' + (L + i * w / 14) + '" y="18" width="' + (w / 14 + 0.5) + '" height="22" fill="' + cols[i] + '"/>';
    for (i = 0; i <= 14; i++) h += '<text x="' + (L + i * w / 14) + '" y="54" text-anchor="middle" font-size="10" fill="#a4aaca">' + i + '</text>';
    h += '<text x="' + L + '" y="68" font-size="10" fill="#f2668b">acidic</text><text x="' + (L + w / 2) + '" y="68" text-anchor="middle" font-size="10" fill="#3ecf8e">neutral</text><text x="' + (L + w) + '" y="68" text-anchor="end" font-size="10" fill="#a685f2">basic</text>';
    if (pH != null) { var x = L + Math.max(0, Math.min(14, pH)) / 14 * w; h += '<path d="M' + x + ' 16 l-7 -12 h14z" fill="#fff"/>'; }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" style="max-width:100%;height:auto" role="img" aria-label="pH scale">' + h + '</svg>';
  }
  function kindStep(pH) {
    var k = kind(pH);
    return { type: 'choice', label: 'Acidic or basic?', q: 'With a pH of <b>' + p2(pH) + '</b>, the solution is…', cols: 3, art: '<div class="art center">' + scale(pH) + '</div>',
      opts: C.opts(KN[k], Object.keys(KN).filter(function (x) { return x !== k; }).map(function (x) { return { h: KN[x], fb: 'Below 7 = acidic. Exactly 7 = neutral. Above 7 = basic.' }; })),
      hint: 'pH below 7: acidic. 7: neutral. Above 7: basic.', why: p2(pH) + (k === 'acidic' ? ' is below 7: <b>acidic</b>.' : k === 'basic' ? ' is above 7: <b>basic</b>.' : ' is 7: <b>neutral</b>.') };
  }
  function nice() { var a = C.pick([1, 1, 1, 2, 2.5, 3.2, 4, 5, 6.3, 8]), e = C.pick([1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13]); return a * Math.pow(10, -e); }
  /* ---------- from [H+] ---------- */
  function fromH(H) {
    H = H || nice(); var pH = -Math.log10(H), pOH = 14 - pH;
    return {
      intro: '<p class="given-line">A solution has [H⁺] = <b>' + sci(H) + ' M</b>. Find its pH and pOH.</p>',
      steps: [
        { type: 'num', label: 'pH:', q: 'pH = −log[H⁺]. What is the pH?', ans: pH, tol: 0.02,
          hint: 'On a calculator: (−) log ( ' + sci(H).replace(/<\/?sup>/g, '').replace(' × 10', 'E').replace('−', '-') + ' ). ' + (Math.abs(H / Math.pow(10, Math.round(Math.log10(H))) - 1) < 1e-9 ? 'Shortcut: when [H⁺] is exactly 1 × 10<sup>−n</sup>, the pH is just n.' : ''),
          fb: function (v) { return v < 0 ? 'Don’t forget the minus sign in front of log: pH comes out positive.' : ''; },
          why: '−log(' + sci(H) + ') = <b>' + p2(pH) + '</b>' },
        kindStep(pH),
        { type: 'num', label: 'pOH:', q: 'pH + pOH = 14. What is the pOH?', ans: pOH, tol: 0.02, hint: 'pOH = 14 − pH = 14 − ' + p2(pH) + '.', why: '14 − ' + p2(pH) + ' = <b>' + p2(pOH) + '</b>' }
      ],
      done: '<div class="final">pH ' + p2(pH) + ' · pOH ' + p2(pOH) + ' (' + kind(pH) + ')</div>'
    };
  }
  /* ---------- from [OH-] ---------- */
  function fromOH(OH) {
    OH = OH || nice(); var pOH = -Math.log10(OH), pH = 14 - pOH;
    return {
      intro: '<p class="given-line">A solution has [OH⁻] = <b>' + sci(OH) + ' M</b>. What is its pH?</p>',
      steps: [
        { type: 'choice', label: 'Plan:', q: 'You have [OH⁻], not [H⁺]. What do you find first?', cols: 1,
          opts: C.opts('pOH = −log[OH⁻], then pH = 14 − pOH', [{ h: 'pH = −log[OH⁻]', fb: '−log of [OH⁻] gives pOH, not pH.' }, { h: 'pH = 14 − [OH⁻]', fb: 'You subtract the pOH from 14, not the concentration.' }]),
          hint: 'OH⁻ goes with pOH. Then use pH + pOH = 14.', why: 'First pOH, then pH = 14 − pOH.' },
        { type: 'num', label: 'pOH:', q: 'pOH = −log[OH⁻] = ?', ans: pOH, tol: 0.02, hint: '−log(' + sci(OH) + ').', why: '<b>' + p2(pOH) + '</b>' },
        { type: 'num', label: 'pH:', q: 'pH = 14 − pOH = ?', ans: pH, tol: 0.02, hint: '14 − ' + p2(pOH) + '.', why: '14 − ' + p2(pOH) + ' = <b>' + p2(pH) + '</b>' },
        kindStep(pH)
      ],
      done: '<div class="final">pH ' + p2(pH) + ' (' + kind(pH) + ')</div>'
    };
  }
  /* ---------- from pH back to [H+] ---------- */
  function toH(pH) {
    pH = pH || C.pick([1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 2.5, 3.7, 4.2, 8.6, 9.3, 11.4]);
    var H = Math.pow(10, -pH), whole = pH === Math.round(pH);
    return {
      intro: '<p class="given-line">A solution has a pH of <b>' + pH + '</b>. What is [H⁺]?</p>',
      steps: [
        { type: 'num', label: '[H⁺]:', q: '[H⁺] = 10<sup>−pH</sup>. What is [H⁺]? <small>(Type it like 2.5e-4 or 2.5×10^-4.)</small>', unit: 'M', ans: H, tol: H * 0.03, show: sci(H) + ' M',
          hint: whole ? 'For a whole-number pH, [H⁺] = 1 × 10<sup>−' + pH + '</sup>. Type 1e-' + pH + '.' : 'On a calculator: 10^( −' + pH + ' ). Then write the answer in scientific notation.',
          why: '10<sup>−' + pH + '</sup> = <b>' + sci(H) + ' M</b>' },
        kindStep(pH)
      ],
      done: '<div class="final">[H⁺] = ' + sci(H) + ' M</div>'
    };
  }
  /* ---------- compare / classify ---------- */
  var ITEMS = [['Lemon juice', 2], ['Stomach acid', 1.5], ['Vinegar', 2.9], ['Soda', 3], ['Coffee', 5], ['Milk', 6.6], ['Pure water', 7], ['Blood', 7.4], ['Baking soda in water', 8.3], ['Soap', 10], ['Ammonia cleaner', 11.5], ['Bleach', 12.5], ['Drain cleaner', 14]];
  function cmpProb() {
    var two = C.shuffle(ITEMS).slice(0, 2); while (two[0][1] === two[1][1]) two = C.shuffle(ITEMS).slice(0, 2);
    var more = two[0][1] < two[1][1] ? two[0] : two[1], less = more === two[0] ? two[1] : two[0], times = Math.pow(10, Math.round(less[1] - more[1]));
    return {
      intro: '<p class="given-line"><b>' + two[0][0] + '</b> (pH ' + two[0][1] + ') and <b>' + two[1][0] + '</b> (pH ' + two[1][1] + ')</p>',
      steps: [
        { type: 'choice', label: 'More acidic:', q: 'Which is <b>more acidic</b> (more H⁺)?', cols: 2, art: '<div class="art center">' + scale(null) + '</div>',
          opts: C.opts(more[0], [{ h: less[0], fb: 'A LOWER pH means MORE acidic.' }]), hint: 'Lower pH = more H⁺ = more acidic.', why: more[0] + ' has the lower pH, so it is more acidic.' },
        { type: 'choice', label: 'How many times?', q: 'Each step of 1 on the pH scale is <b>10 times</b> the H⁺. About how many times more H⁺ does ' + more[0].toLowerCase() + ' have?', cols: 2,
          opts: C.opts(times.toLocaleString() + '×', [Math.round(less[1] - more[1]), Math.round(less[1] - more[1]) * 10, times * 10].filter(function (x) { return x !== times; }).map(function (x) { return { h: x.toLocaleString() + '×', fb: 'Multiply by 10 for each pH step: 10 × 10 × …' }; })),
          hint: 'The difference is about ' + Math.round(less[1] - more[1]) + ' pH steps. Multiply 10 by itself that many times.', why: Math.round(less[1] - more[1]) + ' steps → 10<sup>' + Math.round(less[1] - more[1]) + '</sup> = <b>' + times.toLocaleString() + ' times</b>' }
      ],
      done: '<div class="final">' + more[0] + ' is about ' + times.toLocaleString() + '× more acidic</div>'
    };
  }
  var MODE_KEY = 'aslcool-chem-ph', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return fromH(1e-3); }, function () { return fromH(2.5e-5); }, function () { return fromOH(1e-4); }, function () { return toH(4); }];
  C.ACT_PH = {
    id: 'ph', title: 'pH & pOH', icon: '🌈', unit: [8],
    blurb: 'pH from [H⁺], pOH from [OH⁻], pH + pOH = 14, back to [H⁺], and the pH scale.',
    top: '<div class="chips" id="phMode">' + [['mix', 'Mixed'], ['h', 'From [H⁺]'], ['oh', 'From [OH⁻]'], ['back', 'pH → [H⁺]'], ['cmp', 'pH scale']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['h', 'h', 'oh', 'back', 'cmp']) : mode; return m === 'h' ? fromH() : m === 'oh' ? fromOH() : m === 'back' ? toH() : cmpProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#phMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_PH.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: pH and pOH</summary><ul>' +
      '<li>pH = −log[H⁺]. pOH = −log[OH⁻]. pH + pOH = 14.</li>' +
      '<li>[H⁺] = 10<sup>−pH</sup>. [OH⁻] = 10<sup>−pOH</sup>.</li>' +
      '<li>pH &lt; 7 acidic, 7 neutral, &gt; 7 basic. Lower pH = more acidic.</li>' +
      '<li>Each pH step is 10 times the H⁺: pH 3 has 10 times the H⁺ of pH 4, and 100 times the H⁺ of pH 5.</li>' +
      '<li>Typing tiny numbers: 2.5e-4 or 2.5×10^-4 both work.</li></ul>' + scale(null) + '</details>'
  };
})();
