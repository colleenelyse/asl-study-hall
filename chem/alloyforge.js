/* 🔥 Alloy Forge (2026-12-16): idea 5 on dev/chem-game-ideas-2026-12-16e.html, a Unit 7 metallic bonding game for the class pack + solo.
   - Every round: a metal smith makes an alloy. Teams vote which two metals make it, and the main reason it is used (harder, lower melting point, resists rust, light but strong).
   - Reveal: atoms of two sizes jam together, so the layers cannot slide.
   - Scoring: metals 50, property 30, plus up to 20 for answers.
   - Chance: 🔩 a fatigue card (a pure metal bends, so pick the alloy that fixes it and what is mixed in). 🌊 a rusty-metal card (which metal added to iron stops rust, and the alloy's name).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  // name, base metal, added metal, property, use, added-atom radius, interstitial
  var AL = [['steel', 'iron', 'carbon', 'hard', 'bridges and buildings', 6, 1], ['brass', 'copper', 'zinc', 'hard', 'instruments and doorknobs', 12, 0], ['bronze', 'copper', 'tin', 'hard', 'statues and bells', 18, 0], ['solder', 'tin', 'copper', 'melt', 'joining wires and pipes', 12, 0], ['sterling silver', 'silver', 'copper', 'hard', 'jewelry and silverware', 12, 0], ['stainless steel', 'iron', 'chromium', 'rust', 'sinks and surgical tools', 13, 0], ['duralumin', 'aluminum', 'copper', 'light', 'aircraft parts', 11, 0]].map(function (x) { return { n: x[0], b: x[1], a: x[2], p: x[3], u: x[4], ra: x[5], it: x[6] }; });
  var PROP = [['cond', 'Conducts electricity better'], ['hard', 'Stronger and harder than the pure metal'], ['light', 'Strong but light'], ['melt', 'Lower melting point'], ['rust', 'Resists rusting']];
  var PN = { hard: 'stronger and harder than the pure metal', melt: 'a lower melting point', rust: 'resists rusting', light: 'strong but light' };
  var COLR = { iron: '#94a3b8', copper: '#fb923c', tin: '#cbd5e1', silver: '#e2e8f0', aluminum: '#bae6fd', carbon: '#1e293b', zinc: '#a5b4fc', chromium: '#34d399' };
  var FAT = [['iron', 'A pure iron beam for a bridge bends under heavy traffic.', 'steel', 'carbon'], ['silver', 'A pure silver spoon dents very easily.', 'sterling silver', 'copper'], ['aluminum', 'A pure aluminum airplane part is too weak.', 'duralumin', 'copper']];
  var RUST = ['kitchen sink', 'surgical scalpel', 'boat railing', 'dinner fork'];
  var ELS = ['carbon', 'chromium', 'copper', 'tin', 'zinc'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '7' } : null; }
  function pair(a) { return a.b + ' + ' + a.a; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function alloyOpts(right) { return [right].concat(shuffle(AL.filter(function (a) { return a !== right; })).slice(0, 4)).sort(function (a, b) { return a.n < b.n ? -1 : 1; }).map(function (a) { return [a.n, cap(a.n)]; }); }
  function elOpts(right) { var l = [right].concat(shuffle(ELS.filter(function (e) { return e !== right; })).slice(0, 4)).sort(); return l.map(function (e) { return [e, e]; }); }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'fatigue', 'rust']) : null) : force, id = i + '-' + Math.random().toString(36).slice(2, 7), al;
    if (card === 'fatigue') { var f = pick(FAT); al = AL.filter(function (a) { return a.n === f[2]; })[0]; return { id: id, card: card, al: al, base: f[0], t: f[1], o1: alloyOpts(al), o2: elOpts(f[3]), ans1: al.n, ans2: f[3] }; }
    if (card === 'rust') { al = AL[5]; return { id: id, card: card, al: al, obj: pick(RUST), o1: elOpts('chromium'), o2: alloyOpts(al), ans1: 'chromium', ans2: 'stainless steel' }; }
    al = pick(AL); var o1 = [al].concat(shuffle(AL.filter(function (a) { return a !== al && pair(a) !== pair(al); })).slice(0, 4)).sort(function (a, b) { return pair(a) < pair(b) ? -1 : 1; }).map(function (a) { return [pair(a), pair(a)]; });
    return { id: id, card: null, al: al, o1: o1, o2: PROP, ans1: pair(al), ans2: al.p };
  }
  function txt(r) {
    if (r.card === 'fatigue') return r.t + ' Which <b>alloy</b> fixes the problem, and which element is <b>mixed in</b>?';
    if (r.card === 'rust') return 'A pure iron ' + r.obj + ' rusts quickly. Which <b>metal added to the iron</b> stops the rust, and what is the <b>alloy</b> called?';
    return '<b>' + cap(r.al.n) + '</b> is an alloy used for <b>' + r.al.u + '</b>. Which <b>two metals</b> make it, and what is its main <b>advantage</b> over the pure metal?';
  }
  var WHYALL = ' An alloy’s atoms are different sizes, so they jam together and the layers cannot slide past each other as easily.';
  function why(r) {
    var a = r.al;
    if (r.card === 'fatigue') return '<b>' + cap(a.n) + '</b> (' + a.b + ' + ' + a.a + ') is the fix. Its advantage over pure ' + r.base + ': <b>' + PN[a.p] + '</b>.' + WHYALL;
    if (r.card === 'rust') return 'Adding <b>chromium</b> to iron makes <b>stainless steel</b>, which resists rust.' + WHYALL;
    return '<b>' + cap(a.n) + '</b> is <b>' + a.b + ' + ' + a.a + '</b>, used for ' + a.u + '. Its main advantage: <b>' + PN[a.p] + '</b>.' + WHYALL;
  }
  function qMetals() { var r = build(5, null); var wr = r.o1.filter(function (x) { return x[0] !== r.ans1; }).slice(0, 3); return item('Which two metals make <b>' + r.al.n + '</b>?', [r.ans1].concat(wr.map(function (x) { return x[0]; })), ['', 'That is a different alloy’s recipe.', 'That is a different alloy’s recipe.', 'That is a different alloy’s recipe.'], why(r)); }
  function qUse() { var r = build(5, null); var wr = shuffle(AL.filter(function (a) { return a !== r.al; })).slice(0, 3); return item('Which alloy is used for <b>' + r.al.u + '</b>?', [cap(r.al.n)].concat(wr.map(function (a) { return cap(a.n); })), ['', 'That alloy has a different main use.', 'That alloy has a different main use.', 'That alloy has a different main use.'], why(r)); }
  function qProp() { var r = build(5, null); var wr = PROP.filter(function (p) { return p[0] !== r.al.p; }).slice(0, 3); return item('What is the main advantage of <b>' + r.al.n + '</b> over the pure metal?', [PROP.filter(function (p) { return p[0] === r.al.p; })[0][1]].concat(wr.map(function (p) { return p[1]; })), ['', 'That is not why this alloy is used.', 'That is not why this alloy is used.', 'That is not why this alloy is used.'], why(r)); }
  function qFat() { var r = build(5, 'fatigue'); var wr = r.o1.filter(function (x) { return x[0] !== r.ans1; }).slice(0, 3); return item(r.t + ' Which alloy fixes the problem?', [cap(r.ans1)].concat(wr.map(function (x) { return x[1]; })), ['', 'That alloy is made from different metals.', 'That alloy is made from different metals.', 'That alloy is made from different metals.'], why(r)); }
  var FACTS = [['An alloy is…', ['a mixture of a metal with other elements', 'a pure metal', 'a compound of two nonmetals', 'a plastic'], 'Alloys are mixtures, not compounds.'], ['Why are alloys usually harder than pure metals?', ['different-sized atoms stop the layers from sliding', 'the atoms are all the same size', 'alloys have no electrons', 'alloys are always heavier'], 'Different-size atoms jam the layers.'], ['Pure metals are soft because…', ['their layers of identical atoms can slide over each other', 'their atoms are very large', 'they have no bonds', 'they are not solid'], 'Identical atoms slide easily.'], ['Is an alloy a compound?', ['No, it is a mixture', 'Yes, always', 'Only steel is', 'Only brass is'], 'The metals are not chemically combined in fixed ratios.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about the sea of electrons and the layers of atoms.', 'Think about the sea of electrons and the layers of atoms.', 'Think about the sea of electrons and the layers of atoms.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qMetals, qUse, qProp, qFat, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_ALLOY = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🔥 ' + txt(r) + '</div>' + (r.card === 'fatigue' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🔩 Fatigue card: pick the alloy that fixes the pure metal.</div>' : r.card === 'rust' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🌊 Rusty-metal card: which metal stops iron from rusting?</div>' : ''); }
    function lattice(x0, al, mixed, label) {
      var s = '<text x="' + (x0 + 85) + '" y="22" text-anchor="middle" font-size="14" font-weight="800" fill="#e2e8f0">' + label + '</text>', c, r, sw = { '1,1': 1, '3,2': 1, '0,2': 1, '4,0': 1, '2,3': 1 }, bc = COLR[al.b], ac = COLR[al.a];
      for (r = 0; r < 4; r++) for (c = 0; c < 5; c++) { var sub = mixed && !al.it && sw[c + ',' + r], rad = sub ? al.ra : 14; s += '<circle cx="' + (x0 + 17 + c * 34) + '" cy="' + (60 + r * 34) + '" r="' + rad + '" fill="' + (sub ? ac : bc) + '" stroke="#0b1020" stroke-width="1.5"/>'; }
      if (mixed && al.it) [[1, 0], [3, 1], [2, 2], [0, 3]].forEach(function (p) { s += '<circle cx="' + (x0 + 34 + p[0] * 34) + '" cy="' + (77 + p[1] * 34) + '" r="' + al.ra + '" fill="' + ac + '" stroke="#f1f5f9" stroke-width="1.5"/>'; });
      return s;
    }
    function pic(r, show) {
      var al = r.al, s = '<svg viewBox="0 0 600 240" role="img" aria-label="Atoms of a pure metal and an alloy" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      s += lattice(40, al, false, show ? 'pure ' + al.b : 'pure metal') + '<text x="125" y="214" text-anchor="middle" font-size="13" fill="#fca5a5">same-size atoms: layers slide ⟷</text><text x="320" y="130" text-anchor="middle" font-size="26" fill="#a4aaca">➜</text>';
      if (show) s += lattice(370, al, true, cap(al.n) + ' (+ ' + al.a + ')') + '<text x="455" y="214" text-anchor="middle" font-size="13" fill="#86efac">different-size atoms: layers jam ✖</text>'; else s += '<text x="455" y="135" text-anchor="middle" font-size="60" fill="#6b7299">?</text><text x="455" y="214" text-anchor="middle" font-size="13" fill="#a4aaca">the alloy</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.al, res = (G.al || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + (o.ok1 ? '✅' : '❌') + ' ' + (o.ok2 ? '✅' : '❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { alloy: {
      title: 'Alloy Forge', icon: '🔥', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 7 (metallic bonding, alloys, properties of metals), fresh every game.',
      blurb: 'Mix metals to make alloys. What goes in, and why is it better than the pure metal?',
      soloNote: 'An alloy mixes a metal with other elements. Different-size atoms jam the layers, so alloys are usually harder than pure metals.',
      how: ['Every round: an alloy. Vote which two metals make it and its main ADVANTAGE (harder, lower melting point, resists rust, strong but light).', 'Metals 50, advantage 30, plus up to 20 for right answers.', '🔩 A fatigue card: a pure metal bends, so pick the alloy and the element mixed in. 🌊 A rusty-metal card: which metal stops iron from rusting?'],
      solo: ['Every round: an alloy. Pick the two metals and its main advantage.', 'Metals 50, advantage 30, plus 20 for a right answer.', '🔩 Fatigue: which alloy fixes the pure metal? 🌊 Rusty: which metal stops rust?'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.al = build(i); },
      rows: function (q) { var r = q.al; if (!r) return []; var a = r.card === 'fatigue' ? '🔩 Which alloy?' : r.card === 'rust' ? '🌊 Metal added to iron' : '🔥 Which two metals?', b = r.card === 'fatigue' ? '🧪 Element mixed in' : r.card === 'rust' ? '🔥 Name of the alloy' : '⭐ Main advantage'; return [{ key: 'a', title: a, def: r.o1[0][0], opts: r.o1 }, { key: 'b', title: b, def: r.o2[0][0], opts: r.o2 }]; },
      pubx: function (q, it) { var r = it.al; q.al = { card: r.card, base: r.base, t: r.t, obj: r.obj, al: { n: r.al.n, u: r.al.u }, o1: r.o1, o2: r.o2 }; },
      pad: function (q) { return q.al ? card(q.al) : ''; },
      score: function (G, it, st) {
        var r = it.al; G.al = G.al || {};
        if (!G.al[r.id]) G.al[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.o1[0][0])), b = String(api.vote(s, 'b', r.o2[0][0])), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 50 : 0) + (ok2 ? 30 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.al[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.al, show = ph === 'show'; return card(r) + pic(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
