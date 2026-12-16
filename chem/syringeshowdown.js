/* 💉 Syringe Showdown (2026-12-16): idea 5 on dev/chem-game-ideas-2026-12-16c.html, a Unit 1 gas-law game for the class pack + solo.
   - Every round: a sealed syringe of gas with a pressure gauge and a thermometer. A change is made (push the plunger, heat it, cool it). Teams vote the NEW value (pressure or volume) and which GAS LAW applies (Boyle, Charles, Gay-Lussac, or Combined).
   - Reveal: the plunger slides to the new volume, the particles speed up or slow down, and the work is shown.
   - Scoring: new value 60, right law 20, plus up to 20 for answers (mystery-law card: 40 / 40 / 20).
   - Chance: 🌡️ a Celsius-trap card gives temperatures in °C (convert to kelvins first, the wrong answer is waiting). 🕶️ a mystery-law card does not say what stays constant, so teams decide the law from what changes.
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var LAWS = { boyle: 'Boyle’s law (P and V, T constant)', charles: 'Charles’s law (V and T, P constant)', gay: 'Gay-Lussac’s law (P and T, V constant)', comb: 'Combined gas law (P, V, and T all change)' };
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '1' } : null; }
  function g(x) { return String(Math.round(x * 10) / 10); }
  function opts(right, cands, fill) { var c = [{ v: g(right), w: '', n: right }], seen = {}; seen[g(right)] = 1; cands.forEach(function (x) { var v = g(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } }); var k = 0; while (c.length < 5 && k++ < 60) { var f = right * pick([0.5, 0.75, 1.25, 1.5, 2, 3]), v2 = g(f); if (!seen[v2] && f > 0) { seen[v2] = 1; c.push({ v: v2, w: fill, n: f }); } } return c.length === 5 ? c.sort(function (a, b) { return a.n - b.n; }) : null; }
  var KS = [200, 250, 300, 350, 400, 500, 600];
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'trap', 'myst']) : null) : force;
    for (var t = 0; t < 500; t++) {
      var law = pick(['boyle', 'charles', 'gay', 'comb']), P1 = pick([50, 100, 120, 150, 200, 300]), V1 = pick([100, 120, 150, 200, 240, 300, 400]), T1 = pick(KS), P2 = P1, V2 = V1, T2 = T1, find, ans;
      if (card === 'trap' && law === 'boyle') continue;
      if (law === 'boyle') { P2 = pick([50, 100, 150, 200, 300, 400, 600]); if (P2 === P1) continue; find = 'V'; ans = P1 * V1 / P2; }
      else if (law === 'charles') { T2 = pick(KS); if (T2 === T1) continue; find = 'V'; ans = V1 * T2 / T1; }
      else if (law === 'gay') { T2 = pick(KS); if (T2 === T1) continue; find = 'P'; ans = P1 * T2 / T1; }
      else { P2 = pick([50, 100, 150, 200, 300, 400]); T2 = pick(KS); if (P2 === P1 || T2 === T1) continue; find = 'V'; ans = P1 * V1 * T2 / (T1 * P2); }
      if (Math.abs(ans * 10 - Math.round(ans * 10)) > 1e-9 || ans < 10 || ans > 1500) continue;
      var r = { id: i + '-' + Math.random().toString(36).slice(2, 7), law: law, P1: P1, V1: V1, T1: T1, P2: P2, V2: find === 'V' ? ans : V1, T2: T2, find: find, ans: ans, card: card, C: card === 'trap' };
      if (find === 'P') r.P2 = ans;
      var u = find === 'V' ? 'mL' : 'kPa', other = find === 'V' ? [[V1 * T1 / T2 * (law === 'comb' ? P1 / P2 : 1), 'That flipped the temperature ratio. Higher T means MORE volume at constant P.'], [V1 * P2 / P1, 'That is Boyle’s inverse the wrong way. Higher P means LESS volume.']] : [[P1 * T1 / T2, 'That flipped the ratio. Higher T means HIGHER pressure at constant V.'], [P1 * V1 / T1, 'That uses the wrong quantities. Pressure is proportional to temperature at constant V.']];
      var cands = other.slice();
      if (card === 'trap') { var c1 = T1 - 273, c2 = T2 - 273; if (c1 <= 0 || c2 <= 0) {} r.C1 = c1; r.C2 = c2; var wrongC = find === 'V' ? (law === 'comb' ? V1 * P1 * c2 / (c1 * P2) : V1 * c2 / c1) : P1 * c2 / c1; if (c1 > 0 && c2 > 0 && Math.abs(wrongC - ans) > 0.5) cands.unshift([wrongC, 'You used °C. Gas laws need KELVINS: K = °C + 273.']); else continue; }
      if (law === 'boyle') cands = [[V1 * P2 / P1, 'That is the direct ratio. Pressure and volume are INVERSELY related.'], [P1 * V1 / P2 + 100, 'Check the arithmetic: P₁V₁ = P₂V₂.']];
      if (law === 'comb' && card !== 'trap') cands.push([ans * P2 / P1, 'You forgot one of the three quantities in P₁V₁/T₁ = P₂V₂/T₂.']);
      r.o = opts(ans, cands, 'Check the arithmetic with the right law.'); if (!r.o) continue; r.o2 = shuffle(['boyle', 'charles', 'gay', 'comb']); r.ans1 = g(ans); r.ans2 = law; return r;
    }
    return null;
  }
  function tmp(r, k) { var K = k === 1 ? r.T1 : r.T2; return r.C ? g(K - 273) + ' °C' : K + ' K'; }
  function txt(r) { var held = r.law === 'boyle' ? 'the temperature is held constant' : r.law === 'charles' ? 'the pressure is held constant' : r.law === 'gay' ? 'the volume is held constant' : 'everything changes at once'; var base = 'A sealed syringe of gas starts at <b>' + r.P1 + ' kPa, ' + r.V1 + ' mL, ' + tmp(r, 1) + '</b>. ';
    var chg = r.law === 'boyle' ? 'The pressure becomes <b>' + r.P2 + ' kPa</b>' : r.law === 'charles' ? 'The temperature becomes <b>' + tmp(r, 2) + '</b>' : r.law === 'gay' ? 'The temperature becomes <b>' + tmp(r, 2) + '</b>' : 'The pressure becomes <b>' + r.P2 + ' kPa</b> and the temperature becomes <b>' + tmp(r, 2) + '</b>'; if (r.card === 'myst') held = 'something stays constant'; return base + chg + ' (' + held + '). What is the new ' + (r.find === 'V' ? 'volume (mL)' : 'pressure (kPa)') + '?'; }
  function why(r) { var f = r.law === 'boyle' ? 'P₁V₁ = P₂V₂: ' + r.P1 + ' × ' + r.V1 + ' = ' + r.P2 + ' × V₂' : r.law === 'charles' ? 'V₁/T₁ = V₂/T₂: ' + r.V1 + ' ÷ ' + r.T1 + ' = V₂ ÷ ' + r.T2 : r.law === 'gay' ? 'P₁/T₁ = P₂/T₂: ' + r.P1 + ' ÷ ' + r.T1 + ' = P₂ ÷ ' + r.T2 : 'P₁V₁/T₁ = P₂V₂/T₂: (' + r.P1 + ' × ' + r.V1 + ') ÷ ' + r.T1 + ' = (' + r.P2 + ' × V₂) ÷ ' + r.T2; return (r.C ? 'First convert to kelvins: ' + g(r.C1) + ' °C = ' + r.T1 + ' K and ' + g(r.C2) + ' °C = ' + r.T2 + ' K. ' : '') + LAWS[r.law] + '. ' + f + ', so the new ' + (r.find === 'V' ? 'volume' : 'pressure') + ' is <b>' + g(r.ans) + (r.find === 'V' ? ' mL' : ' kPa') + '</b>.'; }
  function qVal() { var r = build(5, null); if (!r) return null; var wr = r.o.filter(function (x) { return x.v !== r.ans1; }); var u = r.find === 'V' ? ' mL' : ' kPa'; return item(txt(r), [r.ans1 + u].concat(wr.map(function (x) { return x.v + u; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qTrap() { var r = build(5, 'trap'); if (!r) return null; var wr = r.o.filter(function (x) { return x.v !== r.ans1; }); var u = r.find === 'V' ? ' mL' : ' kPa'; return item(txt(r), [r.ans1 + u].concat(wr.map(function (x) { return x.v + u; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qLaw() { var r = build(5, null); if (!r) return null; var c = [LAWS[r.law]].concat(Object.keys(LAWS).filter(function (k) { return k !== r.law; }).map(function (k) { return LAWS[k]; })); var ch = r.law === 'boyle' ? 'pressure and volume (temperature constant)' : r.law === 'charles' ? 'volume and temperature (pressure constant)' : r.law === 'gay' ? 'pressure and temperature (volume constant)' : 'pressure, volume, and temperature all'; return item('A gas sample changes in ' + ch + '. Which gas law do you use?', c, ['', 'Match the law to the quantities that change.', 'Match the law to the quantities that change.', 'Match the law to the quantities that change.'], LAWS[r.law] + '.'); }
  var FACTS = [['What must you do to a Celsius temperature before using a gas law?', ['add 273 to get kelvins', 'subtract 273', 'multiply by 273', 'nothing'], 'Gas laws use the Kelvin scale.'], ['If you squeeze a gas into half the volume at constant temperature, the pressure…', ['doubles', 'halves', 'stays the same', 'drops to zero'], 'Boyle’s law: P and V are inversely related.'], ['If you heat a gas at constant pressure, its volume…', ['increases', 'decreases', 'stays the same', 'drops to zero'], 'Charles’s law: V and T are directly related.'], ['Heating a sealed rigid container makes the pressure…', ['go up', 'go down', 'stay the same', 'vanish'], 'Gay-Lussac’s law: P and T are directly related.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about what changes and what stays constant.', 'Think about what changes and what stays constant.', 'Think about what changes and what stays constant.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qVal, qVal, qTrap, qLaw, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_SYRINGE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">💉 ' + txt(r) + (r.card === 'myst' ? ' Which gas law applies?' : '') + '</div>' + (r.card === 'trap' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🌡️ Celsius-trap card: gas laws need kelvins.</div>' : r.card === 'myst' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🕶️ Mystery-law card: decide the law from what changes (40 / 40 / 20).</div>' : ''); }
    function syr(x0, V, P, T, label, still, speedUp) {
      var h = 150 * V / 500 + 20, s = '<rect x="' + x0 + '" y="40" width="130" height="190" rx="8" fill="#1b2140" stroke="#cbd5e1" stroke-width="3"/><rect x="' + (x0 + 3) + '" y="' + (230 - 3 - h) + '" width="124" height="' + h + '" fill="#0f2447"/><rect x="' + (x0 + 3) + '" y="' + (230 - 3 - h - 10) + '" width="124" height="10" fill="#94a3b8"/><rect x="' + (x0 + 55) + '" y="6" width="20" height="' + (230 - 3 - h - 16 - 6) + '" fill="#94a3b8"/>';
      for (var k = 0; k < 12; k++) { var px = x0 + 14 + ((k * 37) % 100), py = 230 - 3 - h + 8 + ((k * 53) % Math.max(10, h - 16)); s += '<circle cx="' + px + '" cy="' + py + '" r="5" fill="#fbbf24">' + (still ? '' : '<animate attributeName="cx" values="' + px + ';' + (px + 8 * Math.min(2, T / 300)) + ';' + px + '" dur="' + (1.6 / Math.max(0.5, T / 300)).toFixed(2) + 's" repeatCount="indefinite"/>') + '</circle>'; }
      return s + '<text x="' + (x0 + 65) + '" y="250" text-anchor="middle" font-size="12" fill="#e2e8f0">' + label + '</text>'; }
    function pic(r, show) {
      var still = api.calm(), vm = Math.max(r.V1, r.V2), s = '<svg viewBox="0 0 600 262" role="img" aria-label="Syringes before and after the change" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      s += syr(60, r.V1 * 500 / vm, r.P1, r.T1, r.P1 + ' kPa · ' + r.V1 + ' mL · ' + tmp(r, 1), still) + '<text x="300" y="150" text-anchor="middle" font-size="30" fill="#a4aaca">➜</text>';
      if (show) s += syr(400, r.V2 * 500 / vm, r.P2, r.T2, g(r.P2) + ' kPa · ' + g(r.V2) + ' mL · ' + tmp(r, 2), still); else s += '<rect x="400" y="40" width="130" height="190" rx="8" fill="#1b2140" stroke="#475569" stroke-dasharray="6 5" stroke-width="3"/><text x="465" y="145" text-anchor="middle" font-size="44" fill="#6b7299">?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.sy, res = (G.sy || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', ' + (LAWS[o.b] || o.b).split(' (')[0] + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { syringe: {
      title: 'Syringe Showdown', icon: '💉', rounds: 8, secs: 100,
      qfrom: 'Questions: Unit 1 (Boyle, Charles, Gay-Lussac, and the combined gas law), fresh every game.',
      blurb: 'Squeeze it, heat it, cool it. Find the new pressure or volume, and name the gas law.',
      soloNote: 'Kelvins only: K = °C + 273. Then match the law to what changes.',
      how: ['Every round: a sealed syringe of gas and a change. Vote the NEW volume or pressure and WHICH gas law applies (Boyle, Charles, Gay-Lussac, or Combined).', 'New value 60, right law 20, plus up to 20 for right answers.', '🌡️ A Celsius-trap card: the temperatures are in °C, so convert to kelvins. 🕶️ A mystery-law card: it does not say what is constant, so the law counts more (40 / 40 / 20).'],
      solo: ['Every round: a sealed syringe of gas and a change. Pick the NEW volume or pressure and WHICH gas law applies.', 'New value 60, law 20, plus 20 for a right answer.', '🌡️ Celsius trap: use kelvins. 🕶️ Mystery law: the law counts 40 (40 / 40 / 20).'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.sy = r; },
      rows: function (q) { var r = q.sy; if (!r) return []; return [{ key: 'a', title: '💉 New ' + (r.find === 'V' ? 'volume' : 'pressure'), def: r.o[2].v, opts: r.o.map(function (x) { return [x.v, x.v + (r.find === 'V' ? ' mL' : ' kPa')]; }) }, { key: 'b', title: '⚖️ Which gas law?', def: r.o2[0], opts: r.o2.map(function (k) { return [k, LAWS[k]]; }) }]; },
      pubx: function (q, it) { var r = it.sy; q.sy = { law: r.law, P1: r.P1, V1: r.V1, T1: r.T1, P2: r.P2, V2: r.V2, T2: r.T2, find: r.find, ans: r.ans, card: r.card, C: r.C, C1: r.C1, C2: r.C2, o: r.o.map(function (x) { return { v: x.v }; }), o2: r.o2 }; },
      pad: function (q) { return q.sy ? card(q.sy) : ''; },
      score: function (G, it, st) {
        var r = it.sy; G.sy = G.sy || {};
        if (!G.sy[r.id]) G.sy[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.o[2].v)), b = String(api.vote(s, 'b', r.o2[0])), ok1 = a === r.ans1, ok2 = b === r.ans2, w1 = r.card === 'myst' ? 40 : 60, w2 = r.card === 'myst' ? 40 : 20;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? w1 : 0) + (ok2 ? w2 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.sy[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.sy, show = ph === 'show'; return card(r) + pic(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
