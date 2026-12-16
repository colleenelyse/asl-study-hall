/* 🥪 Lunch Rush, grams edition (2026-12-16): idea 1 on dev/chem-game-ideas-2026-12-16c.html, a Unit 10 limiting-reactant game for the class pack + solo.
   Recipe Rush works in moles and batches. This one starts from GRAMS, like a real lab: convert to moles with the molar mass, find the limiting reactant, then convert the product back to grams.
   - Every round: a real balanced equation, the grams of each reactant on the counter. Teams vote the LIMITING reactant and the GRAMS of product made.
   - Reveal: the two piles are converted to moles on a balance, the smaller number of batches is circled, and the product pile is weighed.
   - Scoring: right limiting = 40, right grams = 40, plus up to 20 for answers.
   - Chance: 📦 a delivery card adds more grams of one reactant (use the totals). 🧂 a leftover card: also vote how many grams of the other reactant are left (30 / 30 / 20 plus 20).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  // formula (with subscripts), molar mass (whole numbers, as in class), coefficient
  var RX = [
    { eq: '2H₂ + O₂ → 2H₂O', A: ['H₂', 2, 2], B: ['O₂', 32, 1], O: ['H₂O', 18, 2] }, { eq: 'N₂ + 3H₂ → 2NH₃', A: ['N₂', 28, 1], B: ['H₂', 2, 3], O: ['NH₃', 17, 2] }, { eq: '2Mg + O₂ → 2MgO', A: ['Mg', 24, 2], B: ['O₂', 32, 1], O: ['MgO', 40, 2] },
    { eq: 'C + O₂ → CO₂', A: ['C', 12, 1], B: ['O₂', 32, 1], O: ['CO₂', 44, 1] }, { eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O', A: ['CH₄', 16, 1], B: ['O₂', 32, 2], O: ['CO₂', 44, 1] }, { eq: 'Fe + S → FeS', A: ['Fe', 56, 1], B: ['S', 32, 1], O: ['FeS', 88, 1] },
    { eq: '2Ca + O₂ → 2CaO', A: ['Ca', 40, 2], B: ['O₂', 32, 1], O: ['CaO', 56, 2] }, { eq: 'Zn + S → ZnS', A: ['Zn', 65, 1], B: ['S', 32, 1], O: ['ZnS', 97, 1] }, { eq: 'S + O₂ → SO₂', A: ['S', 32, 1], B: ['O₂', 32, 1], O: ['SO₂', 64, 1] }, { eq: '2CO + O₂ → 2CO₂', A: ['CO', 28, 2], B: ['O₂', 32, 1], O: ['CO₂', 44, 2] }];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '10' } : null; }
  function g(x) { var r = Math.round(x * 10) / 10; return String(r); }
  function opts(right, cands, fill) { var c = [{ v: g(right), w: '', n: right }], seen = {}; seen[g(right)] = 1; cands.forEach(function (x) { var v = g(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } }); var k = 0; while (c.length < 5 && k++ < 40) { var f = right * pick([0.5, 0.75, 1.25, 1.5, 2]), v2 = g(f); if (!seen[v2] && f > 0) { seen[v2] = 1; c.push({ v: v2, w: fill, n: f }); } } return c.length === 5 ? c.sort(function (a, b) { return a.n - b.n; }) : null; }
  function build(i, force) {
    for (var t = 0; t < 400; t++) {
      var rx = pick(RX), A = rx.A, B = rx.B, O = rx.O, kA = pick([1, 1.5, 2, 2.5, 3, 4]), kB = pick([1, 1.5, 2, 2.5, 3, 4]); if (kA === kB) continue;
      var card = force === undefined ? (i > 0 ? pick([null, null, 'delivery', 'left']) : null) : force, gA = A[1] * A[2] * kA, gB = B[1] * B[2] * kB; if (gA !== Math.round(gA) || gB !== Math.round(gB)) continue;
      var lim = kA < kB ? 'A' : 'B', d = 0, dTo = null;
      if (card === 'delivery') { var kL = lim === 'A' ? kA : kB, kO = lim === 'A' ? kB : kA, X = lim === 'A' ? A : B, add = pick([0.5, 1, 1.5, 2]); d = X[1] * X[2] * add; dTo = lim; if (d !== Math.round(d) || kL + add === kO) continue; }
      var tA = gA + (dTo === 'A' ? d : 0), tB = gB + (dTo === 'B' ? d : 0), mA = tA / A[1] / A[2], mB = tB / B[1] / B[2]; if (mA === mB) continue; var fl = mA < mB ? 'A' : 'B', k = Math.min(mA, mB), prod = k * O[2] * O[1], Ex = fl === 'A' ? B : A, exG = fl === 'A' ? tB : tA, left = exG - k * Ex[2] * Ex[1];
      if (prod !== Math.round(prod) || left < 1 || prod > 900 || tA > 900 || tB > 900) continue;
      var o1 = opts(prod, [[(fl === 'A' ? mB : mA) * O[2] * O[1], 'That uses the reactant that is NOT limiting. The limiting one runs out first.'], [tA + tB, 'That adds the starting grams. Convert to moles and use the mole ratio.'], [k * O[2], 'That is the MOLES of product. Multiply by the molar mass (' + O[1] + ' g/mol) to get grams.'], [(fl === 'A' ? tA : tB), 'That is the grams of the limiting reactant, not the product. Use the equation.'], [k * O[1], 'Check the mole ratio: the equation makes ' + O[2] + ' mol of ' + O[0] + ' per batch.']], 'Moles of the limiting reactant × the mole ratio × the molar mass.');
      var o3 = card === 'left' ? opts(left, [[exG, 'That is how much you STARTED with. Some was used.'], [k * Ex[2] * Ex[1], 'That is how much was USED, not how much is left.'], [left / Ex[1], 'That is moles. Multiply by the molar mass to get grams.'], [exG - k * Ex[1], 'The mole ratio matters: the equation uses ' + Ex[2] + ' mol of ' + Ex[0] + ' per batch.']], 'Started minus used.') : null;
      if (!o1 || (card === 'left' && !o3)) continue;
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), rx: rx, A: A, B: B, O: O, gA: gA, gB: gB, d: d, dTo: dTo, tA: tA, tB: tB, mA: mA, mB: mB, lim: fl, k: k, prod: prod, left: left, Ex: Ex, o1: o1, o3: o3, card: card };
    }
    return null;
  }
  function pantry(r) { return 'Counter: <b>' + g(r.gA) + ' g ' + r.A[0] + '</b> and <b>' + g(r.gB) + ' g ' + r.B[0] + '</b>' + (r.card === 'delivery' ? '. 📦 A delivery brings <b>' + g(r.d) + ' g more ' + (r.dTo === 'A' ? r.A[0] : r.B[0]) + '</b>' : ''); }
  function why(r) { var L = r.lim === 'A' ? r.A : r.B; return 'Moles: ' + g(r.tA) + ' ÷ ' + r.A[1] + ' = ' + g(r.mA) + ' mol ' + r.A[0] + ' and ' + g(r.tB) + ' ÷ ' + r.B[1] + ' = ' + g(r.mB) + ' mol ' + r.B[0] + '. Divide by the coefficients (' + r.A[2] + ' and ' + r.B[2] + '): ' + g(r.mA / r.A[2]) + ' and ' + g(r.mB / r.B[2]) + ' batches, so <b>' + L[0] + '</b> is limiting. ' + g(r.k) + ' batches × ' + r.O[2] + ' mol ' + r.O[0] + ' × ' + r.O[1] + ' g/mol = <b>' + g(r.prod) + ' g</b>.' + (r.card === 'left' ? ' Used: ' + g(r.k * r.Ex[2] * r.Ex[1]) + ' g ' + r.Ex[0] + ', so <b>' + g(r.left) + ' g</b> is left over.' : ''); }
  function qLim() { var r = build(5, null); if (!r) return null; var L = r.lim === 'A' ? r.A : r.B, N = r.lim === 'A' ? r.B : r.A; return item('<b>' + r.rx.eq + '</b>. ' + pantry(r) + '. Which reactant is <b>limiting</b>?', [L[0], N[0], 'Neither: both run out together', 'The one with more grams'], ['', 'Convert to moles first, then divide by the coefficients. The smaller number is limiting.', 'They do not come out even.', 'Grams are not comparable across substances. Convert to moles.'], why(r)); }
  function qProd() { var r = build(5, null); if (!r) return null; var wr = r.o1.filter(function (x) { return x.v !== g(r.prod); }); return item('<b>' + r.rx.eq + '</b>. ' + pantry(r) + '. How many grams of <b>' + r.O[0] + '</b> can you make?', [g(r.prod) + ' g'].concat(wr.map(function (x) { return x.v + ' g'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qMolar() { var rx = pick(RX), X = pick([rx.A, rx.B, rx.O]), m = pick([0.5, 1, 2, 3]), gr = X[1] * m; if (gr !== Math.round(gr)) return null; return item('How many moles are in <b>' + g(gr) + ' g</b> of ' + X[0] + ' (molar mass ' + X[1] + ' g/mol)?', [g(m), g(gr * X[1]), g(X[1] / gr), g(m * 2)], ['', 'That multiplied. Moles = grams ÷ molar mass.', 'That is upside down. Moles = grams ÷ molar mass.', 'Check the division.'], 'Moles = ' + g(gr) + ' ÷ ' + X[1] + ' = <b>' + g(m) + ' mol</b>.'); }
  var FACTS = [['Why can’t you find the limiting reactant just by comparing grams?', ['Different substances have different molar masses, so grams are not equal numbers of particles', 'Grams are always wrong', 'Limiting reactants only use liters', 'The heaviest is always limiting'], 'Convert to moles first, then use the coefficients.'], ['The step order for a limiting-reactant problem is…', ['grams → moles → compare with the equation → product moles → grams', 'grams → liters → moles', 'moles → grams → moles', 'compare the grams, then guess'], 'Always go through moles.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about what moles count.', 'Think about what moles count.', 'Think about what moles count.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qLim, qProd, qProd, qMolar, fact].forEach(function (m) { var x = null; for (var t = 0; t < 12 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_LUNCH = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🥪 <b>' + r.rx.eq + '</b><br>' + pantry(r) + '. Which reactant is limiting, and how many grams of ' + r.O[0] + ' do you make?' + (r.card === 'left' ? ' How many grams of ' + r.Ex[0] + ' are left over?' : '') + '</div>' + (r.card === 'delivery' ? '<div class="cpsm" style="text-align:center;margin:4px 0">📦 Delivery card: use the TOTAL grams, after the delivery.</div>' : r.card === 'left' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🧂 Leftover card: also vote the grams of the other reactant left over.</div>' : ''); }
    function scale(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 200" role="img" aria-label="Grams converted to moles and the limiting reactant" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      [[r.A, r.tA, r.mA, 20, '#f59e0b', 'A'], [r.B, r.tB, r.mB, 220, '#38bdf8', 'B'], [r.O, r.prod, r.k * r.O[2], 420, '#22c55e', 'O']].forEach(function (x) { var isO = x[5] === 'O', hh = Math.min(100, 20 + x[1] / 6); s += '<rect x="' + (x[3] + 20) + '" y="' + (150 - hh) + '" width="120" height="' + hh + '" rx="6" fill="' + x[4] + '" opacity="' + (isO && !show ? 0.15 : 0.85) + '"/><text x="' + (x[3] + 80) + '" y="172" text-anchor="middle" font-size="14" font-weight="800" fill="#e2e8f0">' + x[0][0] + '</text>';
        if (!isO) s += '<text x="' + (x[3] + 80) + '" y="' + (150 - hh - 8) + '" text-anchor="middle" font-size="14" fill="#e2e8f0">' + g(x[1]) + ' g' + (show ? ' = ' + g(x[2]) + ' mol' : '') + '</text>'; else s += '<text x="' + (x[3] + 80) + '" y="' + (150 - hh - 8) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#86efac">' + (show ? g(x[1]) + ' g' : '? g') + '</text>'; });
      if (show) s += '<text x="' + (r.lim === 'A' ? 100 : 300) + '" y="192" text-anchor="middle" font-size="14" font-weight="800" fill="#fde047">⭕ limiting</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.lr, res = (G.lr || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: limiting ' + (o.ok1 ? '✅' : '❌') + ', ' + o.b + ' g' + (o.ok2 ? ' ✅' : ' ❌') + (r.card === 'left' ? ', left ' + o.c + ' g' + (o.ok3 ? ' ✅' : ' ❌') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { lunch: {
      title: 'Lunch Rush', icon: '🥪', rounds: 8, secs: 100,
      qfrom: 'Questions: Unit 10 (limiting reactant from grams, product in grams, leftovers), fresh every game.',
      blurb: 'The grams are on the counter. Convert to moles, find what runs out first, and weigh the product.',
      soloNote: 'Grams → moles → divide by coefficients → smaller is limiting → moles of product → grams.',
      how: ['Every round: a balanced equation and the GRAMS of each reactant. Vote the LIMITING reactant and the GRAMS of product made. Convert to moles with the molar mass first.', 'Right limiting reactant pays 40, right grams 40, plus up to 20 for right answers.', '📦 A delivery card adds grams of one reactant: use the totals. 🧂 A leftover card: also vote the grams of the other reactant left over (30 / 30 / 20).'],
      solo: ['Every round: a balanced equation and the GRAMS of each reactant. Pick the LIMITING reactant and the GRAMS of product made.', 'Limiting 40, grams 40, plus 20 for a right answer.', '📦 Delivery: use the totals. 🧂 Leftover: also pick the grams left over (30 / 30 / 20).'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.lr = r; },
      rows: function (q) { var r = q.lr; if (!r) return []; var rows = [{ key: 'l', title: '🥪 Limiting reactant', def: 'A', opts: [['A', r.A[0]], ['B', r.B[0]]] }, { key: 'b', title: '⚖️ Grams of ' + r.O[0], def: r.o1[2].v, opts: r.o1.map(function (x) { return [x.v, x.v + ' g']; }) }]; if (r.card === 'left') rows.push({ key: 'c', title: '🧂 Grams of ' + r.Ex[0] + ' left over', def: r.o3[2].v, opts: r.o3.map(function (x) { return [x.v, x.v + ' g']; }) }); return rows; },
      pubx: function (q, it) { var r = it.lr; q.lr = { rx: r.rx, A: r.A, B: r.B, O: r.O, gA: r.gA, gB: r.gB, d: r.d, dTo: r.dTo, Ex: r.Ex, card: r.card, tA: r.tA, tB: r.tB, mA: r.mA, mB: r.mB, k: r.k, prod: r.prod, lim: 'A', o1: r.o1.map(function (x) { return { v: x.v }; }), o3: r.o3 && r.o3.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.lr ? card(q.lr) : ''; },
      score: function (G, it, st) {
        var r = it.lr; G.lr = G.lr || {};
        if (!G.lr[r.id]) G.lr[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var l = String(api.vote(s, 'l', 'A')), b = String(api.vote(s, 'b', r.o1[2].v)), c = r.card === 'left' ? String(api.vote(s, 'c', r.o3[2].v)) : '', ok1 = l === r.lim, ok2 = b === g(r.prod), ok3 = r.card === 'left' && c === g(r.left), w1 = r.card === 'left' ? 30 : 40, w2 = r.card === 'left' ? 30 : 40;
          return { b: b, c: c, ok1: ok1, ok2: ok2, ok3: ok3, pts: (ok1 ? w1 : 0) + (ok2 ? w2 : 0) + (ok3 ? 20 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.lr[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 && (r.card !== 'left' || o.ok3) ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.lr, show = ph === 'show'; return card(r) + scale(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
