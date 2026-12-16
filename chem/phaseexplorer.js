/* 🗺️ Phase Diagram Explorer (2026-12-16): idea 6 on dev/chem-game-ideas-2026-12-16e.html, a Unit 2 phase diagram game for the class pack + solo.
   - Every round: a pressure and temperature map (water or carbon dioxide). A sample starts at A and is heated, cooled, or squeezed to B. Teams vote the state at the end and what the change is called.
   - The map is drawn from real vapor-pressure values (temperature straight across, pressure on a log scale), so every dot sits exactly where its numbers say. The melting lines are simplified.
   - Scoring: state 40, change 40, plus up to 20 for answers.
   - Chance: ⬇️ a pressure-drop card (the dot moves straight down, so ice can skip the liquid). ⛰️ a mountain-top card (water boils at a lower temperature when the air pressure is lower).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var W0 = 58, WW = 520, H0 = 12, HH = 176;
  var SUBS = {
    water: { nm: 'Water', tmin: -60, tmax: 400, lmin: -4, lmax: 3, tt: 0.01, lt: Math.log10(0.00604), tc: 374, lc: Math.log10(218), tticks: [0, 100, 200, 300, 400], pticks: [-4, -2, 0, 2], tstep: 5, trange: [-50, 380], nice: [0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10, 30, 100, 300, 1000],
      vap: [[0.01, 0.00604], [10, 0.0121], [20, 0.0231], [30, 0.0419], [40, 0.0728], [50, 0.1217], [60, 0.1966], [70, 0.3077], [80, 0.4672], [90, 0.6919], [100, 1.0], [110, 1.4], [120, 1.96], [150, 4.69], [200, 15.3], [250, 39.2], [300, 84.8], [350, 163], [374, 218]],
      sub: [[0.01, 0.00604], [-10, 0.00257], [-20, 0.00102], [-30, 0.00037], [-40, 0.000126]], melt: [[0.01, 0.00604], [0, 1], [-1.6, 218], [-9, 1000]] },
    co2: { nm: 'Carbon dioxide', tmin: -120, tmax: 60, lmin: -2, lmax: 3, tt: -56.6, lt: Math.log10(5.11), tc: 31, lc: Math.log10(72.8), tticks: [-100, -50, 0, 50], pticks: [-2, -1, 0, 1, 2], tstep: 5, trange: [-115, 55], nice: [0.03, 0.1, 0.3, 1, 3, 10, 30, 100, 300, 1000],
      vap: [[-56.6, 5.11], [-50, 6.8], [-40, 10.0], [-30, 14.3], [-20, 19.4], [-10, 26.1], [0, 34.4], [10, 44.7], [20, 56.5], [31, 72.8]],
      sub: [[-56.6, 5.11], [-60, 4.1], [-70, 2.0], [-78.5, 1.0], [-90, 0.36], [-100, 0.135], [-120, 0.013]], melt: [[-56.6, 5.11], [-54, 300], [-50, 1000]] }
  };
  Object.keys(SUBS).forEach(function (k) { var S = SUBS[k]; S.k = k; S.vl = S.vap.map(function (p) { return [p[0], Math.log10(p[1])]; }); S.sl = S.sub.map(function (p) { return [Math.log10(p[1]), p[0]]; }).sort(function (a, b) { return a[0] - b[0]; }); S.ml = S.melt.map(function (p) { return [Math.log10(p[1]), p[0]]; }).sort(function (a, b) { return a[0] - b[0]; }); S.vi = S.vl.map(function (p) { return [p[1], p[0]]; }); });
  function lin(pts, v) { if (v <= pts[0][0]) return pts[0][1]; for (var i = 1; i < pts.length; i++) if (v <= pts[i][0]) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * (v - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return pts[pts.length - 1][1]; }
  function state(S, T, lp) {
    if (lp >= S.lt) { if (T <= lin(S.ml, lp)) return 'solid'; if (T > S.tc) return lp >= S.lc ? 'supercritical fluid' : 'gas'; return lp >= lin(S.vl, T) ? 'liquid' : 'gas'; }
    return T <= lin(S.sl, lp) ? 'solid' : 'gas';
  }
  function px(S, T) { return W0 + (T - S.tmin) / (S.tmax - S.tmin) * WW; }
  function py(S, lp) { return H0 + HH - (lp - S.lmin) / (S.lmax - S.lmin) * HH; }
  function segd(x, y, a, b, c, d) { var dx = c - a, dy = d - b, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / L)) : 0, ex = a + t * dx - x, ey = b + t * dy - y; return Math.sqrt(ex * ex + ey * ey); }
  function lines(S) { var L = []; [S.vl.map(function (p) { return [p[0], p[1]]; }), S.sl.map(function (p) { return [p[1], p[0]]; }), S.ml.map(function (p) { return [p[1], p[0]]; })].forEach(function (pl) { for (var i = 1; i < pl.length; i++) L.push([px(S, pl[i - 1][0]), py(S, pl[i - 1][1]), px(S, pl[i][0]), py(S, pl[i][1])]); }); L.push([px(S, S.tc), py(S, S.lc), px(S, S.tc), py(S, S.lmax)], [px(S, S.tc), py(S, S.lc), px(S, S.tmax), py(S, S.lc)]); return L; }
  function margin(S, T, lp) { var x = px(S, T), y = py(S, lp), m = 1e9; lines(S).forEach(function (l) { m = Math.min(m, segd(x, y, l[0], l[1], l[2], l[3])); }); return m; }
  function path(S, A, B) { var out = [], n = 80, last = null, k; for (k = 0; k <= n; k++) { var s = state(S, A.T + (B.T - A.T) * k / n, A.lp + (B.lp - A.lp) * k / n); if (s !== last) { out.push(s); last = s; } } return out; }
  var PN = { 'solid>liquid': 'melting', 'liquid>solid': 'freezing', 'liquid>gas': 'boiling', 'gas>liquid': 'condensation', 'solid>gas': 'sublimation', 'gas>solid': 'deposition' };
  function proc(s1, s2) { return s1 === s2 ? 'no phase change' : s2 === 'supercritical fluid' ? 'becomes a supercritical fluid' : PN[s1 + '>' + s2] || null; }
  var PROCS = ['boiling', 'condensation', 'deposition', 'freezing', 'melting', 'no phase change', 'sublimation', 'becomes a supercritical fluid'], STS = ['gas', 'liquid', 'solid', 'supercritical fluid'];
  var WHYB = [['less', 'Lower air pressure means the water boils at a lower temperature'], ['same', 'Water boils at 100 °C everywhere'], ['cold', 'Mountain air is colder, so the water freezes first'], ['high', 'Higher pressure makes water boil more easily'], ['sun', 'The sun heats the water more up high']];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '2' } : null; }
  function g(x) { return String(Math.round(x * 1000) / 1000); }
  function tf(T) { return (T < 0 ? '−' : '') + Math.abs(T) + ' °C'; }
  function pf(P) { return g(P) + ' atm'; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'drop', 'mountain']) : null) : force, id = i + '-' + Math.random().toString(36).slice(2, 7), t, S, A, B, s1, s2, p, o1, o2;
    if (card === 'mountain') {
      S = SUBS.water; var P = pick([0.7, 0.5, 0.3, 0.2]), tb = Math.round(lin(S.vi, Math.log10(P)) / 10) * 10, cs = [tb, 100, tb - 10, tb - 20, tb + 10, tb - 30, tb + 20].filter(function (v, k, a) { return a.indexOf(v) === k; }).slice(0, 5).sort(function (a, b) { return a - b; });
      return { id: id, card: card, S: 'water', P: P, tb: tb, o1: cs.map(function (v) { return [String(v), v + ' °C']; }), o2: WHYB.map(function (x) { return x; }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }), ans1: String(tb), ans2: 'less' };
    }
    for (t = 0; t < 1500; t++) {
      S = SUBS[card === 'drop' ? pick(['water', 'co2']) : Math.random() < 0.65 ? 'water' : 'co2']; var tr = S.trange, T1 = Math.round((tr[0] + Math.random() * (tr[1] - tr[0])) / S.tstep) * S.tstep, P1 = pick(S.nice), vertical = card === 'drop' || Math.random() < 0.5, T2 = T1, P2 = P1;
      if (vertical) { P2 = pick(S.nice); if (card === 'drop' && P2 >= P1) continue; } else T2 = Math.round((tr[0] + Math.random() * (tr[1] - tr[0])) / S.tstep) * S.tstep;
      if (T2 === T1 && P2 === P1) continue;
      A = { T: T1, P: P1, lp: Math.log10(P1) }; B = { T: T2, P: P2, lp: Math.log10(P2) };
      if (margin(S, A.T, A.lp) < 14 || margin(S, B.T, B.lp) < 14) continue;
      s1 = state(S, A.T, A.lp); s2 = state(S, B.T, B.lp); if (s1 === 'supercritical fluid') continue;
      var pa = path(S, A, B); if (pa.length > 2) continue; if (s1 === s2 && Math.random() < 0.85) continue;
      p = proc(s1, s2); if (!p) continue;
      return { id: id, card: card, S: S.k, A: A, B: B, vertical: vertical, s1: s1, s2: s2, proc: p, o1: STS.map(function (x) { return [x, x]; }), o2: PROCS.map(function (x) { return [x, x]; }), ans1: s2, ans2: p };
    }
    return null;
  }
  function move(r) { return r.vertical ? 'the pressure is changed to <b>' + pf(r.B.P) + '</b> (temperature stays at ' + tf(r.A.T) + ')' : 'it is ' + (r.B.T > r.A.T ? 'heated' : 'cooled') + ' to <b>' + tf(r.B.T) + '</b> (pressure stays at ' + pf(r.A.P) + ')'; }
  function txt(r) {
    if (r.card === 'mountain') return 'On a mountain top the air pressure is only <b>' + r.P + ' atm</b>. At about what temperature does <b>water</b> boil there, and why is it different from sea level?';
    return '<b>' + SUBS[r.S].nm + '</b> starts at point <b>A</b> (<b>' + tf(r.A.T) + '</b>, <b>' + pf(r.A.P) + '</b>). Then ' + move(r) + ', point <b>B</b>. What is its <b>state at B</b>, and what is the change called?';
  }
  function why(r) {
    if (r.card === 'mountain') return 'On the water map, go across at ' + r.P + ' atm until you hit the boiling (liquid ↔ gas) curve: about <b>' + r.tb + ' °C</b>. Lower air pressure means the vapor pressure only has to reach a lower value, so water boils at a <b>lower temperature</b> (sea level is 1 atm at 100 °C).';
    return 'A is <b>' + r.s1 + '</b> and B is <b>' + r.s2 + '</b>. ' + (r.s1 === r.s2 ? 'The dot never crosses a boundary, so there is <b>no phase change</b>.' : r.s2 === 'supercritical fluid' ? 'The dot goes past the critical point, where liquid and gas can no longer be told apart: <b>a supercritical fluid</b>.' : 'It crosses the ' + r.s1 + '/' + r.s2 + ' line, which is <b>' + r.proc + '</b>.') + (r.card === 'drop' ? ' Dropping the pressure below the triple-point pressure lets a solid skip the liquid.' : '');
  }
  function qState() { var r = build(5, null); if (!r) return null; var c = STS.filter(function (x) { return x !== r.s2; }).slice(0, 3); return item(txt(r).replace(', and what is the change called?', '?'), [r.s2].concat(c), ['', 'Read the map at point B.', 'Read the map at point B.', 'Read the map at point B.'], why(r)); }
  function qProc() { var r = build(5, null); if (!r) return null; var c = PROCS.filter(function (x) { return x !== r.proc; }).slice(0, 3); return item(txt(r).replace('What is its <b>state at B</b>, and what is the change called?', 'What is the change called?'), [r.proc].concat(c), ['', 'Name the line the dot crosses.', 'Name the line the dot crosses.', 'Name the line the dot crosses.'], why(r)); }
  function qBoil() { var r = build(5, 'mountain'); var wr = r.o1.filter(function (x) { return x[0] !== r.ans1; }).slice(0, 3); return item('On a mountain top the air pressure is ' + r.P + ' atm. At about what temperature does water boil?', [r.tb + ' °C'].concat(wr.map(function (x) { return x[1]; })), ['', 'Lower pressure lowers the boiling point.', 'Lower pressure lowers the boiling point.', 'Lower pressure lowers the boiling point.'], why(r)); }
  var FACTS = [['At the triple point…', ['solid, liquid, and gas exist together', 'only the gas exists', 'water boils at 100 °C', 'the substance turns into plasma'], 'The three boundary lines meet there.'], ['Above the critical point, a substance is a…', ['supercritical fluid', 'solid', 'plain liquid', 'plain gas'], 'Liquid and gas can no longer be told apart.'], ['Why does dry ice (solid CO₂) turn straight to gas at 1 atm?', ['1 atm is below its triple-point pressure (5.1 atm)', 'it is too hot to be a solid', 'CO₂ cannot be a liquid', 'it burns'], 'Below the triple-point pressure there is no liquid region.'], ['Water’s melting line slopes up and slightly left, so more pressure…', ['can melt ice', 'makes ice harder to melt', 'turns water into gas', 'does nothing'], 'Water is unusual because ice is less dense than liquid water.'], ['Going from gas straight to solid is called…', ['deposition', 'sublimation', 'condensation', 'freezing'], 'Gas to solid is deposition.'], ['Going from solid straight to gas is called…', ['sublimation', 'deposition', 'melting', 'boiling'], 'Solid to gas is sublimation.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about the phase diagram.', 'Think about the phase diagram.', 'Think about the phase diagram.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qState, qProc, qProc, qBoil, fact].forEach(function (m) { var x = null; for (var t = 0; t < 30 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }
  var TINT = { solid: '#60a5fa', liquid: '#34d399', gas: '#f87171', 'supercritical fluid': '#c084fc' };

  window.CHEM_PHASEMAP = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🗺️ ' + txt(r) + '</div>' + (r.card === 'drop' ? '<div class="cpsm" style="text-align:center;margin:4px 0">⬇️ Pressure-drop card: the dot moves straight down.</div>' : r.card === 'mountain' ? '<div class="cpsm" style="text-align:center;margin:4px 0">⛰️ Mountain-top card: go across at the new pressure.</div>' : ''); }
    function pic(r, show) {
      var S = SUBS[r.S], s = '<svg viewBox="0 0 600 240" role="img" aria-label="Phase diagram: temperature across, pressure up on a log scale" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', x, y, k, cen = {};
      if (show) { for (x = 0; x < WW; x += 10) for (y = 0; y < HH; y += 10) { var T = S.tmin + (x + 5) / WW * (S.tmax - S.tmin), lp = S.lmax - (y + 5) / HH * (S.lmax - S.lmin), st = state(S, T, lp); s += '<rect x="' + (W0 + x) + '" y="' + (H0 + y) + '" width="10" height="10" fill="' + TINT[st] + '" opacity=".22"/>'; var c = cen[st] || (cen[st] = [0, 0, 0]); c[0] += W0 + x + 5; c[1] += H0 + y + 5; c[2]++; } }
      s += '<rect x="' + W0 + '" y="' + H0 + '" width="' + WW + '" height="' + HH + '" fill="none" stroke="#475569"/>';
      S.tticks.forEach(function (T) { var xx = px(S, T); s += '<line x1="' + xx + '" y1="' + (H0 + HH) + '" x2="' + xx + '" y2="' + (H0 + HH + 5) + '" stroke="#94a3b8"/><text x="' + xx + '" y="' + (H0 + HH + 18) + '" text-anchor="middle" font-size="11" fill="#cbd5e1">' + T + '</text>'; });
      S.pticks.forEach(function (l) { var yy = py(S, l); s += '<line x1="' + (W0 - 5) + '" y1="' + yy + '" x2="' + W0 + '" y2="' + yy + '" stroke="#94a3b8"/><text x="' + (W0 - 8) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="11" fill="#cbd5e1">' + g(Math.pow(10, l)) + '</text>'; });
      s += '<text x="' + (W0 + WW / 2) + '" y="236" text-anchor="middle" font-size="12" fill="#a4aaca">temperature (°C)</text><text x="14" y="' + (H0 + HH / 2) + '" font-size="12" fill="#a4aaca" transform="rotate(-90 14 ' + (H0 + HH / 2) + ')" text-anchor="middle">pressure (atm, log scale)</text>';
      lines(S).forEach(function (l, idx) { s += '<line x1="' + l[0].toFixed(1) + '" y1="' + l[1].toFixed(1) + '" x2="' + l[2].toFixed(1) + '" y2="' + l[3].toFixed(1) + '" stroke="' + (idx >= lines(S).length - 2 ? '#a78bfa" stroke-dasharray="5 4' : '#f1f5f9') + '" stroke-width="2.2"/>'; });
      s += '<line x1="' + W0 + '" y1="' + py(S, 0) + '" x2="' + (W0 + WW) + '" y2="' + py(S, 0) + '" stroke="#fbbf24" stroke-dasharray="2 5" opacity=".7"/><text x="' + (W0 + WW - 4) + '" y="' + (py(S, 0) - 4) + '" text-anchor="end" font-size="11" fill="#fbbf24">1 atm</text>';
      s += '<circle cx="' + px(S, S.tt) + '" cy="' + py(S, S.lt) + '" r="4" fill="#f1f5f9"/><text x="' + (px(S, S.tt) + 7) + '" y="' + (py(S, S.lt) + 14) + '" font-size="11" fill="#e2e8f0">triple point</text><circle cx="' + px(S, S.tc) + '" cy="' + py(S, S.lc) + '" r="4" fill="#f1f5f9"/><text x="' + (px(S, S.tc) - 6) + '" y="' + (py(S, S.lc) + 15) + '" text-anchor="end" font-size="11" fill="#e2e8f0">critical point</text>';
      if (show) Object.keys(cen).forEach(function (st) { var c = cen[st]; s += '<text x="' + (c[0] / c[2]).toFixed(0) + '" y="' + (c[1] / c[2]).toFixed(0) + '" text-anchor="middle" font-size="14" font-weight="800" fill="' + TINT[st] + '">' + st + '</text>'; });
      if (r.card === 'mountain') { var yy = py(S, Math.log10(r.P)); s += '<line x1="' + W0 + '" y1="' + yy + '" x2="' + (W0 + WW) + '" y2="' + yy + '" stroke="#38bdf8" stroke-dasharray="6 4" stroke-width="2"/><text x="' + (W0 + 6) + '" y="' + (yy - 5) + '" font-size="12" font-weight="800" fill="#38bdf8">' + r.P + ' atm</text>'; if (show) s += '<circle cx="' + px(S, lin(S.vi, Math.log10(r.P))) + '" cy="' + yy + '" r="7" fill="#fbbf24" stroke="#0b1020" stroke-width="2"/><text x="' + (px(S, lin(S.vi, Math.log10(r.P))) + 10) + '" y="' + (yy - 9) + '" font-size="12" font-weight="800" fill="#fbbf24">boils at about ' + r.tb + ' °C</text>'; return s + '</svg>'; }
      var ax = px(S, r.A.T), ay = py(S, r.A.lp), bx = px(S, r.B.T), by = py(S, r.B.lp);
      s += '<line x1="' + ax + '" y1="' + ay + '" x2="' + bx + '" y2="' + by + '" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="6 3"/><circle cx="' + ax + '" cy="' + ay + '" r="8" fill="#f1f5f9" stroke="#0b1020" stroke-width="2"/><text x="' + ax + '" y="' + (ay + 4) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#0b1020">A</text><circle cx="' + bx + '" cy="' + by + '" r="8" fill="#fbbf24" stroke="#0b1020" stroke-width="2"/><text x="' + bx + '" y="' + (by + 4) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#0b1020">B</text>';
      return s + '</svg>';
    }
    function lns(G, it) { var r = it.px, res = (G.px || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + (o.ok1 ? '✅' : '❌') + ' ' + (o.ok2 ? '✅' : '❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { phasemap: {
      title: 'Phase Diagram Explorer', icon: '🗺️', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 2 (phase diagrams, melting, boiling, sublimation, triple and critical points), fresh every game.',
      blurb: 'Read the pressure and temperature map. Where does the dot end up, and what is the change called?',
      soloNote: 'On the map, solid is cold and high pressure, gas is hot and low pressure, and liquid is in between. Crossing a line is a phase change.',
      how: ['Every round: a map of water or carbon dioxide. A sample starts at A and is heated, cooled, or squeezed to B. Vote its STATE at B and the NAME of the change.', 'State 40, change 40, plus up to 20 for right answers.', '⬇️ A pressure-drop card: the dot moves straight down, so a solid can skip the liquid. ⛰️ A mountain-top card: find water’s boiling point at the lower air pressure.'],
      solo: ['Every round: a map. A sample goes from A to B. Pick its state at B and the name of the change.', 'State 40, change 40, plus 20 for a right answer.', '⬇️ Pressure drop: straight down. ⛰️ Mountain top: lower pressure, lower boiling point.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 40 && !r; t++) r = build(i); it.px = r; },
      rows: function (q) { var r = q.px; if (!r) return []; return r.card === 'mountain' ? [{ key: 'a', title: '⛰️ Boiling temperature', def: r.o1[1][0], opts: r.o1 }, { key: 'b', title: '❓ Why is it different?', def: r.o2[0][0], opts: r.o2 }] : [{ key: 'a', title: '📍 State at B', def: 'gas', opts: r.o1 }, { key: 'b', title: '🔄 What is the change called?', def: 'boiling', opts: r.o2 }]; },
      pubx: function (q, it) { var r = it.px; q.px = { card: r.card, S: r.S, P: r.P, A: r.A, B: r.B, vertical: r.vertical, o1: r.o1, o2: r.o2 }; },
      pad: function (q) { return q.px ? card(q.px) : ''; },
      score: function (G, it, st) {
        var r = it.px; G.px = G.px || {}; var d1 = r.card === 'mountain' ? r.o1[1][0] : 'gas', d2 = r.card === 'mountain' ? r.o2[0][0] : 'boiling', w1 = r.card === 'mountain' ? 50 : 40, w2 = r.card === 'mountain' ? 30 : 40;
        if (!G.px[r.id]) G.px[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', d1)), b = String(api.vote(s, 'b', d2)), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? w1 : 0) + (ok2 ? w2 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.px[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.px, show = ph === 'show'; return card(r) + pic(r, show) + (show ? lns(G, it) : ''); }
    } };
  };
})();
