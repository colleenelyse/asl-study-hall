/* 🧯 Pressure Cooker (2026-12-15): idea 1 on dev/chem-game-ideas-2026-12-15b.html, a Unit 1 gas-law game for the class pack + solo.
   - Every round: a gas in a cylinder with a piston and a pressure gauge. One thing changes (volume, temperature, or both). Teams vote the new
     pressure or volume using Boyle's, Charles's, Gay-Lussac's, or the combined gas law. Temperatures are in °C, so students must convert to kelvin.
   - Reveal: the piston, the gas particles, the flame and the gauge move to show the real answer.
   - Scoring: right = 80, plus up to 20 for answers.
   - Chance and risk: ⚠️ a valve card (some rounds). The safety valve pops about 4 times in 10. Each team picks "hold" or "vent":
     hold: if the valve holds, a right answer pays ×1.5; if it pops, the 80 is lost. Vent: a right answer always keeps 60 of the 80.
     Under half right = no ×1.5 bonus. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fmn(x) { var r = Math.round(x * 10) / 10; return (r % 1 === 0 ? String(r) : r.toFixed(1)); }
  function clean(x) { return Math.abs(x * 10 - Math.round(x * 10)) < 1e-7; }
  function K(c) { return c + 273; }
  var TC = [-23, 27, 77, 127, 177, 227, 327];

  function build() {
    for (var tr = 0; tr < 400; tr++) {
      var law = pick(['boyle', 'boyle', 'charles', 'gay', 'comb']), o = { law: law };
      if (law === 'boyle') {
        var P1 = pick([1, 2, 3, 4, 5]), V1 = pick([2, 4, 6, 8, 10, 12]), V2 = pick([1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]), P2 = P1 * V1 / V2; if (V2 === V1 || !clean(P2) || P2 > 10 || P2 < 0.5) continue;
        var askP = Math.random() < 0.6; o.T = 27; o.P1 = P1; o.V1 = V1; o.P2 = P2; o.V2 = V2; o.ask = askP ? 'P' : 'V';
        o.given = 'Temperature stays at <b>27 °C</b>. The gas starts at <b>' + P1 + ' atm</b> and <b>' + V1 + ' L</b>. ' + (askP ? 'The piston moves until the volume is <b>' + V2 + ' L</b>. What is the new pressure?' : 'The piston moves until the pressure is <b>' + fmn(P2) + ' atm</b>. What is the new volume?');
        o.ans = askP ? P2 : V2; o.unit = askP ? 'atm' : 'L'; o.T1 = 27; o.T2 = 27;
        o.d = askP ? [[P1 * V2 / V1, 'That multiplies instead of dividing. Boyle: P and V are inverse (one goes up, the other goes down).'], [P1, 'The pressure changes when the volume changes. Use P₁V₁ = P₂V₂.'], [P1 + V1 - V2, 'That adds and subtracts. Boyle’s law multiplies: P₁V₁ = P₂V₂.'], [P1 * V1 * V2, 'That multiplies all three. P₁V₁ = P₂V₂, so divide by V₂.']] : [[V1 * P2 / P1, 'That flips the ratio. V₂ = P₁V₁ ÷ P₂.'], [V1, 'The volume changes when the pressure changes. Use P₁V₁ = P₂V₂.'], [V1 + P1 - P2, 'That adds and subtracts. Boyle’s law multiplies: P₁V₁ = P₂V₂.'], [P1 * V1 * P2, 'That multiplies all three. V₂ = P₁V₁ ÷ P₂.']];
        o.why = 'Boyle’s law (constant temperature): P₁V₁ = P₂V₂. ' + P1 + ' × ' + V1 + ' = ' + (P1 * V1) + ', so ' + (askP ? 'P₂ = ' + (P1 * V1) + ' ÷ ' + V2 + ' = <b>' + fmn(P2) + ' atm</b>' : 'V₂ = ' + (P1 * V1) + ' ÷ ' + fmn(P2) + ' = <b>' + V2 + ' L</b>') + '. Squeeze the volume and the pressure goes up.';
      } else if (law === 'charles' || law === 'gay') {
        var a = pick(TC), b = pick(TC); if (a === b) continue; var base = law === 'charles' ? pick([2, 4, 5, 6, 8, 10]) : pick([1, 2, 3, 4, 5]), ans = base * K(b) / K(a);
        if (!clean(ans) || ans > (law === 'charles' ? 20 : 10) || ans < 0.5) continue; o.T1 = a; o.T2 = b;
        if (law === 'charles') { o.P1 = 1; o.P2 = 1; o.V1 = base; o.V2 = ans; o.ask = 'V'; o.unit = 'L'; o.given = 'The pressure stays at <b>1 atm</b>. The gas starts at <b>' + base + ' L</b> and <b>' + a + ' °C</b>. It is changed to <b>' + b + ' °C</b>. What is the new volume?'; }
        else { o.V1 = 4; o.V2 = 4; o.P1 = base; o.P2 = ans; o.ask = 'P'; o.unit = 'atm'; o.given = 'The piston is locked so the volume stays at <b>4 L</b>. The gas starts at <b>' + base + ' atm</b> and <b>' + a + ' °C</b>. It is changed to <b>' + b + ' °C</b>. What is the new pressure?'; }
        o.ans = ans; var lw = law === 'charles' ? ['Charles’s', 'V₁ ÷ T₁ = V₂ ÷ T₂', 'volume'] : ['Gay-Lussac’s', 'P₁ ÷ T₁ = P₂ ÷ T₂', 'pressure'];
        o.d = [[base * b / a, 'That uses °C. Gas laws need kelvin: add 273 to each temperature first.'], [base * K(a) / K(b), 'That flips the temperatures. Hotter gas means higher ' + lw[2] + ', not lower.'], [base, 'The ' + lw[2] + ' changes when the temperature changes.'], [base + (b - a) / 10, 'That adds. This law is a ratio, so multiply by T₂ ÷ T₁ (in kelvin).']];
        o.why = lw[0] + ' law: ' + lw[1] + ', with temperatures in kelvin. ' + a + ' °C = ' + K(a) + ' K and ' + b + ' °C = ' + K(b) + ' K. ' + (law === 'charles' ? 'V₂' : 'P₂') + ' = ' + base + ' × ' + K(b) + ' ÷ ' + K(a) + ' = <b>' + fmn(ans) + ' ' + o.unit + '</b>.';
      } else {
        var P1c = pick([1, 2, 3, 4]), V1c = pick([2, 4, 6, 8, 10]), a2 = pick(TC), b2 = pick(TC), P2c = pick([1, 2, 3, 4, 5, 6]); if (a2 === b2 || P1c === P2c) continue; var V2c = P1c * V1c * K(b2) / (K(a2) * P2c);
        if (!clean(V2c) || V2c > 20 || V2c < 1) continue; o.P1 = P1c; o.V1 = V1c; o.T1 = a2; o.P2 = P2c; o.T2 = b2; o.V2 = V2c; o.ask = 'V'; o.ans = V2c; o.unit = 'L';
        o.given = 'A gas starts at <b>' + P1c + ' atm</b>, <b>' + V1c + ' L</b>, and <b>' + a2 + ' °C</b>. It changes to <b>' + P2c + ' atm</b> and <b>' + b2 + ' °C</b>. What is the new volume?';
        o.d = [[V1c * K(b2) / K(a2), 'That ignores the pressure change. Use the combined law: P₁V₁ ÷ T₁ = P₂V₂ ÷ T₂.'], [P1c * V1c / P2c, 'That ignores the temperature change.'], [P1c * V1c * b2 / (a2 * P2c), 'That uses °C. Convert both temperatures to kelvin first.'], [P1c * V1c * K(a2) / (K(b2) * P2c), 'That flips the temperatures. Solve V₂ = P₁V₁T₂ ÷ (T₁P₂).']];
        o.why = 'Combined gas law: P₁V₁ ÷ T₁ = P₂V₂ ÷ T₂ (kelvin). T₁ = ' + K(a2) + ' K, T₂ = ' + K(b2) + ' K. V₂ = ' + P1c + ' × ' + V1c + ' × ' + K(b2) + ' ÷ (' + K(a2) + ' × ' + P2c + ') = <b>' + fmn(V2c) + ' L</b>.';
      }
      var opts = [{ v: fmn(o.ans), w: '' }], seen = {}; seen[fmn(o.ans)] = 1;
      o.d.forEach(function (x) { var s = fmn(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[s] && opts.length < 5) { seen[s] = 1; opts.push({ v: s, w: x[1] }); } });
      var guard = 0; while (opts.length < 5 && guard++ < 20) { var s2 = fmn(o.ans * pick([0.5, 0.75, 1.5, 2, 3])); if (!seen[s2] && +s2 > 0) { seen[s2] = 1; opts.push({ v: s2, w: 'Check which law applies and use kelvin.' }); } }
      if (opts.length < 5) continue; o.opts = opts; o.right = fmn(o.ans); return o;
    }
    return null;
  }
  function round(i) { var o = build(); o.id = i + '-' + Math.random().toString(36).slice(2, 7); o.card = i > 0 && Math.random() < 0.4; o.pop = Math.random() < 0.4; return o; }

  function qCompute() { var o = build(); if (!o) return null; var u = o.unit, c = o.opts.map(function (x) { return x.v + ' ' + u; }), w = o.opts.map(function (x) { return x.w; }); return { q: o.given.replace(/<\/?b>/g, function (m) { return m; }), c: c, a: 0, w: w, why: o.why, unit: '1' }; }
  var FACTS = [['Boyle’s law says that at constant temperature, when you squeeze a gas into half the volume, the pressure…', ['doubles', 'is cut in half', 'stays the same', 'goes to zero'], 'Pressure and volume are inverse: half the room means twice as many collisions with the wall.'],
    ['What temperature scale must you use in every gas-law calculation?', ['Kelvin', 'Celsius', 'Fahrenheit', 'Any of them'], 'Kelvin starts at absolute zero, so ratios make sense. Add 273 to °C.'],
    ['What is 25 °C in kelvin?', ['298 K', '248 K', '25 K', '-248 K'], 'K = °C + 273 = 25 + 273 = 298.'],
    ['Why does a gas push harder on its container when it is heated at constant volume?', ['The particles move faster and hit the walls harder and more often', 'The particles get bigger', 'The particles stick together', 'More particles appear'], 'Higher temperature means faster particles, so more and harder collisions: higher pressure (Gay-Lussac).'],
    ['What happens to the volume of a gas when its temperature rises at constant pressure?', ['It increases', 'It decreases', 'It stays the same', 'It becomes liquid'], 'Charles’s law: volume and kelvin temperature are directly proportional.'],
    ['Which law relates pressure and volume at constant temperature?', ['Boyle’s law', 'Charles’s law', 'Gay-Lussac’s law', 'Avogadro’s law'], 'Boyle: P₁V₁ = P₂V₂.'],
    ['At constant volume, doubling the kelvin temperature does what to the pressure?', ['Doubles it', 'Halves it', 'Does nothing', 'Quadruples it'], 'Gay-Lussac: pressure is directly proportional to kelvin temperature.']];
  function fact() { var x = pick(FACTS); return { q: x[0], c: x[1], a: 0, w: ['', 'Think about what the particles are doing.', 'Think about what the particles are doing.', 'Think about what the particles are doing.'], why: x[2], unit: '1' }; }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qCompute, qCompute, qCompute, fact].forEach(function (m) { var x = null; for (var t = 0; t < 8 && !x; t++) x = m(); if (x) out.push(x); }); return out; }

  window.CHEM_PRESSURE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🧯 ' + r.given + '</div>' + (r.card ? '<div class="cpsm" style="text-align:center;margin:4px 0">⚠️ Valve card: the safety valve pops about 4 rounds in 10. Hold: if it holds, a right answer pays ×1.5, and if it pops, you lose the 80. Vent: a right answer always keeps 60.</div>' : ''); }
    function cyl(r, show, popped) {
      var V = show ? r.V2 : r.V1, P = show ? r.P2 : r.P1, T = show ? r.T2 : r.T1, still = api.calm(), H = 50 + 130 * Math.min(V, 20) / 20, top = 215 - H, s = '<svg viewBox="0 0 600 250" role="img" aria-label="Gas cylinder with piston and gauge" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      s += '<rect x="150" y="40" width="130" height="175" fill="none" stroke="#475569" stroke-width="3" rx="6" stroke-dasharray="3 5" opacity=".5"/>';
      s += '<rect x="170" y="' + top + '" width="90" height="' + H + '" fill="' + (T > 100 ? '#7c2d12' : '#14304d') + '" opacity=".55"/>';
      s += '<path d="M168 40 V215 H262 V40" fill="none" stroke="#cbd5e1" stroke-width="4"/>';
      s += '<rect x="166" y="' + (top - 10) + '" width="98" height="10" rx="3" fill="#94a3b8"/><rect x="211" y="22" width="8" height="' + (top - 30) + '" fill="#94a3b8"/><rect x="195" y="14" width="40" height="8" rx="3" fill="#cbd5e1"/>';
      var n = Math.max(4, Math.min(16, Math.round(P * 3 + 2))), sp = T > 100 ? 0.5 : T > 0 ? 0.8 : 1.2;
      for (var k = 0; k < n; k++) { var x = 180 + (k * 37 % 70), y = top + 10 + (k * 53 % Math.max(10, H - 24)); s += '<circle cx="' + x + '" cy="' + y.toFixed(0) + '" r="5" fill="#fde047">' + (still ? '' : '<animate attributeName="cx" values="' + x + ';' + (x + (k % 2 ? 18 : -18)) + ';' + x + '" dur="' + (sp + (k % 3) * 0.15).toFixed(2) + 's" repeatCount="indefinite"/>') + '</circle>'; }
      if (T > 100) s += '<path d="M190 235 q10 -24 20 0 q10 -30 20 0 q10 -22 20 0 z" fill="#f97316">' + (still ? '' : '<animateTransform attributeName="transform" type="scale" values="1 1;1 1.2;1 .9;1 1" dur=".6s" repeatCount="indefinite" additive="sum"/>') + '</path>';
      else if (T < 0) s += '<text x="215" y="240" text-anchor="middle" font-size="22">🧊</text>';
      s += '<text x="215" y="' + (top - 16) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#e2e8f0">' + fmn(V) + ' L</text><text x="290" y="130" font-size="13" fill="#cbd5e1">' + T + ' °C</text>';
      // gauge
      var ang = Math.PI * (1 - Math.min(P, 10) / 10), cx = 450, cy = 160, ex = cx + 72 * Math.cos(ang), ey = cy - 72 * Math.sin(ang);
      s += '<path d="M370 160 A80 80 0 0 1 530 160" fill="#1b2140" stroke="#64748b" stroke-width="3"/><path d="M500 100 A80 80 0 0 1 530 160" fill="none" stroke="#ef4444" stroke-width="6" opacity=".7"/>';
      for (var q = 0; q <= 10; q += 2) { var aa = Math.PI * (1 - q / 10); s += '<text x="' + (cx + 62 * Math.cos(aa)).toFixed(0) + '" y="' + (cy - 62 * Math.sin(aa) + 4).toFixed(0) + '" text-anchor="middle" font-size="11" fill="#a4aaca">' + q + '</text>'; }
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" stroke="#fde047" stroke-width="4" stroke-linecap="round"' + '/><circle cx="' + cx + '" cy="' + cy + '" r="7" fill="#fde047"/><text x="' + cx + '" y="196" text-anchor="middle" font-size="15" font-weight="800" fill="#e2e8f0">' + (show ? fmn(P) : fmn(P)) + ' atm</text><text x="' + cx + '" y="216" text-anchor="middle" font-size="12" fill="#a4aaca">' + (show ? 'after' : 'before') + '</text>';
      if (popped) s += '<text x="450" y="60" text-anchor="middle" font-size="34">💥</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.pc, res = (G.pc || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + r.why + '</div>' + (r.card ? '<div>⚠️ ' + (r.pop ? '💥 The valve popped!' : 'The valve held.') + '</div>' : '') + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.pick + ' ' + r.unit + (o.ok ? ' ✅' : ' ❌') + (r.card ? (o.vent ? ' · 🧯 vented' : ' · held') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { pressure: {
      title: 'Pressure Cooker', icon: '🧯', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 1 (Boyle’s, Charles’s, Gay-Lussac’s, and the combined gas law, with °C to kelvin), fresh every game.',
      blurb: 'Squeeze, heat, and cool a gas in a cylinder. Predict the new pressure or volume. A safety valve might pop.',
      soloNote: 'Use the gas law (kelvin!) to predict the new pressure or volume.',
      how: ['Every round: a gas in a cylinder with a piston and a gauge. Something changes. Vote the new pressure or volume with Boyle’s, Charles’s, Gay-Lussac’s, or the combined gas law. Temperatures are in °C, so convert to kelvin first.', 'A right answer pays 80, plus up to 20 for right answers on the questions.',
        '⚠️ A valve card: the safety valve pops about 4 rounds in 10. Choose HOLD (a right answer pays ×1.5 if the valve holds, and loses the 80 if it pops) or VENT (a right answer always keeps 60). Under half right: no ×1.5 bonus.'],
      solo: ['Every round: a gas in a cylinder with a piston and a gauge. Use the gas law (convert °C to kelvin!) to predict the new pressure or volume.', 'A right answer pays 80, plus 20 for a right question.', '⚠️ A valve card: the valve pops about 4 rounds in 10. HOLD: ×1.5 if it holds, lose the 80 if it pops. VENT: a right answer always keeps 60.'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.pc = round(i); },
      rows: function (q) { var r = q.pc; if (!r) return []; var rows = [{ key: 'a', title: '🧯 What is the new ' + (r.ask === 'P' ? 'pressure' : 'volume') + '?', def: r.opts[2].v, opts: r.opts.map(function (x) { return [x.v, x.v + ' ' + r.unit]; }) }]; if (r.card) rows.push({ key: 'v', title: '⚠️ Valve card', def: 'h', opts: [['h', '🔒 Hold: ×1.5 if it holds, lose the 80 if it pops'], ['v', '🧯 Vent: keep 60 for sure']] }); return rows; },
      pubx: function (q, it) { var r = it.pc; q.pc = { given: r.given, unit: r.unit, ask: r.ask, card: r.card, opts: r.opts.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.pc ? card(q.pc) : ''; },
      score: function (G, it, st) {
        var r = it.pc; G.pc = G.pc || {};
        if (!G.pc[r.id]) G.pc[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var pk = String(api.vote(s, 'a', r.opts[2].v)), ok = pk === r.right, vent = r.card && api.vote(s, 'v', 'h') === 'v', base = ok ? 80 : 0, pts;
          if (r.card && ok) { if (vent) base = 60; else if (r.pop) base = 0; else if (s.mult >= 0.5 - 1e-9) base = 120; }
          pts = base + Math.round(20 * s.mult); return { pick: pk, ok: ok, vent: vent, pts: pts };
        });
        var res = G.pc[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok ? ' ✅' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.pc, show = ph === 'show'; return card(r) + cyl(r, show, show && r.card && r.pop) + (show ? lines(G, it) : '<div class="cpsm" style="text-align:center;margin-top:6px">Convert to kelvin, then use the gas law.</div>'); }
    } };
  };
})();
