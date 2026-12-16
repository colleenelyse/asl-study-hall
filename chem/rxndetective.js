/* 🔍 Reaction Detective (2026-12-16): idea 1 on dev/chem-game-ideas-2026-12-16d.html, a Unit 8 reaction-types game for the class pack + solo.
   - Every round: a balanced equation drawn as particles. Teams vote the TYPE (synthesis, decomposition, single replacement, double replacement, or combustion) and the SUM of all the coefficients (a quick balancing check).
   - Reveal: the products fade in, the pattern is named, and the coefficient total is counted.
   - Scoring: type 60, coefficient sum 20, plus up to 20 for answers.
   - Chance: 🎭 a disguise card swaps the real elements for made-up ones, so only the pattern gives the type away. 🪤 a false-clue card: the equation has CO₂ or H₂O in it but is NOT combustion.
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var TYPES = [['synthesis', 'Synthesis (A + B → AB)'], ['decomposition', 'Decomposition (AB → A + B)'], ['single', 'Single replacement (A + BC → AC + B)'], ['double', 'Double replacement (AB + CD → AD + CB)'], ['combustion', 'Combustion (burns in O₂, makes CO₂ and H₂O)']];
  // [type, reactants, products] each [coefficient, formula]; trap = looks like combustion but is not
  var R = [
    ['synthesis', [[1, 'N₂'], [3, 'H₂']], [[2, 'NH₃']]], ['synthesis', [[2, 'Na'], [1, 'Cl₂']], [[2, 'NaCl']]], ['synthesis', [[1, 'Fe'], [1, 'S']], [[1, 'FeS']]], ['synthesis', [[2, 'Al'], [3, 'Cl₂']], [[2, 'AlCl₃']]], ['synthesis', [[1, 'CaO'], [1, 'H₂O']], [[1, 'Ca(OH)₂']]], ['synthesis', [[1, 'SO₃'], [1, 'H₂O']], [[1, 'H₂SO₄']]], ['synthesis', [[2, 'K'], [1, 'Br₂']], [[2, 'KBr']]], ['synthesis', [[3, 'Mg'], [1, 'N₂']], [[1, 'Mg₃N₂']]],
    ['decomposition', [[2, 'HgO']], [[2, 'Hg'], [1, 'O₂']]], ['decomposition', [[2, 'KClO₃']], [[2, 'KCl'], [3, 'O₂']]], ['decomposition', [[2, 'NaCl']], [[2, 'Na'], [1, 'Cl₂']]], ['decomposition', [[2, 'Al₂O₃']], [[4, 'Al'], [3, 'O₂']]], ['decomposition', [[1, 'H₂CO₃']], [[1, 'H₂O'], [1, 'CO₂']], 'trap'], ['decomposition', [[1, 'CaCO₃']], [[1, 'CaO'], [1, 'CO₂']], 'trap'], ['decomposition', [[2, 'H₂O₂']], [[2, 'H₂O'], [1, 'O₂']], 'trap'], ['decomposition', [[2, 'NH₃']], [[1, 'N₂'], [3, 'H₂']]],
    ['single', [[1, 'Zn'], [2, 'HCl']], [[1, 'ZnCl₂'], [1, 'H₂']]], ['single', [[1, 'Mg'], [1, 'CuSO₄']], [[1, 'MgSO₄'], [1, 'Cu']]], ['single', [[1, 'Fe'], [1, 'CuSO₄']], [[1, 'FeSO₄'], [1, 'Cu']]], ['single', [[1, 'Cl₂'], [2, 'KBr']], [[2, 'KCl'], [1, 'Br₂']]], ['single', [[1, 'Zn'], [1, 'CuCl₂']], [[1, 'ZnCl₂'], [1, 'Cu']]], ['single', [[2, 'Na'], [2, 'H₂O']], [[2, 'NaOH'], [1, 'H₂']], 'trap'], ['single', [[1, 'Cu'], [2, 'AgNO₃']], [[1, 'Cu(NO₃)₂'], [2, 'Ag']]],
    ['double', [[1, 'AgNO₃'], [1, 'NaCl']], [[1, 'AgCl'], [1, 'NaNO₃']]], ['double', [[1, 'BaCl₂'], [1, 'Na₂SO₄']], [[1, 'BaSO₄'], [2, 'NaCl']]], ['double', [[1, 'NaOH'], [1, 'HCl']], [[1, 'NaCl'], [1, 'H₂O']], 'trap'], ['double', [[1, 'Pb(NO₃)₂'], [2, 'KI']], [[1, 'PbI₂'], [2, 'KNO₃']]], ['double', [[1, 'CaCl₂'], [1, 'Na₂CO₃']], [[1, 'CaCO₃'], [2, 'NaCl']]], ['double', [[1, 'Na₂CO₃'], [2, 'HCl']], [[2, 'NaCl'], [1, 'H₂O'], [1, 'CO₂']], 'trap'],
    ['combustion', [[1, 'CH₄'], [2, 'O₂']], [[1, 'CO₂'], [2, 'H₂O']]], ['combustion', [[1, 'C₃H₈'], [5, 'O₂']], [[3, 'CO₂'], [4, 'H₂O']]], ['combustion', [[2, 'C₂H₆'], [7, 'O₂']], [[4, 'CO₂'], [6, 'H₂O']]], ['combustion', [[1, 'C₂H₅OH'], [3, 'O₂']], [[2, 'CO₂'], [3, 'H₂O']]], ['combustion', [[1, 'C₆H₁₂O₆'], [6, 'O₂']], [[6, 'CO₂'], [6, 'H₂O']]], ['combustion', [[2, 'C₄H₁₀'], [13, 'O₂']], [[8, 'CO₂'], [10, 'H₂O']]]];
  var FAKE = ['Qu', 'Xa', 'Zo', 'Vi', 'Ka', 'Tr', 'Bo', 'Ny', 'Lu', 'Pe'], SUBS = '₀₁₂₃₄₅₆₇₈₉';
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '8' } : null; }
  function side(L) { return L.map(function (x) { return (x[0] > 1 ? x[0] + ' ' : '') + x[1]; }).join(' + '); }
  function sum(rx) { return rx.reduce(function (s, x) { return s + x[0]; }, 0); }
  function disguise(rx) { var els = {}, nk = 0, pool = shuffle(FAKE); function sw(f) { return f.replace(/[A-Z][a-z]?/g, function (m) { if (!els[m]) els[m] = pool[nk++ % pool.length]; return els[m]; }); } return [rx[0], rx[1].map(function (x) { return [x[0], sw(x[1])]; }), rx[2].map(function (x) { return [x[0], sw(x[1])]; })]; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'mask', 'trap']) : null) : force, pool = R.filter(function (x) { return card === 'trap' ? x[3] === 'trap' || x[2].some(function (p) { return /CO₂|H₂O/.test(p[1]); }) && x[0] !== 'combustion' : card === 'mask' ? x[0] !== 'combustion' : true; });
    var rx = pick(pool), ty = rx[0], re = rx[1], pr = rx[2], tot = sum(re) + sum(pr), shown = card === 'mask' ? disguise([ty, re, pr]) : [ty, re, pr];
    var o = [tot, tot + 1, tot - 1, tot + 2, tot - 2, sum(re), sum(pr), tot + 3].filter(function (x, k, a) { return x > 1 && a.indexOf(x) === k; }).slice(0, 5); if (o.length < 5) return null; o.sort(function (a, b) { return a - b; });
    return { id: i + '-' + Math.random().toString(36).slice(2, 7), ty: ty, re: shown[1], pr: shown[2], tot: tot, o: o, card: card, ans1: ty, ans2: String(tot) };
  }
  function eq(r) { return side(r.re) + ' → ' + side(r.pr); }
  var HOW = { synthesis: 'Two or more things join into ONE product.', decomposition: 'ONE compound breaks into two or more simpler things.', single: 'One element kicks another element out of a compound.', double: 'Two compounds swap partners.', combustion: 'A fuel burns in oxygen and makes CO₂ and H₂O.' };
  function why(r) { return 'This is <b>' + r.ty + '</b>: ' + HOW[r.ty] + ' Coefficients: ' + r.re.concat(r.pr).map(function (x) { return x[0]; }).join(' + ') + ' = <b>' + r.tot + '</b>.'; }
  function qType() { var r = build(5, null); if (!r) return null; var w = TYPES.map(function (x) { return x[1]; }); var right = TYPES.filter(function (x) { return x[0] === r.ty; })[0][1]; var wr = w.filter(function (x) { return x !== right; }).slice(0, 4); return item('What type of reaction is <b>' + eq(r) + '</b>?', [right].concat(wr), ['', 'Look at how many things go in and come out.', 'Look at how many things go in and come out.', 'Look at how many things go in and come out.', 'Look at how many things go in and come out.'], why(r)); }
  function qTrap() { var r = build(5, 'trap'); if (!r) return null; var right = TYPES.filter(function (x) { return x[0] === r.ty; })[0][1], wr = TYPES.map(function (x) { return x[1]; }).filter(function (x) { return x !== right; }).slice(0, 4); return item('<b>' + eq(r) + '</b> makes CO₂ or H₂O. Is it combustion? What type of reaction is it?', [right].concat(wr), ['', 'Combustion needs a fuel burning in O₂. Check the reactants.', 'Check how many things go in and come out.', 'Check how many things go in and come out.', 'Check how many things go in and come out.'], why(r)); }
  function qSum() { var r = build(5, null); if (!r) return null; var wr = r.o.filter(function (x) { return x !== r.tot; }); return item('Add up ALL the coefficients (reactants and products) in <b>' + eq(r) + '</b>. What is the total?', [String(r.tot)].concat(wr.slice(0, 3).map(String)), ['', 'Count every coefficient. A missing number means 1.', 'Count every coefficient. A missing number means 1.', 'Count every coefficient. A missing number means 1.'], why(r)); }
  var FACTS = [['What is always true about a balanced equation?', ['The same number of each atom on both sides', 'More atoms on the product side', 'Fewer atoms on the product side', 'The same number of molecules on both sides'], 'Atoms are conserved.'], ['Combustion reactions need…', ['a fuel and oxygen', 'two ionic compounds', 'a single reactant', 'only metals'], 'The fuel burns in O₂.'], ['In a single replacement reaction…', ['one element replaces another in a compound', 'two compounds swap partners', 'one reactant breaks apart', 'two elements join'], 'Single means one element changes places.'], ['A precipitate forming usually signals…', ['a double replacement reaction', 'a combustion reaction', 'nothing at all', 'a physical change only'], 'Two ionic solutions swap partners, and one product is a solid.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about what changes.', 'Think about what changes.', 'Think about what changes.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qType, qType, qTrap, qSum, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_RXN = function (api) {
    var TEAMS = api.TEAMS, COLS = ['#f59e0b', '#38bdf8', '#22c55e', '#ec4899', '#a78bfa', '#f87171', '#fde047', '#34d399'];
    function card(r) { return '<div class="cpcard2">🔍 <b>' + eq(r) + '</b><br>What type of reaction is it, and what is the total of all the coefficients?</div>' + (r.card === 'mask' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🎭 Disguise card: the elements are made up. Only the pattern gives the type away.</div>' : r.card === 'trap' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🪤 False-clue card: it makes CO₂ or H₂O, but is it combustion?</div>' : ''); }
    function atoms(f, x, y) { var el = f.match(/[A-Z][a-z]?/g) || [], out = '', cols = {}, n = 0; el.forEach(function (e) { if (!cols[e]) cols[e] = COLS[n++ % COLS.length]; }); var list = []; f.replace(/([A-Z][a-z]?)([₀-₉]*)/g, function (m, e, s) { var c = s ? SUBS.indexOf(s.slice(-1)) : 1; for (var k = 0; k < Math.min(c, 4); k++) list.push(e); return m; }); list = list.slice(0, 8); list.forEach(function (e, k) { out += '<circle cx="' + (x + (k % 4) * 11) + '" cy="' + (y + Math.floor(k / 4) * 11) + '" r="5" fill="' + cols[e] + '"/>'; }); return out; }
    function movie(r, show) {
      var still = api.calm(), W = 600, s = '<svg viewBox="0 0 600 150" role="img" aria-label="Particles before and after the reaction" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', x = 14, y = 70;
      r.re.forEach(function (sp, k) { s += '<text x="' + x + '" y="30" font-size="15" font-weight="800" fill="#e2e8f0">' + (sp[0] > 1 ? sp[0] + ' ' : '') + sp[1] + '</text>' + atoms(sp[1], x, y); x += Math.max(70, 18 + sp[1].length * 12); if (k < r.re.length - 1) { s += '<text x="' + (x - 22) + '" y="30" font-size="16" fill="#a4aaca">+</text>'; } });
      s += '<text x="' + (x + 4) + '" y="75" font-size="28" fill="#fde047">→</text>'; x += 46;
      r.pr.forEach(function (sp, k) { var op = show ? 1 : 0.12; s += '<g opacity="' + op + '"' + (show && !still ? '><animate attributeName="opacity" from="0.1" to="1" dur=".8s" fill="freeze"/>' : '>') + '<text x="' + x + '" y="30" font-size="15" font-weight="800" fill="#86efac">' + (sp[0] > 1 ? sp[0] + ' ' : '') + (show ? sp[1] : '?') + '</text>' + (show ? atoms(sp[1], x, y) : '') + '</g>'; x += Math.max(70, 18 + sp[1].length * 12); });
      if (show) s += '<text x="300" y="140" text-anchor="middle" font-size="14" fill="#fde047">' + r.ty + ' · coefficients add to ' + r.tot + '</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.rd, res = (G.rd || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', total ' + o.b + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { rxntype: {
      title: 'Reaction Detective', icon: '🔍', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 8 (types of reactions, coefficients, balancing), fresh every game.',
      blurb: 'Read the particles and the equation. Name the type of reaction and add up the coefficients.',
      soloNote: 'Count what goes in and what comes out: that is the pattern.',
      how: ['Every round: a balanced equation drawn as particles. Vote the TYPE (synthesis, decomposition, single replacement, double replacement, or combustion) and the SUM of all the coefficients.', 'Type 60, coefficient sum 20, plus up to 20 for right answers.', '🎭 A disguise card swaps the real elements for made-up ones: use the pattern. 🪤 A false-clue card has CO₂ or H₂O in it but is not combustion.'],
      solo: ['Every round: a balanced equation drawn as particles. Pick the TYPE and the SUM of all the coefficients.', 'Type 60, sum 20, plus 20 for a right answer.', '🎭 Disguise: made-up elements, use the pattern. 🪤 False clue: CO₂ or H₂O, but not combustion.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.rd = r; },
      rows: function (q) { var r = q.rd; return r ? [{ key: 'a', title: '🔍 Type of reaction', def: 'synthesis', opts: TYPES.map(function (x) { return [x[0], x[1]]; }) }, { key: 'b', title: '➕ Sum of all the coefficients', def: String(r.o[2]), opts: r.o.map(function (x) { return [String(x), String(x)]; }) }] : []; },
      pubx: function (q, it) { var r = it.rd; q.rd = { re: r.re, pr: r.pr, card: r.card, ty: 'x', tot: 0, o: r.o }; },
      pad: function (q) { return q.rd ? card(q.rd) : ''; },
      score: function (G, it, st) {
        var r = it.rd; G.rd = G.rd || {};
        if (!G.rd[r.id]) G.rd[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', 'synthesis')), b = String(api.vote(s, 'b', String(r.o[2]))), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 60 : 0) + (ok2 ? 20 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.rd[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.rd, show = ph === 'show'; return card(r) + movie(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
