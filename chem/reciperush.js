/* 🍳 Recipe Rush (2026-12-15): idea 4 on dev/chem-game-ideas-2026-12-15b.html, a Unit 10 limiting-reactant game for the class pack + solo.
   - Every round: a recipe (sandwiches, tacos, bikes in the first rounds, then real balanced equations in moles) and a pantry with some of each ingredient.
     Teams vote which ingredient runs out first (the LIMITING one) and how much finished product comes out.
   - Reveal: the pantry dots light up in batches, the leftover shows what is not used, and the finished product counts up.
   - Scoring: right limiting ingredient = 40, right amount = 50, plus up to 20 for answers.
   - Chance: 📦 a delivery card adds more of the limiting ingredient mid-round, which can flip what is limiting (the totals are what count).
     🔥 a burnt-batch card: only half of the product survives, so the final amount is half. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  // kitchen: ingredient labels are plural nouns. chem: formulas, units are moles.
  var KIT = [
    { name: 'sandwiches', A: ['slices of bread', 2, '🍞'], B: ['slices of cheese', 1, '🧀'], O: ['sandwiches', 1, '🥪'] },
    { name: 'tacos', A: ['taco shells', 1, '🌮'], B: ['scoops of beef', 2, '🥩'], O: ['tacos', 1, '🌮'] },
    { name: 'bikes', A: ['wheels', 2, '🛞'], B: ['frames', 1, '🚲'], O: ['bikes', 1, '🚴'] },
    { name: 's’mores', A: ['graham crackers', 2, '🍪'], B: ['marshmallows', 1, '🍡'], O: ['s’mores', 1, '🍫'] },
    { name: 'trail mix bags', A: ['scoops of nuts', 3, '🥜'], B: ['scoops of raisins', 2, '🍇'], O: ['bags', 1, '👜'] },
    { name: 'pizzas', A: ['balls of dough', 1, '🫓'], B: ['cups of cheese', 3, '🧀'], O: ['pizzas', 1, '🍕'] }];
  var CHEM = [
    { eq: '2H₂ + O₂ → 2H₂O', A: ['H₂', 2], B: ['O₂', 1], O: ['H₂O', 2] }, { eq: 'N₂ + 3H₂ → 2NH₃', A: ['N₂', 1], B: ['H₂', 3], O: ['NH₃', 2] }, { eq: '2Na + Cl₂ → 2NaCl', A: ['Na', 2], B: ['Cl₂', 1], O: ['NaCl', 2] },
    { eq: 'CH₄ + 2O₂ → CO₂ + 2H₂O', A: ['CH₄', 1], B: ['O₂', 2], O: ['CO₂', 1] }, { eq: '2Al + 3Cl₂ → 2AlCl₃', A: ['Al', 2], B: ['Cl₂', 3], O: ['AlCl₃', 2] }, { eq: '4Fe + 3O₂ → 2Fe₂O₃', A: ['Fe', 4], B: ['O₂', 3], O: ['Fe₂O₃', 2] },
    { eq: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O', A: ['C₃H₈', 1], B: ['O₂', 5], O: ['CO₂', 3] }, { eq: '2Mg + O₂ → 2MgO', A: ['Mg', 2], B: ['O₂', 1], O: ['MgO', 2] }];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '10' } : null; }

  function build(i, forceChem) {
    for (var t = 0; t < 200; t++) {
      var chem = forceChem === true ? true : forceChem === false ? false : Math.random() < Math.min(0.9, i / 5), rec = pick(chem ? CHEM : KIT), A = rec.A, B = rec.B, O = rec.O;
      var kA = ri(2, 7), kB = ri(2, 7), tie = !chem && false; if (kA === kB) continue;
      var nA = A[1] * kA + (chem ? 0 : ri(0, A[1] - 1)), nB = B[1] * kB + (chem ? 0 : ri(0, B[1] - 1)), card = i > 0 ? pick([null, null, null, 'delivery', 'burnt']) : null, d = 0, dTo = null;
      var lim = kA < kB ? 'A' : 'B';
      if (card === 'delivery') { var other = lim === 'A' ? kB : kA, kL = lim === 'A' ? kA : kB, cL = lim === 'A' ? A[1] : B[1]; d = cL * (other - kL + ri(1, 2)); dTo = lim; if (d > 24) continue; }
      var fA = nA + (dTo === 'A' ? d : 0), fB = nB + (dTo === 'B' ? d : 0), bA = Math.floor(fA / A[1]), bB = Math.floor(fB / B[1]), tied = bA === bB, fl = tied ? 'T' : bA < bB ? 'A' : 'B', batches = Math.min(bA, bB), made = batches * O[1], shown = card === 'burnt' ? made / 2 : made;
      if (shown !== Math.floor(shown) || batches < 1 || fA > 40 || fB > 40) continue;
      if (card === 'burnt' && made % 2) continue; if (tied) continue;
      var lA = fA - batches * A[1], lB = fB - batches * B[1];
      return { chem: chem, rec: rec, A: A, B: B, O: O, nA: nA, nB: nB, d: d, dTo: dTo, fA: fA, fB: fB, lim: fl, batches: batches, made: made, ans: shown, card: card, lA: lA, lB: lB, unit: chem ? 'mol ' : '' };
    }
    return null;
  }
  function nm(r, X) { return r.chem ? X[0] : X[0]; }
  function amt(r, n, X) { return r.chem ? n + ' mol ' + X[0] : n + ' ' + X[0]; }
  function opts(r) {
    var A = r.A, B = r.B, O = r.O, right = r.ans, c = [{ v: right, w: '' }], seen = {}; seen[right] = 1;
    var wrongBatches = r.lim === 'A' ? Math.floor(r.fB / B[1]) : Math.floor(r.fA / A[1]);
    var cands = [[wrongBatches * O[1] / (r.card === 'burnt' ? 2 : 1), 'That counts the ingredient that is NOT limiting. The limiting ingredient runs out first and stops the batch.'], [r.card === 'burnt' ? right * 2 : right / 2 === Math.floor(right / 2) ? right / 2 : right + O[1], r.card === 'burnt' ? 'That forgets the burnt batch: only half survives.' : 'Divide the pantry by the recipe amount and take the SMALLER number of batches, then multiply by what each batch makes.'], [Math.floor(r.fA / A[1]) + Math.floor(r.fB / B[1]), 'That adds the two batch counts. Only the smaller one counts.'], [r.fA + r.fB, 'That adds the pantry amounts. Use the recipe to find the batches first.'], [(r.batches + 1) * O[1] / (r.card === 'burnt' ? 2 : 1), 'That is one batch too many: the limiting ingredient runs out first.'], [Math.max(1, r.batches - 1) * O[1] / (r.card === 'burnt' ? 2 : 1), 'That is one batch too few. Divide carefully.']];
    cands.forEach(function (x) { var v = Math.round(x[0] * 10) / 10; if (v > 0 && !seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1] }); } });
    var g = 0; while (c.length < 5 && g++ < 30) { var v2 = right + ri(-4, 6); if (v2 > 0 && !seen[v2]) { seen[v2] = 1; c.push({ v: v2, w: 'Check the recipe ratio and the pantry again.' }); } }
    return c.length === 5 ? c.sort(function (a, b) { return a.v - b.v; }).map(function (x) { return x; }) : null;
  }
  function recipeTxt(r) { return r.chem ? r.rec.eq : 'Recipe for ' + r.rec.name + ': ' + r.A[1] + ' ' + r.A[0] + ' + ' + r.B[1] + ' ' + r.B[0] + ' → ' + r.O[1] + ' ' + r.O[0]; }
  function pantryTxt(r) { return 'Pantry: <b>' + amt(r, r.nA, r.A) + '</b> and <b>' + amt(r, r.nB, r.B) + '</b>' + (r.card === 'delivery' ? '. 📦 A delivery just brought <b>' + amt(r, r.d, r.dTo === 'A' ? r.A : r.B) + '</b> more' : ''); }
  function why(r) { var bA = Math.floor(r.fA / r.A[1]), bB = Math.floor(r.fB / r.B[1]), L = r.lim === 'A' ? r.A : r.B;
    return 'With everything in the pantry: ' + amt(r, r.fA, r.A) + ' ÷ ' + r.A[1] + ' = ' + bA + ' batches, and ' + amt(r, r.fB, r.B) + ' ÷ ' + r.B[1] + ' = ' + bB + ' batches. <b>' + L[0] + '</b> runs out first (the limiting one): ' + r.batches + ' batches × ' + r.O[1] + ' = ' + r.made + ' ' + (r.chem ? 'mol ' : '') + r.O[0] + (r.card === 'burnt' ? '. 🔥 The batch burnt, so only half survives: <b>' + r.ans + '</b>' : '. <b>' + r.ans + ' ' + (r.chem ? 'mol ' : '') + r.O[0] + '</b>') + '.'; }

  // ---------- Unit 10 questions ----------
  function qLimit() { var r = build(5 + ri(0, 5), Math.random() < 0.5); if (!r || r.card) return null; var L = r.lim === 'A' ? r.A : r.B, N = r.lim === 'A' ? r.B : r.A;
    return item('<b>' + recipeTxt(r) + '</b>. ' + pantryTxt(r) + '. Which ingredient is the <b>limiting</b> one?', [L[0], N[0], 'Neither: both run out together', 'The one there is more of'], ['', 'Divide each pantry amount by its recipe amount. The smaller number of batches is limiting.', 'They do not come out even.', 'The amount alone does not decide: the recipe ratio matters.'], why(r)); }
  function qAmount() { var r = build(5 + ri(0, 5), Math.random() < 0.5); if (!r || r.card === 'delivery') return null; var o = opts(r); if (!o) return null; var wr = o.filter(function (x) { return x.v !== r.ans; });
    return item('<b>' + recipeTxt(r) + '</b>. ' + pantryTxt(r) + (r.card === 'burnt' ? '. 🔥 The batch burns: only half of the product is good' : '') + '. How much ' + r.O[0] + ' do you get' + (r.chem ? ' (in mol)' : '') + '?', [String(r.ans)].concat(wr.map(function (x) { return String(x.v); })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qLeft() { var r = build(5 + ri(0, 5), Math.random() < 0.5); if (!r || r.card) return null; var N = r.lim === 'A' ? r.B : r.A, left = r.lim === 'A' ? r.lB : r.lA, t = r.lim === 'A' ? r.B : r.A; if (left <= 0) return null; var c = [left, left + t[1], Math.max(0, left - 1), r.lim === 'A' ? r.fB : r.fA, left * 2].filter(function (x, i, a) { return x >= 0 && a.indexOf(x) === i; }).slice(0, 4); if (c.length < 4) return null;
    return item('<b>' + recipeTxt(r) + '</b>. ' + pantryTxt(r) + '. After making all you can, how much <b>' + N[0] + '</b> is left over' + (r.chem ? ' (in mol)' : '') + '?', c.map(String), ['', 'Subtract exactly what the batches used from what you started with.', 'Subtract exactly what the batches used from what you started with.', 'That is how much you started with. Some of it was used.'], why(r) + ' The ' + N[0] + ' used up is ' + r.batches + ' × ' + t[1] + ' = ' + (r.batches * t[1]) + ', so <b>' + left + '</b> is left over.'); }
  function qYield() { var th = pick([8, 10, 12, 20, 24, 40]), pc = pick([25, 50, 75, 80, 90]), act = th * pc / 100; if (act !== Math.floor(act)) return null; return item('A reaction should make <b>' + th + ' g</b> of product (theoretical yield) but you only collect <b>' + act + ' g</b> (actual yield). What is the percent yield?', [pc + '%', Math.round(th / act * 100) + '%', (100 - pc) + '%', act + '%'], ['', 'Percent yield = actual ÷ theoretical × 100, not theoretical ÷ actual.', 'That is the percent LOST, not the percent yield.', 'Divide actual by theoretical, then × 100.'], 'Percent yield = actual ÷ theoretical × 100 = ' + act + ' ÷ ' + th + ' × 100 = <b>' + pc + '%</b>.'); }
  var FACTS = [['What is a LIMITING reactant?', ['The reactant that runs out first and stops the reaction', 'The reactant there is the most of', 'The heaviest reactant', 'A catalyst'], 'The limiting reactant decides how much product you can make.'], ['What is left over after a reaction stops?', ['Some of the excess reactant', 'Some of the limiting reactant', 'Nothing, ever', 'Extra product'], 'The excess reactant is the one that did not run out.'],
    ['What do you compare to find the limiting reactant?', ['How many batches of the recipe each ingredient allows', 'The grams of each', 'The colors', 'The state of matter'], 'Divide each amount by its coefficient. The smaller number is limiting.'], ['The most product a reaction could make is the…', ['theoretical yield', 'actual yield', 'percent yield', 'excess yield'], 'Theoretical yield is the maximum, from the limiting reactant.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about which ingredient stops the recipe.', 'Think about which ingredient stops the recipe.', 'Think about which ingredient stops the recipe.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qLimit, qLimit, qAmount, qAmount, qLeft, qYield, fact].forEach(function (m) { var x = null; for (var t = 0; t < 12 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_RECIPE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🍳 ' + recipeTxt(r) + '<br>' + pantryTxt(r) + '. Which ingredient is limiting, and how much do you make?</div>' + (r.card === 'burnt' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🔥 Burnt-batch card: only half of the product survives.</div>' : r.card === 'delivery' ? '<div class="cpsm" style="text-align:center;margin:4px 0">📦 Delivery card: use the pantry TOTALS, after the delivery.</div>' : ''); }
    function pantry(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 200" role="img" aria-label="Pantry shelves with the ingredients" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      function shelf(y, X, n, used, col, label, per) { s += '<text x="10" y="' + (y + 13) + '" font-size="13" font-weight="800" fill="#e2e8f0">' + label + ' (' + n + ')</text>'; for (var k = 0; k < n; k++) { var cx = 20 + (k % 28) * 20, cy = y + 30 + Math.floor(k / 28) * 20, u = show && k < used; s += '<circle cx="' + cx + '" cy="' + cy + '" r="8" fill="' + (show ? (u ? col : '#475569') : col) + '" stroke="' + (show && u && Math.floor(k / per) % 2 ? '#fff' : '#0b1020') + '" stroke-width="2"' + (show && !still ? ' opacity=".35"><set attributeName="opacity" to="' + (u ? 1 : 0.6) + '" begin="' + (0.2 + k * 0.03).toFixed(2) + 's" fill="freeze"/></circle>' : '/>'); } }
      shelf(2, 'A', r.fA, r.batches * r.A[1], '#f59e0b', r.A[0], r.A[1]); shelf(78, 'B', r.fB, r.batches * r.B[1], '#38bdf8', r.B[0], r.B[1]);
      if (show) s += '<text x="10" y="162" font-size="14" font-weight="800" fill="#fde047">Gray = left over. Limiting: ' + (r.lim === 'A' ? r.A[0] : r.B[0]) + '</text><text x="10" y="186" font-size="16" font-weight="800" fill="#86efac">' + r.batches + ' batches → ' + r.ans + ' ' + (r.chem ? 'mol ' : '') + r.O[0] + (r.card === 'burnt' ? ' (🔥 half survived)' : '') + '</text>'; else s += '<text x="10" y="170" font-size="13" fill="#a4aaca">Dots are the pantry. Which one runs out first?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.rr, res = (G.rr || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: limiting ' + (o.okL ? '✅' : '❌') + ', amount ' + o.amt + (o.okA ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { recipe: {
      title: 'Recipe Rush', icon: '🍳', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 10 (limiting reactants, products made, leftovers, percent yield), fresh every game.',
      blurb: 'Find which ingredient runs out first, and how much finished product the pantry makes. Starts with sandwiches, ends with moles.',
      soloNote: 'Divide each ingredient by its recipe amount. The smaller number is limiting.',
      how: ['Every round: a recipe and a pantry. Vote which ingredient is LIMITING (runs out first) and how much product you make. The first rounds use food and bikes, then real balanced equations in moles.', 'Right limiting ingredient pays 40, right amount 50, plus up to 20 for right answers.',
        '📦 A delivery card adds more of one ingredient: use the pantry TOTALS. 🔥 A burnt-batch card: only half of the product survives.'],
      solo: ['Every round: a recipe and a pantry. Pick the LIMITING ingredient and how much product you make. Divide each amount by its recipe amount; the smaller number of batches is limiting.', 'Limiting right = 40, amount right = 50, plus 20 for a right answer.', '📦 Delivery: use the totals. 🔥 Burnt batch: only half survives.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) { var q = build(i); if (q) { q.opts = opts(q); if (q.opts) r = q; } } if (!r) { r = build(0, false); r.opts = opts(r); } r.id = i + '-' + Math.random().toString(36).slice(2, 7); it.rr = r; },
      rows: function (q) { var r = q.rr; return r ? [{ key: 'l', title: '🍳 Which ingredient is limiting?', def: 'A', opts: [['A', r.A[0]], ['B', r.B[0]]] }, { key: 'a', title: '🍽️ How much ' + r.O[0] + '?', def: String(r.opts[2].v), opts: r.opts.map(function (x) { return [String(x.v), x.v + (r.chem ? ' mol' : '')]; }) }] : []; },
      pubx: function (q, it) { var r = it.rr; q.rr = { chem: r.chem, rec: r.rec, A: r.A, B: r.B, O: r.O, nA: r.nA, nB: r.nB, d: r.d, dTo: r.dTo, card: r.card, opts: r.opts.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.rr ? card(q.rr) : ''; },
      score: function (G, it, st) {
        var r = it.rr; G.rr = G.rr || {};
        if (!G.rr[r.id]) G.rr[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var l = api.vote(s, 'l', 'A'), a = String(api.vote(s, 'a', String(r.opts[2].v))), okL = l === r.lim, okA = a === String(r.ans);
          return { amt: a, okL: okL, okA: okA, pts: (okL ? 40 : 0) + (okA ? 50 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.rr[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.okL && o.okA ? ' ✅' : o.okL || o.okA ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.rr, show = ph === 'show'; return card(r) + pantry(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
