/* 🧊 Lattice Lab (2026-12-16): idea 3 on dev/chem-game-ideas-2026-12-16.html, a Unit 7 ionic-formula game for the class pack + solo.
   - Every round: a positive ion and a negative ion. Teams vote how many of each make a NEUTRAL crystal, and name the compound.
   - Reveal: the ions snap into a lattice, and a balance shows the total + charge equal the total − charge.
   - Scoring: right cation count = 30, right anion count = 30, right name = 20, plus up to 20 for answers.
   - Chance: 🧪 a polyatomic card (SO₄²⁻, NO₃⁻, NH₄⁺, and so on, so a pair in parentheses may be needed).
     ➕ a transition-metal card: the name gives a Roman numeral (iron(III) chloride), so teams read the charge from the name; they vote the cation's charge instead of the name.
     Card rounds pay +25 when all three rows are right. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function sup(n) { return n === 1 ? '' : String(n).split('').map(function (d) { return SUP[d]; }).join(''); }
  function chg(c) { return sup(Math.abs(c)) + (c > 0 ? '⁺' : '⁻'); }
  function sub(n) { return n === 1 ? '' : '<sub>' + n + '</sub>'; }
  // symbol, name, charge, poly?
  var CAT = [['Na', 'sodium', 1], ['K', 'potassium', 1], ['Li', 'lithium', 1], ['Ag', 'silver', 1], ['Mg', 'magnesium', 2], ['Ca', 'calcium', 2], ['Ba', 'barium', 2], ['Zn', 'zinc', 2], ['Al', 'aluminum', 3], ['NH₄', 'ammonium', 1, true]].map(function (x) { return { s: x[0], n: x[1], c: x[2], poly: !!x[3] }; });
  var TRN = [['Fe', 'iron', 2], ['Fe', 'iron', 3], ['Cu', 'copper', 1], ['Cu', 'copper', 2], ['Pb', 'lead', 2], ['Pb', 'lead', 4], ['Sn', 'tin', 2], ['Sn', 'tin', 4]].map(function (x) { return { s: x[0], n: x[1], c: x[2], roman: ['', 'I', 'II', 'III', 'IV'][x[2]] }; });
  var ANI = [['Cl', 'chloride', -1], ['Br', 'bromide', -1], ['F', 'fluoride', -1], ['I', 'iodide', -1], ['O', 'oxide', -2], ['S', 'sulfide', -2], ['N', 'nitride', -3], ['P', 'phosphide', -3], ['NO₃', 'nitrate', -1, true], ['OH', 'hydroxide', -1, true], ['CO₃', 'carbonate', -2, true], ['SO₄', 'sulfate', -2, true], ['PO₄', 'phosphate', -3, true]].map(function (x) { return { s: x[0], n: x[1], c: x[2], poly: !!x[3] }; });
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '7' } : null; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function fml(r) { var a = r.cat, b = r.ani; function part(x, n) { return x.poly && n > 1 ? '(' + x.s + ')' + sub(n) : x.s + sub(n); } return part(a, r.nC) + part(b, r.nA); }
  function cname(c) { return c.roman ? c.n + '(' + c.roman + ')' : c.n; }
  function full(r) { return cname(r.cat) + ' ' + r.ani.n; }
  function build(i) {
    var card = i > 0 ? pick([null, null, null, 'poly', 'trans']) : null;
    for (var t = 0; t < 200; t++) {
      var cat = card === 'trans' ? pick(TRN) : pick(CAT.filter(function (x) { return card === 'poly' ? true : !x.poly; })), ani = pick(ANI.filter(function (x) { return card === 'poly' ? (x.poly || cat.poly) : !x.poly; }));
      if (card === 'poly' && !(cat.poly || ani.poly)) continue; var g = gcd(cat.c, -ani.c), nC = -ani.c / g, nA = cat.c / g;
      var r = { id: i + '-' + Math.random().toString(36).slice(2, 7), cat: cat, ani: ani, nC: nC, nA: nA, card: card };
      var nm = full(r), names = [{ v: nm, w: '' }], seen = {}; seen[nm] = 1;
      var altA = shuffle(ANI.filter(function (x) { return x !== ani && x.poly === ani.poly; })).slice(0, 2), altC = shuffle((card === 'trans' ? TRN : CAT).filter(function (x) { return x !== cat && (cat.roman ? x.n === cat.n : x.poly === cat.poly); })).slice(0, 2);
      var alts = [[cname(cat) + ' ' + ani.n.replace(/ide$|ate$/, function (m) { return m === 'ide' ? 'ine' : 'ite'; }), 'Check the ending: a simple negative ion ends in -ide, and a polyatomic keeps its name.']];
      altA.forEach(function (x) { alts.push([cname(cat) + ' ' + x.n, 'That is a different negative ion. Check its charge and formula.']); }); altC.forEach(function (x) { alts.push([cname(x) + ' ' + ani.n, cat.roman ? 'The Roman numeral is the charge of the cation. Check it against the formula.' : 'That is a different positive ion.']); });
      alts.forEach(function (x) { if (!seen[x[0]] && names.length < 5) { seen[x[0]] = 1; names.push({ v: x[0], w: x[1] }); } });
      if (names.length < 5) continue; r.names = names.sort(function (a, b) { return a.v < b.v ? -1 : 1; }); r.nm = nm;
      r.chs = [1, 2, 3, 4, 5].filter(function (x) { return x <= 4; }); return r;
    }
    return null;
  }
  function why(r) { return fml(r).replace(/<[^>]+>/g, function (m) { return m; }) + ': ' + r.nC + ' × (' + r.cat.c + '+) = +' + (r.nC * r.cat.c) + ' and ' + r.nA + ' × (' + Math.abs(r.ani.c) + '−) = −' + (r.nA * Math.abs(r.ani.c)) + ', so the crystal is neutral. Formula unit: <b>' + fml(r) + '</b>. Name: <b>' + full(r) + '</b>.'; }
  function ions(r) { return (r.card === 'trans' ? '<b>' + cname(r.cat) + '</b>' : '<b>' + r.cat.s + chg(r.cat.c) + '</b>') + ' and <b>' + r.ani.s + chg(r.ani.c) + '</b>'; }

  function qCount() { var r = build(0); if (!r) return null; var right = r.nC + ' ' + r.cat.s + ' : ' + r.nA + ' ' + r.ani.s, alts = [[r.nA, r.nC], [1, 1], [r.nC + 1, r.nA], [r.nC, r.nA + 1], [r.nC * 2, r.nA * 2]].map(function (x) { return x[0] + ' ' + r.cat.s + ' : ' + x[1] + ' ' + r.ani.s; }).filter(function (x, i, a) { return x !== right && a.indexOf(x) === i; }).slice(0, 3); if (alts.length < 3) return null;
    return item('Which ratio of ions makes a neutral crystal from <b>' + r.cat.s + chg(r.cat.c) + '</b> and <b>' + r.ani.s + chg(r.ani.c) + '</b>?', [right].concat(alts), ['', 'Check that the positive and negative charges cancel.', 'Check that the positive and negative charges cancel.', 'Check that the positive and negative charges cancel.'], why(r)); }
  function qFormula() { var r = build(0); if (!r) return null; var right = fml(r), alts = [r.cat.s + sub(r.ani.c * -1) + r.ani.s + sub(r.cat.c), r.cat.s + r.ani.s, r.cat.s + sub(r.nC + 1) + r.ani.s + sub(r.nA)]; alts = alts.filter(function (x, i, a) { return x !== right && a.indexOf(x) === i; }); if (alts.length < 3) return null;
    return item('What is the formula of <b>' + full(r) + '</b>?', [right].concat(alts.slice(0, 3)), ['', 'Swap and drop the charges, then reduce. Or add up charges until they cancel.', 'The charges are not balanced with 1:1.', 'Add up the charges again.'], why(r)); }
  function qName() { var r = build(0); if (!r) return null; var wr = r.names.filter(function (x) { return x.v !== r.nm; }).slice(0, 3); return item('What is the name of <b>' + fml(r) + '</b>?', [r.nm].concat(wr.map(function (x) { return x.v; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  var FACTS = [['Ionic compounds are made of…', ['positive and negative ions attracted to each other', 'molecules sharing electrons', 'neutral atoms', 'only metals'], 'Opposite charges attract: that is the ionic bond.'], ['What is the overall charge of an ionic compound?', ['zero (neutral)', 'positive', 'negative', 'it depends on the metal'], 'The positive and negative charges cancel exactly.'], ['A “formula unit” is…', ['the smallest whole-number ratio of ions in the crystal', 'one molecule', 'one ion', 'the mass of the crystal'], 'Ionic compounds are crystals, not molecules, so we write a formula unit: NaCl, MgCl₂.'], ['In iron(III) chloride, what does the Roman numeral III mean?', ['the iron ion has a 3+ charge', 'there are three irons', 'there are three chlorines', 'the compound has 3 atoms'], 'The Roman numeral is the charge on the metal ion.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about charge.', 'Think about charge.', 'Think about charge.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qCount, qFormula, qFormula, qName, qName, fact].forEach(function (m) { var x = null; for (var t = 0; t < 12 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_LATTICE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🧊 Ions: ' + ions(r) + '. How many of each make a neutral crystal, and ' + (r.card === 'trans' ? 'what is the cation’s charge?' : 'what is its name?') + '</div>' + (r.card === 'poly' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🧪 Polyatomic card: a group of atoms counts as ONE ion. Use parentheses when you need more than one.</div>' : r.card === 'trans' ? '<div class="cpsm" style="text-align:center;margin:4px 0">➕ Transition-metal card: the Roman numeral in the name is the cation’s charge.</div>' : ''); }
    function lattice(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 230" role="img" aria-label="Ions snapping into a lattice, and a charge balance" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      s += '<g transform="translate(20 20)"><text x="70" y="0" text-anchor="middle" font-size="13" fill="#a4aaca">the two ions</text>';
      function tile(x, label, col) { return '<circle cx="' + x + '" cy="50" r="30" fill="' + col + '" stroke="#fff" stroke-width="2"/><text x="' + x + '" y="56" text-anchor="middle" font-size="' + (label.length > 4 ? 15 : 20) + '" font-weight="800" fill="#0b1020">' + label + '</text>'; }
      s += tile(40, r.card === 'trans' ? cname(r.cat) : r.cat.s + chg(r.cat.c), '#fca5a5') + tile(110, r.ani.s + chg(r.ani.c), '#93c5fd') + '</g>';
      if (show) {
        var gx = 250, k = 0, n = 4; for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) { var pos = (a + b) % 2 === 0, cx = gx + a * 44, cy = 40 + b * 44; s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (pos ? 12 : 17) + '" fill="' + (pos ? '#fca5a5' : '#93c5fd') + '" stroke="#fff"' + (still ? '/>' : ' opacity="0"><set attributeName="opacity" to="1" begin="' + (0.1 + (a + b) * 0.12).toFixed(2) + 's" fill="freeze"/></circle>'); }
        s += '<text x="' + (gx + 66) + '" y="226" text-anchor="middle" font-size="12" fill="#a4aaca">a crystal lattice (alternating + and −)</text>';
        s += '<g transform="translate(460 40)"><line x1="-90" y1="40" x2="90" y2="40" stroke="#e2e8f0" stroke-width="5"/><polygon points="0,40 -12,80 12,80" fill="#94a3b8"/>' +
          '<text x="-70" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#fca5a5">+' + (r.nC * r.cat.c) + '</text><text x="70" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#93c5fd">−' + (r.nA * Math.abs(r.ani.c)) + '</text><text x="0" y="110" text-anchor="middle" font-size="14" font-weight="800" fill="#86efac">balanced: ' + r.nC + ' : ' + r.nA + '</text><text x="0" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#fde047">' + fml(r).replace(/<sub>/g, '').replace(/<\/sub>/g, '') + '</text></g>';
      } else { s += '<g transform="translate(460 40)"><line x1="-90" y1="30" x2="90" y2="50" stroke="#e2e8f0" stroke-width="5"' + (still ? '/>' : '><animateTransform attributeName="transform" type="rotate" values="-6 0 40;6 0 40;-6 0 40" dur="2.4s" repeatCount="indefinite"/></line>') + '<polygon points="0,40 -12,80 12,80" fill="#94a3b8"/><text x="0" y="110" text-anchor="middle" font-size="30" fill="#6b7299">?</text></g>'; }
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.ll, res = (G.ll || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.c + ' : ' + o.a + (o.okC && o.okA ? ' ✅' : ' ❌') + ', ' + (r.card === 'trans' ? 'charge ' + o.n : o.n) + (o.okN ? ' ✅' : ' ❌') + (o.bonus ? ' · +25' : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { lattice: {
      title: 'Lattice Lab', icon: '🧊', rounds: 8, secs: 75,
      qfrom: 'Questions: Unit 7 (ionic formulas and names, charges that cancel, polyatomic ions, Roman numerals), fresh every game.',
      blurb: 'Snap positive and negative ions into a neutral crystal. Find the ratio, then name it.',
      soloNote: 'Make the total + charge equal the total − charge.',
      how: ['Every round: a positive ion and a negative ion. Vote how many of each make a NEUTRAL crystal (the charges cancel), and name the compound.', 'Right cation count pays 30, right anion count 30, right name 20, plus up to 20 for right answers.', '🧪 A polyatomic card: a group of atoms counts as one ion. ➕ A transition-metal card: the Roman numeral is the cation’s charge, so you vote the charge instead of the name. Card rounds pay +25 when all three rows are right.'],
      solo: ['Every round: a positive ion and a negative ion. Pick how many of each make a neutral crystal, and name the compound.', 'Cation count 30, anion count 30, name 20, plus 20 for a right answer.', '🧪 Polyatomic: one group of atoms is one ion. ➕ Transition metal: the Roman numeral is the charge. Card rounds: +25 when all three are right.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.ll = r; },
      rows: function (q) { var r = q.ll; if (!r) return []; var rows = [{ key: 'c', title: '➕ How many positive ions (' + (r.card === 'trans' ? cname(r.cat) : r.cat.s + chg(r.cat.c)) + ')?', def: '1', opts: [1, 2, 3, 4].map(function (n) { return [String(n), String(n)]; }) }, { key: 'a', title: '➖ How many negative ions (' + r.ani.s + chg(r.ani.c) + ')?', def: '1', opts: [1, 2, 3, 4].map(function (n) { return [String(n), String(n)]; }) }];
        rows.push(r.card === 'trans' ? { key: 'n', title: '🔢 What is the cation’s charge?', def: '1', opts: [1, 2, 3, 4].map(function (n) { return [String(n), '+' + n]; }) } : { key: 'n', title: '🏷️ Name', def: r.names[2].v, opts: r.names.map(function (x) { return [x.v, x.v]; }) }); return rows; },
      pubx: function (q, it) { var r = it.ll; q.ll = { cat: r.cat, ani: r.ani, card: r.card, names: r.names.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.ll ? card(q.ll) : ''; },
      score: function (G, it, st) {
        var r = it.ll; G.ll = G.ll || {};
        if (!G.ll[r.id]) G.ll[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var c = String(api.vote(s, 'c', '1')), a = String(api.vote(s, 'a', '1')), n = String(api.vote(s, 'n', r.card === 'trans' ? '1' : r.names[2].v)), okC = +c === r.nC, okA = +a === r.nA, okN = r.card === 'trans' ? +n === r.cat.c : n === r.nm, all = okC && okA && okN, bonus = r.card && all;
          return { c: c, a: a, n: n, okC: okC, okA: okA, okN: okN, bonus: bonus, pts: (okC ? 30 : 0) + (okA ? 30 : 0) + (okN ? 20 : 0) + (bonus ? 25 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.ll[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.okC && o.okA && o.okN ? ' ✅' : ' ' + [o.okC, o.okA, o.okN].filter(Boolean).length + '/3'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.ll, show = ph === 'show'; return card(r) + lattice(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
