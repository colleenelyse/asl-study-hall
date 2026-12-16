/* 🏥 Half-Life Hospital (2026-12-16): idea 3 on dev/chem-game-ideas-2026-12-16e.html, a Unit 3 half-life game for the class pack + solo.
   - Every round: a hospital stores a medical isotope. Teams vote how many HALF-LIVES pass and the AMOUNT left (or, going backward, how many half-lives and how much time until a target amount).
   - Reveal: columns of dots fade by half each half-life.
   - Scoring: half-lives 30, amount (or time) 50, plus up to 20 for answers.
   - Chance: 🚚 a delayed-delivery card (shipping time plus waiting time, so add the half-lives). 📦 a double-dose card (how much must the lab make so the right amount is left at use?).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var ISO = [['technetium-99m', 6, 'hours'], ['iodine-131', 8, 'days'], ['gallium-67', 3, 'days'], ['cobalt-60', 5, 'years'], ['sodium-24', 15, 'hours'], ['phosphorus-32', 14, 'days']];
  var AMT = [32, 48, 64, 80, 96, 128, 160, 192, 240, 320];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '3' } : null; }
  function g(x) { return String(Math.round(x * 100) / 100); }
  function hl(k) { return k + (k === 1 ? ' half-life' : ' half-lives'); }
  function kopts(k, t, h) { var lo = Math.max(1, k - 4), hi = Math.min(k, 2), s = lo + Math.floor(Math.random() * (hi - lo + 1)), c = [], v; for (v = s; v < s + 5; v++) c.push({ v: String(v), w: v === t ? 'That is the time. Divide the time by the half-life.' : 'Divide the time by the length of one half-life to count the half-lives.', n: v }); return c; }
  function opts(right, cands) { var c = [{ v: g(right), w: '', n: right }], seen = {}; seen[g(right)] = 1; cands.forEach(function (x) { var v = g(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } }); var k = 0; while (c.length < 5 && k++ < 80) { var f = right * pick([0.5, 0.75, 1.5, 2, 3, 4]), v2 = g(f); if (!seen[v2] && f > 0) { seen[v2] = 1; c.push({ v: v2, w: 'Halve (or double) once for each half-life.', n: f }); } } return c.length === 5 ? c.sort(function (a, b) { return a.n - b.n; }) : null; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'delay', 'dose']) : null) : force;
    for (var t = 0; t < 400; t++) {
      var iso = pick(ISO), h = iso[1], A = pick(AMT), k = 1 + Math.floor(Math.random() * 4), mode = card ? 'fwd' : (Math.random() < 0.35 ? 'back' : 'fwd'), k1 = 0, k2 = 0, X = 0, id = i + '-' + Math.random().toString(36).slice(2, 7), o1, o2, left, tgt = 0;
      if (card === 'delay') { k1 = 1 + Math.floor(Math.random() * 2); k2 = 1 + Math.floor(Math.random() * 2); k = k1 + k2; }
      if (card === 'dose') { k = 1 + Math.floor(Math.random() * 3); X = pick([5, 10, 20, 25, 40, 50]); A = X * Math.pow(2, k); }
      left = A / Math.pow(2, k); if (mode === 'back') tgt = left;
      o1 = kopts(k, k * h, h);
      if (card === 'dose') o2 = opts(A, [[X * k, 'The amount doubles for EACH half-life, so multiply by 2 each time.'], [X * Math.pow(2, k - 1), 'One doubling short.'], [X * Math.pow(2, k + 1), 'One doubling too many.'], [X / Math.pow(2, k), 'That is going the wrong way. You must make MORE than you need.']]);
      else if (mode === 'back') o2 = opts(k * h, [[(k + 1) * h, 'Count the halvings first: ' + g(A) + ' to ' + g(tgt) + '.'], [Math.max(1, k - 1) * h, 'Count the halvings first.'], [k, 'Multiply the half-lives by the length of one half-life.'], [A - tgt, 'Time is half-lives × length of one half-life.']]);
      else o2 = opts(left, [[A / Math.pow(2, k - 1), 'One halving short.'], [A / Math.pow(2, k + 1), 'One halving too many.'], [A / k, 'Halve the amount once for each half-life, do not divide by the count.'], [A - k * h, 'Halve, do not subtract.']]);
      if (!o1 || !o2) continue;
      return { id: id, card: card, mode: mode, iso: iso, A: A, k: k, k1: k1, k2: k2, X: X, tgt: tgt, left: left, o1: o1, o2: o2, ans1: String(k), ans2: g(card === 'dose' ? A : mode === 'back' ? k * h : left) };
    }
    return null;
  }
  function txt(r) {
    var n = r.iso[0], h = r.iso[1], u = r.iso[2], pre = 'A hospital uses <b>' + n + '</b> (half-life <b>' + h + ' ' + u + '</b>). ';
    if (r.card === 'delay') return pre + 'A lab makes <b>' + g(r.A) + ' mg</b>. Shipping takes <b>' + r.k1 * h + ' ' + u + '</b>, then it waits <b>' + r.k2 * h + ' ' + u + '</b> in the cabinet before a scan. How many <b>half-lives</b> pass in all, and how many <b>mg</b> are left at the scan?';
    if (r.card === 'dose') return pre + 'A scan needs <b>' + g(r.X) + ' mg</b> still left <b>' + r.k * h + ' ' + u + '</b> after the lab makes it. How many <b>half-lives</b> is that, and how many <b>mg</b> must the lab make?';
    if (r.mode === 'back') return pre + 'The cabinet starts with <b>' + g(r.A) + ' mg</b>. How many <b>half-lives</b> until only <b>' + g(r.tgt) + ' mg</b> is left, and how many <b>' + u + '</b> is that?';
    return pre + 'The cabinet holds <b>' + g(r.A) + ' mg</b>. How many <b>half-lives</b> pass in <b>' + r.k * h + ' ' + u + '</b>, and how many <b>mg</b> are left?';
  }
  function why(r) {
    var h = r.iso[1], u = r.iso[2], seq = [], v = r.A, j;
    for (j = 0; j <= r.k; j++) { seq.push(g(v)); v /= 2; }
    if (r.card === 'dose') return r.k + ' half-lives pass, so the lab must start with ' + g(r.X) + ' × 2' + (r.k > 1 ? '<sup>' + r.k + '</sup>' : '') + ' = <b>' + g(r.A) + ' mg</b> (' + seq.slice().reverse().join(' → ') + ' going back).';
    var line = r.card === 'delay' ? (r.k1 * h + r.k2 * h) + ' ' + u + ' ÷ ' + h + ' ' + u + ' = <b>' + r.k + ' half-lives</b>. ' : r.mode === 'back' ? g(r.A) + ' → ' + g(r.tgt) + ' takes <b>' + r.k + ' halvings</b>, and ' + r.k + ' × ' + h + ' ' + u + ' = <b>' + r.k * h + ' ' + u + '</b>. ' : r.k * h + ' ' + u + ' ÷ ' + h + ' ' + u + ' = <b>' + r.k + ' half-lives</b>. ';
    return line + (r.mode === 'back' ? '' : 'Halve ' + r.k + ' time' + (r.k > 1 ? 's' : '') + ': ' + seq.join(' → ') + ' = <b>' + g(r.left) + ' mg</b> left.');
  }
  function qLeft() { var r = build(5, null); if (!r || r.mode !== 'fwd') return null; var wr = r.o2.filter(function (x) { return x.v !== r.ans2; }); return item(txt(r).replace(/ How many .*$/, ' How many mg are left?'), [r.ans2 + ' mg'].concat(wr.map(function (x) { return x.v + ' mg'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qK() { var r = build(5, null); if (!r || r.mode !== 'fwd') return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(txt(r).replace(/ How many .*$/, ' How many half-lives is that?'), [r.ans1].concat(wr.map(function (x) { return x.v; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qTime() { var r = build(5, null); if (!r || r.mode !== 'back') return null; var wr = r.o2.filter(function (x) { return x.v !== r.ans2; }), u = r.iso[2]; return item(txt(r).replace(/ How many <b>half-lives<\/b> until/, ' How long until').replace(/, and how many.*$/, '?'), [r.ans2 + ' ' + u].concat(wr.map(function (x) { return x.v + ' ' + u; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  var FACTS = [['A half-life is the time it takes for…', ['half of the radioactive atoms to decay', 'all of the atoms to decay', 'the atoms to double', 'the isotope to be made'], 'Half of the sample decays each half-life.'], ['After 2 half-lives, what fraction is left?', ['¼', '½', '⅛', 'none'], '½ × ½ = ¼.'], ['Does the half-life change if you start with more of the isotope?', ['No, it stays the same', 'Yes, it gets longer', 'Yes, it gets shorter', 'Only for solids'], 'Half-life is a property of the isotope.'], ['Which isotope is gone first?', ['the one with the shortest half-life', 'the one with the longest half-life', 'the heaviest', 'the one with the most neutrons'], 'A shorter half-life means faster decay.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about half-life.', 'Think about half-life.', 'Think about half-life.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qLeft, qLeft, qK, qTime, fact].forEach(function (m) { var x = null; for (var t = 0; t < 30 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_HALFLIFE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🏥 ' + txt(r) + '</div>' + (r.card === 'delay' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🚚 Delayed-delivery card: add the shipping and waiting times first.</div>' : r.card === 'dose' ? '<div class="cpsm" style="text-align:center;margin:4px 0">📦 Double-dose card: work backward, doubling each half-life.</div>' : r.mode === 'back' ? '<div class="cpsm" style="text-align:center;margin:4px 0">Backward: count the halvings from the start to the target.</div>' : ''); }
    function pic(r, show) {
      var h = r.iso[1], u = r.iso[2], cols = show ? r.k : 0, s = '<svg viewBox="0 0 600 240" role="img" aria-label="Dots fading as half-lives pass" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', c, j, rem, x0, shown = r.card === 'dose' ? function (c) { return r.A / Math.pow(2, c); } : function (c) { return r.A / Math.pow(2, c); };
      for (c = 0; c <= cols; c++) {
        x0 = 30 + c * 112; rem = Math.round(32 / Math.pow(2, c));
        for (j = 0; j < 32; j++) s += '<circle cx="' + (x0 + (j % 4) * 20) + '" cy="' + (30 + Math.floor(j / 4) * 20) + '" r="7" fill="' + (j < rem ? '#38bdf8' : '#334155') + '"' + (j < rem ? '' : ' opacity=".6"') + '/>';
        s += '<text x="' + (x0 + 30) + '" y="212" text-anchor="middle" font-size="13" font-weight="800" fill="#e2e8f0">' + (c === 0 ? 'start' : hl(c)) + '</text><text x="' + (x0 + 30) + '" y="230" text-anchor="middle" font-size="12" fill="' + (c === cols && show ? '#86efac' : '#a4aaca') + '">' + (c === 0 && r.card === 'dose' ? '? mg' : g(shown(c)) + ' mg') + ' · ' + c * h + ' ' + u + '</text>';
      }
      if (!show) s += '<text x="320" y="125" font-size="48" fill="#6b7299" text-anchor="middle">?</text>' + (r.mode === 'back' ? '<text x="320" y="170" font-size="15" font-weight="800" fill="#fbbf24" text-anchor="middle">target ' + g(r.tgt) + ' mg</text>' : '');
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.hl, res = (G.hl || {})[r.id] || [], un = r.card === 'dose' ? ' mg' : r.mode === 'back' ? ' ' + r.iso[2] : ' mg';
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + hl(+o.a) + (o.ok1 ? ' ✅' : ' ❌') + ', ' + o.b + un + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { halflife: {
      title: 'Half-Life Hospital', icon: '🏥', rounds: 8, secs: 80,
      qfrom: 'Questions: Unit 3 (half-life, radioactive decay, amount remaining), fresh every game.',
      blurb: 'A hospital stores a medical isotope. Count the half-lives and find how much is left.',
      soloNote: 'Half-lives = time ÷ the length of one half-life. Halve the amount once for each half-life.',
      how: ['Every round: a medical isotope in the hospital cabinet. Vote how many HALF-LIVES pass and the AMOUNT left (or, going backward, the half-lives and the TIME to reach a target).', 'Half-lives 30, amount or time 50, plus up to 20 for right answers.', '🚚 A delayed-delivery card: add the shipping and waiting times. 📦 A double-dose card: how much must the lab make so the right amount is left?'],
      solo: ['Every round: an isotope in the cabinet. Pick the HALF-LIVES and the AMOUNT left (or the time).', 'Half-lives 30, amount or time 50, plus 20 for a right answer.', '🚚 Delayed delivery: add the times. 📦 Double dose: work backward.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 40 && !r; t++) r = build(i); it.hl = r; },
      rows: function (q) { var r = q.hl; if (!r) return []; return [{ key: 'a', title: r.mode === 'back' ? '⏳ Half-lives needed' : '⏳ Half-lives that pass', def: r.o1[2].v, opts: r.o1.map(function (x) { return [x.v, hl(+x.v)]; }) }, { key: 'b', title: r.card === 'dose' ? '📦 mg the lab must make' : r.mode === 'back' ? '🕐 Time (' + r.iso[2] + ')' : '🧪 Amount left (mg)', def: r.o2[2].v, opts: r.o2.map(function (x) { return [x.v, x.v + (r.mode === 'back' && r.card !== 'dose' ? ' ' + r.iso[2] : ' mg')]; }) }]; },
      pubx: function (q, it) { var r = it.hl; q.hl = { card: r.card, mode: r.mode, iso: r.iso, A: r.A, k: r.card === 'dose' || r.mode === 'fwd' ? r.k : 0, k1: r.k1, k2: r.k2, X: r.X, tgt: r.tgt, left: 0, id: r.id, o1: r.o1.map(function (x) { return { v: x.v }; }), o2: r.o2.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.hl ? card(q.hl) : ''; },
      score: function (G, it, st) {
        var r = it.hl; G.hl = G.hl || {};
        if (!G.hl[r.id]) G.hl[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.o1[2].v)), b = String(api.vote(s, 'b', r.o2[2].v)), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 30 : 0) + (ok2 ? 50 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.hl[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.hl, show = ph === 'show'; return card(r) + pic(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
