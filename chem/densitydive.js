/* 🤿 Density Dive (2026-12-16): idea 5 on dev/chem-game-ideas-2026-12-16d.html, a Unit 5 density game for the class pack + solo.
   - Every round: an object with a mass and a volume goes into a tank. Teams vote whether it SINKS or FLOATS (it floats only if its density is LESS than the liquid's) and its DENSITY (mass ÷ volume).
   - Reveal: the object drops, floats partway up, or sinks, and the density is worked out.
   - Scoring: sink or float 50, density 30, plus up to 20 for answers.
   - Chance: 🧪 a different-liquid card (oil, saltwater, glycerin, or mercury instead of water). 🕳️ a hollow-object card (a hollow steel boat: use its TOTAL volume, so its density is low and it floats). 🥤 a layers card: a column of three liquids, and teams vote where the object settles.
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var LIQ = [['water', 1.0, '#38bdf8'], ['vegetable oil', 0.92, '#fbbf24'], ['salt water', 1.03, '#60a5fa'], ['glycerin', 1.26, '#a78bfa'], ['ethanol', 0.79, '#e5e7eb'], ['mercury', 13.6, '#94a3b8']];
  var DEN = [0.25, 0.5, 0.75, 0.9, 1.1, 1.25, 1.5, 2, 2.5, 4, 5, 8, 10];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '5' } : null; }
  function g(x) { return String(Math.round(x * 100) / 100); }
  function opts(right, cands) { var c = [{ v: g(right), w: '', n: right }], seen = {}; seen[g(right)] = 1; cands.forEach(function (x) { var v = g(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } }); var k = 0; while (c.length < 5 && k++ < 60) { var f = right * pick([0.5, 0.75, 1.25, 1.5, 2, 3]), v2 = g(f); if (!seen[v2] && f > 0) { seen[v2] = 1; c.push({ v: v2, w: 'Divide the mass by the volume.', n: f }); } } return c.length === 5 ? c.sort(function (a, b) { return a.n - b.n; }) : null; }
  var BAND = [['vegetable oil', 0.92, '#fbbf24'], ['water', 1.0, '#38bdf8'], ['glycerin', 1.26, '#a78bfa']];
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'liquid', 'hollow', 'layers']) : null) : force;
    for (var t = 0; t < 400; t++) {
      var d = pick(DEN), V = pick([10, 20, 25, 40, 50, 100]), m = d * V, liq = LIQ[0], r;
      if (Math.abs(m - Math.round(m)) > 1e-9) continue;
      if (card === 'liquid') { liq = pick(LIQ.slice(1)); if (Math.abs(d - liq[1]) < 0.12) continue; }
      if (card === 'layers') { if (BAND.some(function (b) { return Math.abs(d - b[1]) < 0.05; })) continue; }
      if (card === 'hollow') { d = pick([0.3, 0.4, 0.5, 0.6, 0.8]); V = pick([200, 250, 400, 500, 1000]); m = d * V; if (Math.abs(m - Math.round(m)) > 1e-9) continue; }
      var dens = m / V, floats = dens < liq[1], row = card === 'layers' ? (dens < 0.92 ? 'top' : dens < 1.0 ? 'oilwater' : dens < 1.26 ? 'waterglyc' : 'bottom') : (floats ? 'float' : 'sink');
      var o2 = opts(dens, [[V / m, 'That is upside down. Density = mass ÷ volume.'], [m * V, 'That multiplied. Density = mass ÷ volume.'], [m - V, 'That subtracted. Density = mass ÷ volume.'], [m, 'That is just the mass. Divide by the volume.'], [dens + 1, 'Check the division.']]); if (!o2) continue;
      r = { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card, m: m, V: V, d: dens, liq: liq, floats: floats, row: row, o2: o2, ans1: row, ans2: g(dens) }; if (card === 'hollow') r.hollow = true; return r;
    }
    return null;
  }
  function txt(r) { var o = r.hollow ? 'A hollow steel boat has a mass of <b>' + g(r.m) + ' g</b> and takes up a total volume of <b>' + g(r.V) + ' mL</b> (steel itself is about 7.9 g/mL, but the boat is hollow)' : 'An object has a mass of <b>' + g(r.m) + ' g</b> and a volume of <b>' + g(r.V) + ' mL</b>'; return r.card === 'layers' ? o + ' and is dropped into a tank with three layers: <b>oil (0.92 g/mL)</b> on top, <b>water (1.00)</b>, and <b>glycerin (1.26)</b> at the bottom. Where does it settle, and what is its density?' : o + ' and is dropped into <b>' + r.liq[0] + ' (' + g(r.liq[1]) + ' g/mL)</b>. Does it sink or float, and what is its density?'; }
  var POS = { top: 'Floats on top of the oil', oilwater: 'Settles between the oil and the water', waterglyc: 'Settles between the water and the glycerin', bottom: 'Sinks to the very bottom' };
  function why(r) { var s = 'Density = ' + g(r.m) + ' g ÷ ' + g(r.V) + ' mL = <b>' + g(r.d) + ' g/mL</b>. '; if (r.card === 'layers') return s + 'It is ' + (r.row === 'top' ? 'less dense than oil (0.92), so it floats on the oil' : r.row === 'oilwater' ? 'denser than oil (0.92) but less dense than water (1.00)' : r.row === 'waterglyc' ? 'denser than water (1.00) but less dense than glycerin (1.26)' : 'denser than glycerin (1.26), so it sinks all the way') + ': <b>' + POS[r.row] + '</b>.'; return s + 'The liquid is ' + g(r.liq[1]) + ' g/mL, so it ' + (r.floats ? '<b>floats</b> (less dense than the liquid)' : '<b>sinks</b> (denser than the liquid)') + '.'; }
  function qDen() { var r = build(5, null); if (!r) return null; var wr = r.o2.filter(function (x) { return x.v !== r.ans2; }); return item('An object has a mass of ' + g(r.m) + ' g and a volume of ' + g(r.V) + ' mL. What is its density?', [r.ans2 + ' g/mL'].concat(wr.map(function (x) { return x.v + ' g/mL'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qSink() { var r = build(5, null); if (!r) return null; return item(txt(r).replace(' Does it sink or float, and what is its density?', ' Does it sink or float?'), [r.floats ? 'It floats' : 'It sinks', r.floats ? 'It sinks' : 'It floats', 'It stays in the middle', 'It depends on its color'], ['', 'Compare the object’s density to the liquid’s.', 'Compare the object’s density to the liquid’s.', 'Color does not matter.'], why(r)); }
  function qHollow() { var r = build(5, 'hollow'); if (!r) return null; return item(txt(r).replace(' Does it sink or float, and what is its density?', ' Does it sink or float?'), ['It floats', 'It sinks', 'It stays in the middle', 'Not enough information'], ['', 'The hollow boat’s overall density is low: mass ÷ TOTAL volume.', 'Do not use the density of solid steel for a hollow boat.', 'You are given the mass and the total volume.'], why(r)); }
  var FACTS = [['Density is…', ['mass divided by volume', 'volume divided by mass', 'mass times volume', 'weight only'], 'D = m ÷ V.'], ['An object floats in a liquid if its density is…', ['less than the liquid’s', 'greater than the liquid’s', 'always the same as the liquid’s', 'unrelated to the liquid’s'], 'Less dense floats; more dense sinks.'], ['Why can a steel ship float?', ['its overall density, with all the air inside, is less than water', 'steel is lighter than water', 'the ocean pushes it up for no reason', 'ships are made of wood'], 'Hollow shapes have a low average density.'], ['Which liquid layer sits on top in a column?', ['the least dense one', 'the most dense one', 'the coldest one', 'the one poured first'], 'Less dense floats above more dense.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about density.', 'Think about density.', 'Think about density.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qDen, qDen, qSink, qHollow, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_DENSITY = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🤿 ' + txt(r) + '</div>' + (r.card === 'liquid' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🧪 Different-liquid card: compare to THIS liquid’s density.</div>' : r.card === 'hollow' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🕳️ Hollow-object card: use the total volume.</div>' : r.card === 'layers' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🥤 Layers card: the object stops where the liquid is denser than it.</div>' : ''); }
    function tank(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 240" role="img" aria-label="Tank with the object and liquid" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', side = Math.min(60, 18 + Math.sqrt(r.V) * 4), ox = 300 - side / 2, top = 30, bot = 220, oy;
      if (r.card === 'layers') { s += '<rect x="170" y="30" width="260" height="190" fill="none" stroke="#cbd5e1" stroke-width="4"/>'; BAND.forEach(function (b, k) { s += '<rect x="173" y="' + (30 + k * 63) + '" width="254" height="63" fill="' + b[2] + '" opacity=".4"/><text x="440" y="' + (66 + k * 63) + '" font-size="13" fill="#cbd5e1">' + b[0] + ' ' + b[1].toFixed(2) + '</text>'; }); oy = { top: 30 - side * 0.5, oilwater: 93 - side / 2, waterglyc: 156 - side / 2, bottom: 220 - side }[r.row]; }
      else { s += '<rect x="170" y="30" width="260" height="190" fill="none" stroke="#cbd5e1" stroke-width="4"/><rect x="173" y="70" width="254" height="147" fill="' + r.liq[2] + '" opacity=".4"/><text x="440" y="100" font-size="13" fill="#cbd5e1">' + r.liq[0] + ' ' + g(r.liq[1]) + ' g/mL</text>'; var frac = Math.min(1, r.d / r.liq[1]); oy = r.floats ? 70 - side * (1 - frac) : 220 - side; }
      if (!show) oy = 12; s += '<rect x="' + ox + '" y="' + oy.toFixed(1) + '" width="' + side + '" height="' + side + '" rx="6" fill="' + (r.hollow ? '#94a3b8' : '#f59e0b') + '"' + (show && !still ? ' ><animate attributeName="y" from="12" to="' + oy.toFixed(1) + '" dur="1.1s" fill="freeze"/></rect>' : '/>') + '<text x="' + (ox + side / 2) + '" y="' + (oy + side / 2 + 5).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#0b1020">' + g(r.m) + ' g</text>';
      s += '<text x="300" y="236" text-anchor="middle" font-size="14" font-weight="800" fill="' + (show ? '#86efac' : '#a4aaca') + '">' + (show ? 'density ' + g(r.d) + ' g/mL · ' + (r.card === 'layers' ? POS[r.row] : r.floats ? 'floats' : 'sinks') : g(r.m) + ' g in ' + g(r.V) + ' mL') + '</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.dv, res = (G.dv || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + (o.ok1 ? '✅' : '❌') + ', density ' + o.b + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { density: {
      title: 'Density Dive', icon: '🤿', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 5 (density, mass and volume, sink and float), fresh every game.',
      blurb: 'Drop an object in a tank. Work out its density, and predict whether it sinks or floats.',
      soloNote: 'Density = mass ÷ volume. Less dense than the liquid floats. More dense sinks.',
      how: ['Every round: an object with a mass and a volume goes into a tank. Vote whether it SINKS or FLOATS (it floats if its density is LESS than the liquid’s) and its DENSITY (mass ÷ volume).', 'Sink or float 50, density 30, plus up to 20 for right answers.', '🧪 A different-liquid card: oil, salt water, glycerin, ethanol, or mercury. 🕳️ A hollow-object card: use the total volume. 🥤 A layers card: vote where it settles in a three-liquid column.'],
      solo: ['Every round: an object with a mass and a volume goes into a tank. Pick SINK or FLOAT and its DENSITY (mass ÷ volume).', 'Sink or float 50, density 30, plus 20 for a right answer.', '🧪 Other liquids. 🕳️ Hollow: use total volume. 🥤 Layers: where it settles.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 40 && !r; t++) r = build(i); it.dv = r; },
      rows: function (q) { var r = q.dv; if (!r) return []; var a = r.card === 'layers' ? { key: 'a', title: '🥤 Where does it settle?', def: 'top', opts: Object.keys(POS).map(function (k) { return [k, POS[k]]; }) } : { key: 'a', title: '🤿 Sink or float?', def: 'float', opts: [['float', 'It floats'], ['sink', 'It sinks']] }; return [a, { key: 'b', title: '⚖️ Density (g/mL)', def: r.o2[2].v, opts: r.o2.map(function (x) { return [x.v, x.v + ' g/mL']; }) }]; },
      pubx: function (q, it) { var r = it.dv; q.dv = { card: r.card, m: r.m, V: r.V, liq: r.liq, hollow: r.hollow, o2: r.o2.map(function (x) { return { v: x.v }; }), d: 0, floats: false, row: 'top' }; },
      pad: function (q) { return q.dv ? card(q.dv) : ''; },
      score: function (G, it, st) {
        var r = it.dv; G.dv = G.dv || {};
        if (!G.dv[r.id]) G.dv[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.card === 'layers' ? 'top' : 'float')), b = String(api.vote(s, 'b', r.o2[2].v)), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 50 : 0) + (ok2 ? 30 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.dv[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.dv, show = ph === 'show'; return card(r) + tank(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
