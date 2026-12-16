/* ⚖️ Balance Beam (2026-12-15): idea 1 on dev/chem-game-ideas-2026-12-15.html, a Unit 8 equation-balancing game for the class pack + solo.
   - Every round: an unbalanced equation from Balance It! Teams vote a coefficient for EACH formula, plus 🔒 lock or 🔓 safe.
   - Reveal: each team's seesaw tips by its atom count (left vs right). Level beam = balanced. Right answer is shown atom by atom.
   - Scoring: 15 per right coefficient, +40 for a level beam, plus up to 20 for answers. 🔒 Locked: a level beam pays double, anything else −20.
   - Chance: 🌬️ a wobble card on some rounds, which can knock a locked, level beam off (1 in 4), unless the team is 75%+ right (steady hands).
   - Answers matter: under half right = the lock is not allowed (the beam sticks). Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var C = window.Chem, KEEP = 4;
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sub(f) { return f.replace(/(\d+)/g, '<sub>$1</sub>'); }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '8' } : null; }

  // atom counts of a formula such as Al2(SO4)3
  function atoms(f) {
    var i = 0;
    function grp() { var out = {}; while (i < f.length && f[i] !== ')') { if (f[i] === '(') { i++; var g = grp(); i++; var n = num(); for (var k in g) out[k] = (out[k] || 0) + g[k] * n; } else { var m = f.slice(i).match(/^[A-Z][a-z]?/); if (!m) { i++; continue; } i += m[0].length; var c = num(); out[m[0]] = (out[m[0]] || 0) + c; } } return out; }
    function num() { var m = f.slice(i).match(/^\d+/); if (m) { i += m[0].length; return +m[0]; } return 1; }
    return grp();
  }
  function side(fs, co) { var t = {}; fs.forEach(function (f, k) { var a = atoms(f); for (var e in a) t[e] = (t[e] || 0) + a[e] * co[k]; }); return t; }
  function tot(o) { var n = 0; for (var e in o) n += o[e]; return n; }
  function same(a, b) { var ks = Object.keys(a).concat(Object.keys(b)); return ks.every(function (k) { return (a[k] || 0) === (b[k] || 0); }); }
  function solve(L, R) {
    var n = L.length + R.length, co = [], best = null;
    (function go(k) { if (best) return; if (k === n) { var l = side(L, co.slice(0, L.length)), r = side(R, co.slice(L.length)); if (same(l, r)) best = co.slice(); return; } for (var v = 1; v <= 9 && !best; v++) { co[k] = v; go(k + 1); } })(0);
    return best;
  }
  function eqs() {
    var out = [];
    (C.BAL_LEVELS || []).forEach(function (lv) { lv.eqs.forEach(function (e) { var p = e.split('->'), L = p[0].split('+').map(function (s) { return s.trim(); }), R = p[1].split('+').map(function (s) { return s.trim(); }); if (L.length + R.length <= KEEP + 1) out.push({ L: L, R: R, lv: lv.id }); }); });
    return out;
  }
  var POOL = null;
  function round(i) {
    if (!POOL) POOL = eqs().map(function (e) { e.co = solve(e.L, e.R); return e; }).filter(function (e) { return e.co; });
    var ok = POOL.filter(function (e) { return i < 3 ? ['syn', 'dec', 'sr'].indexOf(e.lv) >= 0 : i < 6 ? ['sr', 'dr', 'com'].indexOf(e.lv) >= 0 : ['dr', 'com', 'hard'].indexOf(e.lv) >= 0; });
    var e = pick(ok.length ? ok : POOL), co = e.co, opts = co.map(function (r) {
      var c = [r], alt = shuffle([r + 1, r - 1, r * 2, 1, r + 2, 2, 3, 4, 5].filter(function (x) { return x >= 1 && x <= 12; }));
      alt.forEach(function (x) { if (c.length < 4 && c.indexOf(x) < 0) c.push(x); }); return c.sort(function (a, b) { return a - b; });
    });
    return { id: i + '-' + Math.random().toString(36).slice(2, 7), L: e.L, R: e.R, co: co, opts: opts, wobble: Math.random() < 0.3, lv: e.lv };
  }
  function eqHtml(L, R, co) { function t(fs, off) { return fs.map(function (f, k) { var c = co ? co[off + k] : '?'; return (c === 1 ? '' : '<b style="color:#fde047">' + c + '</b> ') + sub(f); }).join(' + '); } return t(L, 0) + ' → ' + t(R, L.length); }

  // ---------- Unit 8 questions ----------
  var TYPES = { syn: 'synthesis', dec: 'decomposition', sr: 'single replacement', dr: 'double replacement', com: 'combustion' };
  function qCount() { var f = pick(['Al2(SO4)3', 'Ca(OH)2', 'Mg(NO3)2', 'Fe2(CO3)3', 'Ca3(PO4)2', '(NH4)2SO4']), n = pick([2, 3, 4]), a = atoms(f), el = pick(Object.keys(a)), r = a[el] * n;
    return item('How many <b>' + el + '</b> atoms are in <b>' + n + ' ' + sub(f) + '</b>?', [String(r), String(a[el]), String(n), String(r + n)],
      ['', 'That is the subscript only. Multiply by the coefficient in front, too.', 'That is the coefficient only. Multiply by the subscript.', 'Multiply, don’t add: coefficient × subscript.'],
      'The coefficient multiplies the whole formula: ' + n + ' × ' + a[el] + ' = <b>' + r + '</b> ' + el + ' atoms.'); }
  function qType() { var lv = pick(['syn', 'dec', 'sr', 'dr', 'com']), pool = (C.BAL_LEVELS || []).filter(function (l) { return l.id === lv; })[0]; if (!pool) return null; var e = pick(pool.eqs).replace('->', '→').replace(/(\d+)/g, '<sub>$1</sub>');
    var o = Object.keys(TYPES).filter(function (k) { return k !== lv; }); o = shuffle(o).slice(0, 3);
    return item('<b>' + e + '</b>. What type of reaction is this?', [TYPES[lv]].concat(o.map(function (k) { return TYPES[k]; })), ['', 'Look at what happens to the reactants and products.', 'Look at what happens to the reactants and products.', 'Look at what happens to the reactants and products.'],
      pool.blurb.replace(/<[^>]+>/g, '') + ' So it is <b>' + TYPES[lv] + '</b>.'); }
  function qWhich() { var e = pick(POOL || (POOL = eqs().map(function (x) { x.co = solve(x.L, x.R); return x; }).filter(function (x) { return x.co; }))), co = e.co, bad = [];
    for (var t = 0; t < 12 && bad.length < 3; t++) { var c = co.slice(), k = Math.floor(Math.random() * c.length); c[k] = Math.max(1, c[k] + pick([-1, 1, 2])); var s = eqHtml(e.L, e.R, c); if (c[k] !== co[k] && bad.indexOf(s) < 0 && s !== eqHtml(e.L, e.R, co)) bad.push(s); }
    return bad.length < 3 ? null : item('Which equation is <b>balanced</b>?', [eqHtml(e.L, e.R, co)].concat(bad), ['', 'Count each atom on both sides: one element does not match.', 'Count each atom on both sides: one element does not match.', 'Count each atom on both sides: one element does not match.'],
      'Every element has the same count on both sides: <b>' + eqHtml(e.L, e.R, co) + '</b>.'); }
  var FACTS = [['Which can you change to balance an equation?', ['The coefficients (the big numbers in front)', 'The subscripts inside a formula', 'The chemical symbols', 'Nothing'], 'Changing a subscript makes a different substance (H₂O₂ is not water). Only coefficients are free to change.'],
    ['Why must a chemical equation be balanced?', ['Atoms are never created or destroyed (conservation of mass)', 'It looks neater', 'Reactions run faster', 'Coefficients must be even'], 'The same atoms that go in must come out, rearranged.'],
    ['In 2 H₂ + O₂ → 2 H₂O, what do the coefficients tell you?', ['The ratio of particles: 2 H₂ to 1 O₂ to 2 H₂O', 'The mass of each', 'How many atoms are in each molecule', 'The charge'], 'Coefficients count whole formulas (particles), and become the mole ratio later.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about conservation of mass.', 'Think about conservation of mass.', 'Think about conservation of mass.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 6; k++) [qCount, qCount, qType, qType, qWhich, qWhich, fact].forEach(function (m) { var x = null; for (var t = 0; t < 8 && !x; t++) { try { x = m(); } catch (er) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_BEAM = function (api) {
    var TEAMS = api.TEAMS;
    function rowsOf(R) { return R.L.concat(R.R).map(function (f, i) { return { key: 's' + i, title: '⚖️ Coefficient for ' + sub(f), def: '1', opts: R.opts[i].map(function (v) { return [String(v), String(v)]; }) }; }).concat([{ key: 'lock', title: '🔒 Lock it in?', def: 'n', opts: [['n', '🔓 Play it safe'], ['y', '🔒 Lock it in (level = ×2, off = −20)']] }]); }
    function pic(G, it, ph) {
      var R = it.bl, show = ph === 'show', still = api.calm(), res = show ? (G.bl || {})[R.id] || [] : [], n = G.score.length, cols = Math.min(n, 4), rows = Math.ceil(n / cols), CW = 600 / cols, CH = 130;
      var s = '<svg viewBox="0 0 600 ' + (rows * CH + 8) + '" role="img" aria-label="Each team’s balance beam" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      for (var t = 0; t < n; t++) {
        var cx = (t % cols) * CW + CW / 2, cy = Math.floor(t / cols) * CH, r = res[t], ang = 0, tl = '?', tr = '?', note = '';
        if (r && !r.none) { tl = r.l; tr = r.r; ang = Math.max(-16, Math.min(16, (r.l - r.r) * 3)); if (!ang && !r.level) ang = 4; note = r.level ? '✅ level' : '⚠️ ' + (r.l === r.r ? 'atoms differ' : r.l > r.r ? 'left heavy' : 'right heavy'); }
        var pw = Math.min(CW - 20, 150), x1 = -pw / 2, col = TEAMS[t][1];
        s += '<g transform="translate(' + cx + ' ' + (cy + 74) + ')"><text y="-60" text-anchor="middle" font-size="15" font-weight="800" fill="' + col + '">' + (G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]) + '</text>' +
          '<polygon points="0,0 -14,34 14,34" fill="#64748b"/>' +
          '<g' + (show && still ? ' transform="rotate(' + ang + ')"' : '') + '><rect x="' + x1 + '" y="-4" width="' + pw + '" height="8" rx="4" fill="' + (r && !r.none ? (r.level ? '#5eead4' : '#fbbf24') : '#94a3b8') + '"/>' +
          '<text x="' + (x1 + 6) + '" y="-12" font-size="16" font-weight="800" fill="#fff">' + tl + '</text><text x="' + (-x1 - 6) + '" y="-12" text-anchor="end" font-size="16" font-weight="800" fill="#fff">' + tr + '</text>' +
          (show && !still ? '<animateTransform attributeName="transform" type="rotate" from="0" to="' + ang + '" dur="1s" begin="' + (0.3 + t * 0.2).toFixed(1) + 's" fill="freeze"/>' : '') + '</g>' + '<text y="52" text-anchor="middle" font-size="13" fill="#cbd5e1">' + (r && r.none ? 'no answers' : note || 'atoms: left / right') + (r && r.lock ? ' 🔒' : '') + '</text></g>';
      }
      return s + '</svg>';
    }
    function lines(G, it) {
      var R = it.bl, res = (G.bl || {})[R.id] || [];
      var cnt = side(R.L, R.co.slice(0, R.L.length)), el = Object.keys(cnt).map(function (e) { return e + ' ' + cnt[e]; }).join(', ');
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ Balanced: <b>' + eqHtml(R.L, R.R, R.co) + '</b> (each side: ' + el + ')' + (R.wobble ? ' · 🌬️ a wobble card was in play' : '') + '</div>' +
        res.map(function (r, t) { if (!r) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (r.none) return '<div><b>' + who + '</b>: no answers.</div>';
          return '<div><b>' + who + '</b>: ' + eqHtml(R.L, R.R, r.pick) + ' → ' + (r.level ? 'level ✅' : 'not balanced (' + r.right + ' of ' + R.co.length + ' coefficients right)') + (r.lock ? (r.lockOk ? ' · 🔒 locked: ×2!' : r.blocked ? ' · 🔒 lock refused (under half right)' : r.wob ? ' · 🔒 the wobble knocked it off' : ' · 🔒 locked: −20') : '') + ' → <b>' + r.pts + '</b></div>'; }).join('') + '</div>';
    }
    return { beam: {
      title: 'Balance Beam', icon: '⚖️', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 8 (counting atoms, balanced or not, reaction types, why we balance), with fresh numbers every game.',
      blurb: 'Balance each equation. A seesaw tips by the atom count. Level it, then decide whether to lock in for double.',
      soloNote: 'Pick a coefficient for every formula, and decide whether to lock in. A level beam pays double.',
      how: ['Every round: an unbalanced equation. Vote a coefficient (the number in front) for EACH formula.', 'Each team’s seesaw tips by its atom count: left vs right. Level = balanced!',
        'Also vote 🔒 lock or 🔓 safe. Locked and level pays double. Locked and not level costs 20.', '🌬️ A wobble card on some rounds can knock a locked, level beam off (1 time in 4). Steady hands (75%+ right) ignore it.',
        '15 per right coefficient, +40 for a level beam, plus up to 20 for right answers. Under half right: the lock sticks and is refused.'],
      solo: ['Every round: an unbalanced equation. Pick a coefficient for EACH formula.', 'Your seesaw tips by the atom count: left vs right. Level = balanced!', '🔒 Locked and level pays double. Locked and not level costs 20.',
        '15 per right coefficient, +40 for a level beam, plus 20 for a right answer.', '🌬️ A wobble card can knock a locked beam off (1 in 4), unless you got the question right.'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.bl = round(i); },
      rows: function (q) { return q.bl ? rowsOf(q.bl) : []; },
      pubx: function (q, it) { var R = it.bl; q.bl = { L: R.L, R: R.R, opts: R.opts, wobble: R.wobble }; },
      pad: function (q) { var R = q.bl; return R ? '<div class="cpcard2">' + eqHtml(R.L, R.R, null) + '</div>' + (R.wobble ? '<div class="cpsm" style="text-align:center">🌬️ Wobble card this round</div>' : '') : ''; },
      score: function (G, it, st) {
        var R = it.bl; G.bl = G.bl || {};
        if (!G.bl[R.id]) G.bl[R.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 };
          var pick = R.co.map(function (_, i) { return +api.vote(s, 's' + i, '1') || 1; }), right = pick.filter(function (v, i) { return v === R.co[i]; }).length;
          var l = tot(side(R.L, pick.slice(0, R.L.length))), r = tot(side(R.R, pick.slice(R.L.length))), level = same(side(R.L, pick.slice(0, R.L.length)), side(R.R, pick.slice(R.L.length))), pts = right * 15 + (level ? 40 : 0) + Math.round(20 * s.mult);
          var lock = api.vote(s, 'lock', 'n') === 'y', blocked = lock && s.mult < 0.5 - 1e-9, o = { pick: pick, right: right, l: l, r: r, level: level, lock: lock && !blocked, blocked: blocked };
          if (lock && !blocked) { if (level) { if (R.wobble && s.mult < 0.75 - 1e-9 && Math.random() < 0.25) o.wob = 1; else { pts *= 2; o.lockOk = 1; } } else pts = Math.max(0, pts - 20); if (o.wob) pts = Math.max(0, pts - 20); }
          o.pts = pts; return o;
        });
        var res = G.bl[R.id];
        return { pts: res.map(function (r) { return r.pts; }), note: res.map(function (r, t) { return r.none ? '' : api.teamChip(t) + (r.level ? ' ✅ level' : ' ⚠️ off'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var R = it.bl; return '<div class="cpcard2">' + eqHtml(R.L, R.R, null) + '</div>' + (R.wobble ? '<div class="cpsm" style="text-align:center">🌬️ Wobble card this round</div>' : '') + pic(G, it, ph) + (ph === 'show' ? lines(G, it) : '<div class="cpsm" style="text-align:center;margin-top:6px">Vote a coefficient for each formula, then lock or play it safe.</div>'); }
    } };
  };
  window.CHEM_BEAM._solve = solve; window.CHEM_BEAM._atoms = atoms;
})();
