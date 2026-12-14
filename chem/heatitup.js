/* 🔥 Heat It Up (2026-12-13): idea 7 on dev/chem-game-ideas-2026-12-12.html, a Unit 2 heating-curve game for the class pack (cfg.games) + solo.
   - Every round: a substance from the class data box (water, ethyl alcohol, carbon tetrachloride, bromine), a mass, a start and an end temperature.
     The trip is cut into parts (sloped = Q = m·c·ΔT with c_s, c_L or c_g; flat = Q = m·H with H_fus or H_vap). Teams get a calorie budget.
   - Everyone answers a question AND the team votes a formula for EACH part, plus the flame: 🕯️ low (steady) or 🔥 high (sloped parts cost half,
     flat parts 20% more, and 1 in 5 it boils over and wastes 10% of the budget). Reading the curve tells you which flame pays.
   - Reveal: the heating curve draws itself while the thermometer climbs and the particles go solid → liquid → gas. Each team's budget bar fills part by part.
   - A wrong formula wastes calories (you pay the mistake AND the right amount). Run out of calories and the substance stops there.
   - Scoring: finish = 50 + up to 100 for calories left over (more with good flame calls); not finished = up to 40 for parts done. Plus up to 20 for answers.
   - Answers matter: 75%+ right = lid on (10% cheaper); under half right = drafty lab (10% more). Teams score by share right, so no one sinks a team. */
