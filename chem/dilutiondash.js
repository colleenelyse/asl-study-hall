/* 🧃 Dilution Dash (2026-12-16): idea 6 on dev/chem-game-ideas-2026-12-16.html, a Unit 9 molarity-and-dilution game for the class pack + solo.
   - Two kinds of round. 🧃 DILUTE: a stock solution (say 6.0 M) and a drink you must make (say 500 mL at 1.5 M). Teams vote how many mL of STOCK and how many mL of WATER to pour (M₁V₁ = M₂V₂).
     🧂 MAKE: grams of solute in a volume of water. Teams vote the MOLES and the MOLARITY (M = mol ÷ L).
   - Reveal: the pitcher fills with stock, then water to the line, and the color fades to the new concentration.
   - Scoring: DILUTE: stock 50, water 30. MAKE: moles 40, molarity 40. Plus up to 20 for answers (hot-day rounds: 40 stock, 20 water, 20 new concentration).
   - Chance: ☀️ a hot-day card (dilute rounds): some water evaporates after the pour, so the concentration goes up. Teams vote the new molarity. 👯 a second-batch card: twice the volume at the same concentration.
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var C = window.Chem;
  var SOL = [['NaCl', 58.5], ['KCl', 74.5], ['NaOH', 40], ['CaCl₂', 111], ['glucose (C₆H₁₂O₆)', 180], ['NaNO₃', 85]];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '9' } : null; }
  function g(x) { var r = Math.round(x * 100) / 100; return String(r % 1 === 0 ? r : r.toFixed(2).replace(/0$/, '')); }
  function optsFrom(right, cands, fill) { var c = [{ v: g(right), w: '', n: right }], seen = {}; seen[g(right)] = 1; cands.forEach(function (x) { var v = g(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } }); var k = 0; while (c.length < 5 && k++ < 40) { var f = right * pick([0.5, 0.75, 1.25, 1.5, 2, 3]), v2 = g(f); if (!seen[v2] && f > 0) { seen[v2] = 1; c.push({ v: v2, w: fill, n: f }); } } if (c.length < 5) return null; return c.sort(function (a, b) { return a.n - b.n; }); }
  function build(i, force) {
    var make = force === 'make' ? true : force === 'dilute' ? false : Math.random() < 0.3, card0 = i > 0 ? pick([null, null, 'hot', 'hot', 'double']) : null;
    for (var t = 0; t < 600; t++) {
      if (make) {
        var s = pick(SOL), mol = pick([0.25, 0.5, 1, 1.5, 2, 3]), V = pick([0.25, 0.5, 1, 2]), M = mol / V, gr = mol * s[1]; if (M > 8) continue;
        var nO = optsFrom(mol, [[gr, 'That is the grams. Divide by the molar mass to get moles.'], [gr / s[1] * 2, 'Check the division: moles = grams ÷ molar mass.'], [mol * V, 'Check the division: moles = grams ÷ molar mass.']], 'Divide the grams by the molar mass (' + s[1] + ' g/mol).');
        var mO = optsFrom(M, [[mol * V, 'Molarity is moles DIVIDED BY liters, not multiplied.'], [mol / (V * 1000), 'The volume must be in liters (it already is). Do not divide by 1000 again.'], [gr / V, 'That is grams per liter. Use MOLES per liter.'], [V / mol, 'That is upside down: M = mol ÷ L.']], 'Molarity = moles ÷ liters.');
        if (!nO || !mO) continue; return { id: i + '-' + Math.random().toString(36).slice(2, 7), make: true, s: s, gr: gr, V: V, mol: mol, M: M, nO: nO, mO: mO, card: null };
      }
      var M1 = pick([2, 3, 4, 6, 8, 10, 12]), M2 = pick([0.5, 1, 1.5, 2, 2.5, 3, 4]), V2 = pick([100, 200, 250, 300, 400, 500, 600, 1000]), card = card0; if (M2 >= M1) continue;
      if (card === 'double') V2 = V2 * 2; var V1 = M2 * V2 / M1; if (!(Math.abs(V1 - Math.round(V1)) < 1e-9) || V1 < 5 || V1 >= V2 - 10) continue;
      var water = V2 - V1, e = 0, Mh = 0; if (card === 'hot') { e = V2 * pick([0.2, 0.25, 0.5]); if (e !== Math.round(e)) continue; Mh = M2 * V2 / (V2 - e); if (Math.abs(Mh * 100 - Math.round(Mh * 100)) > 1e-6) continue; }
      var sO = optsFrom(V1, [[V2 - V1, 'That is the WATER, not the stock. The stock is the small part.'], [M1 * V2 / M2, 'That flipped the ratio: V₁ = M₂V₂ ÷ M₁.'], [M2 * V2, 'You forgot to divide by M₁.'], [V2 * M2 / M1 / 2, 'Check the arithmetic: V₁ = M₂ × V₂ ÷ M₁.']], 'Use M₁V₁ = M₂V₂.');
      var wO = optsFrom(water, [[V1, 'That is the STOCK volume. Water = total volume − stock.'], [V2, 'That is the TOTAL volume. Subtract the stock you already poured.'], [V2 + V1, 'Water = total − stock.']], 'Water = total volume − stock volume.');
      var hO = card === 'hot' ? optsFrom(Mh, [[M2, 'That is the concentration before the water evaporated. Evaporation leaves the same solute in LESS volume, so it goes up.'], [M2 * (V2 - e) / V2, 'It should go UP, not down: the same solute is in less liquid.'], [M2 + e / V2, 'Use M₂ × V₂ = new M × (V₂ − evaporated).']], 'Same moles of solute, smaller volume.') : null;
      if (!sO || !wO || (card === 'hot' && !hO)) continue; return { id: i + '-' + Math.random().toString(36).slice(2, 7), make: false, M1: M1, M2: M2, V2: V2, V1: V1, water: water, e: e, Mh: Mh, sO: sO, wO: wO, hO: hO, card: card };
    }
    return null;
  }
  function text(r) { return r.make ? 'Dissolve <b>' + g(r.gr) + ' g of ' + r.s[0] + '</b> (molar mass ' + r.s[1] + ' g/mol) in water to make <b>' + g(r.V) + ' L</b> of solution.' : 'You have a <b>' + g(r.M1) + ' M</b> stock solution. Make <b>' + g(r.V2) + ' mL</b> at <b>' + g(r.M2) + ' M</b>.'; }
  function why(r) { return r.make ? 'Moles = ' + g(r.gr) + ' ÷ ' + r.s[1] + ' = <b>' + g(r.mol) + ' mol</b>. Molarity = ' + g(r.mol) + ' mol ÷ ' + g(r.V) + ' L = <b>' + g(r.M) + ' M</b>.' : 'M₁V₁ = M₂V₂: ' + g(r.M1) + ' × V₁ = ' + g(r.M2) + ' × ' + g(r.V2) + ', so V₁ = <b>' + g(r.V1) + ' mL</b> of stock. Water = ' + g(r.V2) + ' − ' + g(r.V1) + ' = <b>' + g(r.water) + ' mL</b>.' + (r.card === 'hot' ? ' ☀️ Then ' + r.e + ' mL evaporates: ' + g(r.M2) + ' × ' + g(r.V2) + ' ÷ ' + g(r.V2 - r.e) + ' = <b>' + g(r.Mh) + ' M</b> (more concentrated).' : ''); }

  function qStock() { var r = build(5, 'dilute'); if (!r || r.card === 'hot') return null; var wr = r.sO.filter(function (x) { return x.v !== g(r.V1); }); return item(text(r) + ' How many mL of <b>stock</b> do you need?', [g(r.V1) + ' mL'].concat(wr.map(function (x) { return x.v + ' mL'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qWater() { var r = build(5, 'dilute'); if (!r || r.card === 'hot') return null; var wr = r.wO.filter(function (x) { return x.v !== g(r.water); }); return item(text(r) + ' How many mL of <b>water</b> do you add?', [g(r.water) + ' mL'].concat(wr.map(function (x) { return x.v + ' mL'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qMol() { var r = build(5, 'make'); if (!r) return null; var wr = r.mO.filter(function (x) { return x.v !== g(r.M); }); return item(text(r) + ' What is the <b>molarity</b>?', [g(r.M) + ' M'].concat(wr.map(function (x) { return x.v + ' M'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  var FACTS = [['What does molarity measure?', ['moles of solute per liter of solution', 'grams of solute per liter of water', 'moles of solvent per liter', 'liters of solution per mole'], 'M = mol ÷ L.'], ['When you dilute a solution by adding water, the number of moles of solute…', ['stays the same', 'goes up', 'goes down', 'doubles'], 'Only the volume changes, which is why M₁V₁ = M₂V₂ works.'], ['Diluting a solution makes its molarity…', ['smaller', 'larger', 'the same', 'zero'], 'The same moles are spread through more volume.'], ['In M₁V₁ = M₂V₂, V₂ is…', ['the TOTAL final volume', 'the volume of water added', 'the volume of stock', 'the volume of solute'], 'V₂ is stock plus water.'], ['If water evaporates from a solution, its molarity…', ['goes up', 'goes down', 'stays the same', 'goes to zero'], 'The same solute is now in a smaller volume.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about moles and volume.', 'Think about moles and volume.', 'Think about moles and volume.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qStock, qWater, qMol, qMol, fact].forEach(function (m) { var x = null; for (var t = 0; t < 12 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_DILUTE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🧃 ' + text(r) + (r.make ? ' How many moles, and what is the molarity?' : ' How many mL of stock and how many mL of water?') + '</div>' + (r.card === 'hot' ? '<div class="cpsm" style="text-align:center;margin:4px 0">☀️ Hot-day card: <b>' + r.e + ' mL</b> of water evaporates after you pour. Also vote the new molarity.</div>' : r.card === 'double' ? '<div class="cpsm" style="text-align:center;margin:4px 0">👯 Second-batch card: this is a double batch (twice the volume).</div>' : ''); }
    function pitcher(r, show) {
      var still = api.calm(), full = r.make ? r.V * 1000 : r.V2, stockH = show ? (r.make ? 0 : 150 * r.V1 / full) : 0, totH = show ? 150 : 0, col = function (m) { var a = Math.min(0.95, 0.15 + m / 14); return 'rgba(236,72,153,' + a.toFixed(2) + ')'; };
      var s = '<svg viewBox="0 0 600 230" role="img" aria-label="Pitcher filling with stock and water" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      s += '<path d="M230 30 V190 Q230 205 245 205 H345 Q360 205 360 190 V30" fill="none" stroke="#cbd5e1" stroke-width="4"/><line x1="226" y1="55" x2="364" y2="55" stroke="#fde047" stroke-dasharray="5 4"/><text x="372" y="59" font-size="13" fill="#fde047">' + (r.make ? g(r.V) + ' L line' : g(r.V2) + ' mL line') + '</text>';
      if (show) { var M = r.make ? r.M : (r.card === 'hot' ? r.Mh : r.M2), finalH = r.card === 'hot' ? 150 * (r.V2 - r.e) / r.V2 : 150;
        if (r.make) s += '<rect x="233" y="' + (205 - 150) + '" width="124" height="150" fill="' + col(M) + '"' + (still ? '/>' : ' opacity="0"><set attributeName="opacity" to="1" begin=".3s" fill="freeze"/></rect>');
        else { s += '<rect x="233" y="' + (205 - 150) + '" width="124" height="150" fill="' + col(r.M2) + '"' + (still ? '/>' : ' opacity="0"><set attributeName="opacity" to="1" begin="1.2s" fill="freeze"/></rect>') + '<rect x="233" y="' + (205 - stockH) + '" width="124" height="' + stockH + '" fill="' + col(r.M1) + '"' + (still ? '/>' : '><animate attributeName="height" from="0" to="' + stockH.toFixed(1) + '" dur=".8s" fill="freeze"/><animate attributeName="y" from="205" to="' + (205 - stockH).toFixed(1) + '" dur=".8s" fill="freeze"/></rect>');
          if (r.card === 'hot') s += '<rect x="233" y="' + (205 - 150) + '" width="124" height="' + (150 - finalH).toFixed(1) + '" fill="#151830"/><rect x="233" y="' + (205 - finalH) + '" width="124" height="' + finalH.toFixed(1) + '" fill="' + col(r.Mh) + '"/><text x="295" y="' + (205 - finalH - 6) + '" text-anchor="middle" font-size="22">☀️</text>'; }
        s += '<text x="110" y="100" text-anchor="middle" font-size="14" fill="#e2e8f0">' + (r.make ? 'solute: ' + g(r.gr) + ' g' : 'stock: ' + g(r.V1) + ' mL (' + g(r.M1) + ' M)') + '</text>' + (r.make ? '' : '<text x="110" y="124" text-anchor="middle" font-size="14" fill="#7dd3fc">+ water: ' + g(r.water) + ' mL</text>') + '<text x="110" y="156" text-anchor="middle" font-size="16" font-weight="800" fill="#86efac">' + g(M) + ' M</text>';
      } else s += '<text x="295" y="140" text-anchor="middle" font-size="40" fill="#6b7299">?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.dd, res = (G.dd || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', ' + o.b + (o.ok2 ? ' ✅' : ' ❌') + (r.card === 'hot' ? ', ' + o.c + (o.ok3 ? ' ✅' : ' ❌') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { dilute: {
      title: 'Dilution Dash', icon: '🧃', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 9 (molarity, moles from grams, dilution with M₁V₁ = M₂V₂), fresh every game.',
      blurb: 'Pour stock and water into the pitcher to hit the right concentration, or find a molarity from grams and liters.',
      soloNote: 'Dilution: M₁V₁ = M₂V₂, then water = total − stock. Molarity: M = mol ÷ L.',
      how: ['Every round is one of two kinds. 🧃 DILUTE: a stock solution and the drink you must make. Vote how many mL of STOCK and how many mL of WATER (M₁V₁ = M₂V₂, then water = total − stock). 🧂 MAKE: grams of solute and liters of solution. Vote the MOLES and the MOLARITY.',
        'Dilute: stock 50, water 30. Make: moles 40, molarity 40. Plus up to 20 for right answers.', '☀️ A hot-day card: some water evaporates, so also vote the new (higher) molarity (stock 40, water 20, new molarity 20). 👯 A second-batch card: a double volume.'],
      solo: ['Every round is one of two kinds. 🧃 DILUTE: pick the mL of STOCK and mL of WATER (M₁V₁ = M₂V₂). 🧂 MAKE: pick the MOLES and the MOLARITY from grams and liters.', 'Dilute: stock 50, water 30. Make: moles 40, molarity 40. Plus 20 for a right answer.', '☀️ Hot day: also pick the new molarity. 👯 Second batch: double volume.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.dd = r; },
      rows: function (q) { var r = q.dd; if (!r) return []; if (r.make) return [{ key: 'a', title: '🧂 Moles of solute', def: r.nO[2].v, opts: r.nO.map(function (x) { return [x.v, x.v + ' mol']; }) }, { key: 'b', title: '🧃 Molarity', def: r.mO[2].v, opts: r.mO.map(function (x) { return [x.v, x.v + ' M']; }) }];
        var rows = [{ key: 'a', title: '🧃 mL of STOCK', def: r.sO[2].v, opts: r.sO.map(function (x) { return [x.v, x.v + ' mL']; }) }, { key: 'b', title: '💧 mL of WATER', def: r.wO[2].v, opts: r.wO.map(function (x) { return [x.v, x.v + ' mL']; }) }]; if (r.card === 'hot') rows.push({ key: 'c', title: '☀️ New molarity after evaporation', def: r.hO[2].v, opts: r.hO.map(function (x) { return [x.v, x.v + ' M']; }) }); return rows; },
      pubx: function (q, it) { var r = it.dd; q.dd = { make: r.make, s: r.s, gr: r.gr, V: r.V, M1: r.M1, M2: r.M2, V2: r.V2, e: r.e, card: r.card, nO: r.nO && r.nO.map(function (x) { return { v: x.v }; }), mO: r.mO && r.mO.map(function (x) { return { v: x.v }; }), sO: r.sO && r.sO.map(function (x) { return { v: x.v }; }), wO: r.wO && r.wO.map(function (x) { return { v: x.v }; }), hO: r.hO && r.hO.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.dd ? card(q.dd) : ''; },
      score: function (G, it, st) {
        var r = it.dd; G.dd = G.dd || {};
        if (!G.dd[r.id]) G.dd[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var A = r.make ? r.nO : r.sO, B = r.make ? r.mO : r.wO, a = String(api.vote(s, 'a', A[2].v)), b = String(api.vote(s, 'b', B[2].v)), c = r.card === 'hot' ? String(api.vote(s, 'c', r.hO[2].v)) : '',
            ok1 = a === g(r.make ? r.mol : r.V1), ok2 = b === g(r.make ? r.M : r.water), ok3 = r.card === 'hot' ? c === g(r.Mh) : false, w1 = r.make ? 40 : r.card === 'hot' ? 40 : 50, w2 = r.make ? 40 : r.card === 'hot' ? 20 : 30, w3 = r.card === 'hot' ? 20 : 0;
          return { a: a, b: b, c: c, ok1: ok1, ok2: ok2, ok3: ok3, pts: (ok1 ? w1 : 0) + (ok2 ? w2 : 0) + (ok3 ? w3 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.dd[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 && (r.card !== 'hot' || o.ok3) ? ' ✅' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.dd, show = ph === 'show'; return card(r) + pitcher(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
