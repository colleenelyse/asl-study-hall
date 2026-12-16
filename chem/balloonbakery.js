/* 🎈 Balloon Bakery (2026-12-16): idea 1 on dev/chem-game-ideas-2026-12-16e.html, a Unit 1 molar volume game for the class pack + solo.
   - Every round: a balloon order (moles, grams, or liters of gas at STP, 22.4 L per mole). Teams vote the liters (or moles) and the number of molecules (in x10^23).
   - Reveal: the balloon swells to its size and the counter shows the molecules.
   - Scoring: first answer 50, molecules 30, plus up to 20 for answers.
   - Chance: 🌡️ a hot-day card (the gas is warmed, so use kelvin: V = n x 22.4 x T/273). 🕳️ a leaky-balloon card (a share of the gas escapes before the knot).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var GAS = [['He', 'helium', 4], ['Ne', 'neon', 20], ['N₂', 'nitrogen', 28], ['O₂', 'oxygen', 32], ['CO₂', 'carbon dioxide', 44], ['CH₄', 'methane', 16], ['H₂', 'hydrogen', 2]], NV = [0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '1' } : null; }
  function g(x) { return String(Math.round(x * 100) / 100); }
  function opts(right, cands) { var c = [{ v: g(right), w: '', n: right }], seen = {}; seen[g(right)] = 1; cands.forEach(function (x) { var v = g(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } }); var k = 0; while (c.length < 5 && k++ < 80) { var f = right * pick([0.5, 0.75, 1.25, 1.5, 2, 3]), v2 = g(f); if (!seen[v2] && f > 0) { seen[v2] = 1; c.push({ v: v2, w: 'Check each step of the setup.', n: f }); } } return c.length === 5 ? c.sort(function (a, b) { return a.n - b.n; }) : null; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'hot', 'leak']) : null) : force;
    for (var t = 0; t < 400; t++) {
      var gs = pick(GAS), n = pick(NV), form = card ? pick(['mol', 'g']) : pick(['mol', 'g', 'L']), T = card === 'hot' ? pick([273, 546]) : 0, s = card === 'leak' ? pick([0.25, 0.5]) : 0;
      var ne = n * (1 - s), fac = card === 'hot' ? (T + 273) / 273 : 1, L = ne * 22.4 * fac, M = ne * 6.022, gm = n * gs[2], L0 = n * 22.4, right1 = form === 'L' ? n : L, c1, c2;
      if (form === 'L') c1 = [[L0, 'That is the liters you were given. Divide by 22.4 to get moles.'], [n * 6.022, 'That is the molecules. Moles = liters ÷ 22.4.'], [22.4 / L0, 'That is upside down. Moles = liters ÷ 22.4.'], [L0 * 22.4, 'Divide, do not multiply: moles = liters ÷ 22.4.']];
      else { c1 = [[n / 22.4, 'Liters = moles × 22.4 (not divided).'], [22.4, 'That is the volume of just ONE mole.'], [n + 22.4, 'Multiply moles by 22.4.']]; if (form === 'g') c1.unshift([gm * 22.4, 'Change grams to moles first: moles = grams ÷ molar mass.'], [gm / 22.4, 'Grams ÷ molar mass gives moles, then × 22.4.']); if (card === 'hot') c1.unshift([n * 22.4, 'The warm gas expands. Use the temperature in kelvin.'], [n * 22.4 * T / 273, 'Change °C to kelvin first (add 273).']); if (card === 'leak') c1.unshift([n * 22.4, 'Take out the gas that leaked first.'], [n * s * 22.4, 'That is the gas that LEAKED, not what is left.']); }
      c2 = [[n * 22.4, 'Use 6.022 ×10²³ molecules per mole, not 22.4.'], [L * 6.022, 'Convert liters to moles first, then × 6.022.']]; if (form === 'g') c2.unshift([gm * 6.022, 'Change grams to moles first.']); if (form === 'L') c2.unshift([L0 * 6.022, 'Change liters to moles first.']); if (card === 'leak') c2.unshift([n * 6.022, 'Use only the gas still in the balloon.']); if (card === 'hot') c2.unshift([ne * 6.022 * fac, 'Heating does not change how many molecules there are.']);
      var o1 = opts(right1, c1), o2 = opts(M, c2); if (!o1 || !o2) continue;
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card, form: form, gs: gs, n: n, gm: gm, T: T, s: s, ne: ne, L: L, L0: L0, M: M, o1: o1, o2: o2, ans1: g(right1), ans2: g(M) };
    }
    return null;
  }
  function txt(r) {
    var G = '<b>' + r.gs[1] + ' (' + r.gs[0] + ')</b>', s;
    if (r.form === 'L') return 'A balloon holds <b>' + g(r.L0) + ' L</b> of ' + G + ' at STP (22.4 L per mole). How many <b>moles</b> is that, and how many <b>molecules</b> (in ×10²³)?';
    s = 'A balloon is filled with ' + (r.form === 'g' ? '<b>' + g(r.gm) + ' g</b> of ' + G + ' (molar mass ' + r.gs[2] + ' g/mol)' : '<b>' + g(r.n) + ' mol</b> of ' + G);
    if (r.card === 'hot') return s + ' at 1 atm and 0 °C, then it is warmed to <b>' + r.T + ' °C</b>. How many <b>liters</b> does it fill, and how many <b>molecules</b> (in ×10²³) are inside?';
    if (r.card === 'leak') return s + ' at STP, but <b>' + (r.s === 0.25 ? '¼' : '½') + '</b> of the gas leaks out before the knot is tied. For what is left, how many <b>liters</b> at STP, and how many <b>molecules</b> (in ×10²³)?';
    return s + ' at STP (22.4 L per mole). How many <b>liters</b> does it fill, and how many <b>molecules</b> (in ×10²³) are inside?';
  }
  function why(r) {
    var s = '';
    if (r.form === 'g') s += g(r.gm) + ' g ÷ ' + r.gs[2] + ' g/mol = <b>' + g(r.n) + ' mol</b>. ';
    if (r.card === 'leak') s += (r.s === 0.25 ? '¼' : '½') + ' leaks, so ' + g(r.ne) + ' mol is left. ';
    if (r.form === 'L') return g(r.L0) + ' L ÷ 22.4 L/mol = <b>' + g(r.n) + ' mol</b>. Molecules: ' + g(r.n) + ' × 6.022 ×10²³ = <b>' + g(r.M) + ' ×10²³</b>.';
    return s + g(r.ne) + ' mol × 22.4 L/mol' + (r.card === 'hot' ? ' × (' + (r.T + 273) + ' K ÷ 273 K)' : '') + ' = <b>' + g(r.L) + ' L</b>. Molecules: ' + g(r.ne) + ' × 6.022 ×10²³ = <b>' + g(r.M) + ' ×10²³</b>' + (r.card === 'hot' ? ' (warming does not change the molecule count)' : '') + '.';
  }
  function qVol() { var r = build(5, null); if (!r || r.form === 'L') return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(txt(r).replace(/ How many .*$/, ' How many liters does it fill?'), [r.ans1 + ' L'].concat(wr.map(function (x) { return x.v + ' L'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qMol() { var r = build(5, null); if (!r || r.form !== 'L') return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item('A balloon holds ' + g(r.L0) + ' L of ' + r.gs[0] + ' at STP. How many moles is that?', [r.ans1 + ' mol'].concat(wr.map(function (x) { return x.v + ' mol'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qHot() { var r = build(5, 'hot'); if (!r) return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(txt(r).replace(/ How many .*$/, ' How many liters does it fill?'), [r.ans1 + ' L'].concat(wr.map(function (x) { return x.v + ' L'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  var FACTS = [['At STP, one mole of any gas takes up…', ['22.4 L', '1 L', '6.022 L', '100 L'], 'Molar volume is 22.4 L/mol at STP.'], ['How many particles are in one mole?', ['6.022 ×10²³', '22.4', '1 ×10⁶', '6.022 ×10⁻²³'], 'Avogadro’s number.'], ['Warming a gas at constant pressure makes it…', ['expand', 'shrink', 'stay the same size', 'turn into a solid'], 'More heat means faster particles and more volume.'], ['Does heating a balloon change how many molecules are inside?', ['No, only the volume changes', 'Yes, it makes more molecules', 'Yes, it destroys molecules', 'Only for helium'], 'The count of molecules stays the same.'], ['STP stands for…', ['standard temperature and pressure', 'stable temperature and pressure', 'standard time and place', 'solid temperature phase'], '0 °C (273 K) and 1 atm.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about molar volume.', 'Think about molar volume.', 'Think about molar volume.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qVol, qVol, qMol, qHot, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_BALLOONBAKE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🎈 ' + txt(r) + '</div>' + (r.card === 'hot' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🌡️ Hot-day card: use kelvin (°C + 273).</div>' : r.card === 'leak' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🕳️ Leaky-balloon card: only the gas still inside counts.</div>' : ''); }
    function pic(r, show) {
      var big = show ? (r.form === 'L' ? r.L0 : r.L) : 22.4, R = Math.min(94, 10 + 13 * Math.cbrt(big)), cx = 300, cy = 105, h = 0, k, s;
      for (k = 0; k < r.id.length; k++) h = (h * 31 + r.id.charCodeAt(k)) % 9973;
      s = '<svg viewBox="0 0 600 240" role="img" aria-label="Balloon filled with gas" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830"><ellipse cx="' + cx + '" cy="' + cy + '" rx="' + (R * 0.85).toFixed(1) + '" ry="' + R.toFixed(1) + '" fill="#f472b6" opacity=".55" stroke="#f9a8d4" stroke-width="3"/>';
      for (k = 0; k < 26; k++) { h = (h * 1103 + 12345) % 100003; var a = (h % 628) / 100, d = ((h >> 3) % 100) / 100; s += '<circle cx="' + (cx + Math.cos(a) * d * R * 0.7).toFixed(1) + '" cy="' + (cy + Math.sin(a) * d * R * 0.8).toFixed(1) + '" r="3.5" fill="#fff" opacity=".8"/>'; }
      s += '<polygon points="' + cx + ',' + (cy + R) + ' ' + (cx - 8) + ',' + (cy + R + 12) + ' ' + (cx + 8) + ',' + (cy + R + 12) + '" fill="#f472b6"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="22" font-weight="800" fill="#0b1020">' + (show ? (r.form === 'L' ? g(r.n) + ' mol' : g(r.L) + ' L') : '?') + '</text>';
      s += '<text x="300" y="236" text-anchor="middle" font-size="14" font-weight="800" fill="' + (show ? '#86efac' : '#a4aaca') + '">' + (show ? g(r.M) + ' ×10²³ molecules of ' + r.gs[0] : r.gs[1] + ' balloon') + '</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.bb, res = (G.bb || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', ' + o.b + ' ×10²³' + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { balloonbake: {
      title: 'Balloon Bakery', icon: '🎈', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 1 (molar volume at STP, moles, particles, gas temperature), fresh every game.',
      blurb: 'Fill the balloon order. How much gas is it, and how many molecules?',
      soloNote: 'At STP one mole of gas is 22.4 L. One mole is 6.022 ×10²³ molecules. Moles = grams ÷ molar mass.',
      how: ['Every round: a balloon order in moles, grams, or liters of gas at STP. Vote the liters (or moles) and the number of molecules (in ×10²³).', 'First answer 50, molecules 30, plus up to 20 for right answers.', '🌡️ A hot-day card: the gas is warmed, so use kelvin. 🕳️ A leaky-balloon card: part of the gas escapes first.'],
      solo: ['Every round: a balloon order. Pick the liters (or moles) and the molecules (in ×10²³).', 'First answer 50, molecules 30, plus 20 for a right answer.', '🌡️ Hot day: use kelvin. 🕳️ Leaky balloon: only the gas left counts.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 40 && !r; t++) r = build(i); it.bb = r; },
      rows: function (q) { var r = q.bb; if (!r) return []; return [{ key: 'a', title: r.form === 'L' ? '🧮 Moles of gas' : '🎈 Liters of gas', def: r.o1[2].v, opts: r.o1.map(function (x) { return [x.v, x.v + (r.form === 'L' ? ' mol' : ' L')]; }) }, { key: 'b', title: '⚛️ Molecules (×10²³)', def: r.o2[2].v, opts: r.o2.map(function (x) { return [x.v, x.v + ' ×10²³']; }) }]; },
      pubx: function (q, it) { var r = it.bb; q.bb = { card: r.card, form: r.form, gs: r.gs, n: r.n, gm: r.gm, T: r.T, s: r.s, L0: r.L0, o1: r.o1.map(function (x) { return { v: x.v }; }), o2: r.o2.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.bb ? card(q.bb) : ''; },
      score: function (G, it, st) {
        var r = it.bb; G.bb = G.bb || {};
        if (!G.bb[r.id]) G.bb[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.o1[2].v)), b = String(api.vote(s, 'b', r.o2[2].v)), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 50 : 0) + (ok2 ? 30 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.bb[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.bb, show = ph === 'show'; return card(r) + pic(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