(function () {
  'use strict';
  var SUBS = [
    { n: 'water', s: 'ice', l: 'liquid water', g: 'steam', mp: 0, bp: 100, cs: 0.50, cl: 1.00, cg: 0.50, hf: 80, hv: 540, m: [10, 20, 25, 50] },
    { n: 'ethyl alcohol', s: 'solid', l: 'liquid', g: 'gas', mp: -114, bp: 78, cs: 0.23, cl: 0.58, cg: 0.40, hf: 25, hv: 204, m: [20, 25, 50] },
    { n: 'carbon tetrachloride', s: 'solid', l: 'liquid', g: 'gas', mp: -24, bp: 77, cs: 0.20, cl: 0.20, cg: 0.10, hf: 4.1, hv: 46, m: [50, 100, 200] },
    { n: 'bromine', s: 'solid', l: 'liquid', g: 'gas', mp: -7.2, bp: 59, cs: 0.08, cl: 0.11, cg: 0.055, hf: 16, hv: 44, m: [50, 100, 200] }];
  var KEYS = ['cs', 'hf', 'cl', 'hv', 'cg'], LAB = { cs: 'Q = m·c<sub>s</sub>·ΔT', hf: 'Q = m·H<sub>fus</sub>', cl: 'Q = m·c<sub>L</sub>·ΔT', hv: 'Q = m·H<sub>vap</sub>', cg: 'Q = m·c<sub>g</sub>·ΔT' };
  var PHASE = { cs: 'solid warms', hf: 'melting', cl: 'liquid warms', hv: 'boiling', cg: 'gas warms' }, COL = { cs: '#7fb3ff', hf: '#a78bfa', cl: '#5eead4', hv: '#f472b6', cg: '#fbbf24' };
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function cal(x) { return (x >= 100 ? Math.round(x) : r1(x)).toLocaleString('en-US') + ' cal'; }
  function T(t) { return (Math.round(t * 10) / 10).toString().replace('-', '−') + ' °C'; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '2' } : null; }

  // ---------- a trip along the heating curve ----------
  function trip(i) {
    var S = pick(SUBS), m = pick(S.m), shape = i === 0 ? 'sl' : pick(['sl', 'lg', 'sg', 'sg', 'sm', 'lg']);
    var lo = S.mp - pick([10, 20]), mid = Math.round(S.mp + (S.bp - S.mp) * pick([0.25, 0.4, 0.6, 0.75])), hi = S.bp + pick([10, 20, 30]);
    var t0 = shape === 'lg' ? mid : lo, t1 = shape === 'sl' ? mid : shape === 'sm' ? S.mp : hi;
    var parts = [], t = t0;
    function ramp(k, to) { parts.push({ k: k, a: t, b: to, dT: r1(to - t) }); t = to; }
    if (t0 < S.mp) { ramp('cs', S.mp); parts.push({ k: 'hf', a: S.mp, b: S.mp, dT: 0 }); }
    if (shape !== 'sm') { if (t1 <= S.bp) ramp('cl', t1); else { ramp('cl', S.bp); parts.push({ k: 'hv', a: S.bp, b: S.bp, dT: 0 }); ramp('cg', t1); } }
    parts.forEach(function (p) { p.Q = Q(S, m, p.k, p); });
    var total = parts.reduce(function (z, p) { return z + p.Q; }, 0);
    return { S: S, m: m, t0: t0, t1: t1, parts: parts, total: total, B: Math.round(total * 1.4) };
  }
  function Q(S, m, k, p) { return k === 'hf' || k === 'hv' ? m * S[k] : m * S[k] * Math.abs(p.dT); }
  function partLabel(p, k) { return 'Part ' + (k + 1) + ': ' + (p.dT ? T(p.a) + ' → ' + T(p.b) : 'stays at ' + T(p.a)); }
  function dataBox(x) {
    var S = x.S;
    return '<div class="cpcard2">🔥 Heat <b>' + x.m + ' g</b> of <b>' + S.n + '</b> from <b>' + T(x.t0) + '</b> to <b>' + T(x.t1) + '</b>' + (x.t1 === S.mp ? ' (all melted)' : '') + '. Budget: <b>' + cal(x.B) + '</b>.</div>' +
      '<div class="cpsm" style="text-align:center;margin:6px 0;line-height:1.6">Melts at ' + T(S.mp) + ' · boils at ' + T(S.bp) + ' · c<sub>s</sub> = ' + S.cs + ' · c<sub>L</sub> = ' + S.cl + ' · c<sub>g</sub> = ' + S.cg + ' cal/g·°C · H<sub>fus</sub> = ' + S.hf + ' · H<sub>vap</sub> = ' + S.hv + ' cal/g</div>';
  }

  // ---------- Unit 2 questions ----------
  function qQ() { var S = pick(SUBS.slice(0, 2)), k = pick(['cs', 'cl', 'cg']), m = pick([10, 20, 25, 50]), d = pick([10, 15, 20, 30]), q = m * S[k] * d;
    return item('How many calories warm <b>' + m + ' g</b> of ' + S.n + ' ' + { cs: 'solid', cl: 'liquid', cg: 'gas' }[k] + ' by <b>' + d + ' °C</b>? (c = ' + S[k] + ' cal/g·°C)', [cal(q), cal(m * S[k]), cal(m * d), cal(q * 4.18)],
      ['', 'You left out ΔT. Q = m × c × ΔT.', 'You left out c. Q = m × c × ΔT.', 'That changed calories to joules. The question asks for calories.'],
      'Q = m × c × ΔT = ' + m + ' × ' + S[k] + ' × ' + d + ' = <b>' + cal(q) + '</b>.'); }
  function qH() { var S = SUBS[0], f = Math.random() < 0.5, m = pick([10, 20, 25, 50]), k = f ? 'hf' : 'hv';
    return item('How many calories ' + (f ? 'melt' : 'boil away') + ' <b>' + m + ' g</b> of ' + (f ? 'ice at 0 °C' : 'water at 100 °C') + '? (H<sub>fus</sub> = 80, H<sub>vap</sub> = 540 cal/g)', [cal(m * S[k]), cal(m * S[f ? 'hv' : 'hf']), cal(m * S[k] * (f ? 1 : 100)) === cal(m * S[k]) ? cal(m * S[k] * 2) : cal(m * S[k] * 100), cal(S[k])],
      ['', f ? 'H<sub>vap</sub> is for boiling. Melting uses H<sub>fus</sub>.' : 'H<sub>fus</sub> is for melting. Boiling uses H<sub>vap</sub>.', 'The temperature does not change during a phase change, so there is no ΔT: Q = m × H.', 'Multiply by the mass: Q = m × H.'],
      'Flat part (no temperature change): Q = m × H = ' + m + ' × ' + S[k] + ' = <b>' + cal(m * S[k]) + '</b>.'); }
  function qWhich() { var k = pick(KEYS), S = SUBS[0], p = { cs: 'Ice warms from −20 °C to 0 °C', hf: 'Ice melts at 0 °C', cl: 'Water warms from 20 °C to 80 °C', hv: 'Water boils at 100 °C', cg: 'Steam warms from 100 °C to 120 °C' }[k];
    var other = KEYS.filter(function (x) { return x !== k; }), w = [pick(other.filter(function (x) { return (x === 'hf' || x === 'hv') !== (k === 'hf' || k === 'hv'); })), pick(other.filter(function (x) { return (x === 'hf' || x === 'hv') === (k === 'hf' || k === 'hv'); }))];
    w.push(pick(other.filter(function (x) { return w.indexOf(x) < 0; })));
    function why(x) { var flatX = x === 'hf' || x === 'hv', flatK = k === 'hf' || k === 'hv'; return flatX !== flatK ? (flatK ? 'The temperature is not changing here, so it is a flat part: Q = m × H.' : 'The temperature is changing here, so it is a sloped part: Q = m × c × ΔT.') : 'Right kind of formula, wrong value. This part is when the ' + PHASE[k] + '.'; }
    return item('<b>' + p + '.</b> Which formula?', [LAB[k], LAB[w[0]], LAB[w[1]], LAB[w[2]]], ['', why(w[0]), why(w[1]), why(w[2])], 'This part: the ' + PHASE[k] + '. ' + (k === 'hf' || k === 'hv' ? 'Flat part, no ΔT' : 'Sloped part, use ΔT') + ': <b>' + LAB[k] + '</b>.'); }
  var FACTS = [
    ['During melting, the temperature stays the same. Where does the heat go?', ['It breaks the attractions between particles (potential energy goes up)', 'It makes the particles move faster (kinetic energy goes up)', 'It disappears', 'It cools the room'], 'On a flat part, heat goes into potential energy: pulling particles apart. Temperature (kinetic energy) only rises on sloped parts.'],
    ['Which phase change RELEASES heat (exothermic)?', ['Condensation (gas → liquid)', 'Melting (solid → liquid)', 'Boiling (liquid → gas)', 'Sublimation (solid → gas)'], 'Going toward a solid (condensing, freezing, deposition) releases heat. Melting, boiling and sublimation absorb it.'],
    ['Why is the boiling part of water’s heating curve so much longer than the melting part?', ['H<sub>vap</sub> (540) is bigger than H<sub>fus</sub> (80): pulling particles all the way apart takes more energy', 'Boiling happens at a higher temperature', 'Steam is heavier than ice', 'The flame is weaker at 100 °C'], 'Boiling separates particles completely, so it needs much more energy per gram than melting.'],
    ['Metal A has c = 0.13 cal/g·°C and metal B has c = 0.90. Same mass, same heat. Which gets hotter?', ['A, the smaller c', 'B, the bigger c', 'They warm the same', 'You can’t tell'], 'Small specific heat means few calories per degree, so it heats up fast.'],
    ['In a calorimeter, a hot metal goes into cool water. Which is true?', ['Heat lost by the metal = heat gained by the water', 'The water loses heat to the metal', 'Both get hotter', 'The heat is destroyed'], 'Heat flows from hot to cold until they match: q lost = q gained.'],
    ['1 calorie = how many joules?', ['4.18 J', '1 J', '1000 J', '0.239 J'], '1 cal = 4.18 J, the heat to warm 1 g of water by 1 °C.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about kinetic vs potential energy.', 'Think about kinetic vs potential energy.', 'Think about kinetic vs potential energy.'], x[2]); }
  function bank() {
    var out = [], makers = [qQ, qQ, qQ, qH, qH, qWhich, qWhich, qWhich, fact, fact];
    for (var k = 0; k < 5; k++) makers.forEach(function (mk) { var x = null; for (var t = 0; t < 8 && !x; t++) x = mk(); if (x) out.push(x); });
    return out;
  }

  // ---------- costs ----------
  function run(x, picks, high, mult, rnd) {
    var mod = mult >= 0.75 - 1e-9 ? 0.9 : mult < 0.5 - 1e-9 ? 1.1 : 1, spent = 0, segs = [], done = 0, out = false;
    var boil = high && rnd() < 0.2;
    if (boil) { var w = x.B * 0.1; segs.push({ k: 'boil', c: w }); spent += w; }
    x.parts.forEach(function (p, i) {
      if (out) return;
      var flat = p.k === 'hf' || p.k === 'hv', f = mod * (high ? (flat ? 1.2 : 0.5) : 1), pk = picks[i], ok = pk === p.k, c = p.Q * f, waste = 0;
      if (!ok) { var qw = pk && KEYS.indexOf(pk) >= 0 ? Q(x.S, x.m, pk, p) : 0; waste = Math.min(Math.max(Math.abs(qw - p.Q), 0.25 * p.Q), 0.5 * p.Q) * f; }
      if (waste) { segs.push({ k: 'waste', c: Math.min(waste, x.B - spent), pk: pk, i: i }); spent += waste; }
      if (spent >= x.B) { out = true; spent = x.B; return; }
      if (spent + c > x.B + 1e-9) { segs.push({ k: p.k, c: x.B - spent, part: 1, i: i }); spent = x.B; out = true; return; }
      segs.push({ k: p.k, c: c, i: i }); spent += c; done++;
    });
    return { segs: segs, spent: Math.min(spent, x.B), left: Math.max(0, x.B - spent), done: done, fin: done === x.parts.length, boil: boil, mod: mod };
  }

  window.CHEM_HEAT = function (api) {
    var TEAMS = api.TEAMS;
    function pic(G, x, ph) {
      var res = ph === 'show' ? G.hu : null, still = api.calm(), S = x.S, tmin = Math.min(x.t0, S.mp) - 5, tmax = Math.max(x.t1, S.bp) + 5;
      var X0 = 150, X1 = 585, Y0 = 200, Y1 = 22, n = res ? res.length : 0, H = 230 + (res ? n * 34 + 10 : 0);
      function py(t) { return Y0 - (Y0 - Y1) * (t - tmin) / (tmax - tmin); }
      var s = '<svg viewBox="0 0 600 ' + H + '" role="img" aria-label="The heating curve, a thermometer and the particles, then each team’s calorie budget" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      // thermometer
      var tb = py(x.t0), te = py(x.t1);
      s += '<rect x="18" y="' + (Y1 - 4) + '" width="16" height="' + (Y0 - Y1 + 8) + '" rx="8" fill="none" stroke="#cbd5e1" stroke-width="2"/><circle cx="26" cy="' + (Y0 + 14) + '" r="12" fill="#ef4444"/>' +
        '<rect x="22" y="' + (res ? te : tb).toFixed(1) + '" width="8" height="' + (Y0 + 6 - (res ? te : tb)).toFixed(1) + '" fill="#ef4444">' + (res && !still ? '<animate attributeName="y" from="' + tb.toFixed(1) + '" to="' + te.toFixed(1) + '" dur="3.6s" begin=".3s" fill="freeze"/><animate attributeName="height" from="' + (Y0 + 6 - tb).toFixed(1) + '" to="' + (Y0 + 6 - te).toFixed(1) + '" dur="3.6s" begin=".3s" fill="freeze"/>' : '') + '</rect>';
      // particles (solid / liquid / gas boxes)
      var ph3 = [['s', 'solid'], ['l', 'liquid'], ['g', 'gas']], used = { s: x.parts.some(function (p) { return p.k === 'cs' || p.k === 'hf'; }), l: true, g: x.parts.some(function (p) { return p.k === 'hv' || p.k === 'cg'; }) };
      ph3.forEach(function (q, j) {
        var bx = 50, by = 22 + j * 62, on = used[q[0]];
        s += '<rect x="' + bx + '" y="' + by + '" width="80" height="50" rx="6" fill="#0f1226" stroke="' + (on ? '#94a3b8' : '#334155') + '"/><text x="' + (bx + 40) + '" y="' + (by + 64) + '" text-anchor="middle" font-size="13" fill="' + (on ? '#cbd5e1' : '#475569') + '">' + q[1] + '</text>';
        for (var d = 0; d < 9; d++) {
          var gx = bx + 16 + (d % 3) * 24, gy = by + 10 + Math.floor(d / 3) * 15, jx = q[0] === 's' ? 1.5 : q[0] === 'l' ? 6 : 26, jy = q[0] === 's' ? 1.5 : q[0] === 'l' ? 4 : 14;
          if (q[0] === 'l') gy += 6;
          s += '<circle cx="' + gx + '" cy="' + gy + '" r="5" fill="' + (on ? COL[q[0] === 's' ? 'cs' : q[0] === 'l' ? 'cl' : 'cg'] : '#334155') + '">' + (on && !still ? '<animateTransform attributeName="transform" type="translate" values="0 0;' + (d % 2 ? jx : -jx) + ' ' + (d % 3 ? -jy : jy) + ';0 0" dur="' + (q[0] === 'g' ? 1.6 : 0.5) + 's" repeatCount="indefinite"/>' : '') + '</circle>';
        }
      });
      // curve axes
      s += '<line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X1 + '" y2="' + Y0 + '" stroke="#64748b" stroke-width="2"/><line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X0 + '" y2="' + Y1 + '" stroke="#64748b" stroke-width="2"/>' +
        '<text x="' + X1 + '" y="' + (Y0 + 20) + '" text-anchor="end" font-size="15" fill="#cbd5e1">heat added →</text><text x="' + (X0 + 6) + '" y="' + (Y1 + 4) + '" font-size="15" fill="#cbd5e1">°C</text>';
      [S.mp, S.bp].forEach(function (t) { if (t >= tmin && t <= tmax) s += '<line x1="' + X0 + '" y1="' + py(t) + '" x2="' + X1 + '" y2="' + py(t) + '" stroke="#475569" stroke-dasharray="3 5"/><text x="' + (X0 - 4) + '" y="' + (py(t) + 5) + '" text-anchor="end" font-size="13" fill="#cbd5e1">' + T(t) + '</text>'; });
      // the curve: each part gets a minimum width so small parts stay visible
      var wsum = x.parts.reduce(function (z, p) { return z + Math.max(p.Q, x.total * 0.08); }, 0), cx = X0, pts = [cx + ' ' + py(x.t0)], labels = '';
      x.parts.forEach(function (p, k) { var w = (X1 - X0 - 10) * Math.max(p.Q, x.total * 0.08) / wsum; labels += '<text x="' + (cx + w / 2).toFixed(1) + '" y="' + (Math.min(py(p.a), py(p.b)) - 8).toFixed(1) + '" text-anchor="middle" font-size="13" font-weight="700" fill="' + COL[p.k] + '">' + (k + 1) + '</text>'; cx += w; pts.push(cx.toFixed(1) + ' ' + py(p.b).toFixed(1)); });
      var len = 1200;
      s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + (res ? '#e2e8f0' : '#64748b') + '" stroke-width="3.5" stroke-linejoin="round"' + (res && !still ? ' stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '"><animate attributeName="stroke-dashoffset" from="' + len + '" to="0" dur="3.6s" begin=".3s" fill="freeze"/></polyline>' : '/>') + labels;
      if (!res) return s + '</svg>';
      // budget bars
      var BX0 = 70, BX1 = 585, by0 = 238;
      s += '<text x="' + BX0 + '" y="' + (by0 - 4) + '" font-size="13" fill="#cbd5e1">Calorie budget: ' + cal(x.B) + ' (one bar per team)</text>';
      res.forEach(function (r, t) {
        var y = by0 + 6 + t * 34, xx = BX0;
        s += '<text x="12" y="' + (y + 19) + '" font-size="18">' + (G.solo ? '⭐' : TEAMS[t][2]) + '</text><rect x="' + BX0 + '" y="' + y + '" width="' + (BX1 - BX0) + '" height="24" rx="5" fill="#0f1226" stroke="#475569"/>';
        if (!r || r.none) return;
        r.segs.forEach(function (g, j) {
          var w = (BX1 - BX0) * g.c / x.B; if (w <= 0) return;
          var fill = g.k === 'waste' ? '#ef4444' : g.k === 'boil' ? '#f97316' : COL[g.k], beg = (0.4 + j * 0.35).toFixed(2);
          s += '<rect x="' + xx.toFixed(1) + '" y="' + (y + 2) + '" width="' + (still ? w.toFixed(1) : '0') + '" height="20" rx="3" fill="' + fill + '"' + (g.k === 'waste' || g.k === 'boil' ? ' opacity=".85"' : '') + '>' + (still ? '' : '<animate attributeName="width" from="0" to="' + w.toFixed(1) + '" dur=".35s" begin="' + beg + 's" fill="freeze"/>') + '</rect>';
          xx += w;
        });
        s += '<text x="' + (BX1 - 6) + '" y="' + (y + 17) + '" text-anchor="end" font-size="13" font-weight="700" fill="#fff">' + (r.fin ? '✓ ' + cal(r.left) + ' left' : '✗ ran out') + '</text>';
      });
      return s + '</svg>';
    }
    function lines(G, x) {
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px">' + x.parts.map(function (p, k) {
        return '<div><span style="color:' + COL[p.k] + ';font-weight:800">' + (k + 1) + '</span> ' + partLabel(p, k).replace(/^Part \d+: /, '') + ': ' + PHASE[p.k] + ', <b>' + LAB[p.k] + '</b> = ' + (p.dT ? x.m + ' × ' + x.S[p.k] + ' × ' + Math.abs(p.dT) : x.m + ' × ' + x.S[p.k]) + ' = <b>' + cal(p.Q) + '</b></div>';
      }).join('') + '<div>Total on low flame: <b>' + cal(x.total) + '</b> of the ' + cal(x.B) + ' budget.</div>' +
        G.hu.map(function (r, t) {
          if (!r) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0];
          if (r.none) return '<div><b>' + who + '</b>: no answers, no heat.</div>';
          var wrong = r.segs.filter(function (g) { return g.k === 'waste'; }).map(function (g) { return g.i + 1; });
          return '<div><b>' + who + '</b>: ' + (r.high ? '🔥 high flame' : '🕯️ low flame') + (r.boil ? ', and it boiled over (10% wasted)' : '') + (wrong.length ? ' · wrong formula on part ' + wrong.join(', ') : '') +
            (r.mod < 1 ? ' · lid on (75%+ right)' : r.mod > 1 ? ' · drafty lab (under half right)' : '') + ' → ' + (r.fin ? '✓ finished with <b>' + cal(r.left) + '</b> left' : '✗ ran out of calories after ' + r.done + ' of ' + x.parts.length + ' parts') + '</div>';
        }).join('') + '</div>';
    }
    return { heat: {
      title: 'Heat It Up', icon: '🔥', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 2 heat and states (Q = m·c·ΔT, Q = m·H, which formula for which part, kinetic vs potential energy, phase changes, calorimetry), with fresh numbers every game.',
      blurb: 'Heat a substance along its heating curve on a calorie budget. Pick the right formula for every part and the right flame.',
      soloNote: 'Pick the formula for each part of the heating curve and the flame. Finish with calories to spare.',
      how: ['Every round: heat a substance from one temperature to another on a calorie budget. The data box has its melting and boiling points, c values and H values.',
        'Everyone answers the question AND votes a formula for EACH part: sloped parts use Q = m·c·ΔT, flat parts use Q = m·H. Your team uses what most of your team picked.',
        'Also vote the flame. 🕯️ Low: steady. 🔥 High: sloped parts cost half, flat parts 20% more, and 1 in 5 it boils over (10% of the budget wasted). Long flat parts? Stay low.',
        'A wrong formula wastes calories (up to half that part again). Run out and the substance stops there. Finish = 50 + up to 100 for calories left. Not finished = up to 40. Plus up to 20 for right answers.',
        '75% or more right: lid on (everything 10% cheaper). Under half right: drafty lab (10% more).'],
      solo: ['Every round: heat a substance from one temperature to another on a calorie budget. Use the data box.', 'Pick your answer, a formula for EACH part (sloped = m·c·ΔT, flat = m·H), and the flame.',
        '🕯️ Low flame is steady. 🔥 High: sloped parts cost half, flat parts 20% more, and 1 in 5 it boils over.', 'A wrong formula wastes calories. Finish = 50 + up to 100 for calories left. Plus 20 for a right answer.',
        'A right answer puts the lid on (10% cheaper). A wrong one makes the lab drafty (10% more).'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.hu = trip(i); },
      rows: function (q) {
        var x = q.hu; if (!x) return [];
        return x.parts.map(function (p, k) { return { key: 'p' + k, title: '🌡️ ' + partLabel(p, k), def: 'x', opts: KEYS.map(function (kk) { return [kk, LAB[kk]]; }) }; })
          .concat([{ key: 'f', title: '🔥 Flame', def: 'low', opts: [['low', '🕯️ Low (steady)'], ['high', '🔥 High (gamble)']] }]);
      },
      pad: function (q) { return q.hu ? dataBox(q.hu) : ''; },
      pubx: function (q, it) { var x = it.hu; q.hu = { S: x.S, m: x.m, t0: x.t0, t1: x.t1, B: x.B, parts: x.parts.map(function (p) { return { a: p.a, b: p.b, dT: p.dT }; }) }; },
      score: function (G, it, st) {
        var x = it.hu, pts = [], note = [];
        G.hu = st.map(function (s) {
          if (!s.n) return { none: 1 };
          var picks = x.parts.map(function (p, k) { return api.vote(s, 'p' + k, 'x'); }), high = api.vote(s, 'f', 'low') === 'high', r = run(x, picks, high, s.mult, Math.random);
          r.high = high; return r;
        });
        G.hu.forEach(function (r, t) {
          if (r.none) { pts.push(0); return; }
          var p = Math.round(20 * st[t].mult) + (r.fin ? 50 + Math.min(130, Math.round(100 * r.left / (x.B - x.total))) : Math.round(40 * r.done / x.parts.length));
          pts.push(p); note.push(api.teamChip(t) + (r.fin ? ' ✓ ' + cal(r.left) + ' left' : ' ran out'));
        });
        return { pts: pts, note: note.join(' · ') };
      },
      board: function (G, it, ph) { var x = it.hu; return dataBox(x) + pic(G, x, ph) + (ph === 'show' ? lines(G, x) : '<div class="cpsm" style="text-align:center;margin-top:6px">Pick a formula for each numbered part, and the flame, on your device.</div>'); }
    } };
  };
  window.CHEM_HEAT._run = run; window.CHEM_HEAT._trip = trip;
})();
