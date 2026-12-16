/* 🏁 Boiling Point Race (2026-12-15): idea 3 on dev/chem-game-ideas-2026-12-15b.html, a Unit 6 intermolecular-forces game for the class pack + solo.
   - Every round: four liquids on a racetrack, all on the same flame. Teams vote the order they will BOIL, first to last, and name the strongest force in the last one to boil.
   - Reveal: the liquids bubble in order, with real boiling points and the force that holds each one together.
   - Scoring: right order = 70, right force = 20, plus up to 20 for answers.
   - Chance and risk: 🐘 a size card (some rounds). The round is built so a big nonpolar molecule beats a smaller polar one. Right order pays ×1.5,
     a wrong order costs 20. Under half right = the card skips that team. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var IMF = { d: ['London dispersion', 0, 'nonpolar: only London dispersion'], p: ['Dipole-dipole', 1, 'polar: dipole-dipole'], h: ['Hydrogen bonding', 2, 'H bonded to N, O, or F: hydrogen bonding'] };
  // formula, name, imf, molar mass, boiling point °C
  var S = [['CH4', 'methane', 'd', 16, -162], ['C2H6', 'ethane', 'd', 30, -89], ['C3H8', 'propane', 'd', 44, -42], ['C4H10', 'butane', 'd', 58, -1], ['C5H12', 'pentane', 'd', 72, 36], ['C6H14', 'hexane', 'd', 86, 69], ['C8H18', 'octane', 'd', 114, 126], ['Cl2', 'chlorine', 'd', 71, -34], ['Br2', 'bromine', 'd', 160, 59], ['CCl4', 'carbon tetrachloride', 'd', 154, 77],
    ['HCl', 'hydrogen chloride', 'p', 36, -85], ['HBr', 'hydrogen bromide', 'p', 81, -67], ['H2S', 'hydrogen sulfide', 'p', 34, -60], ['SO2', 'sulfur dioxide', 'p', 64, -10], ['CH3Cl', 'chloromethane', 'p', 50, -24], ['CH3CHO', 'acetaldehyde', 'p', 44, 20], ['C3H6O', 'acetone', 'p', 58, 56],
    ['NH3', 'ammonia', 'h', 17, -33], ['HF', 'hydrogen fluoride', 'h', 20, 20], ['H2O', 'water', 'h', 18, 100], ['CH3OH', 'methanol', 'h', 32, 65], ['C2H5OH', 'ethanol', 'h', 46, 78], ['CH3COOH', 'acetic acid', 'h', 60, 118]].map(function (x) { return { f: x[0], n: x[1], i: x[2], m: x[3], b: x[4] }; });
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function fm(f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); }
  function tx(f) { return f.replace(/(\d+)/g, function (d) { return String.fromCharCode(8320 + +d); }); }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '6' } : null; }
  function inv(set) { for (var i = 0; i < set.length; i++) for (var j = 0; j < set.length; j++) if (IMF[set[i].i][1] < IMF[set[j].i][1] && set[i].b > set[j].b) return true; return false; }
  function spread(set) { var b = set.map(function (x) { return x.b; }).sort(function (x, y) { return x - y; }); for (var i = 1; i < b.length; i++) if (b[i] - b[i - 1] < 12) return false; return true; }
  function round(i) {
    var card = i > 0 && Math.random() < 0.3;
    for (var t = 0; t < 600; t++) { var set = shuffle(S).slice(0, 4); if (!spread(set) || new Set(set.map(function (x) { return x.i; })).size < 2) continue; if (card ? !inv(set) : inv(set)) continue;
      var order = set.slice().sort(function (a, b) { return a.b - b.b; }); return { id: i + '-' + Math.random().toString(36).slice(2, 7), set: set, order: order, card: card, last: order[3] }; }
    var o = [S[0], S[10], S[18], S[19]]; return { id: i + '-x', set: shuffle(o), order: o, card: false, last: o[3] };
  }
  function lbl(arr) { return arr.map(function (x) { return tx(x.f); }).join(' → '); }
  function options(r) {
    var right = lbl(r.order), seen = {}, out = [{ v: right, w: '' }]; seen[right] = 1;
    function add(arr, w) { var s = lbl(arr); if (!seen[s] && out.length < 5) { seen[s] = 1; out.push({ v: s, w: w }); } }
    add(r.order.slice().reverse(), 'That is backwards: the strongest forces need the most heat, so they boil LAST.');
    add(r.set.slice().sort(function (a, b) { return IMF[a.i][1] - IMF[b.i][1] || a.m - b.m; }), 'That only looks at the type of force. A big nonpolar molecule can have stronger total dispersion forces than a small polar one.');
    add(r.set.slice().sort(function (a, b) { return a.m - b.m; }), 'That only looks at size. A hydrogen-bonded liquid can beat a heavier one.');
    for (var k = 0; k < 3; k++) { var o = r.order.slice(); o[k] = r.order[k + 1]; o[k + 1] = r.order[k]; add(o, 'Two of these are swapped. Compare their forces and sizes again.'); }
    var g = 0; while (out.length < 5 && g++ < 40) add(shuffle(r.order), 'Compare the forces and the sizes.');
    return out.length === 5 ? out : null;
  }
  function why(r) { return r.order.map(function (x) { return tx(x.f) + ' (' + x.b + ' °C: ' + IMF[x.i][2] + (x.m > 100 ? ', and big' : '') + ')'; }).join(', then ') + '.'; }

  function qHigher() { for (var t = 0; t < 40; t++) { var a = pick(S), b = pick(S); if (a === b || Math.abs(a.b - b.b) < 20) continue; var hi = a.b > b.b ? a : b, lo = hi === a ? b : a;
    return item('Which has the higher boiling point: <b>' + fm(a.f) + '</b> (' + a.n + ') or <b>' + fm(b.f) + '</b> (' + b.n + ')?', [tx(hi.f) + ' (' + hi.n + ')', tx(lo.f) + ' (' + lo.n + ')', 'They are the same', 'Not enough information'], ['', 'Compare the strength of the forces between molecules, and the size.', 'They have different forces.', 'You can compare forces and size.'], hi.n + ' boils at ' + hi.b + ' °C (' + IMF[hi.i][2] + ', molar mass ' + hi.m + '). ' + lo.n + ' boils at ' + lo.b + ' °C (' + IMF[lo.i][2] + ').'); } return null; }
  function qForce() { var x = pick(S), c = ['d', 'p', 'h'].map(function (k) { return IMF[k][0]; }); return item('What is the strongest force between <b>' + fm(x.f) + '</b> (' + x.n + ') molecules?', [IMF[x.i][0]].concat(c.filter(function (y) { return y !== IMF[x.i][0]; })).concat(['Ionic bonds']), ['', 'Check whether the molecule is polar, and whether H is bonded to N, O, or F.', 'Check whether the molecule is polar, and whether H is bonded to N, O, or F.', 'Ionic bonds are between ions, not between molecules.'], fm(x.f) + ' is ' + IMF[x.i][2] + '.'); }
  var FACTS = [['Why does water boil at a much higher temperature than hydrogen sulfide (H₂S)?', ['Water molecules hydrogen bond, which is a stronger force', 'Water is bigger', 'Water is nonpolar', 'H₂S has ionic bonds'], 'Hydrogen bonding is the strongest of the three forces between molecules.'],
    ['Which force is present in EVERY molecule?', ['London dispersion', 'Hydrogen bonding', 'Dipole-dipole', 'Ionic bonding'], 'All molecules have temporary dipoles from moving electrons, so all have dispersion forces.'],
    ['Going from methane to butane, the boiling point rises because…', ['bigger molecules have stronger dispersion forces', 'butane is polar', 'butane has hydrogen bonds', 'butane is lighter'], 'More electrons means bigger temporary dipoles, so stronger dispersion forces.'],
    ['Boiling breaks…', ['the forces BETWEEN molecules, not the bonds inside them', 'the bonds inside each molecule', 'the nuclei', 'covalent bonds only'], 'Liquid water to steam is still H₂O. Only the attractions between molecules are overcome.'],
    ['The stronger the forces between molecules, the ________ the boiling point.', ['higher', 'lower', 'the same', 'negative'], 'More energy is needed to pull the molecules apart.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about what holds the molecules together.', 'Think about what holds the molecules together.', 'Think about what holds the molecules together.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qHigher, qHigher, qForce, qForce, fact].forEach(function (m) { var x = null; for (var t = 0; t < 8 && !x; t++) x = m(); if (x) out.push(x); }); return out; }

  window.CHEM_BOILRACE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🏁 Four liquids on the same flame. Rank them from <b>first to boil</b> to <b>last to boil</b>, and name the strongest force in the last one.</div>' + (r.card ? '<div class="cpsm" style="text-align:center;margin:4px 0">🐘 Size card: a big molecule beats a smaller one that looks stronger. A right order pays ×1.5, a wrong order costs 20.</div>' : ''); }
    function track(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 ' + (30 + 4 * 52) + '" role="img" aria-label="Four liquids racing to boil" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', lo = -200, hi = 140, X0 = 190, X1 = 570;
      function X(b) { return X0 + (X1 - X0) * (b - lo) / (hi - lo); }
      r.set.forEach(function (x, k) { var y = 14 + k * 52, rank = r.order.indexOf(x), beg = (0.2 + rank * 0.9).toFixed(1), W = X(x.b) - X0;
        s += '<rect x="8" y="' + y + '" width="582" height="44" rx="10" fill="#1b2140" stroke="#334155"/>';
        s += '<text x="18" y="' + (y + 20) + '" font-size="16" font-weight="800" fill="#e2e8f0">' + tx(x.f) + '</text><text x="18" y="' + (y + 36) + '" font-size="12" fill="#a4aaca">' + x.n + ' · ' + x.m + ' g/mol</text>';
        s += '<rect x="' + X0 + '" y="' + (y + 12) + '" width="' + (X1 - X0) + '" height="20" rx="10" fill="#0f1226"/>';
        if (show) { s += '<rect x="' + X0 + '" y="' + (y + 12) + '" width="' + (still ? W : 0) + '" height="20" rx="10" fill="' + (x.i === 'h' ? '#38bdf8' : x.i === 'p' ? '#a78bfa' : '#fbbf24') + '">' + (still ? '' : '<animate attributeName="width" from="0" to="' + W.toFixed(1) + '" dur="' + (0.8 + rank * 0.3).toFixed(1) + 's" begin="' + (0.2 + rank * 0.3).toFixed(1) + 's" fill="freeze"/>') + '</rect>';
          s += '<text x="' + (X0 + 8) + '" y="' + (y + 27) + '" font-size="12" font-weight="800" fill="#0b1020">' + (x.b) + ' °C · ' + IMF[x.i][0] + '</text><text x="582" y="' + (y + 20) + '" text-anchor="end" font-size="20" font-weight="900" fill="#fde047">' + (rank + 1) + '</text>';
          for (var q = 0; q < 4; q++) s += '<circle cx="' + (X(x.b) - 6 - q * 9) + '" cy="' + (y + 22) + '" r="3.5" fill="#fff" opacity="' + (still ? 0.8 : 0) + '">' + (still ? '' : '<animate attributeName="cy" values="' + (y + 28) + ';' + (y + 4) + '" dur=".9s" begin="' + (beg + 'd').replace('d', 's') + '" repeatCount="3"/><set attributeName="opacity" to=".9" begin="' + beg + 's" fill="freeze"/>') + '</circle>'; }
        else s += '<text x="' + (X0 + 8) + '" y="' + (y + 27) + '" font-size="12" fill="#6b7299">?</text>'; });
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.br, res = (G.br || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: order ' + (o.okO ? '✅' : '❌') + ', last-to-boil force ' + (o.okF ? '✅' : '❌') + (o.cardUsed ? (o.okO ? ' · 🐘 ×1.5' : ' · 🐘 −20') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { boilrace: {
      title: 'Boiling Point Race', icon: '🏁', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 6 (intermolecular forces and boiling points), fresh every game.',
      blurb: 'Rank four liquids by when they boil, reading the forces between molecules and their size.',
      soloNote: 'Rank the liquids first-to-boil to last-to-boil. Strong forces need more heat.',
      how: ['Every round: four liquids on the same flame. Vote the order they will boil, first to last, and name the strongest force in the LAST one.', 'Strong forces between molecules need more heat to pull apart: hydrogen bonding is strongest, then dipole-dipole, then London dispersion. Bigger molecules have stronger dispersion forces.',
        'A right order pays 70, the right force pays 20, plus up to 20 for answers.', '🐘 A size card: a big nonpolar molecule beats a smaller polar one. A right order pays ×1.5, a wrong order costs 20. Under half right: the card skips you.'],
      solo: ['Every round: four liquids on the same flame. Pick the order they boil, first to last, and the strongest force in the last one.', 'Hydrogen bonding is strongest, then dipole-dipole, then dispersion. Bigger molecules have stronger dispersion.', 'A right order pays 70, the right force 20, plus 20 for a right answer.', '🐘 A size card: right order ×1.5, wrong order −20.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 20 && !r; t++) { var q = round(i); q.opts = options(q); if (q.opts) r = q; } it.br = r; },
      rows: function (q) { var r = q.br; return r ? [{ key: 'o', title: '🏁 Boiling order (first → last)', def: r.opts[2].v, opts: r.opts.map(function (x) { return [x.v, x.v]; }) }, { key: 'f', title: '🔗 Strongest force in the LAST one', def: 'd', opts: [['d', 'London dispersion'], ['p', 'Dipole-dipole'], ['h', 'Hydrogen bonding']] }] : []; },
      pubx: function (q, it) { var r = it.br; q.br = { card: r.card, opts: r.opts.map(function (x) { return { v: x.v }; }), set: r.set }; },
      pad: function (q) { var r = q.br; return r ? card(r) + '<div class="cpsm" style="text-align:center">' + r.set.map(function (x) { return fm(x.f) + ' (' + x.n + ', ' + x.m + ' g/mol)'; }).join(' · ') + '</div>' : ''; },
      score: function (G, it, st) {
        var r = it.br; G.br = G.br || {};
        if (!G.br[r.id]) G.br[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var o = String(api.vote(s, 'o', r.opts[2].v)), f = api.vote(s, 'f', 'd'), okO = o === r.opts[0].v, okF = f === r.last.i, cardUsed = r.card && s.mult >= 0.5 - 1e-9, pts = (okO ? 70 : 0) + (okF ? 20 : 0) + Math.round(20 * s.mult);
          if (cardUsed) pts = okO ? Math.round(pts * 1.5) : Math.max(0, pts - 20); return { okO: okO, okF: okF, cardUsed: cardUsed, pts: pts };
        });
        var res = G.br[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.okO ? ' ✅ order' : ' ❌ order'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.br, show = ph === 'show'; return card(r) + track(r, show) + (show ? lines(G, it) : '<div class="cpsm" style="text-align:center;margin-top:6px">Compare the forces and the sizes.</div>'); }
    } };
  };
})();
