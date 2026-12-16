/* 🧲 Ion Match-Up (2026-12-16): idea 6 on dev/chem-game-ideas-2026-12-16d.html, a Unit 4 ions game for the class pack + solo.
   - Every round: an element card (symbol, atomic number, group). Teams vote the CHARGE of the ion it forms and which NOBLE GAS it ends up matching (the same number of electrons).
   - Reveal: the electron dots flip from the atom to the ion's full outer shell, and the charge and the noble gas are named.
   - Scoring: charge 50, noble gas 30, plus up to 20 for answers.
   - Chance: 🔩 a transition-metal card: the charge comes from a compound name or formula (iron(III) chloride, CuO…), and the second answer is the number of electrons in the ion (50 / 30 / 20). 🔎 a wrong-way card: an ion is drawn with some number of electrons, and teams vote whether the drawing is right, and how many electrons it should have.
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  // symbol, name, Z, charge, noble gas it matches
  var E = [['Li', 'lithium', 3, 1], ['Be', 'beryllium', 4, 2], ['Na', 'sodium', 11, 1], ['Mg', 'magnesium', 12, 2], ['Al', 'aluminum', 13, 3], ['N', 'nitrogen', 7, -3], ['O', 'oxygen', 8, -2], ['F', 'fluorine', 9, -1], ['P', 'phosphorus', 15, -3], ['S', 'sulfur', 16, -2], ['Cl', 'chlorine', 17, -1], ['K', 'potassium', 19, 1], ['Ca', 'calcium', 20, 2], ['Se', 'selenium', 34, -2], ['Br', 'bromine', 35, -1], ['Rb', 'rubidium', 37, 1], ['Sr', 'strontium', 38, 2], ['I', 'iodine', 53, -1], ['Cs', 'cesium', 55, 1], ['Ba', 'barium', 56, 2]].map(function (x) { return { s: x[0], n: x[1], z: x[2], q: x[3] }; });
  var TM = [['iron(II) oxide', 'FeO', 'Fe', 26, 2], ['iron(III) chloride', 'FeCl₃', 'Fe', 26, 3], ['iron(III) oxide', 'Fe₂O₃', 'Fe', 26, 3], ['copper(I) oxide', 'Cu₂O', 'Cu', 29, 1], ['copper(II) oxide', 'CuO', 'Cu', 29, 2], ['copper(II) chloride', 'CuCl₂', 'Cu', 29, 2], ['zinc chloride', 'ZnCl₂', 'Zn', 30, 2], ['silver nitrate', 'AgNO₃', 'Ag', 47, 1], ['silver chloride', 'AgCl', 'Ag', 47, 1], ['nickel(II) chloride', 'NiCl₂', 'Ni', 28, 2]].map(function (x) { return { name: x[0], f: x[1], s: x[2], z: x[3], q: x[4] }; });
  var NOBLE = [['He', 2], ['Ne', 10], ['Ar', 18], ['Kr', 36], ['Xe', 54]], CH = ['3−', '2−', '1−', '1+', '2+', '3+'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '4' } : null; }
  function ch(q) { return Math.abs(q) + (q > 0 ? '+' : '−'); }
  function noble(e) { var n = e.z - e.q; for (var k = 0; k < NOBLE.length; k++) if (NOBLE[k][1] === n) return NOBLE[k][0]; return null; }
  function chOpts(q) { var right = ch(q), others = shuffle(CH.filter(function (x) { return x !== right; })).slice(0, 4); return [right].concat(others); }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'tm', 'wrong']) : null) : force;
    for (var t = 0; t < 200; t++) {
      var id = i + '-' + Math.random().toString(36).slice(2, 7);
      if (card === 'tm') { var x = pick(TM), el = x.z - x.q; return { id: id, card: card, tm: x, e: x, ne: el, a: ch(x.q), ans1: ch(x.q), ans2: String(el), o1: shuffle(CH.slice(3).concat(['1−', '2−'])).slice(0, 4).filter(function (v) { return v !== ch(x.q); }).concat([ch(x.q)]), o2: [el - 2, el - 1, el, el + 1, el + 2].map(String) }; }
      var e = pick(E), nb = noble(e); if (!nb) continue;
      if (card === 'wrong') { var ok = Math.random() < 0.4, shown = ok ? e.z - e.q : e.z - e.q + pick([-2, -1, 1, 2]) * (e.q > 0 ? 1 : 1); if (shown < 1) continue; return { id: id, card: card, e: e, shown: shown, ok: ok, need: e.z - e.q, ans1: ok ? 'right' : 'wrong', ans2: String(e.z - e.q), o2: [e.z - e.q - 2, e.z - e.q - 1, e.z - e.q, e.z - e.q + 1, e.z - e.q + 2].map(String) }; }
      return { id: id, card: card, e: e, nb: nb, ans1: ch(e.q), ans2: nb, o1: chOpts(e.q) };
    }
    return null;
  }
  function txt(r) { if (r.card === 'tm') return 'In <b>' + r.tm.name + '</b> (<b>' + r.tm.f + '</b>), what is the charge of the <b>' + r.tm.s + '</b> ion, and how many electrons does the ion have?'; if (r.card === 'wrong') return 'A drawing shows <b>' + r.e.s + ' with a charge of ' + ch(r.e.q) + '</b> and <b>' + r.shown + ' electrons</b>. Is the drawing right, and how many electrons should it have?'; return '<b>' + r.e.n + ' (' + r.e.s + ')</b> has atomic number <b>' + r.e.z + '</b>. What ion does it form, and which noble gas does it match?'; }
  function why(r) { if (r.card === 'tm') return 'The anion in ' + r.tm.f + ' tells the charge: the metal ion is <b>' + r.tm.s + ch(r.tm.q) + '</b>. It lost ' + r.tm.q + ' electron' + (r.tm.q > 1 ? 's' : '') + ': ' + r.tm.z + ' − ' + r.tm.q + ' = <b>' + r.ne + ' electrons</b>.'; if (r.card === 'wrong') return r.e.s + ' has ' + r.e.z + ' protons. With a charge of ' + ch(r.e.q) + ', it has ' + r.e.z + ' ' + (r.e.q > 0 ? '−' : '+') + ' ' + Math.abs(r.e.q) + ' = <b>' + r.need + ' electrons</b>. ' + (r.ok ? 'The drawing is <b>right</b>.' : 'The drawing has ' + r.shown + ', so it is <b>wrong</b>.'); var e = r.e; return e.s + ' is ' + (e.q > 0 ? 'a metal and LOSES ' + e.q + ' electron' + (e.q > 1 ? 's' : '') + ', forming <b>' + e.s + ch(e.q) + '</b>' : 'a nonmetal and GAINS ' + Math.abs(e.q) + ' electron' + (Math.abs(e.q) > 1 ? 's' : '') + ', forming <b>' + e.s + ch(e.q) + '</b>') + '. It now has ' + (e.z - e.q) + ' electrons, the same as <b>' + r.nb + '</b>.'; }
  function qCharge() { var r = build(5, null); if (!r) return null; var o = r.o1; return item('What ion does <b>' + r.e.n + ' (' + r.e.s + ')</b> usually form?', [r.e.s + o[0]].concat(o.slice(1, 4).map(function (c) { return r.e.s + c; })), ['', 'Think about whether it is a metal (loses) or a nonmetal (gains), and its group.', 'Think about whether it is a metal (loses) or a nonmetal (gains), and its group.', 'Think about whether it is a metal (loses) or a nonmetal (gains), and its group.'], why(r)); }
  function qNoble() { var r = build(5, null); if (!r) return null; var o = NOBLE.map(function (x) { return x[0]; }).filter(function (x) { return x !== r.nb; }).slice(0, 3); return item('The ion <b>' + r.e.s + ch(r.e.q) + '</b> has the same electron arrangement as which noble gas?', [r.nb].concat(o), ['', 'Count the electrons in the ion: atomic number minus the charge.', 'Count the electrons in the ion: atomic number minus the charge.', 'Count the electrons in the ion: atomic number minus the charge.'], why(r)); }
  function qTm() { var r = build(5, 'tm'); if (!r) return null; return item('In <b>' + r.tm.name + '</b> (<b>' + r.tm.f + '</b>), what is the charge of the <b>' + r.tm.s + '</b> ion?', [r.tm.s + r.ans1].concat(['1+', '2+', '3+', '1−'].filter(function (c) { return c !== r.ans1; }).slice(0, 3).map(function (c) { return r.tm.s + c; })), ['', 'Use the Roman numeral or the charge of the other ion.', 'Use the Roman numeral or the charge of the other ion.', 'Use the Roman numeral or the charge of the other ion.'], why(r)); }
  var FACTS = [['A metal atom usually becomes an ion by…', ['losing electrons (a positive ion)', 'gaining electrons (a negative ion)', 'losing protons', 'gaining neutrons'], 'Metals lose electrons.'], ['A nonmetal atom usually becomes an ion by…', ['gaining electrons (a negative ion)', 'losing electrons', 'losing protons', 'gaining protons'], 'Nonmetals gain electrons.'], ['What does the Roman numeral in iron(III) mean?', ['the charge of the iron ion, 3+', 'three iron atoms', 'the atomic number', 'the number of neutrons'], 'Roman numerals give the charge of transition metals.'], ['Why do ions form?', ['to get a full outer shell like a noble gas', 'to gain more protons', 'to become heavier', 'to lose their neutrons'], 'A full outer shell is stable.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about full outer shells.', 'Think about full outer shells.', 'Think about full outer shells.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qCharge, qCharge, qNoble, qTm, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_IONMATCH = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🧲 ' + txt(r) + '</div>' + (r.card === 'tm' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🔩 Transition-metal card: read the charge from the compound (50 / 30 / 20).</div>' : r.card === 'wrong' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🔎 Wrong-way card: count protons minus charge to check the electrons.</div>' : ''); }
    function shells(n) { var caps = [2, 8, 8, 18, 18, 32], out = [], left = n; for (var k = 0; k < caps.length && left > 0; k++) { var c = Math.min(caps[k], left); out.push(c); left -= c; } return out; }
    function atom(cx, cy, z, n, label, col, show) {
      var sh = shells(n), s = '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="#f87171"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#0b1020">+' + z + '</text>';
      sh.forEach(function (c, k) { var R = 24 + k * 13; s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="' + col + '" stroke-width="1.5" opacity=".6"/>'; for (var j = 0; j < c; j++) { var a = j / c * 6.2832 + k; s += '<circle cx="' + (cx + R * Math.cos(a)).toFixed(1) + '" cy="' + (cy + R * Math.sin(a)).toFixed(1) + '" r="3" fill="' + col + '"/>'; } });
      return s + '<text x="' + cx + '" y="244" text-anchor="middle" font-size="13" font-weight="800" fill="#e2e8f0">' + label + '</text>';
    }
    function pic(r, show) {
      var s = '<svg viewBox="0 0 600 250" role="img" aria-label="The atom and the ion drawn with electrons" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', e = r.tm || r.e, z = e.z, n0 = z, q = r.tm ? r.tm.q : r.e.q;
      if (r.card === 'wrong') { s += atom(160, 115, z, z, r.e.s + ' atom (' + z + ' electrons)', '#f59e0b', show) + '<text x="300" y="120" text-anchor="middle" font-size="26" fill="#a4aaca">➜</text>' + atom(440, 115, z, r.shown, r.e.s + ch(r.e.q) + ' as drawn (' + r.shown + ' electrons)', r.ok || !show ? '#38bdf8' : '#f87171', show) + (show ? '<text x="440" y="20" text-anchor="middle" font-size="15" font-weight="800" fill="' + (r.ok ? '#86efac' : '#fca5a5') + '">' + (r.ok ? 'drawn right' : 'should have ' + r.need) + '</text>' : ''); return s + '</svg>'; }
      s += atom(150, 120, z, z, (r.tm ? r.tm.s : r.e.s) + ' atom (' + z + ' electrons)', '#f59e0b', show) + '<text x="300" y="125" text-anchor="middle" font-size="26" fill="#a4aaca">➜</text>';
      if (show) s += atom(450, 120, z, z - q, (r.tm ? r.tm.s : r.e.s) + ch(q) + ' (' + (z - q) + ' electrons' + (r.nb ? ', like ' + r.nb : '') + ')', '#38bdf8', show); else s += '<text x="450" y="140" text-anchor="middle" font-size="60" fill="#6b7299">?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.ik, res = (G.ik || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', ' + o.b + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { ionmatch: {
      title: 'Ion Match-Up', icon: '🧲', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 4 (ions, charges, electron counts, noble gas arrangements), fresh every game.',
      blurb: 'An atom gains or loses electrons. Find the ion’s charge, and the noble gas it ends up matching.',
      soloNote: 'Metals lose electrons (positive). Nonmetals gain electrons (negative). Electrons = atomic number − charge.',
      how: ['Every round: an element card. Vote the CHARGE of the ion it forms and which NOBLE GAS it ends up matching (same number of electrons).', 'Charge 50, noble gas 30, plus up to 20 for right answers.', '🔩 A transition-metal card: read the charge from a compound name or formula, then vote the number of electrons in the ion. 🔎 A wrong-way card: an ion is drawn with some electrons: vote whether it is right, and how many it should have.'],
      solo: ['Every round: an element card. Pick the CHARGE of the ion and the NOBLE GAS it matches.', 'Charge 50, noble gas 30, plus 20 for a right answer.', '🔩 Transition metal: read the charge from the compound. 🔎 Wrong way: is the drawing right, and how many electrons should it have?'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 40 && !r; t++) r = build(i); it.ik = r; },
      rows: function (q) { var r = q.ik; if (!r) return []; if (r.card === 'wrong') return [{ key: 'a', title: '🔎 Is the drawing right?', def: 'right', opts: [['right', 'Yes, it is right'], ['wrong', 'No, it has the wrong number of electrons']] }, { key: 'b', title: '⚛️ Electrons it should have', def: r.o2[2], opts: r.o2.map(function (x) { return [x, x]; }) }];
        return [{ key: 'a', title: '🧲 Charge of the ion', def: r.o1[0], opts: CH.map(function (c) { return [c, c]; }) }, r.card === 'tm' ? { key: 'b', title: '⚛️ Electrons in the ion', def: r.o2[2], opts: r.o2.map(function (x) { return [x, x]; }) } : { key: 'b', title: '🎈 Noble gas it matches', def: 'Ne', opts: NOBLE.map(function (x) { return [x[0], x[0]]; }) }]; },
      pubx: function (q, it) { var r = it.ik; q.ik = { card: r.card, e: r.e, tm: r.tm, shown: r.shown, ok: r.ok, need: r.need, o1: r.o1, o2: r.o2 }; },
      pad: function (q) { return q.ik ? card(q.ik) : ''; },
      score: function (G, it, st) {
        var r = it.ik; G.ik = G.ik || {};
        if (!G.ik[r.id]) G.ik[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.card === 'wrong' ? 'right' : r.o1[0])), b = String(api.vote(s, 'b', r.card === 'wrong' || r.card === 'tm' ? r.o2[2] : 'Ne')), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 50 : 0) + (ok2 ? 30 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.ik[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.ik, show = ph === 'show'; return card(r) + pic(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
