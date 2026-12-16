/* 🍬 Sugar Rush (2026-12-15): idea 5 on dev/chem-game-ideas-2026-12-15.html, a Unit 9 solubility-curve game for the class pack + solo.
   - Every round: a different solid, 100 g of water, and a temperature. Teams read the solubility curve and vote how many grams to add to make a SATURATED solution.
   - Reveal: the solid pours in. Add too little and there is still room. Add too much and the extra crystals fall to the bottom. The curve shows each team's pick as a dot.
   - Scoring: exactly saturated = 100. Too little = 60 × (grams ÷ saturated). Too much = 0, crystals fall.
   - Chance: ❄️ a cooling card (some rounds): the water cools to a lower temperature, so read the curve at the NEW temperature.
   - Answers matter: 75%+ right = a strainer catches the extra crystals (too much still scores 40). Under half right = clumpy powder (the best "too little" you can score is 40).
     Plus up to 20 for answers. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var CUR = {
    KNO3: { n: 'potassium nitrate', c: '#f2668b', d: [13, 21, 32, 46, 64, 85, 110, 138, 169, 202, 246] },
    NaNO3: { n: 'sodium nitrate', c: '#f5c537', d: [73, 80, 88, 96, 104, 114, 124, 134, 148, 161, 180] },
    NH4Cl: { n: 'ammonium chloride', c: '#3ecf8e', d: [29, 33, 37, 41, 46, 50, 55, 60, 66, 71, 77] },
    KCl: { n: 'potassium chloride', c: '#a685f2', d: [28, 31, 34, 37, 40, 43, 46, 48, 51, 54, 56] },
    NaCl: { n: 'sodium chloride', c: '#4ab0f5', d: [36, 36, 36, 36, 37, 37, 37, 38, 38, 39, 40] },
    KClO3: { n: 'potassium chlorate', c: '#f59e0b', d: [3, 5, 7, 10, 14, 19, 24, 30, 38, 46, 56] }
  };
  var KEYS = Object.keys(CUR);
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sol(k, T) { return CUR[k].d[T / 10]; }
  function fm(k) { return window.Chem && Chem.fmt ? Chem.fmt(k) : k; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '9' } : null; }

  function round(i) {
    for (var t = 0; t < 200; t++) {
      var k = pick(KEYS.filter(function (x) { return x !== 'NaCl' || Math.random() < 0.25; })), T1 = pick([20, 30, 40, 50, 60, 70, 80]), cool = i > 0 && Math.random() < 0.35, T2 = T1;
      if (cool) T2 = T1 - pick([10, 20, 30]); if (T2 < 10) continue;
      var A = sol(k, T2), A1 = sol(k, T1), up = sol(k, Math.min(100, T2 + 10)), dn = sol(k, Math.max(0, T2 - 10)), c = [A];
      [cool ? A1 : up, dn, Math.round(A * 0.6), Math.round(A * 1.25), Math.round(A * 1.6), Math.round(A * 0.8)].forEach(function (x) { if (c.length < 5 && x > 0 && c.every(function (y) { return Math.abs(y - x) >= Math.max(2, A * 0.07); })) c.push(x); });
      if (c.length < 5) continue; if (A < 8) continue;
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), k: k, T1: T1, T2: T2, cool: cool, A: A, opts: c.sort(function (a, b) { return a - b; }) };
    }
    return { id: i + '-x', k: 'KNO3', T1: 50, T2: 50, cool: false, A: 85, opts: [51, 68, 85, 106, 136] };
  }

  // ---------- Unit 9 questions ----------
  function qRead() { var k = pick(KEYS), T = pick([10, 20, 30, 40, 50, 60, 70, 80]), A = sol(k, T), o = [A, sol(k, Math.min(100, T + 20)), sol(k, Math.max(0, T - 20)), A * 2];
    return item('From the solubility curve: how many grams of <b>' + fm(k) + '</b> dissolve in 100 g of water at <b>' + T + ' °C</b>?', o.map(function (x) { return x + ' g'; }), ['', 'That is the value at a different temperature. Find ' + T + ' °C on the bottom axis first.', 'That is the value at a different temperature. Find ' + T + ' °C on the bottom axis first.', 'Read straight up from ' + T + ' °C to the curve, then straight across.'], 'At ' + T + ' °C the curve for ' + fm(k) + ' is at <b>' + A + ' g</b> per 100 g of water.'); }
  function qState() { var k = pick(KEYS), T = pick([20, 30, 40, 50, 60]), A = sol(k, T), kind = pick(['u', 's', 'x']), g = kind === 'u' ? Math.max(1, Math.round(A * 0.6)) : kind === 's' ? A : Math.round(A * 1.4), ans = { u: 'Unsaturated', s: 'Saturated', x: 'Supersaturated' }[kind];
    return item('<b>' + g + ' g</b> of ' + fm(k) + ' is dissolved in 100 g of water at <b>' + T + ' °C</b>. Is the solution unsaturated, saturated, or supersaturated?', [ans].concat(['Unsaturated', 'Saturated', 'Supersaturated'].filter(function (x) { return x !== ans; })).concat(['It depends on the volume']), ['', 'Compare to the curve value at this temperature.', 'Compare to the curve value at this temperature.', 'Use the curve, which is per 100 g of water.'], 'The curve at ' + T + ' °C is ' + A + ' g. ' + (kind === 'u' ? 'Below the curve: <b>unsaturated</b> (it can dissolve more).' : kind === 's' ? 'On the curve: <b>saturated</b>.' : 'Above the curve: <b>supersaturated</b> (more than normal is dissolved, an unstable solution).')); }
  function qCool() { var k = pick(KEYS.filter(function (x) { return x !== 'NaCl'; })), T1 = pick([50, 60, 70, 80]), T2 = T1 - pick([20, 30]); if (T2 < 10) return null; var r = sol(k, T1) - sol(k, T2);
    return item('100 g of water holds a <b>saturated</b> solution of ' + fm(k) + ' at <b>' + T1 + ' °C</b>. It is cooled to <b>' + T2 + ' °C</b>. How many grams of crystals form?', [r + ' g', sol(k, T1) + ' g', sol(k, T2) + ' g', (r * 2) + ' g'], ['', 'That is how much is dissolved at the start. Subtract what can stay dissolved when cool.', 'That is how much stays dissolved at the cool temperature. The crystals are the difference.', 'Subtract once: before − after.'],
      'At ' + T1 + ' °C: ' + sol(k, T1) + ' g. At ' + T2 + ' °C: ' + sol(k, T2) + ' g. The rest falls out: ' + sol(k, T1) + ' − ' + sol(k, T2) + ' = <b>' + r + ' g</b> of crystals.'); }
  function qWhich() { var T = pick([30, 50, 70]), a = pick(KEYS), b = pick(KEYS.filter(function (x) { return x !== a && sol(x, T) !== sol(a, T); })), hi = sol(a, T) > sol(b, T) ? a : b, lo = hi === a ? b : a;
    return item('At <b>' + T + ' °C</b>, which dissolves more in 100 g of water: ' + fm(a) + ' or ' + fm(b) + '?', [fm(hi), fm(lo), 'They dissolve the same amount', 'Neither dissolves'], ['', 'Compare the curves at ' + T + ' °C: the higher curve dissolves more.', 'Their curves are at different heights there.', 'Both dissolve some.'], fm(hi) + ' (' + sol(hi, T) + ' g) is higher than ' + fm(lo) + ' (' + sol(lo, T) + ' g) at ' + T + ' °C.'); }
  var FACTS = [['What happens to the solubility of most SOLIDS as the temperature rises?', ['It goes up', 'It goes down', 'It stays exactly the same for all', 'It disappears'], 'Most solids dissolve better in hot water. (Gases are the opposite.)'],
    ['What happens to the solubility of a GAS as the temperature rises?', ['It goes down', 'It goes up', 'It stays the same', 'It doubles'], 'Gases come out of warm water (warm soda goes flat faster).'],
    ['A solution has dissolved all it can at that temperature. It is…', ['saturated', 'unsaturated', 'diluted', 'a suspension'], 'Saturated = it holds the most it can at that temperature, and extra solute would just sink.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about the curve.', 'Think about the curve.', 'Think about the curve.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 6; k++) [qRead, qRead, qState, qCool, qWhich, fact].forEach(function (m) { var x = null; for (var t = 0; t < 8 && !x; t++) x = m(); if (x) out.push(x); }); return out; }

  window.CHEM_SUGAR = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🍬 Add <b>' + CUR[r.k].n + '</b> (' + fm(r.k) + ') to <b>100 g</b> of water at <b>' + r.T1 + ' °C</b>. Make it exactly <b>saturated</b>.</div>' + (r.cool ? '<div class="cpsm" style="text-align:center;margin:4px 0">❄️ Cooling card: the water cools to <b>' + r.T2 + ' °C</b> before the solid goes in. Read the curve at the NEW temperature.</div>' : ''); }
    function pic(G, it, ph) {
      var r = it.sr, show = ph === 'show', res = show ? (G.sr || {})[r.id] || [] : [], still = api.calm(), cur = CUR[r.k], mx = Math.max.apply(null, cur.d), ymax = Math.ceil(mx * 1.12 / 50) * 50 || 50, n = G.score.length;
      var X0 = 46, X1 = 330, Y0 = 200, Y1 = 14, s = '<svg viewBox="0 0 600 ' + (240 + (show ? 0 : 0)) + '" role="img" aria-label="Solubility curve and each team’s beaker" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      function X(T) { return X0 + (X1 - X0) * T / 100; } function Y(g) { return Y0 - (Y0 - Y1) * g / ymax; }
      for (var T = 0; T <= 100; T += 20) s += '<line x1="' + X(T) + '" y1="' + Y1 + '" x2="' + X(T) + '" y2="' + Y0 + '" stroke="#2a2f57"/><text x="' + X(T) + '" y="' + (Y0 + 15) + '" text-anchor="middle" font-size="12" fill="#a4aaca">' + T + '</text>';
      for (var g = 0; g <= ymax; g += ymax / 5) s += '<line x1="' + X0 + '" y1="' + Y(g) + '" x2="' + X1 + '" y2="' + Y(g) + '" stroke="#2a2f57"/><text x="' + (X0 - 5) + '" y="' + (Y(g) + 4) + '" text-anchor="end" font-size="12" fill="#a4aaca">' + Math.round(g) + '</text>';
      s += '<text x="' + ((X0 + X1) / 2) + '" y="232" text-anchor="middle" font-size="12" fill="#cbd5e1">temperature (°C)</text><text x="12" y="20" font-size="12" fill="#cbd5e1">g / 100 g water</text>';
      var pts = cur.d.map(function (v, j) { return X(j * 10).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ');
      s += '<polyline points="' + pts + '" fill="none" stroke="' + cur.c + '" stroke-width="3.5" stroke-linejoin="round"' + (show && !still ? ' stroke-dasharray="700" stroke-dashoffset="700"><animate attributeName="stroke-dashoffset" from="700" to="0" dur="1.6s" begin=".2s" fill="freeze"/></polyline>' : '/>');
      s += '<text x="' + (X1 + 4) + '" y="' + (Y(cur.d[10]) + 4) + '" font-size="13" font-weight="800" fill="' + cur.c + '">' + fm(r.k) + '</text>';
      if (r.cool) s += '<line x1="' + X(r.T1) + '" y1="' + Y1 + '" x2="' + X(r.T1) + '" y2="' + Y0 + '" stroke="#60a5fa" stroke-dasharray="4 5"/><text x="' + X(r.T1) + '" y="' + (Y1 + 10) + '" text-anchor="middle" font-size="11" fill="#60a5fa">was ' + r.T1 + '</text>';
      s += '<line x1="' + X(r.T2) + '" y1="' + Y(0) + '" x2="' + X(r.T2) + '" y2="' + Y(r.A) + '" stroke="#fde047" stroke-width="2" stroke-dasharray="5 4"/>';
      if (show) { s += '<circle cx="' + X(r.T2) + '" cy="' + Y(r.A) + '" r="6" fill="#fde047"/><text x="' + (X(r.T2) + 10) + '" y="' + (Y(r.A) - 8) + '" font-size="13" font-weight="800" fill="#fde047">saturated: ' + r.A + ' g</text>';
        res.forEach(function (o, t) { if (!o || o.none) return; var cx = X(r.T2) + (t % 4 - 1.5) * 9, cy = Y(o.g); s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="6" fill="' + TEAMS[t][1] + '" stroke="#fff" stroke-width="2"' + (still ? '/>' : ' opacity="0"><set attributeName="opacity" to="1" begin="' + (1.9 + t * 0.15).toFixed(2) + 's" fill="freeze"/></circle>'); }); }
      // team beakers
      var cols = Math.min(n, 4), bw = 250 / cols;
      for (var t = 0; t < n; t++) {
        var o = res[t], bx = 350 + (t % cols) * bw + bw / 2, by = 18 + Math.floor(t / cols) * 105, w = Math.min(46, bw - 10), st = !o || o.none ? 'wait' : o.kind;
        s += '<g transform="translate(' + bx + ' ' + by + ')"><text y="10" text-anchor="middle" font-size="13" font-weight="800" fill="' + TEAMS[t][1] + '">' + (G.solo ? '⭐ You' : TEAMS[t][2]) + '</text>' +
          '<path d="M' + (-w / 2) + ' 18 L' + (-w / 2 + 3) + ' 78 Q' + (-w / 2 + 4) + ' 84 ' + (-w / 2 + 12) + ' 84 L' + (w / 2 - 12) + ' 84 Q' + (w / 2 - 4) + ' 84 ' + (w / 2 - 3) + ' 78 L' + (w / 2) + ' 18" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>' +
          '<rect x="' + (-w / 2 + 3) + '" y="34" width="' + (w - 6) + '" height="48" rx="4" fill="' + (st === 'under' ? '#7dd3fc' : st === 'exact' ? '#a7f3d0' : st === 'over' ? '#7dd3fc' : '#475569') + '" opacity=".5"/>';
        if (st === 'over') for (var q = 0; q < 8; q++) s += '<circle cx="' + (-w / 2 + 8 + q * (w - 16) / 7) + '" cy="' + (still ? 77 - (q % 2) * 4 : 40) + '" r="3.5" fill="#f8fafc">' + (still ? '' : '<animate attributeName="cy" from="40" to="' + (77 - (q % 2) * 4) + '" dur="1.4s" begin="' + (1.2 + q * 0.07).toFixed(2) + 's" fill="freeze"/>') + '</circle>';
        s += '<text y="100" text-anchor="middle" font-size="12" fill="#e2e8f0">' + (st === 'wait' ? '' : st === 'exact' ? '🎯 saturated' : st === 'under' ? 'room left' : (o.strained ? 'strained' : 'crystals!')) + '</text></g>';
      }
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.sr, res = (G.sr || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ At ' + r.T2 + ' °C, ' + fm(r.k) + ' is saturated at <b>' + r.A + ' g</b> per 100 g of water' + (r.cool ? ' (not the ' + sol(r.k, r.T1) + ' g from ' + r.T1 + ' °C: the card cooled it)' : '') + '.</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0];
        if (o.none) return '<div><b>' + who + '</b>: no answers.</div>'; return '<div><b>' + who + '</b>: ' + o.g + ' g → ' + (o.kind === 'exact' ? '🎯 exactly saturated!' : o.kind === 'under' ? 'still room for ' + (r.A - o.g) + ' g more' : (o.strained ? (o.g - r.A) + ' g of extra crystals, caught by the strainer' : (o.g - r.A) + ' g of crystals fall to the bottom')) + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { sugar: {
      title: 'Sugar Rush', icon: '🍬', rounds: 8, secs: 75,
      qfrom: 'Questions: Unit 9 solubility curves (reading the curve, saturated or not, cooling and crystals), fresh every game.',
      blurb: 'Read the solubility curve and add exactly enough solid to make the water saturated. Too much and crystals fall.',
      soloNote: 'Read the curve and pick how many grams to add. Aim for exactly saturated.',
      how: ['Every round: a different solid, 100 g of water, and a temperature. Read the solubility curve and vote how many grams to add to make it exactly SATURATED.', 'Too little: there is still room. Too much: the extra crystals fall to the bottom.',
        '❄️ A cooling card (some rounds): the water cools before the solid goes in, so read the curve at the NEW temperature.', 'Exactly saturated = 100. Too little = up to 60. Too much = 0. Plus up to 20 for right answers.',
        '75% or more right: a strainer catches the extra crystals (too much still scores 40). Under half right: clumpy powder (the best “too little” you can score is 40).'],
      solo: ['Every round: a different solid, 100 g of water, and a temperature. Read the curve and pick how many grams make it exactly SATURATED.', 'Too little: there is still room. Too much: crystals fall.', '❄️ A cooling card: read the curve at the NEW temperature.',
        'Exactly saturated = 100, too little = up to 60, too much = 0, plus 20 for a right answer.', 'A right answer gives a strainer (too much scores 40). A wrong answer makes clumpy powder (too little scores at most 40).'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.sr = round(i); },
      rows: function (q) { var r = q.sr; return r ? [{ key: 'g', title: '🍬 How many grams to add?', def: String(r.opts[2]), opts: r.opts.map(function (v) { return [String(v), v + ' g']; }) }] : []; },
      pubx: function (q, it) { var r = it.sr; q.sr = { k: r.k, T1: r.T1, T2: r.T2, cool: r.cool, opts: r.opts }; },
      pad: function (q) { return q.sr ? card(q.sr) : ''; },
      score: function (G, it, st) {
        var r = it.sr; G.sr = G.sr || {};
        if (!G.sr[r.id]) G.sr[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var g = +api.vote(s, 'g', String(r.opts[2])), kind = g === r.A ? 'exact' : g < r.A ? 'under' : 'over', pts = Math.round(20 * s.mult), strained = false;
          if (kind === 'exact') pts += 100; else if (kind === 'under') { var u = Math.round(60 * g / r.A); pts += s.mult < 0.5 - 1e-9 ? Math.min(40, u) : u; } else if (s.mult >= 0.75 - 1e-9) { pts += 40; strained = true; }
          return { g: g, kind: kind, strained: strained, pts: pts };
        });
        var res = G.sr[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.kind === 'exact' ? ' 🎯' : o.kind === 'under' ? ' room left' : ' crystals'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { return card(it.sr) + pic(G, it, ph) + (ph === 'show' ? lines(G, it) : '<div class="cpsm" style="text-align:center;margin-top:6px">Read the curve. Vote how many grams to add.</div>'); }
    } };
  };
})();
