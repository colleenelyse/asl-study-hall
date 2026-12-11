/* asl.cool/aphg drills, part 2: Crunch the numbers, Which model?, Explain it.
   Plain ES5. Registered in this order: crunch, which, explain. */
(function () {
  var HG = window.HG = window.HG || {};
  HG.drill = HG.drill || {}; HG.drillOrder = HG.drillOrder || [];

  var st = document.createElement('style');
  st.textContent =
    '.wm-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}' +
    '.wm-grid .choice{flex-direction:column;align-items:stretch;gap:6px;padding:8px 10px}' +
    '.wm-top{display:flex;gap:8px;align-items:center;font-size:16px;font-weight:700;line-height:1.25}' +
    '.wm-th{height:150px;background:#12142a;border-radius:8px;overflow:hidden;display:flex;align-items:center;justify-content:center}' +
    '.wm-th svg{width:100%;height:100%;display:block}' +
    '@media (max-width:620px){.wm-grid{grid-template-columns:1fr}.wm-grid .choice{flex-direction:row;align-items:center;padding:6px 8px}.wm-th{flex:0 0 118px;width:118px;height:86px;order:-1}.wm-top{font-size:15px}}' +
    '.ex-step{margin-top:10px}.ex-lab{font-weight:800;font-size:17px;margin:6px 0 2px}.ex-hint{color:#a4aaca;font-size:14px}' +
    '.ex-step .choices{grid-template-columns:1fr}' +
    '.ex-step .choice{font-size:16px}' +
    '.ex-built{background:#232749;border:1px dashed #353a62;border-radius:12px;padding:10px 12px;margin:10px 0 4px;font-size:16px;line-height:1.5}' +
    '.ex-built:empty{display:none}' +
    '.ex-c{background:rgba(245,197,55,.16);border-bottom:2px solid #f5c537}.ex-b{background:rgba(62,207,142,.14);border-bottom:2px solid #3ecf8e}.ex-e{background:rgba(74,176,245,.14);border-bottom:2px solid #4ab0f5}' +
    '.ex-key{font-size:13px;color:#a4aaca;margin-top:6px}.ex-key span{padding:0 4px;border-radius:4px;margin-right:6px}' +
    '.ex-model{background:#232749;border:2px solid #a685f2;border-radius:12px;padding:12px 14px;margin-top:12px;font-size:16.5px;line-height:1.55}' +
    '.ex-model h4{margin:0 0 6px;color:#a685f2;font-size:16px}' +
    'table.cr-t td:first-child{white-space:nowrap}.cr-v th{text-align:left}.cr-v td{text-align:right}' +
    '@media (max-width:620px){table.cr-t th,table.cr-t td{padding:4px 7px;font-size:14px}}' +
    '.cr-f{background:rgba(255,255,255,.08);border-radius:6px;padding:1px 5px;font-weight:600}';
  document.head.appendChild(st);

  /* ---------- helpers ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function say(h, l) { return HG.ui && HG.ui.sayBtn ? HG.ui.sayBtn(h, l) : ''; }
  // fmt(1234.5, 1) = "1,234.5"; negative numbers get a true minus sign
  function fmt(n, d) {
    d = d || 0;
    var s = Math.abs(n).toFixed(d);
    if (Number(s) === 0) n = 0;
    var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (n < 0 ? '−' : '') + p.join('.');
  }
  function sig(n) { return n === 0 ? '0' : Math.abs(n) >= 1 ? fmt(n, 2) : String(Number(n.toPrecision(2))); }
  function rnd(n, d) { var m = Math.pow(10, d || 0); return Math.round(n * m) / m; }
  function table(head, rows) {
    return '<table class="dt cr-t"><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
  }
  function vtable(rows) { return '<table class="dt cr-t cr-v">' + rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; }
  function F(s) { return '<span class="cr-f">' + s + '</span>'; }
  function distinct(c) { for (var i = 0; i < c.length; i++) for (var j = i + 1; j < c.length; j++) if (c[i] === c[j]) return false; return true; }

  /* ======================================================================
     1. CRUNCH THE NUMBERS
     Each generator returns { q, c: [right, wrong x3], w: [why x4], cx: {k, data} } or null (retry).
     ====================================================================== */
  var GEN = [];
  function gen(u, t, k, f) { GEN.push({ u: u, t: t, k: k, f: f }); }

  // births / deaths / population (shared by CBR and CDR)
  function rateItem(kind) {
    var P = ri(20, 600) * 100000, B = Math.round(P * ri(80, 450) / 10000 / 10) * 10, D = Math.round(P * ri(50, 150) / 10000 / 10) * 10;
    var cbr = rnd(B / P * 1000, 1), cdr = rnd(D / P * 1000, 1);
    var isB = kind === 'cbr', N = isB ? B : D, name = isB ? 'crude birth rate (CBR)' : 'crude death rate (CDR)', other = isB ? 'deaths' : 'births', what = isB ? 'births' : 'deaths';
    var right = isB ? cbr : cdr, oth = isB ? cdr : cbr;
    var per100 = rnd(N / P * 100, 1), flip = rnd(P / N, 1);
    var c = [fmt(right, 1) + ' per 1,000', fmt(per100, 1) + ' per 1,000', fmt(flip, 1) + ' per 1,000', fmt(oth, 1) + ' per 1,000'];
    var formula = (isB ? 'CBR' : 'CDR') + ' = ' + what + ' ÷ population × 1,000 = ' + fmt(N) + ' ÷ ' + fmt(P) + ' × 1,000 ≈ ' + fmt(right, 1) + ' per 1,000 people (rounded to one decimal place).';
    return {
      q: 'Country A has a population of <b>' + fmt(P) + '</b>. Last year it had <b>' + fmt(B) + '</b> births and <b>' + fmt(D) + '</b> deaths. What is its ' + name + '? Round to one decimal place.',
      c: c,
      w: [F(formula),
        'You multiplied by 100, which gives a percent. Crude rates are per 1,000 people, so multiply by 1,000. ' + F(formula),
        'You flipped the fraction (population ÷ ' + what + '). Put ' + what + ' on top. ' + F(formula),
        'You used the ' + other + ', so that is the ' + (isB ? 'crude death rate' : 'crude birth rate') + '. The ' + name + ' uses ' + what + '. ' + F(formula)],
      cx: { k: kind, P: P, B: B, D: D }
    };
  }
  gen(2, '2.4', 'cbr', function () { return rateItem('cbr'); });
  gen(2, '2.4', 'cdr', function () { return rateItem('cdr'); });

  gen(2, '2.4', 'nir', function () {
    var neg = Math.random() < 0.25, b10, d10;
    if (neg) { b10 = ri(65, 95); d10 = ri(100, 130); } else { b10 = ri(90, 450); d10 = ri(40, 140); if (b10 - d10 < 10) return null; }
    var nir = (b10 - d10) / 100, cbr = b10 / 10, cdr = d10 / 10;
    var formula = 'NIR = (CBR − CDR) ÷ 10 = (' + fmt(cbr, 1) + ' − ' + fmt(cdr, 1) + ') ÷ 10 = ' + fmt(nir, 2) + '%.';
    return {
      q: 'Country B has a CBR of <b>' + fmt(cbr, 1) + '</b> and a CDR of <b>' + fmt(cdr, 1) + '</b> (both per 1,000 people). What is its rate of natural increase (NIR) as a percent?',
      c: [fmt(nir, 2) + '%', fmt((b10 - d10) / 10, 1) + '%', fmt((b10 + d10) / 100, 2) + '%', fmt((b10 - d10) / 1000, 3) + '%'],
      w: [F(formula) + (neg ? ' It is negative because deaths outnumber births, so the population shrinks without immigration.' : ''),
        'You forgot to divide by 10. CBR and CDR are per 1,000, and a percent is per 100, so divide by 10. ' + F(formula),
        'You added the rates. Natural increase is births MINUS deaths. ' + F(formula),
        'You divided by 100. Going from “per 1,000” to “per 100” (a percent) means dividing by 10. ' + F(formula)],
      cx: { k: 'nir', b10: b10, d10: d10 }
    };
  });

  gen(2, '2.4', 'double', function () {
    var diff = ri(5, 35), cdr = ri(5, 12), cbr = cdr + diff, nir = diff / 10, dt = Math.round(70 / nir);
    var formula = 'NIR = (' + cbr + ' − ' + cdr + ') ÷ 10 = ' + fmt(nir, 1) + '%. Doubling time ≈ 70 ÷ NIR = 70 ÷ ' + fmt(nir, 1) + ' ≈ ' + dt + ' years.';
    return {
      q: 'Country C has a CBR of <b>' + cbr + '</b> and a CDR of <b>' + cdr + '</b> per 1,000 people. Use the rule of 70 to find about how long its population will take to double. Round to the nearest whole year.',
      c: ['About ' + dt + ' years', 'About ' + fmt(70 / diff, 1) + ' years', 'About ' + Math.round(70 * nir) + ' years', 'About ' + Math.round(70 / (cbr / 10)) + ' years'],
      w: [F(formula),
        'You divided 70 by ' + diff + ', the difference per 1,000. First turn it into a percent (÷ 10). ' + F(formula),
        'You multiplied 70 by the NIR. The rule of 70 divides: the faster the growth, the SHORTER the doubling time. ' + F(formula),
        'You used only the CBR and left out deaths. Growth is births minus deaths. ' + F(formula)],
      cx: { k: 'double', cbr: cbr, cdr: cdr }
    };
  });

  function densData() {
    var P = ri(4, 150) * 1000000 + ri(0, 9) * 100000, A = ri(30, 1500) * 1000, Ar = Math.round(A * ri(4, 45) / 100 / 100) * 100, Fm = Math.round(P * ri(4, 60) / 100 / 1000) * 1000;
    return { P: P, A: A, Ar: Ar, Fm: Fm, ar: Math.round(P / A), ph: Math.round(P / Ar), ag: Math.round(Fm / Ar) };
  }
  function densTable(d) { return vtable([['Population', fmt(d.P)], ['Total land area', fmt(d.A) + ' km²'], ['Arable (farmable) land', fmt(d.Ar) + ' km²'], ['Farmers', fmt(d.Fm)]]); }
  var DF = {
    ar: function (d) { return 'Arithmetic density = population ÷ total land = ' + fmt(d.P) + ' ÷ ' + fmt(d.A) + ' ≈ ' + fmt(d.ar) + ' people per km².'; },
    ph: function (d) { return 'Physiological density = population ÷ arable land = ' + fmt(d.P) + ' ÷ ' + fmt(d.Ar) + ' ≈ ' + fmt(d.ph) + ' people per km² of farmland.'; },
    ag: function (d) { return 'Agricultural density = farmers ÷ arable land = ' + fmt(d.Fm) + ' ÷ ' + fmt(d.Ar) + ' ≈ ' + fmt(d.ag) + ' farmers per km² of farmland.'; }
  };
  gen(2, '2.1', 'arith', function () {
    var d = densData(); if (d.ag < 2) return null;
    var u = ' people per km²';
    return {
      q: 'Use the table for Country D. What is its <b>arithmetic density</b>? Round to the nearest whole number.' + densTable(d),
      c: [fmt(d.ar) + u, fmt(d.ph) + u, fmt(d.ag) + u, sig(d.A / d.P) + u],
      w: [F(DF.ar(d)) + ' It treats all land the same, even deserts and mountains.',
        'That used only arable land, so it is the physiological density. Arithmetic density uses ALL the land. ' + F(DF.ar(d)),
        'That is farmers ÷ arable land, the agricultural density. Arithmetic density is everyone ÷ all the land. ' + F(DF.ar(d)),
        'You flipped it (land ÷ people). Density puts people on top. ' + F(DF.ar(d))],
      cx: { k: 'arith', d: d }
    };
  });
  gen(2, '2.1', 'phys', function () {
    var d = densData(); if (d.ag < 2) return null;
    var u = ' people per km²';
    return {
      q: 'Use the table for Country E. What is its <b>physiological density</b>? Round to the nearest whole number.' + densTable(d),
      c: [fmt(d.ph) + u, fmt(d.ar) + u, fmt(d.ag) + u, sig(d.Ar / d.P) + u],
      w: [F(DF.ph(d)) + ' A high physiological density means a lot of pressure on the farmland.',
        'You used the total land area, so that is the arithmetic density. Physiological density uses only arable land. ' + F(DF.ph(d)),
        'You used only the farmers, so that is the agricultural density. Physiological density counts everyone. ' + F(DF.ph(d)),
        'You flipped it (arable land ÷ people). Density puts people on top. ' + F(DF.ph(d))],
      cx: { k: 'phys', d: d }
    };
  });
  gen(2, '2.1', 'agri', function () {
    var d = densData(), fa = Math.round(d.Fm / d.A); if (d.ag < 2) return null;
    return {
      q: 'Use the table for Country F. What is its <b>agricultural density</b>? Round to the nearest whole number.' + densTable(d),
      c: [fmt(d.ag) + ' farmers per km²', fmt(d.ph) + ' farmers per km²', fmt(fa) + ' farmers per km²', fmt(d.ar) + ' farmers per km²'],
      w: [F(DF.ag(d)) + ' A low agricultural density usually means more machines and fewer farmers, as in richer countries.',
        'You divided the whole population by arable land. That is the physiological density. Agricultural density counts only farmers. ' + F(DF.ag(d)),
        'You divided farmers by the TOTAL land. Agricultural density uses arable land only. ' + F(DF.ag(d)),
        'That is population ÷ total land, the arithmetic density. ' + F(DF.ag(d))],
      cx: { k: 'agri', d: d }
    };
  });

  function ageData() {
    var y = ri(12, 45), o = ri(4, 28); if (y + o > 55) return null;
    var T = ri(5, 120) * 1000000, Y = Math.round(T * y / 100 / 10000) * 10000, O = Math.round(T * o / 100 / 10000) * 10000, W = T - Y - O;
    return { Y: Y, W: W, O: O, T: T };
  }
  function ageTable(a) { return vtable([['Ages 0–14', fmt(a.Y)], ['Ages 15–64', fmt(a.W)], ['Ages 65 and over', fmt(a.O)], ['Total', fmt(a.T)]]); }
  gen(2, '2.3', 'dep', function () {
    var a = ageData(); if (!a) return null;
    var dr = Math.round((a.Y + a.O) / a.W * 100);
    var formula = 'Dependency ratio = (ages 0–14 + ages 65+) ÷ ages 15–64 × 100 = (' + fmt(a.Y) + ' + ' + fmt(a.O) + ') ÷ ' + fmt(a.W) + ' × 100 ≈ ' + dr + '.';
    return {
      q: 'Use the table for Country G. What is its <b>dependency ratio</b> (dependents per 100 working-age people)? Round to the nearest whole number.' + ageTable(a),
      c: [String(dr), String(Math.round(a.Y / a.W * 100)), String(Math.round((a.Y + a.O) / a.T * 100)), String(Math.round(a.W / (a.Y + a.O) * 100))],
      w: [F(formula) + ' So about ' + dr + ' children and older adults for every 100 people of working age.',
        'You counted only the children. Dependents are BOTH ages 0–14 and 65+. ' + F(formula),
        'You divided by the total population. The ratio compares dependents to working-age people (15–64) only. ' + F(formula),
        'You flipped the ratio (workers ÷ dependents). Dependents go on top. ' + F(formula)],
      cx: { k: 'dep', a: a }
    };
  });
  gen(2, '2.9', 'old', function () {
    var a = ageData(); if (!a || a.O / a.T < 0.05) return null;
    var p = rnd(a.O / a.T * 100, 1);
    var formula = 'Percent 65+ = ages 65+ ÷ total × 100 = ' + fmt(a.O) + ' ÷ ' + fmt(a.T) + ' × 100 ≈ ' + fmt(p, 1) + '%.';
    return {
      q: 'Use the table for Country H. What percent of its population is <b>65 or older</b>? Round to one decimal place.' + ageTable(a),
      c: [fmt(p, 1) + '%', fmt(a.O / a.W * 100, 1) + '%', fmt((a.Y + a.O) / a.T * 100, 1) + '%', fmt(a.O / (a.Y + a.W) * 100, 1) + '%'],
      w: [F(formula),
        'You divided by the working-age group (15–64). That is the old-age dependency ratio, not the share of the whole population. ' + F(formula),
        'You added the children too. The question asks only about people 65 and over. ' + F(formula),
        'You left the 65+ group out of the bottom. A percent of the population divides by the TOTAL. ' + F(formula)],
      cx: { k: 'old', a: a }
    };
  });

  gen(2, '2.3', 'sex', function () {
    var Fe = ri(200, 6000) * 1000, M = Math.round(Fe * ri(850, 1200) / 1000 / 1000) * 1000;
    if (Math.abs(M - Fe) / Fe < 0.02) return null;
    var sr = rnd(M / Fe * 100, 1);
    var formula = 'Sex ratio = males ÷ females × 100 = ' + fmt(M) + ' ÷ ' + fmt(Fe) + ' × 100 ≈ ' + fmt(sr, 1) + ' males per 100 females.';
    return {
      q: 'Region J has <b>' + fmt(M) + '</b> males and <b>' + fmt(Fe) + '</b> females. What is its sex ratio (males per 100 females)? Round to one decimal place.',
      c: [fmt(sr, 1), fmt(Fe / M * 100, 1), fmt(M / (M + Fe) * 100, 1), fmt((M - Fe) / Fe * 100, 1)],
      w: [F(formula) + (sr > 100 ? ' Above 100 means more males than females.' : ' Below 100 means more females than males.'),
        'You flipped it (females ÷ males). The sex ratio puts males on top. ' + F(formula),
        'That is the percent of everyone who is male (males ÷ total). The sex ratio compares males to females only. ' + F(formula),
        'That is how many MORE (or fewer) males there are per 100 females. The ratio itself is males ÷ females × 100. ' + F(formula)],
      cx: { k: 'sex', M: M, Fe: Fe }
    };
  });

  gen(2, '2.4', 'tfr', function () {
    var L = ['A', 'B', 'C', 'D'], below = Math.random() < 0.6, odd = ri(0, 3), v = [];
    for (var i = 0; i < 4; i++) v.push(i === odd ? (below ? ri(9, 19) / 10 : ri(23, 65) / 10) : (below ? ri(23, 65) / 10 : ri(9, 19) / 10));
    var q = below ? 'Which country’s population is most likely to <b>shrink over the long run</b> if its TFR stays the same and there is no immigration?' :
      'Which country is the only one <b>above replacement level</b>, so its population will keep growing from natural increase over the long run?';
    var c = [], w = [];
    var order = [odd].concat([0, 1, 2, 3].filter(function (x) { return x !== odd; }));
    order.forEach(function (i, n) {
      c.push('Country ' + L[i] + ' (TFR ' + fmt(v[i], 1) + ')');
      if (n === 0) w.push('Replacement level is about 2.1 children per woman. Country ' + L[i] + '’s TFR of ' + fmt(v[i], 1) + (below ? ' is BELOW 2.1, so each generation is smaller than the one before.' : ' is ABOVE 2.1, so each generation is bigger than the one before.') + ' The other three are on the other side of 2.1.');
      else w.push('Country ' + L[i] + '’s TFR of ' + fmt(v[i], 1) + ' is ' + (v[i] > 2.1 ? 'above' : 'below') + ' replacement (about 2.1), so it will ' + (v[i] > 2.1 ? 'keep growing' : 'eventually shrink') + '. Look for the one country on the other side of 2.1: Country ' + L[odd] + ' (' + fmt(v[odd], 1) + ').');
    });
    return {
      q: q + table(['Country', 'A', 'B', 'C', 'D'], [['Total fertility rate'].concat(v.map(function (x) { return fmt(x, 1); }))]),
      c: c, w: w, cx: { k: 'tfr', v: v, below: below }
    };
  });

  gen(6, '6.4', 'rank', function () {
    var P1 = ri(20, 150) * 100000, n = ri(2, 6), r = Math.round(P1 / n / 1000) * 1000;
    var ord = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'][n];
    var formula = 'Population of the nth city = largest city ÷ n = ' + fmt(P1) + ' ÷ ' + n + ' ≈ ' + fmt(r) + ' (rounded to the nearest thousand).';
    return {
      q: 'Country K follows the <b>rank-size rule</b>. Its largest city has <b>' + fmt(P1) + '</b> people. About how many people live in its <b>' + ord + '-largest</b> city?',
      c: ['About ' + fmt(r), 'About ' + fmt(P1 * n), 'About ' + fmt(Math.round(P1 / (n * n) / 1000) * 1000), 'About ' + fmt(Math.round(P1 / (n - 1) / 1000) * 1000)],
      w: [F(formula),
        'You multiplied. Smaller-ranked cities are SMALLER, so divide by the rank. ' + F(formula),
        'You divided by n². Squaring belongs to the gravity model (distance²), not rank-size. ' + F(formula),
        'You divided by ' + (n - 1) + ' instead of ' + n + '. The 2nd city is ½ the largest, the 3rd is ⅓, so divide by the rank itself. ' + F(formula)],
      cx: { k: 'rank', P1: P1, n: n }
    };
  });

  gen(6, '6.4', 'primate', function () {
    var kind = pick(['primate', 'rank', 'flat']), P1 = ri(30, 160) * 100000, P2, P3;
    if (kind === 'primate') { P2 = Math.round(P1 / (ri(30, 70) / 10) / 1000) * 1000; P3 = Math.round(P2 * ri(60, 90) / 100 / 1000) * 1000; }
    else if (kind === 'rank') { P2 = Math.round(P1 / 2 * ri(96, 104) / 100 / 1000) * 1000; P3 = Math.round(P1 / 3 * ri(96, 104) / 100 / 1000) * 1000; }
    else { P2 = Math.round(P1 * ri(75, 92) / 100 / 1000) * 1000; P3 = Math.round(P2 * ri(75, 95) / 100 / 1000) * 1000; }
    var r12 = rnd(P1 / P2, 1), r13 = rnd(P1 / P3, 1);
    var S = {
      primate: 'Primate city pattern: the largest city is more than twice the size of the next largest',
      rank: 'Rank-size pattern: the 2nd city is about ½ and the 3rd about ⅓ the size of the largest',
      flat: 'Neither: the top cities are close in size, with no single dominant city',
      cap: 'Neither: a city must have over 10 million people to be a primate city'
    };
    var calc = 'City 1 ÷ City 2 = ' + fmt(P1) + ' ÷ ' + fmt(P2) + ' ≈ ' + fmt(r12, 1) + '; City 1 ÷ City 3 ≈ ' + fmt(r13, 1) + '.';
    var verdict = { primate: 'The largest city is about ' + fmt(r12, 1) + ' times the 2nd, far more than twice, so it is a primate city.', rank: 'The 2nd city is about ½ and the 3rd about ⅓ of the largest, which fits the rank-size rule.', flat: 'The largest city is only about ' + fmt(r12, 1) + ' times the 2nd, so no city dominates.' }[kind];
    var keys = [kind].concat(['primate', 'rank', 'flat'].filter(function (x) { return x !== kind; })).concat(['cap']);
    var wy = {
      primate: 'For a primate city, the largest must be MORE than twice the 2nd. Here ' + F(calc) + ' ' + verdict,
      rank: 'Rank-size needs the 2nd city ≈ ½ and the 3rd ≈ ⅓ of the largest (ratios near 2 and 3). Here ' + F(calc) + ' ' + verdict,
      flat: 'Here the largest city is ' + fmt(r12, 1) + ' times the 2nd, so it is not “close in size.” ' + F(calc) + ' ' + verdict,
      cap: 'There is no size cutoff. A primate city is about how much bigger the largest city is than the NEXT one, not a set number of people. ' + F(calc) + ' ' + verdict
    };
    return {
      q: 'The table shows the three largest cities in Country L. Which pattern does it show?' + table(['City 1', 'City 2', 'City 3'], [[fmt(P1), fmt(P2), fmt(P3)]]) + '',
      c: keys.map(function (k) { return S[k]; }),
      w: keys.map(function (k, i) { return i === 0 ? F(calc) + ' ' + verdict : wy[k]; }),
      cx: { k: 'primate', P1: P1, P2: P2, P3: P3, kind: kind }
    };
  });

  gen(6, '', 'gravity', function () {
    var pairs = [], i, tries = 0, best;
    function score(p) { return p.a * p.b / Math.pow(p.d / 100, 2); }
    do {
      pairs = [];
      for (i = 0; i < 4; i++) pairs.push({ a: ri(3, 90) / 10, b: ri(3, 90) / 10, d: ri(5, 90) * 10 });
      var s = pairs.map(score), sorted = s.slice().sort(function (x, y) { return y - x; });
      best = s.indexOf(sorted[0]);
      var prod = pairs.map(function (p) { return p.a * p.b; }), dd = pairs.map(function (p) { return p.a * p.b / p.d; });
      var good = sorted[0] > sorted[1] * 1.15 && prod.indexOf(Math.max.apply(null, prod)) !== best;
      var nice = good && dd.indexOf(Math.max.apply(null, dd)) !== best;
      tries++;
    } while (!(nice || (good && tries > 150) || tries > 400));
    if (!good) return null;
    var names = ['A and B', 'C and D', 'E and F', 'G and H'];
    function line(p) { return fmt(p.a, 1) + ' × ' + fmt(p.b, 1) + ' ÷ ' + fmt(p.d / 100, 2) + '² ≈ ' + fmt(score(p), 2); }
    var order = [best].concat([0, 1, 2, 3].filter(function (x) { return x !== best; }));
    var bestLine = names[best] + ': ' + line(pairs[best]);
    return {
      q: 'Using the gravity model, which pair of cities will most likely have the <b>most interaction</b> (trips, calls, trade)? Interaction ≈ population 1 × population 2 ÷ distance².' +
        table(['Pair', 'City 1 pop. (millions)', 'City 2 pop. (millions)', 'Miles apart'], pairs.map(function (p, j) { return [names[j].replace(' and ', '–'), fmt(p.a, 1), fmt(p.b, 1), fmt(p.d)]; })) +
        '<span class="small">Tip: measure distance in hundreds of miles (120 miles = 1.2) to keep the numbers small.</span>',
      c: order.map(function (j) { return 'Cities ' + names[j]; }),
      w: order.map(function (j, n) {
        if (n === 0) return 'It has the highest score. ' + F(bestLine) + ' (distance in hundreds of miles). Bigger populations pull together; distance squared pushes apart.';
        var p = pairs[j], prod = pairs.map(function (q) { return q.a * q.b; }), close = pairs.map(function (q) { return q.d; });
        var extra = prod[j] === Math.max.apply(null, prod) ? ' It has the biggest populations, but it is far apart, and distance is SQUARED.' :
          close[j] === Math.min.apply(null, close) ? ' It is the closest pair, but its populations are small.' : '';
        return 'Its score is lower. ' + F(names[j] + ': ' + line(p)) + ' vs. ' + F(bestLine) + '.' + extra;
      }),
      cx: { k: 'gravity', pairs: pairs }
    };
  });

  gen(6, '6.9', 'change', function () {
    var X = ri(1500, 9000), Y = Math.round(X * ri(60, 180) / 100);
    if (Math.abs(Y - X) / X < 0.03) return null;
    var p = rnd((Y - X) / X * 100, 1), sg = function (v) { return (v > 0 ? '+' : '') + fmt(v, 1) + '%'; };
    var formula = 'Percent change = (new − old) ÷ old × 100 = (' + fmt(Y) + ' − ' + fmt(X) + ') ÷ ' + fmt(X) + ' × 100 ≈ ' + sg(p) + '.';
    return {
      q: 'A census tract had <b>' + fmt(X) + '</b> people in 2010 and <b>' + fmt(Y) + '</b> people in 2020. What was the percent change? Round to one decimal place.',
      c: [sg(p), sg(rnd((Y - X) / Y * 100, 1)), sg(-p), fmt(rnd(Y / X * 100, 1), 1) + '%'],
      w: [F(formula) + (p > 0 ? ' The tract grew.' : ' The tract lost people.'),
        'You divided by the NEW number. Percent change always divides by the starting (old) number. ' + F(formula),
        'You got the direction backward. ' + (p > 0 ? 'The population went UP, so the change is positive.' : 'The population went DOWN, so the change is negative.') + ' ' + F(formula),
        'That is 2020 as a percent OF 2010. You still need to subtract 100% to get the change. ' + F(formula)],
      cx: { k: 'change', X: X, Y: Y }
    };
  });

  gen(7, '7.3', 'gni', function () {
    var G = ri(5, 4000), Pm = ri(2, 330), pc = G / Pm * 1000;
    if (pc < 700 || pc > 90000) return null;
    var r = Math.round(pc / 10) * 10;
    var formula = 'GNI per capita = GNI ÷ population = $' + fmt(G) + ' billion ÷ ' + fmt(Pm) + ' million = $' + fmt(G) + ',000,000,000 ÷ ' + fmt(Pm) + ',000,000 ≈ $' + fmt(r) + ' per person (rounded to the nearest $10).';
    return {
      q: 'Country M has a gross national income (GNI) of <b>$' + fmt(G) + ' billion</b> and a population of <b>' + fmt(Pm) + ' million</b>. What is its GNI per capita? Round to the nearest $10.',
      c: ['$' + fmt(r), '$' + fmt(G / Pm, 2), '$' + fmt(Math.round(Pm / G * 1000)), '$' + fmt(Math.round(G / Pm * 1000000 / 1000) * 1000)],
      w: [F(formula),
        'You divided billions by millions without fixing the units. A billion is 1,000 millions, so multiply by 1,000. ' + F(formula),
        'You flipped it (population ÷ GNI). Per capita means money ÷ people. ' + F(formula),
        'You multiplied by a million instead of a thousand. Billions ÷ millions = thousands. ' + F(formula)],
      cx: { k: 'gni', G: G, Pm: Pm }
    };
  });

  gen(7, '7.3', 'hdi', function () {
    var L = ['N', 'P', 'R', 'S'], rows = [], i, kind = pick(['most', 'least', 'gii']);
    for (i = 0; i < 4; i++) {
      var h = ri(400, 950) / 1000, g = Math.min(0.68, Math.max(0.03, rnd(0.78 - 0.75 * h + ri(-6, 6) / 100, 3)));
      var inc = Math.round(Math.max(800, Math.exp(6 + 6 * h + ri(-40, 40) / 100)) / 100) * 100;
      rows.push({ n: L[i], h: h, g: g, inc: inc });
    }
    var hs = rows.map(function (r) { return r.h; }), gs = rows.map(function (r) { return r.g; });
    var hmax = Math.max.apply(null, hs), hmin = Math.min.apply(null, hs), gmin = Math.min.apply(null, gs), gmax = Math.max.apply(null, gs);
    var ans;
    if (kind === 'most') ans = hs.indexOf(hmax); else if (kind === 'least') ans = hs.indexOf(hmin); else ans = gs.indexOf(gmin);
    // values must be unique so there is one right answer
    var uh = hs.filter(function (v, j) { return hs.indexOf(v) === j; }).length === 4, ug = gs.filter(function (v, j) { return gs.indexOf(v) === j; }).length === 4;
    if (!uh || !ug) return null;
    // the twist: in "most", give a different country the highest income; in "gii", make the highest-HDI country not the lowest GII
    if (kind === 'most') { var h2 = hs.slice().sort(function (p, q) { return q - p; })[1], o = hs.indexOf(h2), mx = Math.max.apply(null, rows.map(function (r) { return r.inc; })); rows[o].inc = Math.round(mx * 1.12 / 100) * 100; }
    if (kind === 'gii' && hs.indexOf(hmax) === ans) return null;
    var Q = { most: 'Which country is the <b>most developed</b> according to the Human Development Index?', least: 'Which country is the <b>least developed</b> according to the Human Development Index?', gii: 'Which country has the <b>most gender equality</b>?' }[kind];
    var order = [ans].concat([0, 1, 2, 3].filter(function (x) { return x !== ans; }));
    var incMax = Math.max.apply(null, rows.map(function (r) { return r.inc; }));
    return {
      q: Q + ' HDI runs from 0 to 1 (higher = more developed). GII runs from 0 to 1 (higher = MORE inequality).' +
        table(['Country', 'HDI', 'GII', 'GNI per capita (PPP)'], rows.map(function (r) { return [r.n, r.h.toFixed(3), r.g.toFixed(3), '$' + fmt(r.inc)]; })),
      c: order.map(function (j) { return 'Country ' + rows[j].n; }),
      w: order.map(function (j, n) {
        var r = rows[j], a = rows[ans];
        if (n === 0) return kind === 'gii' ? 'Country ' + r.n + ' has the LOWEST GII (' + r.g.toFixed(3) + '). For GII, lower means more equal.' :
          'Country ' + r.n + ' has the ' + (kind === 'most' ? 'highest' : 'lowest') + ' HDI (' + r.h.toFixed(3) + '). HDI combines health (life expectancy), education, and income.';
        if (kind === 'gii') return (r.g === gmax ? 'This is the HIGHEST GII. GII is backward from HDI: higher means LESS equal. ' : r.h === hmax ? 'This has the highest HDI, but the question is about GII, not HDI. ' : '') + 'Its GII is ' + r.g.toFixed(3) + ', higher than Country ' + a.n + '’s ' + a.g.toFixed(3) + '. Lowest GII = most equal.';
        if (kind === 'most') return (r.inc === incMax ? 'This has the highest income, but HDI also counts health and education. ' : '') + 'Its HDI is ' + r.h.toFixed(3) + ', lower than Country ' + a.n + '’s ' + a.h.toFixed(3) + '.';
        return 'Its HDI is ' + r.h.toFixed(3) + ', higher than Country ' + a.n + '’s ' + a.h.toFixed(3) + '. The least developed has the LOWEST HDI.' + (r.g === gmax ? ' (Its GII is the highest, but the question asks about HDI.)' : '');
      }),
      cx: { k: 'hdi', rows: rows, kind: kind }
    };
  });

  gen(7, '7.2', 'sector', function () {
    var p = ri(3, 60), s = ri(10, 35); if (p + s > 90) return null;
    var T = ri(2, 60) * 100000, Pj = Math.round(T * p / 100 / 1000) * 1000, Sj = Math.round(T * s / 100 / 1000) * 1000, Tj = T - Pj - Sj;
    var ask = pick(['primary', 'tertiary']), x = ask === 'primary' ? Pj : Tj, oth = ask === 'primary' ? Tj : Pj;
    var pct = Math.round(x / T * 100);
    var formula = 'Share = ' + ask + ' jobs ÷ all jobs × 100 = ' + fmt(x) + ' ÷ ' + fmt(T) + ' × 100 ≈ ' + pct + '%.';
    var c = [pct + '%', Math.round(x / (T - x) * 100) + '%', Math.round(oth / T * 100) + '%', (100 - pct) + '%'];
    return {
      q: 'The table shows jobs in Country T. What percent of all jobs are in the <b>' + ask + ' sector</b>? Round to the nearest whole percent.' +
        vtable([['Primary (farming, mining)', fmt(Pj)], ['Secondary (factories)', fmt(Sj)], ['Tertiary (services)', fmt(Tj)]]),
      c: c,
      w: [F(formula) + (ask === 'primary' ? (pct >= 30 ? ' A big primary share usually means a less developed economy.' : ' A small primary share is typical of more developed economies.') : (pct >= 60 ? ' A big tertiary share is typical of more developed economies.' : ' A smaller tertiary share is typical of less developed economies.')),
        'You divided by the OTHER two sectors instead of all jobs. A share divides by the total. ' + F(formula),
        'That is the ' + (ask === 'primary' ? 'tertiary' : 'primary') + ' sector’s share. Check which sector the question asks about. ' + F(formula),
        'That is the share of all the OTHER jobs (100% minus the answer). ' + F(formula)],
      cx: { k: 'sector', Pj: Pj, Sj: Sj, Tj: Tj, ask: ask }
    };
  });

  gen(1, '1.1', 'scale', function () {
    var S = pick([10000, 20000, 24000, 25000, 50000, 100000, 250000]), m = ri(2, 24) / 2, km = m * S / 100000;
    function k(v) { return fmt(v, v < 1 ? 3 : v < 10 ? 2 : 1).replace(/\.?0+$/, '') + ' km'; }
    var formula = m + ' cm × ' + fmt(S) + ' = ' + fmt(m * S) + ' cm on the ground. 1 km = 100,000 cm, so ' + fmt(m * S) + ' ÷ 100,000 = ' + k(km) + '.';
    return {
      q: 'A map has a scale of <b>1:' + fmt(S) + '</b>. Two towns are <b>' + m + ' cm</b> apart on the map. How far apart are they on the ground?',
      c: [k(km), k(km * 10), k(km / 10), k(km * 100)],
      w: ['A scale of 1:' + fmt(S) + ' means 1 cm on the map = ' + fmt(S) + ' cm on the ground. ' + F(formula),
        'Off by a factor of 10. There are 100,000 cm in a kilometer (100 cm in a meter × 1,000 m in a km). ' + F(formula),
        'Off by a factor of 10 the other way. Check the conversion: 1 km = 100,000 cm. ' + F(formula),
        'You divided by 1,000 instead of 100,000. That turns cm into tens of meters, not km. ' + F(formula)],
      cx: { k: 'scale', S: S, m: m }
    };
  });

  gen(1, '1.4', 'decay', function () {
    var k = ri(2, 5), d1 = ri(2, 12) * 5, far = Math.random() < 0.6, a = far ? d1 : d1 * k, b = far ? d1 * k : d1;
    var k2 = k * k;
    var c = far ? ['1/' + k2 + ' as much', '1/' + k + ' as much', k2 + ' times as much', 'The same, because the populations did not change'] :
      [k2 + ' times as much', k + ' times as much', '1/' + k2 + ' as much', 'The same, because the populations did not change'];
    var formula = 'Interaction ∝ P₁ × P₂ ÷ d². Distance is ' + (far ? k + ' times bigger' : '1/' + k + ' as big') + ', so d² is ' + (far ? k2 + ' times bigger' : '1/' + k2 + ' as big') + ', and interaction is ' + c[0].toLowerCase() + '.';
    return {
      q: 'Two towns are <b>' + a + ' miles</b> apart by road. ' + (far ? 'A bridge closes, and the shortest route becomes <b>' + b + ' miles</b>.' : 'A new highway shortens the route to <b>' + b + ' miles</b>.') + ' Using the gravity model (interaction ∝ population × population ÷ distance²), how does their interaction change if their populations stay the same?',
      c: c,
      w: [F(formula) + ' That is distance decay: interaction drops quickly as distance grows.',
        'You forgot to square the distance. In the gravity model, distance is squared. ' + F(formula),
        'Backward. ' + (far ? 'Farther apart means LESS interaction, not more.' : 'Closer together means MORE interaction, not less.') + ' ' + F(formula),
        'The populations stayed the same, but the distance changed, and distance matters too. ' + F(formula)],
      cx: { k: 'decay', kk: k, far: far, a: a, b: b }
    };
  });

  function crunchItem(g) {
    for (var t = 0; t < 60; t++) {
      var x = g.f();
      if (!x || !distinct(x.c)) continue;
      return { u: g.u, t: g.t || undefined, q: x.q, cx: x.cx, skill: 'crunch-' + g.k,
        ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) };
    }
    return null;
  }
  function uOpen(k) { return !window.ASLF || window.ASLF.show('u' + k); }  // 2026-12-11 Teacher Portal: all-units drills skip closed units
  function genList(u) { return GEN.filter(function (g) { return u ? g.u === u : uOpen(g.u); }); }

  HG.drill.crunch = {
    name: 'Crunch the numbers', icon: '🧮', blurb: 'Population, city, and development math with fresh numbers every time. The wrong answers are the real mistakes.',
    make: function (u, n) {
      var list = genList(u), out = [], deck = [];
      if (!list.length) return [];
      while (out.length < n) {
        if (!deck.length) deck = shuffle(list);
        var it = crunchItem(deck.pop()); if (it) out.push(it);
      }
      return out;
    },
    count: function (u) { return genList(u).length; },
    _gens: GEN, _item: crunchItem
  };
  HG.drillOrder.push('crunch');

  /* ======================================================================
     2. WHICH MODEL?
     [unit, topic, scenario, right id, [3 near-miss ids], [why right, why d1, why d2, why d3]]
     ====================================================================== */
  var WM = [
    // Unit 1
    [1, '1.2', 'A news site shades each U.S. state darker where median household income is higher.', 'map-types', ['map-scale', 'regions', 'scales-analysis'],
      ['Shading areas by a rate or average is a choropleth map, one of the thematic map types.', 'Map scale is about how zoomed in a map is, not how data are shown.', 'Regions group places by shared traits; this map shows a value for every state.', 'Scales of analysis compare patterns at different levels; this is one map at one level.']],
    [1, '1.1', 'On a classroom wall map, Greenland looks about as big as Africa, even though Africa is about 14 times larger.', 'projections', ['map-scale', 'map-types', 'time-space'],
      ['Every flat map distorts the round Earth. The Mercator projection stretches areas near the poles.', 'Scale is how much a map is zoomed in; it does not stretch one place more than another.', 'Thematic map types show data; this is a size distortion.', 'Time-space compression is about travel time, not map shapes.']],
    [1, '1.4', 'Most customers of a small-town bakery live within a few miles. Very few come from 30 miles away.', 'distance-decay', ['time-space', 'gravity-model', 'regions'],
      ['Distance decay: interaction falls as distance grows.', 'Time-space compression is about places feeling closer because of technology; here, distance still keeps people away.', 'The gravity model compares two places by population AND distance; this is just one store and distance.', 'A region is an area with something in common; the key idea here is fewer visits with more distance.']],
    [1, '1.4', 'In 1850, a letter from New York to London took about two weeks. Today, a video call connects them instantly.', 'time-space', ['distance-decay', 'map-scale', 'diffusion-types'],
      ['Time-space compression: technology shrinks the time it takes to connect places.', 'Distance decay says far places interact less; this is about that barrier shrinking.', 'Map scale is about zoom on a map.', 'Diffusion types explain how an idea spreads, not how fast places connect.']],
    [1, '1.7', 'A newspaper’s delivery area is centered on the city where it is printed and fades out toward the suburbs.', 'regions', ['distance-decay', 'scales-analysis', 'map-types'],
      ['A delivery area around a central point (node) is a functional region.', 'Distance decay is part of why it fades, but the model that names an area organized around a node is the functional region.', 'Scales of analysis compare global, national, and local views.', 'Map types are ways to show data on a map.']],
    [1, '1.6', 'A state’s average income looks normal on a national map, but a county map shows very rich and very poor counties side by side.', 'scales-analysis', ['map-scale', 'regions', 'map-types'],
      ['Scales of analysis: the same data can show different patterns at the national and local scale.', 'Map scale is the zoom of one map; the point here is that changing the level of data changes the pattern.', 'Regions group places by traits; the key idea is that zooming in reveals hidden differences.', 'Map types show data in different styles; here, the style did not change, the scale did.']],
    [1, '1.1', 'A hiking map shows every trail and stream in one park, while a world atlas page shows whole continents with little detail.', 'map-scale', ['projections', 'scales-analysis', 'map-types'],
      ['Large-scale maps show a small area in great detail; small-scale maps show a big area with little detail.', 'Projections are about flattening the globe; the difference here is how zoomed in each map is.', 'Scales of analysis are about the level of data (local, national, global), not the zoom of a map.', 'Map types are ways to display data, like choropleth or dot maps.']],
    // Unit 2
    [2, '2.5', 'A country’s death rate is falling fast because of vaccines and clean water, but families still have many children, so the population is booming.', 'dtm', ['epi-transition', 'malthus', 'migration-transition'],
      ['The DTM shows Stage 2: high birth rate, falling death rate, fast growth.', 'The epidemiological transition explains the CAUSES of death, not births and total growth.', 'Malthus compares population to food supply.', 'The migration transition is about where people move.']],
    [2, '2.5', 'In a wealthy country, most deaths now come from heart disease and cancer instead of infections.', 'epi-transition', ['dtm', 'pyramid-constrictive', 'malthus'],
      ['The epidemiological transition: the stage of degenerative diseases, like heart disease and cancer.', 'The DTM tracks birth and death RATES, not which diseases cause the deaths.', 'A pyramid shows ages and sexes, not causes of death.', 'Malthus is about population and food.']],
    [2, '2.9', 'Japan has more people over 65 than children under 15, and each younger age group is smaller than the one above it.', 'pyramid-constrictive', ['pyramid-stationary', 'pyramid-expansive', 'dtm'],
      ['A constrictive pyramid is narrow at the bottom: fewer children than older adults.', 'A stationary pyramid has nearly straight sides, with age groups about the same size.', 'An expansive pyramid has a wide base of many children.', 'The DTM shows rates over time, not one country’s age groups.']],
    [2, '2.3', 'In Niger, about half the population is under 15 years old.', 'pyramid-expansive', ['pyramid-constrictive', 'pyramid-stationary', 'dtm'],
      ['An expansive pyramid has a very wide base: a large, young population.', 'A constrictive pyramid has a narrow base: few children.', 'A stationary pyramid has straight sides.', 'The DTM shows birth and death rates over time, not this age breakdown.']],
    [2, '2.3', 'A country has had low birth and death rates for decades. Its age groups are about the same size until the oldest ages.', 'pyramid-stationary', ['pyramid-constrictive', 'pyramid-expansive', 'epi-transition'],
      ['A stationary pyramid has nearly straight sides because each generation is about the same size.', 'A constrictive pyramid is NARROWER at the bottom than in the middle.', 'An expansive pyramid has a wide base of children.', 'The epidemiological transition is about causes of death.']],
    [2, '2.6', 'A writer warns that population keeps doubling while farm output only grows by the same amount each year, so hunger will follow.', 'malthus', ['dtm', 'ag-revolutions', 'epi-transition'],
      ['Malthus: population grows geometrically, food grows arithmetically, so a crisis comes.', 'The DTM shows births and deaths, not a food limit.', 'The agricultural revolutions show how farming changed; Malthus’s warning is about population outrunning food.', 'The epidemiological transition is about causes of death.']],
    [2, '2.10', 'A young man moves from a farm village in Mexico to a nearby town, then to Guadalajara, and finally to Mexico City.', 'step-migration', ['push-pull', 'migration-transition', 'distance-decay'],
      ['Step migration: moving in a series of smaller moves, often from rural to more urban places.', 'Push and pull factors explain WHY people move; the pattern here is a chain of steps.', 'The migration transition links migration to DTM stages.', 'Distance decay explains fewer moves over long distances, not a series of steps.']],
    [2, '2.10', 'A family leaves an area hit by drought and job losses. They are drawn to a city with factory jobs, though high moving costs almost stop them.', 'push-pull', ['step-migration', 'migration-transition', 'distance-decay'],
      ['Push factors (drought, no jobs), pull factors (jobs), and an intervening obstacle (cost).', 'Step migration is a series of moves; this is one move with reasons on both ends.', 'The migration transition ties migration to a country’s DTM stage.', 'Distance decay is about distance, not the reasons for moving.']],
    [2, '2.12', 'In a country with fast natural increase, many people leave for cities and other countries. Later, as growth slows, most moves are from city to city or to suburbs.', 'migration-transition', ['dtm', 'step-migration', 'push-pull'],
      ['Zelinsky’s migration transition: the kind of migration changes as a country moves through the DTM.', 'The DTM shows births, deaths, and growth, not migration.', 'Step migration is one person’s series of moves.', 'Push and pull factors explain one move, not how a country’s migration changes over time.']],
    [2, '2.1', 'Egypt’s arithmetic density looks moderate, but most Egyptians live on a thin strip of farmland along the Nile.', 'density-types', ['map-types', 'malthus', 'scales-analysis'],
      ['The three densities: physiological density (people per farmland) shows the real pressure that arithmetic density hides.', 'Map types show data on a map; this is about which density to calculate.', 'Malthus is about population and food over time.', 'Scales of analysis compare levels; the key here is which LAND you divide by.']],
    [2, '2.5', 'Diseases thought to be under control, like tuberculosis, are returning in forms that antibiotics no longer stop.', 'epi-transition', ['dtm', 'malthus', 'diffusion-types'],
      ['The epidemiological transition has a stage for reemerging infectious diseases.', 'The DTM does not show causes of death.', 'Malthus is about food supply.', 'Diffusion explains how things spread, but the model with a stage for returning diseases is the epidemiological transition.']],
    // Unit 3
    [3, '3.4', 'Walmart started in small towns in Arkansas and later spread into big cities.', 'reverse-hierarchical', ['diffusion-types', 'distance-decay', 'step-migration'],
      ['Reverse hierarchical diffusion: spreading from small places UP to big ones.', 'Regular hierarchical diffusion goes from big cities DOWN to smaller ones. This went the other way.', 'Distance decay is about interaction falling with distance.', 'Step migration is about people moving, not a company spreading.']],
    [3, '3.4', 'A new dance spreads from friend to friend at one school, then to nearby schools, then across the town.', 'diffusion-types', ['reverse-hierarchical', 'acculturation-scale', 'time-space'],
      ['Contagious diffusion: spreading person to person, like a wave.', 'Reverse hierarchical goes from small places to big ones; here it spreads to everyone nearby.', 'Acculturation is about cultures blending when groups meet.', 'Time-space compression is about technology shrinking distance.']],
    [3, '3.7', 'Irish immigrants carried Catholicism to Boston in the 1800s.', 'diffusion-types', ['push-pull', 'religion-types', 'step-migration'],
      ['Relocation diffusion: people move and bring their culture with them.', 'Push and pull factors explain why the Irish left, not how the religion spread.', 'Religion types sort religions as universalizing or ethnic; this asks HOW it spread.', 'Step migration is a series of moves; this is about culture moving with people.']],
    [3, '3.7', 'Spanish, French, and Italian share many similar words, like noche, nuit, and notte for “night.”', 'language-tree', ['diffusion-types', 'religion-types', 'acculturation-scale'],
      ['The language family tree: all three are Romance languages that came from Latin.', 'Diffusion types show how things spread, not how languages are related.', 'Religion types are about religions.', 'Acculturation is about cultures blending.']],
    [3, '3.7', 'Christianity spread worldwide through missionaries, while Hinduism stays mostly in India and Nepal and does not seek converts.', 'religion-types', ['diffusion-types', 'language-tree', 'acculturation-scale'],
      ['Universalizing vs ethnic religions: universalizing religions seek converts; ethnic religions are tied to one group and place.', 'Diffusion types help explain spread, but the contrast here is universalizing vs ethnic.', 'The language tree is about languages.', 'Acculturation is about cultures blending when they meet.']],
    [3, '3.8', 'Vodou in Haiti blends West African beliefs with Catholic saints.', 'acculturation-scale', ['religion-types', 'diffusion-types', 'language-tree'],
      ['Syncretism: two cultures blend into something new.', 'Religion types sort religions as universalizing or ethnic, not blending.', 'Diffusion types explain how a trait spreads, not how two traits merge.', 'The language tree is about languages.']],
    [3, '3.8', 'Grandchildren of immigrants speak only English and no longer know their grandparents’ language or customs.', 'acculturation-scale', ['language-tree', 'push-pull', 'reverse-hierarchical'],
      ['Assimilation: a group gives up its own culture and takes on the main culture.', 'The language tree shows language families, not culture loss.', 'Push and pull factors explain why people moved, not what happened to their culture.', 'Reverse hierarchical diffusion is about spread from small to big places.']],
    // Unit 4
    [4, '4.4', 'Chile is very long and thin, so it is hard to connect the far north with the far south.', 'state-shapes', ['boundary-types', 'geometric-physical', 'centripetal-centrifugal'],
      ['State shapes: Chile is an elongated state.', 'Boundary types are about when or how a border was drawn, not the country’s shape.', 'Geometric vs physical is about the border line itself.', 'Centripetal and centrifugal forces are about unity; the shape is the key here.']],
    [4, '4.4', 'Lesotho is completely surrounded by South Africa.', 'state-shapes', ['boundary-types', 'maritime-zones', 'governance'],
      ['State shapes: South Africa is a perforated state, and Lesotho is an enclave inside it.', 'Boundary types are about how borders were drawn.', 'Maritime zones are about the sea; Lesotho is landlocked.', 'Governance is about unitary vs federal power.']],
    [4, '4.4', 'Much of the U.S.–Canada border runs along a straight line of latitude instead of a river or mountain range.', 'geometric-physical', ['boundary-types', 'state-shapes', 'maritime-zones'],
      ['Geometric boundary: a straight line, often following latitude or longitude.', 'Boundary types sort borders by WHEN they were drawn; the clue here is what the line looks like.', 'State shapes describe a whole country’s outline.', 'Maritime zones are about the sea.']],
    [4, '4.4', 'Parts of the line where the Berlin Wall once stood are now a marked path through the city.', 'boundary-types', ['geometric-physical', 'centripetal-centrifugal', 'governance'],
      ['A relic boundary: it no longer works as a border, but you can still see it.', 'Geometric vs physical is about the shape of a working border.', 'Centripetal and centrifugal forces are about unity.', 'Governance is about how power is divided.']],
    [4, '4.6', 'A state legislature draws voting districts so most voters of one party are packed into a few districts.', 'gerrymander', ['governance', 'boundary-types', 'centripetal-centrifugal'],
      ['Gerrymandering: packing and cracking voters to favor one party.', 'Governance is about national vs state power.', 'Boundary types are about country borders.', 'Centripetal and centrifugal forces are about a country’s unity.']],
    [4, '4.5', 'Two countries disagree over who may fish and drill for oil 150 nautical miles off one country’s coast.', 'maritime-zones', ['boundary-types', 'state-shapes', 'geometric-physical'],
      ['UNCLOS: a country’s exclusive economic zone reaches 200 nautical miles from shore.', 'Boundary types are about land borders and when they were drawn.', 'State shapes describe a country’s outline on land.', 'Geometric vs physical is about the look of a land border.']],
    [4, '4.7', 'In the United States, states set their own driving ages, while the national government prints money.', 'governance', ['centripetal-centrifugal', 'gerrymander', 'boundary-types'],
      ['Federal state: power is shared between the national and state governments.', 'Centripetal and centrifugal forces are about unity, not who holds which powers.', 'Gerrymandering is about voting districts.', 'Boundary types are about borders.']],
    [4, '4.7', 'In France, the national government in Paris makes most big decisions, like the school curriculum for the whole country.', 'governance', ['centripetal-centrifugal', 'state-shapes', 'gerrymander'],
      ['Unitary state: power is concentrated in the central government.', 'Centripetal forces unite people; the question is who holds power.', 'State shapes are about outlines.', 'Gerrymandering is about voting districts.']],
    [4, '4.8', 'Many people in Catalonia speak Catalan and have pushed for more self-rule from Spain.', 'centripetal-centrifugal', ['governance', 'boundary-types', 'state-shapes'],
      ['Centrifugal force: a regional language and identity pulling away from the state.', 'Governance is about how power is divided; the key idea is a force pulling the country apart.', 'Boundary types are about borders.', 'State shapes are about outlines.']],
    [4, '4.4', 'Indonesia is made up of thousands of islands, which makes it hard to connect and govern.', 'state-shapes', ['maritime-zones', 'governance', 'boundary-types'],
      ['State shapes: Indonesia is a fragmented state.', 'Maritime zones are about how far a country controls the sea.', 'Governance is about unitary vs federal power.', 'Boundary types are about how borders were drawn.']],
    // Unit 5
    [5, '5.8', 'Near a city, farms grow vegetables and run dairies; farther out are grain farms; farthest out are cattle ranches. Shipping cost to the city decides it.', 'von-thunen', ['bid-rent', 'intensive-extensive', 'central-place'],
      ['Von Thünen: rings of farm land use around one market, set by transport cost.', 'Bid-rent is the CITY version (offices, industry, homes).', 'Intensive vs extensive ranks farming by inputs, but does not use distance to a market.', 'Central place theory is about where towns and services are.']],
    [5, '5.2', 'In Quebec, long narrow farms stretch back from the St. Lawrence River so each one touches the water.', 'survey-methods', ['settlement-patterns', 'von-thunen', 'geometric-physical'],
      ['Survey methods: the French long-lot system.', 'Settlement patterns are about how HOUSES are arranged (clustered, dispersed, linear).', 'Von Thünen is about crops and distance to market.', 'Geometric vs physical is about country borders.']],
    [5, '5.2', 'Across the Midwest, roads form a square grid with a road about every mile.', 'survey-methods', ['settlement-patterns', 'geometric-physical', 'von-thunen'],
      ['Survey methods: the township and range system divides land into square-mile sections.', 'Settlement patterns are about where houses are.', 'Geometric vs physical is about borders between states or countries.', 'Von Thünen is about crops and distance to market.']],
    [5, '5.2', 'In a farming area, homes are lined up along a road and a canal.', 'settlement-patterns', ['survey-methods', 'von-thunen', 'intensive-extensive'],
      ['Settlement patterns: a linear settlement.', 'Survey methods are about how land is divided, not where homes are built.', 'Von Thünen is about crops and distance.', 'Intensive vs extensive is about inputs per acre.']],
    [5, '5.5', 'In the 1960s, new high-yield wheat and rice seeds, plus fertilizer and irrigation, raised harvests in India and Mexico.', 'ag-revolutions', ['malthus', 'ag-hearths', 'commodity-chain'],
      ['Agricultural revolutions: the Third, or Green, Revolution.', 'Malthus predicted food would fall behind; the Green Revolution is a big reason it did not.', 'Agricultural hearths are where farming first began, thousands of years ago.', 'The commodity chain follows food from farm to store.']],
    [5, '5.9', 'One company owns the chicken farms, the feed mills, the processing plants, and the trucks.', 'commodity-chain', ['von-thunen', 'ag-revolutions', 'weber'],
      ['The commodity chain and agribusiness: vertical integration, owning many steps of the chain.', 'Von Thünen is about land use and distance.', 'Agricultural revolutions are big changes in farming over history.', 'Weber is about where factories locate.']],
    [5, '5.3', 'Wheat and barley were first grown in the Fertile Crescent, and maize (corn) was first grown in Mesoamerica.', 'ag-hearths', ['ag-revolutions', 'diffusion-types', 'language-tree'],
      ['Agricultural hearths: the places where farming and certain crops began.', 'Agricultural revolutions show big changes over time, not the starting places of crops.', 'Diffusion explains spread; the question is about where crops BEGAN.', 'The language tree is about languages.']],
    [5, '5.6', 'Shifting cultivation in a rain forest uses a lot of land per person with few inputs, while market gardening uses lots of labor on small plots.', 'intensive-extensive', ['von-thunen', 'ag-revolutions', 'settlement-patterns'],
      ['Intensive vs extensive agriculture: inputs of labor and money per unit of land.', 'Von Thünen uses distance to a market, which is not part of this comparison.', 'Agricultural revolutions are changes over time.', 'Settlement patterns are about where homes are.']],
    // Unit 6
    [6, '6.5', 'A 1920s Chicago study shows rings around downtown: factories and a zone in transition, then workers’ homes, then better homes, then commuters.', 'burgess', ['hoyt', 'multiple-nuclei', 'bid-rent'],
      ['Burgess concentric zone model: rings around the CBD.', 'Hoyt uses wedges (sectors) along transport lines, not rings.', 'Multiple nuclei has several centers, not rings around one.', 'Bid-rent explains WHY land use changes with distance, but the ring model of Chicago is Burgess.']],
    [6, '6.5', 'In a U.S. city, wealthy neighborhoods stretch out in a wedge along a lakefront boulevard, and factories stretch out in a wedge along a railroad.', 'hoyt', ['burgess', 'multiple-nuclei', 'latin-american-city'],
      ['Hoyt sector model: wedges along transportation routes.', 'Burgess uses rings, not wedges.', 'Multiple nuclei has several separate centers.', 'The Latin American model has an elite spine, but this is a U.S. city with industry and homes both in wedges.']],
    [6, '6.5', 'A city grew around several separate centers: an old downtown, a port with heavy industry, and a university district, each with its own cluster of activities.', 'multiple-nuclei', ['burgess', 'hoyt', 'central-place'],
      ['Harris and Ullman multiple nuclei model: several centers, each with similar activities clustered nearby.', 'Burgess has one center with rings.', 'Hoyt has one center with wedges.', 'Central place theory is about towns across a region, not inside one city.']],
    [6, '6.5', 'Tysons, Virginia, has office towers and big malls next to a beltway, far from downtown Washington, D.C.', 'galactic', ['multiple-nuclei', 'burgess', 'bid-rent'],
      ['Galactic city model: edge cities along beltways around the old city.', 'Multiple nuclei has centers INSIDE the city; edge cities on a beltway are the galactic model.', 'Burgess has rings around downtown.', 'Bid-rent says the center is most expensive; this is about new centers at the edge.']],
    [6, '6.5', 'In many Latin American cities, wealthy neighborhoods line a grand boulevard leading out of downtown, while squatter settlements spread on the outskirts.', 'latin-american-city', ['hoyt', 'burgess', 'african-city'],
      ['Griffin-Ford model: the spine and elite sector, with peripheral squatter settlements.', 'Hoyt has wedges but no squatter settlements at the edge; in U.S. cities the rich often live farther out.', 'Burgess puts the richest at the edge, the opposite of this.', 'The African city model has three CBDs.']],
    [6, '6.5', 'A city has a colonial-era downtown, a traditional business center, and an open-air market zone, with informal townships at the edge.', 'african-city', ['latin-american-city', 'se-asian-city', 'burgess'],
      ['De Blij’s sub-Saharan African city model: three CBDs.', 'The Latin American model has one CBD and a spine.', 'The Southeast Asian model centers on the port.', 'Burgess has one CBD with rings.']],
    [6, '6.5', 'A city grew around its old port. Nearby are a zone of shops run by Chinese merchants and a government zone.', 'se-asian-city', ['african-city', 'latin-american-city', 'multiple-nuclei'],
      ['McGee’s Southeast Asian city model: the port zone, the alien commercial zone, and the government zone.', 'The African model has three CBDs.', 'The Latin American model has a spine and elite sector.', 'Multiple nuclei is a North American model.']],
    [6, '6.6', 'Downtown land is so expensive that only office towers and stores can afford it; homes are farther out.', 'bid-rent', ['burgess', 'von-thunen', 'central-place'],
      ['Bid-rent theory: land is most expensive at the center, so uses that pay the most win the center.', 'Burgess shows the rings, but the idea of who pays the most rent is bid-rent.', 'Von Thünen is the farm version around a market.', 'Central place theory is about towns in a region.']],
    [6, '6.4', 'Country X’s largest city is six times bigger than its second-largest city.', 'rank-size', ['central-place', 'gravity-model', 'bid-rent'],
      ['Rank-size vs primate city: this is a primate city.', 'Central place theory is about market areas.', 'The gravity model is about interaction between two places.', 'Bid-rent is about land prices inside a city.']],
    [6, '6.4', 'You can buy milk in every small town, but you must drive to a large city to see a heart specialist.', 'central-place', ['gravity-model', 'distance-decay', 'rank-size'],
      ['Central place theory: high-order services need a big threshold and draw from a wide range.', 'The gravity model compares two places by size and distance.', 'Distance decay says far places interact less; it does not explain why some services are only in big cities.', 'Rank-size is about city sizes.']],
    [6, '6.4', 'Planners predict more trips between two big cities 50 miles apart than between two small towns 300 miles apart.', 'gravity-model', ['distance-decay', 'central-place', 'rank-size'],
      ['The gravity model: interaction grows with population and falls with distance squared.', 'Distance decay only uses distance; here size matters too.', 'Central place theory is about service areas.', 'Rank-size is about how big cities are, not trips between them.']],
    // Unit 7
    [7, '7.5', 'South Korea saved and invested in factories in the 1960s and 1970s, and a few industries, like steel and shipbuilding, grew very fast.', 'rostow', ['world-systems', 'sectors', 'weber'],
      ['Rostow’s stages: this is take-off.', 'World-systems theory looks at a country’s place in the global economy, not stages it climbs.', 'The sectors chart shows the job mix.', 'Weber is about where factories locate.']],
    [7, '7.5', 'One theory says countries that sell raw materials like cocoa and copper to rich countries, and buy back manufactured goods, have trouble getting rich.', 'world-systems', ['rostow', 'sectors', 'commodity-chain'],
      ['Wallerstein’s world-systems theory: core and periphery, with wealth flowing to the core.', 'Rostow says every country can climb the same stages; this theory says the system holds some back.', 'The sectors chart shows jobs by sector.', 'The commodity chain follows food from farm to store.']],
    [7, '7.6', 'A steel mill is built near coal and iron ore because they weigh much more than the steel made from them.', 'weber', ['von-thunen', 'world-systems', 'central-place'],
      ['Weber’s least-cost theory: a weight-losing industry locates near its raw materials.', 'Von Thünen is about farm crops.', 'World-systems is about the global economy.', 'Central place theory is about services.']],
    [7, '7.6', 'Soft-drink bottlers build plants near their customers because adding water makes the product heavier.', 'weber', ['commodity-chain', 'central-place', 'bid-rent'],
      ['Weber’s least-cost theory: a weight-gaining industry locates near the market.', 'The commodity chain follows steps from farm to store, not where to put a factory.', 'Central place theory is about where services are.', 'Bid-rent is about land prices in a city.']],
    [7, '7.2', 'As Brazil developed, fewer people worked on farms and more worked in services.', 'sectors', ['rostow', 'dev-measures', 'world-systems'],
      ['Economic sectors: the job mix shifts from primary to tertiary as a country develops.', 'Rostow’s stages are about growth, not the job mix.', 'Measures of development are GDP, GNI, and HDI.', 'World-systems is about core and periphery.']],
    [7, '7.3', 'Ireland’s GDP is much higher than its GNI because many foreign companies report profits there that flow back to their home countries.', 'dev-measures', ['gii-hdi', 'sectors', 'world-systems'],
      ['Measures of development: GDP counts what is made inside the borders; GNI counts income that stays with a country’s own people and companies.', 'GII and HDI measure gender inequality and human development.', 'The sectors chart shows jobs.', 'World-systems is about core and periphery.']],
    [7, '7.4', 'Two countries have similar income per person, but one has far fewer women in its legislature and a much higher maternal death rate.', 'gii-hdi', ['dev-measures', 'sectors', 'rostow'],
      ['The Gender Inequality Index: it counts women’s health, empowerment, and work.', 'GDP and GNI measure money only; they would look similar here.', 'Sectors show jobs.', 'Rostow is about growth stages.']]
  ];

  function wmList(u) { var out = []; WM.forEach(function (x, i) { if (u ? x[0] === u : uOpen(x[0])) out.push(i); }); return out; }
  function wmRender(el, it, done, opts) {
    var x = WM[it.wi], test = opts && opts.test, names = HG.graphNames || {};
    var ids = [x[3]].concat(x[4]), whys = x[5], ord = shuffle([0, 1, 2, 3]);
    var ask = 'Which model or diagram explains this?';
    el.innerHTML = '<div class="qtxt">' + x[2] + ' <span style="color:#f5c537">' + ask + '</span> ' +
      say(x[2] + ' ' + ask + ' ' + ord.map(function (k, n) { return 'ABCD'[n] + '. ' + (names[ids[k]] || ids[k]); }).join('. ')) + '</div>' +
      '<div class="wm-grid">' + ord.map(function (k, n) {
        return '<button class="choice" data-k="' + k + '"><div class="wm-top"><b>' + 'ABCD'[n] + '</b><span>' + esc(names[ids[k]] || ids[k]) + '</span></div><div class="wm-th" aria-hidden="true">' + HG.g(ids[k]) + '</div></button>';
      }).join('') + '</div><div class="fb"></div>';
    var btns = el.querySelectorAll('.wm-grid .choice');
    Array.prototype.forEach.call(btns, function (b) {
      b.onclick = function () {
        var k = +b.getAttribute('data-k'), ok = k === 0;
        Array.prototype.forEach.call(btns, function (y) { y.disabled = true; });
        var picked = { t: names[ids[k]] || ids[k], ok: ok, why: whys[k] };
        if (test) { b.classList.add('picked'); done(ok, picked); return; }
        Array.prototype.forEach.call(btns, function (y) { var kk = +y.getAttribute('data-k'); if (kk === 0) y.classList.add('right'); else if (y !== b) y.classList.add('dim'); });
        var fb;
        if (ok) fb = '<div class="msg good">✅ <b>Right!</b> ' + whys[0] + ' ' + say(whys[0]) + '</div>';
        else {
          b.classList.add('wrong');
          fb = '<div class="msg bad">❌ <b>Not quite.</b> ' + whys[k] + ' ' + say(whys[k]) + '<div class="rightans">✅ <b>' + esc(names[ids[0]]) + '</b>: ' + whys[0] + ' ' + say(whys[0]) + '</div></div>';
        }
        el.querySelector('.fb').innerHTML = fb;
        done(ok, picked);
      };
    });
  }
  HG.drill.which = {
    name: 'Which model?', icon: '🗺️', blurb: 'Read a real-world case and pick the model or diagram that explains it.',
    make: function (u, n) {
      var list = wmList(u), out = [], deck = [];
      if (!list.length) return [];
      while (out.length < n) {
        if (!deck.length) deck = shuffle(list);
        var i = deck.pop(), x = WM[i], names = HG.graphNames || {};
        out.push({ u: x[0], t: x[1], wi: i, render: wmRender, q: '🗺️ ' + x[2] + ' Which model explains it?',
          ch: [{ t: names[x[3]] || x[3], ok: true, why: x[5][0] }].concat(x[4].map(function (d, j) { return { t: names[d] || d, ok: false, why: x[5][j + 1] }; })) });
      }
      return out;
    },
    count: function (u) { return wmList(u).length; },
    _data: WM
  };
  HG.drillOrder.push('which');

  /* ======================================================================
     3. EXPLAIN IT: claim → because → real example (first option in each list is right)
     { u, t, p: prompt, c: [claims], cw: [whys], b: [becauses], bw: [whys], e: [examples], ew: [whys] }
     ====================================================================== */
  function E(u, t, p, c, cw, b, bw, e, ew) { return { u: u, t: t, p: p, c: c, cw: cw, b: b, bw: bw, e: e, ew: ew }; }
  var EX = [
    // Unit 1
    E(1, '1.5', 'Explain how people change the environment so they can farm on steep hills.',
      ['People cut terraces, flat steps, into steep hillsides to make fields.', 'People avoid farming hills, so the land is not changed.', 'People farm steep hills with huge machines, the same as on flat plains.'],
      ['Right. Terraces are a classic human change to the land for farming.', 'Many hill regions are farmed; the question asks HOW people change the land.', 'Big machines tip and slide on steep slopes; they fit flat plains.'],
      ['The flat steps slow rainwater and hold the soil in place, so crops can grow where the slope would wash the soil away.', 'Terraces raise the fields higher so the crops get more sunlight.', 'Terraces are built mainly to attract tourists.'],
      ['Right. Holding soil and water is the reason terraces work.', 'Height is not the point; the steps make flat land that holds soil and water.', 'Some terraces draw tourists today, but they were built for farming.'],
      ['The Ifugao rice terraces in the mountains of the Philippines were carved by hand into steep slopes.', 'Center-pivot irrigation circles water flat fields in Nebraska.', 'Dutch polders are land taken from the sea with dikes.'],
      ['Right. A specific, real hillside farming example.', 'That changes the land for farming, but on flat land, not hills.', 'Polders are a human change to the land, but they are flat and below sea level, not hills.']),
    E(1, '1.4', 'Explain how distance decay affects where people shop.',
      ['People shop at nearby stores much more often than at faraway ones.', 'People shop more at faraway stores because they are farther away.', 'Distance no longer matters at all because people shop online.'],
      ['Right. Interaction falls as distance grows.', 'Backward: distance makes visits LESS likely.', 'Online shopping weakens distance decay, but distance still matters, especially for things like groceries.'],
      ['Each extra mile adds travel time and cost, so a store’s pull gets weaker the farther away a shopper lives.', 'Faraway stores are always cheaper.', 'Stores are allowed to sell only to people in their own county.'],
      ['Right. Time and cost are the “because.”', 'Prices vary; distance decay is about the cost of getting there.', 'There is no such rule.'],
      ['Most shoppers at a neighborhood grocery store live within a few miles of it.', 'A tourist flies across the world to see the Eiffel Tower.', 'A country’s population pyramid has a wide base.'],
      ['Right. A specific case of interaction falling with distance.', 'That is a case where people travel far anyway; it does not show distance decay.', 'That is about ages, not distance.']),
    E(1, '1.6', 'Explain how changing the scale of analysis can change the pattern you see.',
      ['A pattern that shows up at one scale can look different, or disappear, at another scale.', 'A pattern always looks the same at every scale.', 'Only the global scale shows the true pattern.'],
      ['Right. That is why geographers check more than one scale.', 'If that were true, scale would never matter; it often does.', 'Every scale shows something true; local data can reveal what global data hides.'],
      ['Averages for a big area can hide big differences among the smaller places inside it.', 'Small-scale maps always contain mistakes.', 'Large-scale maps always cover bigger areas.'],
      ['Right. Averaging hides local differences.', 'Small-scale maps are not wrong; they just show less detail.', 'Backward: large-scale maps cover SMALL areas in detail.'],
      ['A state’s average income can be close to the national average while some of its counties are much richer and others much poorer.', 'The Mercator projection makes Greenland look huge.', 'A map key uses darker colors for higher numbers.'],
      ['Right. Same data, different scale, different pattern.', 'That is a projection distortion, not a scale of analysis.', 'That is how a choropleth map works, not scale of analysis.']),
    E(1, '1.2', 'Explain how GIS can help a city make a decision.',
      ['GIS lets planners stack layers of different data on one map to compare places.', 'GIS is a satellite that takes pictures of Earth.', 'GIS tells you your exact location using satellites.'],
      ['Right. GIS = layers of data in a computer map.', 'Taking pictures from above is remote sensing.', 'Finding your location is GPS.'],
      ['When layers like flood zones, roads, and where people live line up, planners can see which places meet all their needs at once.', 'GIS means a city no longer has to collect any data.', 'GIS works only with paper maps.'],
      ['Right. Overlaying layers shows where things meet.', 'GIS needs data; it organizes and compares it.', 'GIS is computer-based.'],
      ['A city overlays flood maps, bus routes, and where older adults live to choose safe places for cooling centers and shelters.', 'A hiker follows the blue dot on a phone map to find the trail.', 'A survey asks residents to describe how their neighborhood feels.'],
      ['Right. Several layers combined to make one decision.', 'That is GPS showing a location.', 'That is qualitative data from people, not layered GIS mapping.']),
    // Unit 2
    E(2, '2.5', 'Explain why death rates fall in Stage 2 of the Demographic Transition Model.',
      ['In Stage 2, the death rate drops quickly while the birth rate stays high.', 'In Stage 2, the birth rate drops while the death rate stays high.', 'In Stage 2, both rates are low and the population is stable.'],
      ['Right. That gap is why Stage 2 grows so fast.', 'Backward: birth rates fall in Stage 3.', 'That describes Stage 4.'],
      ['Better food supply, clean water, sanitation, and vaccines let more people, especially children, survive.', 'Families decide to have fewer children.', 'Many people move to other countries.'],
      ['Right. Health and food improvements cut deaths.', 'That lowers the BIRTH rate, which happens in Stage 3.', 'Migration does not change the death rate.'],
      ['After about 1950, vaccines, antibiotics, and clean water spread across much of Africa and South Asia, and death rates fell sharply.', 'Japan now has more deaths than births each year.', 'Italy’s birth rate has been low for decades.'],
      ['Right. A real place where Stage 2 death-rate drops happened.', 'That is a shrinking, Stage 5-like population.', 'That is about BIRTHS in a Stage 4 country.']),
    E(2, '2.8', 'Explain how more schooling for women affects fertility.',
      ['When more women finish school, the total fertility rate usually falls.', 'When more women finish school, the total fertility rate usually rises.', 'Women’s schooling has no link to fertility.'],
      ['Right. This is one of the strongest patterns in population geography.', 'Backward: more schooling goes with FEWER children.', 'There is a strong link around the world.'],
      ['Women with more schooling tend to marry and start families later, have more job choices, and know more about family planning.', 'Schools teach that large families are against the law.', 'Going to school makes women less healthy.'],
      ['Right. Later marriage, jobs, and knowledge are the reasons.', 'Schools do not teach that; the effect comes from choices and opportunities.', 'More schooling is linked to BETTER health.'],
      ['In Bangladesh, as many more girls went to school, the TFR fell from more than 6 in the early 1970s to about 2 today.', 'China’s one-child policy limited family size by law.', 'Russia pays families extra money to have more children.'],
      ['Right. Schooling rose and fertility fell.', 'That was a government rule, not schooling.', 'That is a pro-natalist policy, not education.']),
    E(2, '2.9', 'Explain one challenge an aging population creates for a country.',
      ['An aging population can leave too few workers to pay for pensions and health care.', 'An aging population causes a baby boom.', 'An aging population means a country must build many new elementary schools.'],
      ['Right. Fewer workers, more retirees.', 'Aging comes from LOW birth rates, not a baby boom.', 'An aging country needs FEWER schools, since there are fewer children.'],
      ['As the share of people over 65 grows, fewer working-age people support more retirees, so the dependency ratio rises and costs grow.', 'Older people pay more taxes than workers do.', 'Older people usually move to other countries.'],
      ['Right. That is the dependency ratio at work.', 'Retirees usually pay LESS in taxes and use more services.', 'Most older people do not move abroad.'],
      ['In Japan, where nearly 3 in 10 people are 65 or older, the government has encouraged people to work longer and has let in more foreign workers.', 'Nigeria has a fast-growing, very young population.', 'A fast-growing suburb is building new elementary schools.'],
      ['Right. A real aging country and its response.', 'That is the opposite: a young population.', 'That is a sign of many children, not aging.']),
    E(2, '2.11', 'Explain how a push factor can cause forced migration.',
      ['War or persecution can force people to flee their homes.', 'Higher wages in another country force people to move.', 'Better schools in another city force families to move.'],
      ['Right. Danger at home is a push factor that leaves little choice.', 'Higher wages are a PULL factor, and moving for them is voluntary.', 'Better schools are a pull factor for a voluntary move.'],
      ['When staying would put people’s lives in danger, they have little real choice, so the move is forced, not voluntary.', 'Forced migrants are always looking for better jobs.', 'Governments pay people to move.'],
      ['Right. No real choice = forced.', 'Job seekers are usually voluntary migrants.', 'That is not what makes migration forced.'],
      ['Millions of Syrians fled to Turkey, Lebanon, Jordan, and Europe during the civil war that began in 2011.', 'Engineers move from India to Silicon Valley for tech jobs.', 'Retirees move from New York to Florida for warm weather.'],
      ['Right. Refugees fleeing war.', 'That is voluntary migration for a pull factor.', 'That is voluntary migration for amenities.']),
    E(2, '2.6', 'Explain why Malthus’s prediction of mass famine did not come true worldwide.',
      ['World food production has grown much faster than Malthus expected.', 'World population stopped growing in the 1800s.', 'Malthus said food would grow faster than population.'],
      ['Right. Food kept up with, and passed, population growth.', 'World population grew fast in the 1900s.', 'Backward: he said population would outgrow food.'],
      ['New technology, like high-yield seeds, fertilizer, and irrigation, raised harvests far faster than an arithmetic rate.', 'People stopped eating meat.', 'Population fell everywhere.'],
      ['Right. Technology broke the arithmetic limit.', 'Diets did not change that way; technology raised output.', 'Population kept rising in most places.'],
      ['After the Green Revolution, India went from fearing famine and importing grain to growing enough to export rice.', 'The Irish Potato Famine of the 1840s.', 'Japan’s population is shrinking.'],
      ['Right. Food output grew faster than people.', 'That famine looks more like support for Malthus.', 'That is about births, not food supply.']),
    // Unit 3
    E(3, '3.7', 'Explain why Christianity and Islam spread widely while Hinduism stayed mostly in South Asia.',
      ['Universalizing religions seek new members, while ethnic religions mostly do not.', 'Hinduism is newer than Christianity and Islam.', 'Ethnic religions have more followers, so they do not need to spread.'],
      ['Right. That is the key difference.', 'Hinduism is much older.', 'Number of followers is not the reason.'],
      ['Missionaries, traders, and empires carried universalizing religions with a message meant for everyone, while ethnic religions are tied to one group and homeland.', 'Ethnic religions forbid all travel.', 'Universalizing religions spread only by war.'],
      ['Right. Who the message is for shapes how far it spreads.', 'They do not forbid travel; they just do not seek converts.', 'Trade and missionaries mattered a lot, not just war.'],
      ['Islam spread along trade routes to Indonesia, now the country with the most Muslims, while Hinduism remains centered in India and Nepal.', 'Judaism spread through missionaries worldwide.', 'Buddhism began in Japan.'],
      ['Right. Specific places that show the contrast.', 'Judaism is an ethnic religion and does not seek converts.', 'Buddhism began in South Asia, in what is now Nepal and India.']),
    E(3, '3.6', 'Explain how globalization speeds up the spread of popular culture.',
      ['Popular culture now spreads around the world faster than ever.', 'Popular culture spreads more slowly today than 100 years ago.', 'Only folk culture spreads on the internet.'],
      ['Right. That is a main effect of globalization.', 'Backward: it spreads much faster.', 'Popular culture is what spreads most on the internet.'],
      ['The internet, social media, and global companies connect places instantly, so a song or trend can jump between countries in days.', 'People travel less today.', 'Governments require people to follow trends.'],
      ['Right. Time-space compression speeds diffusion.', 'People actually travel more, and the internet needs no travel.', 'There is no such requirement.'],
      ['K-pop groups like BTS gained huge fan bases in the Americas and Europe through YouTube and streaming.', 'The Amish still use horse-drawn buggies.', 'Latin spread across Europe with the Roman Empire.'],
      ['Right. A real case of fast global spread.', 'That is folk culture holding on, not fast spread.', 'That is historical relocation and conquest, not modern globalization.']),
    E(3, '3.8', 'Explain how contact between cultures can lead to syncretism.',
      ['When cultures meet, people may blend traits into something new.', 'When cultures meet, one always wipes out the other completely.', 'When cultures meet, nothing changes.'],
      ['Right. That blend is syncretism.', 'That is assimilation at most, and it is not always what happens.', 'Contact usually changes cultures in some way.'],
      ['People keep parts of their own culture while taking on parts of the new one, and the mix becomes a new tradition.', 'Governments ban all old traditions.', 'Languages cannot borrow words.'],
      ['Right. Keep some, adopt some, blend.', 'Bans can happen, but they are not what creates a blend.', 'Languages borrow words all the time.'],
      ['Día de los Muertos blends Indigenous Mexican traditions of honoring the dead with the Catholic holidays of All Saints’ and All Souls’ Days.', 'French speakers in Quebec keep their language strong.', 'Grandchildren of immigrants speak only English.'],
      ['Right. A real blend of two traditions.', 'That is keeping a culture, not blending.', 'That is assimilation, not syncretism.']),
    E(3, '3.5', 'Explain how colonialism spread languages.',
      ['Colonial powers spread their languages to the places they ruled.', 'Colonized peoples spread their languages to Europe.', 'Colonialism made every local language disappear.'],
      ['Right. That is why European languages are spoken around the world.', 'Mostly the other way.', 'Many local languages survived and are still spoken.'],
      ['Colonizers used their language for government, schools, and trade, so people needed it to get ahead, and it often stayed after independence.', 'Local languages had no words for new things.', 'Everyone voted to switch languages.'],
      ['Right. Power, schools, and jobs spread the language.', 'Languages can always add words.', 'There was no vote; power drove the change.'],
      ['Spanish is the main language in most of Latin America, and English and French are official languages in many African countries.', 'Mandarin is the main language of China.', 'Icelandic stayed close to Old Norse because Iceland is isolated.'],
      ['Right. Specific places where colonial languages stayed.', 'Mandarin did not spread by colonialism.', 'That is isolation, not colonialism.']),
    // Unit 4
    E(4, '4.8', 'Explain how ethnic differences can lead to devolution.',
      ['A minority group living mostly in one region may push for more self-rule.', 'Ethnic differences always make a country more united.', 'Devolution means the central government takes more power.'],
      ['Right. That push is devolution.', 'Ethnic differences are often a centrifugal force.', 'Backward: devolution moves power AWAY from the center.'],
      ['A shared language and identity in one region, plus feeling left out by the national government, creates a strong centrifugal force.', 'The minority group is spread evenly across the whole country.', 'Foreign countries require it.'],
      ['Right. Concentration plus identity pulls a region away.', 'Groups spread out evenly have a harder time pushing for regional self-rule.', 'That is not the cause.'],
      ['Scotland gained its own parliament in 1999, and many Catalans in Spain have pushed for more self-rule or independence.', 'Japan’s population shares one language and culture.', 'The U.S. Interstate Highway System connects the states.'],
      ['Right. Real cases of regional identity and devolution.', 'That is a centripetal force.', 'That is a centripetal force too.']),
    E(4, '4.10', 'Explain how a centripetal force can hold a country together.',
      ['A shared language or national symbol can pull a country’s people together.', 'A centripetal force pulls a country apart.', 'Only an army can unite a country.'],
      ['Right. Centripetal = toward the center.', 'That is a centrifugal force.', 'Shared identity, roads, and symbols unite countries too.'],
      ['When people share an identity, they feel more loyal to the country and more willing to accept the national government.', 'It makes regions want independence.', 'It moves the capital city.'],
      ['Right. Shared identity builds loyalty.', 'That would be centrifugal.', 'Moving a capital is something else.'],
      ['In Tanzania, Swahili as a shared national language helped unite more than 100 ethnic groups.', 'The movement for Quebec to leave Canada.', 'The breakup of Yugoslavia in the 1990s.'],
      ['Right. A language that united many groups.', 'That is a centrifugal force.', 'That shows centrifugal forces winning.']),
    E(4, '4.6', 'Explain how gerrymandering can affect election results.',
      ['Gerrymandering can let one party win more seats than its share of the votes.', 'Gerrymandering changes how many people are allowed to vote.', 'Gerrymandering redraws the borders between countries.'],
      ['Right. Seats and votes stop matching.', 'It changes district lines, not who can vote.', 'It is about voting districts inside a country.'],
      ['By packing the other side’s voters into a few districts and cracking the rest across many districts, mapmakers waste the other side’s votes.', 'It gives some voters two votes.', 'It moves voters to new homes.'],
      ['Right. Packing and cracking.', 'Each voter still has one vote.', 'Voters stay put; the lines move.'],
      ['Courts in several U.S. states, including Pennsylvania and North Carolina, have ordered district maps redrawn after ruling them unfair.', 'The census counts the population every 10 years.', 'The United Nations settles a border between two countries.'],
      ['Right. Real cases about district lines.', 'That is reapportionment data, not drawing district lines.', 'That is about countries, not voting districts.']),
    E(4, '4.9', 'Explain how supranational organizations can challenge state sovereignty.',
      ['When countries join a supranational group, they give up some control over their own decisions.', 'Joining a supranational group gives each member more control over trade.', 'Supranational groups replace national governments completely.'],
      ['Right. Shared rules limit each member.', 'Members follow SHARED trade rules, so each has less control alone.', 'Members keep their own governments.'],
      ['Members agree to follow shared rules, like common trade rules or a shared currency, so they cannot set those policies alone.', 'Members elect one president for all of them.', 'The group erases the borders on the map.'],
      ['Right. Shared rules = less independent control.', 'There is no single president.', 'Borders still exist.'],
      ['Countries that use the euro let the European Central Bank set their interest rates.', 'The U.S. Constitution divides power between the states and the national government.', 'A city council passes a new zoning law.'],
      ['Right. A real power given to a supranational body.', 'That is federalism inside one country.', 'That is local government.']),
    E(4, '4.4', 'Explain why some borders in Africa have caused conflict.',
      ['Many African borders were superimposed by European powers and do not match where ethnic groups live.', 'Most African borders follow the cultures of the people who live there.', 'African borders were all drawn by local leaders after independence.'],
      ['Right. Superimposed boundaries.', 'Many cut across ethnic groups.', 'Most were drawn by European colonizers.'],
      ['Borders drawn by European powers around the time of the Berlin Conference (1884–85) split some groups across countries and put rivals inside one state, creating centrifugal tension.', 'The borders all follow mountain ranges.', 'The borders were drawn before anyone lived there.'],
      ['Right. Split and mixed groups cause tension.', 'Many are straight lines, not mountains.', 'That would be antecedent, and Africa was full of people.'],
      ['The Somali people are split among Somalia, Ethiopia, Kenya, and Djibouti.', 'The 49th parallel between the U.S. and Canada.', 'The Rio Grande between Texas and Mexico.'],
      ['Right. One group split by superimposed borders.', 'That is a geometric border, not an African example.', 'That is a physical border in North America.']),
    // Unit 5
    E(5, '5.8', 'Explain why dairy and vegetable farms are closest to the city in the von Thünen model.',
      ['Dairy farms and market gardens sit in the ring closest to the market.', 'Dairy farms sit in the outer ranching ring.', 'Dairy farms go wherever the soil is best, no matter the distance.'],
      ['Right. The first ring.', 'Ranching is the OUTER ring.', 'Von Thünen assumes the same soil everywhere; distance decides.'],
      ['Milk and fresh vegetables spoil fast and cost a lot to ship, so farmers pay high land rents near the city to reach the market quickly.', 'Cows cannot walk far.', 'Land near the city is the cheapest.'],
      ['Right. Perishable + costly to ship = close in.', 'That is not the reason; it is about spoiling and shipping.', 'Backward: land near the city costs the MOST.'],
      ['Truck farms in New Jersey grow fresh vegetables for nearby New York City.', 'Cattle ranches on the Great Plains, far from big cities.', 'Wheat farms in Kansas.'],
      ['Right. Perishable crops close to a big market.', 'That is the outer ring.', 'That is the grain ring.']),
    E(5, '5.5', 'Explain one negative effect of the Green Revolution on the environment.',
      ['In some places, the Green Revolution has harmed water and soil.', 'The Green Revolution lowered crop yields.', 'The Green Revolution used no chemicals, so it had no effect on the land.'],
      ['Right. Yields went up, but at an environmental cost.', 'Yields went UP.', 'It relied on fertilizer and pesticides.'],
      ['High-yield crops need lots of water, fertilizer, and pesticides, and overuse drains aquifers and pollutes rivers and soil.', 'The new seeds grow only in cold climates.', 'The Green Revolution banned farm machines.'],
      ['Right. Heavy inputs cause the damage.', 'They were bred for warm places like India and Mexico.', 'It used more machines, not fewer.'],
      ['In Punjab, India, heavy pumping to irrigate rice and wheat has made groundwater levels fall fast.', 'The Dust Bowl on the Great Plains in the 1930s.', 'Shifting cultivation in the Amazon rain forest.'],
      ['Right. A Green Revolution region with a water problem.', 'That came before the Green Revolution and had other causes.', 'That is a traditional method, not the Green Revolution.']),
    E(5, '5.10', 'Explain how clearing forest for farming affects the environment.',
      ['Clearing forest for farms and ranches destroys habitat and adds to climate change.', 'Clearing forest for farms increases biodiversity.', 'Clearing forest has no real effect on the environment.'],
      ['Right. Two big effects.', 'It reduces biodiversity.', 'It has major effects.'],
      ['Cutting and burning trees destroys animals’ homes and releases stored carbon, and bare soil washes away.', 'Trees use up the oxygen in the air.', 'Ranches take up less land than forests.'],
      ['Right. Habitat, carbon, and erosion.', 'Trees MAKE oxygen.', 'The ranch replaces the forest on the same land.'],
      ['Large areas of the Brazilian Amazon have been cleared for cattle pastures and soybean fields.', 'Terraced rice paddies in Bali.', 'Rooftop gardens in New York City.'],
      ['Right. A real case of forest cleared for farming.', 'That is a long-lasting way to farm hills, not clearing forest.', 'That adds green space; it does not clear forest.']),
    E(5, '5.9', 'Explain how the global system of agriculture links consumers to farmers far away.',
      ['Many foods eaten in rich countries are grown in other countries and shipped long distances.', 'Most food is now grown within 10 miles of where it is eaten.', 'Only luxury foods are traded between countries.'],
      ['Right. Food chains are global.', 'Most food travels much farther.', 'Everyday foods like bananas, rice, and soybeans are traded too.'],
      ['Refrigerated shipping, trade deals, and big agribusinesses move crops from places with warm climates or cheaper land and labor to buyers who pay more.', 'Rich countries cannot grow any food.', 'Shipping food is banned.'],
      ['Right. Technology and trade make it possible.', 'Rich countries grow lots of food, but not everything.', 'Shipping food is common.'],
      ['Most bananas sold in U.S. stores come from Central and South America.', 'A farmers market sells corn grown down the road.', 'Subsistence farmers grow food only for their own family.'],
      ['Right. A real global food link.', 'That is local food.', 'That food never enters the global system.']),
    // Unit 6
    E(6, '6.6', 'Explain why land near the CBD is used for offices and stores.',
      ['Businesses outbid other land uses for land in the center of the city.', 'Land near the CBD is the cheapest in the city.', 'Homes outbid stores for land downtown.'],
      ['Right. That is bid-rent.', 'It is the MOST expensive.', 'Stores and offices usually outbid homes downtown.'],
      ['The CBD is the easiest place for the most people to reach, so businesses that need many customers and workers will pay the highest rent.', 'Farms need the land downtown.', 'Tall buildings are cheaper to build.'],
      ['Right. Accessibility drives the price.', 'Farms are far from the CBD.', 'Tall buildings cost more; they are built because land is expensive.'],
      ['Skyscrapers crowd Midtown Manhattan and Chicago’s Loop, where land costs the most.', 'Big warehouses sit near a highway at the city’s edge.', 'Single-family homes on large lots in the suburbs.'],
      ['Right. The highest bid-rent land.', 'That is cheaper land farther out.', 'That is cheaper land farther out too.']),
    E(6, '6.10', 'Explain how gentrification changes a neighborhood.',
      ['Gentrification brings wealthier residents and new investment into an older, lower-income neighborhood.', 'Gentrification brings poorer residents into a rich neighborhood.', 'Gentrification is when a city tears down buildings for a highway.'],
      ['Right. That is the definition.', 'Backward.', 'That is a different urban change.'],
      ['As fixed-up homes and new shops raise property values and rents, some longtime residents and small businesses can no longer afford to stay.', 'Rents go down.', 'The city bans new businesses.'],
      ['Right. Rising costs cause displacement.', 'Rents usually go UP.', 'New businesses usually move IN.'],
      ['Rising rents in parts of Brooklyn, New York, have pushed out many longtime residents.', 'Suburban sprawl around Phoenix.', 'Redlining by banks in the 1930s.'],
      ['Right. A real gentrifying area.', 'That is new building at the edge.', 'Redlining pulled money OUT of neighborhoods.']),
    E(6, '6.11', 'Explain one problem caused by urban sprawl.',
      ['Urban sprawl makes people depend on cars and uses up farmland and open space.', 'Urban sprawl reduces traffic.', 'Urban sprawl makes cities denser.'],
      ['Right. Two key problems.', 'It usually increases driving.', 'Sprawl is LOW density.'],
      ['Homes, stores, and jobs are spread far apart, so walking and buses do not work well, and new neighborhoods are built on open land at the edge.', 'People live closer together.', 'Buildings get taller.'],
      ['Right. Spread out = cars needed.', 'That is the opposite of sprawl.', 'That is densification.'],
      ['Metro Atlanta spreads over a huge area, and many people have long car commutes.', 'Manhattan’s dense, walkable blocks.', 'Portland, Oregon’s urban growth boundary.'],
      ['Right. A classic sprawl example.', 'That is the opposite of sprawl.', 'That is a tool to LIMIT sprawl.']),
    E(6, '6.4', 'Explain why a primate city can create problems for a country.',
      ['A primate city can pull most of a country’s money, jobs, and people away from other regions.', 'A primate city spreads wealth evenly across a country.', 'A primate city is always smaller than the capital.'],
      ['Right. One city dominates.', 'It concentrates wealth.', 'A primate city is the LARGEST city, often the capital.'],
      ['When one city is far bigger than any other, government, business, and migrants crowd there, so other regions get less investment, and the city faces crowding and slums.', 'The rank-size rule says the 2nd city is twice as large.', 'Primate cities have no jobs.'],
      ['Right. Concentration causes the problems.', 'Rank-size says the 2nd city is HALF as large, and it is a different pattern.', 'They often have the most jobs.'],
      ['Bangkok is many times larger than any other city in Thailand.', 'In the United States, New York, Los Angeles, and Chicago come close to the rank-size pattern.', 'Germany has many mid-sized cities.'],
      ['Right. A classic primate city.', 'That is rank-size, not primate.', 'That is the opposite of a primate pattern.']),
    // Unit 7
    E(7, '7.7', 'Explain why many companies moved factories to countries with lower wages.',
      ['Many manufacturers moved production to places where labor costs less.', 'Factories moved to places with higher wages.', 'Factories moved only to be close to raw materials.'],
      ['Right. Cheap labor is a big location factor.', 'Backward.', 'Raw materials matter for some industries, but this move was about labor.'],
      ['Cheaper shipping, like container ships, and trade agreements let companies make goods where labor costs less and still sell them worldwide.', 'Workers in rich countries refused to work.', 'Tariffs got higher.'],
      ['Right. Shipping and trade deals made it pay.', 'That is not the reason.', 'Lower tariffs, not higher, made it easier.'],
      ['Maquiladoras in northern Mexico assemble cars, TVs, and electronics, mostly for the U.S. market.', 'A bakery opens near its customers.', 'Steel mills were built near coal in Pittsburgh.'],
      ['Right. Factories moved for labor costs.', 'That is about being near the market.', 'That is about raw materials (Weber).']),
    E(7, '7.4', 'Explain how microloans can help women in developing countries.',
      ['Microloans give women small amounts of money to start or grow a business.', 'Microloans are big loans to national governments.', 'Microloans pay women not to work.'],
      ['Right. Small loans, small businesses.', 'Those are large development loans.', 'They help women work.'],
      ['Many poor women cannot get regular bank loans, so a small loan lets them earn income, which can improve their family’s health and schooling.', 'Banks prefer to lend to women who own land.', 'The loans immediately lower the TFR.'],
      ['Right. Access to money leads to income.', 'Many poor women own no land, which is why regular loans are hard to get.', 'Any effect on fertility is indirect and slow.'],
      ['The Grameen Bank in Bangladesh, started by Muhammad Yunus, lends mostly to women.', 'The World Bank lends money to build a dam.', 'Credit cards in the United States.'],
      ['Right. A real microlending example.', 'That is a large loan to a government.', 'That is ordinary consumer credit.']),
    E(7, '7.5', 'Explain how world-systems theory describes global inequality.',
      ['World-systems theory says countries are linked in one global economy as core, semi-periphery, and periphery.', 'Every country passes through the same five stages.', 'Each country develops on its own, separate from others.'],
      ['Right. One linked system.', 'That is Rostow’s model.', 'World-systems says countries are LINKED.'],
      ['Core countries buy cheap raw materials and labor from the periphery and sell back high-value goods, so wealth flows toward the core.', 'Climate alone decides which countries are rich.', 'Periphery countries have no resources.'],
      ['Right. Unequal exchange.', 'That is environmental determinism.', 'Periphery countries often have lots of resources.'],
      ['The Democratic Republic of the Congo mines much of the world’s cobalt, which is made into phone and car batteries in other countries.', 'Britain’s take-off in the Industrial Revolution.', 'Japan’s age of high mass consumption.'],
      ['Right. Raw material from the periphery, value added elsewhere.', 'That is Rostow’s model.', 'That is Rostow too.']),
    E(7, '7.8', 'Explain how ecotourism can support sustainable development.',
      ['Ecotourism can earn money for a place while protecting its natural environment.', 'Ecotourism means building large resorts on beaches.', 'Ecotourism always harms nature more than other tourism.'],
      ['Right. Income plus protection.', 'That is mass tourism.', 'Done well, it does less harm.'],
      ['When tourists pay to see forests and wildlife, local people and governments have a reason to protect them instead of logging or clearing the land.', 'Tourists plant crops while they visit.', 'Ecotourism brings in new factories.'],
      ['Right. Protecting nature pays.', 'That is not how it works.', 'Ecotourism is a service, not factories.'],
      ['Costa Rica protects about a quarter of its land in parks and reserves, and nature tourism is a big part of its economy.', 'Huge cruise ships crowd into Venice.', 'Oil drilling in the Arctic.'],
      ['Right. A real ecotourism leader.', 'That is mass tourism with problems.', 'That is resource extraction.']),
    E(7, '7.1', 'Explain how the Industrial Revolution changed where people lived.',
      ['The Industrial Revolution pulled people from farms into cities.', 'The Industrial Revolution moved people from cities to farms.', 'The Industrial Revolution did not change where people lived.'],
      ['Right. Urbanization.', 'Backward.', 'It changed it a lot.'],
      ['Factories needed many workers in one place, and new farm machines meant fewer farmworkers were needed in the countryside.', 'Cities had more farmland.', 'Factories were built in remote forests.'],
      ['Right. Pull of factory jobs, push from farm machines.', 'Cities had LESS farmland.', 'Most factories were in or near towns and cities.'],
      ['Manchester, England, grew from a small town into a huge textile-factory city in the late 1700s and 1800s.', 'Rome under the Roman Empire.', 'Suburbs grew after World War II as more people owned cars.'],
      ['Right. A real Industrial Revolution city.', 'That was long before the Industrial Revolution.', 'That is a later change, caused by cars.'])
  ];

  function exList(u) { var out = []; EX.forEach(function (x, i) { if (u ? x.u === u : uOpen(x.u)) out.push(i); }); return out; }
  function para(x) { return x.c[0] + ' ' + x.b[0] + ' A real example: ' + x.e[0]; }
  function paraHtml(x) { return '<span class="ex-c">' + x.c[0] + '</span> <span class="ex-b">' + x.b[0] + '</span> <span class="ex-e">A real example: ' + x.e[0] + '</span>'; }
  function exRender(el, it, done, opts) {
    var x = EX[it.ei], test = opts && opts.test;
    var S = [
      { lab: 'Step 1 of 3: Pick the claim', hint: 'What happens? This is the main point.', o: x.c, w: x.cw, cls: 'ex-c', nm: 'claim' },
      { lab: 'Step 2 of 3: Pick the “because”', hint: 'Why does it happen? This is the cause.', o: x.b, w: x.bw, cls: 'ex-b', nm: 'because' },
      { lab: 'Step 3 of 3: Pick the real example', hint: 'A specific, real place or case.', o: x.e, w: x.ew, cls: 'ex-e', nm: 'example' }
    ];
    var first = [], s = 0, built = [];
    el.innerHTML = '<div class="qtxt">✍️ ' + x.p + ' ' + say(x.p) + '</div><div class="small">Build the answer in three taps: claim, because, real example.</div><div class="ex-built"></div><div class="ex-step"></div><div class="fb"></div>';
    var bEl = el.querySelector('.ex-built'), sEl = el.querySelector('.ex-step'), fEl = el.querySelector('.fb');
    function drawStep() {
      var st = S[s], ord = shuffle(st.o.map(function (o, i) { return i; }));
      sEl.innerHTML = '<div class="ex-lab">' + st.lab + '</div><div class="ex-hint">' + st.hint + ' ' + say(st.lab + '. ' + st.hint + ' ' + ord.map(function (k, n) { return 'ABCD'[n] + '. ' + st.o[k]; }).join(' ')) + '</div>' +
        '<div class="choices">' + ord.map(function (k, n) { return '<button class="choice" data-k="' + k + '"><b>' + 'ABCD'[n] + '</b><span>' + st.o[k] + '</span></button>'; }).join('') + '</div>';
      Array.prototype.forEach.call(sEl.querySelectorAll('.choice'), function (b) {
        b.onclick = function () {
          var k = +b.getAttribute('data-k'), ok = k === 0;
          if (first[s] == null) first[s] = { ok: ok, k: k };
          if (test) { next(); return; }
          if (ok) {
            fEl.innerHTML = '<div class="msg good">✅ ' + st.w[0] + ' ' + say(st.w[0]) + '</div>';
            next();
          } else {
            b.disabled = true; b.classList.add('wrong');
            fEl.innerHTML = '<div class="msg bad">❌ <b>Not this one.</b> ' + st.w[k] + ' ' + say(st.w[k]) + ' Try again.</div>';
          }
        };
      });
    }
    function next() {
      if (!test) { built.push('<span class="' + S[s].cls + '">' + (s === 2 ? 'A real example: ' : '') + S[s].o[0] + '</span>'); bEl.innerHTML = built.join(' '); }
      s++;
      if (s < 3) { drawStep(); return; }
      finish();
    }
    function finish() {
      var allOk = first[0].ok && first[1].ok && first[2].ok;
      var miss = [], why = [];
      first.forEach(function (f, i) { if (!f.ok) { miss.push(S[i].nm); why.push(S[i].nm.charAt(0).toUpperCase() + S[i].nm.slice(1) + ': “' + S[i].o[f.k] + '” ' + S[i].w[f.k]); } });
      var picked = allOk ? { t: 'Built it right on the first try', ok: true, why: 'All three parts were right.' } :
        { t: 'First try missed the ' + miss.join(' and the '), ok: false, why: why.join(' ') };
      if (test) { sEl.innerHTML = '<div class="msg info">Answer saved.</div>'; done(allOk, picked); return; }
      bEl.style.display = 'none';
      sEl.innerHTML = '';
      fEl.innerHTML = (allOk ? '<div class="msg good">✅ <b>All three right on the first try!</b> That is a full “Explain” answer: a claim, the reason, and a specific example.</div>' :
        '<div class="msg bad">❌ <b>Close.</b> You got there, but the first try missed the ' + miss.join(' and the ') + '. ' + why.join(' ') + ' ' + say(why.join(' ')) + '</div>') +
        '<div class="ex-model"><h4>📝 Model answer</h4>' + paraHtml(x) + ' ' + say(para(x), 'Read it') +
        '<div class="ex-key"><span class="ex-c">claim</span><span class="ex-b">because</span><span class="ex-e">real example</span></div></div>';
      done(allOk, picked);
    }
    drawStep();
  }
  HG.drill.explain = {
    name: 'Explain it', icon: '✍️', blurb: 'Build an AP “Explain” answer in three taps: the claim, the because, and a real example.',
    make: function (u, n) {
      var list = exList(u), out = [], deck = [];
      if (!list.length) return [];
      while (out.length < n) {
        if (!deck.length) deck = shuffle(list);
        var i = deck.pop(), x = EX[i];
        out.push({ u: x.u, t: x.t, ei: i, render: exRender, skill: 'explain', q: '✍️ ' + x.p,
          ch: [{ t: para(x), ok: true, why: 'A strong answer makes a claim, explains the cause, and names a specific real example.' }] });
      }
      return out;
    },
    count: function (u) { return exList(u).length; },
    _data: EX
  };
  HG.drillOrder.push('explain');
})();
