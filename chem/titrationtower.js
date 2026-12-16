/* 🧪 Titration Tower (2026-12-16): idea 3 on dev/chem-game-ideas-2026-12-16c.html, a Unit 11 titration game for the class pack + solo.
   - Every round: a burette of base drips into a flask of acid with phenolphthalein. Teams vote the mL of base needed to reach the ENDPOINT (moles of acid = moles of base, MaVa × protons = MbVb) and the millimoles of H⁺ in the flask.
   - Reveal: the flask turns faint pink at the endpoint, and the pH curve is drawn with the jump at that volume.
   - Scoring: endpoint volume 60, second answer 20, plus up to 20 for answers.
   - Chance: 💨 a drip-too-fast card: the burette reads some volume, and teams vote whether the flask is acidic, basic, or just neutral (past the endpoint = basic). 🕵️ a mystery-acid card: the acid's molarity is hidden, the endpoint volume is given, and teams work backward.
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var ACIDS = [['HCl', 1], ['HNO₃', 1], ['HBr', 1], ['H₂SO₄', 2]], BASES = [['NaOH', 1], ['KOH', 1]];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '11' } : null; }
  function g(x) { var r = Math.round(x * 100) / 100; return String(r); }
  function opts(right, cands, fill) { var c = [{ v: g(right), w: '', n: right }], seen = {}; seen[g(right)] = 1; cands.forEach(function (x) { var v = g(x[0]); if (x[0] > 0 && isFinite(x[0]) && !seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } }); var k = 0; while (c.length < 5 && k++ < 60) { var f = right * pick([0.5, 0.75, 1.25, 1.5, 2, 3]), v2 = g(f); if (!seen[v2] && f > 0) { seen[v2] = 1; c.push({ v: v2, w: fill, n: f }); } } return c.length === 5 ? c.sort(function (a, b) { return a.n - b.n; }) : null; }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'fast', 'myst']) : null) : force;
    for (var t = 0; t < 600; t++) {
      var ac = pick(ACIDS), bs = pick(BASES), n = ac[1], Ma = pick([0.1, 0.2, 0.25, 0.4, 0.5, 1]), Va = pick([10, 20, 25, 30, 40, 50]), Mb = pick([0.1, 0.2, 0.25, 0.5, 1]), mm = Ma * Va * n, Vb = mm / Mb;
      if (Math.abs(Vb * 10 - Math.round(Vb * 10)) > 1e-9 || Vb < 5 || Vb > 60 || Math.abs(mm * 100 - Math.round(mm * 100)) > 1e-9) continue;
      var r = { id: i + '-' + Math.random().toString(36).slice(2, 7), ac: ac, bs: bs, n: n, Ma: Ma, Va: Va, Mb: Mb, mm: mm, Vb: Vb, card: card };
      if (card === 'fast') { var over = Math.random() < 0.5, d = pick([1, 2, 3, 4]); r.read = over ? Vb + d : Vb - d; if (r.read <= 0) continue; r.state = over ? 'basic' : 'acidic'; }
      var a1 = card === 'myst' ? Ma : Vb, b1 = card === 'myst' ? mm : mm;
      r.o1 = card === 'myst' ? opts(Ma, [[Ma * n, 'You counted the acid’s protons twice. Divide by the number of H⁺ per acid.'], [Ma / n, 'Check the number of H⁺ per acid: moles of H⁺ = moles of acid × ' + n + '.'], [Mb, 'That is the BASE molarity. Use MaVa × ' + n + ' = MbVb.'], [Vb / Va, 'That forgot the base molarity. Use MaVa × ' + n + ' = MbVb.']], 'Use MaVa × H⁺ per acid = MbVb.') : opts(Vb, [[Vb * n, 'You counted the protons the wrong way. mmol H⁺ = Ma × Va × ' + n + '.'], [Vb / n, 'Check the number of H⁺ per acid: ' + ac[0] + ' gives ' + n + '.'], [Va, 'That is the acid volume. Solve MaVa × ' + n + ' = MbVb for Vb.'], [Ma * Va / Mb / (n === 2 ? 1 : 2), 'Check the arithmetic: Vb = Ma × Va × ' + n + ' ÷ Mb.'], [Mb * Va / Ma, 'That flipped the ratio. Vb = Ma × Va × ' + n + ' ÷ Mb.']], 'Moles of H⁺ = moles of OH⁻ at the endpoint.');
      r.o2 = opts(mm, [[Ma * Va / 1000, 'That is in mol. Millimoles = M × mL.'], [Ma * Va, 'Do not forget the ' + n + ' H⁺ per ' + ac[0] + ': mmol H⁺ = Ma × Va × ' + n + '.'], [mm * 2, 'Count the H⁺ carefully: ' + ac[0] + ' gives ' + n + ' each.'], [Mb * Vb * 2, 'Moles of H⁺ equal moles of OH⁻ at the endpoint: Mb × Vb.']], 'mmol H⁺ = Ma × Va × protons.');
      if (!r.o1 || !r.o2) continue; r.ans1 = card === 'myst' ? g(Ma) : g(Vb); r.ans2 = g(mm);
      if (card === 'fast') r.ans2 = r.state;
      return r;
    }
    return null;
  }
  function txt(r) { var a = '<b>' + g(r.Va) + ' mL</b> of ' + r.ac[0] + ', ' + (r.card === 'myst' ? 'concentration unknown' : '<b>' + g(r.Ma) + ' M</b>') + ' (phenolphthalein added), and a burette of <b>' + g(r.Mb) + ' M ' + r.bs[0] + '</b>'; return r.card === 'myst' ? 'A flask holds ' + a + '. The flask turns faint pink after <b>' + g(r.Vb) + ' mL</b> of base. What is the molarity of the acid?' : 'A flask holds ' + a + '. How many mL of base reach the endpoint?' + (r.card === 'fast' ? ' The burette is running fast, and now reads <b>' + g(r.read) + ' mL</b> added. Is the flask acidic, neutral, or basic?' : ''); }
  function why(r) { var s = 'At the endpoint, moles of H⁺ = moles of OH⁻. ' + g(r.Ma) + ' M × ' + g(r.Va) + ' mL' + (r.n === 2 ? ' × 2 (two H⁺ per ' + r.ac[0] + ')' : '') + ' = <b>' + g(r.mm) + ' mmol</b> of H⁺. ' + g(r.Mb) + ' M × V = ' + g(r.mm) + ' mmol, so V = <b>' + g(r.Vb) + ' mL</b>'; if (r.card === 'myst') s = 'At the endpoint, moles of H⁺ = moles of OH⁻. Base: ' + g(r.Mb) + ' M × ' + g(r.Vb) + ' mL = ' + g(r.mm) + ' mmol. So the acid has ' + g(r.mm) + ' mmol H⁺' + (r.n === 2 ? ', which is ' + g(r.mm / 2) + ' mmol of ' + r.ac[0] + ' (two H⁺ each)' : '') + ', and ' + g(r.mm / r.n) + ' ÷ ' + g(r.Va) + ' mL = <b>' + g(r.Ma) + ' M</b>'; if (r.card === 'fast') s += '. The burette reads ' + g(r.read) + ' mL, which is ' + (r.state === 'basic' ? 'PAST the endpoint (extra OH⁻), so the flask is <b>basic</b> and bright pink' : 'SHORT of the endpoint (acid left over), so the flask is still <b>acidic</b> and colorless'); return s + '.'; }
  function qVol() { var r = build(5, null); if (!r) return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(txt(r), [r.ans1 + ' mL'].concat(wr.map(function (x) { return x.v + ' mL'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qMyst() { var r = build(5, 'myst'); if (!r) return null; var wr = r.o1.filter(function (x) { return x.v !== r.ans1; }); return item(txt(r), [r.ans1 + ' M'].concat(wr.map(function (x) { return x.v + ' M'; })), [''].concat(wr.map(function (x) { return x.w; })), why(r)); }
  function qFast() { var r = build(5, 'fast'); if (!r) return null; var c = ['basic', 'acidic', 'neutral'].filter(function (x) { return x !== r.state; }); return item('A flask holds ' + g(r.Va) + ' mL of ' + g(r.Ma) + ' M ' + r.ac[0] + ' and the endpoint needs ' + g(r.Vb) + ' mL of ' + g(r.Mb) + ' M ' + r.bs[0] + '. The burette now reads <b>' + g(r.read) + ' mL</b>. Is the flask acidic, neutral, or basic?', [r.state].concat(c).concat(['cannot tell']).slice(0, 4).map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }), ['', 'Compare the reading to the endpoint volume.', 'Compare the reading to the endpoint volume.', 'You can tell by comparing to the endpoint.'], why(r)); }
  var FACTS = [['At the endpoint of a strong acid and strong base titration, the flask is…', ['neutral (pH about 7)', 'strongly acidic', 'strongly basic', 'colorless in phenolphthalein'], 'The acid and base have exactly neutralized each other.'], ['An indicator like phenolphthalein is used to…', ['show when the endpoint is reached', 'speed up the reaction', 'add more acid', 'measure the volume'], 'It changes color near the endpoint.'], ['In a titration, the burette holds…', ['the solution of known concentration, added slowly', 'the unknown, always', 'the indicator only', 'pure water'], 'You drip a known solution into the unknown.'], ['If you pass the endpoint with a base, the flask becomes…', ['basic', 'acidic', 'neutral', 'colorless'], 'Extra OH⁻ is left over.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about acid, base, and the endpoint.', 'Think about acid, base, and the endpoint.', 'Think about acid, base, and the endpoint.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qVol, qVol, qMyst, qFast, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_TITRATE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🧪 ' + txt(r) + '</div>' + (r.card === 'fast' ? '<div class="cpsm" style="text-align:center;margin:4px 0">💨 Drip-too-fast card: also vote what the flask is like at the reading.</div>' : r.card === 'myst' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🕵️ Mystery-acid card: work backward from the endpoint.</div>' : ''); }
    function tower(r, show) {
      var still = api.calm(), Ve = r.Vb, W = 600, s = '<svg viewBox="0 0 600 240" role="img" aria-label="Burette, flask and pH curve" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      var fill = show ? (r.card === 'fast' && r.state === 'basic' ? '#ec4899' : r.card === 'fast' ? '#cbd5e1' : '#f9a8d4') : '#cbd5e1';
      s += '<rect x="60" y="14" width="22" height="130" rx="4" fill="#0b1020" stroke="#cbd5e1" stroke-width="2"/><rect x="62" y="' + (show ? 60 : 30) + '" width="18" height="' + (show ? 82 : 112) + '" fill="#7dd3fc"/><text x="71" y="160" text-anchor="middle" font-size="11" fill="#cbd5e1">' + r.bs[0] + '</text>';
      s += '<path d="M44 200 L58 160 L84 160 L98 200 Q71 214 44 200 Z" fill="' + fill + '" stroke="#cbd5e1" stroke-width="2"/><text x="71" y="230" text-anchor="middle" font-size="11" fill="#cbd5e1">' + r.ac[0] + ' + indicator</text>';
      var X0 = 160, X1 = 570, Y0 = 20, Y1 = 200, vmax = Ve * 2, pts = [];
      for (var k = 0; k <= 60; k++) { var v = vmax * k / 60, ph = 7 + 5.5 * Math.tanh((v - Ve) / (Ve * 0.04)), xx = X0 + (X1 - X0) * v / vmax, yy = Y1 - (Y1 - Y0) * Math.max(1, Math.min(13, ph)) / 14; pts.push(xx.toFixed(1) + ',' + yy.toFixed(1)); }
      s += '<line x1="' + X0 + '" y1="' + Y1 + '" x2="' + X1 + '" y2="' + Y1 + '" stroke="#64748b"/><line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X0 + '" y2="' + Y1 + '" stroke="#64748b"/><text x="' + ((X0 + X1) / 2) + '" y="222" text-anchor="middle" font-size="12" fill="#a4aaca">mL of base added</text><text x="150" y="' + (Y1 - (Y1 - Y0) * 7 / 14 + 4) + '" text-anchor="end" font-size="11" fill="#a4aaca">pH 7</text>';
      if (show) { s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#fde047" stroke-width="3"' + (still ? '' : ' stroke-dasharray="900" stroke-dashoffset="900"><animate attributeName="stroke-dashoffset" from="900" to="0" dur="1.2s" fill="freeze"/></polyline><polyline points="' + pts.join(' ') + '" fill="none" stroke="none"') + '/>'; var ex = X0 + (X1 - X0) * 0.5; s += '<line x1="' + ex + '" y1="' + Y0 + '" x2="' + ex + '" y2="' + Y1 + '" stroke="#f9a8d4" stroke-dasharray="5 4"/><text x="' + ex + '" y="' + (Y0 + 10) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#f9a8d4">endpoint ' + g(r.Vb) + ' mL</text>'; if (r.card === 'fast') { var rx = X0 + (X1 - X0) * r.read / vmax; s += '<circle cx="' + rx + '" cy="' + (Y1 - (Y1 - Y0) * (r.state === 'basic' ? 11.5 : 2.5) / 14) + '" r="7" fill="#f59e0b"/><text x="' + rx + '" y="' + (Y1 + 14) + '" text-anchor="middle" font-size="11" fill="#fcd34d">' + g(r.read) + ' mL</text>'; } }
      else s += '<text x="365" y="110" text-anchor="middle" font-size="40" fill="#6b7299">?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.tt, res = (G.tt || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', ' + o.b + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { titrate: {
      title: 'Titration Tower', icon: '🧪', rounds: 8, secs: 100,
      qfrom: 'Questions: Unit 11 (neutralization, endpoint, titration math), fresh every game.',
      blurb: 'Drip base into acid until the flask turns pink. Find the endpoint volume, or the unknown acid.',
      soloNote: 'At the endpoint, moles of H⁺ = moles of OH⁻. Ma × Va × (H⁺ per acid) = Mb × Vb.',
      how: ['Every round: a flask of acid, a burette of base. Vote the mL of base to reach the ENDPOINT (moles H⁺ = moles OH⁻) and the millimoles of H⁺ in the flask (M × mL × H⁺ per acid).', 'Endpoint 60, second answer 20, plus up to 20 for right answers.', '💨 Drip-too-fast card: the burette reads some volume, so vote acidic, neutral, or basic. 🕵️ Mystery-acid card: find the acid’s molarity from the endpoint.'],
      solo: ['Every round: a flask of acid, a burette of base. Pick the mL of base to the ENDPOINT and the millimoles of H⁺ in the flask.', 'Endpoint 60, second answer 20, plus 20 for a right answer.', '💨 Too fast: acidic, neutral, or basic at the reading. 🕵️ Mystery acid: find the acid molarity.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.tt = r; },
      rows: function (q) { var r = q.tt; if (!r) return []; var my = r.card === 'myst'; return [{ key: 'a', title: my ? '🕵️ Acid molarity' : '🧪 mL of base at the endpoint', def: r.o1[2].v, opts: r.o1.map(function (x) { return [x.v, x.v + (my ? ' M' : ' mL')]; }) },
        r.card === 'fast' ? { key: 'b', title: '💨 At the burette reading the flask is…', def: 'neutral', opts: [['acidic', 'Acidic'], ['neutral', 'Neutral'], ['basic', 'Basic']] } : { key: 'b', title: '⚗️ mmol of H⁺ in the flask', def: r.o2[2].v, opts: r.o2.map(function (x) { return [x.v, x.v + ' mmol']; }) }]; },
      pubx: function (q, it) { var r = it.tt; q.tt = { ac: r.ac, bs: r.bs, n: r.n, Ma: r.Ma, Va: r.Va, Mb: r.Mb, Vb: r.Vb, mm: r.mm, card: r.card, read: r.read, state: r.state, o1: r.o1.map(function (x) { return { v: x.v }; }), o2: r.o2.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.tt ? card(q.tt) : ''; },
      score: function (G, it, st) {
        var r = it.tt; G.tt = G.tt || {};
        if (!G.tt[r.id]) G.tt[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.o1[2].v)), b = String(api.vote(s, 'b', r.card === 'fast' ? 'neutral' : r.o2[2].v)), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 60 : 0) + (ok2 ? 20 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.tt[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.tt, show = ph === 'show'; return card(r) + tower(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
