/* 🎲 Isotope Mixer (2026-12-16): idea 5 on dev/chem-game-ideas-2026-12-16.html, a Unit 3 average-atomic-mass game for the class pack + solo.
   - Every round: a bag of 100 marbles stands for the atoms of one element, each color an isotope with its mass number and percent abundance. Teams vote the AVERAGE ATOMIC MASS
     (a weighted average) and which isotope is MOST COMMON.
   - Reveal: the marbles line up, a number line shows each isotope's mass and where the average lands (closest to the most common one).
   - Scoring: right average = 60, right most-common isotope = 20, plus up to 20 for answers.
   - Chance: ☄️ a new-sample card: the sample came from a meteorite, so the abundances shifted. Teams recompute (the average moves), and also vote whether the new average is HIGHER, LOWER or the SAME as the periodic table's.
     On a card round the points are average 50, most common 15, direction 15, plus 20 for answers. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var C = window.Chem;
  // symbol, name, [[mass number, percent], ...] (rounded; whole numbers add to 100)
  var EL = [['Li', 'lithium', [[6, 7], [7, 93]]], ['B', 'boron', [[10, 20], [11, 80]]], ['Cl', 'chlorine', [[35, 76], [37, 24]]], ['Cu', 'copper', [[63, 69], [65, 31]]], ['Br', 'bromine', [[79, 51], [81, 49]]], ['Ag', 'silver', [[107, 52], [109, 48]]], ['Ga', 'gallium', [[69, 60], [71, 40]]], ['Rb', 'rubidium', [[85, 72], [87, 28]]],
    ['Mg', 'magnesium', [[24, 79], [25, 10], [26, 11]]], ['Si', 'silicon', [[28, 92], [29, 5], [30, 3]]], ['N', 'nitrogen', [[14, 99], [15, 1]]], ['Sb', 'antimony', [[121, 57], [123, 43]]]].map(function (x) { return { s: x[0], n: x[1], iso: x[2] }; });
  var COL = ['#f2668b', '#4ab0f5', '#3ecf8e'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '3' } : null; }
  function avg(iso) { return iso.reduce(function (s, i) { return s + i[0] * i[1] / 100; }, 0); }
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
  function top(iso) { return iso.slice().sort(function (a, b) { return b[1] - a[1]; })[0]; }
  function build(i) {
    for (var t = 0; t < 200; t++) {
      var e = pick(EL), base = e.iso.map(function (x) { return x.slice(); }), card = i > 0 && Math.random() < 0.3 ? 'meteor' : null, iso = base, a0 = avg(base);
      if (card === 'meteor') { if (e.iso.length === 3) continue; var d = ri(10, 25), dir = Math.random() < 0.5 ? 1 : -1; iso = base.map(function (x) { return x.slice(); }); var heavy = 1, light = 0; if (dir > 0) { if (iso[light][1] < d) continue; iso[light][1] -= d; iso[heavy][1] += d; } else { if (iso[heavy][1] < d) continue; iso[heavy][1] -= d; iso[light][1] += d; } }
      var a1 = avg(iso), ans = f2(a1), tp = top(iso); if (iso.some(function (x) { return x[1] <= 0; })) continue; if (iso.length === 2 && iso[0][1] === iso[1][1]) continue;
      var c = [{ v: ans, w: '', n: a1 }], seen = {}; seen[ans] = 1;
      var simple = iso.reduce(function (s, x) { return s + x[0]; }, 0) / iso.length, swapped = iso.reduce(function (s, x, k) { return s + x[0] * iso[iso.length - 1 - k][1] / 100; }, 0), wrongs = [[simple, 'That is the plain average of the masses. A weighted average counts each isotope by its abundance, so it lands nearer the most common one.'], [swapped, 'You matched the percents with the wrong masses. The average should be closest to the mass of the most common isotope.'], [Math.round(a1), 'The average atomic mass is not a whole number. Multiply each mass by its decimal abundance and add.'], [tp[0], 'That is the mass of the most common isotope. The average is close to it but not exact, because the others pull it a little.'], [a1 + iso.length * 0.5, 'Check the multiplication: each mass × its decimal (percent ÷ 100).'], [a0, card === 'meteor' ? 'That is the NORMAL average from the periodic table. This sample has different abundances.' : null]];
      wrongs.forEach(function (x) { if (x[1] === null) return; var v = f2(x[0]); if (!seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } });
      var g = 0; while (c.length < 5 && g++ < 30) { var v2 = f2(a1 + ri(-3, 3) * 0.2 + 0.07); if (!seen[v2]) { seen[v2] = 1; c.push({ v: v2, w: 'Check the multiplication and the addition.', n: +v2 }); } }
      if (c.length < 5) continue; c.sort(function (a, b) { return a.n - b.n; });
      var dirAns = card === 'meteor' ? (a1 > a0 + 0.005 ? 'higher' : a1 < a0 - 0.005 ? 'lower' : 'same') : null;
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), e: e, iso: iso, base: base, a0: a0, a1: a1, ans: ans, opts: c, card: card, top: tp, dir: dirAns };
    }
    return null;
  }
  function isoTxt(r) { return r.iso.map(function (x) { return r.e.s + '-' + x[0] + ' (' + x[1] + '%)'; }).join(', '); }
  function why(r) { var parts = r.iso.map(function (x) { return x[0] + ' × ' + (x[1] / 100); }); return 'Weighted average: ' + parts.join(' + ') + ' = <b>' + r.ans + '</b>. The most common isotope is <b>' + r.e.s + '-' + r.top[0] + '</b>' + (r.card === 'meteor' ? '; the periodic-table average is about ' + f2(r.a0) + ', so this sample is <b>' + r.dir + '</b>' : '') + '.'; }

  function qAvg() { var r = build(0); if (!r) return null; var wr = r.opts.filter(function (x) { return x.v !== r.ans; }); return item('A sample of <b>' + r.e.n + '</b> has ' + isoTxt(r) + '. What is the average atomic mass?', [r.ans].concat(wr.map(function (x) { return x.v; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qCommon() { var r = build(0); if (!r) return null; var o = r.iso.map(function (x) { return r.e.s + '-' + x[0]; }), right = r.e.s + '-' + r.top[0], wr = o.filter(function (x) { return x !== right; }); wr = wr.concat(['They are equally common', 'Not enough information']).slice(0, 3); return item('A sample of <b>' + r.e.n + '</b> has ' + isoTxt(r) + '. Which isotope is the most common?', [right].concat(wr), ['', 'Look for the biggest percent.', 'One has a bigger percent.', 'You have the abundances.'], 'The biggest percent is ' + r.top[1] + '%: <b>' + right + '</b>.'); }
  function qClosest() { var r = build(0); if (!r || r.iso.length !== 2) return null; var right = r.e.s + '-' + r.top[0], other = r.e.s + '-' + r.iso.filter(function (x) { return x !== r.top; })[0][0]; return item('<b>' + r.e.n + '</b> has ' + isoTxt(r) + '. The average atomic mass is closest to the mass of which isotope?', [right, other, 'Exactly halfway between them', 'It is not near either one'], ['', 'The average is pulled toward the isotope with the LARGER abundance.', 'It is only halfway if the abundances are equal.', 'The average always lies between the lightest and the heaviest mass.'], 'The average is pulled toward the most abundant isotope: <b>' + right + '</b>. ' + why(r)); }
  function qNeut() { var e = pick(EL), x = pick(e.iso), z = (C && C.ptBy && C.ptBy[e.s]) ? C.ptBy[e.s].z : null; if (!z && C && C.PT) { for (var k = 0; k < C.PT.length; k++) if (C.PT[k].s === e.s) z = k + 1; } if (!z) return null; var n = x[0] - z; return item('How many neutrons are in <b>' + e.s + '-' + x[0] + '</b>?', [String(n), String(x[0]), String(z), String(n + 1)], ['', 'That is the mass number (protons + neutrons).', 'That is the number of protons.', 'Subtract the protons from the mass number exactly.'], e.n + ' has ' + z + ' protons, so neutrons = ' + x[0] + ' − ' + z + ' = <b>' + n + '</b>.'); }
  var FACTS = [['Isotopes of the same element have different numbers of…', ['neutrons', 'protons', 'electrons only', 'valence electrons'], 'Same protons (same element), different neutrons (different mass).'], ['The average atomic mass on the periodic table is…', ['a weighted average of all the isotopes', 'the mass of the most common isotope only', 'a plain average of all isotopes', 'the mass number of the lightest isotope'], 'Each isotope counts in proportion to how common it is.'], ['If 90% of an element’s atoms are the lighter isotope, the average atomic mass will be…', ['closer to the lighter isotope', 'closer to the heavier isotope', 'exactly halfway', 'impossible to say'], 'The average is pulled toward the more abundant isotope.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about what changes between isotopes.', 'Think about what changes between isotopes.', 'Think about what changes between isotopes.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qAvg, qAvg, qCommon, qClosest, qNeut, fact].forEach(function (m) { var x = null; for (var t = 0; t < 12 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_ISOMIX = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🎲 A bag of 100 <b>' + r.e.n + '</b> atoms: ' + isoTxt(r) + '. What is the average atomic mass, and which isotope is the most common?' + (r.card === 'meteor' ? ' Is this sample’s average higher, lower, or the same as the periodic table’s?' : '') + '</div>' + (r.card === 'meteor' ? '<div class="cpsm" style="text-align:center;margin:4px 0">☄️ New-sample card: this sample came from a meteorite. The abundances shifted, so compute from the numbers above (not the periodic table).</div>' : ''); }
    function picture(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 250" role="img" aria-label="Marbles for each isotope and a number line with the average" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', k = 0;
      r.iso.forEach(function (x, ix) { for (var q = 0; q < x[1]; q++) { var cx = 24 + (k % 20) * 14, cy = 22 + Math.floor(k / 20) * 14; s += '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="' + COL[ix] + '"' + (still || !show ? '/>' : ' opacity="0"><set attributeName="opacity" to="1" begin="' + (0.02 * k).toFixed(2) + 's" fill="freeze"/></circle>'); k++; } });
      r.iso.forEach(function (x, ix) { s += '<circle cx="330" cy="' + (30 + ix * 22) + '" r="7" fill="' + COL[ix] + '"/><text x="344" y="' + (34 + ix * 22) + '" font-size="14" fill="#e2e8f0">' + r.e.s + '-' + x[0] + ': ' + x[1] + '%</text>'; });
      var lo = Math.min.apply(null, r.iso.map(function (x) { return x[0]; })) - 1, hi = Math.max.apply(null, r.iso.map(function (x) { return x[0]; })) + 1, X = function (m) { return 40 + 520 * (m - lo) / (hi - lo); };
      s += '<line x1="40" y1="180" x2="560" y2="180" stroke="#64748b" stroke-width="3"/>';
      r.iso.forEach(function (x, ix) { s += '<circle cx="' + X(x[0]) + '" cy="180" r="' + (6 + x[1] / 8) + '" fill="' + COL[ix] + '" opacity=".85"/><text x="' + X(x[0]) + '" y="214" text-anchor="middle" font-size="13" fill="#e2e8f0">' + x[0] + '</text>'; });
      if (show) s += '<text x="' + X(r.a1) + '" y="150" text-anchor="middle" font-size="22">▼</text><text x="' + X(r.a1) + '" y="136" text-anchor="middle" font-size="14" font-weight="800" fill="#fde047">average ' + r.ans + '</text>' + (r.card === 'meteor' ? '<text x="' + X(r.a0) + '" y="238" text-anchor="middle" font-size="12" fill="#a4aaca">▲ periodic table ' + f2(r.a0) + '</text>' : ''); else s += '<text x="300" y="150" text-anchor="middle" font-size="14" fill="#6b7299">Where does the average land on the line?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.im, res = (G.im || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.m + (o.okM ? ' ✅' : ' ❌') + ', ' + o.c + (o.okC ? ' ✅' : ' ❌') + (r.card ? ', ' + o.d + (o.okD ? ' ✅' : ' ❌') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { isomix: {
      title: 'Isotope Mixer', icon: '🎲', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 3 (isotopes, neutrons, weighted average atomic mass), fresh every game.',
      blurb: 'A bag of marbles stands for the isotopes of an element. Find the weighted average atomic mass.',
      soloNote: 'Multiply each mass by its abundance as a decimal, then add.',
      how: ['Every round: a bag of 100 atoms of one element, with each isotope’s mass number and percent. Vote the AVERAGE ATOMIC MASS (multiply each mass by its percent as a decimal, then add) and which isotope is MOST COMMON.', 'Right average pays 60, right most-common pays 20, plus up to 20 for right answers.',
        '☄️ A new-sample card: the abundances shifted. Use the new numbers, and vote whether the new average is higher, lower, or the same as the periodic table’s. Card rounds pay 50 for the average, 15 for most common, 15 for the direction.'],
      solo: ['Every round: a bag of 100 atoms of one element, with each isotope’s mass number and percent. Pick the AVERAGE ATOMIC MASS and which isotope is MOST COMMON.', 'Average 60, most common 20, plus 20 for a right answer.', '☄️ New-sample card: use the new numbers and also pick higher, lower, or the same as the periodic table (50 + 15 + 15).'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.im = r; },
      rows: function (q) { var r = q.im; if (!r) return []; var rows = [{ key: 'm', title: '🎲 Average atomic mass', def: r.opts[2].v, opts: r.opts.map(function (x) { return [x.v, x.v]; }) }, { key: 'c', title: '🏆 Most common isotope', def: String(r.iso[0][0]), opts: r.iso.map(function (x) { return [String(x[0]), r.e.s + '-' + x[0]]; }) }]; if (r.card) rows.push({ key: 'd', title: '☄️ Compared with the periodic table, this average is…', def: 'same', opts: [['higher', 'Higher'], ['lower', 'Lower'], ['same', 'The same']] }); return rows; },
      pubx: function (q, it) { var r = it.im; q.im = { e: r.e, iso: r.iso, card: r.card, opts: r.opts.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.im ? card(q.im) : ''; },
      score: function (G, it, st) {
        var r = it.im; G.im = G.im || {};
        if (!G.im[r.id]) G.im[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var m = String(api.vote(s, 'm', r.opts[2].v)), c = String(api.vote(s, 'c', String(r.iso[0][0]))), d = r.card ? String(api.vote(s, 'd', 'same')) : '', okM = m === r.ans, okC = +c === r.top[0], okD = r.card ? d === r.dir : false;
          return { m: m, c: r.e.s + '-' + c, d: d, okM: okM, okC: okC, okD: okD, pts: (okM ? (r.card ? 50 : 60) : 0) + (okC ? (r.card ? 15 : 20) : 0) + (okD ? 15 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.im[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.okM ? ' ✅' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.im, show = ph === 'show'; return card(r) + picture(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
