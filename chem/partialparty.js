/* 🎉 Partial Pressure Party (2026-12-16): idea 2 on dev/chem-game-ideas-2026-12-16e.html, a Unit 1 Dalton's law game for the class pack + solo.
   - Every round: several gases share a sealed tank. Teams vote the TOTAL pressure and the percent of the mixture that is one gas (partial pressure ÷ total).
   - Reveal: the tank's dots (one color per gas) and a stacked bar with each gas's partial pressure.
   - Scoring: first answer 50, percent 30, plus up to 20 for answers.
   - Chance: 🔍 a mystery-gas card (the total is given, one gas's pressure is hidden, so work backward). 💧 a gas-over-water card (subtract the water vapor pressure first).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var GAS = [['N₂', '#38bdf8'], ['O₂', '#f87171'], ['CO₂', '#94a3b8'], ['He', '#fbbf24'], ['Ar', '#a78bfa'], ['H₂', '#34d399'], ['Ne', '#f472b6']];
  var COMP = [[50, 30, 20], [60, 25, 15], [40, 40, 20], [70, 20, 10], [45, 35, 20], [50, 25, 25], [60, 30, 10], [75, 25], [60, 40], [80, 20], [50, 50], [30, 30, 40]];
  var TOT = [40, 50, 80, 100, 120, 150, 200], VP = [[20, 2.3], [25, 3.2], [30, 4.2]];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '1' } : null; }
  function g(x) { return String(Math.round(x * 100) / 100); }
  function opts(right, cands) { var c = [{ v: g(right), w: '', n: right }], seen = {}; seen[g(right)] = 1; cands.forEach(function (x) { var v = g(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } }); var k = 0; while (c.length < 5 && k++ < 80) { var f = right * pick([0.5, 0.75, 1.25, 1.5, 2, 3]), v2 = g(f); if (!seen[v2] && f > 0) { seen[v2] = 1; c.push({ v: v2, w: 'Check the setup.', n: f }); } } return c.length === 5 ? c.sort(function (a, b) { return a.n - b.n; }) : null; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'mystery', 'water']) : null) : force;
    for (var t = 0; t < 400; t++) {
      var id = i + '-' + Math.random().toString(36).slice(2, 7), r, o1, o2;
      if (card === 'water') {
        var v = pick(VP), gs = pick(GAS), dry = 100 - v[1];
        o1 = opts(dry, [[100, 'Subtract the water vapor pressure from the total.'], [100 + v[1], 'Subtract the water vapor, do not add it.'], [v[1], 'That is the water vapor, not the dry gas.']]);
        o2 = opts(v[1], [[dry, 'That is the percent that is dry gas.'], [100 - dry * 0 - v[1] * 2, 'Percent = vapor pressure ÷ total × 100.'], [v[1] * 10, 'Percent = vapor pressure ÷ total × 100.']]);
        if (!o1 || !o2) continue; return { id: id, card: card, gs: gs, tc: v[0], vp: v[1], T: 100, dry: dry, o1: o1, o2: o2, ans1: g(dry), ans2: g(v[1]) };
      }
      var T = pick(TOT), comp = pick(COMP), gases = shuffle(GAS).slice(0, comp.length).map(function (x, k) { return { s: x[0], col: x[1], pct: comp[k], p: T * comp[k] / 100 }; }), x = Math.floor(Math.random() * gases.length), mi = card === 'mystery' ? x : -1;
      if (card === 'mystery' && gases.length < 3) continue;
      var known = gases.filter(function (y, k) { return k !== mi; }), ksum = known.reduce(function (a, y) { return a + y.p; }, 0);
      if (card === 'mystery') { var m = gases[mi]; o1 = opts(m.p, [[T + ksum, 'Subtract the known pressures from the total.'], [ksum, 'That is the known gases. Total minus known = mystery.'], [T, 'That is the total.']]); o2 = opts(m.pct, [[100 - m.pct, 'That is everything else.'], [m.p, 'That is kPa. Percent = partial ÷ total × 100.']]); }
      else { o1 = opts(T, [[T - gases[x].p, 'Add ALL the partial pressures.'], [gases[x].p, 'That is one gas. Add them all.'], [ksum / gases.length, 'Dalton’s law: add, do not average.']]); o2 = opts(gases[x].pct, [[gases[x].p, 'That is kPa. Percent = partial ÷ total × 100.'], [100 - gases[x].pct, 'That is everything else.']]); }
      if (!o1 || !o2) continue;
      return { id: id, card: card, gases: gases, T: T, x: x, mi: mi, o1: o1, o2: o2, ans1: g(card === 'mystery' ? gases[mi].p : T), ans2: g(gases[x].pct) };
    }
    return null;
  }
  function txt(r) {
    if (r.card === 'water') return 'A student collects <b>' + r.gs[0] + '</b> gas over water at <b>' + r.tc + ' °C</b>. The total pressure is <b>100 kPa</b>, and water vapor at ' + r.tc + ' °C has a pressure of <b>' + r.vp + ' kPa</b>. What is the pressure of the <b>dry ' + r.gs[0] + '</b>, and what <b>percent</b> of the mixture is water vapor?';
    var parts = r.gases.map(function (y, k) { return k === r.mi ? '<b>' + y.s + '</b> (pressure not given)' : '<b>' + y.s + ' at ' + g(y.p) + ' kPa</b>'; }).join(', ');
    if (r.card === 'mystery') return 'A sealed tank has a total pressure of <b>' + g(r.T) + ' kPa</b>. It holds ' + parts + '. What is the <b>partial pressure of ' + r.gases[r.mi].s + '</b>, and what <b>percent</b> of the mixture is it?';
    return 'A sealed tank holds ' + parts + '. What is the <b>total pressure</b>, and what <b>percent</b> of the mixture is <b>' + r.gases[r.x].s + '</b>?';
  }
  function why(r) {
    if (r.card === 'water') return 'Dalton’s law: total = dry gas + water vapor, so ' + r.T + ' − ' + r.vp + ' = <b>' + g(r.dry) + ' kPa</b> of dry ' + r.gs[0] + '. Water vapor is ' + r.vp + ' ÷ 100 × 100 = <b>' + g(r.vp) + '%</b>.';
    var sum = r.gases.map(function (y) { return g(y.p); }).join(' + '), X = r.gases[r.x];
    if (r.card === 'mystery') { var m = r.gases[r.mi]; return 'Total = sum of the partial pressures, so the mystery gas is ' + g(r.T) + ' − ' + r.gases.filter(function (y, k) { return k !== r.mi; }).map(function (y) { return g(y.p); }).join(' − ') + ' = <b>' + g(m.p) + ' kPa</b>. Percent = ' + g(m.p) + ' ÷ ' + g(r.T) + ' × 100 = <b>' + g(m.pct) + '%</b>.'; }
    return 'Dalton’s law: total = ' + sum + ' = <b>' + g(r.T) + ' kPa</b>. ' + X.s + ' is ' + g(X.p) + ' ÷ ' + g(r.T) + ' × 100 = <b>' + g(X.pct) + '%</b>.';
  }
  function qTotal() { var r = build(5, null); if (!r) return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(txt(r).replace(/, and what.*$/, '?'), [r.ans1 + ' kPa'].concat(wr.map(function (x) { return x.v + ' kPa'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qPct() { var r = build(5, null); if (!r) return null; var wr = r.o2.filter(function (x) { return x.v !== r.ans2; }); return item(txt(r).replace(/What is the <b>total pressure<\/b>, and what/, 'What').replace(/<b>percent<\/b>/, '<b>percent</b>'), [r.ans2 + '%'].concat(wr.map(function (x) { return x.v + '%'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qDry() { var r = build(5, 'water'); if (!r) return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(txt(r).replace(/, and what.*$/, '?'), [r.ans1 + ' kPa'].concat(wr.map(function (x) { return x.v + ' kPa'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  var FACTS = [['Dalton’s law says the total pressure of a gas mixture is…', ['the sum of the partial pressures', 'the average of the partial pressures', 'the largest partial pressure', 'the smallest partial pressure'], 'Add the partial pressures.'], ['A partial pressure is…', ['the pressure one gas would make by itself in the container', 'the pressure of the whole mixture', 'half the total pressure', 'the pressure of the container walls'], 'Each gas pushes as if it were alone.'], ['A gas collected over water is mixed with…', ['water vapor', 'carbon dioxide', 'hydrogen', 'liquid water only'], 'Subtract the water vapor pressure to get the dry gas.'], ['In a mixture, the gas with the most moles has the…', ['largest partial pressure', 'smallest partial pressure', 'same pressure as every other gas', 'zero pressure'], 'More moles means a bigger share of the pressure.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about Dalton’s law.', 'Think about Dalton’s law.', 'Think about Dalton’s law.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qTotal, qTotal, qPct, qDry, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_PARTIAL = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🎉 ' + txt(r) + '</div>' + (r.card === 'mystery' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🔍 Mystery-gas card: total minus the known gases.</div>' : r.card === 'water' ? '<div class="cpsm" style="text-align:center;margin:4px 0">💧 Gas-over-water card: subtract the water vapor pressure first.</div>' : ''); }
    function pic(r, show) {
      var list = r.card === 'water' ? [{ s: r.gs[0], col: '#34d399', pct: 100 - r.vp, p: r.dry }, { s: 'H₂O vapor', col: '#bae6fd', pct: r.vp, p: r.vp }] : r.gases, miss = r.card === 'mystery' && !show ? r.mi : -1, h = 0, k, j, s = '<svg viewBox="0 0 600 240" role="img" aria-label="Tank of mixed gases" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830"><rect x="20" y="20" width="290" height="200" rx="10" fill="none" stroke="#cbd5e1" stroke-width="4"/>', slots = [], cols = [];
      for (k = 0; k < r.id.length; k++) h = (h * 31 + r.id.charCodeAt(k)) % 9973;
      list.forEach(function (y, ix) { var n = Math.max(r.card === 'water' && ix === 1 ? 1 : 0, Math.round(40 * y.pct / 100)); for (j = 0; j < n; j++) cols.push(ix); }); while (cols.length > 40) cols.pop(); while (cols.length < 40) cols.push(0);
      for (k = 0; k < 40; k++) { h = (h * 1103 + 12345) % 100003; var ix = cols[k]; if (ix === miss) continue; s += '<circle cx="' + (40 + (k % 8) * 33 + (h % 11)) + '" cy="' + (40 + Math.floor(k / 8) * 36 + ((h >> 4) % 11)) + '" r="7" fill="' + list[ix].col + '"/>'; }
      list.forEach(function (y, ix) { var yy = 40 + ix * 26; s += '<circle cx="345" cy="' + yy + '" r="7" fill="' + y.col + '"/><text x="360" y="' + (yy + 5) + '" font-size="15" font-weight="800" fill="#e2e8f0">' + y.s + (show ? ' ' + g(y.p) + ' kPa' : (r.card === 'water' && ix === 1 ? ' ' + r.vp + ' kPa' : r.card === 'mystery' && ix === r.mi ? ' ?' : r.card === 'water' ? ' ?' : ' ' + g(y.p) + ' kPa')) + '</text>'; });
      if (show) { var x0 = 335, W = 240; list.forEach(function (y) { var w = W * y.pct / 100; s += '<rect x="' + x0.toFixed(1) + '" y="170" width="' + w.toFixed(1) + '" height="26" fill="' + y.col + '"/>'; x0 += w; }); s += '<text x="335" y="214" font-size="13" fill="#cbd5e1">share of the mixture</text>'; }
      s += '<text x="165" y="236" text-anchor="middle" font-size="14" font-weight="800" fill="' + (show ? '#86efac' : '#a4aaca') + '">' + (show ? 'total ' + g(r.T) + ' kPa' : 'total ' + (r.card === 'mystery' ? g(r.T) + ' kPa' : r.card === 'water' ? '100 kPa' : '?')) + '</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.pp, res = (G.pp || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + ' kPa' + (o.ok1 ? ' ✅' : ' ❌') + ', ' + o.b + '%' + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { partial: {
      title: 'Partial Pressure Party', icon: '🎉', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 1 (Dalton’s law, partial pressure, gas mixtures, gas over water), fresh every game.',
      blurb: 'Several gases share one tank. Find the total pressure and each gas’s share.',
      soloNote: 'Total pressure = the sum of the partial pressures. Percent of a gas = its partial pressure ÷ the total × 100.',
      how: ['Every round: a sealed tank with a few gases. Vote the TOTAL pressure (or the missing pressure) and the percent of the mixture that is one gas.', 'First answer 50, percent 30, plus up to 20 for right answers.', '🔍 A mystery-gas card: the total is given, one gas is hidden. 💧 A gas-over-water card: subtract the water vapor first.'],
      solo: ['Every round: a tank of gases. Pick the total (or the missing pressure) and the percent.', 'First answer 50, percent 30, plus 20 for a right answer.', '🔍 Mystery gas: total minus the known gases. 💧 Over water: subtract the vapor.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 40 && !r; t++) r = build(i); it.pp = r; },
      rows: function (q) { var r = q.pp; if (!r) return []; var xn = r.card === 'water' ? 'water vapor' : r.card === 'mystery' ? 'the mystery gas' : r.gases[r.x].s; return [{ key: 'a', title: r.card === 'mystery' ? '🔍 Mystery gas pressure' : r.card === 'water' ? '💧 Pressure of the dry gas' : '🎉 Total pressure', def: r.o1[2].v, opts: r.o1.map(function (x) { return [x.v, x.v + ' kPa']; }) }, { key: 'b', title: '📊 Percent that is ' + xn, def: r.o2[2].v, opts: r.o2.map(function (x) { return [x.v, x.v + '%']; }) }]; },
      pubx: function (q, it) { var r = it.pp; q.pp = { card: r.card, gs: r.gs, tc: r.tc, vp: r.vp, T: r.card === 'mystery' ? r.T : r.card === 'water' ? 100 : 0, x: r.x, mi: r.mi, gases: r.gases ? r.gases.map(function (y, k) { return { s: y.s, col: y.col, p: k === r.mi ? 0 : y.p, pct: 0 }; }) : null, o1: r.o1.map(function (x) { return { v: x.v }; }), o2: r.o2.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.pp ? card(q.pp) : ''; },
      score: function (G, it, st) {
        var r = it.pp; G.pp = G.pp || {};
        if (!G.pp[r.id]) G.pp[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.o1[2].v)), b = String(api.vote(s, 'b', r.o2[2].v)), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 50 : 0) + (ok2 ? 30 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.pp[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.pp, show = ph === 'show'; return card(r) + pic(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
