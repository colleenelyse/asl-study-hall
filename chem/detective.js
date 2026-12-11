/* asl.cool/chem: Chemistry Detective (2026-12-10). Someone in class worked a problem; one line is where it first goes
   wrong. The student taps that line on the notebook page, names the mistake, and fixes the answer.
   Every case is made fresh from a "mistake recipe" (R below): the right work and the wrong work are built side by side
   from the same numbers, so every line after the mistake follows correctly from it (it looks believable).
   Runs on the same step engine as every activity (C.flow), so Test Day, My Missed Questions, Show me how and the
   mastery maps all work. Clues = the engine's Hint button (crosses out lines; fewer stars). The "Certain" stamp is a
   bet on the student's own detective points only (double for a perfect case, nothing otherwise). Saved on this device. */
(function () {
  'use strict';
  var C = window.Chem;
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  var CIRC = ['①', '②', '③', '④', '⑤', '⑥'];
  var SUPD = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  var SUBD = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  function sup(n) { return String(n).split('').map(function (c) { return SUPD[c] || c; }).join(''); }
  function sub(n) { return n === 1 ? '' : String(n).split('').map(function (c) { return SUBD[c] || c; }).join(''); }
  /* numbers as people write them: up to d decimals, no trailing zeros; commas in big numbers */
  function nf(x, d) { var s = String(parseFloat(x.toFixed(d == null ? 2 : d))); var p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return p.join('.'); }
  function sg(x, n) { var s = Number(x.toPrecision(n)); return Math.abs(s) < 0.01 ? s.toPrecision(n) : nf(s, 6); }
  function sci(x) { var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (m >= 9.995) { m /= 10; e++; } return m.toFixed(2) + ' × 10' + sup(e); }
  function dot(s) { return /[.!?]$/.test(s) ? s : s + '.'; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function choiceFix(q, right, wrongs) { return { type: 'choice', q: q, right: right, wrongs: wrongs }; }
  function numFix(q, ans, unit, tol) { return { type: 'num', q: q, ans: ans, unit: unit, tol: tol == null ? Math.abs(ans) * 0.02 : tol }; }

  /* ======================= the mistake recipes ======================= */
  var R = [];
  function add(r) { R.push(r); }

  /* ---------- Unit 1: gases and density ---------- */
  add({ id: 'gk', u: 1, sk: 'g-calc', badge: '°C instead of kelvin', make: function () {
    var V1 = C.pick([1.5, 2.0, 2.5, 3.0, 4.0]), c1 = C.pick([17, 27, 37, 47]), c2 = c1 + C.pick([50, 100, 150, 200]);
    var K1 = c1 + 273, K2 = c2 + 273, ans = V1 * K2 / K1, wrong = V1 * c2 / c1;
    return { given: 'A balloon holds <b>' + V1.toFixed(1) + ' L</b> of gas at <b>' + c1 + ' °C</b>. It is warmed to <b>' + c2 + ' °C</b>, and the pressure stays the same. What is the new volume?',
      ok: ['V₁ ÷ T₁ = V₂ ÷ T₂', 'T₁ = ' + c1 + ' + 273 = ' + K1 + ' K, T₂ = ' + c2 + ' + 273 = ' + K2 + ' K', 'V₂ = ' + V1.toFixed(1) + ' × ' + K2 + ' ÷ ' + K1, 'V₂ = ' + nf(ans) + ' L'],
      bad: ['V₁ ÷ T₁ = V₂ ÷ T₂', 'T₁ = ' + c1 + ' °C, T₂ = ' + c2 + ' °C', 'V₂ = ' + V1.toFixed(1) + ' × ' + c2 + ' ÷ ' + c1, 'V₂ = ' + nf(wrong) + ' L'],
      at: 1, label: 'Used °C. Gas laws need kelvin (add 273).', decoys: ['Flipped the fraction: it should be T₁ ÷ T₂', 'Used Boyle’s law instead of Charles’s law'],
      fix: numFix('Fix it: what is the real new volume?', ans, 'L'),
      why: 'Gas laws only work in <b>kelvin</b>. In °C, ' + c2 + ' looks like ' + nf(c2 / c1, 1) + ' times as hot as ' + c1 + ', but in kelvin it is only ' + nf(K2 / K1) + ' times as hot.' };
  } });
  add({ id: 'gflip', u: 1, sk: 'g-calc', badge: 'Boyle’s law upside down', make: function () {
    var P1 = C.pick([1.0, 1.5, 2.0, 3.0]), V1 = C.pick([2.0, 3.0, 4.0, 6.0]), P2 = P1 * C.pick([2, 3, 0.5]);
    var ans = P1 * V1 / P2, wrong = V1 * P2 / P1, up = P2 > P1;
    return { given: 'A gas takes up <b>' + V1.toFixed(1) + ' L</b> at <b>' + P1.toFixed(1) + ' atm</b>. The pressure changes to <b>' + nf(P2) + ' atm</b>, and the temperature stays the same. What is the new volume?',
      ok: ['P₁ × V₁ = P₂ × V₂', 'V₂ = P₁ × V₁ ÷ P₂', 'V₂ = ' + P1.toFixed(1) + ' × ' + V1.toFixed(1) + ' ÷ ' + nf(P2), 'V₂ = ' + nf(ans) + ' L'],
      bad: ['P₁ × V₁ = P₂ × V₂', 'V₂ = V₁ × P₂ ÷ P₁', 'V₂ = ' + V1.toFixed(1) + ' × ' + nf(P2) + ' ÷ ' + P1.toFixed(1), 'V₂ = ' + nf(wrong) + ' L'],
      at: 1, label: 'Rearranged it wrong: more pressure squeezes a gas SMALLER', decoys: ['Forgot to change °C to kelvin', 'Should add the pressures instead of multiplying'],
      fix: numFix('Fix it: what is the real new volume?', ans, 'L'),
      why: 'Boyle’s law is <b>inverse</b>: pressure up, volume down. Here the pressure went ' + (up ? 'up' : 'down') + ', so the volume has to go ' + (up ? 'down' : 'up') + '. Their answer went the wrong way.' };
  } });
  add({ id: 'gmm', u: 1, sk: 'g-calc', badge: 'Mixed pressure units', make: function () {
    var atm = C.pick([0.5, 1.5, 2.0, 3.0]), mm = atm * 760, V1 = C.pick([2.0, 4.0, 6.0]), P2 = C.pick([1.0, 4.0, 2.5]);
    if (P2 === atm) P2 = 1.0;
    var ans = atm * V1 / P2, wrong = mm * V1 / P2;
    return { given: 'A gas is at <b>' + nf(mm, 0) + ' mmHg</b> and takes up <b>' + V1.toFixed(1) + ' L</b>. The pressure changes to <b>' + P2.toFixed(1) + ' atm</b> (same temperature). What is the new volume?',
      ok: ['P₁ = ' + nf(mm, 0) + ' ÷ 760 = ' + nf(atm) + ' atm', 'P₁ × V₁ = P₂ × V₂', 'V₂ = ' + nf(atm) + ' × ' + V1.toFixed(1) + ' ÷ ' + P2.toFixed(1), 'V₂ = ' + nf(ans) + ' L'],
      bad: ['P₁ = ' + nf(mm, 0) + ' atm', 'P₁ × V₁ = P₂ × V₂', 'V₂ = ' + nf(mm, 0) + ' × ' + V1.toFixed(1) + ' ÷ ' + P2.toFixed(1), 'V₂ = ' + nf(wrong) + ' L'],
      at: 0, label: 'Didn’t change mmHg to atm, so the two pressures were in different units', decoys: ['Should divide by V₁ instead of multiplying', 'Should have changed the volume to mL'],
      fix: numFix('Fix it: what is the real new volume?', ans, 'L'),
      why: '1 atm = 760 mmHg. Both pressures have to be in the same unit before they go in the same equation. A balloon of ' + nf(wrong) + ' L should look suspicious!' };
  } });
  add({ id: 'dflip', u: 1, sk: 'd-word', badge: 'Density upside down', make: function () {
    var D = C.pick([2.70, 0.92, 0.75, 7.87, 1.25, 0.60, 8.96]), V = C.pick([10.0, 20.0, 25.0, 40.0]), m = Math.round(D * V * 10) / 10;
    var ans = m / V, wrong = V / m;
    function fl(d) { return d > 1 ? 'More than 1.00 g/mL, so it sinks in water' : 'Less than 1.00 g/mL, so it floats in water'; }
    return { given: 'A block of mystery material has a mass of <b>' + m.toFixed(1) + ' g</b> and a volume of <b>' + V.toFixed(1) + ' mL</b>. What is its density? Will it float in water?',
      ok: ['m = ' + m.toFixed(1) + ' g, V = ' + V.toFixed(1) + ' mL', 'D = m ÷ V', 'D = ' + m.toFixed(1) + ' ÷ ' + V.toFixed(1), 'D = ' + nf(ans) + ' g/mL', fl(ans)],
      bad: ['m = ' + m.toFixed(1) + ' g, V = ' + V.toFixed(1) + ' mL', 'D = V ÷ m', 'D = ' + V.toFixed(1) + ' ÷ ' + m.toFixed(1), 'D = ' + nf(wrong) + ' g/mL', fl(wrong)],
      at: 1, label: 'Flipped the formula: density is mass ÷ volume', decoys: ['Should multiply mass × volume', 'Water’s density is 4.18 g/mL, not 1.00'],
      fix: numFix('Fix it: what is the real density?', ans, 'g/mL', Math.max(0.011, ans * 0.02)),
      why: 'Density is grams <b>per</b> mL, so grams go on top: m ÷ V. The flipped answer even got the float-or-sink question wrong.' };
  } });

  /* ---------- Unit 2: heat (calories first, like this year's class) ---------- */
  add({ id: 'dt', u: 2, sk: 'h-q', badge: 'ΔT is the change', make: function () {
    var m = C.pick([50, 100, 150, 200, 250]), Ti = ri(15, 25), Tf = Ti + ri(10, 40), dT = Tf - Ti, q = m * dT, wrong = m * Tf;
    return { given: '<b>' + m + ' g</b> of water warms from <b>' + Ti + ' °C</b> to <b>' + Tf + ' °C</b>. How much heat did it absorb? (Water: c = 1.00 cal/g·°C)',
      ok: ['q = m × c × ΔT', 'ΔT = ' + Tf + ' − ' + Ti + ' = ' + dT + ' °C', 'q = ' + m + ' × 1.00 × ' + dT, 'q = ' + nf(q) + ' cal'],
      bad: ['q = m × c × ΔT', 'ΔT = ' + Tf + ' °C', 'q = ' + m + ' × 1.00 × ' + Tf, 'q = ' + nf(wrong) + ' cal'],
      at: 1, label: 'ΔT is the CHANGE in temperature (final − start), not the final temperature', decoys: ['Used the wrong c for water', 'Should divide by the mass instead of multiplying'],
      fix: numFix('Fix it: how much heat did it really absorb?', q, 'cal'),
      why: 'Δ means “change in.” The water only warmed up ' + dT + ' degrees, so that is the ΔT that goes in the equation.' };
  } });
  add({ id: 'cmass', u: 2, sk: 'c-metal', badge: 'Water’s mass for the water', make: function () {
    var M = C.pick([['aluminum', 0.215], ['iron', 0.108], ['copper', 0.092]]), mm = C.pick([50.0, 75.0, 100.0]), mw = C.pick([125.0, 150.0, 200.0]), Ti = C.pick([20.0, 22.0, 25.0]);
    var Tf = Math.round((mm * M[1] * 100 + mw * Ti) / (mm * M[1] + mw) * 10) / 10, dTw = Math.round((Tf - Ti) * 10) / 10, dTm = Math.round((100 - Tf) * 10) / 10;
    var qw = mw * dTw, c = qw / (mm * dTm), qb = mm * dTw, cb = qb / (mm * dTm);
    return { given: 'A <b>' + nf(mm, 1) + ' g</b> piece of mystery metal at <b>100.0 °C</b> is dropped into <b>' + nf(mw, 1) + ' g</b> of water at <b>' + Ti.toFixed(1) + ' °C</b>. Both end at <b>' + Tf.toFixed(1) + ' °C</b>. Find the metal’s specific heat, c. (Water: c = 1.00 cal/g·°C)',
      ok: ['Water: ΔT = ' + Tf.toFixed(1) + ' − ' + Ti.toFixed(1) + ' = ' + dTw.toFixed(1) + ' °C', 'q(water) = ' + nf(mw, 1) + ' × 1.00 × ' + dTw.toFixed(1) + ' = ' + nf(qw, 1) + ' cal', 'Metal: ΔT = 100.0 − ' + Tf.toFixed(1) + ' = ' + dTm.toFixed(1) + ' °C', 'c = ' + nf(qw, 1) + ' ÷ (' + nf(mm, 1) + ' × ' + dTm.toFixed(1) + ')', 'c = ' + c.toFixed(3) + ' cal/g·°C'],
      bad: ['Water: ΔT = ' + Tf.toFixed(1) + ' − ' + Ti.toFixed(1) + ' = ' + dTw.toFixed(1) + ' °C', 'q(water) = ' + nf(mm, 1) + ' × 1.00 × ' + dTw.toFixed(1) + ' = ' + nf(qb, 1) + ' cal', 'Metal: ΔT = 100.0 − ' + Tf.toFixed(1) + ' = ' + dTm.toFixed(1) + ' °C', 'c = ' + nf(qb, 1) + ' ÷ (' + nf(mm, 1) + ' × ' + dTm.toFixed(1) + ')', 'c = ' + cb.toFixed(3) + ' cal/g·°C'],
      at: 1, label: 'Used the metal’s mass for the water. q(water) uses the WATER’s mass.', decoys: ['Should have used 4.18 for the water', 'Should add the two masses together'],
      fix: numFix('Fix it: what is the metal’s real c?', c, 'cal/g·°C', Math.max(0.003, c * 0.03)),
      why: 'The heat the water gained is measured with the <b>water</b>: its mass, its c, its ΔT. That same heat then goes into the metal’s equation. (The metal was ' + M[0] + '.)' };
  } });
  add({ id: 'tvh', u: 2, sk: 's-energy', badge: 'Temperature vs. heat', make: function () {
    var P = C.pick([['a bathtub of water', 40, 'a cup of tea', 80], ['a swimming pool', 27, 'a pot of boiling soup', 100], ['a lake', 15, 'a lit match', 600], ['a bucket of warm water', 35, 'a hot pan', 200]]);
    return { given: 'Which has more total thermal energy (heat energy): <b>' + P[0] + '</b> at ' + P[1] + ' °C, or <b>' + P[2] + '</b> at ' + P[3] + ' °C?',
      ok: [cap(P[2]) + ' is hotter: ' + P[3] + ' °C vs. ' + P[1] + ' °C', 'Hotter means its particles move faster on average', 'But ' + P[0] + ' has far, far more particles', 'So ' + P[0] + ' has more total thermal energy'],
      bad: [cap(P[2]) + ' is hotter: ' + P[3] + ' °C vs. ' + P[1] + ' °C', 'Hotter means its particles move faster on average', 'Hotter always means more heat energy', 'So ' + P[2] + ' has more total thermal energy'],
      at: 2, label: 'Mixed up temperature (the AVERAGE particle speed) with thermal energy (the TOTAL for all the particles)', decoys: ['Hotter means the particles move slower', 'Water can’t hold any thermal energy'],
      fix: choiceFix('Fix it: which has more total thermal energy?', cap(P[0]), [cap(P[2]), 'They have the same amount']),
      why: 'Temperature is the <b>average</b> speed of the particles. Thermal energy adds up <b>all</b> of them. A lot of warm stuff beats a little bit of very hot stuff.' };
  } });
  add({ id: 'hcphase', u: 2, sk: 'hc-multi', badge: 'Phase changes take heat', make: function () {
    var m = C.pick([10, 20, 25, 50]), a = C.pick([10, 20, 30]), b = C.pick([20, 30, 40, 50]);
    var q1 = m * 0.5 * a, q2 = m * 80, q3 = m * b, T = q1 + q2 + q3;
    return { given: 'How much heat does it take to turn <b>' + m + ' g of ice at −' + a + ' °C</b> into <b>water at ' + b + ' °C</b>? (Ice: c = 0.50 cal/g·°C. Water: c = 1.00 cal/g·°C. Melting: 80 cal/g.)',
      ok: ['Warm the ice: q₁ = ' + m + ' × 0.50 × ' + a + ' = ' + nf(q1) + ' cal', 'Melt it at 0 °C: q₂ = ' + m + ' × 80 = ' + nf(q2) + ' cal', 'Warm the water: q₃ = ' + m + ' × 1.00 × ' + b + ' = ' + nf(q3) + ' cal', 'Total = ' + nf(q1) + ' + ' + nf(q2) + ' + ' + nf(q3) + ' = ' + nf(T) + ' cal'],
      bad: ['Warm the ice: q₁ = ' + m + ' × 0.50 × ' + a + ' = ' + nf(q1) + ' cal', 'Melt it at 0 °C: the temperature doesn’t change, so q₂ = 0', 'Warm the water: q₃ = ' + m + ' × 1.00 × ' + b + ' = ' + nf(q3) + ' cal', 'Total = ' + nf(q1) + ' + 0 + ' + nf(q3) + ' = ' + nf(q1 + q3) + ' cal'],
      at: 1, label: 'Skipped the melting heat. Melting takes heat even though the temperature stays at 0 °C.', decoys: ['Ice and water have the same c', 'Should subtract the steps instead of adding them'],
      fix: numFix('Fix it: what is the real total?', T, 'cal'),
      why: 'On a heating curve, the flat part is a phase change: the heat goes into breaking the particles apart, not into speeding them up. Melting ' + m + ' g takes ' + nf(q2) + ' cal, the biggest step here.' };
  } });

  /* ---------- Unit 3: the atom and nuclear ---------- */
  var ISO = [['carbon', 'C', 6, 14], ['nitrogen', 'N', 7, 15], ['oxygen', 'O', 8, 18], ['chlorine', 'Cl', 17, 37], ['potassium', 'K', 19, 40], ['calcium', 'Ca', 20, 44], ['iron', 'Fe', 26, 56], ['copper', 'Cu', 29, 65], ['uranium', 'U', 92, 235]];
  add({ id: 'mprot', u: 3, sk: 'i-atom', badge: 'Atomic number = protons', make: function () {
    var e = C.pick(ISO), Z = e[2], A = e[3], N = A - Z;
    return { given: 'How many protons, neutrons, and electrons are in a neutral atom of <b>' + e[0] + '-' + A + '</b>? (The periodic table shows ' + e[0] + '’s atomic number is ' + Z + '.)',
      ok: ['Mass number (protons + neutrons) = ' + A, 'Protons = atomic number = ' + Z, 'Neutrons = ' + A + ' − ' + Z + ' = ' + N, 'Neutral atom: electrons = protons = ' + Z],
      bad: ['Mass number (protons + neutrons) = ' + A, 'Protons = ' + A, 'Neutrons = ' + A + ' − ' + A + ' = 0', 'Neutral atom: electrons = protons = ' + A],
      at: 1, label: 'Used the mass number for protons. Protons = the atomic number.', decoys: ['Neutrons always equal the atomic number', 'A neutral atom has no electrons'],
      fix: numFix('Fix it: how many neutrons does it really have?', N, 'neutrons', 0),
      why: 'The atomic number (' + Z + ') counts the protons, and the protons are what make it ' + e[0] + '. The mass number (' + A + ') counts protons AND neutrons together.' };
  } });
  var ISO2 = [['carbon', 6, 12, 14], ['oxygen', 8, 16, 18], ['chlorine', 17, 35, 37], ['uranium', 92, 235, 238], ['hydrogen', 1, 1, 3], ['potassium', 19, 39, 41]];
  add({ id: 'iso', u: 3, sk: 'i-atom', badge: 'Isotopes: neutrons change', make: function () {
    var e = C.pick(ISO2), Z = e[1], d = e[3] - e[2], N1 = e[2] - Z, N2 = e[3] - Z;
    return { given: '<b>' + cap(e[0]) + '-' + e[2] + '</b> and <b>' + e[0] + '-' + e[3] + '</b> are isotopes. How many neutrons does ' + e[0] + '-' + e[3] + ' have? (Atomic number: ' + Z + ')',
      ok: ['Both are ' + e[0] + ', so both have ' + Z + ' proton' + (Z > 1 ? 's' : ''), 'The mass number went up by ' + d, 'So ' + e[0] + '-' + e[3] + ' has ' + d + ' more neutron' + (d > 1 ? 's' : ''), 'Neutrons = ' + e[3] + ' − ' + Z + ' = ' + N2],
      bad: ['Both are ' + e[0] + ', so both have ' + Z + ' proton' + (Z > 1 ? 's' : ''), 'The mass number went up by ' + d, 'So ' + e[0] + '-' + e[3] + ' has ' + d + ' more electron' + (d > 1 ? 's' : ''), 'Neutrons stay the same: ' + e[2] + ' − ' + Z + ' = ' + N1],
      at: 2, label: 'Isotopes differ in NEUTRONS. Electrons are almost massless, so they don’t change the mass number.', decoys: ['Isotopes have different numbers of protons', 'The mass number went down, not up'],
      fix: numFix('Fix it: how many neutrons does ' + e[0] + '-' + e[3] + ' really have?', N2, 'neutrons', 0),
      why: 'The mass number counts protons + neutrons. Same element = same protons, so a bigger mass number means more <b>neutrons</b>.' };
  } });
  add({ id: 'half', u: 3, sk: 'n-half', badge: 'Halve it again and again', make: function () {
    var M = C.pick([64, 80, 96, 160, 240, 320]), h = C.pick([2, 5, 8, 12]), un = C.pick(['days', 'years']), k = C.pick([3, 4]) /* 2 half-lives: ÷ 4 either way, so the trap can't show */, t = k * h;
    var ans = M / Math.pow(2, k), wrong = M / (2 * k), chain = [M]; for (var i = 1; i <= k; i++) chain.push(M / Math.pow(2, i));
    return { given: 'A sample has <b>' + M + ' g</b> of a radioactive isotope. Its half-life is <b>' + h + ' ' + un + '</b>. How much is left after <b>' + t + ' ' + un + '</b>?',
      ok: ['Half-lives = ' + t + ' ÷ ' + h + ' = ' + k, 'Each half-life cuts it in half, ' + k + ' times in a row', chain.map(function (x) { return nf(x); }).join(' → '), 'Left: ' + nf(ans) + ' g'],
      bad: ['Half-lives = ' + t + ' ÷ ' + h + ' = ' + k, 'Divide by 2 × ' + k + ' = ' + 2 * k, M + ' ÷ ' + 2 * k, 'Left: ' + nf(wrong, 1) + ' g'],
      at: 1, label: 'Divided by 2 × (number of half-lives). You halve it again and again instead.', decoys: ['Counted the number of half-lives wrong', 'After a half-life, the amount doubles'],
      fix: numFix('Fix it: how much is really left?', ans, 'g', ans * 0.01),
      why: 'Each half-life halves what is <b>left</b>: ' + chain.map(function (x) { return nf(x); }).join(' → ') + '. That is ÷ 2, ' + k + ' times (÷ ' + Math.pow(2, k) + '), not ÷ ' + 2 * k + '.' };
  } });
  add({ id: 'decay', u: 3, sk: 'n-decay', badge: 'Alpha: −4 and −2', make: function () {
    var P = C.pick([['uranium', 'U', 238, 92, 'thorium', 'Th', 'radium', 'Ra'], ['radium', 'Ra', 226, 88, 'radon', 'Rn', 'polonium', 'Po'], ['radon', 'Rn', 222, 86, 'polonium', 'Po', 'lead', 'Pb'], ['polonium', 'Po', 210, 84, 'lead', 'Pb', 'mercury', 'Hg']]);
    var A = P[2], Z = P[3], good = P[4] + '-' + (A - 4), badN = P[6] + '-' + (A - 2);
    return { given: '<b>' + cap(P[0]) + '-' + A + '</b> (atomic number ' + Z + ') gives off an <b>alpha particle</b>, ⁴₂He. What does it turn into?',
      ok: ['An alpha particle: mass number 4, atomic number 2', 'New mass number = ' + A + ' − 4 = ' + (A - 4), 'New atomic number = ' + Z + ' − 2 = ' + (Z - 2), 'Element ' + (Z - 2) + ' is ' + P[4] + ': ' + good],
      bad: ['An alpha particle: mass number 4, atomic number 2', 'New mass number = ' + A + ' − 2 = ' + (A - 2), 'New atomic number = ' + Z + ' − 4 = ' + (Z - 4), 'Element ' + (Z - 4) + ' is ' + P[6] + ': ' + badN],
      at: 1, label: 'Swapped the numbers: alpha takes 4 off the MASS number and 2 off the ATOMIC number', decoys: ['Alpha decay adds to the mass number', 'Alpha decay never changes the element'],
      fix: choiceFix('Fix it: what does it really turn into?', cap(good), [cap(badN), cap(P[0]) + '-' + (A - 4), cap(P[4]) + '-' + A]),
      why: 'The top numbers (mass) and the bottom numbers (atomic) each have to add up on both sides: ' + A + ' = ' + (A - 4) + ' + 4 and ' + Z + ' = ' + (Z - 2) + ' + 2.' };
  } });

  /* ---------- Unit 4: periodic table and ions ---------- */
  var IONS = [['sodium', 'Na', 11, 1, 1], ['magnesium', 'Mg', 12, 1, 2], ['aluminum', 'Al', 13, 1, 3], ['potassium', 'K', 19, 1, 1], ['calcium', 'Ca', 20, 1, 2],
    ['oxygen', 'O', 8, 0, 2], ['sulfur', 'S', 16, 0, 2], ['fluorine', 'F', 9, 0, 1], ['chlorine', 'Cl', 17, 0, 1], ['nitrogen', 'N', 7, 0, 3]];
  function ion(sym, n, pos) { return sym + (n > 1 ? sup(n) : '') + (pos ? '⁺' : '⁻'); }
  add({ id: 'ionsign', u: 4, sk: 'ion', badge: 'Ion charge signs', make: function () {
    var e = C.pick(IONS), lose = !!e[3], n = e[4], Z = e[2], v = lose ? n : 8 - n, el = lose ? Z - n : Z + n;
    var right = ion(e[1], n, lose), flip = ion(e[1], n, !lose), ch = n + (lose ? '+' : '−'), chf = n + (lose ? '−' : '+');
    return { given: 'What ion does <b>' + e[0] + '</b> (atomic number ' + Z + ') form?',
      ok: [cap(e[0]) + ' has ' + v + ' valence electron' + (v > 1 ? 's' : ''), lose ? 'Easier to lose ' + n + ' than to gain ' + (8 - n) + ', so it loses ' + n : 'Easier to gain ' + n + ' than to lose ' + v + ', so it gains ' + n, Z + ' protons and ' + el + ' electrons', (lose ? 'More protons than electrons: charge ' : 'More electrons than protons: charge ') + ch, 'Ion: ' + right],
      bad: [cap(e[0]) + ' has ' + v + ' valence electron' + (v > 1 ? 's' : ''), lose ? 'Easier to lose ' + n + ' than to gain ' + (8 - n) + ', so it loses ' + n : 'Easier to gain ' + n + ' than to lose ' + v + ', so it gains ' + n, Z + ' protons and ' + el + ' electrons', (lose ? 'Losing electrons makes it negative: charge ' : 'Gaining electrons makes it positive: charge ') + chf, 'Ion: ' + flip],
      at: 3, label: lose ? 'Got the sign backward: losing NEGATIVE electrons leaves a POSITIVE ion' : 'Got the sign backward: gaining NEGATIVE electrons makes a NEGATIVE ion', decoys: ['Counted the valence electrons wrong', lose ? 'Metals gain electrons; they never lose them' : 'Nonmetals lose electrons; they never gain them'],
      fix: choiceFix('Fix it: which ion does it really form?', right, [flip, ion(e[1], n === 1 ? 2 : n - 1, lose), ion(e[1], 8 - n === n ? n + 1 : 8 - n, !lose)]),
      why: 'Electrons are negative. ' + (lose ? 'Take some away and the protons outnumber them: <b>positive</b>.' : 'Add more and they outnumber the protons: <b>negative</b>.') + ' Count it: ' + Z + ' − ' + el + ' = ' + (Z - el > 0 ? '+' : '−') + Math.abs(Z - el) + '.' };
  } });
  add({ id: 'radius', u: 4, sk: 't-rad', badge: 'Atomic radius trend', make: function () {
    var row = Math.random() < 0.5, h;
    if (row) {
      h = C.pick([['sodium', 11, 'chlorine', 17, 3], ['lithium', 3, 'fluorine', 9, 2], ['magnesium', 12, 'sulfur', 16, 3], ['potassium', 19, 'bromine', 35, 4]]);
      var A = h[0], B = h[2];
      return { given: 'Which atom is bigger: <b>' + (Math.random() < 0.5 ? A + '</b> or <b>' + B : B + '</b> or <b>' + A) + '</b>?',
        ok: ['Both are in period ' + h[4] + ': the same number of shells', cap(B) + ' has more protons (' + h[3] + ' vs. ' + h[1] + ')', 'More protons pull the same shells in tighter', 'So ' + A + ' is bigger'],
        bad: ['Both are in period ' + h[4] + ': the same number of shells', cap(B) + ' has more protons (' + h[3] + ' vs. ' + h[1] + ')', 'More protons make the atom bigger', 'So ' + B + ' is bigger'],
        at: 2, label: 'Backward trend: across a row, more protons pull tighter, so atoms get SMALLER', decoys: ['Atoms in the same row have different numbers of shells', 'Electrons don’t affect an atom’s size'],
        fix: choiceFix('Fix it: which atom is really bigger?', cap(A), [cap(B), 'They are the same size']),
        why: 'Same row = same shells. The atom with more protons pulls those shells in closer, so going → across a row, atoms get <b>smaller</b>.' };
    }
    h = C.pick([['lithium', 3, 2, 'potassium', 19, 4], ['fluorine', 9, 2, 'bromine', 35, 4], ['oxygen', 8, 2, 'sulfur', 16, 3], ['sodium', 11, 3, 'rubidium', 37, 5]]);
    return { given: 'Which atom is bigger: <b>' + h[0] + '</b> or <b>' + h[3] + '</b>?',
      ok: ['Both are in the same group (column)', cap(h[3]) + ' has more protons (' + h[4] + ' vs. ' + h[1] + ')', 'But ' + h[3] + ' has more shells (' + h[5] + ' vs. ' + h[2] + '), and new shells are farther out', 'So ' + h[3] + ' is bigger'],
      bad: ['Both are in the same group (column)', cap(h[3]) + ' has more protons (' + h[4] + ' vs. ' + h[1] + ')', 'More protons pull the electrons in tighter', 'So ' + h[0] + ' is bigger'],
      at: 2, label: 'Forgot the shells: going DOWN a group, each new shell makes atoms BIGGER', decoys: ['Atoms in the same group have the same number of protons', 'Electrons don’t affect an atom’s size'],
      fix: choiceFix('Fix it: which atom is really bigger?', cap(h[3]), [cap(h[0]), 'They are the same size']),
      why: 'Going ↓ down a group, every row adds a whole new shell farther out. That wins over the extra protons, so atoms get <b>bigger</b>.' };
  } });

  /* ---------- Unit 6: covalent ---------- */
  function enOf(s) { return C.ptBy && C.ptBy[s] ? C.ptBy[s].en : { C: 2.55, O: 3.44, H: 2.2, N: 3.04, Cl: 3.16 }[s]; }
  add({ id: 'npmol', u: 6, sk: 'polarity', badge: 'Polar bonds vs. polar molecules', make: function () {
    var M = C.pick([['CO₂', 'C', 'O', 'linear (O=C=O)', 1], ['CCl₄', 'C', 'Cl', 'tetrahedral (4 Cl spread evenly)', 1], ['H₂O', 'O', 'H', 'bent (2 lone pairs on O)', 0], ['NH₃', 'N', 'H', 'trigonal pyramidal (1 lone pair on N)', 0]]);
    var d = Math.abs(enOf(M[1]) - enOf(M[2])), hi = enOf(M[1]) > enOf(M[2]) ? M[1] : M[2], lo = hi === M[1] ? M[2] : M[1];
    var l0 = M[1] + '–' + M[2] + ': ' + enOf(hi).toFixed(2) + ' − ' + enOf(lo).toFixed(2) + ' = ' + d.toFixed(2) + ', so the bonds are polar';
    if (M[4]) return { given: 'Is <b>' + M[0] + '</b> a polar or nonpolar molecule?',
      ok: [l0, 'Shape: ' + M[3], 'The pulls point in opposite directions and cancel', 'So ' + M[0] + ' is a nonpolar molecule'],
      bad: [l0, 'Shape: ' + M[3], 'Polar bonds always make a polar molecule', 'So ' + M[0] + ' is a polar molecule'],
      at: 2, label: 'Polar bonds don’t always make a polar molecule: in a symmetrical shape the pulls cancel', decoys: ['Subtracted the electronegativities backward', 'Only ionic bonds can be polar'],
      fix: choiceFix('Fix it: is ' + M[0] + ' really polar or nonpolar?', 'Nonpolar molecule', ['Polar molecule', 'Ionic']),
      why: 'Think tug-of-war: equal teams pulling in opposite directions. Each bond pulls, but the shape is <b>symmetrical</b>, so the pulls cancel.' };
    var wrongShape = M[0] === 'H₂O' ? 'straight line (H–O–H)' : 'flat triangle (trigonal planar)';
    return { given: 'Is <b>' + M[0] + '</b> a polar or nonpolar molecule?',
      ok: [l0, 'Shape: ' + M[3], 'The pulls all lean toward ' + M[1] + ' and don’t cancel', 'So ' + M[0] + ' is a polar molecule'],
      bad: [l0, 'Shape: ' + wrongShape, 'The pulls are spread evenly and cancel', 'So ' + M[0] + ' is a nonpolar molecule'],
      at: 1, label: 'Wrong shape: the lone pairs push the bonds together, so the pulls don’t cancel', decoys: ['Subtracted the electronegativities backward', 'Polar bonds always cancel'],
      fix: choiceFix('Fix it: is ' + M[0] + ' really polar or nonpolar?', 'Polar molecule', ['Nonpolar molecule', 'Ionic']),
      why: 'Lone pairs take up room and bend the molecule, so it is <b>lopsided</b>: one side is a little negative, and the other is a little positive.' };
  } });
  add({ id: 'covred', u: 6, sk: 'names', badge: 'Covalent: keep the numbers', make: function () {
    var M = C.pick([['dinitrogen tetroxide', 'N₂O₄', 'NO₂', 'di = 2 nitrogens, tetra = 4 oxygens', 'N₄O₂'], ['tetraphosphorus decoxide', 'P₄O₁₀', 'P₂O₅', 'tetra = 4 phosphorus, deca = 10 oxygens', 'P₁₀O₄'],
      ['diboron hexahydride', 'B₂H₆', 'BH₃', 'di = 2 borons, hexa = 6 hydrogens', 'B₆H₂'], ['dinitrogen tetrafluoride', 'N₂F₄', 'NF₂', 'di = 2 nitrogens, tetra = 4 fluorines', 'N₄F₂'], ['disulfur dichloride', 'S₂Cl₂', 'SCl', 'di = 2 sulfurs, di = 2 chlorines', 'SCl₂']]);
    return { given: 'Write the formula for <b>' + M[0] + '</b>.',
      ok: ['Both elements are nonmetals, so it is covalent', 'Covalent names use prefixes for the exact count', M[3], 'Formula: ' + M[1]],
      bad: ['Both elements are nonmetals, so it is covalent', 'Covalent names use prefixes for the exact count', M[3], 'Reduce it to the simplest ratio: ' + M[2]],
      at: 3, label: 'Reduced the formula. Covalent formulas keep the exact numbers the prefixes give.', decoys: ['Should cross over the charges', 'Read the prefixes wrong'],
      fix: choiceFix('Fix it: what is the real formula?', M[1], [M[2], M[4]]),
      why: 'Only ionic formulas get reduced to the simplest ratio. In a covalent molecule, the prefixes count the actual atoms: ' + M[1] + ' really has those atoms.' };
  } });

  /* ---------- Unit 7: ionic ---------- */
  add({ id: 'prefixion', u: 7, sk: 'names', badge: 'Ionic: no prefixes', make: function () {
    var M = C.pick([['CaCl₂', 'calcium', 'Ca', 'chloride', 'Cl', 'two Cl', 'calcium dichloride'], ['MgBr₂', 'magnesium', 'Mg', 'bromide', 'Br', 'two Br', 'magnesium dibromide'], ['Na₂O', 'sodium', 'Na', 'oxide', 'O', 'two Na', 'disodium oxide'],
      ['AlCl₃', 'aluminum', 'Al', 'chloride', 'Cl', 'three Cl', 'aluminum trichloride'], ['K₂S', 'potassium', 'K', 'sulfide', 'S', 'two K', 'dipotassium sulfide']]);
    var right = M[1] + ' ' + M[3], pre = /^three/.test(M[5]) ? 'tri-' : 'di-';
    return { given: 'Name <b>' + M[0] + '</b>.',
      ok: [M[2] + ' is a metal and ' + M[4] + ' is a nonmetal, so it is ionic', 'Ionic names do NOT use prefixes', 'Metal first, then the nonmetal ending in -ide', 'Name: ' + right],
      bad: [M[2] + ' is a metal and ' + M[4] + ' is a nonmetal, so it is ionic', 'There are ' + M[5] + ', so use the prefix ' + pre, 'Metal first, then the nonmetal ending in -ide', 'Name: ' + M[6]],
      at: 1, label: 'Used a prefix on an ionic compound. Prefixes are only for covalent (two nonmetals).', decoys: ['The ending should be -ate', 'The nonmetal should go first'],
      fix: choiceFix('Fix it: what is the real name?', cap(right), [cap(M[6]), cap(M[1] + ' ' + { chloride: 'chlorine', bromide: 'bromine', oxide: 'oxygen', sulfide: 'sulfur' }[M[3]])]),
      why: 'In an ionic compound, the charges decide how many of each ion there are, so the name doesn’t need to count them. Prefixes are for covalent names, where nothing else tells you the count.' };
  } });
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  add({ id: 'cross', u: 7, sk: 'names', badge: 'Cross the charges', make: function () {
    var M = C.pick([['aluminum', 'Al', 3, 'oxygen', 'O', 2, 'oxide'], ['calcium', 'Ca', 2, 'chlorine', 'Cl', 1, 'chloride'], ['magnesium', 'Mg', 2, 'nitrogen', 'N', 3, 'nitride'],
      ['sodium', 'Na', 1, 'sulfur', 'S', 2, 'sulfide'], ['aluminum', 'Al', 3, 'chlorine', 'Cl', 1, 'chloride'], ['calcium', 'Ca', 2, 'phosphorus', 'P', 3, 'phosphide']]);
    var g = gcd(M[2], M[5]), a = M[5] / g, b = M[2] / g, F = M[1] + sub(a) + M[4] + sub(b), one = M[1] + M[4], sw = M[1] + sub(b) + M[4] + sub(a);
    var name = M[0] + ' ' + M[6];
    return { given: 'Write the formula for <b>' + name + '</b>.',
      ok: ['Ions: ' + ion(M[1], M[2], 1) + ' and ' + ion(M[4], M[5], 0), 'The charges have to add up to zero', 'Cross the charges: ' + a + ' ' + M[1] + ' and ' + b + ' ' + M[4] + ' (' + a + ' × ' + M[2] + '+ = ' + a * M[2] + '+, ' + b + ' × ' + M[5] + '− = ' + b * M[5] + '−)', 'Formula: ' + F],
      bad: ['Ions: ' + ion(M[1], M[2], 1) + ' and ' + ion(M[4], M[5], 0), 'The charges have to add up to zero', 'One of each ion', 'Formula: ' + one],
      at: 2, label: 'Didn’t balance the charges. Cross them over so the total is zero.', decoys: ['Used prefixes', 'Wrote the nonmetal first'],
      fix: choiceFix('Fix it: what is the real formula?', F, [one, sw]),
      why: 'One of each gives ' + M[2] + '+ and ' + M[5] + '−: that doesn’t add to zero. ' + F + ' has ' + a * M[2] + '+ and ' + b * M[5] + '−, which cancel exactly.' };
  } });

  /* ---------- Unit 8: reactions ---------- */
  add({ id: 'subbal', u: 8, sk: 'eqbasics', badge: 'Balance with coefficients', make: function () {
    var E = C.pick([
      ['H₂ + O₂ → H₂O', 'O', 'H₂O', 'H', 'H₂', 4, 'H₂O₂', '2 H₂ + O₂ → 2 H₂O', 'H₂ + O₂ → H₂O₂', 'H₂ + O₂ → 2 H₂O'],
      ['Na + Cl₂ → NaCl', 'Cl', 'NaCl', 'Na', 'Na', 2, 'NaCl₂', '2 Na + Cl₂ → 2 NaCl', 'Na + Cl₂ → NaCl₂', 'Na + Cl₂ → 2 NaCl'],
      ['Mg + O₂ → MgO', 'O', 'MgO', 'Mg', 'Mg', 2, 'MgO₂', '2 Mg + O₂ → 2 MgO', 'Mg + O₂ → MgO₂', 'Mg + O₂ → 2 MgO']]);
    var L = E[4] === 'H₂' ? 2 : 1;
    return { given: 'Balance: <b>' + E[0] + '</b>',
      ok: ['Count ' + E[1] + ': 2 on the left, 1 on the right', 'Put a 2 in front: 2 ' + E[2] + ' (now 2 ' + E[1] + ' on each side)', 'Count ' + E[3] + ': ' + L + ' on the left, ' + E[5] + ' on the right, so 2 ' + E[4], 'Balanced: ' + E[7]],
      bad: ['Count ' + E[1] + ': 2 on the left, 1 on the right', 'Change ' + E[2] + ' to ' + E[6] + ' (now 2 ' + E[1] + ' on each side)', 'Count ' + E[3] + ': ' + L + ' on the left, ' + L + ' on the right ✓', 'Balanced: ' + E[8]],
      at: 1, label: 'Changed a subscript. That makes a different substance: balance only with coefficients (big numbers in front).', decoys: ['Counted the atoms wrong', 'Put the coefficient on the wrong side'],
      fix: choiceFix('Fix it: what is the real balanced equation?', E[7], [E[8], E[9]]),
      why: E[6] + ' is a completely different chemical from ' + E[2] + '. Subscripts are part of the substance’s identity; only the coefficients in front can change.' };
  } });
  add({ id: 'coefone', u: 8, sk: 'eqbasics', badge: 'Coefficients multiply everything', make: function () {
    var F = C.pick([[3, 'Ca(OH)₂', [['Ca', 1], ['O', 2], ['H', 2]]], [2, 'NaNO₃', [['Na', 1], ['N', 1], ['O', 3]]], [4, 'CO₂', [['C', 1], ['O', 2]]], [3, 'Mg(OH)₂', [['Mg', 1], ['O', 2], ['H', 2]]],
      [2, 'Al₂(SO₄)₃', [['Al', 2], ['S', 3], ['O', 12]]], [5, 'H₂O', [['H', 2], ['O', 1]]], [3, 'CH₄', [['C', 1], ['H', 4]]]]);
    var k = F[0], T = 0, Tb = 0, ok = [], bad = [];
    F[2].forEach(function (x, i) { T += k * x[1]; Tb += i ? x[1] : k * x[1]; ok.push(x[0] + ': ' + k + ' × ' + x[1] + ' = ' + k * x[1]); bad.push(i ? x[0] + ': ' + x[1] : x[0] + ': ' + k + ' × ' + x[1] + ' = ' + k * x[1]); });
    ok.push('Total atoms: ' + T); bad.push('Total atoms: ' + Tb);
    return { given: 'How many atoms of each element are in <b>' + k + ' ' + F[1] + '</b>? How many atoms in all?', ok: ok, bad: bad,
      at: 1, label: 'The coefficient in front multiplies EVERY atom in the formula, not just the first one', decoys: ['Subscripts should be added, not multiplied', 'Atoms inside parentheses don’t count'],
      fix: numFix('Fix it: how many atoms are there in all?', T, 'atoms', 0),
      why: k + ' ' + F[1] + ' means ' + k + ' whole copies of ' + F[1] + '. Every atom in it gets multiplied by ' + k + '.' };
  } });

  /* ---------- Unit 9: solutions and moles ---------- */
  add({ id: 'gmol', u: 9, sk: 'moles', badge: 'Grams aren’t moles', make: function () {
    var M = C.pick([['H₂O', 18.02], ['CO₂', 44.01], ['CH₄', 16.04], ['NH₃', 17.04], ['O₂', 32.00]]), mol = C.pick([0.500, 1.50, 2.00, 3.00]);
    var g = Math.round(mol * M[1] * 10) / 10, n = g / M[1];
    return { given: 'How many molecules are in <b>' + g.toFixed(1) + ' g of ' + M[0] + '</b>?',
      ok: ['Molar mass of ' + M[0] + ' = ' + M[1].toFixed(2) + ' g/mol', 'Moles = ' + g.toFixed(1) + ' ÷ ' + M[1].toFixed(2) + ' = ' + sg(n, 3) + ' mol', 'Molecules = ' + sg(n, 3) + ' × 6.02 × 10²³', 'Molecules = ' + sci(n * 6.02e23)],
      bad: ['Molar mass of ' + M[0] + ' = ' + M[1].toFixed(2) + ' g/mol', 'Moles = ' + g.toFixed(1) + ' mol', 'Molecules = ' + g.toFixed(1) + ' × 6.02 × 10²³', 'Molecules = ' + sci(g * 6.02e23)],
      at: 1, label: 'Used grams as if they were moles. Divide by the molar mass first.', decoys: ['Should multiply by the molar mass', 'Avogadro’s number is 6.02 × 10⁻²³'],
      fix: numFix('Fix it: how many moles is it really?', n, 'mol', Math.max(0.006, n * 0.01)),
      why: 'Grams and moles are different units, like dollars and dozens. The molar mass is the bridge: grams ÷ (g/mol) = moles. Then moles × 6.02 × 10²³ = molecules.' };
  } });
  add({ id: 'mlL', u: 9, sk: 'moles', badge: 'Molarity needs liters', make: function () {
    var mol = C.pick([0.25, 0.50, 0.10, 0.75]), mL = C.pick([250, 500, 125, 200]), L = mL / 1000, ans = mol / L, wrong = mol / mL;
    return { given: '<b>' + mol.toFixed(2) + ' mol</b> of NaCl is dissolved to make <b>' + mL + ' mL</b> of solution. What is the molarity?',
      ok: ['M = moles ÷ liters', 'V = ' + mL + ' mL = ' + nf(L, 3) + ' L', 'M = ' + mol.toFixed(2) + ' ÷ ' + nf(L, 3), 'M = ' + nf(ans) + ' M'],
      bad: ['M = moles ÷ liters', 'V = ' + mL, 'M = ' + mol.toFixed(2) + ' ÷ ' + mL, 'M = ' + sg(wrong, 2) + ' M'],
      at: 1, label: 'Used mL. Molarity needs LITERS (divide mL by 1000).', decoys: ['Should multiply moles × liters', 'Molarity uses grams, not moles'],
      fix: numFix('Fix it: what is the real molarity?', ans, 'M'),
      why: 'Molarity is moles per <b>liter</b>. ' + mL + ' mL is only ' + nf(L, 3) + ' L, so the solution is ' + nf(ans) + ' M, a normal amount, not a tiny ' + sg(wrong, 2) + ' M.' };
  } });
  add({ id: 'dil', u: 9, sk: 'moles', badge: 'Dilution upside down', make: function () {
    var M1 = C.pick([6.0, 12.0, 3.0, 2.0]), V2 = C.pick([500, 250, 1000]), M2 = C.pick([1.0, 0.50, 0.25]);
    var V1 = M2 * V2 / M1, wrong = M1 * V2 / M2;
    return { given: 'How much <b>' + M1.toFixed(1) + ' M</b> stock solution do you need to make <b>' + V2 + ' mL</b> of <b>' + M2.toFixed(2) + ' M</b> solution?',
      ok: ['M₁V₁ = M₂V₂', 'V₁ = M₂ × V₂ ÷ M₁', 'V₁ = ' + M2.toFixed(2) + ' × ' + V2 + ' ÷ ' + M1.toFixed(1), 'V₁ = ' + nf(V1, 1) + ' mL', 'Then add water up to ' + V2 + ' mL total'],
      bad: ['M₁V₁ = M₂V₂', 'V₁ = M₁ × V₂ ÷ M₂', 'V₁ = ' + M1.toFixed(1) + ' × ' + V2 + ' ÷ ' + M2.toFixed(2), 'V₁ = ' + nf(wrong, 1) + ' mL', 'Then add water up to ' + V2 + ' mL total'],
      at: 1, label: 'Rearranged it wrong: you need only a LITTLE of the strong stock', decoys: ['Should change mL to liters first', 'Should add the two molarities'],
      fix: numFix('Fix it: how much stock do you really need?', V1, 'mL'),
      why: 'The stock is stronger, so you need less of it than the final volume. Their answer (' + nf(wrong, 1) + ' mL) is more than the whole ' + V2 + ' mL you were making!' };
  } });

  /* ---------- Unit 10: stoichiometry ---------- */
  add({ id: 'ratio', u: 10, sk: 'stoich', badge: 'Mole ratio right side up', make: function () {
    var E = C.pick([['N₂ + 3 H₂ → 2 NH₃', 'H₂', 3, 'NH₃', 2], ['2 H₂ + O₂ → 2 H₂O', 'O₂', 1, 'H₂O', 2], ['4 Fe + 3 O₂ → 2 Fe₂O₃', 'Fe', 4, 'Fe₂O₃', 2],
      ['C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O', 'O₂', 5, 'CO₂', 3], ['2 Na + Cl₂ → 2 NaCl', 'Cl₂', 1, 'NaCl', 2]]);
    var have = E[2] * C.pick([1, 2, 3]), ans = have * E[4] / E[2], wrong = have * E[2] / E[4];
    return { given: '<b>' + E[0] + '</b><br>How many moles of ' + E[3] + ' can you make from <b>' + have + ' mol of ' + E[1] + '</b>?',
      ok: ['Balanced: ' + E[0], 'Mole ratio from the coefficients: ' + E[2] + ' ' + E[1] + ' : ' + E[4] + ' ' + E[3], 'mol ' + E[3] + ' = ' + have + ' × (' + E[4] + ' ÷ ' + E[2] + ')', 'mol ' + E[3] + ' = ' + nf(ans) + ' mol'],
      bad: ['Balanced: ' + E[0], 'Mole ratio from the coefficients: ' + E[2] + ' ' + E[1] + ' : ' + E[4] + ' ' + E[3], 'mol ' + E[3] + ' = ' + have + ' × (' + E[2] + ' ÷ ' + E[4] + ')', 'mol ' + E[3] + ' = ' + nf(wrong) + ' mol'],
      at: 2, label: 'Mole ratio upside down: what you HAVE goes on the bottom so it cancels', decoys: ['Should use the subscripts instead of the coefficients', 'Should change to grams first'],
      fix: numFix('Fix it: how many moles of ' + E[3] + ' really?', ans, 'mol'),
      why: 'Like a recipe: ' + E[2] + ' ' + E[1] + ' makes ' + E[4] + ' ' + E[3] + '. Put the unit you have (' + E[1] + ') on the bottom so it cancels: ' + have + ' × ' + E[4] + '/' + E[2] + '.' };
  } });
  add({ id: 'yield', u: 10, sk: 'stoich', badge: 'Percent yield ≤ 100%', make: function () {
    var T = C.pick([25.0, 40.0, 12.5, 50.0]), pct = C.pick([60, 75, 80, 90, 64]), A = Math.round(T * pct / 10) / 10, ans = A / T * 100, wrong = T / A * 100;
    return { given: 'The theoretical yield is <b>' + T.toFixed(1) + ' g</b>. In the lab you made <b>' + A.toFixed(1) + ' g</b>. What is the percent yield?',
      ok: ['% yield = actual ÷ theoretical × 100', 'Actual = ' + A.toFixed(1) + ' g (what you made); theoretical = ' + T.toFixed(1) + ' g (the most possible)', '% yield = ' + A.toFixed(1) + ' ÷ ' + T.toFixed(1) + ' × 100 = ' + nf(ans, 1) + '%', 'Under 100%: some product was lost, as usual'],
      bad: ['% yield = actual ÷ theoretical × 100', 'Actual = ' + A.toFixed(1) + ' g (what you made); theoretical = ' + T.toFixed(1) + ' g (the most possible)', '% yield = ' + T.toFixed(1) + ' ÷ ' + A.toFixed(1) + ' × 100 = ' + nf(wrong, 1) + '%', 'Over 100%: we made more than expected!'],
      at: 2, label: 'Flipped the fraction: it is actual ÷ theoretical, and a yield over 100% means something went wrong', decoys: ['Forgot to multiply by 100', 'The theoretical yield is what you made in the lab'],
      fix: numFix('Fix it: what is the real percent yield?', ans, '%', 0.6),
      why: 'The theoretical yield is the <b>most</b> you could possibly make. You can’t make more than the most, so a real percent yield is 100% or less.' };
  } });

  /* ---------- Unit 11: acids and bases ---------- */
  add({ id: 'strong', u: 11, sk: 'acids', badge: 'Strong vs. concentrated', make: function () {
    var P = C.pick([['0.001 M', 'HCl', 'hydrochloric acid', '6.0 M', 'CH₃COOH', 'acetic acid'], ['0.01 M', 'HNO₃', 'nitric acid', '5.0 M', 'HF', 'hydrofluoric acid'], ['0.005 M', 'HBr', 'hydrobromic acid', '3.0 M', 'H₂CO₃', 'carbonic acid']]);
    var sA = P[0] + ' ' + P[1], sB = P[3] + ' ' + P[4], first = Math.random() < 0.5;
    return { given: 'Which is the <b>strong</b> acid: <b>' + (first ? sA : sB) + '</b> or <b>' + (first ? sB : sA) + '</b>?',
      ok: ['Strong means it breaks apart (ionizes) completely in water', P[1] + ' (' + P[2] + ') is a strong acid: it breaks apart 100%', P[4] + ' (' + P[5] + ') is weak: only a little of it breaks apart', 'So ' + P[1] + ' is the strong acid, even though it is dilute'],
      bad: ['Strong means there is a lot of acid in the water', P[3] + ' is way more than ' + P[0], 'So the ' + P[4] + ' solution has much more acid in it', 'So ' + P[4] + ' is the strong acid'],
      at: 0, label: 'Mixed up STRONG (breaks apart completely) with CONCENTRATED (lots of acid in the water)', decoys: ['Strong acids have a high pH', 'Molarity is measured in grams'],
      fix: choiceFix('Fix it: which is really the strong acid?', P[1], [P[4], 'Neither one']),
      why: '“Strong” is about how completely it breaks apart. “Concentrated” is about how much is dissolved. A few drops of a strong acid in a lot of water is strong <b>and</b> dilute.' };
  } });
  add({ id: 'ph7', u: 11, sk: 'ph', badge: 'pH + pOH = 14', make: function () {
    var pH = C.pick([1, 2, 3, 4, 5, 6]), ans = 14 - pH, wrong = 7 - pH;
    return { given: 'A solution has a <b>pH of ' + pH + '</b>. What is its pOH?',
      ok: ['pH + pOH = 14', 'pOH = 14 − ' + pH, 'pOH = ' + ans, 'pH under 7, so the solution is acidic'],
      bad: ['pH + pOH = 7', 'pOH = 7 − ' + pH, 'pOH = ' + wrong, 'pH under 7, so the solution is acidic'],
      at: 0, label: 'pH + pOH = 14, not 7', decoys: ['pOH is always equal to the pH', 'Should multiply instead of subtracting'],
      fix: numFix('Fix it: what is the real pOH?', ans, '', 0.05),
      why: 'The scale runs from 0 to 14, and pH + pOH always adds up to <b>14</b>. 7 is just the middle (neutral).' };
  } });
  add({ id: 'phsign', u: 11, sk: 'ph', badge: 'pH = −log[H⁺]', make: function () {
    var n = C.pick([2, 3, 4, 5, 6, 8, 9, 10, 11, 12]);
    return { given: '[H⁺] = <b>1 × 10' + sup(-n) + ' M</b>. What is the pH?',
      ok: ['pH = −log[H⁺]', 'pH = −log(1 × 10' + sup(-n) + ')', 'log(1 × 10' + sup(-n) + ') = −' + n, 'pH = −(−' + n + ') = ' + n],
      bad: ['pH = log[H⁺]', 'pH = log(1 × 10' + sup(-n) + ')', 'log(1 × 10' + sup(-n) + ') = −' + n, 'pH = −' + n],
      at: 0, label: 'Left out the minus sign: pH = −log[H⁺]', decoys: ['Should have used [OH⁻]', 'pH + pOH = 7'],
      fix: numFix('Fix it: what is the real pH?', n, '', 0.05),
      why: 'The minus sign in −log[H⁺] is there to turn the negative exponent into a normal positive pH. A pH of −' + n + ' should look suspicious!' };
  } });

  C.DETECT_RECIPES = R;
  var UNITS_WITH = []; R.forEach(function (r) { if (UNITS_WITH.indexOf(r.u) < 0) UNITS_WITH.push(r.u); });
  UNITS_WITH.sort(function (a, b) { return a - b; });
  C.DETECT_UNITS = UNITS_WITH;

  /* ======================= saved progress (this device only) ======================= */
  var KEY = 'aslcool-chem-detective';
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') { s.caught = s.caught || {}; s.pts = s.pts || 0; s.unit = s.unit || 'any'; return s; } } catch (e) {} return { pts: 0, caught: {}, unit: 'any', cases: 0 }; }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  var RANKS = [[0, 'Rookie', '🔰'], [30, 'Detective', '🕵️'], [90, 'Inspector', '🔎'], [200, 'Chief Inspector', '🎖️']];
  function rankOf(p) { var r = RANKS[0]; RANKS.forEach(function (x) { if (p >= x[0]) r = x; }); return r; }
  function nextRank(p) { return RANKS.filter(function (x) { return x[0] > p; })[0]; }

  /* ======================= the case: notebook page + three steps ======================= */
  var stamp = 'hunch', locked = false;
  var UN = { 1: 'Gases', 2: 'Heat', 3: 'Atom & Nuclear', 4: 'Periodic Table', 6: 'Covalent', 7: 'Ionic', 8: 'Reactions', 9: 'Solutions & Moles', 10: 'Stoichiometry', 11: 'Acids & Bases' };
  function nbHtml(lines, o) {
    o = o || {};
    return '<div class="dt-page' + (o.cls ? ' ' + o.cls : '') + '"' + (o.label ? ' role="group" aria-label="' + o.label + '"' : '') + '>' + (o.title ? '<div class="dt-ptitle">' + o.title + '</div>' : '') +
      lines.map(function (t, i) {
        var c = o.mark && o.mark[i] ? ' ' + o.mark[i] : '';
        return '<div class="dt-l' + c + '" data-ln="' + i + '"' + (o.tap ? ' tabindex="0" role="button" aria-label="Line ' + (i + 1) + ': ' + t.replace(/"/g, '&quot;').replace(/<[^>]+>/g, '') + '"' : '') + '><span class="dt-n">' + CIRC[i] + '</span><span class="dt-t">' + t + '</span></div>';
      }).join('') + '</div>';
  }
  function caseOf(r) {
    var k, c;
    for (k = 0; k < 20; k++) { c = r.make(); if (c.ok.join('|') !== c.bad.join('|') && c.bad[c.at] !== c.ok[c.at]) break; }
    return c;
  }
  function build(r) {
    var c = caseOf(r), n = c.bad.length;
    stamp = 'hunch'; locked = false;
    /* lines a clue may cross out: anywhere but the mistake */
    var others = []; for (var i = 0; i < n; i++) if (i !== c.at) others.push(i);
    var cross = C.shuffle(others).slice(0, n >= 4 ? 2 : 1).sort();
    var crossTxt = cross.map(function (i) { return CIRC[i]; }).join(' and ');
    var intro = '<div class="dt-case"><div class="dt-tag">🔎 Case file · Unit ' + r.u + ': ' + UN[r.u] + '</div>' +
      '<p class="given-line">' + c.given + '</p>' +
      '<p class="dt-say">Someone in class worked this problem. <b>One line is where it first goes wrong.</b></p>' +
      '<div class="dt-board art">' + nbHtml(c.bad, { tap: true, label: 'Their worked answer' }) + '<span class="dt-glass" aria-hidden="true">🔍</span></div>' +
      '<div class="dt-stamps" role="group" aria-label="Stamp this case"><span>Stamp the case:</span><button type="button" class="dt-st on" data-stamp="hunch">🤔 Hunch <small>normal stars</small></button><button type="button" class="dt-st" data-stamp="certain">🖋️ Certain <small>perfect = double points, any slip = 0</small></button></div></div>';
    var fixStep = c.fix.type === 'num'
      ? { type: 'num', label: 'Fixed answer:', q: c.fix.q, ans: c.fix.ans, tol: c.fix.tol, unit: c.fix.unit, hint: 'Redo it from line ' + CIRC[c.at] + ' with the mistake fixed.', why: c.why }
      : { type: 'choice', label: 'Fixed answer:', q: c.fix.q, cols: 1, opts: C.opts(c.fix.right, c.fix.wrongs.filter(function (w) { return w !== c.fix.right; })), hint: 'Redo it from line ' + CIRC[c.at] + ' with the mistake fixed.', why: c.why };
    var lineStep = {
      type: 'custom', label: 'Where it goes wrong:', show: 'Line ' + CIRC[c.at] + ': ' + c.bad[c.at],
      q: 'Tap the line where the work <b>first</b> goes wrong.', spot: '.prob-intro .dt-l[data-ln="' + c.at + '"]',
      hint: 'Check each line against the rule. 🔍 Clue: lines ' + crossTxt + ' are fine, so the mistake starts on another line.',
      why: 'The mistake starts on line ' + CIRC[c.at] + '. ' + (c.at < n - 1 ? 'Every line after it follows from that wrong start.' : ''),
      after: function () { var el = document.querySelector('.prob-intro .dt-l[data-ln="' + c.at + '"]'); if (el) el.classList.add('found'); },
      render: function (el, ok, bad) {
        var root = el; while (root && !root.querySelector('.prob-intro')) root = root.parentElement;
        var page = root && root.querySelector('.prob-intro .dt-page'); if (!page) return;
        var card = el.closest('.step-card'), hb = card && card.querySelector('[data-hint]');
        el.innerHTML = '<p class="dt-help">Tap a line on the notebook page above.</p>';
        if (hb) {
          hb.innerHTML = '🔍 Clue'; hb.title = 'Crosses out ' + (cross.length === 2 ? 'two lines' : 'a line') + ' that are not the mistake. Fewer stars.';
          hb.addEventListener('click', function () { cross.forEach(function (i) { var x = page.querySelector('[data-ln="' + i + '"]'); if (x) x.classList.add('cleared'); }); });
        }
        var done = false;
        page.querySelectorAll('.dt-l').forEach(function (L) {
          var pick = function () {
            if (done || L.classList.contains('cleared') || L.classList.contains('nope')) return;
            lockStamp();
            if (+L.dataset.ln === c.at) { done = true; L.classList.add('found'); ok('Line ' + CIRC[c.at]); }
            else { L.classList.add('nope'); bad(+L.dataset.ln > c.at ? 'That line follows correctly from the one before it. The mistake starts <b>earlier</b>.' : 'That line is fine. Look <b>later</b> in the work.', 'Line ' + CIRC[+L.dataset.ln]); }
          };
          L.onclick = pick;
          L.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
        });
      }
    };
    var whyStep = { type: 'choice', label: 'What went wrong:', q: 'What went wrong on line ' + CIRC[c.at] + '?', cols: 1, opts: C.opts(c.label, c.decoys),
      hint: 'Compare line ' + CIRC[c.at] + ' to the rule you would use. What did they do differently?', why: dot(c.label) };
    var mark = {}, fixedMark = {};
    c.bad.forEach(function (t, i) { if (i === c.at) mark[i] = 'found'; else if (i > c.at && t !== c.ok[i]) mark[i] = 'off'; });
    c.ok.forEach(function (t, i) { if (t !== c.bad[i]) fixedMark[i] = 'fixed'; });
    var p = {
      intro: intro, steps: [lineStep, whyStep, fixStep],
      done: function (stars) {
        var msg = '';
        if (onPage()) {
          var pts = stamp === 'certain' ? (stars === 3 ? 6 : 0) : stars;
          msg = '<p class="dt-pay">' + (stamp === 'certain' ? (stars === 3 ? '🖋️ <b>Certain</b> paid off: <b>+6</b> detective points!' : '🖋️ <b>Certain</b>, but there was a slip: <b>+0</b> points this time.') : '🤔 Hunch: <b>+' + pts + '</b> detective point' + (pts === 1 ? '' : 's') + '.') + '</p>';
        }
        return '<div class="dt-closed">CASE CLOSED</div><div class="dt-two">' + nbHtml(c.bad, { mark: mark, title: 'Their work', cls: 'sm' }) + nbHtml(c.ok, { mark: fixedMark, title: 'Fixed', cls: 'sm ok' }) + '</div>' +
          '<p class="labnote"><b>The trap:</b> ' + dot(c.label) + ' ' + c.why + '</p>' + msg;
      }
    };
    p._sk = r.sk; p._rid = r.id;
    return p;
  }
  function lockStamp() { locked = true; document.querySelectorAll('.dt-st').forEach(function (b) { b.disabled = true; }); }
  function onPage() { return !!document.querySelector('.dtpage'); }
  function recipesFor(u) { return R.filter(function (r) { return C.unitOpen(r.u) && (u === 'any' || r.u === +u); }); } /* 2026-12-11: closed units' cases are skipped */

  /* ======================= the page: case board, rank, evidence ======================= */
  if (!document.getElementById('dtCss')) {
    var st = document.createElement('style'); st.id = 'dtCss';
    st.textContent =
      '.dt-tag{display:inline-block;font-size:12.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#f5c537;margin-bottom:4px}' +
      '.dt-say{margin:6px 0 10px}' +
      '.dt-board{position:relative;padding:16px;border-radius:12px;background:#8a6239 radial-gradient(circle at 20% 30%,#a77a4b 0,transparent 40%),radial-gradient(circle at 80% 70%,#9a6d40 0,transparent 45%);box-shadow:inset 0 0 0 6px #6b4a2a;margin:8px 0;max-width:640px}' +
      '.dt-page{position:relative;background:#fdfdf6 repeating-linear-gradient(#fdfdf6 0 39px,#b8d4f0 39px 40px);border-radius:4px;padding:10px 12px 10px 44px;color:#1e3a8a;box-shadow:0 3px 10px rgba(0,0,0,.35);font-family:"Comic Sans MS","Chalkboard SE","Marker Felt","Segoe Print",cursive}' +
      '.dt-page:before{content:"";position:absolute;left:34px;top:0;bottom:0;width:2px;background:#f2a0a0}' +
      '.dt-ptitle{font-family:system-ui,sans-serif;font-weight:800;font-size:13px;color:#555;margin:-2px 0 4px -30px;text-transform:uppercase;letter-spacing:.05em}' +
      '.dt-l{position:relative;min-height:40px;display:flex;align-items:center;gap:8px;font-size:17px;line-height:1.25;padding:4px 6px;border-radius:8px;margin-left:-34px}' +
      '.dt-n{width:24px;flex:none;color:#64748b;font-family:system-ui,sans-serif;font-weight:700}' +
      '.dt-l[role=button]{cursor:pointer}.dt-l[role=button]:hover,.dt-l[role=button]:focus-visible{background:rgba(245,197,55,.28);outline:none}' +
      '.dt-l[role=button]:focus-visible{box-shadow:0 0 0 3px #f5c537}' +
      '.dt-l{padding-right:30px}.dt-l.nope{background:rgba(220,38,38,.10);cursor:default}.dt-l.nope:after{content:"✗";position:absolute;right:8px;font:800 16px system-ui,sans-serif;color:#dc2626}' +
      '@media (max-width:520px){.dt-board{padding:8px}.dt-l{font-size:15px}.dt-page{padding-left:40px}}' +
      '.dt-l.cleared{opacity:.4;cursor:default;text-decoration:line-through;text-decoration-color:#64748b}' +
      '.dt-l.found .dt-t{outline:3px solid #dc2626;outline-offset:3px;border-radius:40% 30% 45% 35%/60% 50% 55% 45%}' +
      '.dt-l.off .dt-t{color:#9a3412}' +
      '.dt-page.ok .dt-l.fixed .dt-t{color:#15803d;font-weight:700}.dt-page.ok .dt-l.fixed:after{content:"✓";position:absolute;right:6px;color:#15803d;font:800 15px system-ui,sans-serif}' +
      '.dt-glass{position:absolute;pointer-events:none;font-size:30px;opacity:0;transform:translate(-30%,-30%);transition:opacity .15s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}' +
      '.dt-board:hover .dt-glass{opacity:.9}@media (hover:none){.dt-glass{display:none}}' +
      '.dt-stamps{display:none;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 0}.dtpage .dt-stamps{display:flex}.probbox:has(.step-card.ex) .dt-stamps,.probbox:has(.dstep.shown) .dt-stamps{display:none}' +
      '.dt-st{border:2px dashed #7c83ad;background:transparent;color:var(--ink,#eef0fa);border-radius:8px;padding:6px 10px;font-weight:800;cursor:pointer;font-size:14px}.dt-st small{display:block;font-weight:500;font-size:11.5px;color:var(--mute,#a4aaca)}' +
      '.dt-st.on{border-style:solid;border-color:#f5c537;background:rgba(245,197,55,.12)}.dt-st:disabled{cursor:default;opacity:.75}.dt-st:disabled:not(.on){opacity:.35}' +
      '.dt-help{margin:4px 0;color:var(--mute,#a4aaca)}' +
      '.dt-closed{display:inline-block;transform:rotate(-6deg);border:4px solid #dc2626;color:#dc2626;font:900 22px/1 system-ui,sans-serif;letter-spacing:.12em;padding:6px 12px;border-radius:8px;margin:4px 0 10px;background:rgba(255,255,255,.04)}' +
      '.dt-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dt-two .dt-page.sm .dt-l{font-size:14px;min-height:34px}.dt-two .dt-page.sm{background-image:repeating-linear-gradient(#fdfdf6 0 33px,#b8d4f0 33px 34px)}@media (max-width:620px){.dt-two{grid-template-columns:1fr}}' +
      '.dt-pay{font-size:16px;margin:8px 0 0}' +
      '.dt-cork{display:flex;flex-wrap:wrap;gap:10px;padding:12px;border-radius:12px;background:#8a6239;box-shadow:inset 0 0 0 5px #6b4a2a;margin:10px 0}' +
      '.dt-file{position:relative;border:0;background:#f3e3b5;color:#5b3a12;border-radius:4px;padding:10px 12px 8px;min-width:86px;text-align:left;font:800 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 5px rgba(0,0,0,.35);transform:rotate(-1.5deg)}' +
      '.dt-file:nth-child(even){transform:rotate(1.5deg)}.dt-file small{display:block;font-weight:600;font-size:11.5px}.dt-file:before{content:"";position:absolute;top:-5px;left:50%;width:10px;height:10px;border-radius:50%;background:#dc2626;box-shadow:0 1px 2px rgba(0,0,0,.4)}' +
      '.dt-file.on{background:#fde68a;outline:3px solid #f5c537;transform:rotate(0) scale(1.05)}' +
      '.dt-rank{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:15px}.dt-rank b.r{font-size:17px}.dt-meter{flex:1 1 160px;height:9px;border-radius:99px;background:#262c55;overflow:hidden;max-width:260px}.dt-meter i{display:block;height:100%;background:#f5c537}' +
      '.dt-badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px;margin-top:8px}.dt-bd{display:flex;gap:8px;align-items:center;font-size:13.5px;padding:6px 8px;border-radius:8px;background:var(--card2,#1d2147);border:1px solid var(--line,#2f3566)}.dt-bd.got{border-color:#f5c537}.dt-bd .i{font-size:18px;filter:grayscale(1);opacity:.5}.dt-bd.got .i{filter:none;opacity:1}.dt-bd small{display:block;color:var(--mute,#a4aaca)}';
    document.head.appendChild(st);
  }
  function rankHtml() {
    var s = load(), r = rankOf(s.pts), nx = nextRank(s.pts), got = R.filter(function (x) { return (s.caught[x.id] || 0) >= 3; }).length;
    var pct = nx ? Math.round((s.pts - r[0]) / (nx[0] - r[0]) * 100) : 100;
    return '<div class="dt-rank"><span>' + r[2] + ' <b class="r">' + r[1] + '</b></span><span>' + s.pts + ' detective points</span>' +
      (nx ? '<span class="dt-meter" title="' + (nx[0] - s.pts) + ' more to ' + nx[1] + '"><i style="width:' + pct + '%"></i></span><span>' + (nx[0] - s.pts) + ' more to ' + nx[2] + ' ' + nx[1] + '</span>' : '<span>Top rank!</span>') +
      '<span>🏅 ' + got + ' of ' + R.length + ' evidence badges</span></div>';
  }
  function badgesHtml() {
    var s = load();
    return '<details class="card help"><summary>🏅 Evidence badges: catch each trap 3 times</summary><p class="labnote">A badge counts a case where you found the mistake without “Show me how.” These are the traps you can now spot on a test.</p><div class="dt-badges">' +
      R.map(function (r) { var n = Math.min(3, s.caught[r.id] || 0); return '<div class="dt-bd' + (n >= 3 ? ' got' : '') + '"><span class="i">🏅</span><span><b>' + r.badge + '</b><small>Unit ' + r.u + ' · caught ' + n + ' of 3</small></span></div>'; }).join('') + '</div></details>' +
      '<details class="card help"><summary>How Chemistry Detective works</summary><ul>' +
      '<li>Someone in class worked a problem. Every line after the mistake follows from it, so the wrong answer looks believable.</li>' +
      '<li><b>Find it:</b> tap the line where it first goes wrong. <b>Name it:</b> pick what went wrong. <b>Fix it:</b> give the right answer.</li>' +
      '<li><b>🔍 Clue</b> crosses out lines that are not the mistake, but you earn fewer stars. <b>? Show me how</b> walks you through the whole case.</li>' +
      '<li><b>Stamp it</b> before you tap: 🤔 <b>Hunch</b> earns your stars as detective points. 🖋️ <b>Certain</b> earns double (6) for a perfect case and 0 if anything slips. You only ever risk your own points.</li>' +
      '<li>Ranks: 🔰 Rookie → 🕵️ Detective (30) → 🔎 Inspector (90) → 🎖️ Chief Inspector (200). Saved on this device only.</li></ul></details>';
  }
  function boardHtml(sel) {
    return '<div class="dt-cork" role="group" aria-label="Pick a case file">' + ['any'].concat(UNITS_WITH.filter(function (u) { return C.unitOpen(u); })).map(function (u) {
      var n = recipesFor(u).length;
      return '<button type="button" class="dt-file' + (String(u) === String(sel) ? ' on' : '') + '" data-u="' + u + '">' + (u === 'any' ? '📁 Any unit' : '📁 Unit ' + u) + '<small>' + (u === 'any' ? 'all ' + n + ' traps' : (UN[u] || '') + ' · ' + n + ' trap' + (n > 1 ? 's' : '')) + '</small></button>';
    }).join('') + '</div><div class="dt-rankbox">' + rankHtml() + '</div>';
  }

  C.ACT_DETECT = {
    id: 'detect', title: 'Chemistry Detective', icon: '🔎', back: ['#/', '↩ All Units'],
    blurb: 'Someone in class worked a problem, and one line is where it goes wrong. Find the line, name the mistake, and fix the answer.',
    nextLabel: 'Next case →',
    top: '',
    example: function () { return this.makeMode(load().unit); },
    make: function () {
      /* record the unit with the problem, so My Missed Questions remakes the same case even if the case file changes later
         (the seeded-replay wrapper in core.js stores { fn: 'make' }; this turns it into makeMode(unit), which uses the same random numbers) */
      var u = load().unit, p = this.makeMode(u), g0 = null;
      Object.defineProperty(p, '_gen', { configurable: true, enumerable: true, get: function () { return g0; }, set: function (g) { if (g && g.fn === 'make') { g.fn = 'makeMode'; g.arg = u; } g0 = g; } });
      return p;
    },
    makeMode: function (u) {
      var list = recipesFor(u == null ? 'any' : u); if (!list.length) list = recipesFor('any'); if (!list.length) list = R;
      return build(C.pick(list));
    },
    mount: function (stage) {
      var card = stage.querySelector('.card'); card.classList.add('dtpage');
      var mb = stage.querySelector('.modebar'), box = document.createElement('div'); box.className = 'dt-boardwrap';
      box.innerHTML = boardHtml(load().unit); mb.parentNode.insertBefore(box, mb);
      var refWrap = document.createElement('div'); refWrap.className = 'dt-ref'; refWrap.innerHTML = badgesHtml(); stage.appendChild(refWrap);
      box.addEventListener('click', function (e) {
        var f = e.target.closest('.dt-file'); if (!f) return;
        var s = load(); s.unit = f.dataset.u; save(s);
        box.querySelectorAll('.dt-file').forEach(function (x) { x.classList.toggle('on', x === f); });
        if (C.ACT_DETECT.rerun) C.ACT_DETECT.rerun();
      });
      stage.addEventListener('click', function (e) {
        var b = e.target.closest('.dt-st'); if (!b || locked || b.disabled) return;
        stamp = b.dataset.stamp; stage.querySelectorAll('.dt-st').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
      /* the magnifying glass follows the pointer over the notebook */
      stage.addEventListener('pointermove', function (e) {
        var bd = e.target.closest && e.target.closest('.dt-board'); if (!bd) return;
        var g = bd.querySelector('.dt-glass'), r = bd.getBoundingClientRect(); if (!g) return;
        g.style.left = (e.clientX - r.left) + 'px'; g.style.top = (e.clientY - r.top) + 'px';
      });
    },
    onStars: function (s, p) {
      if (!p || !p._rid) return;
      var d = load(), before = rankOf(d.pts);
      d.pts += stamp === 'certain' ? (s === 3 ? 6 : 0) : s;
      d.cases = (d.cases || 0) + 1;
      if (s >= 2) {
        var was = d.caught[p._rid] || 0; d.caught[p._rid] = was + 1;
        if (was === 2) { var rb = R.filter(function (x) { return x.id === p._rid; })[0]; setTimeout(function () { C.toast('🏅 Evidence badge: <b>' + (rb ? rb.badge : '') + '</b>'); }, 900); }
      }
      save(d);
      var after = rankOf(d.pts);
      if (after[1] !== before[1]) setTimeout(function () { C.toast(after[2] + ' New rank: <b>' + after[1] + '</b>!'); }, 1800);
      var rb2 = document.querySelector('.dt-rankbox'); if (rb2) rb2.innerHTML = rankHtml();
      var ref = document.querySelector('.dt-ref'); if (ref) { var open = Array.prototype.map.call(ref.querySelectorAll('details'), function (x) { return x.open; }); ref.innerHTML = badgesHtml(); ref.querySelectorAll('details').forEach(function (x, i) { x.open = !!open[i]; }); }
    }
  };
  /* #/detect or #/detect/6 (a unit's case file) */
  C.detectPage = function (stage, u) {
    if (u) { var s = load(); s.unit = UNITS_WITH.indexOf(+u) >= 0 ? String(+u) : 'any'; save(s); }
    if (!recipesFor('any').length) { stage.innerHTML = '<div class="card"><div class="levelhead"><a class="back" href="#/">↩ All Units</a><h2>🔎 Chemistry Detective</h2></div><p>' + C.NONE_OPEN + '</p></div>'; return; }
    C.activity(stage, C.ACT_DETECT);
  };
})();
