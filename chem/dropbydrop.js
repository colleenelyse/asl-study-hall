/* 💧 Drop by Drop (2026-12-12): idea 6 on dev/chem-game-ideas-2026-12-12.html, a Unit 11 titration game for the class pack (cfg.games) + solo.
   - Every round: a flask of acid (with phenolphthalein) and a buret of base. Everyone answers an acid-base question AND the team votes on how many
     drops will reach neutral (5 choices; in this game 1 drop = 1 mL). Neutral when moles of H⁺ = moles of OH⁻.
   - Reveal: the base drips in, the flask turns pale pink at the endpoint, and a titration curve draws itself with each team's stopping point.
   - Scoring: right on = 100; stopped early (still clear) = up to 60; too far (hot pink) = 0. Closest team(s) +20. Plus up to 40 for right answers.
   - Chance and traps: smudged labels (the acid is one of two strengths, revealed at the end) and H₂SO₄ bottles (2 H⁺ each: twice the drops).
   - Answers matter: under half right = shaky hand (2 extra drops slip in); 75%+ right = steady hand (an overshoot is caught: 30 instead of 0).
   - Teams score by the share of members who are right (the pack's rule), so no one player can sink a team. */
(function () {
  'use strict';
  var ACIDS = [['HCl', 'hydrochloric acid', 1], ['HNO₃', 'nitric acid', 1], ['HBr', 'hydrobromic acid', 1], ['H₂SO₄', 'sulfuric acid', 2]], BASES = [['NaOH', 'sodium hydroxide'], ['KOH', 'potassium hydroxide']];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '11' } : null; }
  function M(a) { return '0.' + a + ' M'; }

  // ---------- Unit 11 questions ----------
  function titr() {
    var Va = pick([10, 20, 25, 40]), a = pick([1, 2, 3]), b = pick([1, 2, 4, 5]); if (a === b) b = a === 1 ? 2 : 1;
    var Vb = a * Va / b, ac = pick(ACIDS.slice(0, 3)), bs = pick(BASES);
    if (Vb !== Math.round(Vb * 10) / 10) return null;
    return item('<b>' + Va + ' mL</b> of <b>' + M(a) + ' ' + ac[0] + '</b> is titrated with <b>' + M(b) + ' ' + bs[0] + '</b>. How many mL of base reach the endpoint?',
      [Vb + ' mL', (Math.round(b * Va / a * 10) / 10) + ' mL', Va + ' mL', (Math.round(a * b * Va) / 100) + ' mL'],
      ['', 'That is flipped. Set it up as Mₐ × Vₐ = M_b × V_b and solve for V_b.', 'Equal volumes only work when the molarities are the same.', 'Multiply the acid’s M and V, then DIVIDE by the base’s M.'],
      'Mₐ × Vₐ = M_b × V_b: 0.' + a + ' × ' + Va + ' = 0.' + b + ' × V_b, so V_b = <b>' + Vb + ' mL</b>.');
  }
  function ph() {
    var n = pick([1, 2, 3, 4, 5, 9, 10, 11, 12, 13]), oh = Math.random() < 0.4;
    if (oh) return item('A solution has <b>[OH⁻] = 1 × 10⁻' + sup(n) + ' M</b>. What is its pH?', [String(14 - n), String(n), String(-n), String(14 + n)],
      ['', 'That is the pOH. pH = 14 − pOH.', 'pH is never negative here: pOH = ' + n + ', then pH = 14 − pOH.', 'Subtract from 14, don’t add.'],
      'pOH = ' + n + ' (the power of 10). pH = 14 − ' + n + ' = <b>' + (14 - n) + '</b>' + (14 - n > 7 ? ', a base.' : 14 - n < 7 ? ', an acid.' : ', neutral.'));
    return item('A solution has <b>[H⁺] = 1 × 10⁻' + sup(n) + ' M</b>. What is its pH, and is it an acid or a base?', [n + ', ' + (n < 7 ? 'acid' : 'base'), n + ', ' + (n < 7 ? 'base' : 'acid'), (14 - n) + ', ' + (n < 7 ? 'acid' : 'base'), '−' + n + ', ' + (n < 7 ? 'acid' : 'base')],
      ['', 'Below 7 is an acid, above 7 is a base.', 'That is the pOH. With [H⁺], the pH is the power of 10.', 'pH = −log[H⁺], so the minus signs cancel: it is positive.'],
      'pH = −log(1 × 10⁻' + sup(n) + ') = <b>' + n + '</b>. ' + (n < 7 ? 'Below 7: an <b>acid</b>.' : 'Above 7: a <b>base</b>.'));
  }
  function sup(n) { return String(n).split('').map(function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }).join(''); }
  function times() {
    var p1 = pick([1, 2, 3, 4]), p2 = p1 + pick([1, 2, 3]), k = Math.pow(10, p2 - p1);
    return item('Solution A has pH <b>' + p1 + '</b>. Solution B has pH <b>' + p2 + '</b>. How many times more H⁺ does A have?', [k + ' times', (p2 - p1) + ' times', (2 * (p2 - p1)) + ' times', k * 10 + ' times'],
      ['', 'Each pH step is ×10, not +1.', 'Each pH step multiplies by 10, so multiply, don’t double.', 'Count the steps: ' + (p2 - p1) + ' steps of ×10.'],
      p2 + ' − ' + p1 + ' = ' + (p2 - p1) + ' pH steps, and each step is ×10: <b>' + k + ' times</b> more H⁺. Lower pH = more acidic.');
  }
  var NEUT = [['HCl', 'NaOH', 'NaCl'], ['HNO₃', 'KOH', 'KNO₃'], ['HBr', 'LiOH', 'LiBr'], ['HCl', 'KOH', 'KCl'], ['HNO₃', 'NaOH', 'NaNO₃']];
  function neut() {
    var x = pick(NEUT);
    return item('<b>' + x[0] + ' + ' + x[1] + ' →</b> ?', [x[2] + ' + H₂O', x[2] + ' + H₂', 'H₂O only', x[2] + ' + O₂'],
      ['', 'The H⁺ joins the OH⁻ to make water, H₂O, not hydrogen gas.', 'Water forms, but the leftover ions make a salt too.', 'No oxygen gas forms. H⁺ + OH⁻ make water.'],
      'Acid + base → salt + water. H⁺ + OH⁻ → H₂O, and the leftover ions make the salt <b>' + x[2] + '</b>.');
  }
  var FACTS = [
    ['What color is phenolphthalein in a base?', ['Pink', 'Clear', 'Blue', 'Yellow'], 'Phenolphthalein is clear in acids and neutral water, and pink in bases. That is why the flask turns pink right after the endpoint.'],
    ['Sulfuric acid (H₂SO₄) is neutralized with NaOH. Compared with the same amount of HCl, it needs…', ['twice as much base', 'the same amount of base', 'half as much base', 'no base'], 'Each H₂SO₄ gives 2 H⁺, and each HCl gives 1. Twice the H⁺ needs twice the OH⁻.'],
    ['What makes an acid STRONG?', ['It breaks apart completely into ions in water', 'It is very concentrated', 'It has a high pH', 'It is very dangerous'], 'Strong = it breaks apart (ionizes) completely. Concentrated = a lot dissolved. Those are different ideas.'],
    ['At the endpoint of an acid-base titration…', ['moles of H⁺ = moles of OH⁻', 'the volumes are always equal', 'the pH is always 1', 'all the water is gone'], 'Neutral means every H⁺ has met an OH⁻: Mₐ × Vₐ = M_b × V_b (for acids with 1 H).'],
    ['Which describes an acid?', ['Tastes sour and turns blue litmus red', 'Tastes bitter and feels slippery', 'Has a pH above 7', 'Turns phenolphthalein pink'], 'Acids: sour, blue litmus turns red, pH below 7. Bases: bitter, slippery, pH above 7.'],
    ['Pure water at room temperature has a pH of…', ['7', '0', '1', '14'], 'Water is neutral: [H⁺] = [OH⁻] = 1 × 10⁻⁷ M, so pH = 7.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about H⁺ and OH⁻.', 'Think about H⁺ and OH⁻.', 'Think about H⁺ and OH⁻.'], x[2]); }
  function bank() {
    var out = [], makers = [titr, titr, titr, ph, ph, ph, times, neut, neut, fact, fact];
    for (var k = 0; k < 4; k++) makers.forEach(function (m) { var x = null; for (var t = 0; t < 8 && !x; t++) x = m(); if (x) out.push(x); });
    return out;
  }

  // ---------- the flask round ----------
  function drops(a, Va, n, b) { return a * Va * n / b; }
  function setup(i) {
    var kind = i === 0 ? 'clear' : pick(['clear', 'clear', 'dip', 'smudge']);
    for (var tries = 0; tries < 200; tries++) {
      var ac = kind === 'dip' ? ACIDS[3] : pick(ACIDS.slice(0, 3)), bs = pick(BASES), Va = pick([10, 15, 20, 25]), b = pick([1, 2, 3]), a = pick([1, 2, 3]), a2 = null;
      if (kind === 'smudge') { a2 = pick([1, 2, 3].filter(function (x) { return x !== a; })); }
      var A = drops(a, Va, ac[2], b), A2 = a2 ? drops(a2, Va, 1, b) : null;
      if (A !== Math.round(A) || A < 5 || A > 60) continue;
      if (a2 && (A2 !== Math.round(A2) || A2 < 5 || A2 > 60 || Math.abs(A2 - A) < 3)) continue;
      var opts = [A];
      if (kind === 'dip') opts.push(A / 2);
      if (a2) opts.push(A2);
      [Va * b / a, Va, A + 5, A - 5, A + 10, A - 10, A * 2].forEach(function (x) { x = Math.round(x); if (opts.length < 5 && x >= 2 && x <= 80 && opts.every(function (o) { return Math.abs(o - x) >= 2; })) opts.push(x); });
      if (opts.length < 5 || opts.some(function (o) { return o !== Math.round(o); })) continue;
      opts.sort(function (x, y) { return x - y; });
      var lo = a2 ? Math.min(a, a2) : a, hi = a2 ? Math.max(a, a2) : a;
      return { kind: kind, ac: ac, bs: bs, Va: Va, a: a, b: b, A: A, opts: opts, smudge: a2 ? [lo, hi] : null };
    }
    return { kind: 'clear', ac: ACIDS[0], bs: BASES[0], Va: 20, a: 1, b: 1, A: 20, opts: [10, 15, 20, 25, 30], smudge: null };
  }
  function phAt(r, v) {
    var H = r.a / 10 * r.Va * r.ac[2], OH = r.b / 10 * v, V = r.Va + v;
    if (H - OH > 1e-9) return Math.max(0, -Math.log(( H - OH) / V) / Math.LN10);
    if (OH - H > 1e-9) return Math.min(14, 14 + Math.log((OH - H) / V) / Math.LN10);
    return 7;
  }

  window.CHEM_DROP = function (api) {
    var TEAMS = api.TEAMS;
    function label(r) {
      var acidM = r.smudge ? '<span style="filter:blur(.6px)">0.?</span> M (smudged: it is <b>' + M(r.smudge[0]) + '</b> or <b>' + M(r.smudge[1]) + '</b>)' : '<b>' + M(r.a) + '</b>';
      return '<div class="cpcard2">🧪 Flask: <b>' + r.Va + ' mL</b> of ' + acidM + ' <b>' + r.ac[0] + '</b> + phenolphthalein. 💧 Buret: <b>' + M(r.b) + ' ' + r.bs[0] + '</b>. In this game, 1 drop = 1 mL.</div>' +
        '<p class="cpsm" style="text-align:center;margin:6px 0">Neutral when moles of H⁺ = moles of OH⁻: M × mL (acid) × H⁺ per acid = M × mL (base).</p>';
    }
    function pic(G, r, ph) {
      var res = ph === 'show' ? G.dd : null, still = api.calm(), xmax = Math.max(r.opts[4] + 6, r.A * 1.5), s = '<svg viewBox="0 0 600 290" role="img" aria-label="A buret dripping base into a flask of acid, and the titration curve" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      // buret and flask
      var lvl0 = 30, lvl1 = res ? 30 + 120 * Math.min(1, r.A / xmax) : 30;
      s += '<rect x="86" y="20" width="22" height="150" rx="4" fill="none" stroke="#cbd5e1" stroke-width="2.5"/><rect x="88" y="' + lvl0 + '" width="18" height="' + (168 - lvl0) + '" fill="#9ecbff" opacity=".55">' +
        (res && !still ? '<animate attributeName="y" from="' + lvl0 + '" to="' + lvl1.toFixed(1) + '" dur="2.6s" begin=".3s" fill="freeze"/><animate attributeName="height" from="' + (168 - lvl0) + '" to="' + (168 - lvl1).toFixed(1) + '" dur="2.6s" begin=".3s" fill="freeze"/>' : '') + '</rect>' +
        '<rect x="80" y="170" width="34" height="8" rx="2" fill="#94a3b8"/><line x1="97" y1="178" x2="97" y2="196" stroke="#cbd5e1" stroke-width="3"/>';
      if (res && !still) for (var d = 0; d < 7; d++) s += '<circle cx="97" cy="198" r="3.5" fill="#9ecbff" opacity="0"><animate attributeName="cy" from="198" to="236" dur=".45s" begin="' + (0.3 + d * 0.36).toFixed(2) + 's" fill="freeze"/><animate attributeName="opacity" values="1;1;0" dur=".45s" begin="' + (0.3 + d * 0.36).toFixed(2) + 's" fill="freeze"/></circle>';
      var pink = '#ff8fc8';
      s += '<path d="M78 206 L78 222 L48 268 Q44 276 54 276 L140 276 Q150 276 146 268 L116 222 L116 206 Z" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>' +
        '<path d="M60 248 L134 248 L146 268 Q150 276 140 276 L54 276 Q44 276 48 268 Z" fill="#e8f1ff" opacity=".35">' + (res && !still ? '<animate attributeName="fill" values="#e8f1ff;#e8f1ff;' + pink + '" keyTimes="0;.92;1" dur="2.8s" begin=".3s" fill="freeze"/>' : '') + '</path>' +
        (res && still ? '<path d="M60 248 L134 248 L146 268 Q150 276 140 276 L54 276 Q44 276 48 268 Z" fill="' + pink + '" opacity=".55"/>' : '') +
        '<text x="97" y="14" text-anchor="middle" font-size="16" font-weight="700" fill="#cbd5e1">' + r.bs[0] + '</text>';
      // the curve
      var X0 = 220, X1 = 580, Y0 = 250, Y1 = 30;
      function px(v) { return X0 + (X1 - X0) * v / xmax; } function py(p) { return Y0 - (Y0 - Y1) * p / 14; }
      s += '<line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X1 + '" y2="' + Y0 + '" stroke="#64748b" stroke-width="2"/><line x1="' + X0 + '" y1="' + Y0 + '" x2="' + X0 + '" y2="' + Y1 + '" stroke="#64748b" stroke-width="2"/>' +
        '<text x="' + (X0 - 8) + '" y="' + (py(7) + 5) + '" text-anchor="end" font-size="16" fill="#cbd5e1">7</text><text x="' + (X0 - 8) + '" y="' + (py(14) + 12) + '" text-anchor="end" font-size="16" fill="#cbd5e1">14</text><text x="' + (X0 - 8) + '" y="' + Y0 + '" text-anchor="end" font-size="16" fill="#cbd5e1">0</text>' +
        '<text x="' + (X0 + 4) + '" y="22" font-size="16" fill="#cbd5e1">pH</text><text x="' + X1 + '" y="276" text-anchor="end" font-size="16" fill="#cbd5e1">drops of base →</text>' +
        '<line x1="' + X0 + '" y1="' + py(7) + '" x2="' + X1 + '" y2="' + py(7) + '" stroke="#475569" stroke-dasharray="4 6"/>';
      if (!res) return s + '<text x="400" y="150" text-anchor="middle" font-size="18" fill="#cbd5e1">The curve draws itself after you vote.</text></svg>';
      var pts = [], N = 120; for (var k = 0; k <= N; k++) { var v = xmax * k / N; pts.push(px(v).toFixed(1) + ' ' + py(phAt(r, v)).toFixed(1)); }
      var len = 900;
      s += '<line x1="' + px(r.A) + '" y1="' + Y0 + '" x2="' + px(r.A) + '" y2="' + Y1 + '" stroke="#f5c537" stroke-width="2" stroke-dasharray="6 5"/><text x="' + (px(r.A) + 6) + '" y="' + (Y1 + 14) + '" font-size="16" font-weight="800" fill="#f5c537">neutral: ' + r.A + '</text>' +
        '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#9ecbff" stroke-width="3"' + (still ? '' : ' stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '"><animate attributeName="stroke-dashoffset" from="' + len + '" to="0" dur="2.6s" begin=".3s" fill="freeze"/></polyline>') + (still ? '/>' : '');
      res.forEach(function (o, t) {
        if (!o || o.stop == null) return;
        var cx = px(Math.min(o.stop, xmax)), cy = py(phAt(r, o.stop)) - 0 + (t % 2 ? -1 : 1) * 4 * Math.floor(t / 2);
        s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="8" fill="' + TEAMS[t][1] + '" stroke="#fff" stroke-width="2"' + (still ? '/>' : ' opacity="0"><set attributeName="opacity" to="1" begin="' + (2.9 + t * 0.2).toFixed(1) + 's" fill="freeze"/></circle>');
      });
      return s + '</svg>';
    }
    function lines(G, r) {
      return '<div style="display:grid;gap:4px;margin-top:8px;font-size:16px">' + (r.smudge ? '<div>🔍 The smudged label was <b>' + M(r.a) + '</b>.</div>' : '') + (r.kind === 'dip' ? '<div>⚠️ H₂SO₄ gives <b>2 H⁺</b> per molecule, so it needs twice the base.</div>' : '') +
        '<div>✅ Neutral at <b>' + r.A + ' drops</b>: 0.' + r.a + ' × ' + r.Va + (r.ac[2] === 2 ? ' × 2' : '') + ' = 0.' + r.b + ' × ' + r.A + '.</div>' +
        G.dd.map(function (o, t) {
          if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0];
          if (o.stop == null) return '<div><b>' + who + '</b>: no answers, no drops.</div>';
          return '<div><b>' + who + '</b>: predicted ' + o.p + (o.shaky ? ', and a shaky hand let 2 more slip in (' + (G.solo ? 'wrong answer' : 'under half right') + ')' : '') + ' → stopped at <b>' + o.stop + '</b>: ' +
            (o.res === 'exact' ? '🎯 pale pink, right at the endpoint!' : o.res === 'under' ? '⚪ still clear, not neutral yet' : '🩷 hot pink, too far' + (o.caught ? ' (steady hands caught it)' : '')) + (o.close ? ' · closest' : '') + '</div>';
        }).join('') + '</div>';
    }
    return { drop: {
      title: 'Drop by Drop', icon: '💧', rounds: 8, secs: 75,
      qfrom: 'Questions: Unit 11 acids and bases (titration math, pH and pOH, ×10 per pH step, neutralization, properties), with fresh numbers every game.',
      blurb: 'Predict how many drops of base will neutralize the acid. Stop right at the pale pink. Go too far and the flask turns hot pink.',
      soloNote: 'Answer the question and predict the drops to neutral. Right on the endpoint scores 100. Too far turns the flask hot pink.',
      how: ['Every round: a flask of acid and a buret of base. In this game, 1 drop = 1 mL.', 'Everyone answers the question AND votes on how many drops will reach neutral. Your team’s guess is the one most of your team picked.',
        'Neutral when moles of H⁺ = moles of OH⁻. Watch out: H₂SO₄ gives 2 H⁺ (twice the drops), and smudged labels hide which strength the acid is.',
        'Right on = 100 (pale pink). Too few = up to 60 (still clear). Too many = 0 (hot pink). The closest team gets +20. Plus up to 40 for right answers.',
        'Under half right: a shaky hand lets 2 extra drops slip in. 75% or more right: steady hands catch an overshoot (30 instead of 0).'],
      solo: ['Every round: a flask of acid and a buret of base. In this game, 1 drop = 1 mL.', 'Pick your answer AND how many drops will reach neutral.',
        'Neutral when moles of H⁺ = moles of OH⁻. H₂SO₄ gives 2 H⁺ (twice the drops), and smudged labels hide the acid’s strength.',
        'Right on = 100 (pale pink). Too few = up to 60 (still clear). Too many = 0 (hot pink). Plus 40 for a right answer.',
        'A wrong answer makes your hand shaky: 2 extra drops slip in. A right answer gives steady hands that catch an overshoot (30 instead of 0).'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.dd = setup(i); },
      rows: function (q) { var o = q.dd ? q.dd.opts : [10, 15, 20, 25, 30]; return [{ key: 'p', title: '💧 How many drops to neutral?', def: o[2], opts: o.map(function (x) { return [x, x + ' drops']; }) }]; },
      pubx: function (q, it) { var r = it.dd; q.dd = { kind: r.kind, ac: r.ac, bs: r.bs, Va: r.Va, a: r.smudge ? null : r.a, b: r.b, opts: r.opts, smudge: r.smudge }; },
      score: function (G, it, st) {
        var r = it.dd, pts = [], note = [], best = Infinity;
        G.dd = st.map(function (s) {
          if (!s.n) return { stop: null };
          var p = api.vote(s, 'p', r.opts[2]); if (r.opts.indexOf(p) < 0) p = r.opts[2];
          var shaky = s.mult < 0.5 - 1e-9, stop = p + (shaky ? 2 : 0), res = stop === r.A ? 'exact' : stop < r.A ? 'under' : 'over';
          best = Math.min(best, Math.abs(stop - r.A));
          return { p: p, stop: stop, shaky: shaky, res: res, caught: res === 'over' && s.mult >= 0.75 - 1e-9, mult: s.mult };
        });
        G.dd.forEach(function (o, t) {
          if (o.stop == null) { pts.push(0); return; }
          o.close = Math.abs(o.stop - r.A) === best && st.length > 1;
          var p = Math.round(40 * o.mult) + (o.res === 'exact' ? 100 : o.res === 'under' ? Math.round(60 * o.stop / r.A) : o.caught ? 30 : 0) + (o.close ? 20 : 0);
          pts.push(p); note.push(api.teamChip(t) + (o.res === 'exact' ? ' 🎯 hit the endpoint' : o.res === 'under' ? ' stopped short' : ' went pink'));
        });
        return { pts: pts, note: note.join(' · ') };
      },
      board: function (G, it, ph) { var r = it.dd; return label(r) + pic(G, r, ph) + (ph === 'show' ? lines(G, r) : ''); },
      pad: function (q) { return q.dd ? label({ Va: q.dd.Va, a: q.dd.a, b: q.dd.b, ac: q.dd.ac, bs: q.dd.bs, smudge: q.dd.smudge }) : ''; }
    } };
  };
})();
