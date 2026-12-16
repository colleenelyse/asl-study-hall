/* 🛝 pH Slide (2026-12-15): idea 5 on dev/chem-game-ideas-2026-12-15b.html, a Unit 11 pH/pOH game for the class pack + solo.
   - Every round: a mystery liquid (lemon juice, milk, bleach…) and ONE clue about it (its pH, pOH, [H⁺], or [OH⁻]). Teams vote the quantity asked for and whether the liquid is an acid, a base, or neutral.
   - Reveal: a rider slides down the pH scale to the liquid's spot, and the page shows how many times more acidic or basic it is than water.
   - Scoring: right quantity = 70, right acid/base/neutral = 20, plus up to 20 for answers.
   - Chance: 💧 a dilution card pours water into the beaker (pH moves toward 7, one step for every tenfold dilution), and the question is about the DILUTED liquid.
     🌀 a spill card swaps the liquid for a different one; answer for the new one. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var L = [['stomach acid', '🫃', 1], ['lemon juice', '🍋', 2], ['vinegar', '🥗', 3], ['orange juice', '🍊', 4], ['black coffee', '☕', 5], ['milk', '🥛', 6], ['pure water', '💧', 7], ['sea water', '🌊', 8], ['baking soda solution', '🧁', 9], ['milk of magnesia', '🥄', 10], ['household ammonia', '🧴', 11], ['oven cleaner', '🧽', 13], ['drain cleaner', '🚿', 14]].map(function (x) { return { n: x[0], e: x[1], p: x[2] }; });
  var SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function sup(n) { return String(n).split('').map(function (d) { return SUP[d]; }).join(''); }
  function conc(n) { return '1×10⁻' + sup(n) + ' M'; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '11' } : null; }
  function cls(p) { return p < 7 ? 'acid' : p > 7 ? 'base' : 'neutral'; }
  var KIND = { pH: 'pH', pOH: 'pOH', H: '[H⁺]', OH: '[OH⁻]' };
  function val(kind, p) { return kind === 'pH' ? String(p) : kind === 'pOH' ? String(14 - p) : kind === 'H' ? conc(p) : conc(14 - p); }
  function num(kind, p) { return kind === 'pH' ? p : kind === 'pOH' ? 14 - p : kind === 'H' ? p : 14 - p; }  // the integer that appears in the value
  function fromNum(kind, n) { return kind === 'pH' || kind === 'pOH' ? String(n) : conc(n); }
  function clueTxt(kind, p) { return KIND[kind] + ' = ' + val(kind, p); }
  function whyConv(a, b, p) {
    var out = 'pH + pOH = 14, and [H⁺] = 10⁻ᵖᴴ, [OH⁻] = 10⁻ᵖᴼᴴ. Here the pH is <b>' + p + '</b> (pOH ' + (14 - p) + ', [H⁺] ' + conc(p) + ', [OH⁻] ' + conc(14 - p) + '), so it is ' + (p < 7 ? 'an acid' : p > 7 ? 'a base' : 'neutral') + '.';
    return out;
  }
  function wrongNums(kind, p, ans) {
    // list of [value, why]
    var o = [], isP = kind === 'pH' || kind === 'pOH', other = 14 - ans;
    o.push([other, 'That is the other one of the pair: pH + pOH = 14. Check which one the question asks for.']);
    o.push([ans + 1, 'Off by one: count the exponent carefully.']); o.push([ans - 1, 'Off by one: count the exponent carefully.']); o.push([ans + 2, 'Each step is a factor of ten. Check the exponent.']); o.push([Math.abs(ans - 7) || 7, 'Use pH + pOH = 14, and the exponent of [H⁺] or [OH⁻] is the pH or pOH.']);
    return o.filter(function (x) { return x[0] >= 0 && x[0] <= 14 && x[0] !== ans; });
  }
  function build(i) {
    for (var t = 0; t < 200; t++) {
      var kinds = ['pH', 'pOH', 'H', 'OH'], gk = pick(kinds), ak = pick(kinds.filter(function (k) { return k !== gk; })), liq = pick(L), card = i > 0 ? pick([null, null, null, 'dilute', 'spill']) : null, from = null, k = 0;
      if (card === 'dilute') { if (liq.p === 7) continue; k = ri(1, 3); var np = liq.p < 7 ? liq.p + k : liq.p - k; if ((liq.p < 7 && np > 7) || (liq.p > 7 && np < 7)) continue; from = liq; liq = { n: liq.n + ' (diluted ' + Math.pow(10, k).toLocaleString('en-US') + '×)', e: liq.e, p: np }; }
      if (card === 'spill') { from = liq; liq = pick(L.filter(function (x) { return x.n !== from.n && x.p !== from.p; })); }
      var p = liq.p, ans = num(ak, p), ansV = fromNum(ak, ans), isP = ak === 'pH' || ak === 'pOH', c = [{ v: ansV, w: '', n: ans }], seen = {}; seen[ansV] = 1;
      wrongNums(ak, p, ans).forEach(function (x) { var v = fromNum(ak, x[0]); if (!seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1], n: x[0] }); } });
      if (c.length < 5) continue;
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), liq: liq, from: from, card: card, k: k, gk: gk, ak: ak, p: p, ans: ansV, opts: c.sort(function (a, b) { return a.n - b.n; }), cls: cls(p) };
    }
    return null;
  }
  function clue(r) { return clueTxt(r.gk, r.card === 'dilute' && r.from ? r.from.p : r.p); }
  function why(r) { return whyConv(null, null, r.p) + (r.card === 'dilute' ? ' Pouring in water moved the pH ' + r.k + ' step' + (r.k > 1 ? 's' : '') + ' toward 7 (each tenfold dilution is one step).' : ''); }

  function qConv() { var r = build(0); if (!r) return null; var o = r.opts.filter(function (x) { return x.v !== r.ans; });
    return item('A solution has <b>' + clue(r) + '</b>. What is its <b>' + KIND[r.ak] + '</b>?', [r.ans].concat(o.map(function (x) { return x.v; })), [''].concat(o.map(function (x) { return x.w; })), whyConv(null, null, r.p)); }
  function qTimes() { var a = ri(1, 6), d = ri(1, 4), b = a + d, ans = Math.pow(10, d).toLocaleString('en-US'); return item('How many times MORE acidic is a solution with pH <b>' + a + '</b> than one with pH <b>' + b + '</b>?', [ans + ' times', (d).toLocaleString() + ' times', (d * 10).toLocaleString() + ' times', Math.pow(10, d + 1).toLocaleString('en-US') + ' times'], ['', 'Each step on the pH scale is a factor of 10, not 1.', 'Each step is a factor of 10: multiply tens, do not multiply by 10 once.', 'Count the steps carefully: ' + d + ' steps of ten.'], 'The pH differs by ' + d + ', and each pH step is a factor of ten: 10<sup>' + d + '</sup> = <b>' + ans + '</b> times.'); }
  function qDil() { var l = pick(L.filter(function (x) { return x.p < 6 })), k = ri(1, 7 - l.p - 1 > 0 ? 7 - l.p - 1 : 1), np = l.p + k; if (np > 7) return null; return item('A solution with pH <b>' + l.p + '</b> is diluted <b>' + Math.pow(10, k).toLocaleString('en-US') + '×</b> with water. What is the new pH?', [String(np), String(l.p - k), String(l.p), String(np + 2)].filter(function (x, i, a) { return a.indexOf(x) === i; }), ['', 'Water makes an acid LESS acidic, so the pH goes UP toward 7.', 'Diluting does change the pH.', 'Each tenfold is one step.'].slice(0, 4), 'Each tenfold dilution moves the pH one step toward 7: ' + l.p + ' + ' + k + ' = <b>' + np + '</b>.'); }
  function qName() { var l = pick(L.filter(function (x) { return x.p !== 7; })), a = cls(l.p); return item('Is <b>' + l.n + '</b> (pH about ' + l.p + ') an acid or a base?', [a === 'acid' ? 'An acid' : 'A base', a === 'acid' ? 'A base' : 'An acid', 'Neutral', 'Both'], ['', 'Below 7 is an acid, above 7 is a base.', 'Neutral is exactly 7.', 'Pick one side of 7.'], 'pH below 7 is acidic and above 7 is basic. ' + l.n + ' is about pH ' + l.p + ': <b>' + a + '</b>.'); }
  var FACTS = [['What is the pH of a neutral solution at 25 °C?', ['7', '0', '14', '1'], 'pH 7 means [H⁺] = [OH⁻] = 1×10⁻⁷ M.'], ['What does pH + pOH equal at 25 °C?', ['14', '7', '1', '10'], 'pH + pOH = 14 is the same as Kw = 1×10⁻¹⁴.'], ['A change of ONE on the pH scale is a change of…', ['a factor of ten', 'a factor of two', 'one unit of concentration', 'a factor of one hundred'], 'The pH scale is logarithmic: each step is ten times.'],
    ['Which is more acidic: pH 2 or pH 5?', ['pH 2', 'pH 5', 'They are the same', 'Neither is acidic'], 'The lower the pH, the more acidic.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about the pH scale.', 'Think about the pH scale.', 'Think about the pH scale.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qConv, qConv, qConv, qTimes, qDil, qName, fact].forEach(function (m) { var x = null; for (var t = 0; t < 12 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_PHSLIDE = function (api) {
    var TEAMS = api.TEAMS;
    function card(r) { return '<div class="cpcard2">🛝 Mystery liquid: <b>' + r.liq.e + ' ' + r.liq.n + '</b>. Clue: <b>' + clue(r) + '</b>. What is its <b>' + KIND[r.ak] + '</b>, and is it an acid, a base, or neutral?</div>' + (r.card === 'dilute' && r.from ? '<div class="cpsm" style="text-align:center;margin:4px 0">💧 Dilution card: water was poured into <b>' + r.from.n + '</b>. Answer for the DILUTED liquid. Each tenfold dilution moves the pH one step toward 7.</div>' : r.card === 'spill' && r.from ? '<div class="cpsm" style="text-align:center;margin:4px 0">🌀 Spill card: the beaker of ' + r.from.e + ' ' + r.from.n + ' spilled, and a new liquid took its place. Answer for the new one.</div>' : ''); }
    function slide(r, show) {
      var still = api.calm(), W = 560, X0 = 20, s = '<svg viewBox="0 0 600 230" role="img" aria-label="The pH slide from 0 to 14" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      function X(p) { return X0 + W * p / 14; } function Y(p) { return 20 + 130 * Math.pow(p / 14, 1.5); }
      var cols = ['#ef4444', '#f97316', '#facc15', '#a3e635', '#22c55e', '#10b981', '#06b6d4', '#22d3ee', '#38bdf8', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#c026d3', '#9333ea'];
      for (var p = 0; p < 14; p++) s += '<line x1="' + X(p) + '" y1="' + Y(p) + '" x2="' + X(p + 1) + '" y2="' + Y(p + 1) + '" stroke="' + cols[p] + '" stroke-width="12" stroke-linecap="round"/>';
      for (var q = 0; q <= 14; q++) s += '<text x="' + X(q) + '" y="' + (Y(q) + 28) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#e2e8f0">' + q + '</text>';
      s += '<text x="30" y="14" font-size="13" fill="#fca5a5">more acidic</text><text x="590" y="214" text-anchor="end" font-size="13" fill="#c4b5fd">more basic</text><text x="' + X(7) + '" y="' + (Y(7) - 14) + '" text-anchor="middle" font-size="12" fill="#a4aaca">7 neutral</text>';
      if (show) {
        var xs = [], ys = []; for (var u = 0; u <= r.p * 10; u++) { xs.push(X(u / 10)); ys.push(Y(u / 10) - 14); }
        s += '<g>' + (still ? '<text x="' + X(r.p) + '" y="' + (Y(r.p) - 12) + '" text-anchor="middle" font-size="30">' + r.liq.e + '</text>' : '<text font-size="30" text-anchor="middle"><animateMotion path="M' + xs.map(function (x, i) { return x.toFixed(1) + ' ' + ys[i].toFixed(1); }).join(' L') + '" dur="2.2s" begin=".2s" fill="freeze"/>' + r.liq.e + '</text>') + '</g>';
        s += '<text x="300" y="196" text-anchor="middle" font-size="15" font-weight="800" fill="#fde047">pH ' + r.p + ': ' + (r.p === 7 ? 'neutral, like pure water' : (Math.pow(10, Math.abs(r.p - 7))).toLocaleString('en-US') + '× more ' + (r.p < 7 ? 'acidic' : 'basic') + ' than pure water') + '</text>';
      } else s += '<text x="300" y="196" text-anchor="middle" font-size="14" fill="#a4aaca">Where on the slide does ' + r.liq.e + ' ride to?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.pz, res = (G.pz || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + KIND[r.ak] + ' = <b>' + r.ans + '</b>. ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.v + (o.okQ ? ' ✅' : ' ❌') + ', ' + o.c + (o.okC ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { phslide: {
      title: 'pH Slide', icon: '🛝', rounds: 8, secs: 75,
      qfrom: 'Questions: Unit 11 (pH, pOH, [H⁺], [OH⁻], acid or base, dilution), fresh every game.',
      blurb: 'Ride a liquid down the pH slide. Use one clue to find its pH, pOH, [H⁺], or [OH⁻].',
      soloNote: 'pH + pOH = 14. The exponent of [H⁺] is the pH.',
      how: ['Every round: a mystery liquid and ONE clue (its pH, pOH, [H⁺], or [OH⁻]). Vote the quantity asked for and whether it is an acid, a base, or neutral. pH + pOH = 14.', 'Right quantity pays 70, right acid/base/neutral pays 20, plus up to 20 for right answers.',
        '💧 A dilution card pours water into the beaker: the pH moves toward 7, one step for every tenfold dilution. 🌀 A spill card swaps the liquid for a new one.'],
      solo: ['Every round: a mystery liquid and ONE clue (its pH, pOH, [H⁺], or [OH⁻]). Pick the quantity asked for and whether it is an acid, a base, or neutral. pH + pOH = 14.', 'Quantity right = 70, acid/base right = 20, plus 20 for a right answer.', '💧 Dilution: pH moves toward 7. 🌀 Spill: a new liquid.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.pz = r; },
      rows: function (q) { var r = q.pz; return r ? [{ key: 'q', title: '🛝 What is the ' + KIND[r.ak] + '?', def: r.opts[2].v, opts: r.opts.map(function (x) { return [x.v, x.v]; }) }, { key: 'c', title: '🧪 Acid, base, or neutral?', def: 'acid', opts: [['acid', 'Acid'], ['base', 'Base'], ['neutral', 'Neutral']] }] : []; },
      pubx: function (q, it) { var r = it.pz; q.pz = { liq: r.liq, from: r.from ? { n: r.from.n, e: r.from.e, p: r.from.p } : null, card: r.card, gk: r.gk, ak: r.ak, p: r.gk === 'pH' ? r.p : r.p, opts: r.opts.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.pz ? card(q.pz) : ''; },
      score: function (G, it, st) {
        var r = it.pz; G.pz = G.pz || {};
        if (!G.pz[r.id]) G.pz[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var v = String(api.vote(s, 'q', r.opts[2].v)), c = String(api.vote(s, 'c', 'acid')), okQ = v === r.ans, okC = c === r.cls;
          return { v: v, c: c, okQ: okQ, okC: okC, pts: (okQ ? 70 : 0) + (okC ? 20 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.pz[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.okQ ? ' ✅' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.pz, show = ph === 'show'; return card(r) + slide(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
