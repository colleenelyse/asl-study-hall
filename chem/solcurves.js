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
  function readStep(k, T) {
    return { type: 'num', label: 'Read the curve:', q: 'Find the <b>' + C.fmt(k) + '</b> curve. At <b>' + T + ' °C</b>, how many grams dissolve in 100 g of water?', unit: 'g', ans: sol(k, T), tol: 3,
      hint: 'Go up from ' + T + ' °C on the bottom until you hit the ' + C.fmt(k) + ' line, then go straight left to read the grams.', why: 'About <b>' + sol(k, T) + ' g</b> per 100 g of water.' };
  }
  function readProb(k, T) {
    if (!k) { var p = pickKT(); k = p[0]; T = p[1]; }
    return { intro: '<p class="given-line">What is the solubility of <b>' + C.fmt(k) + '</b> at <b>' + T + ' °C</b>?</p><div class="art center">' + graph() + '</div>', steps: [readStep(k, T)],
      done: '<div class="final">' + C.fmt(k) + ' at ' + T + ' °C: about ' + sol(k, T) + ' g per 100 g water</div>' };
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
      done: '<div class="final">' + SATN[kind] + '</div>'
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
      done: '<div class="final">About ' + (s - Y) + ' g more</div>'
    };
  }
  function coolProb(k, T1, T2) {
    if (!k) { var t = 0; do { k = C.pick(['KNO3', 'NaNO3', 'NH4Cl', 'KCl', 'KClO3']); T1 = 10 * (3 + Math.floor(Math.random() * 8)); T2 = T1 - 10 * (2 + Math.floor(Math.random() * 3)); t++; } while (t < 100 && (T2 < 0 || sol(k, T1) > 140 || sol(k, T1) - sol(k, T2) < 6)); }
    var a = sol(k, T1), b = sol(k, T2);
    return {
      intro: '<p class="given-line">A <b>saturated</b> solution of ' + C.fmt(k) + ' in 100 g of water at <b>' + T1 + ' °C</b> is cooled to <b>' + T2 + ' °C</b>. How many grams come out as crystals?</p><div class="art center">' + graph() + '</div>',
      steps: [readStep(k, T1),
        { type: 'num', label: 'At ' + T2 + ' °C:', q: 'How much can stay dissolved at <b>' + T2 + ' °C</b>?', unit: 'g', ans: b, tol: 3, hint: 'Read the same curve at ' + T2 + ' °C.', why: 'About <b>' + b + ' g</b>.' },
        { type: 'num', label: 'Crystals:', q: 'How many grams come out of solution (crystallize)?', unit: 'g', ans: a - b, tol: 4, hint: 'It had ' + a + ' g, but can only hold ' + b + ' g now. Subtract.', why: a + ' − ' + b + ' = <b>' + (a - b) + ' g</b> of crystals' }],
      done: '<div class="final">About ' + (a - b) + ' g crystallize</div><p class="labnote">Cooling a solid’s solution makes it hold less, so the extra comes out as crystals.</p>'
    };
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
      done: '<div class="final">Gases: less soluble when warmer. Most solids: more soluble when warmer.</div>'
    };
  }
  /* ---------- dilution: M1V1 = M2V2 ---------- */
  function dilProb(want) {
    want = want || C.pick(['M2', 'V2', 'V1']);
    var M1 = C.pick([1, 2, 3, 4, 6, 12]), f = C.pick([2, 4, 5, 10]), V1 = C.pick([10, 20, 25, 50, 100]), V2 = V1 * f, M2 = M1 / f;
    var q, ans, unit, given;
    if (want === 'M2') { q = 'You take <b>' + V1 + ' mL</b> of <b>' + M1 + ' M</b> HCl and add water until you have <b>' + V2 + ' mL</b>. What is the new molarity?'; ans = M2; unit = 'M'; given = 'M₁ = ' + M1 + ' M, V₁ = ' + V1 + ' mL, V₂ = ' + V2 + ' mL'; }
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
      done: '<div class="final">' + C.fmtNum(ans) + ' ' + unit + '</div><p class="labnote">Adding water doesn’t change the moles of solute; it spreads them out. That’s why M₁V₁ = M₂V₂.</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-solcurves', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return readProb('KNO3', 40); }, function () { return satProb('KCl', 50, 'un'); }, function () { return coolProb('KNO3', 50, 20); }, function () { return gasProb(); }, function () { return dilProb('M2'); }];
  C.ACT_SOLCURVES = {
    id: 'solcurves', title: 'Solubility Curves & Dilution', icon: '📉', unit: [6],
    blurb: 'Read solubility curves, saturated or not, crystals on cooling, and dilution with M₁V₁ = M₂V₂.',
    top: '<div class="chips" id="scMode">' + [['mix', 'Mixed'], ['curve', 'Solubility curves'], ['dil', 'Dilution']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () {
      var m = mode === 'mix' ? C.pick(['curve', 'curve', 'dil']) : mode;
      if (m === 'dil') return dilProb();
      var r = Math.random(); return r < 0.25 ? readProb() : r < 0.55 ? satProb() : r < 0.75 ? moreProb() : r < 0.93 ? coolProb() : gasProb();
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
})();
