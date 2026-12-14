/* 🌉 Mole Bridge (2026-12-13): idea 5 on dev/chem-game-ideas-2026-12-12.html, a Units 9-10 game for the class pack (cfg.games) + solo.
   - Every round: a new crossing. Start on one bank (36.0 g H₂O), goal on the other (? g O₂). Each gap needs one plank = one conversion factor
     (molar mass, mole ratio, or 6.02 × 10²³). Everyone answers a question AND the team votes on a plank for EACH gap.
   - The cart rolls plank by plank. A right plank: the units cancel and it holds. A flipped or wrong plank cracks, and the cart stops there.
     The board then shows the whole chain as fractions with the cancelled units crossed out.
   - Scoring: 30 per plank crossed (40 for a rapids plank), +60 for reaching the far bank, plus up to 20 for right answers.
   - Chance: 🌊 rapids rounds add an extra gap (to particles); a 🂠 mystery plank is a gamble (1 in 3 it is the right one).
   - Answers matter: 75%+ right = a spotter fixes the first cracked plank; under half right = one good plank wobbles (50% it cracks).
   - opts.stoich false (Unit 10 closed in the Teacher Portal): only Unit 9 mole crossings, no mole ratios. */
(function () {
  'use strict';
  var RX = [['2 H₂O → 2 H₂ + O₂', ['H2O', 2], ['O2', 1]], ['2 H₂ + O₂ → 2 H₂O', ['O2', 1], ['H2O', 2]], ['N₂ + 3 H₂ → 2 NH₃', ['N2', 1], ['NH3', 2]], ['N₂ + 3 H₂ → 2 NH₃', ['H2', 3], ['NH3', 2]],
    ['2 Mg + O₂ → 2 MgO', ['O2', 1], ['MgO', 2]], ['2 Mg + O₂ → 2 MgO', ['Mg', 2], ['O2', 1]], ['CH₄ + 2 O₂ → CO₂ + 2 H₂O', ['CH4', 1], ['H2O', 2]], ['CH₄ + 2 O₂ → CO₂ + 2 H₂O', ['O2', 2], ['CO2', 1]],
    ['2 Na + Cl₂ → 2 NaCl', ['Cl2', 1], ['NaCl', 2]], ['4 Fe + 3 O₂ → 2 Fe₂O₃', ['Fe', 4], ['Fe2O3', 2]], ['4 Fe + 3 O₂ → 2 Fe₂O₃', ['O2', 3], ['Fe2O3', 2]]];
  var SOLO = ['H2O', 'CO2', 'NaCl', 'CH4', 'NH3', 'SO2', 'CaCO3', 'C6H12O6', 'O2', 'Fe2O3', 'MgO'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sub(f) { return f.replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[+d]; }); }
  function MM(f) { return window.Chem && Chem.molarMass ? Math.round(Chem.molarMass(f) * 100) / 100 : 0; }
  function sig(x) { if (x >= 1e4 || x < 0.01) { var e = Math.floor(Math.log(x) / Math.LN10), m = x / Math.pow(10, e); if (m >= 9.995) { m /= 10; e++; } return m.toFixed(2) + ' × 10' + String(e).split('').map(function (d) { return d === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); } return x.toPrecision(3); }
  var AV = '6.02 × 10²³';
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why, unit) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: unit } : null; }

  // ---------- planks: { n: [amount text, unit], d: [amount text, unit] } ----------
  function mmCard(f, toMol) { var g = [MM(f).toFixed(2), 'g ' + sub(f)], m = ['1', 'mol ' + sub(f)]; return toMol ? { n: m, d: g } : { n: g, d: m }; }
  function avCard(f, toP) { var p = [AV, 'particles ' + sub(f)], m = ['1', 'mol ' + sub(f)]; return toP ? { n: p, d: m } : { n: m, d: p }; }
  function rtCard(A, B) { return { n: [String(B[1]), 'mol ' + sub(B[0])], d: [String(A[1]), 'mol ' + sub(A[0])] }; }
  function flip(c) { return { n: c.d, d: c.n }; }
  function same(a, b) { return a.n[0] === b.n[0] && a.n[1] === b.n[1] && a.d[0] === b.d[0] && a.d[1] === b.d[1]; }
  function frac(c, strikeN, strikeD) {
    function part(p, s) { return (p[0] === '1' ? '1 ' : p[0] + ' ') + (s ? '<s style="text-decoration-thickness:2px;opacity:.75">' + p[1] + '</s>' : p[1]); }
    return '<span style="display:inline-flex;flex-direction:column;text-align:center;vertical-align:middle;line-height:1.2;margin:0 2px"><span style="border-bottom:2px solid currentColor;padding:0 4px">' + part(c.n, strikeN) + '</span><span style="padding:0 4px">' + part(c.d, strikeD) + '</span></span>';
  }

  // ---------- a crossing ----------
  function crossing(stoich, i) {
    var kinds = stoich ? ['gg', 'gg', 'gmB', 'gp', 'pg'] : ['gp', 'pg', 'gm', 'mg'], kind = pick(kinds), rapids = i > 0 && Math.random() < 0.25, n = pick([0.5, 1, 1.5, 2, 2.5, 3, 4]);
    var right = [], start, goal, eq = '', A, B, f, val;
    if (kind === 'gg' || kind === 'gmB') {
      var r = pick(RX); A = r[1]; B = r[2]; eq = r[0];
      start = [sig(n * MM(A[0])), 'g ' + sub(A[0])];
      right.push(mmCard(A[0], true), rtCard(A, B)); val = n * B[1] / A[1];
      if (kind === 'gg' && !rapids) { right.push(mmCard(B[0], false)); val = val * MM(B[0]); goal = 'g ' + sub(B[0]); }
      else if (rapids) { right.push(avCard(B[0], true)); val = val * 6.02e23; goal = 'particles ' + sub(B[0]); }
      else goal = 'mol ' + sub(B[0]);
    } else {
      f = pick(SOLO); A = [f, 1]; B = A;
      if (kind === 'gp' || kind === 'gm') { start = [sig(n * MM(f)), 'g ' + sub(f)]; right.push(mmCard(f, true)); val = n; goal = 'mol ' + sub(f);
        if (kind === 'gp' || rapids) { right.push(avCard(f, true)); val = n * 6.02e23; goal = 'particles ' + sub(f); } }
      else { start = [sig(n * 6.02e23), 'particles ' + sub(f)]; if (kind === 'mg') start = [String(n), 'mol ' + sub(f)]; else right.push(avCard(f, false)); right.push(mmCard(f, false)); val = n * MM(f); goal = 'g ' + sub(f);
        if (rapids && kind === 'mg') { right.unshift(avCard(f, false)); start = [sig(n * 6.02e23), 'particles ' + sub(f)]; } }
      rapids = rapids && (kind === 'gm' || kind === 'mg');
    }
    var other = pick(SOLO.filter(function (x) { return x !== A[0] && x !== B[0]; })), mystery = i > 0 && Math.random() < 0.3 ? Math.floor(Math.random() * right.length) : -1;
    var rows = right.map(function (c, k) {
      var wrong = [flip(c)];
      if (/mol/.test(c.n[1]) && /mol/.test(c.d[1]) && c.n[0] !== c.d[0]) wrong.push({ n: ['1', c.n[1]], d: ['1', c.d[1]] });
      else if (/^g /.test(c.n[1]) || /^g /.test(c.d[1])) wrong.push(/^g /.test(c.n[1]) ? { n: [AV, 'particles ' + c.n[1].slice(2)], d: c.d } : { n: c.n, d: [AV, 'particles ' + c.d[1].slice(2)] });
      else wrong.push(/particles/.test(c.n[1]) ? { n: [MM(c.d[1].slice(4).replace(/[₀-₉]/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'.indexOf(d); })).toFixed(2), 'g ' + c.d[1].slice(4)], d: c.d } : { n: c.n, d: [MM(other).toFixed(2), 'g ' + sub(other)] });
      var cards = shuffle([{ c: c, ok: 1 }].concat(wrong.map(function (w) { return { c: w, ok: 0 }; })));
      if (k === mystery) cards.push({ myst: 1 });
      return cards;
    });
    return { kind: kind, rapids: rapids, eq: eq, start: start, goal: goal, right: right, rows: rows, val: val, mystery: mystery };
  }
  function journey(x) { return '<div class="cpcard2">' + (x.rapids ? '🌊 <b>Rapids!</b> One more gap this time. ' : '') + '🚩 Start: <b>' + x.start[0] + ' ' + x.start[1] + '</b> → 🏁 Goal: <b>? ' + x.goal + '</b>' + (x.eq ? ' · ' + x.eq : '') + ' · ' + x.rows.length + ' gap' + (x.rows.length > 1 ? 's' : '') + '</div>'; }
  function chain(x) {
    var h = '<span style="white-space:nowrap">' + x.start[0] + ' <s style="text-decoration-thickness:2px;opacity:.75">' + x.start[1] + '</s></span>';
    x.right.forEach(function (c, k) { h += ' × ' + frac(c, k < x.right.length - 1, true); });
    return '<div style="font-size:17px;line-height:2.2;text-align:center;margin:8px 0;overflow-x:auto">' + h + ' = <b>' + sig(x.val) + ' ' + x.goal + '</b></div><div class="cpsm" style="text-align:center">Each plank puts the unit you HAVE on the bottom, so it cancels, and the unit you WANT on top.</div>';
  }

  // ---------- questions ----------
  function qMM() { var f = pick(SOLO), m = MM(f), p = Chem.parseFormula ? Chem.parseFormula(f) : null;
    var wrong1 = p ? p.order.reduce(function (t, e) { return t + Chem.molarMass(e); }, 0) : m / 2;
    return item('What is the molar mass of <b>' + sub(f) + '</b>?', [m.toFixed(2) + ' g/mol', (Math.round(wrong1 * 100) / 100).toFixed(2) + ' g/mol', (m * 2).toFixed(2) + ' g/mol', (6.02).toFixed(2) + ' g/mol'],
      ['', 'That counted each element once. Multiply each by its subscript.', 'Doubled. Add each atom’s mass once per atom in the formula.', '6.02 belongs to Avogadro’s number, not molar mass.'],
      'Add the atomic masses, one for every atom: ' + sub(f) + ' = <b>' + m.toFixed(2) + ' g/mol</b>.', '9'); }
  function qGM() { var f = pick(SOLO), m = MM(f), n = pick([0.25, 0.5, 2, 3, 4]), g = +(n * m).toPrecision(3);
    return item('How many moles are in <b>' + g + ' g</b> of ' + sub(f) + ' (' + m.toFixed(2) + ' g/mol)?', [sig(g / m) + ' mol', sig(g * m) + ' mol', sig(m / g) + ' mol', sig(g / m * 6.02e23) + ' mol'],
      ['', 'Multiplied. Grams on top need g/mol on the BOTTOM: divide by the molar mass.', 'Flipped: grams ÷ molar mass, not molar mass ÷ grams.', 'That is the number of particles, not moles.'],
      g + ' g × (1 mol ÷ ' + m.toFixed(2) + ' g) = <b>' + sig(g / m) + ' mol</b>.', '9'); }
  function qMP() { var n = pick([0.5, 2, 3, 1.5, 4]), f = pick(SOLO);
    return item('How many particles are in <b>' + n + ' mol</b> of ' + sub(f) + '?', [sig(n * 6.02e23), sig(6.02e23 / n), sig(n * MM(f)), String(n * 6.02)],
      ['', 'Flipped. Multiply by 6.02 × 10²³ per mole.', 'That used the molar mass, which turns moles into GRAMS.', 'Don’t drop the × 10²³.'],
      n + ' mol × 6.02 × 10²³ = <b>' + sig(n * 6.02e23) + '</b> particles.', '9'); }
  function qRatio() { var r = pick(RX), A = r[1], B = r[2], n = pick([2, 4, 6, 3]);
    var right = n * B[1] / A[1]; if (right === n || right !== Math.round(right * 100) / 100) return null;
    return item('<b>' + r[0] + '</b>. How many mol of ' + sub(B[0]) + ' come from <b>' + n + ' mol ' + sub(A[0]) + '</b>?', [sig(right) + ' mol', sig(n * A[1] / B[1]) + ' mol', n + ' mol', sig(n * A[1] * B[1]) + ' mol'],
      ['', 'The ratio is upside down. Put what you WANT (' + sub(B[0]) + ') on top.', 'The coefficients matter: use the mole ratio from the equation.', 'Multiply by the ratio ' + B[1] + '/' + A[1] + ', not by both coefficients.'],
      n + ' mol ' + sub(A[0]) + ' × (' + B[1] + ' mol ' + sub(B[0]) + ' ÷ ' + A[1] + ' mol ' + sub(A[0]) + ') = <b>' + sig(right) + ' mol</b>.', '10'); }
  function qYield() { var t = pick([20, 40, 50, 80]), a = +(t * pick([0.6, 0.75, 0.8, 0.9])).toFixed(1), p = Math.round(a / t * 1000) / 10;
    return item('A reaction should make <b>' + t + ' g</b> (theoretical yield) but makes <b>' + a + ' g</b>. What is the percent yield?', [p + '%', Math.round(t / a * 1000) / 10 + '%', (t - a).toFixed(1) + '%', a + '%'],
      ['', 'Flipped: actual ÷ theoretical.', 'Subtracting gives the grams lost, not a percent.', 'Divide by the theoretical yield first.'],
      'Percent yield = actual ÷ theoretical × 100 = ' + a + ' ÷ ' + t + ' × 100 = <b>' + p + '%</b>.', '10'); }
  var FACTS = [['What is a mole?', ['6.02 × 10²³ of something', '1 gram of anything', 'The mass of one atom', '100 particles'], 'A mole is a counting number, like a dozen, but 6.02 × 10²³.', '9'],
    ['Which conversion factor turns grams into moles?', ['1 mol ÷ molar mass (g)', 'Molar mass (g) ÷ 1 mol', '6.02 × 10²³ ÷ 1 mol', 'The mole ratio'], 'Grams must cancel, so grams go on the bottom: 1 mol over the molar mass.', '9'],
    ['In stoichiometry, which plank changes one substance into ANOTHER?', ['The mole ratio from the balanced equation', 'The molar mass', 'Avogadro’s number', 'The percent yield'], 'Only the mole ratio (from the coefficients) moves you from moles of A to moles of B.', '10'],
    ['The limiting reactant is…', ['the one that runs out first', 'the one with the smallest mass', 'the one with the biggest coefficient', 'the one left over'], 'It limits how much product forms. Compare moles ÷ coefficient: the smallest runs out first.', '10']];
  function fact(stoich) { var x = pick(FACTS.filter(function (f) { return stoich || f[3] === '9'; })); return item(x[0], x[1], ['', 'Check which units cancel.', 'Check which units cancel.', 'Check which units cancel.'], x[2], x[3]); }
  function bank(stoich) {
    var out = [], makers = stoich ? [qMM, qGM, qGM, qMP, qRatio, qRatio, qRatio, qYield, fact] : [qMM, qMM, qGM, qGM, qGM, qMP, qMP, fact];
    for (var k = 0; k < 5; k++) makers.forEach(function (m) { var x = null; for (var t = 0; t < 8 && !x; t++) { try { x = m(stoich); } catch (e) { x = null; } } if (x) out.push(x); });
    return out;
  }

  window.CHEM_MOLE = function (api, opts) {
    var TEAMS = api.TEAMS, stoich = !opts || opts.stoich !== false;
    function pic(G, x, ph) {
      var n = G.score.length, L = 58, H = n * L + 8, gaps = x.rows.length, X0 = 110, X1 = 500, gw = (X1 - X0) / gaps, still = api.calm();
      var s = '<svg viewBox="0 0 600 ' + H + '" role="img" aria-label="Each team’s bridge across the river" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">' +
        '<rect x="' + X0 + '" y="0" width="' + (X1 - X0) + '" height="' + H + '" fill="#1d4f91" opacity=".55"/>';
      for (var w = 0; w < 6; w++) s += '<path d="M' + (X0 + 10) + ' ' + (20 + w * H / 6) + ' q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#7fb3ff" stroke-width="1.5" opacity=".45">' + (still ? '' : '<animateTransform attributeName="transform" type="translate" values="0 0;-40 0;0 0" dur="6s" repeatCount="indefinite"/>') + '</path>';
      s += '<rect x="0" y="0" width="' + X0 + '" height="' + H + '" fill="#2f5d3a"/><rect x="' + X1 + '" y="0" width="' + (600 - X1) + '" height="' + H + '" fill="#2f5d3a"/>';
      for (var t = 0; t < n; t++) {
        var y = 6 + t * L, r = ph === 'show' && G.mb ? G.mb[t] : null, col = TEAMS[t][1];
        s += '<text x="8" y="' + (y + 30) + '" font-size="20">' + (G.solo ? '⭐' : TEAMS[t][2]) + '</text>';
        for (var k = 0; k < gaps; k++) {
          var px = X0 + k * gw + 3, state = r ? r.planks[k] : 'empty', crack = state === 'crack';
          if (state === 'empty' || state === 'none') { s += '<rect x="' + px + '" y="' + (y + 34) + '" width="' + (gw - 6) + '" height="10" rx="3" fill="none" stroke="#94a3b8" stroke-dasharray="5 5"/>'; continue; }
          var bg = '<rect x="' + px + '" y="' + (y + 34) + '" width="' + (gw - 6) + '" height="10" rx="3" fill="' + (crack ? '#b45353' : '#a0703c') + '" stroke="' + (crack ? '#ff8a8a' : '#7CFC6A') + '" stroke-width="2"/>';
          if (crack) s += '<g>' + bg + '<path d="M' + (px + gw / 2 - 10) + ' ' + (y + 34) + ' l6 5 l-5 3 l7 3" stroke="#fff" stroke-width="2" fill="none"/>' + (still ? '' : '<animateTransform attributeName="transform" type="translate" from="0 0" to="0 24" begin="' + (0.6 + k * 0.7).toFixed(1) + 's" dur=".6s" fill="freeze"/><animate attributeName="opacity" from="1" to="0" begin="' + (0.6 + k * 0.7).toFixed(1) + 's" dur=".6s" fill="freeze"/>') + '</g>';
          else s += bg;
        }
        var held = r ? r.held : 0, cx0 = 60, cx1 = held >= gaps ? 540 : X0 + held * gw - (held ? 26 : 50);
        var cart = '<rect x="-20" y="-20" width="40" height="18" rx="5" fill="' + col + '"/><circle cx="-11" cy="0" r="5" fill="#e2e8f0"/><circle cx="11" cy="0" r="5" fill="#e2e8f0"/>';
        if (!r || still) s += '<g transform="translate(' + (r ? cx1 : cx0) + ' ' + (y + 30) + ')">' + cart + '</g>';
        else s += '<g transform="translate(' + cx0 + ' ' + (y + 30) + ')"><animateTransform attributeName="transform" type="translate" from="' + cx0 + ' ' + (y + 30) + '" to="' + cx1.toFixed(1) + ' ' + (y + 30) + '" dur="' + (0.4 + Math.max(1, held) * 0.7).toFixed(1) + 's" begin=".2s" fill="freeze"/>' + cart + '</g>';
        if (r && held >= gaps) s += '<text x="580" y="' + (y + 22) + '" text-anchor="end" font-size="18">🏁</text>';
      }
      return s + '</svg>';
    }
    function lines(G, x) {
      var why = { flip: 'upside down, so the units don’t cancel', ratio: 'ignores the coefficients', wrongu: 'the wrong conversion for those units', myst: 'the mystery plank was a dud' };
      return chain(x) + '<div style="display:grid;gap:4px;margin-top:6px;font-size:16px">' + G.mb.map(function (r, t) {
        if (!r) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0];
        if (r.none) return '<div><b>' + who + '</b>: no answers, so no planks.</div>';
        return '<div><b>' + who + '</b>: ' + (r.held >= x.rows.length ? '🏁 crossed the river!' : 'crossed ' + r.held + ' of ' + x.rows.length + ' planks. Plank ' + (r.held + 1) + ' cracked: ' + (r.wobble === r.held ? 'a good plank wobbled loose (under half right)' : why[r.why] || 'wrong plank')) +
          (r.spot ? ' · a spotter fixed a cracked plank (75%+ right)' : '') + (r.mystOk ? ' · the mystery plank was the right one!' : '') + '</div>';
      }).join('') + '</div>';
    }
    return { mole: {
      title: 'Mole Bridge', icon: '🌉', rounds: 8, secs: 75,
      qfrom: stoich ? 'Questions: Units 9 and 10 (molar mass, grams ⇄ moles ⇄ particles, mole ratios, percent yield), with fresh numbers every game.' : 'Questions: Unit 9 moles (molar mass, grams ⇄ moles ⇄ particles), with fresh numbers every game.',
      blurb: 'Build a bridge of conversion factors across the river. Right planks cancel the units and the cart rolls on. Flipped planks crack.',
      soloNote: 'Pick a plank for every gap. The units you have must cancel. Cross the whole river for the bonus.',
      how: ['Every round: a cart starts on one bank (like 36.0 g H₂O) and has to reach the goal (? g O₂).', 'Everyone answers the question AND votes on a plank for EACH gap: molar mass, mole ratio, or 6.02 × 10²³. Your team uses the planks most of your team picked.',
        'A right plank holds: the unit you have is on the bottom, so it cancels. A flipped or wrong plank cracks, and the cart stops there.',
        '30 per plank crossed (40 on a 🌊 rapids gap), +60 for reaching the far bank. Plus up to 20 for right answers. A 🂠 mystery plank is the right one 1 time in 3.',
        '75% or more right: a spotter fixes your first cracked plank. Under half right: one good plank wobbles (50% it cracks).'],
      solo: ['Every round: a cart starts on one bank (like 36.0 g H₂O) and has to reach the goal (? g O₂).', 'Pick your answer AND a plank for each gap: molar mass, mole ratio, or 6.02 × 10²³.',
        'A right plank holds: the unit you have is on the bottom, so it cancels. A flipped or wrong plank cracks, and the cart stops there.',
        '30 per plank, +60 for reaching the far bank, plus 20 for a right answer. A 🂠 mystery plank is the right one 1 time in 3.', 'A right answer brings a spotter who fixes your first cracked plank. A wrong answer makes one good plank wobble (50% it cracks).'],
      bank: function () { return bank(stoich); },
      deal: function (it, i) { it.mb = crossing(stoich, i); },
      rows: function (q) {
        return (q.mb ? q.mb.rows : []).map(function (cards, k) { return { key: 'k' + k, title: '🪵 Plank ' + (k + 1), def: 'x', opts: cards.map(function (c, j) { return [String.fromCharCode(97 + j), c.myst ? '🂠 Mystery plank' : frac(c.c)]; }) }; });
      },
      pad: function (q) { return q.mb ? journey(q.mb) : ''; },
      pubx: function (q, it) { var x = it.mb; q.mb = { rapids: x.rapids, start: x.start, goal: x.goal, eq: x.eq, rows: x.rows.map(function (cards) { return cards.map(function (c) { return c.myst ? { myst: 1 } : { c: c.c }; }); }) }; },
      score: function (G, it, st) {
        var x = it.mb, gaps = x.rows.length, pts = [], note = [];
        G.mb = st.map(function (s) {
          if (!s.n) return { none: 1, planks: x.rows.map(function () { return 'none'; }), held: 0 };
          var res = { planks: [], held: 0 };
          x.rows.forEach(function (cards, k) {
            var v = api.vote(s, 'k' + k, 'x'), j = typeof v === 'string' && v.length === 1 ? v.charCodeAt(0) - 97 : -1, c = cards[j], ok = false;
            if (c && c.myst) { ok = Math.random() < 1 / 3; if (ok) res.mystOk = 1; else res.whyK = res.whyK || {}, (res.whyK[k] = 'myst'); }
            else if (c) { ok = !!c.ok; if (!ok) { res.whyK = res.whyK || {}; res.whyK[k] = same(c.c, flip(x.right[k])) ? 'flip' : (/mol/.test(c.c.n[1]) && /mol/.test(c.c.d[1]) ? 'ratio' : 'wrongu'); } }
            res.planks.push(ok ? 'ok' : 'crack');
          });
          if (s.mult >= 0.75 - 1e-9) { var f = res.planks.indexOf('crack'); if (f >= 0) { res.planks[f] = 'ok'; res.spot = 1; } }
          else if (s.mult < 0.5 - 1e-9) { var good = []; res.planks.forEach(function (p, k) { if (p === 'ok') good.push(k); }); if (good.length && Math.random() < 0.5) { var g = pick(good); res.planks[g] = 'crack'; res.wobble = g; } }
          while (res.held < gaps && res.planks[res.held] === 'ok') res.held++;
          res.why = res.whyK && res.whyK[res.held];
          return res;
        });
        G.mb.forEach(function (r, t) {
          if (r.none) { pts.push(0); return; }
          var p = Math.round(20 * st[t].mult); for (var k = 0; k < r.held; k++) p += x.rapids && k === gaps - 1 ? 40 : 30; if (r.held >= gaps) p += 60;
          pts.push(p); note.push(api.teamChip(t) + (r.held >= gaps ? ' 🏁 crossed' : ' crossed ' + r.held + ' of ' + gaps));
        });
        return { pts: pts, note: note.join(' · ') };
      },
      board: function (G, it, ph) { var x = it.mb; return journey(x) + pic(G, x, ph) + (ph === 'show' ? lines(G, x) : '<div class="cpsm" style="text-align:center;margin-top:6px">Pick a plank for each gap on your device. The unit you have goes on the bottom so it cancels.</div>'); }
    } };
  };
})();
