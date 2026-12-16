/* ☢️ Decay Chain Dash (2026-12-15): idea 6 on dev/chem-game-ideas-2026-12-15.html, a Unit 3 radioactive-decay game for the class pack + solo.
   - Every round: an unstable atom (from the real uranium-238, uranium-235 or thorium-232 chains) and a target atom further down the chain.
     Teams vote how many α (alpha) and how many β (beta) decays get there. The chart of isotopes is the board: x = protons, y = mass number.
   - Reveal: each team's atom hops along its own path: each α goes down-left (mass −4, protons −2), each β goes right (+1 proton). Land on the target to win the round.
   - Scoring: both counts right = 100 and the atom lands on the star. Only one count right = 40 (lands one off). Neither = 0. Plus up to 20 for answers.
   - Chance and risk: ☢️ a hot-atom card (some rounds): right pays ×1.5, wrong costs 20. 🔗 A chain bonus: every perfect round in a row adds +10 (up to +40) to the next one.
   - Answers matter: under half right = the hot-atom card doesn't help. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  // chains: [Z, A] for each isotope in decay order
  var CHAINS = [
    { n: 'uranium-238', iso: [[92, 238], [90, 234], [91, 234], [92, 234], [90, 230], [88, 226], [86, 222], [84, 218], [82, 214], [83, 214], [84, 214], [82, 210], [83, 210], [84, 210], [82, 206]] },
    { n: 'uranium-235', iso: [[92, 235], [90, 231], [91, 231], [89, 227], [90, 227], [88, 223], [86, 219], [84, 215], [82, 211], [83, 211], [81, 207], [82, 207]] },
    { n: 'thorium-232', iso: [[90, 232], [88, 228], [89, 228], [90, 228], [88, 224], [86, 220], [84, 216], [82, 212], [83, 212], [84, 212], [82, 208]] }];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sym(z) { var P = window.Chem && Chem.PT; return P && P[z - 1] ? P[z - 1].s : '?'; }
  function nameOf(z) { var P = window.Chem && Chem.PT; return P && P[z - 1] ? P[z - 1].n : ''; }
  function lab(z, a) { return sym(z) + '-' + a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '3' } : null; }
  function counts(s, t) { var a = (s[1] - t[1]) / 4, b = t[0] - s[0] + 2 * a; return { a: a, b: b }; }

  function round(i) {
    for (var tr = 0; tr < 100; tr++) {
      var ch = pick(CHAINS), n = ch.iso.length, si = Math.floor(Math.random() * (n - 2)), maxLen = i < 2 ? 4 : i < 5 ? 8 : 12, ti = si + 1 + Math.floor(Math.random() * Math.min(maxLen, n - 1 - si)), S = ch.iso[si], T = ch.iso[ti], c = counts(S, T);
      if (c.a < 1 || c.b < 0 || c.a !== Math.round(c.a)) continue;
      function opts(v) { var o = [v], alt = shuffle([v - 1, v + 1, v - 2, v + 2, v * 2, v + 3].filter(function (x) { return x >= 0 && x <= 14; })); alt.forEach(function (x) { if (o.length < 4 && o.indexOf(x) < 0) o.push(x); }); return o.sort(function (x, y) { return x - y; }); }
      var oa = opts(c.a), ob = opts(c.b); if (oa.length < 4 || ob.length < 4) continue;
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), chain: ch.n, S: S, T: T, a: c.a, b: c.b, oa: oa, ob: ob, hot: Math.random() < 0.25 };
    }
    return { id: i + '-x', chain: 'uranium-238', S: [92, 238], T: [82, 206], a: 8, b: 6, oa: [6, 7, 8, 9], ob: [4, 5, 6, 7], hot: false };
  }

  // ---------- Unit 3 questions ----------
  function qAlpha() { var ch = pick(CHAINS), k = Math.floor(Math.random() * (ch.iso.length - 1)), S = ch.iso[k], z = S[0] - 2, a = S[1] - 4; if (z < 80) return null;
    return item('<b>' + lab(S[0], S[1]) + '</b> undergoes <b>alpha decay</b>. What is the new atom?', [lab(z, a), lab(S[0] + 1, S[1]), lab(S[0] - 2, S[1]), lab(S[0] - 4, S[1] - 2)], ['', 'That is what beta decay does: protons +1 and the mass stays. Alpha takes away 2 protons and 2 neutrons.', 'The mass number must drop by 4 too: alpha is 4 particles.', 'Swapped: alpha is 2 protons (Z −2) and 4 total particles (A −4).'],
      'Alpha = a helium nucleus (2 protons + 2 neutrons). Protons: ' + S[0] + ' − 2 = ' + z + ' (' + sym(z) + '). Mass: ' + S[1] + ' − 4 = ' + a + '. New atom: <b>' + lab(z, a) + '</b>.'); }
  function qBeta() { var ch = pick(CHAINS), k = Math.floor(Math.random() * (ch.iso.length - 1)), S = ch.iso[k], z = S[0] + 1; if (z > 95) return null;
    return item('<b>' + lab(S[0], S[1]) + '</b> undergoes <b>beta decay</b>. What is the new atom?', [lab(z, S[1]), lab(S[0] - 1, S[1]), lab(S[0] - 2, S[1] - 4), lab(z, S[1] - 1)], ['', 'Beta decay turns a neutron into a PROTON, so Z goes up by 1, not down.', 'That is alpha decay.', 'The mass number stays the same in beta decay: only a neutron became a proton.'],
      'A neutron turns into a proton (and an electron flies out). Protons ' + S[0] + ' + 1 = ' + z + ' (' + sym(z) + '). Mass stays ' + S[1] + '. New atom: <b>' + lab(z, S[1]) + '</b>.'); }
  function qCount() { var r = round(5); return item('How many <b>alpha</b> decays take ' + lab(r.S[0], r.S[1]) + ' to ' + lab(r.T[0], r.T[1]) + '?', r.oa.map(String), ['', 'Each alpha takes the mass number down by 4. Divide the total drop by 4.', 'Each alpha takes the mass number down by 4. Divide the total drop by 4.', 'Each alpha takes the mass number down by 4. Divide the total drop by 4.'].slice(0, 4),
      'The mass drops ' + (r.S[1] - r.T[1]) + ' and each alpha takes 4: <b>' + r.a + ' alpha decays</b>. Then ' + r.b + ' beta decays fix the protons.') && (function () { var o = r.oa.slice(), right = o.indexOf(r.a); o.splice(right, 1); o.unshift(r.a); return item('How many <b>alpha</b> decays take ' + lab(r.S[0], r.S[1]) + ' to ' + lab(r.T[0], r.T[1]) + '?', o.map(String), ['', 'Each alpha takes the mass number down by 4. Divide the total drop by 4.', 'Each alpha takes the mass number down by 4. Divide the total drop by 4.', 'Each alpha takes the mass number down by 4. Divide the total drop by 4.'], 'The mass drops ' + (r.S[1] - r.T[1]) + ' and each alpha takes 4: <b>' + r.a + ' alpha decays</b>. Then ' + r.b + ' beta decays fix the protons.'); })(); }
  function qNeut() { var ch = pick(CHAINS), S = pick(ch.iso), n = S[1] - S[0]; return item('How many neutrons are in <b>' + lab(S[0], S[1]) + '</b>?', [String(n), String(S[1]), String(S[0]), String(n + S[0] - 82)], ['', 'That is the mass number (protons + neutrons).', 'That is the number of protons.', 'Neutrons = mass number − protons.'], 'Neutrons = ' + S[1] + ' − ' + S[0] + ' = <b>' + n + '</b>.'); }
  var FACTS = [['What is an alpha particle?', ['A helium nucleus (2 protons and 2 neutrons)', 'A fast electron', 'A high-energy light wave', 'A single proton'], 'Alpha particles are heavy and slow: paper stops them.'], ['What is a beta particle?', ['A fast electron from a neutron turning into a proton', 'A helium nucleus', 'A high-energy light wave', 'A single neutron'], 'A neutron becomes a proton, and the electron shoots out.'],
    ['Which radiation changes neither the protons nor the mass number?', ['Gamma', 'Alpha', 'Beta', 'All of them change both'], 'Gamma is just a burst of energy, so the atom stays the same atom.'], ['Which type of radiation is the MOST penetrating?', ['Gamma', 'Alpha', 'Beta', 'They all stop at paper'], 'Alpha is stopped by paper, beta by aluminum foil, and gamma needs thick lead or concrete.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about what the particle is.', 'Think about what the particle is.', 'Think about what the particle is.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 6; k++) [qAlpha, qAlpha, qBeta, qBeta, qCount, qNeut, fact].forEach(function (m) { var x = null; for (var t = 0; t < 8 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_DECAY = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">☢️ <b>' + lab(r.S[0], r.S[1]) + '</b> (the ' + r.chain + ' chain) must decay into <b>' + lab(r.T[0], r.T[1]) + '</b> ⭐. How many α and how many β?</div>' + (r.hot ? '<div class="cpsm" style="text-align:center;margin:4px 0">☢️ Hot-atom card: right ×1.5, wrong −20</div>' : ''); }
    function path(r, a, b) { var pts = [[r.S[0], r.S[1]]], z = r.S[0], A = r.S[1]; for (var i = 0; i < a; i++) { z -= 2; A -= 4; pts.push([z, A]); } for (var j = 0; j < b; j++) { z += 1; pts.push([z, A]); } return pts; }
    function pic(G, it, ph) {
      var r = it.dc, show = ph === 'show', res = show ? (G.dc || {})[r.id] || [] : [], still = api.calm(), n = G.score.length, paths = res.map(function (o) { return o && !o.none ? path(r, o.pa, o.pb) : null; }), all = [[r.S[0], r.S[1]], [r.T[0], r.T[1]]];
      paths.forEach(function (p) { if (p) p.forEach(function (q) { all.push(q); }); }); var zs = all.map(function (q) { return q[0]; }), as = all.map(function (q) { return q[1]; }), z0 = Math.min.apply(null, zs) - 1, z1 = Math.max.apply(null, zs) + 1, a0 = Math.min.apply(null, as) - 4, a1 = Math.max.apply(null, as) + 4;
      var W = 600, H = 300, X0 = 54, X1 = 580, Y0 = 266, Y1 = 14, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Chart of isotopes with each team’s decay path" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      function X(z) { return X0 + (X1 - X0) * (z - z0) / (z1 - z0); } function Y(a) { return Y0 - (Y0 - Y1) * (a - a0) / (a1 - a0); }
      for (var z = z0; z <= z1; z++) s += '<line x1="' + X(z) + '" y1="' + Y1 + '" x2="' + X(z) + '" y2="' + Y0 + '" stroke="#2a2f57"/><text x="' + X(z) + '" y="' + (Y0 + 14) + '" text-anchor="middle" font-size="11" fill="#a4aaca">' + z + '</text>';
      for (var a = Math.ceil(a0 / 4) * 4; a <= a1; a += 4) s += '<line x1="' + X0 + '" y1="' + Y(a) + '" x2="' + X1 + '" y2="' + Y(a) + '" stroke="#2a2f57"/><text x="' + (X0 - 5) + '" y="' + (Y(a) + 4) + '" text-anchor="end" font-size="11" fill="#a4aaca">' + a + '</text>';
      s += '<text x="' + ((X0 + X1) / 2) + '" y="' + (H - 4) + '" text-anchor="middle" font-size="12" fill="#cbd5e1">protons (atomic number) →</text><text x="12" y="' + Y1 + '" font-size="12" fill="#cbd5e1">mass ↑</text>';
      s += '<text x="' + X(r.S[0]) + '" y="' + (Y(r.S[1]) - 12) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">' + lab(r.S[0], r.S[1]) + '</text><circle cx="' + X(r.S[0]) + '" cy="' + Y(r.S[1]) + '" r="7" fill="#fff"/>';
      s += '<text x="' + X(r.T[0]) + '" y="' + (Y(r.T[1]) + 5) + '" text-anchor="middle" font-size="22">⭐</text><text x="' + (X(r.T[0]) + 14) + '" y="' + (Y(r.T[1]) + 4) + '" font-size="13" font-weight="800" fill="#fde047">' + lab(r.T[0], r.T[1]) + '</text>';
      paths.forEach(function (p, t) { if (!p) return; var col = TEAMS[t][1], pts = p.map(function (q) { return (X(q[0]) + (t - (n - 1) / 2) * 3).toFixed(1) + ' ' + (Y(q[1]) + (t - (n - 1) / 2) * 3).toFixed(1); }).join(' ');
        s += '<polyline points="' + pts + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linejoin="round" opacity=".85"' + (still ? '' : ' stroke-dasharray="900" stroke-dashoffset="900"><animate attributeName="stroke-dashoffset" from="900" to="0" dur="' + (0.8 + p.length * 0.22).toFixed(1) + 's" begin="' + (0.3 + t * 0.25).toFixed(2) + 's" fill="freeze"/></polyline>') + (still ? '/>' : '');
        var e = p[p.length - 1]; s += '<circle cx="' + (X(e[0]) + (t - (n - 1) / 2) * 3).toFixed(1) + '" cy="' + (Y(e[1]) + (t - (n - 1) / 2) * 3).toFixed(1) + '" r="8" fill="' + col + '" stroke="#fff" stroke-width="2"' + (still ? '/>' : ' opacity="0"><set attributeName="opacity" to="1" begin="' + (0.9 + p.length * 0.22 + t * 0.25).toFixed(2) + 's" fill="freeze"/></circle>'); });
      return s + '</svg><div class="cpsm" style="text-align:center">Each α: mass −4, protons −2 (down-left). Each β: protons +1 (right).</div>';
    }
    function lines(G, it) { var r = it.dc, res = (G.dc || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ Mass drop ' + (r.S[1] - r.T[1]) + ' ÷ 4 = <b>' + r.a + ' α</b>. Protons: ' + r.S[0] + ' − ' + (2 * r.a) + ' = ' + (r.S[0] - 2 * r.a) + ', needs ' + r.T[0] + ', so <b>' + r.b + ' β</b>.</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.pa + ' α, ' + o.pb + ' β → ' + lab(r.S[0] - 2 * o.pa + o.pb, r.S[1] - 4 * o.pa) + (o.ok ? ' ⭐ landed on the target!' : o.half ? ' (one count right: close)' : ' (a dead end)') + (o.chain ? ' · 🔗 chain +' + o.chain : '') + (o.hot ? (o.ok ? ' · ☢️ ×1.5' : ' · ☢️ −20') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { decay: {
      title: 'Decay Chain Dash', icon: '☢️', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 3 (alpha and beta decay, new atoms, neutrons, types of radiation), fresh every game.',
      blurb: 'Race a radioactive atom down the chart of isotopes. Vote how many alpha and beta decays land it on the target.',
      soloNote: 'Pick how many α and β decays reach the target. Each perfect round in a row adds a chain bonus.',
      how: ['Every round: an unstable atom and a target atom further down its real decay chain. The chart of isotopes is the board.', 'Everyone answers the question AND votes how many α (alpha) and how many β (beta) decays. Each α: mass −4, protons −2. Each β: protons +1.',
        'Both counts right = 100 and your atom lands on the target. One right = 40. Plus up to 20 for right answers.', '🔗 Every perfect round in a row adds +10 to the next one (up to +40). ☢️ A hot-atom card: right ×1.5, wrong −20. Under half right: the hot-atom card does not help.'],
      solo: ['Every round: an unstable atom and a target atom further down its real decay chain.', 'Pick how many α and how many β decays. Each α: mass −4, protons −2. Each β: protons +1.', 'Both right = 100 (it lands on the target), one right = 40, plus 20 for a right answer.', '🔗 Each perfect round in a row adds +10 (up to +40). ☢️ A hot-atom card: right ×1.5, wrong −20.'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.dc = round(i); },
      rows: function (q) { var r = q.dc; return r ? [{ key: 'a', title: 'α How many alpha decays?', def: String(r.oa[0]), opts: r.oa.map(function (v) { return [String(v), v + ' α']; }) }, { key: 'b', title: 'β How many beta decays?', def: String(r.ob[0]), opts: r.ob.map(function (v) { return [String(v), v + ' β']; }) }] : []; },
      pubx: function (q, it) { var r = it.dc; q.dc = { chain: r.chain, S: r.S, T: r.T, oa: r.oa, ob: r.ob, hot: r.hot }; },
      pad: function (q) { return q.dc ? card(q.dc) : ''; },
      score: function (G, it, st) {
        var r = it.dc; G.dc = G.dc || {}; if (!G.dcs) G.dcs = G.score.map(function () { return 0; });
        if (!G.dc[r.id]) G.dc[r.id] = st.map(function (s, t) {
          if (!s.n) { G.dcs[t] = 0; return { none: 1, pts: 0 }; } var pa = +api.vote(s, 'a', String(r.oa[0])), pb = +api.vote(s, 'b', String(r.ob[0])), okA = pa === r.a, okB = pb === r.b, ok = okA && okB, half = !ok && (okA || okB);
          var chain = ok ? 0 : 0, pts = (ok ? 100 : half ? 40 : 0) + Math.round(20 * s.mult), prevStreak = G.dcs[t]; if (ok) { chain = Math.min(40, 10 * prevStreak); pts += chain; G.dcs[t] = prevStreak + 1; } else G.dcs[t] = 0;
          var hot = r.hot && s.mult >= 0.5 - 1e-9; if (hot) pts = ok ? Math.round(pts * 1.5) : Math.max(0, pts - 20);
          return { pa: pa, pb: pb, ok: ok, half: half, chain: chain, hot: hot, pts: pts };
        });
        var res = G.dc[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok ? ' ⭐ on target' : o.half ? ' close' : ' dead end'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { return card(it.dc) + pic(G, it, ph) + (ph === 'show' ? lines(G, it) : '<div class="cpsm" style="text-align:center;margin-top:6px">Vote how many α and how many β.</div>'); }
    } };
  };
})();
