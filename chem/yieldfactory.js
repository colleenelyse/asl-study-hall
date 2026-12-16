/* 🏭 Percent Yield Factory (2026-12-16): idea 2 on dev/chem-game-ideas-2026-12-16c.html, a Unit 10 percent-yield game for the class pack + solo.
   - Every round: a factory has a THEORETICAL yield (the most the equation allows) and an ACTUAL yield (what came out). Teams vote the percent yield, or the actual grams from a given percent, and how many grams were lost.
   - Reveal: a gauge fills to the actual yield, the red zone shows what was lost.
   - Scoring: main answer 60, second answer 20, plus up to 20 for answers.
   - Chance: 💧 a spill card (some of the collected product spills, so use the final amount). 🔁 a second-run card (two runs: vote the COMBINED percent yield). 🤨 a suspicious-report card (the yield is over 100%: vote what it means).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var PRODUCTS = ['water', 'ammonia', 'table salt', 'aspirin', 'copper', 'iron', 'rust', 'magnesium oxide', 'carbon dioxide', 'ethanol', 'sugar crystals', 'soap'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '10' } : null; }
  function g(x) { var r = Math.round(x * 10) / 10; return String(r); }
  function opts(right, cands, fill, lo, hi) { var c = [{ v: g(right), w: '', n: right }], seen = {}; seen[g(right)] = 1; cands.forEach(function (x) { var v = g(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[v] && (hi == null || x[0] <= hi) && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } }); var k = 0; while (c.length < 5 && k++ < 60) { var f = right + pick([-20, -15, -10, -5, 5, 10, 15, 20]) * (right > 60 ? 1 : 0.6), v2 = g(f); if (!seen[v2] && f > 0 && (hi == null || f <= hi)) { seen[v2] = 1; c.push({ v: v2, w: fill, n: f }); } } return c.length === 5 ? c.sort(function (a, b) { return a.n - b.n; }) : null; }
  var T_ = [8, 10, 12, 15, 20, 24, 25, 40, 50, 60, 80], P_ = [20, 25, 40, 50, 60, 75, 80, 90];
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, null, 'spill', 'two', 'over']) : null) : force;
    for (var t = 0; t < 500; t++) {
      var kind = card ? (card === 'spill' ? 'pct' : card === 'two' ? 'pct' : 'pct') : pick(['pct', 'act']), prod = pick(PRODUCTS), id = i + '-' + Math.random().toString(36).slice(2, 7), r;
      if (card === 'two') { var T1 = pick(T_), T2 = pick(T_), A1 = T1 * pick(P_) / 100, A2 = T2 * pick(P_) / 100, pc = (A1 + A2) / (T1 + T2) * 100; if (A1 !== Math.round(A1 * 10) / 10 || A2 !== Math.round(A2 * 10) / 10 || Math.abs(pc - Math.round(pc)) > 1e-9) continue; r = { T: T1 + T2, A: A1 + A2, pc: pc, T1: T1, T2: T2, A1: A1, A2: A2 }; }
      else if (card === 'over') { var T0 = pick([8, 10, 20, 25, 40]), pc2 = pick([110, 120, 125, 130, 140, 150]), A0 = T0 * pc2 / 100; if (A0 !== Math.round(A0 * 10) / 10) continue; r = { T: T0, A: A0, pc: pc2 }; }
      else if (card === 'spill') { var T3 = pick(T_), pc3 = pick(P_.concat([30, 70])), A3 = T3 * pc3 / 100, sp = pick([1, 2, 3, 4, 5]), fin = A3 - sp, pcf = fin / T3 * 100; if (A3 !== Math.round(A3 * 10) / 10 || fin <= 0 || Math.abs(pcf - Math.round(pcf)) > 1e-9) continue; r = { T: T3, A: fin, pc: pcf, A0: A3, sp: sp }; }
      else { var T4 = pick(T_), pc4 = pick(P_), A4 = T4 * pc4 / 100; if (A4 !== Math.round(A4 * 10) / 10) continue; r = { T: T4, A: A4, pc: pc4 }; }
      r.id = id; r.card = card; r.kind = kind; r.prod = prod; r.lost = r.T - r.A;
      var main = kind === 'pct' ? r.pc : r.A;
      if (kind === 'pct') r.o1 = opts(r.pc, [[100 - r.pc, 'That is the percent LOST. Percent yield = actual ÷ theoretical × 100.'], [r.T / r.A * 100, 'That is upside down: divide the ACTUAL by the THEORETICAL.'], [r.A, 'That is the actual grams, not a percent. Divide by the theoretical and × 100.'], [r.pc + 10, 'Check the division: actual ÷ theoretical × 100.'], [r.card === 'spill' ? r.A0 / r.T * 100 : r.pc - 10, r.card === 'spill' ? 'That ignores the spill. Subtract the spilled grams first.' : 'Check the division: actual ÷ theoretical × 100.'], [r.card === 'two' ? (r.A1 / r.T1 * 100 + r.A2 / r.T2 * 100) / 2 : r.pc + 5, r.card === 'two' ? 'That averages the two percents. Add the actual grams and the theoretical grams first, then divide.' : 'Check the division: actual ÷ theoretical × 100.']], 'Percent yield = actual ÷ theoretical × 100.', null, r.card === 'over' ? null : 100);
      else r.o1 = opts(r.A, [[r.T - r.A, 'That is the grams LOST. Actual = theoretical × percent ÷ 100.'], [r.T * r.pc / 10, 'The percent must be divided by 100, not 10.'], [r.T / (r.pc / 100), 'That divided. Multiply the theoretical by the percent as a decimal.'], [r.T + r.A, 'The actual yield cannot be more than the theoretical here.']], 'Actual = theoretical × percent ÷ 100.', null, r.T - 0.01);
      if (r.card === 'over') { r.o2 = [{ v: 'wet', w: '' }, { v: 'more', w: 'The equation sets the most you can make. A reaction cannot create extra atoms.' }, { v: 'atoms', w: 'Atoms are never created. The sample must be wet or impure.' }, { v: 'fine', w: 'A real clean product cannot be over 100%. Something is wrong with the measurement.' }]; r.o2t = { wet: 'The product is probably still wet or has impurities in it', more: 'The reaction made more than the equation allows', atoms: 'Atoms were created in the reaction', fine: 'Percent yield over 100% is normal' }; }
      else r.o2 = opts(r.lost, [[r.A, 'That is the grams collected. Lost = theoretical − actual.'], [r.pc, 'That is a percent. Lost = theoretical − actual, in grams.'], [r.T + r.A, 'Subtract: lost = theoretical − actual.'], [r.lost * 2, 'Check the subtraction.']], 'Lost = theoretical − actual.', null, r.T);
      if (!r.o1 || !r.o2) continue; r.main = main; r.ans1 = g(main); r.ans2 = r.card === 'over' ? 'wet' : g(r.lost);
      if (r.card === 'over') r.o2 = r.o2.slice().sort(function () { return Math.random() - 0.5; });
      return r;
    }
    return null;
  }
  function text(r) { var p = r.prod; return r.card === 'two' ? 'A factory makes <b>' + p + '</b> in two runs. Run 1: theoretical <b>' + g(r.T1) + ' g</b>, actual <b>' + g(r.A1) + ' g</b>. Run 2: theoretical <b>' + g(r.T2) + ' g</b>, actual <b>' + g(r.A2) + ' g</b>. What is the COMBINED percent yield?' : r.card === 'spill' ? 'A factory makes <b>' + p + '</b>. Theoretical <b>' + g(r.T) + ' g</b>. It collects <b>' + g(r.A0) + ' g</b>, then 💧 <b>' + g(r.sp) + ' g</b> spills on the floor. What is the percent yield of the product that is left?' : r.card === 'over' ? 'A factory makes <b>' + p + '</b>. Theoretical <b>' + g(r.T) + ' g</b>, but the report says <b>' + g(r.A) + ' g</b> was collected (a percent yield of ' + g(r.pc) + '%). What does that probably mean?' : r.kind === 'pct' ? 'A factory makes <b>' + p + '</b>. Theoretical yield <b>' + g(r.T) + ' g</b>, actual yield <b>' + g(r.A) + ' g</b>. What is the percent yield?' : 'A factory makes <b>' + p + '</b>. Theoretical yield <b>' + g(r.T) + ' g</b> and the percent yield is <b>' + g(r.pc) + '%</b>. How many grams are actually made?'; }
  function why(r) { var s = r.card === 'two' ? 'Add the runs: actual ' + g(r.A1) + ' + ' + g(r.A2) + ' = ' + g(r.A) + ' g, theoretical ' + g(r.T1) + ' + ' + g(r.T2) + ' = ' + g(r.T) + ' g. ' : r.card === 'spill' ? 'Left after the spill: ' + g(r.A0) + ' − ' + g(r.sp) + ' = ' + g(r.A) + ' g. ' : ''; if (r.card === 'over') return 'Percent yield = ' + g(r.A) + ' ÷ ' + g(r.T) + ' × 100 = ' + g(r.pc) + '%. A clean product cannot weigh more than the equation allows, so the sample is probably <b>still wet or has impurities</b>.'; return s + (r.kind === 'pct' ? 'Percent yield = ' + g(r.A) + ' ÷ ' + g(r.T) + ' × 100 = <b>' + g(r.pc) + '%</b>.' : 'Actual = ' + g(r.T) + ' × ' + g(r.pc) + ' ÷ 100 = <b>' + g(r.A) + ' g</b>.') + ' Lost: ' + g(r.T) + ' − ' + g(r.A) + ' = <b>' + g(r.lost) + ' g</b>.'; }
  function qPct() { var r = build(5, null); if (!r || r.kind !== 'pct') return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(text(r), [g(r.pc) + '%'].concat(wr.map(function (x) { return x.v + '%'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qAct() { var r = build(5, null); if (!r || r.kind !== 'act') return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(text(r), [g(r.A) + ' g'].concat(wr.map(function (x) { return x.v + ' g'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qSpill() { var r = build(5, 'spill'); if (!r) return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(text(r), [g(r.pc) + '%'].concat(wr.map(function (x) { return x.v + '%'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  var FACTS = [['Percent yield is…', ['actual yield ÷ theoretical yield × 100', 'theoretical yield ÷ actual yield × 100', 'actual yield − theoretical yield', 'grams lost ÷ 100'], 'Actual over theoretical, times 100.'], ['The theoretical yield is…', ['the most product the equation says you can make', 'what you actually collect', 'the percent lost', 'always 100 g'], 'It comes from the limiting reactant and the mole ratio.'], ['Why is the actual yield usually less than the theoretical yield?', ['Product is lost, reactions are incomplete, and side reactions happen', 'The equation is always wrong', 'Atoms disappear', 'Scales are broken'], 'Real labs lose some product.'], ['A percent yield of 130% most likely means…', ['the product was wet or impure', 'a great reaction', 'atoms were created', 'the equation is wrong'], 'You cannot make more than the equation allows.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about actual versus theoretical.', 'Think about actual versus theoretical.', 'Think about actual versus theoretical.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qPct, qPct, qAct, qSpill, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_YIELD = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🏭 ' + text(r) + '</div>' + (r.card === 'spill' ? '<div class="cpsm" style="text-align:center;margin:4px 0">💧 Spill card: use the grams that are left.</div>' : r.card === 'two' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🔁 Second-run card: add the grams from both runs before you divide.</div>' : r.card === 'over' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🤨 Suspicious-report card: can a clean product really weigh more than the equation allows?</div>' : ''); }
    function gauge(r, show) {
      var still = api.calm(), W = 520, full = Math.max(r.T, r.A), tw = W * r.T / full, aw = W * Math.min(r.A, full) / full, s = '<svg viewBox="0 0 600 150" role="img" aria-label="Gauge of actual yield against theoretical yield" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      s += '<rect x="40" y="40" width="' + tw.toFixed(1) + '" height="46" rx="8" fill="#243055" stroke="#fde047" stroke-dasharray="5 4"/><text x="40" y="30" font-size="13" fill="#fde047">theoretical ' + g(r.T) + ' g</text>';
      if (show) { s += '<rect x="40" y="40" width="' + aw.toFixed(1) + '" height="46" rx="8" fill="' + (r.A > r.T ? '#f59e0b' : '#22c55e') + '"' + (still ? '/>' : '><animate attributeName="width" from="0" to="' + aw.toFixed(1) + '" dur=".9s" fill="freeze"/></rect>'); if (r.A < r.T) s += '<rect x="' + (40 + aw).toFixed(1) + '" y="40" width="' + (tw - aw).toFixed(1) + '" height="46" fill="#ef4444" opacity=".55"/>'; s += '<text x="46" y="70" font-size="16" font-weight="800" fill="#0b1020">actual ' + g(r.A) + ' g</text><text x="40" y="120" font-size="16" font-weight="800" fill="#86efac">' + g(r.pc) + '% yield</text>' + (r.A < r.T ? '<text x="' + (560) + '" y="120" text-anchor="end" font-size="14" fill="#fca5a5">lost ' + g(r.lost) + ' g</text>' : '<text x="560" y="120" text-anchor="end" font-size="14" fill="#fcd34d">over the line!</text>'); }
      else s += '<text x="300" y="125" text-anchor="middle" font-size="14" fill="#6b7299">Where does the actual yield land?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.py, res = (G.py || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', ' + o.b + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { pyield: {
      title: 'Percent Yield Factory', icon: '🏭', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 10 (theoretical, actual, and percent yield), fresh every game.',
      blurb: 'A factory makes less than the equation promises. Find the percent yield, or the grams actually made.',
      soloNote: 'Percent yield = actual ÷ theoretical × 100.',
      how: ['Every round: a factory with a THEORETICAL yield (the most the equation allows) and an ACTUAL yield. Vote the percent yield (or the actual grams from a given percent) and a second answer: the grams lost.', 'Main answer pays 60, second answer 20, plus up to 20 for right answers.', '💧 A spill card: use what is left. 🔁 A second-run card: vote the COMBINED percent yield. 🤨 A suspicious-report card: the yield is over 100%, so vote what it must mean.'],
      solo: ['Every round: a factory with a THEORETICAL yield and an ACTUAL yield. Pick the percent yield (or the actual grams) and the grams lost.', 'Main answer 60, second answer 20, plus 20 for a right answer.', '💧 Spill: use what is left. 🔁 Second run: combine both runs. 🤨 Over 100%: pick what it means.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.py = r; },
      rows: function (q) { var r = q.py; if (!r) return []; var a = r.kind === 'pct' ? { key: 'a', title: '🏭 Percent yield', def: r.o1[2].v, opts: r.o1.map(function (x) { return [x.v, x.v + '%']; }) } : { key: 'a', title: '🏭 Actual grams made', def: r.o1[2].v, opts: r.o1.map(function (x) { return [x.v, x.v + ' g']; }) };
        var b = r.card === 'over' ? { key: 'b', title: '🤨 What does it probably mean?', def: r.o2[0].v, opts: r.o2.map(function (x) { return [x.v, r.o2t[x.v]]; }) } : { key: 'b', title: '💧 Grams lost', def: r.o2[2].v, opts: r.o2.map(function (x) { return [x.v, x.v + ' g']; }) }; return [a, b]; },
      pubx: function (q, it) { var r = it.py; q.py = { T: r.T, A: r.A, pc: r.pc, T1: r.T1, T2: r.T2, A1: r.A1, A2: r.A2, A0: r.A0, sp: r.sp, kind: r.kind, card: r.card, prod: r.prod, lost: r.lost, o1: r.o1.map(function (x) { return { v: x.v }; }), o2: r.o2.map(function (x) { return { v: x.v }; }), o2t: r.o2t }; },
      pad: function (q) { return q.py ? card(q.py) : ''; },
      score: function (G, it, st) {
        var r = it.py; G.py = G.py || {};
        if (!G.py[r.id]) G.py[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.o1[2].v)), b = String(api.vote(s, 'b', r.card === 'over' ? r.o2[0].v : r.o2[2].v)), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 60 : 0) + (ok2 ? 20 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.py[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.py, show = ph === 'show'; return card(r) + gauge(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
