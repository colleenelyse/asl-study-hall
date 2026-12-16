/* 🏷️ Name That Compound (2026-12-16): idea 3 on dev/chem-game-ideas-2026-12-16d.html, a Unit 6 covalent-naming game for the class pack + solo.
   - Every round: a molecule drawn as balls. Teams vote its NAME from the prefix rules (formula → name), or its FORMULA (name → formula), and how many ATOMS are in one molecule.
   - Reveal: the prefixes light up over the atom counts and the name builds itself.
   - Scoring: name or formula 60, atom count 20, plus up to 20 for answers.
   - Chance: 🪤 a trap card mixes in an IONIC compound (metal + nonmetal): no prefixes! Teams vote ionic or covalent and the name (40 / 40 / 20). ⭐ a big-molecule card (the long names): both right pays ×1.5.
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var EL = { C: ['carbon', 'carbide'], N: ['nitrogen', 'nitride'], O: ['oxygen', 'oxide'], S: ['sulfur', 'sulfide'], P: ['phosphorus', 'phosphide'], Cl: ['chlorine', 'chloride'], F: ['fluorine', 'fluoride'], I: ['iodine', 'iodide'], B: ['boron', 'boride'], Si: ['silicon', 'silicide'], Xe: ['xenon', 'xenide'] };
  var COV = [['C', 1, 'O', 1], ['C', 1, 'O', 2], ['N', 2, 'O', 1], ['N', 1, 'O', 1], ['N', 1, 'O', 2], ['N', 2, 'O', 3], ['N', 2, 'O', 4], ['N', 2, 'O', 5], ['S', 1, 'O', 2], ['S', 1, 'O', 3], ['P', 1, 'Cl', 3], ['P', 1, 'Cl', 5], ['C', 1, 'Cl', 4], ['C', 1, 'S', 2], ['S', 1, 'F', 6], ['P', 4, 'O', 10], ['B', 1, 'F', 3], ['Si', 1, 'O', 2], ['Cl', 2, 'O', 1], ['Cl', 1, 'F', 3], ['Xe', 1, 'F', 4], ['O', 1, 'F', 2], ['N', 1, 'I', 3]];
  var ION = [['sodium chloride', 'NaCl'], ['magnesium oxide', 'MgO'], ['calcium chloride', 'CaCl₂'], ['potassium iodide', 'KI'], ['lithium fluoride', 'LiF'], ['aluminum oxide', 'Al₂O₃'], ['sodium oxide', 'Na₂O'], ['calcium fluoride', 'CaF₂'], ['potassium sulfide', 'K₂S'], ['magnesium chloride', 'MgCl₂']];
  var PRE = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'], SUB = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
  function sub(n) { return n > 1 ? String(n).split('').map(function (d) { return SUB[+d]; }).join('') : ''; }
  function pre(n, stem) { var p = PRE[n]; if (/^[aeiou]/.test(stem) && /[ao]$/.test(p)) p = p.slice(0, -1); return p; }
  function name(c, o) { o = o || {}; var n1 = EL[c[0]][0], n2 = EL[c[2]][1], p1 = c[1] > 1 || o.mono1 ? pre(c[1], n1) : '', p2 = o.nopre2 ? '' : pre(c[3] + (o.d2 || 0), n2); return (p1 ? p1 : '') + n1 + ' ' + p2 + n2; }
  function formula(c, o) { o = o || {}; return c[0] + sub(o.sw ? c[3] : c[1]) + c[2] + sub(o.sw ? c[1] : c[3] + (o.d2 || 0)); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '6' } : null; }
  function wrongsName(c) { var o = []; [{ d2: 1 }, { d2: -1 }, { nopre2: true }, { mono1: true }].forEach(function (x) { if ((x.d2 === -1 && c[3] < 2) || (x.d2 === 1 && c[3] >= 10)) return; var v = name(c, x); if (v !== name(c)) o.push([v, x.nopre2 ? 'The second element always gets a prefix, even “mono”.' : x.mono1 ? 'The first element gets no “mono” prefix.' : 'Count the atoms of the second element: that sets its prefix.']); }); var sw = name([c[2], c[3], c[0], c[1]]); if (EL[c[2]]) o.push([sw, 'The less electronegative element goes first.']); return o; }
  function wrongsF(c) { var o = [[formula(c, { sw: true }), 'The subscripts are swapped: the prefix on each element tells you its OWN count.'], [formula(c, { d2: 1 }), 'Check the prefix on the second element.'], [c[0] + c[2] + (c[3] > 1 ? sub(c[3]) : ''), 'The first element’s prefix gives its subscript too.'], [c[0] + sub(c[1] + 1) + c[2] + sub(c[3]), 'Check the first prefix against the subscript.']]; return o.filter(function (x) { return x[0] !== formula(c); }); }
  function atomsOf(c) { return c[1] + c[3]; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'trap', 'big']) : null) : force;
    for (var t = 0; t < 200; t++) {
      if (card === 'trap') { var io = pick(ION), ty = Math.random() < 0.5 ? 'ion' : 'cov'; if (ty === 'cov') { var c0 = pick(COV); var cn = name(c0), cf = formula(c0); var wcn = wrongsName(c0).slice(0, 3); var o = [cn].concat(wcn.map(function (x) { return x[0]; })); if (o.length < 4) continue; return { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card, kind: 'cov', c: c0, f: cf, n: cn, atoms: atomsOf(c0), o: shuffle(o), ans1: 'covalent', ans2: cn }; }
        var wr = [io[0].replace(/ (\w+)$/, function (m, a) { return ' mono' + a; }), 'mono' + io[0], io[0].split(' ')[0] + ' di' + io[0].split(' ')[1]]; return { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card, kind: 'ion', f: io[1], n: io[0], atoms: 0, o: shuffle([io[0]].concat(wr)), ans1: 'ionic', ans2: io[0] }; }
      var c = pick(COV); if (card === 'big' && atomsOf(c) < 5) continue; var dir = Math.random() < 0.5 ? 'f2n' : 'n2f', wr2 = (dir === 'f2n' ? wrongsName(c) : wrongsF(c)); if (wr2.length < 3) continue; var right = dir === 'f2n' ? name(c) : formula(c), opts = [right].concat(wr2.slice(0, 4).map(function (x) { return x[0]; })), ws = {}; wr2.forEach(function (x) { ws[x[0]] = x[1]; });
      var at = atomsOf(c), atO = [at, at + 1, at - 1, at + 2, c[1] * c[3], at - 2].filter(function (x, k, a) { return x > 1 && a.indexOf(x) === k; }).slice(0, 5); if (atO.length < 5 || opts.length < 4) continue; atO.sort(function (a, b) { return a - b; });
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card, kind: 'cov', dir: dir, c: c, f: formula(c), n: name(c), atoms: at, o: shuffle(opts), ws: ws, atO: atO, ans1: right, ans2: String(at) };
    }
    return null;
  }
  function txt(r) { if (r.card === 'trap') return r.kind === 'ion' ? 'Here is <b>' + r.f + '</b>. Is it ionic or covalent, and what is its name?' : 'Here is <b>' + r.f + '</b> (' + 'two nonmetals' + '). Is it ionic or covalent, and what is its name?'; return r.dir === 'f2n' ? 'Name the molecule <b>' + r.f + '</b>.' : 'Write the formula for <b>' + r.n + '</b>.'; }
  function why(r) { if (r.card === 'trap') return r.kind === 'ion' ? '<b>' + r.f + '</b> is a metal plus a nonmetal: <b>ionic</b>, so NO prefixes: <b>' + r.n + '</b>.' : '<b>' + r.f + '</b> is two nonmetals: <b>covalent</b>, so prefixes show the counts: <b>' + r.n + '</b>.'; var c = r.c; return r.f + ': ' + c[0] + ' has ' + c[1] + ' (' + (c[1] > 1 ? PRE[c[1]] : 'no prefix on the first element') + '), ' + c[2] + ' has ' + c[3] + ' (' + pre(c[3], EL[c[2]][1]) + '). Name: <b>' + r.n + '</b>. Atoms in one molecule: ' + c[1] + ' + ' + c[3] + ' = <b>' + r.atoms + '</b>.'; }
  function qF2N() { var r = build(5, null); if (!r || r.dir !== 'f2n') return null; var wr = r.o.filter(function (x) { return x !== r.n; }).slice(0, 3); return item(txt(r), [r.n].concat(wr), [''].concat(wr.map(function (x) { return r.ws[x] || 'Check the prefixes.'; })), why(r)); }
  function qN2F() { var r = build(5, null); if (!r || r.dir !== 'n2f') return null; var wr = r.o.filter(function (x) { return x !== r.f; }).slice(0, 3); return item(txt(r), [r.f].concat(wr), [''].concat(wr.map(function (x) { return r.ws[x] || 'Check the prefixes.'; })), why(r)); }
  function qTrap() { var r = build(5, 'trap'); if (!r) return null; var wr = r.o.filter(function (x) { return x !== r.n; }).slice(0, 3); return item('What is the name of <b>' + r.f + '</b>?', [r.n].concat(wr), ['', r.kind === 'ion' ? 'Ionic compounds never use prefixes.' : 'Check the prefixes.', r.kind === 'ion' ? 'Ionic compounds never use prefixes.' : 'Check the prefixes.', r.kind === 'ion' ? 'Ionic compounds never use prefixes.' : 'Check the prefixes.'], why(r)); }
  var FACTS = [['Prefixes (mono, di, tri…) are used for…', ['covalent compounds (two nonmetals)', 'ionic compounds', 'metals only', 'every compound'], 'Ionic compounds are named without prefixes.'], ['What does “tetra-” mean?', ['4', '2', '3', '5'], 'mono 1, di 2, tri 3, tetra 4, penta 5, hexa 6.'], ['In “carbon monoxide” why is there no prefix on carbon?', ['The first element gets no “mono”', 'Carbon is a metal', 'Prefixes are optional', 'It is ionic'], 'The first element only gets a prefix if there is more than one atom.'], ['What does the ending “-ide” show?', ['the second element’s name changed for a binary compound', 'the compound is ionic', 'the compound has oxygen', 'the number of atoms'], 'Example: oxygen becomes oxide.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about the naming rules.', 'Think about the naming rules.', 'Think about the naming rules.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qF2N, qN2F, qF2N, qN2F, qTrap, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_NAMEIT = function (api) {
    var TEAMS = api.TEAMS, COL = { C: '#475569', N: '#60a5fa', O: '#f87171', S: '#fde047', P: '#f59e0b', Cl: '#4ade80', F: '#a3e635', I: '#a78bfa', B: '#fb923c', Si: '#94a3b8', Xe: '#22d3ee', Na: '#c084fc', Mg: '#e5e7eb', Ca: '#e5e7eb', K: '#c084fc', Li: '#c084fc', Al: '#cbd5e1' };
    function card(r) { return '<div class="cpcard2">🏷️ ' + txt(r) + (r.card === 'trap' ? '' : ' How many atoms are in one molecule?') + '</div>' + (r.card === 'trap' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🪤 Trap card: is it ionic or covalent? Ionic compounds have no prefixes (40 / 40 / 20).</div>' : r.card === 'big' ? '<div class="cpsm" style="text-align:center;margin:4px 0">⭐ Big-molecule card: both right pays ×1.5.</div>' : ''); }
    function balls(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 190" role="img" aria-label="The atoms in the molecule" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      if (r.kind === 'ion') { var m = r.f.match(/[A-Z][a-z]?/g); for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) s += '<circle cx="' + (220 + a * 60) + '" cy="' + (50 + b * 44) + '" r="' + ((a + b) % 2 ? 17 : 13) + '" fill="' + COL[(a + b) % 2 ? m[1] : m[0]] + '"/>'; s += '<text x="300" y="180" text-anchor="middle" font-size="15" font-weight="800" fill="' + (show ? '#86efac' : '#a4aaca') + '">' + (show ? r.n + ' (a lattice of ions, no prefixes)' : 'a crystal of ions') + '</text>'; return s + '</svg>'; }
      var c = r.c, n1 = c[1], n2 = c[3]; function cluster(el, n, x0, col, lab) { var o = ''; for (var k = 0; k < n; k++) { o += '<circle cx="' + (x0 + (k % 5) * 30) + '" cy="' + (60 + Math.floor(k / 5) * 32) + '" r="13" fill="' + col + '" stroke="#0b1020" stroke-width="2"/><text x="' + (x0 + (k % 5) * 30) + '" y="' + (65 + Math.floor(k / 5) * 32) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#0b1020">' + el + '</text>'; } return o + (show ? '<text x="' + (x0 + 60) + '" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#fde047">' + n + ' → ' + (lab || '(no prefix)') + '</text>' : ''); }
      s += cluster(c[0], n1, 60, COL[c[0]], n1 > 1 ? PRE[n1] + '-' : 'no prefix') + cluster(c[2], n2, 330, COL[c[2]], pre(n2, EL[c[2]][1]) + '-');
      s += '<text x="300" y="175" text-anchor="middle" font-size="16" font-weight="800" fill="' + (show ? '#86efac' : '#a4aaca') + '">' + (show ? r.n + ' · ' + r.f : r.dir === 'n2f' ? r.n : r.f) + '</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.nc, res = (G.nc || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', ' + o.b + (o.ok2 ? ' ✅' : ' ❌') + (o.x ? ' · ⭐ ×1.5' : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { nameit: {
      title: 'Name That Compound', icon: '🏷️', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 6 (naming covalent compounds with prefixes, ionic versus covalent), fresh every game.',
      blurb: 'Read the atoms and use the prefix rules to name the molecule, or write its formula from the name.',
      soloNote: 'mono 1, di 2, tri 3, tetra 4, penta 5, hexa 6. The first element gets no mono.',
      how: ['Every round: a molecule drawn as atoms. Vote its NAME (or its FORMULA, from a name) and how many ATOMS are in one molecule.', 'Name or formula 60, atom count 20, plus up to 20 for right answers.', '🪤 A trap card mixes in an IONIC compound (no prefixes!): vote ionic or covalent, and the name (40 / 40 / 20). ⭐ A big-molecule card: both right pays ×1.5.'],
      solo: ['Every round: a molecule drawn as atoms. Pick its NAME (or FORMULA) and how many ATOMS are in one molecule.', 'Name or formula 60, atoms 20, plus 20 for a right answer.', '🪤 Trap: an ionic compound has no prefixes (40 / 40 / 20). ⭐ Big molecule: both right ×1.5.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 40 && !r; t++) r = build(i); it.nc = r; },
      rows: function (q) { var r = q.nc; if (!r) return []; if (r.card === 'trap') return [{ key: 'a', title: '🪤 Ionic or covalent?', def: 'covalent', opts: [['ionic', 'Ionic (metal + nonmetal)'], ['covalent', 'Covalent (two nonmetals)']] }, { key: 'b', title: '🏷️ The name', def: r.o[0], opts: r.o.map(function (x) { return [x, x]; }) }];
        return [{ key: 'a', title: r.dir === 'f2n' ? '🏷️ The name' : '🧪 The formula', def: r.o[0], opts: r.o.map(function (x) { return [x, x]; }) }, { key: 'b', title: '⚛️ Atoms in one molecule', def: String(r.atO[2]), opts: r.atO.map(function (x) { return [String(x), String(x)]; }) }]; },
      pubx: function (q, it) { var r = it.nc; q.nc = { card: r.card, kind: r.kind, f: r.dir === 'n2f' ? '' : r.f, n: r.dir === 'n2f' || r.card === 'trap' ? (r.dir === 'n2f' ? r.n : '') : '', dir: r.dir, o: r.o, atO: r.atO, c: r.c, atoms: r.atoms }; if (r.card === 'trap') q.nc.f = r.f; },
      pad: function (q) { return q.nc ? card(q.nc) : ''; },
      score: function (G, it, st) {
        var r = it.nc; G.nc = G.nc || {};
        if (!G.nc[r.id]) G.nc[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.card === 'trap' ? 'covalent' : r.o[0])), b = String(api.vote(s, 'b', r.card === 'trap' ? r.o[0] : String(r.atO[2]))), ok1 = a === r.ans1, ok2 = b === r.ans2, w1 = r.card === 'trap' ? 40 : 60, w2 = r.card === 'trap' ? 40 : 20, pts = (ok1 ? w1 : 0) + (ok2 ? w2 : 0) + Math.round(20 * s.mult), x = r.card === 'big' && ok1 && ok2; if (x) pts = Math.round(pts * 1.5);
          return { a: a, b: b, ok1: ok1, ok2: ok2, x: x, pts: pts };
        });
        var res = G.nc[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.nc, show = ph === 'show'; return card(r) + balls(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
