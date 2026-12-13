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
  /* pH acted out: the arrow slides along the pH scale from 7 (neutral) to the answer; then the 14-long bar splits
     into pH (red) + pOH (blue) to show pH + pOH = 14; then the beaker fills with H⁺ and OH⁻: more H⁺ = acidic,
     more OH⁻ = basic, equal = neutral. 9 s loop. */
  function phPic(pH) {
    var W = 320, H = 238, D = 9, h = '', L = 14, w = W - 2 * L, pOH = 14 - pH, k = kind(pH);
    function kt(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function an(attr, vals, ts) { return '<animate attributeName="' + attr + '" values="' + vals.join(';') + '" keyTimes="' + ts.map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    function win(a1, b1) { return an('opacity', [0, 0, 1, 1, 0, 0], [0, a1, a1 + 0.25, b1 - 0.25, b1, D]); }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"', X = function (v) { return L + Math.max(0, Math.min(14, v)) / 14 * w; };
    var cols = ['#e11d48', '#f43f5e', '#f97316', '#f59e0b', '#facc15', '#a3e635', '#4ade80', '#22c55e', '#2dd4bf', '#22d3ee', '#38bdf8', '#3b82f6', '#6366f1', '#8b5cf6'];
    for (var i = 0; i < 14; i++) h += '<rect x="' + (L + i * w / 14).toFixed(1) + '" y="28" width="' + (w / 14 + 0.5).toFixed(1) + '" height="16" fill="' + cols[i] + '"/>';
    for (i = 0; i <= 14; i += 7) h += '<text x="' + X(i).toFixed(1) + '" y="56" font-size="10" fill="#a4aaca"' + T + '>' + i + '</text>';
    var px = X(pH).toFixed(1), p7 = X(7).toFixed(1);
    h += '<g>' + '<animateTransform attributeName="transform" type="translate" values="' + [p7, p7, px, px, p7].map(function (v) { return v + ' 0'; }).join(';') + '" keyTimes="' + [0, 0.4, 2.2, D - 0.3, D].map(kt).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<path d="M0 26 l-7 -10 h14z" fill="#fff"/><text x="' + (Math.max(34, Math.min(W - 34, +px)) - px).toFixed(1) + '" y="12" font-size="12" fill="#eef0fa"' + T + ' opacity="0">' + win(2.2, D - 0.3) + 'pH ' + p2(pH) + '</text></g>';
    /* pH + pOH = 14 */
    var by = 86, bh = 22, xa = X(0), xm = X(pH), xb = X(14);
    h += '<text x="' + W / 2 + '" y="' + (by - 8) + '" font-size="12" fill="#eef0fa"' + T + ' opacity="0">' + win(2.6, D - 0.3) + 'pH + pOH = 14</text>' +
      '<rect x="' + xa + '" y="' + by + '" width="' + (xb - xa) + '" height="' + bh + '" rx="4" fill="none" stroke="#5d6390" stroke-dasharray="4 3" opacity="0">' + win(2.6, D - 0.3) + '</rect>' +
      '<rect x="' + xa + '" y="' + by + '" height="' + bh + '" fill="#dc2626" width="0">' + an('width', [0, 0, (xm - xa).toFixed(1), (xm - xa).toFixed(1), 0], [0, 2.9, 3.9, D - 0.3, D]) + '</rect>' +
      '<rect y="' + by + '" height="' + bh + '" fill="#2563eb" x="' + xm.toFixed(1) + '" width="0">' + an('width', [0, 0, (xb - xm).toFixed(1), (xb - xm).toFixed(1), 0], [0, 4.0, 5.0, D - 0.3, D]) + '</rect>';
    var la = xm - xa > 62, lb = xb - xm > 62;
    h += '<text x="' + (la ? (xa + xm) / 2 : Math.max(36, xm - 4)).toFixed(1) + '" y="' + (la ? by + 15 : by + bh + 14) + '" font-size="11.5" fill="' + (la ? '#fff' : '#f2668b') + '"' + T + ' opacity="0">' + win(3.9, D - 0.3) + 'pH ' + p2(pH) + '</text>' +
      '<text x="' + (lb ? (xm + xb) / 2 : Math.min(W - 40, xm + 4)).toFixed(1) + '" y="' + (lb ? by + 15 : by + bh + 14) + '" font-size="11.5" fill="' + (lb ? '#fff' : '#4ab0f5') + '"' + T + ' opacity="0">' + win(5.0, D - 0.3) + 'pOH ' + p2(pOH) + '</text>';
    /* the beaker: H+ vs OH- */
    var d = k === 'neutral' ? 0 : (pH < 7 ? 1 : -1) * Math.max(1, Math.min(5, Math.round(Math.abs(7 - pH) * 0.8))), nH = 6 + d, nO = 6 - d, cx0 = 109, cy0 = 138;
    h += '<path d="M' + (cx0 - 6) + ' ' + cy0 + ' V' + (cy0 + 64) + ' a6 6 0 0 0 6 6 H' + (cx0 + 108) + ' a6 6 0 0 0 6 -6 V' + cy0 + '" fill="none" stroke="#cfd3ea" stroke-width="2.5"/>';
    var spots = []; for (i = 0; i < 12; i++) spots.push([cx0 + 12 + (i % 4) * 24 + (Math.floor(i / 4) % 2) * 9, cy0 + 12 + Math.floor(i / 4) * 20]);
    var order = [0, 5, 10, 3, 6, 9, 1, 4, 11, 2, 7, 8];
    order.forEach(function (s, j) {
      var isH = j < nH, p = spots[s], t0 = 5.3 + j * 0.12;
      h += '<g opacity="0">' + win(t0, D - 0.3) + (isH ? '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="#dc2626"/><text x="' + p[0] + '" y="' + (p[1] + 3.5) + '" font-size="9" fill="#fff"' + T + '>H⁺</text>' :
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9" fill="#2563eb"/><text x="' + p[0] + '" y="' + (p[1] + 3.5) + '" font-size="8.5" fill="#fff"' + T + '>OH⁻</text>') + '</g>';
    });
    var cap = k === 'acidic' ? ['More H⁺ than OH⁻', 'acidic', '#f2668b'] : k === 'basic' ? ['More OH⁻ than H⁺', 'basic', '#a685f2'] : ['H⁺ and OH⁻ are equal', 'neutral', '#3ecf8e'];
    h += '<text x="' + W / 2 + '" y="' + (H - 6) + '" font-size="13" fill="' + cap[2] + '"' + T + ' opacity="0">' + win(7.0, D - 0.3) + cap[0] + ' → ' + cap[1] + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="pH ' + p2(pH) + ' on the pH scale">' + h + '</svg></div>';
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
      done: '<div class="final">pH ' + p2(pH) + ' · pOH ' + p2(pOH) + ' (' + kind(pH) + ')</div>' + phPic(pH)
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
      done: '<div class="final">pH ' + p2(pH) + ' (' + kind(pH) + ')</div>' + phPic(pH)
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
      done: '<div class="final">[H⁺] = ' + sci(H) + ' M</div>' + phPic(pH)
    };
  }
  /* ---------- compare / classify ---------- */
  /* the "×10 per step" idea, acted out: a marker hops left one pH step at a time and the H⁺ count multiplies by 10 each hop */
  function tenPic(more, less) {
    var W = 360, L = 14, w = W - 2 * L, n = Math.round(less[1] - more[1]), x1 = L + less[1] / 14 * w, x2 = L + more[1] / 14 * w;
    var hop = 0.6, D = +(1.4 + Math.max(n, 1) * hop + 2.6).toFixed(2), sc = scale(null).replace(/<svg[^>]*>|<\/svg>/g, '').replace(/y="(18|54|68)"/g, function (m, y) { return 'y="' + (+y + 30) + '"'; });
    function k(t) { return (t / D).toFixed(4); }
    var tv = ['0 0', '0 0'], tk = ['0', k(1.4)];
    for (var i = 1; i <= n; i++) { var a = (x2 - x1) * (i - 1) / n, b = (x2 - x1) * i / n, t0 = 1.4 + (i - 1) * hop; tv.push(((a + b) / 2).toFixed(1) + ' -10', b.toFixed(1) + ' 0'); tk.push(k(t0 + hop * 0.45), k(t0 + hop * 0.9)); }
    tv.push(tv[tv.length - 1]); tk.push('1');
    function mult(j) { return j === 0 ? 'start' : '×' + (j <= 6 ? Math.pow(10, j).toLocaleString() : '10<tspan dy="-6" font-size="10">' + j + '</tspan>'); }
    var labs = '';
    for (var j = 0; j <= n; j++) {
      var on = j === 0 ? 0 : 1.4 + (j - 1) * hop + hop * 0.9, off = j === n ? D : 1.4 + j * hop + hop * 0.9;
      var vals = j === 0 ? '1;1;0;0' : '0;0;1;1' + (j === n ? '' : ';0;0');
      var kts = j === 0 ? '0;' + k(off) + ';' + k(off + 0.01) + ';1' : '0;' + k(on - 0.01) + ';' + k(on) + (j === n ? ';1' : ';' + k(off) + ';' + k(off + 0.01) + ';1');
      labs += '<text x="' + x1.toFixed(1) + '" y="30" text-anchor="middle" font-size="14" font-weight="900" fill="#fff" font-family="system-ui,sans-serif" opacity="' + (j === 0 ? 1 : 0) + '">' + (n === 0 ? '' : '<animate attributeName="opacity" values="' + vals + '" keyTimes="' + kts + '" dur="' + D + 's" repeatCount="indefinite"/>') + mult(j) + '</text>';
    }
    var mk = '<g><animateTransform attributeName="transform" type="translate" values="' + tv.join(';') + '" keyTimes="' + tk.join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + labs + '<path d="M' + x1.toFixed(1) + ' 46 l-7 -12 h14z" fill="#fff"/></g>';
    var ticks = [x1, x2].map(function (x) { return '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="48" y2="70" stroke="#fff" stroke-width="2" stroke-dasharray="3 2"/>'; }).join('');
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' 136" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Each pH step to the left is 10 times more H⁺">' + sc + ticks + mk +
      '<text x="' + W / 2 + '" y="116" text-anchor="middle" font-size="11" fill="#a4aaca" font-family="system-ui,sans-serif">from ' + less[0] + ' (pH ' + less[1] + ') to ' + more[0] + ' (pH ' + more[1] + ')</text>' +
      '<text x="' + W / 2 + '" y="132" text-anchor="middle" font-size="12" font-weight="800" fill="#f5c537" font-family="system-ui,sans-serif">each step left = 10 times more H⁺</text></svg></div>';
  }
  var ITEMS = [['Lemon juice', 2], ['Stomach acid', 1.5], ['Vinegar', 2.9], ['Soda', 3], ['Coffee', 5], ['Milk', 6.6], ['Pure water', 7], ['Blood', 7.4], ['Baking soda in water', 8.3], ['Soap', 10], ['Ammonia cleaner', 11.5], ['Bleach', 12.5], ['Drain cleaner', 14]];
  function cmpProb() {
    var two = C.shuffle(ITEMS).slice(0, 2); function gap(t) { var d = Math.abs(t[0][1] - t[1][1]); return d >= 1 && Math.abs(d - Math.round(d)) < 1e-9; } /* whole steps only: 10 × 10 × …, no rounding */
    while (!gap(two)) two = C.shuffle(ITEMS).slice(0, 2);
    var more = two[0][1] < two[1][1] ? two[0] : two[1], less = more === two[0] ? two[1] : two[0], times = Math.pow(10, Math.round(less[1] - more[1]));
    return {
      intro: '<p class="given-line"><b>' + two[0][0] + '</b> (pH ' + two[0][1] + ') and <b>' + two[1][0] + '</b> (pH ' + two[1][1] + ')</p>',
      steps: [
        { type: 'choice', label: 'More acidic:', q: 'Which is <b>more acidic</b> (more H⁺)?', cols: 2, art: '<div class="art center">' + scale(null) + '</div>',
          opts: C.opts(more[0], [{ h: less[0], fb: 'A LOWER pH means MORE acidic.' }]), hint: 'Lower pH = more H⁺ = more acidic.', why: more[0] + ' has the lower pH, so it is more acidic.' },
        { type: 'choice', label: 'How many times?', q: 'Each step of 1 on the pH scale is <b>10 times</b> the H⁺. About how many times more H⁺ does ' + more[0].toLowerCase() + ' have?', cols: 2,
          opts: C.opts(times.toLocaleString() + '×', [Math.round(less[1] - more[1]), Math.round(less[1] - more[1]) * 10, times * 10].filter(function (x) { return x !== times; }).map(function (x) { return { h: x.toLocaleString() + '×', fb: 'Multiply by 10 for each pH step: 10 × 10 × …' }; })),
          hint: 'The difference is about ' + Math.round(less[1] - more[1]) + ' pH steps. Multiply 10 by itself that many times.', why: Math.round(less[1] - more[1]) + ' steps → 10<sup>' + Math.round(less[1] - more[1]) + '</sup> = <b>' + times.toLocaleString() + ' times</b>' + tenPic(more, less) }
      ],
      done: '<div class="final">' + more[0] + ' is about ' + times.toLocaleString() + '× more acidic</div>' + tenPic(more, less)
    };
  }
  var MODE_KEY = 'aslcool-chem-ph', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return fromH(1e-3); }, function () { return fromH(2.5e-5); }, function () { return fromOH(1e-4); }, function () { return toH(4); }];
  C.ACT_PH = {
    id: 'ph', title: 'pH & pOH', icon: '🌈', unit: [11],
    blurb: 'pH from [H⁺], pOH from [OH⁻], pH + pOH = 14, back to [H⁺], and the pH scale.',
    top: '<div class="chips" id="phMode">' + [['mix', 'Mixed'], ['h', 'From [H⁺]'], ['oh', 'From [OH⁻]'], ['back', 'pH → [H⁺]'], ['cmp', 'pH scale']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['h', 'h', 'oh', 'back', 'cmp']) : mode; return C.tw(m === 'h' ? fromH() : m === 'oh' ? fromOH() : m === 'back' ? toH() : cmpProb(), m); },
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
