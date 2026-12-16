/* 💦 Solubility Splash (2026-12-16): idea 4 on dev/chem-game-ideas-2026-12-16e.html, a Unit 9 precipitation game for the class pack + solo.
   - Every round: two clear solutions are poured together (for example silver nitrate and sodium chloride). Teams vote whether a SOLID forms, and which compound it is.
   - Reveal: the solid settles at the bottom in its color, and the spectator ions stay floating.
   - Scoring: solid or not 30, which compound 50, plus up to 20 for answers.
   - Chance: 🕵️ a mystery-pair card (the observation and one solution are given, so teams pick the other solution). 🎈 a spectator card (teams vote which ions do NOT take part).
     Teams score by share right, so no one player sinks a team. Only common solubility rules are used; slightly soluble pairs are left out. */
(function () {
  'use strict';
  var CAT = { Na: { z: 1, nm: 'sodium' }, K: { z: 1, nm: 'potassium' }, Ag: { z: 1, nm: 'silver' }, Pb: { z: 2, nm: 'lead(II)' }, Ba: { z: 2, nm: 'barium' }, Cu: { z: 2, nm: 'copper(II)' }, Ca: { z: 2, nm: 'calcium' } };
  var AN = { NO3: { f: 'NO₃', z: 1, p: 1, nm: 'nitrate' }, Cl: { f: 'Cl', z: 1, p: 0, nm: 'chloride' }, SO4: { f: 'SO₄', z: 2, p: 1, nm: 'sulfate' }, OH: { f: 'OH', z: 1, p: 1, nm: 'hydroxide' }, CO3: { f: 'CO₃', z: 2, p: 1, nm: 'carbonate' }, I: { f: 'I', z: 1, p: 0, nm: 'iodide' } };
  var INS = { Ag: { Cl: 'white', I: 'yellow' }, Pb: { Cl: 'white', SO4: 'white', OH: 'white', CO3: 'white', I: 'yellow' }, Ba: { SO4: 'white', CO3: 'white' }, Cu: { OH: 'blue' }, Ca: { CO3: 'white' } };
  var AMB = { 'Ag.SO4': 1, 'Ag.OH': 1, 'Ag.CO3': 1, 'Cu.CO3': 1, 'Cu.I': 1, 'Ca.SO4': 1, 'Ca.OH': 1 }, XOK = { Ag: ['NO3'], Pb: ['NO3'], Ba: ['NO3', 'Cl'], Ca: ['NO3', 'Cl'], Cu: ['NO3', 'Cl', 'SO4'], Na: ['NO3', 'Cl', 'SO4'], K: ['NO3', 'Cl', 'SO4'] };
  var RULE = { Cl: 'Chlorides are soluble EXCEPT with Ag⁺ and Pb²⁺.', I: 'Iodides are soluble EXCEPT with Ag⁺ and Pb²⁺.', SO4: 'Sulfates are soluble EXCEPT with Ba²⁺ and Pb²⁺.', OH: 'Hydroxides are NOT soluble, except with Na⁺, K⁺, and Ba²⁺.', CO3: 'Carbonates are NOT soluble, except with Na⁺ and K⁺.', NO3: 'All nitrates are soluble.' };
  var SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { 1: '', 2: '²', 3: '³' };
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '9' } : null; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function sub(n) { return n > 1 ? SUB[n] : ''; }
  function F(m, y) { var z = CAT[m].z, w = AN[y].z, d = gcd(z, w), cm = w / d, an = z / d, a = AN[y]; return m + sub(cm) + (a.p && an > 1 ? '(' + a.f + ')' + sub(an) : a.f + sub(an)); }
  function catIon(m) { return m + SUP[CAT[m].z] + '⁺'; }
  function anIon(y) { return AN[y].f + SUP[AN[y].z] + '⁻'; }
  function nm(m, y) { return CAT[m].nm + ' ' + AN[y].nm; }
  function solid(m, y) { return INS[m] && INS[m][y] || null; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'mystery', 'spectator']) : null) : force;
    for (var t = 0; t < 600; t++) {
      var M = pick(['Ag', 'Pb', 'Ba', 'Cu', 'Ca', 'Ag', 'Pb', 'Ba', 'Cu', 'Na', 'K']), Y = pick(['Cl', 'SO4', 'OH', 'CO3', 'I']), N = pick(['Na', 'K']), X = pick(XOK[M]);
      if (M === N || X === Y || AMB[M + '.' + Y]) continue;
      var col = solid(M, Y), id = i + '-' + Math.random().toString(36).slice(2, 7), o1, o2, fMY = F(M, Y), fNX = F(N, X), fMX = F(M, X), fNY = F(N, Y);
      if (card && !col) continue;
      if (card === 'mystery') { X = 'NO3'; }
      fNX = F(N, X); fMX = F(M, X);
      o2 = shuffle([[fMY, fMY], [fNX, fNX], [fMX, fMX], [fNY, fNY]]).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).concat([['none', 'No solid forms']]);
      if (new Set(o2.map(function (x) { return x[0]; })).size !== 5) continue;
      if (card === 'mystery') {
        var wr = ['Na', 'K', 'Ag', 'Pb', 'Ba', 'Cu', 'Ca'].filter(function (m) { return m !== M && !solid(m, Y) && !AMB[m + '.' + Y]; }); if (wr.length < 2) continue;
        o1 = [M].concat(shuffle(wr).slice(0, 4)).sort().map(function (m) { return [m, F(m, 'NO3')]; });
      } else if (card === 'spectator') o1 = [[catIon(N) + ' and ' + anIon(X), catIon(N) + ' and ' + anIon(X)], [catIon(M) + ' and ' + anIon(Y), catIon(M) + ' and ' + anIon(Y)], [catIon(M) + ' and ' + anIon(X), catIon(M) + ' and ' + anIon(X)], [catIon(N) + ' and ' + anIon(Y), catIon(N) + ' and ' + anIon(Y)], ['all', 'All four ions take part']].sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
      else o1 = [['yes', 'Yes, a solid forms'], ['no', 'No, everything stays dissolved']];
      return { id: id, card: card, M: M, N: N, X: X, Y: Y, col: col, o1: o1, o2: o2, ans1: card === 'mystery' ? M : card === 'spectator' ? catIon(N) + ' and ' + anIon(X) : col ? 'yes' : 'no', ans2: col ? fMY : 'none' };
    }
    return null;
  }
  function sol(m, x) { return '<b>' + nm(m, x) + ' (' + F(m, x) + ')</b>'; }
  function txt(r) {
    if (r.card === 'mystery') return 'A clear solution is added to <b>' + nm(r.N, r.Y) + ' (' + F(r.N, r.Y) + ')</b>, and a <b>' + r.col + ' solid</b> forms. The unknown solution is one of the nitrates below. Which one was it, and what is the solid?';
    var mix = 'Two clear solutions are mixed: ' + sol(r.M, r.X) + ' and ' + sol(r.N, r.Y) + '. ';
    return mix + (r.card === 'spectator' ? 'A solid forms. Which ions are the <b>spectators</b> (they do NOT take part), and what is the solid?' : 'Does a solid form, and which compound is the solid?');
  }
  function why(r) {
    var rx = F(r.M, r.X) + ' + ' + F(r.N, r.Y) + ' → ' + F(r.M, r.Y) + ' + ' + F(r.N, r.X) + '. ';
    if (r.card === 'mystery') return 'Only <b>' + F(r.M, 'NO3') + '</b> forms a solid with ' + F(r.N, r.Y) + ': ' + F(r.M, r.Y) + ' (' + r.col + '). ' + RULE[r.Y] + ' The other nitrates stay dissolved.';
    if (!r.col) return rx + 'Both products are soluble: ' + (CAT[r.M].z === 1 && (r.M === 'Na' || r.M === 'K') ? 'sodium and potassium compounds are always soluble.' : RULE[r.Y]) + ' <b>No solid forms.</b> Every ion stays dissolved.';
    return rx + RULE[r.Y] + ' So <b>' + F(r.M, r.Y) + '</b> (' + nm(r.M, r.Y) + ') is the ' + r.col + ' solid. The ions left floating, the <b>spectators</b>, are <b>' + catIon(r.N) + '</b> and <b>' + anIon(r.X) + '</b>.';
  }
  function qSolid() { var r = build(5, null); if (!r) return null; return item(txt(r).replace(' Does a solid form, and which compound is the solid?', ' Does a solid form?'), [r.ans1 === 'yes' ? 'Yes, a solid forms' : 'No, everything stays dissolved', r.ans1 === 'yes' ? 'No, everything stays dissolved' : 'Yes, a solid forms', 'Only if the solutions are heated', 'It depends on the colors'], ['', 'Check the solubility rules for the NEW compounds.', 'Mixing alone does not decide it. Check the rules.', 'Color does not decide it.'], why(r)); }
  function qWhich() { var r = build(5, null); if (!r || !r.col) return null; var c = r.o2.map(function (x) { return x[1]; }).filter(function (x) { return x !== F(r.M, r.Y) && x !== 'No solid forms'; }).slice(0, 3); return item(txt(r).replace(' Does a solid form, and which compound is the solid?', ' A solid forms. Which compound is the solid?'), [F(r.M, r.Y)].concat(c), ['', 'That product is soluble.', 'That product is soluble, or it is a starting compound.', 'That product is soluble, or it is a starting compound.'], why(r)); }
  function qSpect() { var r = build(5, 'spectator'); if (!r) return null; var c = r.o1.map(function (x) { return x[1]; }).filter(function (x) { return x !== r.ans1; }).slice(0, 3); return item(txt(r).replace(' and what is the solid?', '?'), [r.ans1].concat(c), ['', 'Spectators are the ions that stay dissolved on both sides.', 'Spectators are the ions that stay dissolved on both sides.', 'Spectators are the ions that stay dissolved on both sides.'], why(r)); }
  var FACTS = [['Are all nitrate compounds soluble?', ['Yes, always', 'No, only with sodium', 'No, only the silver ones', 'Only when hot'], 'All nitrates are soluble.'], ['A precipitate is…', ['a solid that forms when two solutions are mixed', 'a gas that bubbles out', 'a liquid layer on top', 'a color change only'], 'The insoluble product settles out.'], ['Spectator ions are the ions that…', ['stay dissolved and do not take part', 'make the solid', 'turn into gas', 'are always positive'], 'They are in the mixture but unchanged.'], ['Which compound is NOT soluble?', ['AgCl', 'NaCl', 'KNO₃', 'CuSO₄'], 'Silver chloride is an insoluble chloride.'], ['Are compounds of sodium soluble?', ['Yes, always', 'No, never', 'Only the chlorides', 'Only the carbonates'], 'All sodium and potassium compounds are soluble.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about the solubility rules.', 'Think about the solubility rules.', 'Think about the solubility rules.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qSolid, qSolid, qWhich, qSpect, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }
  var COL = { white: '#f1f5f9', yellow: '#fde047', blue: '#38bdf8' };

  window.CHEM_SPLASH = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">💦 ' + txt(r) + '</div>' + (r.card === 'mystery' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🕵️ Mystery-pair card: which solution would make that solid?</div>' : r.card === 'spectator' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🎈 Spectator card: find the ions that stay the same.</div>' : ''); }
    function pill(x, y, t, c) { return '<rect x="' + (x - 26) + '" y="' + (y - 11) + '" width="52" height="22" rx="11" fill="' + c + '" opacity=".9"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#0b1020">' + t + '</text>'; }
    function beaker(x, w, label, ions, tint) { var s = '<path d="M' + x + ' 40 V200 Q' + x + ' 210 ' + (x + 10) + ' 210 H' + (x + w - 10) + ' Q' + (x + w) + ' 210 ' + (x + w) + ' 200 V40" fill="none" stroke="#cbd5e1" stroke-width="3"/><rect x="' + (x + 2) + '" y="90" width="' + (w - 4) + '" height="118" fill="' + tint + '" opacity=".3"/>'; ions.forEach(function (n, k) { s += pill(x + w / 2, 115 + k * 30, n[0], n[1]); }); return s + '<text x="' + (x + w / 2) + '" y="230" text-anchor="middle" font-size="12" font-weight="800" fill="#e2e8f0">' + label + '</text>'; }
    function pic(r, show) {
      var CC = '#fbbf24', AC = '#a7f3d0', s = '<svg viewBox="0 0 600 240" role="img" aria-label="Two solutions poured together" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', one = r.card === 'mystery' ? beaker(20, 130, 'unknown solution', [['?', '#94a3b8']], '#94a3b8') : beaker(20, 130, F(r.M, r.X), [[catIon(r.M), CC], [anIon(r.X), AC]], '#38bdf8');
      s += one + '<text x="165" y="130" text-anchor="middle" font-size="24" fill="#a4aaca">+</text>' + beaker(180, 130, F(r.N, r.Y), [[catIon(r.N), CC], [anIon(r.Y), AC]], '#38bdf8') + '<text x="330" y="130" text-anchor="middle" font-size="26" fill="#a4aaca">➜</text>';
      if (!show) return s + '<path d="M360 40 V200 Q360 210 370 210 H570 Q580 210 580 200 V40" fill="none" stroke="#cbd5e1" stroke-width="3"/><text x="470" y="130" text-anchor="middle" font-size="50" fill="#6b7299">?</text></svg>';
      s += '<path d="M360 40 V200 Q360 210 370 210 H570 Q580 210 580 200 V40" fill="none" stroke="#cbd5e1" stroke-width="3"/><rect x="362" y="90" width="216" height="118" fill="#38bdf8" opacity=".25"/>' + pill(430, 115, catIon(r.N), CC) + pill(430, 145, anIon(r.X), AC) + '<text x="470" y="230" text-anchor="middle" font-size="13" font-weight="800" fill="#86efac">' + (r.col ? F(r.M, r.Y) + ' (' + r.col + ' solid)' : 'no solid: everything stays dissolved') + '</text>';
      if (r.col) for (var k = 0; k < 22; k++) s += '<circle cx="' + (480 + (k % 8) * 12) + '" cy="' + (200 - Math.floor(k / 8) * 11) + '" r="6" fill="' + COL[r.col] + '" stroke="#475569"/>';
      else s += pill(520, 115, catIon(r.M), CC) + pill(520, 145, anIon(r.Y), AC);
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.sp, res = (G.sp || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + (o.ok1 ? '✅' : '❌') + ', ' + (o.b === 'none' ? 'no solid' : o.b) + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { splash: {
      title: 'Solubility Splash', icon: '💦', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 9 (solubility rules, precipitates, spectator ions), fresh every game.',
      blurb: 'Pour two clear solutions together. Does a solid appear, and what is it?',
      soloNote: 'Check the NEW compounds. Nitrates and compounds of Na⁺ and K⁺ are always soluble. Chlorides: not with Ag⁺ or Pb²⁺. Sulfates: not with Ba²⁺ or Pb²⁺. Hydroxides and carbonates are mostly NOT soluble.',
      how: ['Every round: two clear solutions are mixed. Vote whether a SOLID forms and which compound it is.', 'Solid or not 30, which compound 50, plus up to 20 for right answers.', '🕵️ A mystery-pair card: you see the observation and one solution, then pick the other. 🎈 A spectator card: vote which ions do NOT take part.'],
      solo: ['Every round: two clear solutions are mixed. Pick whether a solid forms and which compound it is.', 'Solid or not 30, which compound 50, plus 20 for a right answer.', '🕵️ Mystery pair: pick the other solution. 🎈 Spectators: which ions stay the same?'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 40 && !r; t++) r = build(i); it.sp = r; },
      rows: function (q) { var r = q.sp; if (!r) return []; return [{ key: 'a', title: r.card === 'mystery' ? '🕵️ Which solution was it?' : r.card === 'spectator' ? '🎈 Spectator ions' : '💦 Does a solid form?', def: r.o1[0][0], opts: r.o1 }, { key: 'b', title: '🧂 Which compound is the solid?', def: r.o2[0][0], opts: r.o2 }]; },
      pubx: function (q, it) { var r = it.sp; q.sp = { card: r.card, M: r.M, N: r.N, X: r.X, Y: r.Y, col: r.card === 'mystery' ? r.col : null, o1: r.o1, o2: r.o2 }; if (r.card === 'mystery') { q.sp.M = 'Na'; } },
      pad: function (q) { return q.sp ? card(q.sp) : ''; },
      score: function (G, it, st) {
        var r = it.sp; G.sp = G.sp || {};
        if (!G.sp[r.id]) G.sp[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.o1[0][0])), b = String(api.vote(s, 'b', r.o2[0][0])), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 30 : 0) + (ok2 ? 50 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.sp[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.sp, show = ph === 'show'; return card(r) + pic(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
