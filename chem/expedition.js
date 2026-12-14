/* 🧭 Element Expedition (2026-12-13): idea 3 on dev/chem-game-ideas-2026-12-12.html, a Unit 4 periodic-trends map game for the class pack + solo.
   - The map is the main-group periodic table (periods 2-6; groups 1, 2, 13-18). Each team has an explorer. Squares are fogged until someone lands.
   - Every round: everyone answers a question AND the team votes (1) a direction, written only as a trend ("bigger atomic radius, same group" = down),
     and (2) how far: 1, 2 or 3 squares. Reading the trend right is how you go where you meant to go.
   - Hidden in the fog: 💎 treasure (60), 🪙 coins (20), 🌪️ storms (−25 and blown back) and ✨ shortcuts (a tunnel to a random unexplored square).
     The board is different every game. 📡 each explorer's scanner shows how many treasures are hidden next to it.
   - When a treasure is found, its family lights up with its name (alkali metals, halogens…).
   - Answers matter: 75%+ right = steady boots (storms can't touch you); under half right = fog (you move only 1 square). Plus up to 20 for answers. */
(function () {
  'use strict';
  var GROUPS = [1, 2, 13, 14, 15, 16, 17, 18], PERS = [2, 3, 4, 5, 6], NR = 5, NC = 8;
  var FAM = ['Alkali metals', 'Alkaline earth metals', 'Boron group', 'Carbon group', 'Nitrogen group', 'Oxygen group', 'Halogens', 'Noble gases'];
  var DIRS = { u: [-1, 0], d: [1, 0], l: [0, -1], r: [0, 1] }, DN = { u: '⬆️ up', d: '⬇️ down', l: '⬅️ left', r: '➡️ right' };
  var PHR = {
    u: ['Smaller atomic radius, same group', 'Higher ionization energy, same group', 'Higher electronegativity, same group', 'Fewer energy levels (shells)', 'Less metallic, same group'],
    d: ['Bigger atomic radius, same group', 'Lower ionization energy, same group', 'More energy levels (shells)', 'Lower electronegativity, same group', 'More reactive metal, same group (groups 1-2)'],
    r: ['Higher electronegativity, same period', 'Smaller atomic radius, same period', 'More valence electrons, same period', 'Higher ionization energy, same period', 'Toward the nonmetals, same period'],
    l: ['Bigger atomic radius, same period', 'Fewer valence electrons, same period', 'Lower ionization energy, same period', 'More metallic, same period', 'Toward the alkali metals, same period'] };
  var STARTS = [[2, 0], [2, 7], [0, 3], [4, 4], [0, 0], [4, 7], [4, 0], [0, 7]];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(r, c) { var P = window.Chem && Chem.PT; if (!P) return null; for (var i = 0; i < P.length; i++) if (P[i].per === PERS[r] && P[i].g === GROUPS[c]) return P[i]; return null; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '4' } : null; }

  // ---------- Unit 4 questions ----------
  function cell() { return [Math.floor(Math.random() * NR), Math.floor(Math.random() * NC)]; }
  function qRadius() {
    var same = Math.random() < 0.5, a = cell(), list = [];
    if (same) { var rows = shuffle([0, 1, 2, 3, 4]).slice(0, 3); list = rows.map(function (r) { return [r, a[1]]; }); }
    else { var cols = shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 3); list = cols.map(function (c) { return [a[0], c]; }); }
    var big = Math.random() < 0.5, key = function (p) { return same ? p[0] : -p[1]; };
    list.sort(function (x, y) { return key(y) - key(x); }); if (!big) list.reverse();
    var e = list.map(function (p) { return el(p[0], p[1]); }); if (e.some(function (x) { return !x; })) return null;
    var word = ['largest atomic radius', 'smallest atomic radius', 'lowest ionization energy', 'highest ionization energy'][big ? pick([0, 2]) : pick([1, 3])], ie = /ionization/.test(word);
    return item('Which has the <b>' + word + '</b>: ' + shuffle(e).map(function (x) { return x.s; }).join(', ') + '?', [e[0].s, e[2].s, e[1].s, 'They are all the same'],
      ['', 'That is the opposite end of the trend.', 'That one is in the middle.', (same ? 'Same group' : 'Same period') + ', but the ' + (same ? 'shells' : 'protons') + ' change, so ' + (ie ? 'ionization energy' : 'radius') + ' changes.'],
      (same ? 'Same group: going down adds shells, so atoms get bigger and electrons are easier to remove.' : 'Same period: going right adds protons that pull the electrons in tighter, so atoms get smaller and electrons are harder to remove.') + ' Answer: <b>' + e[0].s + '</b>.');
  }
  function qEN() {
    var r = Math.floor(Math.random() * NR), c = shuffle([0, 1, 2, 3, 4, 5, 6]).slice(0, 2), a = el(r, Math.max(c[0], c[1])), b = el(r, Math.min(c[0], c[1])); if (!a || !b) return null;
    return item('Which is MORE electronegative: <b>' + (Math.random() < 0.5 ? a.s + ' or ' + b.s : b.s + ' or ' + a.s) + '</b>?', [a.s, b.s, 'Neither', 'You can’t tell from the table'],
      ['', 'Electronegativity goes UP to the right across a period.', 'They are in the same period, so one is farther right and pulls harder.', 'You can: farther right (and higher up) = more electronegative.'],
      'Same period, ' + a.s + ' is farther right, so it pulls shared electrons harder: <b>' + a.s + '</b>. (Fluorine is the most electronegative of all.)');
  }
  function qFam() { var c = Math.floor(Math.random() * NC), e = el(Math.floor(Math.random() * NR), c); if (!e) return null; var o = shuffle(FAM.filter(function (f) { return f !== FAM[c]; })).slice(0, 3);
    return item('<b>' + e.n + ' (' + e.s + ')</b> is in which family?', [FAM[c], o[0], o[1], o[2]], ['', 'Look at its column (group ' + GROUPS[c] + ').', 'Look at its column (group ' + GROUPS[c] + ').', 'Look at its column (group ' + GROUPS[c] + ').'], e.s + ' is in group ' + GROUPS[c] + ': the <b>' + FAM[c].toLowerCase() + '</b>.'); }
  var CH = { 1: '+1', 2: '+2', 13: '+3', 15: '−3', 16: '−2', 17: '−1' };
  function qVal() { var c = pick([0, 1, 2, 3, 4, 5, 6]), e = el(Math.floor(Math.random() * 3), c); if (!e) return null; var v = GROUPS[c] > 12 ? GROUPS[c] - 10 : GROUPS[c];
    if (CH[GROUPS[c]] && Math.random() < 0.5) { var o = ['+1', '+2', '+3', '−3', '−2', '−1'].filter(function (x) { return x !== CH[GROUPS[c]]; });
      return item('What ion does <b>' + e.s + '</b> usually form?', [e.s + '<sup>' + CH[GROUPS[c]] + '</sup>', e.s + '<sup>' + pick(o) + '</sup>', e.s + '<sup>' + (CH[GROUPS[c]].charAt(0) === '+' ? '−' : '+') + CH[GROUPS[c]].slice(1) + '</sup>', e.s + ' (no ion)'],
        ['', 'Count valence electrons: ' + v + '.', 'Metals lose electrons (+), nonmetals gain them (−).', 'Main-group atoms gain or lose electrons to get 8, like a noble gas.'],
        e.s + ' has ' + v + ' valence electron' + (v > 1 ? 's' : '') + '. It ' + (v <= 3 ? 'loses ' + v : 'gains ' + (8 - v)) + ' to match a noble gas: <b>' + e.s + '<sup>' + CH[GROUPS[c]] + '</sup></b>.'); }
    var pr = [[String(v), ''], [String(8 - v), 'That is how many it needs to reach 8.'], [String(GROUPS[c]), 'For groups 13-18, subtract 10 from the group number.'], [String(e.per), 'That is the period (number of shells), not the valence electrons.'], [String(v + 1), 'Count again from the group number.'], ['0', 'Every main-group atom has at least 1 valence electron.']], seenV = {};
    pr = pr.filter(function (x) { if (seenV[x[0]]) return false; seenV[x[0]] = 1; return true; }).slice(0, 4);
    return item('How many valence electrons does <b>' + e.s + '</b> have?', pr.map(function (x) { return x[0]; }), pr.map(function (x) { return x[1]; }),
      'Group ' + GROUPS[c] + (GROUPS[c] > 12 ? ' → ' + GROUPS[c] + ' − 10' : '') + ' = <b>' + v + '</b> valence electron' + (v > 1 ? 's' : '') + '.'); }
  function qMetal() { var x = pick([['Si', 'metalloid'], ['As', 'metalloid'], ['B', 'metalloid'], ['Na', 'metal'], ['Ca', 'metal'], ['Al', 'metal'], ['S', 'nonmetal'], ['Br', 'nonmetal'], ['N', 'nonmetal'], ['Ne', 'nonmetal']]);
    var o = ['metal', 'nonmetal', 'metalloid'].filter(function (k) { return k !== x[1]; });
    return item('Is <b>' + x[0] + '</b> a metal, a nonmetal or a metalloid?', [x[1], o[0], o[1], 'a noble gas only'].slice(0, x[0] === 'Ne' ? 3 : 4), ['', 'Find the staircase line: metals are left of it, nonmetals right, metalloids touch it.', 'Find the staircase line: metals are left of it, nonmetals right, metalloids touch it.', 'Noble gases are nonmetals.'].slice(0, x[0] === 'Ne' ? 3 : 4),
      x[0] + ' is a <b>' + x[1] + '</b>. Metalloids sit on the staircase (B, Si, Ge, As, Sb, Te).'); }
  function bank() {
    var out = [], makers = [qRadius, qRadius, qRadius, qEN, qEN, qFam, qFam, qVal, qVal, qMetal];
    for (var k = 0; k < 5; k++) makers.forEach(function (mk) { var x = null; for (var t = 0; t < 10 && !x; t++) { try { x = mk(); } catch (e) { x = null; } } if (x) out.push(x); });
    return out;
  }

  // ---------- the map ----------
  function newMap(nt) {
    var cells = [], starts = STARTS.slice(0, Math.max(1, nt)), key = function (r, c) { return r * NC + c; };
    for (var r = 0; r < NR; r++) for (var c = 0; c < NC; c++) if (!starts.some(function (s) { return s[0] === r && s[1] === c; })) cells.push(key(r, c));
    cells = shuffle(cells); var M = []; for (var i = 0; i < NR * NC; i++) M.push('·');
    var plan = [['💎', 9], ['🪙', 8], ['🌪️', 5], ['✨', 3]], k = 0;
    plan.forEach(function (p) { for (var j = 0; j < p[1]; j++) M[cells[k++]] = p[0]; });
    return { M: M, seen: M.map(function () { return 0; }), pos: starts.map(function (s) { return s.slice(); }), prev: starts.map(function (s) { return s.slice(); }), fam: {}, res: {} };
  }
  function E(G) { if (!G.ee) G.ee = newMap(G.score.length); return G.ee; }
  function scan(X, p) { var n = 0; for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) { var r = p[0] + dr, c = p[1] + dc; if ((dr || dc) && r >= 0 && r < NR && c >= 0 && c < NC && X.M[r * NC + c] === '💎' && !X.seen[r * NC + c]) n++; } return n; }

  window.CHEM_EXPED = function (api) {
    var TEAMS = api.TEAMS;
    function pic(G, it, ph) {
      var X = E(G), still = api.calm(), show = ph === 'show', L = 42, CW = 68, CH2 = 52, T0 = 34, s = '<svg viewBox="0 0 600 ' + (T0 + NR * CH2 + 8) + '" role="img" aria-label="The periodic table map with each team’s explorer" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      for (var c = 0; c < NC; c++) {
        var lit = X.fam[c];
        s += '<text x="' + (L + c * CW + CW / 2) + '" y="' + (lit ? 13 : 24) + '" text-anchor="middle" font-size="' + (lit ? 11 : 13) + '" font-weight="700" fill="' + (lit ? '#fde047' : '#94a3b8') + '">' + GROUPS[c] + '</text>' + (lit ? '<text x="' + (L + c * CW + CW / 2) + '" y="28" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fde047">' + FAM[c].replace(' metals', '').replace('Alkaline earth', 'Alk. earth') + '</text>' : '');
        if (lit) s += '<rect x="' + (L + c * CW + 1) + '" y="' + T0 + '" width="' + (CW - 2) + '" height="' + (NR * CH2) + '" rx="6" fill="#fde047" opacity=".13"/>';
      }
      for (var r = 0; r < NR; r++) {
        s += '<text x="' + (L - 10) + '" y="' + (T0 + r * CH2 + 32) + '" text-anchor="end" font-size="13" fill="#94a3b8">' + PERS[r] + '</text>';
        for (c = 0; c < NC; c++) {
          var k = r * NC + c, e = el(r, c), x = L + c * CW, y = T0 + r * CH2, seen = X.seen[k], m = X.M[k];
          s += '<rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="' + (CW - 4) + '" height="' + (CH2 - 4) + '" rx="6" fill="' + (seen ? '#24304f' : '#1b2140') + '" stroke="' + (seen ? '#64748b' : '#334155') + '"/>' +
            '<text x="' + (x + 8) + '" y="' + (y + 19) + '" font-size="15" font-weight="700" fill="' + (seen ? '#e2e8f0' : '#7c89a8') + '">' + (e ? e.s : '') + '</text>' +
            (seen ? '<text x="' + (x + CW - 10) + '" y="' + (y + 40) + '" text-anchor="end" font-size="18"' + (m === '💎' || m === '🪙' ? ' opacity=".45"' : '') + '>' + (m === '·' ? '' : m) + '</text>' : '<text x="' + (x + CW - 12) + '" y="' + (y + 40) + '" text-anchor="end" font-size="14" fill="#475569">?</text>');
        }
      }
      X.pos.forEach(function (p, t) {
        var q = show ? p : p, from = show ? X.prev[t] : p, off = [[-14, 0], [14, 0], [0, -8], [0, 10], [-14, 12], [14, 12], [-14, -8], [14, -8]][t % 8];
        function cx(pp) { return L + pp[1] * CW + CW / 2 + off[0] / 2; } function cy(pp) { return T0 + pp[0] * CH2 + CH2 / 2 + 4 + off[1] / 2; }
        var body = '<circle r="12" fill="' + TEAMS[t][1] + '" stroke="#fff" stroke-width="2"/><text y="5" text-anchor="middle" font-size="13">' + (G.solo ? '⭐' : TEAMS[t][2]) + '</text>';
        if (show && !still && (from[0] !== q[0] || from[1] !== q[1])) s += '<g transform="translate(' + cx(from) + ' ' + cy(from) + ')"><animateTransform attributeName="transform" type="translate" from="' + cx(from) + ' ' + cy(from) + '" to="' + cx(q) + ' ' + cy(q) + '" dur="1.1s" begin="' + (0.3 + t * 0.25).toFixed(2) + 's" fill="freeze"/>' + body + '</g>';
        else s += '<g transform="translate(' + cx(q) + ' ' + cy(q) + ')">' + body + '</g>';
        s += '<text x="' + (cx(q) + 14) + '" y="' + (cy(q) - 10) + '" font-size="11" font-weight="700" fill="#5eead4">📡' + scan(X, q) + '</text>';
      });
      return s + '</svg>';
    }
    function lines(G, it) {
      var R = E(G).res[it.ee.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px">' + R.map(function (o, t) {
        if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0];
        if (o.none) return '<div><b>' + who + '</b>: no answers, the explorer waited.</div>';
        return '<div><b>' + who + '</b>: “' + it.ee.ph[o.d] + '” = <b>' + DN[o.d] + '</b>, ' + o.n + ' square' + (o.n > 1 ? 's' : '') + (o.fog ? ' (fog: only 1, ' + (G.solo ? 'wrong answer' : 'under half right') + ')' : '') + (o.edge ? ', stopped at the edge' : '') + ' → <b>' + o.at + '</b>: ' + o.found + '</div>';
      }).join('') + '<div class="cpsm">📡 = treasures hidden in the 8 squares around an explorer.</div></div>';
    }
    return { exped: {
      title: 'Element Expedition', icon: '🧭', rounds: 8, secs: 75,
      qfrom: 'Questions: Unit 4 periodic table (radius and ionization energy trends, electronegativity, families, valence electrons and ions, metals and metalloids), fresh every game.',
      blurb: 'Explore the periodic table for hidden treasure. Directions are written as trends, so read them right or wander off.',
      soloNote: 'Pick a trend to set your direction, and how far to go. Dig up treasure, dodge storms.',
      how: ['The periodic table is the map. Each team has an explorer, and the squares are hidden in fog.', 'Everyone answers the question AND votes a direction and a distance (1, 2 or 3). Directions are written as trends: “bigger atomic radius, same group” means down.',
        'Hidden squares: 💎 treasure 60, 🪙 coins 20, 🌪️ storm −25 and blown back, ✨ shortcut (a tunnel to a random hidden square). 📡 shows treasures next to your explorer.',
        'Find a treasure and its whole family lights up with its name. Plus up to 20 for right answers.', '75% or more right: steady boots (storms can’t touch you). Under half right: fog, so you move only 1 square.'],
      solo: ['The periodic table is the map, hidden in fog.', 'Pick your answer, a direction (written as a trend) and a distance: 1, 2 or 3 squares.',
        'Hidden squares: 💎 treasure 60, 🪙 coins 20, 🌪️ storm −25 and blown back, ✨ shortcut to a random hidden square. 📡 counts treasures next to you.',
        'Find a treasure and its family lights up. Plus 20 for a right answer.', 'A right answer gives steady boots (no storms). A wrong one brings fog: only 1 square.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var ph = {}; Object.keys(PHR).forEach(function (d) { ph[d] = pick(PHR[d]); }); it.ee = { id: i + '-' + Math.random().toString(36).slice(2, 7), ph: ph, order: shuffle(['u', 'd', 'l', 'r']) }; },
      rows: function (q) { var x = q.ee; if (!x) return []; return [{ key: 'd', title: '🧭 Which way?', def: x.order[0], opts: x.order.map(function (d) { return [d, x.ph[d]]; }) }, { key: 'n', title: '👣 How far?', def: '1', opts: [['1', '1 square'], ['2', '2 squares'], ['3', '3 squares']] }]; },
      pubx: function (q, it) { q.ee = { ph: it.ee.ph, order: it.ee.order }; },
      pad: function () { return '<div class="cpsm" style="text-align:center">Find your explorer on the board. The directions are trends: read them carefully.</div>'; },
      score: function (G, it, st) {
        var X = E(G), id = it.ee.id;
        if (!X.res[id]) {
          var out = [];
          X.prev = X.pos.map(function (p) { return p.slice(); });
          st.forEach(function (s, t) {
            if (!s.n) { out.push({ none: 1, pts: 0 }); return; }
            var d = api.vote(s, 'd', 'u'); if (!DIRS[d]) d = 'u';
            var n = +api.vote(s, 'n', '1') || 1, fog = s.mult < 0.5 - 1e-9, boots = s.mult >= 0.75 - 1e-9; if (fog) n = 1;
            var p = X.pos[t].slice(), edge = false;
            for (var k = 0; k < n; k++) { var r = p[0] + DIRS[d][0], c = p[1] + DIRS[d][1]; if (r < 0 || r >= NR || c < 0 || c >= NC) { edge = true; break; } p = [r, c]; }
            var o = { d: d, n: n, fog: fog, edge: edge, pts: Math.round(20 * s.mult) };
            function land(pp) {
              var key = pp[0] * NC + pp[1], m = X.M[key], fresh = !X.seen[key]; X.seen[key] = 1; var e = el(pp[0], pp[1]); o.at = e ? e.s : '?';
              if (!fresh && (m === '💎' || m === '🪙')) return 'already dug up';
              if (m === '💎') { o.pts += 60; X.fam[pp[1]] = 1; return '💎 treasure! +60 (the ' + FAM[pp[1]].toLowerCase() + ' light up)'; }
              if (m === '🪙') { o.pts += 20; return '🪙 coins +20'; }
              if (m === '🌪️') { if (boots) return '🌪️ a storm, but steady boots held'; o.pts -= 25; X.pos[t] = X.prev[t].slice(); return '🌪️ storm! −25 and blown back'; }
              if (m === '✨' && fresh) {
                var hid = []; X.M.forEach(function (mm, kk) { if (!X.seen[kk] && mm !== '🌪️') hid.push(kk); });
                if (hid.length) { var j = pick(hid); X.pos[t] = [Math.floor(j / NC), j % NC]; var before = o.at; return '✨ shortcut from ' + before + '! Tunnel to ' + land(X.pos[t]); }
              }
              return 'nothing here';
            }
            X.pos[t] = p; o.found = land(p);
            out.push(o);
          });
          X.res[id] = out;
        }
        var R = X.res[id];
        return { pts: R.map(function (o) { return Math.max(0, o.pts); }), note: R.map(function (o, t) { return o.none ? '' : api.teamChip(t) + ' ' + (/💎/.test(o.found) ? '💎' : /🪙/.test(o.found) ? '🪙' : /storm!/.test(o.found) ? '🌪️' : '·'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { return pic(G, it, ph) + (ph === 'show' ? lines(G, it) : '<div class="cpsm" style="text-align:center;margin-top:6px">Vote a direction and a distance. 📡 counts treasures next to each explorer.</div>'); }
    } };
  };
})();
