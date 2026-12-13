/* asl.cool/chem: Stoichiometry (Chem Prep Unit 7.1-7.2). Mole ratios from a balanced equation, moles to moles, grams to grams
   (the mole bridge), percent yield, and endothermic or exothermic. Our own equations only. */
(function () {
  'use strict';
  var C = window.Chem;
  var EQS = ['N2 + H2 -> NH3', 'H2 + O2 -> H2O', 'CH4 + O2 -> CO2 + H2O', 'C3H8 + O2 -> CO2 + H2O', 'Fe2O3 + CO -> Fe + CO2', 'Na + Cl2 -> NaCl',
    'Mg + HCl -> MgCl2 + H2', 'KClO3 -> KCl + O2', 'Al + O2 -> Al2O3', 'C6H12O6 + O2 -> CO2 + H2O', 'Zn + HCl -> ZnCl2 + H2', 'CaCO3 -> CaO + CO2',
    'AgNO3 + NaCl -> AgCl + NaNO3', 'Al + CuCl2 -> AlCl3 + Cu', 'H2O2 -> H2O + O2', 'Mg + O2 -> MgO'];
  function eq(str) { var e = C.parseEquation(str); e.str = str; return e; }
  function mm(f) { return C.molarMass(f); }
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function sig(x) { return x >= 100 ? x.toFixed(1) : x >= 1 ? x.toFixed(2) : x.toFixed(3); }
  function tolOf(x) { return Math.max(0.011, Math.abs(x) * 0.015); }
  function pair(e) { var i = Math.floor(Math.random() * e.comps.length), j; do { j = Math.floor(Math.random() * e.comps.length); } while (j === i); return [i, j]; }
  function F(e, i) { return C.fmt(e.comps[i].f); }
  function ratioStep(e, a, b) {
    var ca = e.answer[a], cb = e.answer[b];
    var right = cb + ' mol ' + F(e, b) + ' : ' + ca + ' mol ' + F(e, a);
    var w = [ca + ' mol ' + F(e, b) + ' : ' + cb + ' mol ' + F(e, a), '1 mol ' + F(e, b) + ' : 1 mol ' + F(e, a), (cb * 2) + ' mol ' + F(e, b) + ' : ' + ca + ' mol ' + F(e, a)];
    return { type: 'choice', label: 'Mole ratio:', q: 'From the balanced equation, what is the mole ratio of <b>' + F(e, b) + '</b> to <b>' + F(e, a) + '</b>?', cols: 1,
      opts: C.opts(right, w.filter(function (x) { return x !== right; }).map(function (x) { return { h: x, fb: 'Use the big numbers (coefficients) in front of each formula in the balanced equation. No number means 1.' }; })),
      hint: 'Read the coefficients: ' + F(e, b) + ' has <b>' + cb + '</b> in front, ' + F(e, a) + ' has <b>' + ca + '</b>. (No number means 1.)',
      why: 'The equation says ' + cb + ' ' + F(e, b) + ' for every ' + ca + ' ' + F(e, a) + '.' };
  }
  /* moles to moles, acted out: the balanced equation is a recipe. One batch = ca mol of A with cb mol of B. The
     given moles of A are cut into batches (block heights = moles); each batch brings its own cb mol of B. 8 s loop. */
  function batchPic(e, a, b, n) {
    var ca = e.answer[a], cb = e.answer[b], nb = n / ca, nc = Math.ceil(nb - 1e-9), ans = n * cb / ca;
    var W = 320, H = 250, D = 8, mid = 120, u = 62 / Math.max(ca, cb), gap = 4, cw = Math.min(40, (290 - (nc - 1) * gap) / nc), x0 = W / 2 - (nc * cw + (nc - 1) * gap) / 2, st = Math.min(0.8, 4.2 / nc), h = '';
    var fA = uni(e.comps[a].f), fB = uni(e.comps[b].f), N = C.fmtNum;
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function win(a1, b1) { return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a1, a1 + 0.15, b1 - 0.15, b1, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"';
    h += '<text x="' + W / 2 + '" y="18" font-size="12.5" fill="#eef0fa"' + T + '>Recipe: 1 batch = ' + ca + ' ' + fA + ' with ' + cb + ' ' + fB + '</text>';
    h += '<line x1="12" x2="308" y1="' + mid + '" y2="' + mid + '" stroke="#5d6390" stroke-dasharray="3 3"/>';
    for (var i = 0; i < nc; i++) {
      var fr = Math.min(1, nb - i), x = x0 + i * (cw + gap), ta = 0.4 + i * st, hA = fr * ca * u, hB = fr * cb * u, yA = mid - 3 - hA, yB = mid + 3;
      h += '<rect x="' + x.toFixed(1) + '" y="' + yA.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + hA.toFixed(1) + '" rx="3" fill="#a685f2" stroke="#14162b" opacity="0">' + win(0.2, D - 0.3) + '</rect>';
      h += '<rect x="' + x.toFixed(1) + '" y="' + yA.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + hA.toFixed(1) + '" rx="3" fill="none" stroke="#f5c537" stroke-width="2.5" opacity="0">' + win(ta, ta + st + 0.1) + '</rect>';
      h += '<rect x="' + x.toFixed(1) + '" y="' + yB + '" width="' + cw.toFixed(1) + '" rx="3" fill="#3ecf8e" stroke="#14162b" height="0"><animate attributeName="height" values="0;0;' + hB.toFixed(1) + ';' + hB.toFixed(1) + ';0" keyTimes="' + [0, ta, ta + 0.35, D - 0.3, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></rect>';
      if (cw >= 18) {
        if (hA >= 13) h += '<text x="' + (x + cw / 2).toFixed(1) + '" y="' + (yA + hA / 2 + 4).toFixed(1) + '" font-size="11" fill="#14162b"' + T + ' opacity="0">' + win(0.2, D - 0.3) + N(fr * ca) + '</text>';
        if (hB >= 13) h += '<text x="' + (x + cw / 2).toFixed(1) + '" y="' + (yB + hB / 2 + 4).toFixed(1) + '" font-size="11" fill="#14162b"' + T + ' opacity="0">' + win(ta + 0.35, D - 0.3) + N(fr * cb) + '</text>';
      }
      var got = Math.min(nb, i + 1), last = i === nc - 1;
      h += '<text x="' + W / 2 + '" y="' + (mid + cb * u + 26).toFixed(1) + '" font-size="13" fill="' + (last ? '#3ecf8e' : '#a4aaca') + '"' + T + ' opacity="0">' + win(ta + 0.3, last ? D - 0.3 : ta + st + 0.3) +
        N(got) + (got === 1 ? ' batch' : ' batches') + ' → ' + N(got * cb) + ' mol ' + fB + '</text>';
    }
    h += '<text x="' + W / 2 + '" y="' + (mid - ca * u - 12).toFixed(1) + '" font-size="13" fill="#a685f2"' + T + ' opacity="0">' + win(0.2, D - 0.3) + n + ' mol ' + fA + ' = ' + N(nb) + (nb === 1 ? ' batch' : ' batches') + ' of ' + ca + '</text>';
    var te = 0.4 + (nc - 1) * st + 0.8;
    h += '<text x="' + W / 2 + '" y="' + (H - 6) + '" font-size="13.5" fill="#f5c537"' + T + ' opacity="0">' + win(te, D - 0.3) + n + ' × ' + cb + ' ÷ ' + ca + ' = ' + N(ans) + ' mol ' + fB + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Moles cut into recipe batches">' + h + '</svg></div>';
  }
  /* ---------- moles to moles ---------- */
  function molProb(str, a, b, n) {
    var e = eq(str || C.pick(EQS)); if (a == null) { var p = pair(e); a = p[0]; b = p[1]; }
    n = n || C.pick([1, 2, 3, 4, 5, 6, 0.5, 1.5, 2.5, 10]);
    var ans = n * e.answer[b] / e.answer[a];
    return {
      intro: '<p class="given-line">' + C.eqHtml(e.str) + '</p><p class="given-line">How many moles of <b>' + F(e, b) + '</b> go with <b>' + n + ' mol ' + F(e, a) + '</b>?</p>',
      steps: [ratioStep(e, a, b),
        { type: 'num', label: 'Moles of ' + C.fmt(e.comps[b].f) + ':', q: n + ' mol ' + F(e, a) + ' × (' + e.answer[b] + ' mol ' + F(e, b) + ' / ' + e.answer[a] + ' mol ' + F(e, a) + ') = ?', unit: 'mol', ans: ans, tol: tolOf(ans),
          hint: 'Multiply by the ratio with what you WANT on top: ' + n + ' × ' + e.answer[b] + ' ÷ ' + e.answer[a] + '.',
          fb: function (v) { return Math.abs(v - n * e.answer[a] / e.answer[b]) < tolOf(ans) ? 'The ratio is upside down. Put what you want (' + e.comps[b].f + ') on top.' + (window.Chem.umix ? window.Chem.umix({ n: n, u: 'mol ' + C.fmt(e.comps[a].f), top: [e.answer[a], 'mol ' + C.fmt(e.comps[a].f)], bot: [e.answer[b], 'mol ' + C.fmt(e.comps[b].f)], want: 'mol ' + C.fmt(e.comps[b].f), flip: true }) : '') : ''; },
          why: n + ' × ' + e.answer[b] + ' ÷ ' + e.answer[a] + ' = <b>' + C.fmtNum(ans) + ' mol</b>. The mol ' + F(e, a) + ' cancels.' }],
      done: '<div class="final">' + C.fmtNum(ans) + ' mol ' + F(e, b) + '</div>' + batchPic(e, a, b, n)
    };
  }
  /* grams to grams, acted out: the straight grams → grams arrow flashes red (the recipe counts moles, not grams),
     then a cart rides the U-shaped bridge: down (÷ molar mass), across (× mole ratio), up (× molar mass); each box
     fills in as the cart arrives. 9 s loop. */
  function bridgePic(e, a, b, g, Ma, Mb, molA, molB, gB) {
    var W = 320, H = 236, D = 9, h = '', fA = uni(e.comps[a].f), fB = uni(e.comps[b].f), ca = e.answer[a], cb = e.answer[b];
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function win(a1, b1) { return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a1, a1 + 0.15, b1 - 0.15, b1, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"';
    var B = [[14, 30, 'g ' + fA, g + ' g', 0], [210, 30, 'g ' + fB, sig(gB) + ' g', 5.5], [14, 134, 'mol ' + fA, sig(molA) + ' mol', 2.9], [210, 134, 'mol ' + fB, sig(molB) + ' mol', 4.3]];
    B.forEach(function (x, i) {
      h += '<rect x="' + x[0] + '" y="' + x[1] + '" width="96" height="46" rx="8" fill="#232747" stroke="' + (i < 2 ? '#f5c537' : '#4ab0f5') + '" stroke-width="2"/>' +
        '<text x="' + (x[0] + 48) + '" y="' + (x[1] + 18) + '" font-size="11.5" fill="#a4aaca"' + T + '>' + x[2] + '</text>' +
        '<text x="' + (x[0] + 48) + '" y="' + (x[1] + 37) + '" font-size="13.5" fill="#eef0fa"' + T + (x[4] ? ' opacity="0">' + win(x[4], D - 0.3) : '>') + x[3] + '</text>';
    });
    h += '<g opacity="0">' + win(0.3, 1.9) + '<line x1="114" x2="204" y1="53" y2="53" stroke="#f2668b" stroke-width="3" stroke-dasharray="6 4"/><text x="160" y="47" font-size="20" fill="#f2668b"' + T + '>✗</text>' +
      '<text x="160" y="' + (H - 30) + '" font-size="12.5" fill="#f2668b"' + T + '>No shortcut from grams to grams:</text><text x="160" y="' + (H - 11) + '" font-size="12.5" fill="#f2668b"' + T + '>the recipe counts moles, not grams</text></g>';
    var arr = '#cfd3ea';
    h += '<line x1="62" x2="62" y1="78" y2="128" stroke="' + arr + '" stroke-width="2.5"/><path d="M56 122 L62 131 L68 122" fill="' + arr + '"/>' +
      '<line x1="112" x2="204" y1="157" y2="157" stroke="' + arr + '" stroke-width="2.5"/><path d="M198 151 L207 157 L198 163" fill="' + arr + '"/>' +
      '<line x1="258" x2="258" y1="130" y2="80" stroke="' + arr + '" stroke-width="2.5"/><path d="M252 86 L258 77 L264 86" fill="' + arr + '"/>';
    h += '<text x="70" y="108" font-size="11.5" fill="#4ab0f5" text-anchor="start" font-family="system-ui,sans-serif" font-weight="800">÷ ' + f2(Ma) + '</text>' +
      '<text x="160" y="148" font-size="12" fill="#a685f2"' + T + '>× ' + cb + '/' + ca + ' (recipe)</text>' +
      '<text x="250" y="108" font-size="11.5" fill="#4ab0f5" text-anchor="end" font-family="system-ui,sans-serif" font-weight="800">× ' + f2(Mb) + '</text>';
    var ts = [0, 2.0, 2.9, 3.4, 4.3, 4.8, 5.5, D - 0.3, D].map(k).join(';');
    h += '<circle r="8" fill="#f5c537" stroke="#14162b" stroke-width="2" cx="62" cy="53" opacity="0">' +
      '<animate attributeName="cx" values="62;62;62;62;258;258;258;258;62" keyTimes="' + ts + '" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<animate attributeName="cy" values="53;53;157;157;157;157;53;53;53" keyTimes="' + ts + '" dur="' + D + 's" repeatCount="indefinite"/>' + win(1.9, 5.6) + '</circle>';
    h += '<text x="160" y="' + (H - 30) + '" font-size="12" fill="#eef0fa"' + T + ' opacity="0">' + win(5.6, D - 0.3) + 'grams → moles → recipe → moles → grams</text>' +
      '<text x="160" y="' + (H - 9) + '" font-size="14" fill="#f5c537"' + T + ' opacity="0">' + win(5.6, D - 0.3) + g + ' g ' + fA + ' → ' + sig(gB) + ' g ' + fB + '</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="The mole bridge from grams to grams">' + h + '</svg></div>';
  }
  /* ---------- grams to grams ---------- */
  function ggProb(str, a, b, g) {
    var e = eq(str || C.pick(EQS)); if (a == null) { var p = pair(e); a = p[0]; b = p[1]; }
    var Ma = mm(e.comps[a].f), Mb = mm(e.comps[b].f);
    if (!g) { g = Ma * C.pick([0.5, 1, 1.5, 2, 2.5, 3, 0.25]) * (0.9 + Math.random() * 0.2); g = g >= 10 ? Math.round(g) : Math.round(g * 10) / 10; }
    var molA = g / Ma, molB = molA * e.answer[b] / e.answer[a], gB = molB * Mb;
    return {
      intro: '<p class="given-line">' + C.eqHtml(e.str) + '</p><p class="given-line">How many <b>grams of ' + F(e, b) + '</b> go with <b>' + g + ' g of ' + F(e, a) + '</b>?</p>' +
        '<div class="bridge"><span class="bx on">g ' + F(e, a) + '</span><span class="barrow">÷ molar mass</span><span class="bx">mol ' + F(e, a) + '</span><span class="barrow">× mole ratio</span><span class="bx">mol ' + F(e, b) + '</span><span class="barrow">× molar mass</span><span class="bx">g ' + F(e, b) + '</span></div>',
      steps: [
        { type: 'num', label: 'Molar mass of ' + C.fmt(e.comps[a].f) + ':', q: 'Find the molar mass of <b>' + F(e, a) + '</b>.', unit: 'g/mol', ans: Ma, tol: tolOf(Ma), hint: 'Add the atomic masses of every atom in ' + F(e, a) + ' (use the 🧪 Periodic Table).', why: '<b>' + f2(Ma) + ' g/mol</b>' },
        { type: 'num', label: 'Moles of ' + C.fmt(e.comps[a].f) + ':', q: 'Grams → moles: ' + g + ' g ÷ ' + f2(Ma) + ' g/mol = ?', unit: 'mol', ans: molA, tol: tolOf(molA), hint: 'Divide the grams by the molar mass.', why: g + ' ÷ ' + f2(Ma) + ' = <b>' + sig(molA) + ' mol</b>' },
        ratioStep(e, a, b),
        { type: 'num', label: 'Moles of ' + C.fmt(e.comps[b].f) + ':', q: sig(molA) + ' mol × (' + e.answer[b] + ' / ' + e.answer[a] + ') = ?', unit: 'mol', ans: molB, tol: tolOf(molB), hint: 'Multiply by the ratio, with what you want on top: × ' + e.answer[b] + ' ÷ ' + e.answer[a] + '.', why: sig(molA) + ' × ' + e.answer[b] + ' ÷ ' + e.answer[a] + ' = <b>' + sig(molB) + ' mol</b>' },
        { type: 'num', label: 'Molar mass of ' + C.fmt(e.comps[b].f) + ':', q: 'Find the molar mass of <b>' + F(e, b) + '</b>.', unit: 'g/mol', ans: Mb, tol: tolOf(Mb), hint: 'Add the atomic masses of every atom in ' + F(e, b) + '.', why: '<b>' + f2(Mb) + ' g/mol</b>' },
        { type: 'num', label: 'Grams of ' + C.fmt(e.comps[b].f) + ':', q: 'Moles → grams: ' + sig(molB) + ' mol × ' + f2(Mb) + ' g/mol = ?', unit: 'g', ans: gB, tol: Math.max(0.05, gB * 0.025), hint: 'Multiply the moles by the molar mass.', why: sig(molB) + ' × ' + f2(Mb) + ' = <b>' + sig(gB) + ' g</b>' }
      ],
      done: '<div class="final">' + g + ' g ' + F(e, a) + ' → ' + sig(gB) + ' g ' + F(e, b) + '</div><p class="labnote">The bridge: grams → moles → (mole ratio) → moles → grams. You can only use the ratio with <b>moles</b>.</p>' + bridgePic(e, a, b, g, Ma, Mb, molA, molB, gB)
    };
  }
  /* ---------- percent yield ---------- */
  /* percent yield, acted out: the jar's dashed top line is the theoretical yield (100%, nothing lost). Product pours
     in while the percent counts up, but it stops at the actual yield; the gap is labeled with where it went (stuck to
     the glass, spilled, didn't finish reacting). 8 s loop. */
  function yieldPic(theo, act, pct) {
    var W = 320, H = 236, D = 8, h = '', jx = 112, jw = 70, top = 46, bot = 186, full = bot - top - 6, lvl = bot - full * Math.min(1, pct / 100), t0 = 0.8, t1 = 4.0;
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function win(a1, b1) { return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a1, a1 + 0.15, b1 - 0.15, b1, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var T = ' font-family="system-ui,sans-serif" font-weight="800"', M = ' text-anchor="middle"';
    h += '<rect x="' + (jx + 2) + '" width="' + (jw - 4) + '" fill="#f5c537" fill-opacity=".8" y="' + bot + '" height="0">' +
      '<animate attributeName="y" values="' + bot + ';' + bot + ';' + lvl.toFixed(1) + ';' + lvl.toFixed(1) + ';' + bot + '" keyTimes="' + [0, t0, t1, D - 0.3, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<animate attributeName="height" values="0;0;' + (bot - lvl).toFixed(1) + ';' + (bot - lvl).toFixed(1) + ';0" keyTimes="' + [0, t0, t1, D - 0.3, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></rect>';
    h += '<rect x="' + (jx + jw / 2 - 3) + '" y="' + (top - 8) + '" width="6" height="' + (bot - top + 8) + '" fill="#f5c537" fill-opacity=".8" opacity="0">' + win(t0 - 0.1, t1) + '</rect>';
    h += '<path d="M' + jx + ' ' + (top - 6) + ' V' + bot + ' H' + (jx + jw) + ' V' + (top - 6) + '" fill="none" stroke="#cfd3ea" stroke-width="3"/><line x1="20" x2="300" y1="' + (bot + 2) + '" y2="' + (bot + 2) + '" stroke="#5d6390" stroke-width="2"/>';
    h += '<line x1="' + (jx - 4) + '" x2="' + (jx + jw + 4) + '" y1="' + (top + 0) + '" y2="' + top + '" stroke="#4ade80" stroke-width="2.5" stroke-dasharray="5 4"/>' +
      '<text x="' + (jx + jw + 8) + '" y="' + (top + 4) + '" font-size="11.5" fill="#4ade80"' + T + '>' + theo + ' g = 100%</text><text x="' + (jx + jw + 8) + '" y="' + (top + 18) + '" font-size="10.5" fill="#a4aaca"' + T + '>theoretical</text>';
    h += '<g opacity="0">' + win(t1, D - 0.3) + '<text x="' + (jx + jw + 8) + '" y="' + Math.max(lvl + 4, top + 40).toFixed(1) + '" font-size="11.5" fill="#f5c537"' + T + '>' + act + ' g</text><text x="' + (jx + jw + 8) + '" y="' + Math.max(lvl + 18, top + 54).toFixed(1) + '" font-size="10.5" fill="#a4aaca"' + T + '>actual</text></g>';
    /* where the rest went */
    var reasons = ['Lost:', 'stuck to glass', 'spilled', 'didn’t finish'];
    reasons.forEach(function (r, i) { var ta = t1 + 0.3 + i * 0.5; h += '<text x="' + (jx - 8) + '" y="' + (bot - 74 + i * 15) + '" text-anchor="end" font-size="10.5" fill="#f2668b"' + T + ' opacity="0">' + win(ta, D - 0.3) + r + '</text>'; });
    var dots = [[jx + 5, lvl - 12], [jx + jw - 6, lvl - 26], [jx + 6, lvl - 34], [jx - 22, bot - 3], [jx - 32, bot - 3], [jx - 14, bot - 4]];
    dots.forEach(function (d, i) { var ta = t1 + 0.3 + (i < 3 ? 0 : 0.5); if (d[1] > top + 5) h += '<circle cx="' + d[0] + '" cy="' + d[1].toFixed(1) + '" r="3.2" fill="#f5c537" opacity="0">' + win(ta, D - 0.3) + '</circle>'; });
    for (var s = 0; s <= 8; s++) {
      var v = Math.round(pct * s / 8), ta = t0 + (t1 - t0) * s / 8, tb = s < 8 ? ta + (t1 - t0) / 8 : D - 0.3;
      h += '<text x="' + (jx + jw / 2) + '" y="' + (top - 14) + '"' + M + ' font-size="' + (s < 8 ? 15 : 17) + '" fill="' + (s < 8 ? '#eef0fa' : '#f5c537') + '"' + T + ' opacity="0">' + win(ta, tb) + (s < 8 ? v : pct.toFixed(1)) + '%</text>';
    }
    h += '<g opacity="0">' + win(t1 + 1.5, D - 0.3) + '<text x="' + W / 2 + '" y="' + (H - 26) + '"' + M + ' font-size="12" fill="#a4aaca"' + T + '>actual ÷ theoretical × 100</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 8) + '"' + M + ' font-size="13.5" fill="#f5c537"' + T + '>' + act + ' ÷ ' + theo + ' × 100 = ' + pct.toFixed(1) + '%</text></g>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Percent yield as a jar that fills part way">' + h + '</svg></div>';
  }
  function pyProb(theo, act) {
    theo = theo || Math.round((10 + Math.random() * 90) * 10) / 10;
    act = act || Math.round(theo * (0.55 + Math.random() * 0.4) * 10) / 10;
    var pct = act / theo * 100;
    var what = C.pick([['aspirin', 'a lab'], ['copper', 'the reaction of aluminum with copper(II) chloride'], ['silver chloride', 'a precipitate lab'], ['water', 'burning hydrogen'], ['magnesium oxide', 'burning magnesium ribbon']]);
    return {
      intro: '<p class="given-line">In ' + what[1] + ', your calculation says you should make <b>' + theo + ' g</b> of ' + what[0] + '. You actually collect <b>' + act + ' g</b>. What is the percent yield?</p>',
      steps: [
        { type: 'choice', label: 'Which is which?', q: 'Which number is the <b>theoretical yield</b>?', cols: 2,
          opts: C.opts(theo + ' g (what the math predicts)', [{ h: act + ' g (what you collected)', fb: 'That is the ACTUAL yield: what you really got.' }]),
          hint: 'Theoretical = what the calculation predicts. Actual = what you really collected (usually less).', why: 'Theoretical yield = <b>' + theo + ' g</b>. Actual yield = <b>' + act + ' g</b>.' },
        { type: 'num', label: 'Percent yield:', q: 'Percent yield = actual ÷ theoretical × 100.', unit: '%', ans: pct, tol: Math.max(0.15, pct * 0.005),
          hint: act + ' ÷ ' + theo + ' × 100.', fb: function (v) { return v > 100 ? 'Upside down: actual goes on top. Percent yield is almost never over 100%.' : v < 1.5 ? 'Don’t forget to multiply by 100.' : ''; },
          why: act + ' ÷ ' + theo + ' × 100 = <b>' + pct.toFixed(1) + '%</b>' }
      ],
      done: '<div class="final">' + pct.toFixed(1) + '% yield</div><p class="labnote">Less than 100% is normal: some product sticks to the glassware, spills, or the reaction doesn’t finish.</p>' + yieldPic(theo, act, pct)
    };
  }
  /* ---------- endothermic or exothermic ---------- */
  var THERMO = [
    ['A cold pack gets cold when you squeeze it.', 'endo', 'It takes in heat from your hand, so it feels cold.'],
    ['Wood burns in a campfire.', 'exo', 'Burning gives off heat and light.'],
    ['A hand warmer heats up when you open it.', 'exo', 'It gives off heat.'],
    ['Ice melts in your hand.', 'endo', 'Melting takes in heat (your hand feels cold).'],
    ['Water freezes into ice.', 'exo', 'Freezing gives off heat to the surroundings.'],
    ['Baking soda and vinegar fizz, and the cup feels cooler.', 'endo', 'The cup feels cooler, so heat is being taken in.'],
    ['Photosynthesis: plants use energy from sunlight.', 'endo', 'Energy (light) is taken in to build sugar.'],
    ['Your body burns glucose (cellular respiration).', 'exo', 'It releases energy that keeps you warm.'],
    ['Water boils on the stove.', 'endo', 'Boiling needs heat to keep going.'],
    ['Steam condenses on a cold window.', 'exo', 'Condensing releases heat.'],
    ['A reaction has ΔH = −890 kJ.', 'exo', 'A negative ΔH means energy leaves the system.'],
    ['A reaction has ΔH = +178 kJ.', 'endo', 'A positive ΔH means energy is taken in.'],
    ['2 H₂ + O₂ → 2 H₂O + energy', 'exo', 'Energy is written as a product: it is given off.'],
    ['CaCO₃ + energy → CaO + CO₂', 'endo', 'Energy is written as a reactant: it is taken in.']
  ];
  function diagram(k) {
    var hiL = k === 'endo' ? 120 : 60, hiR = k === 'endo' ? 60 : 120;
    return '<svg viewBox="0 0 260 170" width="260" height="170" role="img" aria-label="energy diagram">' +
      '<line x1="30" y1="10" x2="30" y2="150" stroke="#a4aaca" stroke-width="2"/><line x1="30" y1="150" x2="250" y2="150" stroke="#a4aaca" stroke-width="2"/>' +
      '<text transform="translate(16 80) rotate(-90)" text-anchor="middle" font-size="11" fill="#a4aaca">Energy</text>' +
      '<path d="M40 ' + hiL + ' H90 C120 ' + hiL + ' 120 30 140 30 C160 30 160 ' + hiR + ' 190 ' + hiR + ' H240" fill="none" stroke="#f5c537" stroke-width="3"/>' +
      '<text x="62" y="' + (hiL - 6) + '" text-anchor="middle" font-size="11" fill="#eef0fa">reactants</text><text x="218" y="' + (hiR - 6) + '" text-anchor="middle" font-size="11" fill="#eef0fa">products</text></svg>';
  }
  /* endo or exo, acted out: left, heat arrows stream OUT of the reaction (exo) or IN (endo) and the thermometer in the
     surroundings rises or falls; right, a ball rolls over the energy hill and ends lower (exo) or higher (endo), and the
     ΔH arrow shows the sign. 8 s loop. */
  function flowPic(kind) {
    var W = 320, H = 222, D = 8, exo = kind === 'exo', h = '';
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function win(a1, b1) { return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a1, a1 + 0.15, b1 - 0.15, b1, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"', HOT = '#fb923c';
    /* the reaction (system) */
    var cx = 70, cy = 112;
    h += '<rect x="42" y="88" width="56" height="62" rx="6" fill="#4ab0f5" fill-opacity=".25" stroke="#cfd3ea" stroke-width="2.5"/><text x="' + cx + '" y="166"' + T + ' font-size="10.5" fill="#a4aaca">reaction</text>';
    h += '<text x="' + cx + '" y="40"' + T + ' font-size="10.5" fill="#a4aaca">surroundings</text>';
    [[-1, -1], [1, -1], [-1, 0.3], [1, 0.3], [0, -1.2]].forEach(function (d, i) {
      var len = Math.sqrt(d[0] * d[0] + d[1] * d[1]), ux = d[0] / len, uy = d[1] / len, ang = Math.atan2(uy, ux) * 180 / Math.PI + (exo ? 0 : 180);
      var near = [cx + ux * 30, cy + uy * 26], far = [cx + ux * 58, cy + uy * 52], A = exo ? near : far, B = exo ? far : near;
      for (var r = 0; r < 2; r++) {
        var ta = 0.5 + r * 1.2 + i * 0.12, ts = [0, ta, ta + 1.0, ta + 1.0, D], vals = [A, A, B, A, A].map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); });
        var o = [0, ta, ta + 0.1, ta + 0.9, ta + 1.0, D];
        h += '<g opacity="0"><animateTransform attributeName="transform" type="translate" values="' + vals.join(';') + '" keyTimes="' + ts.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
          '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + o.map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
          '<path d="M-7 0 H5 M1 -4 L6 0 L1 4" transform="rotate(' + ang.toFixed(0) + ')" fill="none" stroke="' + HOT + '" stroke-width="2.6" stroke-linecap="round"/></g>';
      }
    });
    /* thermometer in the surroundings */
    var tx = 140, tTop = 62, tBot = 150, m0 = 110, m1 = exo ? 72 : 140;
    h += '<rect x="' + (tx - 5) + '" y="' + tTop + '" width="10" height="' + (tBot - tTop) + '" rx="5" fill="#232747" stroke="#cfd3ea" stroke-width="1.6"/><circle cx="' + tx + '" cy="' + (tBot + 6) + '" r="8" fill="#ef4444" stroke="#cfd3ea" stroke-width="1.6"/>' +
      '<rect x="' + (tx - 2.5) + '" width="5" fill="#ef4444" y="' + m0 + '" height="' + (tBot - m0 + 2) + '"><animate attributeName="y" values="' + m0 + ';' + m0 + ';' + m1 + ';' + m1 + ';' + m0 + '" keyTimes="' + [0, 0.5, 3.6, D - 0.3, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
      '<animate attributeName="height" values="' + (tBot - m0 + 2) + ';' + (tBot - m0 + 2) + ';' + (tBot - m1 + 2) + ';' + (tBot - m1 + 2) + ';' + (tBot - m0 + 2) + '" keyTimes="' + [0, 0.5, 3.6, D - 0.3, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></rect>' +
      '<text x="' + tx + '" y="' + (tTop - 6) + '"' + T + ' font-size="11" fill="' + (exo ? '#ef4444' : '#4ab0f5') + '" opacity="0">' + win(3.0, D - 0.3) + (exo ? 'hotter' : 'colder') + '</text>';
    /* energy hill */
    var ax = 170, rL = exo ? 96 : 140, pL = exo ? 140 : 96, peak = 62, path = 'M' + (ax + 8) + ' ' + rL + ' H' + (ax + 32) + ' C' + (ax + 50) + ' ' + rL + ' ' + (ax + 46) + ' ' + peak + ' ' + (ax + 62) + ' ' + peak + ' C' + (ax + 78) + ' ' + peak + ' ' + (ax + 74) + ' ' + pL + ' ' + (ax + 92) + ' ' + pL + ' H' + (ax + 118);
    h += '<line x1="' + ax + '" y1="52" x2="' + ax + '" y2="160" stroke="#a4aaca" stroke-width="2"/><line x1="' + ax + '" y1="160" x2="314" y2="160" stroke="#a4aaca" stroke-width="2"/>' +
      '<text transform="translate(' + (ax - 8) + ' 106) rotate(-90)"' + T + ' font-size="10" fill="#a4aaca">Energy</text>' +
      '<path d="' + path + '" fill="none" stroke="#f5c537" stroke-width="3"/>' +
      '<text x="' + (ax + 22) + '" y="' + (rL - 8) + '"' + T + ' font-size="10" fill="#eef0fa">reactants</text><text x="' + (ax + (exo ? 104 : 90)) + '" y="' + (exo ? pL + 13 : pL - 8) + '"' + T + ' font-size="10" fill="#eef0fa">products</text>';
    h += '<circle r="6" cy="-6" fill="#eef0fa" stroke="#14162b" stroke-width="1.5"><animateMotion path="' + path + '" keyPoints="0;0;1;1" keyTimes="' + [0, 0.5, 3.6, D].map(k).join(';') + '" calcMode="linear" dur="' + D + 's" repeatCount="indefinite"/></circle>';
    var dx = ax + 150 > 312 ? 306 : ax + 150;
    h += '<g opacity="0">' + win(3.8, D - 0.3) + '<line x1="' + (ax + 128) + '" x2="' + (ax + 128) + '" y1="' + rL + '" y2="' + pL + '" stroke="' + (exo ? '#4ab0f5' : '#ef4444') + '" stroke-width="2.5"/>' +
      '<path d="M' + (ax + 123) + ' ' + (pL + (exo ? -7 : 7)) + ' L' + (ax + 128) + ' ' + pL + ' L' + (ax + 133) + ' ' + (pL + (exo ? -7 : 7)) + '" fill="none" stroke="' + (exo ? '#4ab0f5' : '#ef4444') + '" stroke-width="2.5"/>' +
      '<line x1="' + (ax + 96) + '" x2="' + (ax + 134) + '" y1="' + rL + '" y2="' + rL + '" stroke="#a4aaca" stroke-dasharray="3 3"/>' +
      '<text x="' + (ax + 122) + '" y="' + ((rL + pL) / 2 + 4) + '" text-anchor="end" font-family="system-ui,sans-serif" font-weight="800" font-size="12" fill="' + (exo ? '#4ab0f5' : '#ef4444') + '">ΔH ' + (exo ? '−' : '+') + '</text></g>';
    h += '<text x="' + W / 2 + '" y="18"' + T + ' font-size="13.5" fill="' + (exo ? '#4ab0f5' : '#ef4444') + '">' + (exo ? 'Exothermic: heat flows OUT' : 'Endothermic: heat flows IN') + '</text>' +
      '<g opacity="0">' + win(4.2, D - 0.3) + '<text x="' + W / 2 + '" y="' + (H - 26) + '"' + T + ' font-size="12" fill="#eef0fa">' + (exo ? 'Surroundings get hotter, products end lower' : 'Surroundings get colder, products end higher') + '</text>' +
      '<text x="' + W / 2 + '" y="' + (H - 8) + '"' + T + ' font-size="12.5" fill="' + (exo ? '#4ab0f5' : '#ef4444') + '">' + (exo ? 'ΔH is negative (−)' : 'ΔH is positive (+)') + '</text></g>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Heat flowing ' + (exo ? 'out' : 'in') + '">' + h + '</svg></div>';
  }
  function thProb(x, pic) {
    x = x || C.pick(THERMO); if (pic == null) pic = Math.random() < 0.3;
    var k = pic ? C.pick(['endo', 'exo']) : x[1];
    var right = k === 'endo' ? 'Endothermic (takes in heat)' : 'Exothermic (gives off heat)', wrong = k === 'endo' ? 'Exothermic (gives off heat)' : 'Endothermic (takes in heat)';
    return {
      intro: pic ? '<p class="given-line">Look at the energy diagram.</p><div class="art center">' + diagram(k) + '</div>' : '<p class="given-line">' + x[0] + '</p>',
      steps: [{ type: 'choice', label: 'Energy:', q: pic ? 'Are the products higher or lower in energy than the reactants? So the reaction is…' : 'Is this endothermic or exothermic?', cols: 2,
        opts: C.opts(right, [{ h: wrong, fb: pic ? 'Products higher = energy was taken in. Products lower = energy was given off.' : 'Feels cold = heat is going INTO it (endo). Feels hot = heat is coming OUT (exo).' }]),
        hint: pic ? 'Products <b>higher</b> than reactants → energy taken in (endothermic). Products <b>lower</b> → energy given off (exothermic).' : 'Endo = energy goes <b>in</b> (feels cold, ΔH +). Exo = energy goes <b>out</b> (feels hot, ΔH −).',
        why: pic ? (k === 'endo' ? 'The products end <b>higher</b>: energy was taken in. <b>Endothermic</b>, ΔH is positive.' : 'The products end <b>lower</b>: energy was given off. <b>Exothermic</b>, ΔH is negative.') : x[2] }],
      done: '<div class="final">' + right + '</div>' + flowPic(k)
    };
  }
  /* ---------- heat from a reaction (stoichiometry with ΔH) ---------- */
  var HEAT = [['CH4 + O2 -> CO2 + H2O', -890, 'burning methane (natural gas)'], ['H2 + O2 -> H2O', -572, 'burning hydrogen'], ['C3H8 + O2 -> CO2 + H2O', -2220, 'burning propane in a grill'],
    ['CaCO3 -> CaO + CO2', 178, 'heating limestone'], ['N2 + H2 -> NH3', -92, 'making ammonia'], ['Mg + O2 -> MgO', -1204, 'burning magnesium ribbon'], ['H2O -> H2 + O2', 572, 'splitting water'],
    ['C6H12O6 + O2 -> CO2 + H2O', -2803, 'your cells burning glucose'], ['N2 + O2 -> NO', 181, 'lightning making nitrogen monoxide']];
  /* heat in kJ, acted out: ΔH belongs to one batch of the equation (ca mol of A). The moles are cut into batches; each
     batch sends its packet of heat up into the "given off" bar (exo) or pulls a packet down from the heat bar (endo).
     Twice the moles = twice the heat. 8 s loop. */
  function kjPic(e, a, mol, dH, q) {
    var last0, ca = e.answer[a], aH = Math.abs(dH), exo = dH < 0, nb = mol / ca, nc = Math.max(1, Math.ceil(nb - 0.02)), W = 320, H = 226, D = 8, h = '';
    var fA = uni(e.comps[a].f), N = function (x) { return sig(x).replace(/\.?0+$/, ''); }, Q = function (x) { var r = Math.round(x * 4) / 4; return Math.abs(x - r) < 0.03 * Math.max(1, x) ? r : x; }, col = exo ? '#fb923c' : '#4ab0f5';
    var bx0 = 20, bw = 280, by = 44, bh = 18, gap = 12, cw = Math.min(64, (280 - (nc - 1) * gap) / nc), cx0 = W / 2 - (nc * cw + (nc - 1) * gap) / 2, ctop = 128, st = Math.min(1.1, 4.2 / nc);
    function k(t) { return (Math.max(0, Math.min(D, t)) / D).toFixed(4); }
    function win(a1, b1) { return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, a1, a1 + 0.15, b1 - 0.15, b1, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>'; }
    var T = ' text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800"';
    h += '<rect x="' + bx0 + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="4" fill="none" stroke="#5d6390" stroke-dasharray="4 3"/>';
    h += '<text x="' + W / 2 + '" y="' + (ctop - 12) + '" font-size="12" fill="#eef0fa"' + T + '>Recipe: ' + ca + ' mol ' + fA + ' ↔ ' + aH + ' kJ</text>';
    var sx = bx0;
    for (var i = 0; i < nc; i++) {
      var fr = i === nc - 1 ? nb - i : 1, x = cx0 + i * (cw + gap), ta = 0.6 + i * st, sw = bw * fr * aH / q, cy = ctop + 30, mx = x + cw / 2;
      h += '<rect x="' + x.toFixed(1) + '" y="' + ctop + '" width="' + cw.toFixed(1) + '" height="' + (60 * fr + 4).toFixed(1) + '" rx="5" fill="#a685f2" fill-opacity=".85" stroke="#14162b"/>' +
        '<text x="' + mx.toFixed(1) + '" y="' + (ctop + 76) + '" font-size="11" fill="#eef0fa"' + T + '>' + N(Q(fr * ca)) + ' mol</text>';
      h += '<rect x="' + x.toFixed(1) + '" y="' + ctop + '" width="' + cw.toFixed(1) + '" height="' + (60 * fr + 4).toFixed(1) + '" rx="5" fill="none" stroke="#f5c537" stroke-width="2.5" opacity="0">' + win(ta, ta + 0.8) + '</rect>';
      var A1 = [mx, cy], B1 = [sx + sw / 2, by + bh / 2], P = exo ? [A1, B1] : [B1, A1];
      h += '<g opacity="0"><animateTransform attributeName="transform" type="translate" values="' + [P[0], P[0], P[1], P[1]].map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(';') + '" keyTimes="' + [0, ta, ta + 0.6, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
        '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="' + [0, ta, ta + 0.05, ta + 0.55, ta + 0.65, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/>' +
        '<rect x="-27" y="-9" width="54" height="18" rx="9" fill="' + col + '"/><text y="4" font-size="10" fill="#14162b"' + T + '>' + N(Q(fr) * aH) + ' kJ</text></g>';
      /* the bar segment counts the heat: exo when the packet arrives, endo when it leaves for the batch */
      h += '<rect x="' + sx.toFixed(1) + '" y="' + (by + 1) + '" width="' + Math.max(0.5, sw - 1).toFixed(1) + '" height="' + (bh - 2) + '" rx="3" fill="' + col + '" opacity="0">' +
        '<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="' + [0, exo ? ta + 0.6 : ta, exo ? ta + 0.65 : ta + 0.05, D - 0.3, D].map(k).join(';') + '" dur="' + D + 's" repeatCount="indefinite"/></rect>';
      var tot = (last0 = i === nc - 1) ? q : (i + 1) * aH, last = i === nc - 1;
      h += '<text x="' + W / 2 + '" y="' + (by - 10) + '" font-size="13" fill="' + (last ? col : '#a4aaca') + '"' + T + ' opacity="0">' + win(ta + 0.6, last ? D - 0.3 : ta + st + 0.6) + 'Heat ' + (exo ? 'given off' : 'taken in') + ': ' + N(tot) + ' kJ</text>';
      sx += sw;
    }
    var te = 0.6 + (nc - 1) * st + 0.9;
    h += '<text x="' + W / 2 + '" y="' + (H - 6) + '" font-size="13" fill="#f5c537"' + T + ' opacity="0">' + win(te, D - 0.3) + N(mol) + ' mol × ' + aH + ' kJ ÷ ' + ca + ' mol = ' + N(q) + ' kJ</text>';
    return '<div class="art center"><svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" style="max-width:100%;height:auto" role="img" aria-label="Heat for each batch of the equation">' + h + '</svg></div>';
  }
  function heatProb(x) {
    x = x || C.pick(HEAT);
    var e = eq(x[0]), dH = x[1], exo = dH < 0, R = [];
    e.comps.forEach(function (c, i) { if (!c.side) R.push(i); });
    var a = C.pick(R), ca = e.answer[a], Ma = mm(e.comps[a].f), useG = Math.random() < 0.6;
    var mol = C.pick([0.5, 1, 2, 3, 0.25, 1.5, 4]) * ca, g = Math.round(mol * Ma * 10) / 10; if (useG) mol = g / Ma;
    var q = Math.abs(dH) * mol / ca;
    var steps = [
      { type: 'choice', label: 'Endo or exo:', q: 'ΔH = ' + (exo ? '−' : '+') + Math.abs(dH) + ' kJ. Does the reaction give off heat or take it in?', cols: 1,
        opts: C.opts(exo ? 'Gives off heat (exothermic)' : 'Takes in heat (endothermic)', [{ h: exo ? 'Takes in heat (endothermic)' : 'Gives off heat (exothermic)', fb: 'Negative ΔH = heat leaves (exo). Positive ΔH = heat goes in (endo).' }]),
        hint: 'ΔH negative (−) → exothermic, heat comes OUT. ΔH positive (+) → endothermic, heat goes IN.', why: exo ? 'ΔH is negative: <b>exothermic</b>.' : 'ΔH is positive: <b>endothermic</b>.' }];
    if (useG) steps.push({ type: 'num', label: 'Moles of ' + C.fmt(e.comps[a].f) + ':', q: 'Grams → moles: ' + g + ' g ÷ ' + f2(Ma) + ' g/mol = ?', unit: 'mol', ans: mol, tol: tolOf(mol), hint: 'Divide by the molar mass: ' + g + ' ÷ ' + f2(Ma) + '.', why: '<b>' + sig(mol) + ' mol</b>' });
    steps.push({ type: 'num', label: 'Heat:', q: 'The equation says <b>' + ca + ' mol ' + F(e, a) + '</b> ↔ <b>' + Math.abs(dH) + ' kJ</b>. How much heat for ' + sig(mol) + ' mol?', unit: 'kJ', ans: q, tol: Math.max(0.5, q * 0.02),
      hint: 'Use it like a mole ratio, with kJ on top: ' + sig(mol) + ' × ' + Math.abs(dH) + ' ÷ ' + ca + '.', fb: function (v) { return Math.abs(v - Math.abs(dH) * mol) < q * 0.05 && ca > 1 ? 'The ' + Math.abs(dH) + ' kJ goes with ' + ca + ' mol, not 1. Divide by ' + ca + '.' : ''; },
      why: sig(mol) + ' × ' + Math.abs(dH) + ' ÷ ' + ca + ' = <b>' + sig(q) + ' kJ</b> ' + (exo ? 'given off' : 'taken in') });
    return {
      intro: '<p class="given-line">' + x[2][0].toUpperCase() + x[2].slice(1) + ':</p><p class="given-line">' + C.eqHtml(e.str) + '</p><p class="given-line"><b>ΔH = ' + (exo ? '−' : '+') + Math.abs(dH) + ' kJ</b></p>' +
        '<p class="given-line">How much heat is ' + (exo ? 'given off' : 'taken in') + ' when <b>' + (useG ? g + ' g' : sig(mol) + ' mol') + ' of ' + F(e, a) + '</b> react?</p>' +
        '<div class="art center">' + diagram(exo ? 'exo' : 'endo') + '</div>',
      steps: steps,
      done: '<div class="final">' + sig(q) + ' kJ ' + (exo ? 'given off' : 'taken in') + '</div><p class="labnote">ΔH in the equation is for the coefficients as written. Twice the moles = twice the heat.</p>' + kjPic(e, a, mol, dH, q)
    };
  }
  /* ---------- percent yield from the start: grams → theoretical yield → % ---------- */
  var PYQ = [['Mg + O2 -> MgO', 0, 2, 'burning magnesium ribbon'], ['Zn + HCl -> ZnCl2 + H2', 0, 2, 'zinc in hydrochloric acid'], ['Al + CuCl2 -> AlCl3 + Cu', 0, 3, 'aluminum foil in copper(II) chloride'],
    ['CaCO3 -> CaO + CO2', 0, 1, 'heating calcium carbonate'], ['AgNO3 + NaCl -> AgCl + NaNO3', 0, 2, 'a silver chloride precipitate lab'], ['Fe2O3 + CO -> Fe + CO2', 0, 2, 'making iron from rust']];
  function pyFullProb(x) {
    x = x || C.pick(PYQ);
    var e = eq(x[0]), a = x[1], b = x[2], Ma = mm(e.comps[a].f), Mb = mm(e.comps[b].f);
    var g = Math.round(Ma * C.pick([0.1, 0.2, 0.25, 0.5]) * e.answer[a] * 10) / 10 || 1, molA = g / Ma, molB = molA * e.answer[b] / e.answer[a], th = molB * Mb;
    var act = Math.round(th * (0.6 + Math.random() * 0.35) * 100) / 100, pct = act / th * 100;
    return {
      intro: '<p class="given-line">In ' + x[3] + ', you start with <b>' + g + ' g of ' + F(e, a) + '</b> and collect <b>' + act + ' g of ' + F(e, b) + '</b>. What is the percent yield?</p><p class="given-line">' + C.eqHtml(e.str) + '</p>' +
        '<div class="bridge"><span class="bx on">g ' + F(e, a) + '</span><span class="barrow">→ mol → ratio → mol →</span><span class="bx">theoretical g ' + F(e, b) + '</span><span class="barrow">actual ÷ theoretical × 100</span><span class="bx">% yield</span></div>',
      steps: [
        { type: 'num', label: 'Moles of ' + C.fmt(e.comps[a].f) + ':', q: g + ' g ÷ ' + f2(Ma) + ' g/mol = ?', unit: 'mol', ans: molA, tol: tolOf(molA), hint: 'Grams → moles: divide by the molar mass.', why: '<b>' + sig(molA) + ' mol</b>' },
        { type: 'num', label: 'Moles of ' + C.fmt(e.comps[b].f) + ':', q: sig(molA) + ' mol × (' + e.answer[b] + ' / ' + e.answer[a] + ') = ?', unit: 'mol', ans: molB, tol: tolOf(molB), hint: 'Mole ratio from the coefficients, with ' + F(e, b) + ' on top: × ' + e.answer[b] + ' ÷ ' + e.answer[a] + '.', why: '<b>' + sig(molB) + ' mol</b>' },
        { type: 'num', label: 'Theoretical yield:', q: 'Moles → grams: ' + sig(molB) + ' mol × ' + f2(Mb) + ' g/mol. This is the <b>theoretical yield</b> (what the math predicts).', unit: 'g', ans: th, tol: Math.max(0.05, th * 0.025), hint: 'Multiply: ' + sig(molB) + ' × ' + f2(Mb) + '.', why: '<b>' + sig(th) + ' g</b> theoretical yield' },
        { type: 'num', label: 'Percent yield:', q: 'Percent yield = actual ÷ theoretical × 100 = ' + act + ' ÷ ' + sig(th) + ' × 100.', unit: '%', ans: pct, tol: Math.max(0.3, pct * 0.02),
          hint: 'Actual (' + act + ' g, what you collected) on top.', fb: function (v) { return v > 100 ? 'Upside down: actual goes on top.' : v < 1.5 ? 'Multiply by 100.' : ''; }, why: act + ' ÷ ' + sig(th) + ' × 100 = <b>' + pct.toFixed(1) + '%</b>' }],
      done: '<div class="final">Theoretical ' + sig(th) + ' g → ' + pct.toFixed(1) + '% yield</div><p class="labnote">Under 100% is normal: some product is lost or the reaction doesn’t finish.</p>' + yieldPic(sig(th), act, pct)
    };
  }
  /* ---------- ⚡ limiting reactant (Accel) ---------- */
  var LIM = ['N2 + H2 -> NH3', 'H2 + O2 -> H2O', 'CH4 + O2 -> CO2 + H2O', 'Mg + HCl -> MgCl2 + H2', 'Al + O2 -> Al2O3', 'Zn + HCl -> ZnCl2 + H2',
    'AgNO3 + NaCl -> AgCl + NaNO3', 'Al + CuCl2 -> AlCl3 + Cu', 'Na + Cl2 -> NaCl', 'Fe2O3 + CO -> Fe + CO2', 'Mg + O2 -> MgO', 'C3H8 + O2 -> CO2 + H2O'];
  function uni(f) { return String(f).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); }
  function bars(e, a, b, ra, rb, lim) {
    var mx = Math.max(ra, rb), W = 200;
    function bar(i, r, y) {
      var w = Math.max(8, r / mx * W), isL = i === lim, used = Math.min(ra, rb) / mx * W;
      return '<text x="0" y="' + (y + 17) + '" font-size="13" font-weight="700" fill="#eef0fa">' + uni(e.comps[i].f) + '</text>' +
        '<rect x="70" y="' + y + '" width="' + w + '" height="24" rx="6" fill="' + (isL ? '#f5c537' : lim < 0 ? '#6b7bd6' : '#4a5380') + '"/>' +
        (isL || lim < 0 ? '' : '<rect x="70" y="' + y + '" width="' + used + '" height="24" rx="6" fill="#8a94b8"/>') +
        '<text x="' + (76 + w) + '" y="' + (y + 17) + '" font-size="12" fill="' + (isL ? '#f5c537' : '#a4aaca') + '">' + sig(r) + (lim < 0 ? ' runs' : isL ? ' ← runs out first' : ' (some left over)') + '</text>';
    }
    return '<svg viewBox="0 0 400 86" width="400" height="86" style="max-width:100%" role="img" aria-label="how many times the reaction can run with each reactant">' +
      '<text x="70" y="10" font-size="11" fill="#a4aaca">how many times the reaction can run</text>' + bar(a, ra, 18) + bar(b, rb, 54) + '</svg>';
  }
  /* the reaction run by run, like an assembly line: each run takes its share of each reactant from the piles, and the
     products pile up on the right. It stops when the LIMITING pile is empty; the excess is left over. A small model:
     the limiting reactant gets 2 or 3 runs and the excess keeps the same ratio. */
  function runsPic(e, a, b, p, ra, rb) {
    var ca = e.answer[a], cb = e.answer[b], cp = e.answer[p], limA = ra < rb, ratio = Math.max(ra, rb) / Math.min(ra, rb);
    var nl = 3, nx; for (; nl >= 1; nl--) { nx = Math.max(nl + 1, Math.round(nl * ratio)); var tot = (limA ? ca * nl + cb * nx : ca * nx + cb * nl) + cp * nl; if (tot <= 34) break; }
    if (nl < 1) return '';
    var runsA = limA ? nl : nx, runsB = limA ? nx : nl, nA = ca * runsA, nB = cb * runsB, nP = cp * nl;
    var t0 = 1, step = 1.1, D = t0 + nl * step + 2.6, h = '', CX = 180, CY = 92;
    function kf(pairs) { var ts = [0], vs = [pairs[0][1]]; pairs.forEach(function (q) { if (q[0] > ts[ts.length - 1]) { ts.push(q[0]); vs.push(q[1]); } }); if (ts[ts.length - 1] < D) { ts.push(D); vs.push(vs[vs.length - 1]); } return 'values="' + vs.join(';') + '" keyTimes="' + ts.map(function (t) { return (t / D).toFixed(4); }).join(';') + '" dur="' + D.toFixed(2) + 's" repeatCount="indefinite"'; }
    function pos(x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); }
    function pile(i, x0, y0, cols) { return [x0 + (i % cols) * 17, y0 + Math.floor(i / cols) * 17]; }
    function particle(col, from, k, n, isP) {
      var tk = t0 + k * step, mv, op;
      if (k < 0) return '<circle cx="' + from[0] + '" cy="' + from[1] + '" r="7" fill="' + col + '" stroke="#fff6"/>';
      if (!isP) { mv = [[0, pos(from[0], from[1])], [tk, pos(from[0], from[1])], [tk + 0.5, pos(CX + (n % 3 - 1) * 5, CY + (n % 2) * 5)]]; op = [[0, 1], [tk + 0.5, 1], [tk + 0.6, 0]]; }
      else { mv = [[0, pos(CX, CY)], [tk + 0.55, pos(CX, CY)], [tk + 0.95, pos(from[0], from[1])]]; op = [[0, 0], [tk + 0.5, 0], [tk + 0.6, 1]]; }
      return '<g opacity="' + (isP ? 0 : 1) + '"><circle r="7" fill="' + col + '" stroke="#fff6"/><animateTransform attributeName="transform" type="translate" ' + kf(mv) + '/><animate attributeName="opacity" ' + kf(op) + '/></g>';
    }
    var i, cols = 7;
    /* the last particles in each pile are used first, run by run */
    for (i = 0; i < nA; i++) { var kA = Math.floor((nA - 1 - i) / ca); h += particle('#a685f2', pile(i, 22, 30, cols), kA < nl ? kA : -1, i, false); }
    for (i = 0; i < nB; i++) { var kB = Math.floor((nB - 1 - i) / cb); h += particle('#3ecf8e', pile(i, 22, 112, cols), kB < nl ? kB : -1, i, false); }
    for (i = 0; i < nP; i++) h += particle('#f5c537', pile(i, 240, 60, 4), Math.floor(i / cp), i, true);
    for (var k = 0; k < nl; k++) { var tk = t0 + k * step; h += '<text x="' + CX + '" y="' + (CY - 18) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#eef0fa" opacity="0">run ' + (k + 1) + '<animate attributeName="opacity" ' + kf([[0, 0], [tk, 0], [tk + 0.05, 1], [tk + 1, 1], [tk + 1.05, 0]]) + '/></text>'; }
    var tEnd = t0 + nl * step + 0.1, limF = uni(e.comps[limA ? a : b].f), exF = uni(e.comps[limA ? b : a].f);
    h += '<text x="' + CX + '" y="' + (CY - 4) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#f5c537" opacity="0">out of ' + limF + '!<tspan x="' + CX + '" dy="14">It stops.</tspan><animate attributeName="opacity" ' + kf([[0, 0], [tEnd, 0], [tEnd + 0.1, 1]]) + '/></text>';
    h += '<text x="73" y="' + (limA ? 106 : 15) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#a4aaca" opacity="0">' + exF + ' left over (excess)<animate attributeName="opacity" ' + kf([[0, 0], [tEnd, 0], [tEnd + 0.1, 1]]) + '/></text>';
    var lab = function (x, y, t, c) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + c + '">' + t + '</text>'; };
    return '<figure class="cylfig" style="margin:0"><svg viewBox="0 0 320 200" width="320" style="max-width:100%" role="img" aria-label="the reaction running until the limiting reactant runs out">' +
      '<rect x="2" y="2" width="316" height="196" rx="12" fill="#151833" stroke="#5d6390" stroke-width="2"/>' +
      lab(73, 30 + Math.ceil(nA / cols) * 17 + 2, uni(e.comps[a].f) + ' (' + ca + ' per run)', '#a685f2') +
      lab(73, Math.min(192, 112 + Math.ceil(nB / cols) * 17 + 2), uni(e.comps[b].f) + ' (' + cb + ' per run)', '#3ecf8e') +
      lab(265, 48, uni(e.comps[p].f) + ' made', '#f5c537') + h + '</svg>' +
      '<figcaption style="max-width:320px">A small model, same ratio. Each run uses ' + ca + ' ' + uni(e.comps[a].f) + ' and ' + cb + ' ' + uni(e.comps[b].f) + '.</figcaption></figure>';
  }
  function limProb(str) {
    var e = eq(str || C.pick(LIM)), R = [], P = [];
    e.comps.forEach(function (c, i) { (c.side ? P : R).push(i); });
    var a = R[0], b = R[1], p = C.pick(P), ca = e.answer[a], cb = e.answer[b], cp = e.answer[p];
    var Ma = mm(e.comps[a].f), Mb = mm(e.comps[b].f), Mp = mm(e.comps[p].f);
    var useG = Math.random() < 0.6, ra0 = 0.2 + Math.random() * 1.6, rb0 = ra0 * C.pick([0.4, 0.55, 0.7, 1.4, 1.8, 2.5]);
    var molA, molB, gA, gB;
    if (useG) { gA = Math.round(ra0 * ca * Ma * 10) / 10; gB = Math.round(rb0 * cb * Mb * 10) / 10; molA = gA / Ma; molB = gB / Mb; }
    else { molA = Math.round(ra0 * ca * 100) / 100 || 0.1; molB = Math.round(rb0 * cb * 100) / 100 || 0.1; }
    var ra = molA / ca, rb = molB / cb, lim = ra < rb ? a : b, ex = lim === a ? b : a, rl = Math.min(ra, rb), molP = rl * cp, gP = molP * Mp;
    var steps = [];
    if (useG) steps.push(
      { type: 'num', label: 'Moles of ' + C.fmt(e.comps[a].f) + ':', q: 'Grams → moles: ' + gA + ' g ÷ ' + f2(Ma) + ' g/mol = ?', unit: 'mol', ans: molA, tol: tolOf(molA), hint: 'Divide the grams by the molar mass: ' + gA + ' ÷ ' + f2(Ma) + '.', why: gA + ' ÷ ' + f2(Ma) + ' = <b>' + sig(molA) + ' mol</b>' },
      { type: 'num', label: 'Moles of ' + C.fmt(e.comps[b].f) + ':', q: 'Grams → moles: ' + gB + ' g ÷ ' + f2(Mb) + ' g/mol = ?', unit: 'mol', ans: molB, tol: tolOf(molB), hint: 'Divide the grams by the molar mass: ' + gB + ' ÷ ' + f2(Mb) + '.', why: gB + ' ÷ ' + f2(Mb) + ' = <b>' + sig(molB) + ' mol</b>' });
    steps.push(
      { type: 'num', label: 'Runs with ' + C.fmt(e.comps[a].f) + ':', q: 'Each run of the reaction uses <b>' + ca + ' mol ' + F(e, a) + '</b>. How many runs can ' + sig(molA) + ' mol make?', unit: 'runs', ans: ra, tol: tolOf(ra),
        hint: 'Divide the moles by the coefficient: ' + sig(molA) + ' ÷ ' + ca + '.', why: sig(molA) + ' ÷ ' + ca + ' = <b>' + sig(ra) + ' runs</b>' },
      { type: 'num', label: 'Runs with ' + C.fmt(e.comps[b].f) + ':', q: 'Each run uses <b>' + cb + ' mol ' + F(e, b) + '</b>. How many runs can ' + sig(molB) + ' mol make?', unit: 'runs', ans: rb, tol: tolOf(rb),
        hint: 'Divide the moles by the coefficient: ' + sig(molB) + ' ÷ ' + cb + '.', why: sig(molB) + ' ÷ ' + cb + ' = <b>' + sig(rb) + ' runs</b>' },
      { type: 'choice', label: 'Limiting reactant:', q: 'Which reactant runs out first (the <b>limiting reactant</b>)?', cols: 2,
        art: '<div class="art center">' + bars(e, a, b, ra, rb, -1) + '</div>',
        opts: C.opts(F(e, lim), [{ h: F(e, ex), fb: 'That one can run the reaction MORE times, so some of it is left over. It is the excess reactant.' }]),
        hint: 'The one with <b>fewer runs</b> runs out first. Compare ' + sig(ra) + ' and ' + sig(rb) + '. (Not the one with fewer grams!)',
        why: F(e, lim) + ' can only run the reaction <b>' + sig(rl) + '</b> times, so it runs out first. ' + F(e, ex) + ' is the <b>excess</b> reactant.<div class="art center">' + runsPic(e, a, b, p, ra, rb) + '</div>' },
      { type: 'num', label: 'Moles of ' + C.fmt(e.comps[p].f) + ':', q: 'The reaction runs ' + sig(rl) + ' times. Each run makes <b>' + cp + ' mol ' + F(e, p) + '</b>. How many moles of ' + F(e, p) + '?', unit: 'mol', ans: molP, tol: tolOf(molP),
        hint: 'Use the LIMITING reactant’s runs: ' + sig(rl) + ' × ' + cp + '.', fb: function (v) { return Math.abs(v - Math.max(ra, rb) * cp) < tolOf(Math.max(ra, rb) * cp) ? 'That used the excess reactant. The reaction stops when the limiting reactant is gone.' : ''; },
        why: sig(rl) + ' × ' + cp + ' = <b>' + sig(molP) + ' mol</b>' });
    if (useG) steps.push({ type: 'num', label: 'Grams of ' + C.fmt(e.comps[p].f) + ':', q: 'Moles → grams: ' + sig(molP) + ' mol × ' + f2(Mp) + ' g/mol = ?', unit: 'g', ans: gP, tol: Math.max(0.05, gP * 0.025), hint: 'Multiply the moles by the molar mass: ' + sig(molP) + ' × ' + f2(Mp) + '.', why: sig(molP) + ' × ' + f2(Mp) + ' = <b>' + sig(gP) + ' g</b>' });
    var have = useG ? gA + ' g of ' + F(e, a) + '</b> and <b>' + gB + ' g of ' + F(e, b) : sig(molA) + ' mol ' + F(e, a) + '</b> and <b>' + sig(molB) + ' mol ' + F(e, b);
    return {
      intro: '<p class="given-line">' + C.eqHtml(e.str) + '</p><p class="given-line">You mix <b>' + have + '</b>. Which runs out first, and how much <b>' + F(e, p) + '</b> can you make' + (useG ? ' (in grams)' : '') + '?</p>',
      steps: steps,
      done: '<div class="art center">' + runsPic(e, a, b, p, ra, rb) + '</div><div class="art center">' + bars(e, a, b, ra, rb, lim) + '</div><div class="final">Limiting: ' + F(e, lim) + ' → ' + (useG ? sig(gP) + ' g ' : sig(molP) + ' mol ') + F(e, p) + '</div><p class="labnote">Like making sandwiches: you run out of whichever thing makes the <b>fewest</b> sandwiches, even if you have more of it.</p>'
    };
  }
  var MODE_KEY = 'aslcool-chem-stoich', mode = 'mix'; try { mode = localStorage.getItem(MODE_KEY) || 'mix'; } catch (e) {}
  var exN = 0, EX = [function () { return molProb('N2 + H2 -> NH3', 0, 2, 3); }, function () { return ggProb('H2 + O2 -> H2O', 0, 2, 8); }, function () { return pyProb(50, 42.5); }, function () { return thProb(THERMO[0], false); }];
  C.ACT_STOICH = {
    id: 'stoich', title: 'Stoichiometry', icon: '🌉', unit: [10],
    blurb: 'Mole ratios, the grams → moles → moles → grams bridge, percent yield, and endothermic or exothermic.',
    top: '<div class="chips" id="stMode">' + [['mix', 'Mixed'], ['mol', 'Mole to mole'], ['gg', 'Grams to grams'], ['py', 'Percent yield'], ['th', 'Endo or exo'], ['heat', 'Heat (kJ)'], ['lim', '⚡ Limiting reactant']].map(function (m) { return '<button class="chipbtn' + (m[0] === mode ? ' on' : '') + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>',
    example: function () { return EX[exN++ % EX.length](); },
    make: function () { var m = mode === 'mix' ? C.pick(['mol', 'gg', 'gg', 'py', 'th', 'heat']) : mode; return C.tw(m === 'lim' ? limProb() : m === 'heat' ? heatProb() : m === 'mol' ? molProb() : m === 'gg' ? ggProb() : m === 'py' ? (Math.random() < 0.45 ? pyFullProb() : pyProb()) : thProb(), m); },
    accelMake: function () { return limProb(); },
    mount: function (stage) {
      var b = stage.querySelector('#stMode'); if (!b) return;
      b.querySelectorAll('.chipbtn').forEach(function (x) { x.onclick = function () { mode = x.dataset.v; try { localStorage.setItem(MODE_KEY, mode); } catch (e) {} b.querySelectorAll('.chipbtn').forEach(function (y) { y.classList.toggle('on', y === x); }); C.ACT_STOICH.rerun(); }; });
    },
    ref: '<details class="card help"><summary>Cheat sheet: stoichiometry</summary><ul>' +
      '<li>The <b>mole ratio</b> comes from the coefficients in the <b>balanced</b> equation.</li>' +
      '<li>Grams to grams: g A ÷ molar mass A → mol A × (coef B / coef A) → mol B × molar mass B → g B.</li>' +
      '<li>Put what you <b>want</b> on top of the ratio, so the units cancel.</li>' +
      '<li>⚡ <b>Limiting reactant</b>: moles ÷ coefficient = how many runs. Fewest runs = runs out first. Use it to find the product.</li>' +
      '<li><b>Percent yield</b> = actual ÷ theoretical × 100.</li>' +
      '<li><b>Heat</b>: ΔH goes with the coefficients. Use it like a mole ratio: mol × (kJ ÷ coefficient).</li>' +
      '<li><b>Endothermic</b>: takes in heat, feels cold, ΔH +. <b>Exothermic</b>: gives off heat, feels hot, ΔH −.</li></ul></details>'
  };
})();
