/* 🔷 Shape Shifter (2026-12-15): idea 2 on dev/chem-game-ideas-2026-12-15b.html, a Unit 6 Lewis-and-shapes game for the class pack + solo.
   - Every round: a molecule's formula. Teams vote how many BONDING pairs and how many LONE pairs sit around the central atom, and name the SHAPE.
   - Reveal: the molecule appears as a spinning 3D ball-and-stick model, with the lone pairs drawn as glowing lobes, and its bond angle.
   - Scoring: 25 for each right row (bonding pairs, lone pairs, shape), +25 when all three are right, plus up to 20 for answers.
   - Chance and risk: 🔁 a lone-pair card (some rounds). The board first shows a molecule from the same family (CH₄, then NH₃, then H₂O),
     then a bond turns into a lone pair and the team must name the NEW molecule's shape. All three right pays ×1.5, but a miss costs 20.
     Under half right = the card skips that team (no bonus, no penalty). Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var SHAPES = ['Linear', 'Bent', 'Trigonal planar', 'Trigonal pyramidal', 'Tetrahedral'];
  var ANG = { 'Linear': '180°', 'Bent': 'about 104.5° (with 2 lone pairs) or 120° (with 1)', 'Trigonal planar': '120°', 'Trigonal pyramidal': 'about 107°', 'Tetrahedral': '109.5°' };
  var ANGS = { 'Linear': '180°', 'Bent': 'about 105°', 'Trigonal planar': '120°', 'Trigonal pyramidal': 'about 107°', 'Tetrahedral': '109.5°' };
  // [formula, central, ligand symbol, n, lp]
  var M = [['CO2', 'C', 'O', 2, 0], ['HCN', 'C', 'X', 2, 0], ['BeCl2', 'Be', 'Cl', 2, 0], ['H2O', 'O', 'H', 2, 2], ['H2S', 'S', 'H', 2, 2], ['OF2', 'O', 'F', 2, 2], ['SO2', 'S', 'O', 2, 1],
    ['BF3', 'B', 'F', 3, 0], ['CH2O', 'C', 'X', 3, 0], ['BCl3', 'B', 'Cl', 3, 0], ['NH3', 'N', 'H', 3, 1], ['PH3', 'P', 'H', 3, 1], ['NF3', 'N', 'F', 3, 1], ['NCl3', 'N', 'Cl', 3, 1],
    ['CH4', 'C', 'H', 4, 0], ['CCl4', 'C', 'Cl', 4, 0], ['SiH4', 'Si', 'H', 4, 0], ['CF4', 'C', 'F', 4, 0]].map(function (x) { return { f: x[0], c: x[1], l: x[2], n: x[3], lp: x[4], shape: shapeOf(x[3], x[4]) }; });
  var FAM = [['CH4', 'NH3', 'H2O'], ['CF4', 'NF3', 'OF2'], ['SiH4', 'PH3', 'H2S'], ['CO2', 'SO2']];
  function shapeOf(n, lp) { return n + lp === 2 ? 'Linear' : n + lp === 3 ? (lp ? 'Bent' : 'Trigonal planar') : lp === 0 ? 'Tetrahedral' : lp === 1 ? 'Trigonal pyramidal' : 'Bent'; }
  function find(f) { return M.filter(function (m) { return m.f === f; })[0]; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fm(f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '6' } : null; }
  function why(m) { return fm(m.f) + ' has ' + m.n + ' bonding pair' + (m.n > 1 ? 's' : '') + ' and ' + m.lp + ' lone pair' + (m.lp === 1 ? '' : 's') + ' on ' + m.c + ', so ' + (m.n + m.lp) + ' regions of electrons: <b>' + m.shape.toLowerCase() + '</b> (' + ANGS[m.shape] + ').'; }

  function round(i) {
    var card = i > 0 && Math.random() < 0.3, m, prev = null;
    if (card) { var fam = pick(FAM), j = 1 + Math.floor(Math.random() * (fam.length - 1)); m = find(fam[j]); prev = find(fam[j - 1]); } else m = pick(M);
    return { id: i + '-' + Math.random().toString(36).slice(2, 7), m: m, prev: prev, card: card };
  }

  // 3D geometry: returns [{v:[x,y,z], k:'b'|'lp'}]
  function geom(m) {
    var d = [], R = Math.PI / 180;
    if (m.shape === 'Linear') d = [[1, 0, 0], [-1, 0, 0]];
    else if (m.shape === 'Trigonal planar') d = [0, 120, 240].map(function (a) { return [Math.cos(a * R), Math.sin(a * R), 0]; });
    else if (m.shape === 'Tetrahedral') d = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(function (v) { return v.map(function (c) { return c / 1.732; }); });
    else if (m.shape === 'Trigonal pyramidal') d = [0, 120, 240].map(function (a) { return [0.94 * Math.cos(a * R), -0.34, 0.94 * Math.sin(a * R)]; });
    else if (m.lp === 2) d = [[0.79, -0.61, 0], [-0.79, -0.61, 0]]; else d = [[0.87, -0.5, 0], [-0.87, -0.5, 0]];
    var out = d.map(function (v) { return { v: v, k: 'b' }; });
    if (m.shape === 'Trigonal pyramidal') out.push({ v: [0, 0.8, 0], k: 'lp' });
    else if (m.shape === 'Bent') { if (m.lp === 2) { out.push({ v: [0.0, 0.62, 0.7], k: 'lp' }); out.push({ v: [0.0, 0.62, -0.7], k: 'lp' }); } else out.push({ v: [0, 0.75, 0], k: 'lp' }); }
    return out;
  }
  var COL = { H: '#f1f5f9', C: '#6b7280', N: '#3b82f6', O: '#ef4444', F: '#22c55e', Cl: '#84cc16', S: '#facc15', B: '#f472b6', P: '#fb923c', Si: '#c4a574', Be: '#a78bfa', X: '#ef4444' };
  function model(m, still, cap) {
    var g = geom(m), cx = 150, cy = 120, F = 12, S = 66, tilt = 0.28, s = '<svg viewBox="0 0 300 220" role="img" aria-label="' + m.shape + ' model of ' + m.f + '" style="width:100%;max-width:300px;height:auto;display:block;margin:0 auto;border-radius:12px;background:#151830">';
    function proj(v, a) { var x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z = -v[0] * Math.sin(a) + v[2] * Math.cos(a), y = v[1] * Math.cos(tilt) - z * Math.sin(tilt); return [cx + S * x, cy - S * y]; }
    function seq(v, ix) { var o = []; for (var f = 0; f <= F; f++) o.push(proj(v, f / F * 2 * Math.PI + 0.5)[ix].toFixed(1)); return o.join(';'); }
    function an(att, v, ix) { return still ? '' : '<animate attributeName="' + att + '" values="' + seq(v, ix) + '" dur="9s" repeatCount="indefinite"/>'; }
    var p0 = proj([0, 0, 0], 0.5);
    g.forEach(function (d) { var p = proj(d.v, 0.5); if (d.k === 'b') s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="#cbd5e1" stroke-width="5" stroke-linecap="round">' + an('x2', d.v, 0) + an('y2', d.v, 1) + '</line>'; });
    g.forEach(function (d) { var p = proj(d.v, 0.5); if (d.k === 'lp') s += '<ellipse cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" rx="17" ry="25" fill="#7dd3fc" opacity=".45" stroke="#bae6fd">' + an('cx', d.v, 0) + an('cy', d.v, 1) + '</ellipse>'; });
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="19" fill="' + (COL[m.c] || '#94a3b8') + '" stroke="#fff" stroke-width="2"/><text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#0b1020">' + m.c + '</text>';
    g.forEach(function (d) { var p = proj(d.v, 0.5); if (d.k === 'b') s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (m.l === 'H' ? 12 : 15) + '" fill="' + (COL[m.l] || '#ef4444') + '" stroke="#fff" stroke-width="2">' + an('cx', d.v, 0) + an('cy', d.v, 1) + '</circle>'; });
    return s + '<text x="150" y="212" text-anchor="middle" font-size="13" font-weight="800" fill="#e2e8f0">' + cap + '</text></svg>';
  }

  // ---------- Unit 6 questions ----------
  function qShape() { var m = pick(M), o = shuffle(SHAPES.filter(function (x) { return x !== m.shape; })).slice(0, 3); return item('What is the shape of <b>' + fm(m.f) + '</b>?', [m.shape].concat(o), ['', 'Count the bonding pairs AND the lone pairs on the central atom.', 'Count the bonding pairs AND the lone pairs on the central atom.', 'Count the bonding pairs AND the lone pairs on the central atom.'], why(m)); }
  function qLone() { var m = pick(M), o = [0, 1, 2, 3].filter(function (x) { return x !== m.lp; }); return item('How many LONE pairs are on the central atom of <b>' + fm(m.f) + '</b>?', [String(m.lp)].concat(o.map(String)), ['', 'Draw the Lewis structure: use up every valence electron.', 'Draw the Lewis structure: use up every valence electron.', 'Draw the Lewis structure: use up every valence electron.'], why(m)); }
  function qAngle() { var m = pick(M.filter(function (x) { return x.shape !== 'Bent'; })), o = ['180°', '120°', '109.5°', '107°', '90°'].filter(function (x) { return x !== ANGS[m.shape]; }); o = shuffle(o).slice(0, 3); return item('What is the bond angle in <b>' + fm(m.f) + '</b> (a ' + m.shape.toLowerCase() + ' molecule)?', [ANGS[m.shape].replace('about ', '')].concat(o.map(function (x) { return x; })), ['', 'Match the shape to its angle.', 'Match the shape to its angle.', 'Match the shape to its angle.'], why(m)); }
  function qFam() { var f = pick(FAM.slice(0, 3)), a = find(f[0]), b = find(f[1]), c = find(f[2]); var pairs = [[a, b], [b, c]], p = pick(pairs); return item('<b>' + fm(p[0].f) + '</b> is ' + p[0].shape.toLowerCase() + '. One of its bonds becomes a lone pair, giving <b>' + fm(p[1].f) + '</b>. What is the new shape?', [p[1].shape].concat(shuffle(SHAPES.filter(function (x) { return x !== p[1].shape && x !== p[0].shape; })).slice(0, 2)).concat([p[0].shape]), ['', 'Count the regions again: bonding pairs plus lone pairs.', 'Count the regions again: bonding pairs plus lone pairs.', 'The shape changes because the lone pair takes up room but is not a bond.'], 'Both have ' + (p[0].n + p[0].lp) + ' regions of electrons, but a lone pair is not an atom, so the shape that is NAMED changes: ' + why(p[1])); }
  var FACTS = [['What does VSEPR stand for?', ['Valence shell electron pair repulsion', 'Very small electron pair repulsion', 'Valence shell energy pair rule', 'Variable sharing of electron pairs'], 'Electron pairs repel each other, so they spread as far apart as they can.'],
    ['Why is water bent and not linear?', ['Two lone pairs push the bonds closer together', 'Oxygen has no lone pairs', 'Hydrogen atoms repel each other', 'It has three bonds'], 'Oxygen has 2 bonding pairs and 2 lone pairs: four regions, so the H–O–H angle squeezes to about 104.5°.'],
    ['Lone pairs take up ________ than bonding pairs.', ['more room', 'less room', 'the same room', 'no room'], 'Lone pairs repel more strongly, which squeezes the bond angles a bit smaller.'],
    ['How many electron regions does a tetrahedral molecule such as CH₄ have?', ['4', '3', '2', '5'], 'Four bonding pairs and no lone pairs.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about repulsion between electron pairs.', 'Think about repulsion between electron pairs.', 'Think about repulsion between electron pairs.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qShape, qShape, qLone, qAngle, qFam, fact].forEach(function (f) { var x = null; for (var t = 0; t < 8 && !x; t++) x = f(); if (x) out.push(x); }); return out; }

  window.CHEM_SHAPE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🔷 Molecule: <b style="font-size:1.3em">' + fm(r.m.f) + '</b> (central atom: ' + r.m.c + '). How many bonding pairs, how many lone pairs, and what shape?</div>' + (r.card && r.prev ? '<div class="cpsm" style="text-align:center;margin:4px 0">🔁 Lone-pair card: ' + fm(r.prev.f) + ' is ' + r.prev.shape.toLowerCase() + '. One bond just turned into a lone pair, and it became ' + fm(r.m.f) + '. All three right pays ×1.5, a miss costs 20.</div>' : ''); }
    function lines(G, it) { var r = it.ss, res = (G.ss || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r.m) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.n + ' bonding' + (o.okN ? ' ✅' : ' ❌') + ', ' + o.lp + ' lone' + (o.okL ? ' ✅' : ' ❌') + ', ' + o.sh.toLowerCase() + (o.okS ? ' ✅' : ' ❌') + (o.cardUsed ? (o.all ? ' · 🔁 ×1.5' : ' · 🔁 −20') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { shape: {
      title: 'Shape Shifter', icon: '🔷', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 6 (Lewis structures, lone pairs, VSEPR shapes and bond angles), fresh every game.',
      blurb: 'Find the bonding pairs, lone pairs, and shape of a molecule, then watch its 3D model spin.',
      soloNote: 'Draw the Lewis structure in your head, then pick the pairs and the shape.',
      how: ['Every round: a molecule. Vote how many BONDING pairs and how many LONE pairs the central atom has, and name its shape. The 3D model spins to show you.', '25 for each right row, +25 when all three are right, plus up to 20 for right answers.',
        '🔁 A lone-pair card: the board first shows a molecule from the same family, then one bond turns into a lone pair. Name the NEW shape. All three right pays ×1.5, but a miss costs 20. Under half right: the card skips you.'],
      solo: ['Every round: a molecule. Pick how many bonding pairs and lone pairs the central atom has, and name its shape.', '25 for each right row, +25 when all three are right, plus 20 for a right answer.', '🔁 A lone-pair card: all three right pays ×1.5, a miss costs 20. A wrong answer skips the card.'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.ss = round(i); },
      rows: function () { return [{ key: 'n', title: '🔗 Bonding pairs', def: '4', opts: [['2', '2'], ['3', '3'], ['4', '4']] }, { key: 'l', title: '☁️ Lone pairs', def: '0', opts: [['0', '0'], ['1', '1'], ['2', '2']] }, { key: 's', title: '🔷 Shape', def: 'Tetrahedral', opts: SHAPES.map(function (x) { return [x, x]; }) }]; },
      pubx: function (q, it) { var r = it.ss; q.ss = { m: { f: r.m.f, c: r.m.c }, prev: r.prev ? { f: r.prev.f, shape: r.prev.shape } : null, card: r.card }; },
      pad: function (q) { return q.ss ? card(q.ss) : ''; },
      score: function (G, it, st) {
        var r = it.ss; G.ss = G.ss || {};
        if (!G.ss[r.id]) G.ss[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var n = api.vote(s, 'n', '4'), lp = api.vote(s, 'l', '0'), sh = api.vote(s, 's', 'Tetrahedral'), okN = +n === r.m.n, okL = +lp === r.m.lp, okS = sh === r.m.shape, all = okN && okL && okS;
          var pts = (okN ? 25 : 0) + (okL ? 25 : 0) + (okS ? 25 : 0) + (all ? 25 : 0) + Math.round(20 * s.mult), cardUsed = r.card && s.mult >= 0.5 - 1e-9;
          if (cardUsed) pts = all ? Math.round(pts * 1.5) : Math.max(0, pts - 20);
          return { n: n, lp: lp, sh: sh, okN: okN, okL: okL, okS: okS, all: all, cardUsed: cardUsed, pts: pts };
        });
        var res = G.ss[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.all ? ' ✅ all three' : ' ' + [o.okN, o.okL, o.okS].filter(Boolean).length + '/3'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.ss, show = ph === 'show', still = api.calm(); return card(r) + (show ? model(r.m, still, r.m.shape + ' · ' + ANGS[r.m.shape]) + lines(G, it) : (r.card && r.prev ? model(r.prev, still, fm(r.prev.f).replace(/<[^>]+>/g, '') + ' (before): ' + r.prev.shape) : '<div class="cpsm" style="text-align:center;margin-top:6px">Count the bonding pairs and the lone pairs, then name the shape.</div>')); }
    } };
  };
})();
