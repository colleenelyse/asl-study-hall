/* ⚡ Activity Series Showdown (2026-12-16): idea 2 on dev/chem-game-ideas-2026-12-16d.html, a Unit 8 single-replacement game for the class pack + solo.
   - Every round: a metal strip goes into another metal's solution (or an acid). Teams vote whether it REACTS (the strip must be higher on the reactivity ladder than the metal in solution) and WHAT HAPPENS.
   - Reveal: the ladder lights up the two metals, the strip dissolves and the other metal plates on (or bubbles rise, or nothing happens).
   - Scoring: reacts yes/no 50, what happens 30, plus up to 20 for answers.
   - Chance: 🧪 an acid card (the metal goes into HCl: does it make H₂ bubbles? hydrogen sits on the ladder too). 🧂 a halogen card (Cl₂, Br₂, or I₂ in a salt: the more reactive halogen pushes the other out).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  // reactivity ladder, most reactive first (only metals safe to put in water)
  var M = [['Mg', '#e5e7eb', 'Mg(NO₃)₂'], ['Al', '#cbd5e1', 'Al(NO₃)₃'], ['Zn', '#94a3b8', 'Zn(NO₃)₂'], ['Fe', '#64748b', 'Fe(NO₃)₂'], ['Pb', '#78716c', 'Pb(NO₃)₂'], ['Cu', '#f97316', 'Cu(NO₃)₂'], ['Ag', '#e2e8f0', 'AgNO₃']].map(function (x) { return { s: x[0], c: x[1], sol: x[2] }; });
  var H = ['Cl', 'Br', 'I'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '8' } : null; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'acid', 'halogen']) : null) : force;
    for (var t = 0; t < 200; t++) {
      var r = { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card };
      if (card === 'halogen') { var a = pick(H), b = pick(H); if (a === b) continue; r.x = a; r.y = b; r.yes = H.indexOf(a) < H.indexOf(b); r.res = r.yes ? b + '₂ forms (the less reactive halogen is pushed out)' : 'Nothing happens'; r.o2 = r.yes ? [r.res, a + '₂ plates out as a solid metal', 'Hydrogen gas bubbles', 'Nothing happens'] : ['Nothing happens', b + '₂ forms', 'Hydrogen gas bubbles', a + '₂ plates out as a solid metal']; }
      else if (card === 'acid') { var m = pick(M.filter(function (x) { return x.s !== 'Pb'; })), above = M.indexOf(m) < M.findIndex(function (x) { return x.s === 'Cu'; }); r.m = m; r.yes = above; r.res = above ? 'Hydrogen gas (H₂) bubbles up' : 'Nothing happens'; r.o2 = above ? [r.res, m.s + ' plates out as a solid', 'The strip grows bigger', 'Nothing happens'] : ['Nothing happens', 'Hydrogen gas (H₂) bubbles up', m.s + ' dissolves quickly', 'The acid turns into water']; }
      else { var a1 = pick(M), b1 = pick(M); if (a1 === b1) continue; r.m = a1; r.n = b1; r.yes = M.indexOf(a1) < M.indexOf(b1); r.res = r.yes ? b1.s + ' plates onto the strip (solid ' + b1.s + ' forms)' : 'Nothing happens'; r.o2 = r.yes ? [r.res, a1.s + ' plates onto the strip', 'Hydrogen gas bubbles up', 'Nothing happens'] : ['Nothing happens', b1.s + ' plates onto the strip', a1.s + ' plates onto the strip', 'Hydrogen gas bubbles up']; }
      r.ans1 = r.yes ? 'yes' : 'no'; r.ans2 = r.res; r.o2 = r.o2.filter(function (x, k, ar) { return ar.indexOf(x) === k; }); if (r.o2.length < 4) continue; r.o2 = shuffle(r.o2); return r;
    }
    return null;
  }
  function txt(r) { return r.card === 'halogen' ? 'Bubble <b>' + r.x + '₂</b> through a solution of <b>K' + r.y + '</b>. Does a reaction happen, and what happens?' : r.card === 'acid' ? 'Drop a strip of <b>' + r.m.s + '</b> into <b>hydrochloric acid (HCl)</b>. Does a reaction happen, and what happens?' : 'Drop a strip of <b>' + r.m.s + '</b> into <b>' + r.n.sol + '</b> solution. Does a reaction happen, and what happens?'; }
  function why(r) { if (r.card === 'halogen') return 'Halogens get less reactive going down the group: Cl₂ > Br₂ > I₂. ' + r.x + '₂ is ' + (r.yes ? 'MORE' : 'LESS') + ' reactive than ' + r.y + '₂, so ' + (r.yes ? 'it pushes ' + r.y + ' out of the salt: <b>' + r.y + '₂ forms</b>' : '<b>nothing happens</b>') + '.'; if (r.card === 'acid') return 'Metals above hydrogen on the ladder push H out of the acid. ' + r.m.s + ' is ' + (r.yes ? 'above' : 'below') + ' hydrogen, so ' + (r.yes ? '<b>H₂ bubbles up</b>' : '<b>nothing happens</b>') + '.'; return r.m.s + ' is ' + (r.yes ? 'ABOVE' : 'BELOW') + ' ' + r.n.s + ' on the ladder, so ' + (r.yes ? r.m.s + ' pushes ' + r.n.s + ' out of the solution: <b>' + r.n.s + ' plates onto the strip</b>' : 'it cannot push ' + r.n.s + ' out: <b>nothing happens</b>') + '.'; }
  function qReact() { var r = build(5, null); if (!r) return null; return item(txt(r).replace(' Does a reaction happen, and what happens?', ' Does a reaction happen?'), [r.yes ? 'Yes, it reacts' : 'No reaction', r.yes ? 'No reaction' : 'Yes, it reacts', 'Only if you heat it', 'Only if you add acid'], ['', 'Compare the two metals on the activity series.', 'The ladder decides, not heat.', 'The ladder decides.'], why(r)); }
  function qWhat() { var r = build(5, null); if (!r || !r.yes) return null; var wr = r.o2.filter(function (x) { return x !== r.res; }); return item(txt(r).replace('Does a reaction happen, and what happens?', 'What happens?'), [r.res].concat(wr), [''].concat(wr.map(function () { return 'The more reactive metal ends up in solution, and the less reactive metal comes out as a solid.'; })), why(r)); }
  function qAcid() { var r = build(5, 'acid'); if (!r) return null; return item(txt(r).replace(' Does a reaction happen, and what happens?', ' Does a reaction happen?'), [r.yes ? 'Yes, H₂ bubbles' : 'No reaction', r.yes ? 'No reaction' : 'Yes, H₂ bubbles', 'It depends on the temperature only', 'It makes the metal bigger'], ['', 'Is the metal above hydrogen on the ladder?', 'The ladder decides.', 'The ladder decides.'], why(r)); }
  var FACTS = [['The activity series ranks metals by…', ['how easily they react', 'their color', 'their density', 'their melting point'], 'Higher means more reactive.'], ['A metal can replace another metal in a compound only if it is…', ['more reactive', 'heavier', 'shinier', 'cheaper'], 'A more reactive metal pushes out a less reactive one.'], ['Which halogen is the most reactive?', ['fluorine', 'iodine', 'bromine', 'all the same'], 'Reactivity goes down the halogen group.'], ['Copper in hydrochloric acid…', ['does nothing, because copper is below hydrogen', 'makes lots of H₂ bubbles', 'explodes', 'turns into zinc'], 'Copper sits below hydrogen on the ladder.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about the ladder.', 'Think about the ladder.', 'Think about the ladder.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qReact, qReact, qWhat, qAcid, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_ACTIVITY = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">⚡ ' + txt(r) + '</div>' + (r.card === 'acid' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🧪 Acid card: hydrogen sits on the ladder too, right above copper.</div>' : r.card === 'halogen' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🧂 Halogen card: the more reactive halogen pushes the other out.</div>' : ''); }
    function scene(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 240" role="img" aria-label="Beaker with a metal strip and the reactivity ladder" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      var lad = r.card === 'halogen' ? ['Cl', 'Br', 'I'].map(function (x) { return { s: x + '₂', c: '#a3e635' }; }) : M.slice(0, 5).concat([{ s: 'H', c: '#7dd3fc' }]).concat(M.slice(5)), mark = r.card === 'halogen' ? [r.x + '₂', r.y + '₂'] : r.card === 'acid' ? [r.m.s, 'H'] : [r.m.s, r.n.s];
      s += '<text x="470" y="18" text-anchor="middle" font-size="12" fill="#a4aaca">most reactive ↑</text>';
      lad.forEach(function (x, k) { var y = 28 + k * 24, on = mark.indexOf(x.s) >= 0; s += '<rect x="420" y="' + y + '" width="100" height="20" rx="5" fill="' + (on ? '#3b2f06' : '#1b2140') + '" stroke="' + (on ? '#fde047' : '#334155') + '" stroke-width="' + (on ? 2 : 1) + '"/><text x="470" y="' + (y + 14) + '" text-anchor="middle" font-size="13" font-weight="' + (on ? 800 : 400) + '" fill="' + (on ? '#fde047' : '#cbd5e1') + '">' + x.s + (show && on ? (x.s === mark[0] ? '  (strip)' : '  (solution)') : '') + '</text>'; });
      s += '<text x="470" y="' + (28 + lad.length * 24 + 12) + '" text-anchor="middle" font-size="12" fill="#a4aaca">least reactive ↓</text>';
      var coat = r.card || !r.yes ? '' : r.n.c, sol = r.card === 'halogen' ? '#a3e635' : r.card === 'acid' ? '#bae6fd' : '#7dd3fc';
      s += '<path d="M90 60 L90 190 Q90 210 110 210 L270 210 Q290 210 290 190 L290 60" fill="none" stroke="#cbd5e1" stroke-width="4"/><rect x="93" y="90" width="194" height="117" fill="' + sol + '" opacity="' + (show && r.yes && !r.card ? 0.25 : 0.4) + '"/>';
      if (r.card === 'halogen') s += '<text x="190" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#0b1020">K' + r.y + '(aq)</text>' + (show && r.yes ? '<text x="190" y="190" text-anchor="middle" font-size="16" font-weight="800" fill="#7c2d12">' + r.y + '₂ forms</text>' : '');
      else { var mc = r.m.c || '#94a3b8'; s += '<rect x="170" y="40" width="40" height="140" rx="4" fill="' + mc + '"' + (show && r.yes && !still ? '><animate attributeName="width" from="40" to="26" dur="1.2s" fill="freeze"/></rect>' : '/>'); if (show && r.yes && !r.card) s += '<rect x="170" y="100" width="' + 40 + '" height="80" rx="4" fill="' + r.n.c + '" opacity=".75"/>'; s += '<text x="190" y="30" text-anchor="middle" font-size="14" font-weight="800" fill="#e2e8f0">' + r.m.s + ' strip</text>';
        if (show && r.yes && r.card === 'acid') for (var k = 0; k < 9; k++) s += '<circle cx="' + (130 + (k * 23) % 120) + '" cy="' + (190 - (k * 17) % 90) + '" r="4" fill="#fff" opacity=".8">' + (still ? '' : '<animate attributeName="cy" values="' + (190 - (k * 17) % 90) + ';92" dur="' + (1.2 + k * 0.1).toFixed(1) + 's" repeatCount="indefinite"/>') + '</circle>'; }
      if (!show) s += '<text x="190" y="235" text-anchor="middle" font-size="13" fill="#6b7299">Will it react?</text>'; else s += '<text x="190" y="235" text-anchor="middle" font-size="14" font-weight="800" fill="#86efac">' + (r.yes ? 'Reaction!' : 'No reaction') + '</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.as, res = (G.as || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + (o.a === 'yes' ? 'reacts' : 'no reaction') + (o.ok1 ? ' ✅' : ' ❌') + ', ' + (o.ok2 ? 'what happens ✅' : 'what happens ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { actseries: {
      title: 'Activity Series Showdown', icon: '⚡', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 8 (single replacement and the activity series), fresh every game.',
      blurb: 'Drop a metal strip into a solution. Use the reactivity ladder to decide whether it reacts.',
      soloNote: 'A metal reacts only if it is HIGHER on the ladder than the metal in the solution.',
      how: ['Every round: a metal strip goes into a solution. Vote whether it REACTS (the strip must be higher on the ladder than the metal in solution) and WHAT HAPPENS.', 'Reacts yes/no 50, what happens 30, plus up to 20 for right answers.', '🧪 An acid card: metal in HCl (hydrogen is on the ladder too). 🧂 A halogen card: Cl₂, Br₂, or I₂ in a salt solution.'],
      solo: ['Every round: a metal strip goes into a solution. Pick whether it REACTS and WHAT HAPPENS.', 'Reacts 50, what happens 30, plus 20 for a right answer.', '🧪 Acid: metal in HCl. 🧂 Halogen: Cl₂, Br₂, or I₂ in a salt.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.as = r; },
      rows: function (q) { var r = q.as; return r ? [{ key: 'a', title: '⚡ Does it react?', def: 'yes', opts: [['yes', 'Yes, it reacts'], ['no', 'No reaction']] }, { key: 'b', title: '🔬 What happens?', def: r.o2[0], opts: r.o2.map(function (x) { return [x, x]; }) }] : []; },
      pubx: function (q, it) { var r = it.as; q.as = { card: r.card, m: r.m, n: r.n, x: r.x, y: r.y, yes: false, o2: r.o2 }; },
      pad: function (q) { return q.as ? card(q.as) : ''; },
      score: function (G, it, st) {
        var r = it.as; G.as = G.as || {};
        if (!G.as[r.id]) G.as[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', 'yes')), b = String(api.vote(s, 'b', r.o2[0])), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 50 : 0) + (ok2 ? 30 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.as[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.as, show = ph === 'show'; return card(r) + scene(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
