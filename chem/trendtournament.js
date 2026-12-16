/* 🏆 Trend Tournament (2026-12-16): idea 6 on dev/chem-game-ideas-2026-12-16c.html, a Unit 4 periodic-trends game for the class pack + solo.
   - Every round: a match between two elements. Teams vote which one has the LARGER atomic radius, the HIGHER ionization energy, or the HIGHER electronegativity, and WHY (protons pulling, or more energy levels).
   - Reveal: both atoms are drawn to scale with their energy levels, the real numbers show, and the winner advances.
   - Scoring: winner 50, reason 30, plus up to 20 for answers.
   - Chance: 🏆 a wild-card match (a final: all of the points are DOUBLED, except the answers bonus). 🕵️ an upset card: the names are hidden until the reveal, only the group and period are shown, so teams must use position on the table.
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  // sym, name, period, group, radius (pm), first ionization energy (kJ/mol), electronegativity (Pauling, null = none)
  var E = [['Li', 'lithium', 2, 1, 152, 520, 0.98], ['Be', 'beryllium', 2, 2, 112, 900, 1.57], ['B', 'boron', 2, 13, 85, 801, 2.04], ['C', 'carbon', 2, 14, 77, 1086, 2.55], ['N', 'nitrogen', 2, 15, 75, 1402, 3.04], ['O', 'oxygen', 2, 16, 73, 1314, 3.44], ['F', 'fluorine', 2, 17, 71, 1681, 3.98],
    ['Na', 'sodium', 3, 1, 186, 496, 0.93], ['Mg', 'magnesium', 3, 2, 160, 738, 1.31], ['Al', 'aluminum', 3, 13, 143, 578, 1.61], ['Si', 'silicon', 3, 14, 118, 787, 1.9], ['P', 'phosphorus', 3, 15, 110, 1012, 2.19], ['S', 'sulfur', 3, 16, 103, 1000, 2.58], ['Cl', 'chlorine', 3, 17, 99, 1251, 3.16],
    ['K', 'potassium', 4, 1, 227, 419, 0.82], ['Ca', 'calcium', 4, 2, 197, 590, 1.0], ['Br', 'bromine', 4, 17, 114, 1140, 2.96], ['Rb', 'rubidium', 5, 1, 248, 403, 0.82], ['Sr', 'strontium', 5, 2, 215, 550, 0.95], ['I', 'iodine', 5, 17, 133, 1008, 2.66], ['Cs', 'cesium', 6, 1, 265, 376, 0.79], ['Ba', 'barium', 6, 2, 222, 503, 0.89]].map(function (x, i) { return { s: x[0], n: x[1], p: x[2], g: x[3], r: x[4], ie: x[5], en: x[6], z: [3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 19, 20, 35, 37, 38, 53, 55, 56][i] }; });
  var MET = { r: { name: 'atomic radius', big: 'larger', unit: ' pm', key: 'r', pad: 'LARGER atomic radius' }, ie: { name: 'ionization energy', big: 'higher', unit: ' kJ/mol', key: 'ie', pad: 'HIGHER first ionization energy' }, en: { name: 'electronegativity', big: 'higher', unit: '', key: 'en', pad: 'HIGHER electronegativity' } };
  var BAD = [['B', 'Be'], ['Mg', 'Al'], ['N', 'O'], ['P', 'S']];
  var WHY = { 'r|per': 'It has fewer protons pulling on the same energy level, so it is larger', 'r|grp': 'It has more energy levels, so its outer electrons are farther out', 'ie|per': 'It has more protons pulling on the same energy level, so its electron is harder to remove', 'ie|grp': 'It has fewer energy levels, so its outer electron is closer and held tighter', 'en|per': 'It has more protons pulling on the same energy level, so it attracts shared electrons harder', 'en|grp': 'It has fewer energy levels, so its nucleus is closer to the shared electrons' };
  var WRONG = ['It has more neutrons', 'It has the larger atomic number, so it always wins', 'It is heavier, and heavier atoms always win', 'It is a metal, and metals always win', 'Its nucleus is bigger'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '4' } : null; }
  function val(e, m) { return e[m]; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'wild', 'pos']) : null) : force;
    for (var t = 0; t < 400; t++) {
      var m = pick(['r', 'ie', 'en']), A = pick(E), B = pick(E); if (A === B) continue; var per = A.p === B.p, grp = A.g === B.g; if (!per && !grp) continue;
      if (m === 'ie' && BAD.some(function (b) { return (A.s === b[0] && B.s === b[1]) || (A.s === b[1] && B.s === b[0]); })) continue;
      if (val(A, m) === val(B, m)) continue; var win = val(A, m) > val(B, m) ? 'A' : 'B', W = win === 'A' ? A : B, L = win === 'A' ? B : A;
      var type = per ? 'per' : 'grp', right = WHY[m + '|' + type] + (m === 'r' && type === 'per' ? '' : '');
      if (m === 'r') { if (type === 'per' && W.g > L.g) continue; if (type === 'grp' && W.p < L.p) continue; }
      if (m !== 'r') { if (type === 'per' && W.g < L.g) continue; if (type === 'grp' && W.p > L.p) continue; }
      if (card === 'wild' && Math.abs(A.z - B.z) < 2) continue;
      var wrongs = shuffle(WRONG).slice(0, 3), o = shuffle([right].concat(wrongs));
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), A: A, B: B, m: m, type: type, win: win, W: W, L: L, why: right, o: o, card: card, ans1: win, ans2: right };
    }
    return null;
  }
  function nameOf(e, hide) { return hide ? 'an element in Group ' + e.g + ', Period ' + e.p : '<b>' + e.n + '</b> (' + e.s + ')'; }
  function txt(r) { var hide = r.card === 'pos'; return (r.card === 'wild' ? '🏆 Final match: ' : '') + 'Which has the <b>' + MET[r.m].pad + '</b>: ' + nameOf(r.A, hide) + ' (Element A) or ' + nameOf(r.B, hide) + ' (Element B)? And why?'; }
  function why(r) { var v = function (e) { return e[r.m] + MET[r.m].unit; }; return '<b>' + r.W.n + '</b> (' + v(r.W) + ') beats ' + r.L.n + ' (' + v(r.L) + '). ' + r.why + '.'; }
  function qWin() { var r = build(5, null); if (!r) return null; return item('Which has the <b>' + MET[r.m].pad + '</b>: <b>' + r.A.n + '</b> or <b>' + r.B.n + '</b>?', [r.W.n, r.L.n, 'They are exactly equal', 'It cannot be predicted'], ['', 'Think about the trend across a period or down a group.', 'They are different.', 'Trends on the periodic table predict this.'], why(r)); }
  function qWhy() { var r = build(5, null); if (!r) return null; return item(r.W.n + ' has the ' + MET[r.m].pad.toLowerCase() + ' compared with ' + r.L.n + '. Why?', r.o.slice().sort(function (a, b) { return (b === r.why) - (a === r.why); }), ['', 'That is not what drives the trend.', 'That is not what drives the trend.', 'That is not what drives the trend.'], why(r)); }
  var FACTS = [['Going DOWN a group, atomic radius…', ['increases', 'decreases', 'stays the same', 'drops then rises'], 'Each row adds an energy level.'], ['Going ACROSS a period (left to right), atomic radius…', ['decreases', 'increases', 'stays the same', 'doubles'], 'More protons pull the same energy level in tighter.'], ['Going across a period, first ionization energy generally…', ['increases', 'decreases', 'stays the same', 'is random'], 'The electron is held more tightly.'], ['Which element has the highest electronegativity?', ['fluorine', 'cesium', 'oxygen', 'helium'], 'Fluorine is at the top right (not counting noble gases).'], ['Which element has the lowest ionization energy?', ['cesium', 'fluorine', 'helium', 'lithium'], 'Cesium is at the bottom left.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about energy levels and protons.', 'Think about energy levels and protons.', 'Think about energy levels and protons.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qWin, qWin, qWhy, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_TREND = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🏆 ' + txt(r) + '</div>' + (r.card === 'wild' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🏆 Final match: the points are doubled (not the answers bonus).</div>' : r.card === 'pos' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🕵️ Upset card: the names are hidden until the reveal. Use the group and period.</div>' : ''); }
    function atoms(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 240" role="img" aria-label="Two atoms drawn with their energy levels" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', scaleMax = 270;
      [[r.A, 150, '#f59e0b', 'A'], [r.B, 450, '#38bdf8', 'B']].forEach(function (x) { var e = x[0], cx = x[1], R = Math.min(100, 30 + e.r / 3.2), np = e.p;
        for (var k = np; k >= 1; k--) s += '<circle cx="' + cx + '" cy="105" r="' + ((show ? R : 18 + k * 14) * k / np).toFixed(1) + '" fill="none" stroke="' + x[2] + '" stroke-width="2" opacity="' + (0.35 + 0.65 * k / np).toFixed(2) + '"/>';
        s += '<circle cx="' + cx + '" cy="105" r="10" fill="#f87171"/><text x="' + cx + '" y="109" text-anchor="middle" font-size="11" font-weight="800" fill="#0b1020">+' + e.z + '</text>';
        s += '<text x="' + cx + '" y="18" text-anchor="middle" font-size="14" font-weight="800" fill="#e2e8f0">Element ' + x[3] + ' · ' + (r.card === 'pos' && !show ? 'Group ' + e.g + ', Period ' + e.p : e.n) + '</text>';
        s += '<text x="' + cx + '" y="222" text-anchor="middle" font-size="14" fill="#cbd5e1">' + (show ? MET[r.m].name + ': ' + e[r.m] + MET[r.m].unit + (e === r.W ? '  🏆' : '') : 'Period ' + e.p + ', Group ' + e.g + ' · ' + e.p + ' energy levels') + '</text>'; });
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.tr, res = (G.tr || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: Element ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', reason ' + (o.ok2 ? '✅' : '❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { trend: {
      title: 'Trend Tournament', icon: '🏆', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 4 (atomic radius, ionization energy, electronegativity trends), fresh every game.',
      blurb: 'Two elements face off. Use the periodic table to pick the winner, and say why.',
      soloNote: 'Across a period: more protons pull harder. Down a group: more energy levels.',
      how: ['Every round: a match between two elements. Vote which one has the larger radius, higher ionization energy, or higher electronegativity (Element A or B), and WHY (protons pulling, or energy levels).', 'Winner 50, reason 30, plus up to 20 for right answers.', '🏆 A final match: the points are doubled (not the answers bonus). 🕵️ An upset card: the names are hidden, so use the group and period.'],
      solo: ['Every round: a match between two elements. Pick which has the larger radius, higher ionization energy, or higher electronegativity, and WHY.', 'Winner 50, reason 30, plus 20 for a right answer.', '🏆 Final: doubled points. 🕵️ Upset: names hidden, use the group and period.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.tr = r; },
      rows: function (q) { var r = q.tr; if (!r) return []; var hide = r.card === 'pos'; return [{ key: 'a', title: '🏆 ' + MET[r.m].pad.replace('LARGER', 'Larger').replace('HIGHER', 'Higher').toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }) + ': which wins?', def: 'A', opts: [['A', 'Element A' + (hide ? '' : ' (' + r.A.n + ')')], ['B', 'Element B' + (hide ? '' : ' (' + r.B.n + ')')]] }, { key: 'b', title: '🧠 Why?', def: r.o[0], opts: r.o.map(function (x) { return [x, x]; }) }]; },
      pubx: function (q, it) { var r = it.tr; q.tr = { A: r.A, B: r.B, m: r.m, card: r.card, o: r.o, W: r.W, L: r.L, why: r.why }; },
      pad: function (q) { return q.tr ? card(q.tr) : ''; },
      score: function (G, it, st) {
        var r = it.tr; G.tr = G.tr || {}; var mul = r.card === 'wild' ? 2 : 1;
        if (!G.tr[r.id]) G.tr[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', 'A')), b = String(api.vote(s, 'b', r.o[0])), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: ((ok1 ? 50 : 0) + (ok2 ? 30 : 0)) * mul + Math.round(20 * s.mult) };
        });
        var res = G.tr[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.tr, show = ph === 'show'; return card(r) + atoms(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
