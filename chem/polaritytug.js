/* 🪢 Polarity Tug-of-War (2026-12-16): idea 4 on dev/chem-game-ideas-2026-12-16d.html, a Unit 6 bond-polarity game for the class pack + solo.
   - Every round: two atoms hold a shared pair of electrons like a rope. Teams vote which atom PULLS harder (electronegativity) and the BOND TYPE from the difference (nonpolar covalent, polar covalent, or ionic).
   - Reveal: the electron pair slides toward the winner, δ+ and δ− appear, and the difference is shown.
   - Scoring: who pulls harder 30, bond type 50, plus up to 20 for answers.
   - Chance: 🧪 a molecule card: a molecule is drawn with its bond arrows, and teams vote whether the BONDS are polar and whether the MOLECULE is polar (30 / 50 / 20): CO₂ has polar bonds but is not polar overall. 🤝 a tie card: equal pull, so the rope stays still (nonpolar).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var EN = { H: 2.2, Li: 0.98, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Na: 0.93, Mg: 1.31, Al: 1.61, Si: 1.9, P: 2.19, S: 2.58, Cl: 3.16, K: 0.82, Ca: 1.0, Br: 2.96, I: 2.66 };
  var SYMS = Object.keys(EN);
  // formula, shape, center, outer, outer count, bondsPolar, molPolar, net dir (0 up, 1 down, 2 right), tag
  var MOL = [['CO₂', 'linear', 'C', 'O', 2, true, false], ['H₂O', 'bent', 'O', 'H', 2, true, true, 'up'], ['SO₂', 'bent', 'S', 'O', 2, true, true, 'down'], ['NH₃', 'pyr', 'N', 'H', 3, true, true, 'up'], ['CH₄', 'tet', 'C', 'H', 4, false, false], ['CCl₄', 'tet', 'C', 'Cl', 4, true, false], ['BF₃', 'trig', 'B', 'F', 3, true, false], ['HCl', 'di', 'H', 'Cl', 1, true, true, 'right'], ['HF', 'di', 'H', 'F', 1, true, true, 'right'], ['CO', 'di', 'C', 'O', 1, true, true, 'right'], ['O₂', 'di', 'O', 'O', 1, false, false], ['N₂', 'di', 'N', 'N', 1, false, false], ['Cl₂', 'di', 'Cl', 'Cl', 1, false, false]].map(function (x) { return { f: x[0], sh: x[1], c: x[2], o: x[3], n: x[4], bp: x[5], mp: x[6], net: x[7] }; });
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '6' } : null; }
  function tf(d) { return d < 0.5 ? 'nonpolar' : d <= 1.7 ? 'polar' : 'ionic'; }
  var TYPE = { nonpolar: 'Nonpolar covalent', polar: 'Polar covalent', ionic: 'Ionic' };
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'mol', 'tie']) : null) : force;
    if (card === 'mol') { var m = pick(MOL); return { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card, m: m, ans1: m.bp ? 'yes' : 'no', ans2: m.mp ? 'yes' : 'no' }; }
    for (var t = 0; t < 300; t++) {
      var a, b; if (card === 'tie') { var pr = pick([['H', 'H'], ['Cl', 'Cl'], ['O', 'O'], ['N', 'N'], ['F', 'F'], ['C', 'S'], ['P', 'H'], ['Br', 'Br']]); a = pr[0]; b = pr[1]; if (Math.random() < 0.5) { var x = a; a = b; b = x; } }
      else { a = pick(SYMS); b = pick(SYMS); if (a === b) continue; }
      var d = Math.abs(EN[a] - EN[b]); if (card !== 'tie' && ((d > 0.3 && d < 0.6) || (d > 1.55 && d < 1.85) || d < 0.1)) continue;
      var win = d < 0.1 ? 'tie' : EN[a] > EN[b] ? 'A' : 'B'; return { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card, a: a, b: b, d: d, win: win, type: tf(d), ans1: win, ans2: tf(d) };
    }
    return null;
  }
  function en(s) { return s + ' (' + EN[s].toFixed(2) + ')'; }
  function txt(r) { return r.card === 'mol' ? 'Look at <b>' + r.m.f + '</b>. Are its bonds polar, and is the whole molecule polar?' : 'A bond between <b>' + en(r.a) + '</b> (Atom A) and <b>' + en(r.b) + '</b> (Atom B). Which atom pulls harder, and what type of bond is it?'; }
  function why(r) { if (r.card === 'mol') { var m = r.m; return m.f + ': the bonds are ' + (m.bp ? 'polar (the atoms pull unequally)' : 'nonpolar (nearly equal pull)') + '. ' + (m.bp && !m.mp ? 'But the shape is symmetric, so the pulls cancel and the molecule is <b>nonpolar</b>.' : m.mp ? 'The shape is not symmetric, so the pulls do not cancel and the molecule is <b>polar</b>.' : 'With no polar bonds, the molecule is <b>nonpolar</b>.'); } return 'Difference = ' + r.d.toFixed(2) + (r.win === 'tie' ? ': equal pull, so nobody wins the tug-of-war.' : ' (' + (r.win === 'A' ? r.a : r.b) + ' pulls harder). ') + ' <b>' + TYPE[r.type] + '</b> (under 0.5 nonpolar, 0.5 to 1.7 polar, over 1.7 ionic).'; }
  function qPull() { var r = build(5, null); if (!r) return null; var w = r.win === 'A' ? r.a : r.b, l = r.win === 'A' ? r.b : r.a; return item('Which atom pulls the shared electrons harder, <b>' + en(r.a) + '</b> or <b>' + en(r.b) + '</b>?', [w, l, 'They pull equally', 'It depends on the temperature'], ['', 'The bigger electronegativity pulls harder.', 'The numbers are different.', 'Electronegativity decides.'], why(r)); }
  function qType() { var r = build(5, null); if (!r) return null; var c = [TYPE[r.type]].concat(Object.keys(TYPE).filter(function (k) { return k !== r.type; }).map(function (k) { return TYPE[k]; })).concat(['Metallic']); return item('Find the bond type for <b>' + en(r.a) + '</b> and <b>' + en(r.b) + '</b> (difference ' + r.d.toFixed(2) + ').', c, ['', 'Under 0.5 nonpolar, 0.5 to 1.7 polar, over 1.7 ionic.', 'Under 0.5 nonpolar, 0.5 to 1.7 polar, over 1.7 ionic.', 'Metallic bonds are between metal atoms.'], why(r)); }
  function qMol() { var r = build(5, 'mol'); if (!r) return null; var m = r.m, right = m.mp ? 'Yes, the molecule is polar' : 'No, the molecule is nonpolar', wr = m.mp ? 'No, the molecule is nonpolar' : 'Yes, the molecule is polar'; return item('Is <b>' + m.f + '</b> a polar molecule?', [right, wr, 'It cannot be polar because it has two bonds', 'Only ionic molecules are polar'], ['', m.bp && !m.mp ? 'Polar bonds can cancel when the shape is symmetric.' : 'Think about the shape and the bond pulls.', 'The shape matters, not the number of bonds.', 'Covalent molecules can be polar.'], why(r)); }
  var FACTS = [['What does electronegativity measure?', ['how strongly an atom pulls shared electrons', 'how many protons an atom has', 'how heavy an atom is', 'how many shells an atom has'], 'Bigger electronegativity pulls harder.'], ['A bond with a large electronegativity difference (over 1.7) is…', ['ionic', 'nonpolar covalent', 'metallic', 'a double bond'], 'The electrons are almost completely transferred.'], ['In a polar bond, the more electronegative atom gets a…', ['partial negative charge (δ−)', 'partial positive charge (δ+)', 'full positive charge', 'no charge'], 'It pulls the electrons closer.'], ['Why is CO₂ nonpolar even with polar bonds?', ['It is linear, so the pulls cancel', 'The bonds are nonpolar', 'Carbon has no electrons', 'It is ionic'], 'Symmetry cancels the bond pulls.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about pulls and symmetry.', 'Think about pulls and symmetry.', 'Think about pulls and symmetry.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qPull, qType, qType, qMol, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_TUG = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🪢 ' + txt(r) + '</div>' + (r.card === 'mol' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🧪 Molecule card: polar bonds can cancel in a symmetric shape (30 / 50 / 20).</div>' : r.card === 'tie' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🤝 Tie card: what happens when the pull is equal?</div>' : ''); }
    function rope(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 200" role="img" aria-label="Two atoms pulling on a shared electron pair" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      if (r.card === 'mol') return mol(r, show, s);
      var shift = show ? (r.win === 'tie' ? 0 : (r.win === 'A' ? -1 : 1) * Math.min(1, r.d / 2) * 150) : 0, ra = 36 + EN[r.a] * 6, rb = 36 + EN[r.b] * 6;
      s += '<line x1="110" y1="100" x2="490" y2="100" stroke="#a4aaca" stroke-width="5" stroke-dasharray="10 7"/><circle cx="90" cy="100" r="' + ra + '" fill="#f59e0b" opacity=".9"/><text x="90" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#0b1020">' + r.a + '</text><circle cx="510" cy="100" r="' + rb + '" fill="#38bdf8" opacity=".9"/><text x="510" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#0b1020">' + r.b + '</text>';
      s += '<g transform="translate(' + (300 + shift) + ',100)"' + (show && !still ? '><animateTransform attributeName="transform" type="translate" from="300 100" to="' + (300 + shift) + ' 100" dur=".9s" fill="freeze"/>' : '>') + '<ellipse rx="34" ry="20" fill="#fde047" opacity=".35"/><circle cx="-8" cy="0" r="7" fill="#fde047"/><circle cx="8" cy="0" r="7" fill="#fde047"/></g>';
      s += '<text x="300" y="180" text-anchor="middle" font-size="15" font-weight="800" fill="' + (show ? '#86efac' : '#a4aaca') + '">' + (show ? 'difference ' + r.d.toFixed(2) + ' · ' + TYPE[r.type] : 'Who pulls harder?') + '</text>';
      if (show && r.win !== 'tie') { var pa = r.win === 'A'; s += '<text x="90" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#fde047">' + (pa ? 'δ−' : 'δ+') + '</text><text x="510" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#fde047">' + (pa ? 'δ+' : 'δ−') + '</text>'; if (r.type === 'ionic') s += '<text x="300" y="50" text-anchor="middle" font-size="14" fill="#fca5a5">the electrons are almost transferred</text>'; }
      return s + '</svg>';
    }
    function mol(r, show, s) { var m = r.m, cx = 300, cy = 90, L = 60, pos = []; var V = { linear: [[1, 0], [-1, 0]], bent: [[0.8, 0.6], [-0.8, 0.6]], pyr: [[0.9, 0.5], [-0.9, 0.5], [0, 1]], tet: [[0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]], trig: [[0, -1], [0.87, 0.5], [-0.87, 0.5]], di: [[1, 0]] }[m.sh]; if (m.sh === 'di') cx = 240; V.slice(0, m.n).forEach(function (v) { pos.push([cx + v[0] * L * 1.2, cy + v[1] * L * 1.2]); });
      var ec = EN[m.c], eo = EN[m.o]; s += '<circle cx="' + cx + '" cy="' + cy + '" r="22" fill="#f59e0b"/><text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#0b1020">' + m.c + '</text>';
      pos.forEach(function (p) { var toO = eo > ec + 0.05, toC = ec > eo + 0.05, dx = p[0] - cx, dy = p[1] - cy, len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len; s += '<line x1="' + (cx + ux * 22) + '" y1="' + (cy + uy * 22) + '" x2="' + (p[0] - ux * 18) + '" y2="' + (p[1] - uy * 18) + '" stroke="#cbd5e1" stroke-width="3"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="17" fill="#38bdf8"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#0b1020">' + m.o + '</text>';
        if (show && m.bp && (toO || toC)) { var a = toO ? [p[0] - ux * 30, p[1] - uy * 30, cx + ux * 30, cy + uy * 30] : [cx + ux * 30, cy + uy * 30, p[0] - ux * 30, p[1] - uy * 30]; if (toO) a = [cx + ux * 36, cy + uy * 36, p[0] - ux * 30, p[1] - uy * 30]; s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + a[2] + '" y2="' + a[3] + '" stroke="#fde047" stroke-width="3"/><circle cx="' + a[2] + '" cy="' + a[3] + '" r="4" fill="#fde047"/>'; } });
      if (show && m.mp) { var nd = { up: [0, -1], down: [0, 1], right: [1, 0] }[m.net || 'up']; var bx = m.sh === 'di' ? 400 : 520, by = 90; s += '<line x1="' + (bx - nd[0] * 50) + '" y1="' + (by - nd[1] * 50) + '" x2="' + (bx + nd[0] * 50) + '" y2="' + (by + nd[1] * 50) + '" stroke="#86efac" stroke-width="6"/><circle cx="' + (bx + nd[0] * 50) + '" cy="' + (by + nd[1] * 50) + '" r="7" fill="#86efac"/><text x="' + bx + '" y="' + (by + (nd[1] === 1 ? 80 : nd[1] === -1 ? -64 : 40)) + '" text-anchor="middle" font-size="13" fill="#86efac">net pull</text>'; }
      s += '<text x="300" y="190" text-anchor="middle" font-size="15" font-weight="800" fill="' + (show ? '#86efac' : '#a4aaca') + '">' + m.f + (show ? ' · bonds ' + (m.bp ? 'polar' : 'nonpolar') + ' · molecule ' + (m.mp ? 'polar' : 'nonpolar') : '') + '</text>'; return s + '</svg>'; }
    function lines(G, it) { var r = it.tg, res = (G.tg || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + (o.ok1 ? '✅' : '❌') + ' and ' + (o.ok2 ? '✅' : '❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { tug: {
      title: 'Polarity Tug-of-War', icon: '🪢', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 6 (electronegativity, bond polarity, polar molecules), fresh every game.',
      blurb: 'Two atoms tug on a shared pair of electrons. Find who pulls harder, and name the bond type.',
      soloNote: 'Bond type from the difference: under 0.5 nonpolar, 0.5 to 1.7 polar, over 1.7 ionic.',
      how: ['Every round: two atoms share electrons like a rope. Vote which atom PULLS harder and the BOND TYPE from the electronegativity difference (under 0.5 nonpolar covalent, 0.5 to 1.7 polar covalent, over 1.7 ionic).', 'Who pulls harder 30, bond type 50, plus up to 20 for right answers.', '🧪 A molecule card: vote whether the BONDS are polar and whether the MOLECULE is polar (symmetry can cancel the pulls). 🤝 A tie card: equal pull.'],
      solo: ['Every round: two atoms share electrons. Pick which PULLS harder and the BOND TYPE (under 0.5 nonpolar, 0.5 to 1.7 polar, over 1.7 ionic).', 'Pull 30, bond type 50, plus 20 for a right answer.', '🧪 Molecule card: are the bonds polar, and is the molecule polar? 🤝 Tie: equal pull.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 40 && !r; t++) r = build(i); it.tg = r; },
      rows: function (q) { var r = q.tg; if (!r) return []; if (r.card === 'mol') return [{ key: 'a', title: '🔗 Are the bonds polar?', def: 'yes', opts: [['yes', 'Yes, polar bonds'], ['no', 'No, nonpolar bonds']] }, { key: 'b', title: '🧪 Is the whole molecule polar?', def: 'yes', opts: [['yes', 'Yes, polar molecule'], ['no', 'No, nonpolar molecule']] }];
        return [{ key: 'a', title: '🪢 Who pulls harder?', def: 'A', opts: [['A', 'Atom A (' + r.a + ')'], ['B', 'Atom B (' + r.b + ')'], ['tie', 'They pull equally']] }, { key: 'b', title: '🔗 Bond type', def: 'polar', opts: [['nonpolar', 'Nonpolar covalent'], ['polar', 'Polar covalent'], ['ionic', 'Ionic']] }]; },
      pubx: function (q, it) { var r = it.tg; q.tg = { card: r.card, a: r.a, b: r.b, d: r.d, m: r.m, win: 'A', type: 'x' }; },
      pad: function (q) { return q.tg ? card(q.tg) : ''; },
      score: function (G, it, st) {
        var r = it.tg; G.tg = G.tg || {};
        if (!G.tg[r.id]) G.tg[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.card === 'mol' ? 'yes' : 'A')), b = String(api.vote(s, 'b', r.card === 'mol' ? 'yes' : 'polar')), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 30 : 0) + (ok2 ? 50 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.tg[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.tg, show = ph === 'show'; return card(r) + rope(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
