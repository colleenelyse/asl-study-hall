/* asl.cool/chem: Solubility Curves & Dilution (Chem Prep Unit 6.2). Read a solubility curve (grams per 100 g of water),
   unsaturated / saturated / supersaturated, how much more dissolves, how much crystallizes when cooled, gases, and
   dilution with M1V1 = M2V2. Curve data are the usual textbook values, every 10 °C. */
(function () {
  'use strict';
  var C = window.Chem;
  var CUR = {
    KNO3: { c: '#f2668b', d: [13, 21, 32, 46, 64, 85, 110, 138, 169, 202, 246] },
    NaNO3: { c: '#f5c537', d: [73, 80, 88, 96, 104, 114, 124, 134, 148, 161, 180] },
    NH4Cl: { c: '#3ecf8e', d: [29, 33, 37, 41, 46, 50, 55, 60, 66, 71, 77] },
    KCl: { c: '#a685f2', d: [28, 31, 34, 37, 40, 43, 46, 48, 51, 54, 56] },
    NaCl: { c: '#4ab0f5', d: [36, 36, 36, 36, 37, 37, 37, 38, 38, 39, 40] },
    KClO3: { c: '#f59e0b', d: [3, 5, 7, 10, 14, 19, 24, 30, 38, 46, 56] },
    NH3: { c: '#c9cde6', d: [88, 70, 56, 44, 34, 26, 20, 15, 11, 8, 7], gas: true }
  };
  var YMAX = 150;
  function sol(k, T) { return CUR[k].d[T / 10]; }
  function graph(dot) {
    var W = 400, H = 320, L = 44, B = 36, R = 64, T0 = 10, pw = W - L - R, ph = H - B - T0;
    var X = function (t) { return L + t / 100 * pw; }, Y = function (g) { return T0 + ph - g / YMAX * ph; }, h = '';
    for (var t = 0; t <= 100; t += 10) h += '<line x1="' + X(t) + '" y1="' + T0 + '" x2="' + X(t) + '" y2="' + (T0 + ph) + '" stroke="#2a2f57"/><text x="' + X(t) + '" y="' + (T0 + ph + 15) + '" text-anchor="middle" font-size="11" fill="#a4aaca">' + t + '</text>';
    for (var g = 0; g <= YMAX; g += 10) h += '<line x1="' + L + '" y1="' + Y(g) + '" x2="' + (L + pw) + '" y2="' + Y(g) + '" stroke="' + (g % 50 ? '#2a2f57' : '#3d4373') + '"/>' + (g % 20 === 0 || g === 150 ? '<text x="' + (L - 6) + '" y="' + (Y(g) + 4) + '" text-anchor="end" font-size="11" fill="#a4aaca">' + g + '</text>' : '');
    h += '<text x="' + (L + pw / 2) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="12" fill="#a4aaca">Temperature (°C)</text>';
    h += '<text transform="translate(12 ' + (T0 + ph / 2) + ') rotate(-90)" text-anchor="middle" font-size="12" fill="#a4aaca">grams per 100 g water</text>';
    h += '<clipPath id="scClip"><rect x="' + L + '" y="' + T0 + '" width="' + pw + '" height="' + ph + '"/></clipPath><g clip-path="url(#scClip)">';
    var labels = [];
    Object.keys(CUR).forEach(function (k) {
      var pts = CUR[k].d.map(function (v, i) { return X(i * 10).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ');
      h += '<polyline points="' + pts + '" fill="none" stroke="' + CUR[k].c + '" stroke-width="2.6"' + (CUR[k].gas ? ' stroke-dasharray="6 4"' : '') + ' stroke-linejoin="round"/>';
      /* label where the curve leaves the graph */
      var i = CUR[k].d.length - 1; while (i > 0 && CUR[k].d[i] > YMAX) i--;
      labels.push([k, CUR[k].d[i] > YMAX ? YMAX : CUR[k].d[i], i * 10]);
    });
    h += '</g>';
    labels.sort(function (a, b) { return b[1] - a[1]; });
    var lastY = -99;
    labels.forEach(function (l) {
      var x = l[2] === 100 ? L + pw + 4 : X(l[2]) + 4, y = Math.max(Y(l[1]) + 4, lastY + 13); if (l[2] < 100) y = Y(l[1]) - 4; else lastY = y;
      h += '<text x="' + x + '" y="' + y + '" font-size="11" font-weight="800" fill="' + CUR[l[0]].c + '">' + l[0].replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }) + '</text>';
    });
    if (dot) h += '<circle cx="' + X(dot[0]) + '" cy="' + Y(dot[1]) + '" r="6" fill="#fff" stroke="#12142a" stroke-width="2"/>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" style="max-width:100%;height:auto" role="img" aria-label="Solubility curves">' + h + '</svg>';
  }
  var SOLIDS = ['KNO3', 'NaNO3', 'NH4Cl', 'KCl', 'NaCl', 'KClO3'];
  function pickKT(maxG) {
    var k, T, t = 0;
    do { k = C.pick(SOLIDS); T = 10 * Math.floor(Math.random() * 11); t++; } while (t < 100 && sol(k, T) > (maxG || 140));
    return [k, T];
  }
  /* reading the curve, acted out on that one curve alone: a dot walks up from the temperature to the curve, then left
     to the grams. 'sat' then shades the three zones and drops the solution's dot into one; 'more' grows a bracket from
     what is dissolved up to the curve. 8 s loop. */
  var walkN = 0;
  function walkPic(k, T, Y, mode) {
    var s = sol(k, T), W = 320, H = 232, L = 40, Rt = 300, Tp = 22, Bt = 192, D = 8, id = 'wk' + (++walkN), h = '', col = CUR[k].c;
    var ymax = [10, 20, 25, 50, 75, 100, 150, 200, 250].filter(function (v) { return v >= Math.max(s, Y || 0) * 1.3; })[0] || 250, X = function (t) { return L + t / 100 * (Rt - L); }, Yp = function (g) { return Bt - g / ymax * (Bt - Tp); };
    function k8(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function win(a1, b1) { return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a1, a1 + 0.2, b1 - 0.2, b1, D].map(k8).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var TX = ' font-family="system-ui,sans-serif" font-weight="800"', fk = k.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; });
    var step = ymax <= 10 ? 2 : ymax <= 25 ? 5 : ymax <= 60 ? 10 : ymax <= 150 ? 25 : 50;
    for (var t = 0; t <= 100; t += 20) h += '<line x1="' + X(t) + '" x2="' + X(t) + '" y1="' + Tp + '" y2="' + Bt + '" stroke="#2a2f57"/><text x="' + X(t) + '" y="' + (Bt + 14) + '" text-anchor="middle" font-size="10.5" fill="#a4aaca">' + t + '</text>';
    for (var g = 0; g <= ymax; g += step) h += '<line x1="' + L + '" x2="' + Rt + '" y1="' + Yp(g).toFixed(1) + '" y2="' + Yp(g).toFixed(1) + '" stroke="#2a2f57"/><text x="' + (L - 5) + '" y="' + (Yp(g) + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#a4aaca">' + g + '</text>';
    h += '<text x="' + ((L + Rt) / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="11" fill="#a4aaca">Temperature (°C)</text>';
    var pts = CUR[k].d.map(function (v, i) { return X(i * 10).toFixed(1) + ',' + Yp(v).toFixed(1); });
    h += '<clipPath id="' + id + '"><rect x="' + L + '" y="' + Tp + '" width="' + (Rt - L) + '" height="' + (Bt - Tp) + '"/></clipPath><g clip-path="url(#' + id + ')">';
    if (mode === 'sat') {
      var area = 'M' + X(0) + ' ' + Bt + ' L' + pts.join(' L') + ' L' + X(100) + ' ' + Bt + ' Z', above = 'M' + X(0) + ' ' + Tp + ' L' + pts.join(' L') + ' L' + X(100) + ' ' + Tp + ' Z';
      h += '<path d="' + area + '" fill="#4ab0f5" opacity="0">' + '<animate attributeName="opacity" values="0;0;.22;.22;0;0" keyTimes="' + [0, 3.4, 3.7, D - 0.4, D - 0.2, D].map(k8).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></path>' +
        '<path d="' + above + '" fill="#f2668b" opacity="0"><animate attributeName="opacity" values="0;0;.18;.18;0;0" keyTimes="' + [0, 3.4, 3.7, D - 0.4, D - 0.2, D].map(k8).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></path>';
    }
    h += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linejoin="round"/></g>';
    h += '<text x="' + (L + 6) + '" y="' + (Tp + 12) + '" font-size="12" fill="' + col + '"' + TX + '>' + fk + '</text>';
    /* the walk: up from T, then left to the axis */
    var xT = X(T), yS = Yp(s);
    h += '<line x1="' + xT + '" x2="' + xT + '" y1="' + Bt + '" y2="' + Bt + '" stroke="#eef0fa" stroke-width="2" stroke-dasharray="4 3"><animate attributeName="y2" values="' + Bt + ';' + Bt + ';' + yS.toFixed(1) + ';' + yS.toFixed(1) + ';' + Bt + '" keyTimes="' + [0, 0.4, 1.6, D - 0.2, D].map(k8).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></line>' +
      '<line x1="' + xT + '" x2="' + xT + '" y1="' + yS.toFixed(1) + '" y2="' + yS.toFixed(1) + '" stroke="#eef0fa" stroke-width="2" stroke-dasharray="4 3"><animate attributeName="x2" values="' + xT + ';' + xT + ';' + L + ';' + L + ';' + xT + '" keyTimes="' + [0, 1.7, 2.7, D - 0.2, D].map(k8).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></line>';
    h += '<circle r="5.5" fill="#fff" stroke="#14162b" stroke-width="2" cx="' + xT + '" cy="' + Bt + '"><animate attributeName="cy" values="' + Bt + ';' + Bt + ';' + yS.toFixed(1) + ';' + yS.toFixed(1) + '" keyTimes="' + [0, 0.4, 1.6, D].map(k8).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<animate attributeName="cx" values="' + xT + ';' + xT + ';' + L + ';' + L + '" keyTimes="' + [0, 1.7, 2.7, D].map(k8).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></circle>';
    h += '<text x="' + (xT + (T > 70 ? -6 : 6)) + '" y="' + (Bt - 6) + '" text-anchor="' + (T > 70 ? 'end' : 'start') + '" font-size="11.5" fill="#eef0fa"' + TX + ' opacity="0">' + win(0.2, D - 0.2) + T + ' °C</text>' +
      '<g opacity="0">' + win(2.7, D - 0.2) + '<rect x="' + (L + 4) + '" y="' + (yS - 20).toFixed(1) + '" width="' + (String(s).length * 7 + 20) + '" height="16" rx="4" fill="#14162b"/><text x="' + (L + 8) + '" y="' + (yS - 8).toFixed(1) + '" font-size="12" fill="#f5c537"' + TX + '>' + s + ' g</text></g>';
    if (mode === 'sat') {
      var kind = Y < s ? 'Unsaturated: room for more' : Y === s ? 'Saturated: full' : 'Supersaturated: more than it should hold', kc = Y < s ? '#4ab0f5' : Y === s ? '#f5c537' : '#f2668b';
      h += '<g opacity="0">' + win(3.9, D - 0.2) + '<circle cx="' + xT + '" cy="' + Yp(Y).toFixed(1) + '" r="7" fill="' + kc + '" stroke="#fff" stroke-width="2"/><text x="' + (xT + (T > 60 ? -11 : 11)) + '" y="' + (Yp(Y) + 4).toFixed(1) + '" text-anchor="' + (T > 60 ? 'end' : 'start') + '" font-size="11.5" fill="#eef0fa"' + TX + '>' + Y + ' g</text></g>' +
        '<text x="' + ((L + Rt) / 2) + '" y="14" text-anchor="middle" font-size="12.5" fill="' + kc + '"' + TX + ' opacity="0">' + win(4.4, D - 0.2) + kind + '</text>';
    } else if (mode === 'more') {
      var yY = Yp(Y), bx = xT + (T > 60 ? -14 : 14);
      h += '<g opacity="0">' + win(3.2, D - 0.2) + '<circle cx="' + xT + '" cy="' + yY.toFixed(1) + '" r="6" fill="#4ab0f5" stroke="#fff" stroke-width="2"/><text x="' + (Rt - 4) + '" y="' + (Tp + 13) + '" text-anchor="end" font-size="11.5" fill="#eef0fa"' + TX + '><tspan fill="#4ab0f5">●</tspan> ' + Y + ' g dissolved now</text></g>' +
        '<line x1="' + bx + '" x2="' + bx + '" y1="' + yY.toFixed(1) + '" y2="' + yY.toFixed(1) + '" stroke="#3ecf8e" stroke-width="3"><animate attributeName="y2" values="' + yY.toFixed(1) + ';' + yY.toFixed(1) + ';' + yS.toFixed(1) + ';' + yS.toFixed(1) + ';' + yY.toFixed(1) + '" keyTimes="' + [0, 3.8, 5.0, D - 0.2, D].map(k8).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></line>' +
        '<text x="' + (bx + (T > 60 ? -6 : 6)) + '" y="' + ((yY + yS) / 2 + 4).toFixed(1) + '" text-anchor="' + (T > 60 ? 'end' : 'start') + '" font-size="12.5" fill="#3ecf8e"' + TX + ' opacity="0">' + win(5.0, D - 0.2) + '+ ' + (s - Y) + ' g more</text>';
    }
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Reading the ' + k + ' curve at ' + T + ' degrees">' + h + '</svg></div>';
  }
  function readStep(k, T) {
    return { type: 'num', label: 'Read the curve:', q: 'Find the <b>' + C.fmt(k) + '</b> curve. At <b>' + T + ' °C</b>, how many grams dissolve in 100 g of water?', unit: 'g', ans: sol(k, T), tol: 3,
      hint: 'Go up from ' + T + ' °C on the bottom until you hit the ' + C.fmt(k) + ' line, then go straight left to read the grams.', why: 'About <b>' + sol(k, T) + ' g</b> per 100 g of water.' };
  }
  function readProb(k, T) {
    if (!k) { var p = pickKT(); k = p[0]; T = p[1]; }
    return { intro: '<p class="given-line">What is the solubility of <b>' + C.fmt(k) + '</b> at <b>' + T + ' °C</b>?</p><div class="art center">' + graph() + '</div>', steps: [readStep(k, T)],
      done: '<div class="final">' + C.fmt(k) + ' at ' + T + ' °C: about ' + sol(k, T) + ' g per 100 g water</div>' + walkPic(k, T, 0, 'read') };
  }
  var SATN = { un: 'Unsaturated', sat: 'Saturated', sup: 'Supersaturated' };
  function satProb(k, T, kind) {
    if (!k) { var p = pickKT(100); k = p[0]; T = p[1]; }
    var s = sol(k, T); kind = kind || C.pick(['un', 'un', 'sat', 'sup']);
    var Y = kind === 'sat' ? s : kind === 'un' ? Math.max(1, Math.round(s * (0.45 + Math.random() * 0.3))) : Math.min(148, Math.round(s * 1.25 + 8));
    var pos = kind === 'un' ? 'Below the line' : kind === 'sat' ? 'On the line' : 'Above the line';
    return {
      intro: '<p class="given-line"><b>' + Y + ' g</b> of ' + C.fmt(k) + ' is completely dissolved in 100 g of water at <b>' + T + ' °C</b> (the white dot).</p><div class="art center">' + graph([T, Y]) + '</div>',
      steps: [readStep(k, T),
        { type: 'choice', label: 'The dot:', q: 'Where is ' + Y + ' g compared to the curve?', cols: 3,
          opts: C.opts(pos, ['Below the line', 'On the line', 'Above the line'].filter(function (x) { return x !== pos; }).map(function (x) { return { h: x, fb: 'Compare ' + Y + ' g with the ' + s + ' g the curve allows.' }; })),
          hint: 'The curve allows ' + s + ' g. Is ' + Y + ' less, the same, or more?', why: Y + ' g vs. ' + s + ' g: <b>' + pos.toLowerCase() + '</b>.' },
        { type: 'choice', label: 'Type of solution:', q: 'So the solution is…', cols: 3,
          opts: C.opts(SATN[kind], Object.keys(SATN).filter(function (x) { return x !== kind; }).map(function (x) { return { h: SATN[x], fb: 'Below = unsaturated (room for more). On = saturated (full). Above, all dissolved = supersaturated (more than it should hold).' }; })),
          hint: 'Below the curve: unsaturated. On it: saturated. Above it (and all dissolved): supersaturated.',
          why: kind === 'un' ? '<b>Unsaturated</b>: ' + (s - Y) + ' g more could still dissolve.' : kind === 'sat' ? '<b>Saturated</b>: it holds all it can at this temperature.' : '<b>Supersaturated</b>: it holds more than it normally can. It is unstable; one seed crystal makes the extra come out.' }],
      done: '<div class="final">' + SATN[kind] + '</div>' + walkPic(k, T, Y, 'sat')
    };
  }
  function moreProb(k, T) {
    if (!k) { var p = pickKT(); k = p[0]; T = p[1]; }
    var s = sol(k, T), Y = Math.max(1, Math.round(s * (0.3 + Math.random() * 0.4)));
    if (s - Y < 3) Y = Math.max(0, s - 5);
    return {
      intro: '<p class="given-line">You have <b>' + Y + ' g</b> of ' + C.fmt(k) + ' dissolved in 100 g of water at <b>' + T + ' °C</b>. How many <b>more</b> grams can dissolve?</p><div class="art center">' + graph([T, Y]) + '</div>',
      steps: [readStep(k, T),
        { type: 'num', label: 'More:', q: 'How many more grams can dissolve?', unit: 'g', ans: s - Y, tol: 3, hint: 'Subtract: what the curve allows − what is already dissolved. ' + s + ' − ' + Y + '.', why: s + ' − ' + Y + ' = <b>' + (s - Y) + ' g</b> more' }],
      done: '<div class="final">About ' + (s - Y) + ' g more</div>' + walkPic(k, T, Y, 'more')
    };
  }
  /* shared beaker for the two moving pictures below */
  function bk(inner, w, h) {
    return '<path d="M30 24 V' + (h - 14) + ' a8 8 0 0 0 8 8 H' + (w - 38) + ' a8 8 0 0 0 8 -8 V24" fill="none" stroke="#c7cbe6" stroke-width="3"/>' + inner;
  }
  function kfs(D, pairs) { return 'values="' + pairs.map(function (q) { return q[1]; }).join(';') + '" keyTimes="' + pairs.map(function (q) { return (q[0] / D).toFixed(3); }).join(';') + '" dur="' + D + 's" repeatCount="indefinite"'; }
  /* dilution: water pours in, the level rises, the SAME particles spread out and the color gets lighter */
  function dilPic(M1, V1, V2) {
    var D = 7, W = 220, H = 190, bot = H - 8, full = 44, lo = bot - Math.max(16, (bot - full) * V1 / V2), N = 12, h = '';
    var liq = function (y) { return y.toFixed(1); };
    h += '<rect x="32" width="' + (W - 64) + '" fill="#a685f2"><animate attributeName="y" ' + kfs(D, [[0, liq(lo)], [1, liq(lo)], [4, full], [D, full]]) + '/><animate attributeName="height" ' + kfs(D, [[0, liq(bot - lo)], [1, liq(bot - lo)], [4, bot - full], [D, bot - full]]) + '/><animate attributeName="fill-opacity" ' + kfs(D, [[0, 0.7], [1, 0.7], [4, Math.max(0.12, 0.7 * V1 / V2).toFixed(2)], [D, Math.max(0.12, 0.7 * V1 / V2).toFixed(2)]]) + '/></rect>';
    for (var i = 0; i < N; i++) {
      var c = i % 6, r = Math.floor(i / 6), x1 = 48 + c * 22 + (r ? 11 : 0), y1 = bot - 6 - r * 8 - (bot - lo - 16) * ((i * 37 % 10) / 10), y2 = full + 14 + ((i * 53) % 12) / 12 * (bot - full - 24), x2 = 44 + ((i * 71) % 12) / 12 * (W - 88);
      y1 = Math.max(lo + 5, Math.min(bot - 5, y1));
      h += '<circle r="4.5" fill="#f5c537" stroke="#0005"><animate attributeName="cx" ' + kfs(D, [[0, x1], [1.2, x1], [4.2, x2.toFixed(1)], [D, x2.toFixed(1)]]) + '/><animate attributeName="cy" ' + kfs(D, [[0, y1.toFixed(1)], [1.2, y1.toFixed(1)], [4.2, y2.toFixed(1)], [D, y2.toFixed(1)]]) + '/></circle>';
    }
    /* the water stream */
    h += '<rect x="' + (W - 64) + '" y="6" width="7" height="0" fill="#4ab0f5" opacity=".8"><animate attributeName="height" ' + kfs(D, [[0, 0], [1, 0], [1.2, bot - 12], [3.8, bot - 12], [4, 0], [D, 0]]) + '/></rect>';
    function lab(t, c, a, b) { return '<text x="' + W / 2 + '" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="' + c + '" opacity="0">' + t + '<animate attributeName="opacity" ' + kfs(D, [[0, a ? 0 : 1], [a || 0.01, a ? 0 : 1], [(a || 0) + 0.2, 1], [b, 1], [b + 0.2, 0], [D, 0]]) + '/></text>'; }
    h += lab('before: ' + V1 + ' mL of ' + C.fmtNum(M1) + ' M', '#a685f2', 0, 1) + lab('adding water…', '#4ab0f5', 1.2, 3.8) + lab('after: ' + V2 + ' mL of ' + C.fmtNum(M1 * V1 / V2) + ' M', '#3ecf8e', 4.2, D - 0.3);
    return '<figure class="cylfig" style="margin:0"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%" role="img" aria-label="water added to a solution: same particles, spread out">' + bk(h, W, H) + '</svg>' +
      '<figcaption style="max-width:240px">Count the yellow dots: still ' + N + '. Same moles, more water, so weaker.</figcaption></figure>';
  }
  /* cooling a saturated solution: the thermometer drops and the extra solute falls out as crystals on the bottom */
  function coolPic(k, T1, T2, a, b) {
    var D = 7, W = 220, H = 190, bot = H - 8, top = 50, h = '', N = 14, nOut = Math.max(1, Math.min(N - 1, Math.round(N * (a - b) / a)));
    h += '<rect x="32" y="' + top + '" width="' + (W - 64) + '" height="' + (bot - top) + '" fill="#4ab0f5" fill-opacity=".25"/>';
    for (var i = 0; i < N; i++) {
      var x = 48 + ((i * 71) % 14) / 14 * (W - 96), y = top + 12 + ((i * 37) % 14) / 14 * (bot - top - 30);
      if (i < nOut) { var cx = W / 2 - (nOut - 1) * 5.5 + i * 11, cy = bot - 6;
        h += '<rect width="9" height="9" fill="#f1f5f9" stroke="#0005"><animate attributeName="x" ' + kfs(D, [[0, x - 4.5], [1.8 + i * 0.15, x - 4.5], [3 + i * 0.15, cx - 4.5], [D, cx - 4.5]]) + '/><animate attributeName="y" ' + kfs(D, [[0, y - 4.5], [1.8 + i * 0.15, y - 4.5], [3 + i * 0.15, cy - 4.5], [D, cy - 4.5]]) + '/><animate attributeName="rx" ' + kfs(D, [[0, 4.5], [1.8 + i * 0.15, 4.5], [3 + i * 0.15, 0], [D, 0]]) + '/></rect>'; }
      else h += '<g class="wp" data-c="' + x.toFixed(1) + ',' + y.toFixed(1) + '" data-m="w" data-sp="12"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5" fill="#f1f5f9" stroke="#0005"/></g>';
    }
    /* thermometer */
    h += '<rect x="' + (W - 22) + '" y="18" width="10" height="120" rx="5" fill="none" stroke="#c7cbe6" stroke-width="2"/><circle cx="' + (W - 17) + '" cy="144" r="9" fill="#ef4444"/>' +
      '<rect x="' + (W - 19.5) + '" width="5" fill="#ef4444"><animate attributeName="y" ' + kfs(D, [[0, 30], [1, 30], [3, 80], [D, 80]]) + '/><animate attributeName="height" ' + kfs(D, [[0, 110], [1, 110], [3, 60], [D, 60]]) + '/></rect>';
    function lab(t, c, a2, b2) { return '<text x="' + (W / 2 - 6) + '" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="' + c + '" opacity="0">' + t + '<animate attributeName="opacity" ' + kfs(D, [[0, a2 ? 0 : 1], [a2 || 0.01, a2 ? 0 : 1], [(a2 || 0) + 0.2, 1], [b2, 1], [b2 + 0.2, 0], [D, 0]]) + '/></text>'; }
    h += lab(T1 + ' °C: holds ' + a + ' g', '#f2668b', 0, 1) + lab('cooling…', '#4ab0f5', 1.1, 3) + lab(T2 + ' °C: holds only ' + b + ' g', '#3ecf8e', 3.2, D - 0.3);
    h += '<text x="' + W / 2 + '" y="' + (bot - 16) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#eef0fa" opacity="0">' + (a - b) + ' g of crystals<animate attributeName="opacity" ' + kfs(D, [[0, 0], [4, 0], [4.3, 1], [D - 0.3, 1], [D, 0]]) + '/></text>';
    return '<figure class="cylfig" style="margin:0"><svg class="wander" data-b="40,' + (W - 40) + ',' + (top + 8) + ',' + (bot - 14) + '" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%" role="img" aria-label="a saturated solution cooled: extra solute falls out as crystals">' + bk(h, W, H) + '</svg>' +
      '<figcaption style="max-width:240px">Colder water holds less, so the extra solute comes out as crystals.</figcaption></figure>';
  }
  function coolProb(k, T1, T2) {
    if (!k) { var t = 0; do { k = C.pick(['KNO3', 'NaNO3', 'NH4Cl', 'KCl', 'KClO3']); T1 = 10 * (3 + Math.floor(Math.random() * 8)); T2 = T1 - 10 * (2 + Math.floor(Math.random() * 3)); t++; } while (t < 100 && (T2 < 0 || sol(k, T1) > 140 || sol(k, T1) - sol(k, T2) < 6)); }
    var a = sol(k, T1), b = sol(k, T2);
    return {
      intro: '<p class="given-line">A <b>saturated</b> solution of ' + C.fmt(k) + ' in 100 g of water at <b>' + T1 + ' °C</b> is cooled to <b>' + T2 + ' °C</b>. How many grams come out as crystals?</p><div class="art center">' + graph() + '</div>',
      steps: [readStep(k, T1),
        { type: 'num', label: 'At ' + T2 + ' °C:', q: 'How much can stay dissolved at <b>' + T2 + ' °C</b>?', unit: 'g', ans: b, tol: 3, hint: 'Read the same curve at ' + T2 + ' °C.', why: 'About <b>' + b + ' g</b>.' },
        { type: 'num', label: 'Crystals:', q: 'How many grams come out of solution (crystallize)?', unit: 'g', ans: a - b, tol: 4, hint: 'It had ' + a + ' g, but can only hold ' + b + ' g now. Subtract.', why: a + ' − ' + b + ' = <b>' + (a - b) + ' g</b> of crystals<div class="art center">' + coolPic(k, T1, T2, a, b) + '</div>' }],
      done: '<div class="art center">' + coolPic(k, T1, T2, a, b) + '</div><div class="final">About ' + (a - b) + ' g crystallize</div><p class="labnote">Cooling a solid’s solution makes it hold less, so the extra comes out as crystals.</p>'
    };
  }
  /* gases dissolve less when warm, acted out: two glasses start with the same 16 gas particles dissolved. In the cold
     one they jiggle slowly and stay; in the warm one they jiggle fast and most bubble up and escape (a warm soda going
     flat). The counters show how much gas is still dissolved. 8 s loop. */
  function sodaPic() {
    var W = 320, H = 240, D = 8, N = 16, top = 52, liq = 70, bot = 184, h = '', seed = 11;
    function rnd() { seed++; var v = Math.sin(seed * 12.9898) * 43758.5453; return v - Math.floor(v); }
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function win(a1, b1) { return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a1, a1 + 0.1, b1 - 0.1, b1, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"';
    [[30, false], [180, true]].forEach(function (gl) {
      var x0 = gl[0], warm = gl[1], w = 110, cx = x0 + w / 2, esc = warm ? 12 : 1, times = [];
      h += '<rect x="' + x0 + '" y="' + liq + '" width="' + w + '" height="' + (bot - liq) + '" fill="' + (warm ? '#fb923c' : '#4ab0f5') + '" fill-opacity=".16"/>' +
        '<path d="M' + x0 + ' ' + top + ' V' + bot + ' H' + (x0 + w) + ' V' + top + '" fill="none" stroke="#cfd3ea" stroke-width="2.5"/>' +
        '<text x="' + cx + '" y="' + (top - 12) + '" font-size="13" fill="' + (warm ? '#fb923c' : '#4ab0f5') + '"' + T + '>' + (warm ? '🔥 Warm water' : '❄️ Cold water') + '</text>';
      for (var i = 0; i < N; i++) {
        var px = x0 + 10 + rnd() * (w - 20), py = liq + 12 + rnd() * (bot - liq - 20), amp = warm ? 7 : 2, per = warm ? 0.5 + rnd() * 0.3 : 1.8 + rnd() * 0.8;
        var jig = '<animateTransform attributeName="transform" type="translate" values="0 0;' + (amp * (rnd() - 0.5) * 2).toFixed(1) + ' ' + (amp * (rnd() - 0.5) * 2).toFixed(1) + ';' + (amp * (rnd() - 0.5) * 2).toFixed(1) + ' ' + (amp * (rnd() - 0.5) * 2).toFixed(1) + ';0 0" dur="' + per.toFixed(2) + 's" repeatCount="indefinite"/>';
        var dot = '<g>' + jig + '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="4.2" fill="#eef0fa" stroke="#14162b" stroke-width="1"/></g>';
        if (i < esc) {
          var te = warm ? 1.0 + i * 0.38 + rnd() * 0.2 : 4.5, rise = py - (top - 4);
          times.push(te + 0.9);
          h += '<g><animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 ' + (-rise).toFixed(1) + ';0 ' + (-rise).toFixed(1) + '" keyTimes="' + [0, te, te + 0.9, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
            '<animate attributeName="opacity" values="1;1;1;0;0;1" keyTimes="' + [0, te, te + 0.7, te + 0.9, D - 0.2, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + dot + '</g>';
        } else h += dot;
      }
      times.sort(function (a, b) { return a - b; });
      var marks = [0].concat(times), left = N;
      marks.forEach(function (t0, j) {
        var t1 = j < marks.length - 1 ? marks[j + 1] : D - 0.15, n = N - j;
        h += '<text x="' + cx + '" y="' + (bot + 20) + '" font-size="12.5" fill="' + (n < 8 ? '#fb923c' : '#eef0fa') + '"' + T + ' opacity="0"><animate attributeName="opacity" calcMode="discrete" values="' + (t0 > 0 ? '0;1;0;0' : '1;0;0') + '" keyTimes="' + (t0 > 0 ? [0, t0, t1, D] : [0, t1, D]).map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' + n + ' gas particles left</text>';
      });
    });
    h += '<g opacity="0">' + win(6.0, D - 0.15) + '<text x="' + W / 2 + '" y="' + (H - 18) + '" font-size="11.5" fill="#eef0fa"' + T + '>Fast, warm gas particles escape the liquid.</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 3) + '" font-size="11.5" fill="#a4aaca"' + T + '>(Most solids do the opposite: more dissolves.)</text></g>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Gas escaping from warm water but staying in cold water">' + h + '</svg></div>';
  }
  function gasProb() {
    return {
      intro: '<p class="given-line">Look at all the curves.</p><div class="art center">' + graph() + '</div>',
      steps: [{ type: 'choice', label: 'Goes down:', q: 'Which one gets <b>less</b> soluble as the temperature goes up?', cols: 3,
          opts: C.opts(C.fmt('NH3'), ['KNO3', 'NaCl', 'KClO3', 'NH4Cl'].map(function (x) { return { h: C.fmt(x), fb: 'Follow it left to right. Does it go up or down?' }; }).slice(0, 2)),
          hint: 'Find the line that goes <b>down</b> from left to right (the dashed one).', why: 'The <b>NH₃</b> line goes down: it is a <b>gas</b>.' },
        { type: 'choice', label: 'Why?', q: 'NH₃ is a gas. Why do gases dissolve <b>less</b> in warm water?', cols: 1,
          opts: C.opts('Warm gas particles move fast enough to escape the liquid', [{ h: 'Warm water is thicker', fb: 'Warm water is actually thinner. Think about what heat does to gas particles.' }, { h: 'Gases are heavier than solids', fb: 'Weight isn’t the reason. Think about how fast warm particles move.' }]),
          hint: 'Think about a warm soda going flat.', why: 'Faster-moving gas particles escape, like a warm soda going flat. Solids are the opposite: most dissolve <b>more</b> when warm.' }],
      done: '<div class="final">Gases: less soluble when warmer. Most solids: more soluble when warmer.</div>' + sodaPic()
    };
  }
  /* ---------- dilution: M1V1 = M2V2 ---------- */
  function dilProb(want) {
    want = want || C.pick(['M2', 'V2', 'V1']);
    var M1 = C.pick([1, 2, 3, 4, 6, 12]), f = C.pick([2, 4, 5, 10]), V1 = C.pick([10, 20, 25, 50, 100]), V2 = V1 * f, M2 = M1 / f;
    var q, ans, unit, given;
    if (want === 'M2') { q = 'You dilute <b>' + V1 + ' mL</b> of <b>' + M1 + ' M</b> HCl to a total of <b>' + V2 + ' mL</b> (pouring the acid into the water, always). What is the new molarity?'; ans = M2; unit = 'M'; given = 'M₁ = ' + M1 + ' M, V₁ = ' + V1 + ' mL, V₂ = ' + V2 + ' mL'; }
    else if (want === 'V2') { q = 'You have <b>' + V1 + ' mL</b> of <b>' + M1 + ' M</b> NaCl. You want to dilute it to <b>' + C.fmtNum(M2) + ' M</b>. What will the final volume be?'; ans = V2; unit = 'mL'; given = 'M₁ = ' + M1 + ' M, V₁ = ' + V1 + ' mL, M₂ = ' + C.fmtNum(M2) + ' M'; }
    else { q = 'You need <b>' + V2 + ' mL</b> of <b>' + C.fmtNum(M2) + ' M</b> NaOH. The stock bottle is <b>' + M1 + ' M</b>. How many mL of stock do you need?'; ans = V1; unit = 'mL'; given = 'M₁ = ' + M1 + ' M, M₂ = ' + C.fmtNum(M2) + ' M, V₂ = ' + V2 + ' mL'; }
    var nameOf = { M2: 'M₂ (the new molarity)', V2: 'V₂ (the final volume)', V1: 'V₁ (the stock volume)' };
    var calc = want === 'M2' ? 'M₂ = M₁V₁ ÷ V₂ = ' + M1 + ' × ' + V1 + ' ÷ ' + V2 : want === 'V2' ? 'V₂ = M₁V₁ ÷ M₂ = ' + M1 + ' × ' + V1 + ' ÷ ' + C.fmtNum(M2) : 'V₁ = M₂V₂ ÷ M₁ = ' + C.fmtNum(M2) + ' × ' + V2 + ' ÷ ' + M1;
    var steps = [
      { type: 'choice', label: 'Unknown:', q: 'In M₁V₁ = M₂V₂, which one are you solving for?', cols: 3,
        opts: C.opts(nameOf[want], Object.keys(nameOf).filter(function (x) { return x !== want; }).map(function (x) { return { h: nameOf[x], fb: '1 = before adding water (the stock). 2 = after.' }; })),
        hint: '1 means before (the strong stock). 2 means after adding water. Which number is missing?', why: 'Known: ' + given + '. Unknown: <b>' + nameOf[want] + '</b>.' },
      { type: 'num', label: 'Answer:', q: 'Solve: ' + (want === 'M2' ? 'M₂ = M₁V₁ ÷ V₂' : want === 'V2' ? 'V₂ = M₁V₁ ÷ M₂' : 'V₁ = M₂V₂ ÷ M₁'), unit: unit, ans: ans, tol: Math.max(0.001, ans * 0.01),
        hint: calc + '.', why: calc + ' = <b>' + C.fmtNum(ans) + ' ' + unit + '</b>' }
    ];
    if (want !== 'M2') steps.push({ type: 'num', label: 'Water to add:', q: 'How much <b>water</b> do you add?', unit: 'mL', ans: V2 - V1, tol: 0.5,
      hint: 'Water = final volume − stock volume = ' + V2 + ' − ' + V1 + '.', why: V2 + ' − ' + V1 + ' = <b>' + (V2 - V1) + ' mL</b> of water' });
    return {
      intro: '<p class="given-line">' + q + '</p><div class="final" style="font-size:18px">M₁V₁ = M₂V₂</div>',
      steps: steps,
      done: '<div class="art center">' + dilPic(M1, V1, V2) + '</div><div class="final">' + C.fmtNum(ans) + ' ' + unit + '</div><p class="labnote">Adding water doesn’t change the moles of solute; it spreads them out. That’s why M₁V₁ = M₂V₂.</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-solcurves', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return readProb('KNO3', 40); }, function () { return satProb('KCl', 50, 'un'); }, function () { return coolProb('KNO3', 50, 20); }, function () { return gasProb(); }, function () { return dilProb('M2'); }];
  C.ACT_SOLCURVES = {
    id: 'solcurves', title: 'Solubility Curves & Dilution', icon: '📉', unit: [9],
    blurb: 'Read solubility curves, saturated or not, crystals on cooling, and dilution with M₁V₁ = M₂V₂.',
    top: '<div class="chips" id="scMode">' + [['mix', 'Mixed'], ['curve', 'Solubility curves'], ['dil', 'Dilution']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () {
      var m = mode === 'mix' ? C.pick(['curve', 'curve', 'dil']) : mode;
      if (m === 'dil') return C.tw(dilProb(), 'dil');
      var r = Math.random(); return C.tw(r < 0.25 ? readProb() : r < 0.55 ? satProb() : r < 0.75 ? moreProb() : r < 0.93 ? coolProb() : gasProb(), 'curve');
    },
    mount: function (stage) {
      var b = stage.querySelector('#scMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_SOLCURVES.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: solubility curves and dilution</summary><ul>' +
      '<li>A solubility curve shows the most grams that dissolve in <b>100 g of water</b> at each temperature.</li>' +
      '<li><b>Below</b> the curve: unsaturated. <b>On</b> it: saturated. <b>Above</b> it (all dissolved): supersaturated.</li>' +
      '<li>Most solids dissolve <b>more</b> when hotter. Gases dissolve <b>less</b> when hotter (the curve goes down).</li>' +
      '<li>Cooling a saturated solution: grams that crystallize = solubility at the start − solubility at the end.</li>' +
      '<li><b>Dilution</b>: M₁V₁ = M₂V₂ (1 = stock, 2 = after adding water). Water to add = V₂ − V₁.</li></ul></details>'
  };
  C._sc = { CUR: CUR, graph: graph, sol: sol };
})();
