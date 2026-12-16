/* 🧫 Neutralization Mixer (2026-12-16): idea 4 on dev/chem-game-ideas-2026-12-16c.html, a Unit 11 acid-base game for the class pack + solo.
   - Every round: an acid beaker and a base beaker (with molarity and mL). Teams vote the SALT that forms (water forms too) and whether the mix is ACIDIC, NEUTRAL, or BASIC (count the H⁺ and the OH⁻, and the extra one is what is left).
   - Reveal: the H⁺ and OH⁻ dots pair up and vanish (making water), the leftovers stay, and a universal-indicator color shows the result.
   - Scoring: salt 40, acidic / neutral / basic 40, plus up to 20 for answers.
   - Chance: 💧 an extra-drops card: the beakers are exactly balanced, then a few extra drops of one are added: which way does it tip? 🍾 a mystery-bottle card: a bottle is labeled only by its pH: vote whether it is a strong acid, weak acid, strong base, or weak base, and acidic or basic (40 / 40 / 20).
     Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var ACIDS = [['HCl', 1, 'Cl', 1, 'hydrochloric acid'], ['HNO₃', 1, 'NO₃', 1, 'nitric acid', 1], ['HBr', 1, 'Br', 1, 'hydrobromic acid'], ['H₂SO₄', 2, 'SO₄', 2, 'sulfuric acid', 1]], BASES = [['NaOH', 1, 'Na', 1, 'sodium hydroxide'], ['KOH', 1, 'K', 1, 'potassium hydroxide'], ['Ca(OH)₂', 2, 'Ca', 2, 'calcium hydroxide']];
  var SUB = ['', '', '₂', '₃', '₄'];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '11' } : null; }
  function g(x) { return String(Math.round(x * 100) / 100); }
  function salt(cat, cc, an, ac) { var d = gcd(cc, ac), nc = ac / d, na = cc / d, poly = /[₃₄]/.test(an) || an === 'SO₄'; return cat + SUB[nc] + (na > 1 && poly ? '(' + an + ')' + SUB[na] : an + SUB[na]); }
  function build(i, force) {
    var card = force === undefined ? (i > 0 ? pick([null, null, 'drops', 'bottle']) : null) : force;
    for (var t = 0; t < 400; t++) {
      var ac = pick(ACIDS), bs = pick(BASES), Ma = pick([0.1, 0.2, 0.25, 0.5, 1]), Va = pick([10, 20, 25, 40, 50]), Mb = pick([0.1, 0.2, 0.25, 0.5, 1]), nH = Ma * Va * ac[1], Vb, drop = null;
      if (card === 'bottle') {
        var kind = pick([['strong acid', 1, 'acidic'], ['weak acid', 3, 'acidic'], ['strong base', 13, 'basic'], ['weak base', 11, 'basic']]);
        return { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card, kind: kind[0], ph: kind[1], side: kind[2], o: shuffle(['strong acid', 'weak acid', 'strong base', 'weak base']), ans1: kind[0], ans2: kind[2], ac: ac, bs: bs };
      }
      if (card === 'drops') { Vb = nH / (Mb * bs[1]); if (Vb < 5 || Vb > 80 || Math.abs(Vb - Math.round(Vb)) > 1e-9) continue; drop = pick(['acid', 'base']); }
      else { var eq = Math.random() < 0.3; Vb = eq ? nH / (Mb * bs[1]) : pick([10, 20, 25, 40, 50]); if (eq && (Vb < 5 || Vb > 80 || Math.abs(Vb - Math.round(Vb)) > 1e-9)) continue; }
      var nOH = Mb * Vb * bs[1], res = drop ? (drop === 'acid' ? 'acidic' : 'basic') : Math.abs(nH - nOH) < 1e-9 ? 'neutral' : nH > nOH ? 'acidic' : 'basic', sa = salt(bs[2], bs[3], ac[2], ac[3]);
      var wrongs = [[salt(pick(BASES.filter(function (x) { return x !== bs; }))[2], 1, ac[2], ac[3]), 'That has the wrong metal. The salt’s metal comes from the BASE (' + bs[0] + ' gives ' + bs[2] + ').'], [salt(bs[2], bs[3], pick(ACIDS.filter(function (x) { return x !== ac; }))[2], 1), 'That has the wrong negative ion. It comes from the ACID (' + ac[0] + ' gives ' + ac[2] + ').'], [bs[2] + ac[2], 'The charges must balance: criss-cross them. ' + bs[2] + ' has ' + bs[3] + '+ and ' + ac[2] + ' has ' + ac[3] + '−.'], [ac[2] + SUB[bs[3]] + bs[2] + SUB[ac[3]], 'The metal (positive ion) is written first.'], [bs[2] + SUB[ac[3] === 1 ? 2 : ac[3]] + ac[2] + SUB[bs[3] === 1 ? 2 : bs[3]], 'Check the criss-cross: the charge of one ion becomes the subscript of the other.'], [bs[2] + 'OH', 'That is a base, not the salt. The OH⁻ joined H⁺ to make water.']], o = [sa], seen = {}; seen[sa] = 1;
      wrongs.forEach(function (x) { if (!seen[x[0]] && o.length < 5) { seen[x[0]] = 1; o.push(x[0]); } });
      if (o.length < 5) continue; var ws = {}; wrongs.forEach(function (x) { ws[x[0]] = x[1]; });
      return { id: i + '-' + Math.random().toString(36).slice(2, 7), card: card, ac: ac, bs: bs, Ma: Ma, Va: Va, Mb: Mb, Vb: Vb, nH: nH, nOH: nOH, drop: drop, res: res, salt: sa, opts: shuffle(o.slice(1).concat([sa])).slice(), ws: ws, ans1: sa, ans2: res, o: shuffle(o) };
    }
    return null;
  }
  function txt(r) { if (r.card === 'bottle') return 'A bottle has only a label: <b>pH ' + r.ph + '</b>. What kind of solution is it, and is it acidic or basic?'; return 'Mix <b>' + g(r.Va) + ' mL of ' + g(r.Ma) + ' M ' + r.ac[0] + '</b> with <b>' + g(r.Vb) + ' mL of ' + g(r.Mb) + ' M ' + r.bs[0] + '</b>' + (r.drop ? ', exactly balanced, then add a few extra drops of the ' + r.drop : '') + '. What salt forms, and is the mixture acidic, neutral, or basic?'; }
  function why(r) { if (r.card === 'bottle') return 'pH ' + r.ph + ' is ' + (r.side === 'acidic' ? 'below 7, so it is <b>acidic</b>' : 'above 7, so it is <b>basic</b>') + '. ' + (r.ph === 1 || r.ph === 13 ? 'It is very far from 7, which means it is fully ionized: a <b>' + r.kind + '</b>.' : 'It is only a little away from 7, so it is only partly ionized: a <b>' + r.kind + '</b>.'); var hs = 'H⁺: ' + g(r.Ma) + ' × ' + g(r.Va) + (r.ac[1] === 2 ? ' × 2' : '') + ' = ' + g(r.nH) + ' mmol. OH⁻: ' + g(r.Mb) + ' × ' + g(r.Vb) + (r.bs[1] === 2 ? ' × 2' : '') + ' = ' + g(r.nOH) + ' mmol. '; return 'Salt: the metal from ' + r.bs[0] + ' (' + r.bs[2] + ') and the negative ion from ' + r.ac[0] + ' (' + r.ac[2] + '), balanced: <b>' + r.salt + '</b>, plus water. ' + (r.drop ? 'The beakers are exactly balanced, so the extra drops of ' + r.drop + ' tip it: <b>' + r.res + '</b>.' : hs + (r.res === 'neutral' ? 'Equal, so <b>neutral</b>.' : 'The extra ' + (r.res === 'acidic' ? 'H⁺' : 'OH⁻') + ' is left over: <b>' + r.res + '</b>.')); }
  function qSalt() { var r = build(5, null); if (!r) return null; var wr = r.o.filter(function (x) { return x !== r.ans1; }); return item('What salt forms when <b>' + r.ac[0] + '</b> (' + r.ac[4] + ') is neutralized by <b>' + r.bs[0] + '</b>?', [r.ans1].concat(wr.slice(0, 3)), [''].concat(wr.slice(0, 3).map(function (x) { return r.ws[x] || 'Check the ions.'; })), why(r)); }
  function qRes() { var r = build(5, null); if (!r) return null; return item(txt(r).replace(/What salt forms, and is the mixture/, 'Is the mixture').replace('Is the mixture acidic, neutral, or basic?', 'Is the mixture acidic, neutral, or basic?'), [r.res.charAt(0).toUpperCase() + r.res.slice(1)].concat(['Acidic', 'Neutral', 'Basic'].filter(function (x) { return x.toLowerCase() !== r.res; })).concat(['Cannot tell']), ['', 'Count the moles of H⁺ and OH⁻. The one with MORE is left over.', 'Count the moles of H⁺ and OH⁻. The one with MORE is left over.', 'You can count them.'], why(r)); }
  function qBottle() { var r = build(5, 'bottle'); if (!r) return null; var c = [r.kind].concat(['strong acid', 'weak acid', 'strong base', 'weak base'].filter(function (x) { return x !== r.kind; })); return item(txt(r).replace(', and is it acidic or basic?', '?'), c, ['', 'Check which side of 7 it is on, and how far away.', 'Check which side of 7 it is on, and how far away.', 'Check which side of 7 it is on, and how far away.'], why(r)); }
  var FACTS = [['What do an acid and a base make when they neutralize each other?', ['a salt and water', 'a gas and a metal', 'two acids', 'only water'], 'Acid + base → salt + water.'], ['Where does the metal in the salt come from?', ['the base', 'the acid', 'the water', 'the indicator'], 'The base gives the positive ion.'], ['A pH of 13 is…', ['a strong base', 'a weak base', 'a strong acid', 'neutral'], 'Far above 7: strongly basic.'], ['If you add more H⁺ than OH⁻, the mixture is…', ['acidic', 'basic', 'neutral', 'pure water'], 'The extra H⁺ is left over.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about acid, base, and what is left over.', 'Think about acid, base, and what is left over.', 'Think about acid, base, and what is left over.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qSalt, qSalt, qRes, qRes, qBottle, fact].forEach(function (m) { var x = null; for (var t = 0; t < 14 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_NEUT = function (api) {
    var TEAMS = api.TEAMS, COL = { acidic: '#ef4444', neutral: '#22c55e', basic: '#6366f1' };
    function card(r) { return '<div class="cpcard2">🧫 ' + txt(r) + '</div>' + (r.card === 'drops' ? '<div class="cpsm" style="text-align:center;margin:4px 0">💧 Extra-drops card: the beakers are exactly balanced before the drops.</div>' : r.card === 'bottle' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🍾 Mystery-bottle card: vote the kind of solution and acidic or basic.</div>' : ''); }
    function scene(r, show) {
      var still = api.calm(), s = '<svg viewBox="0 0 600 220" role="img" aria-label="Acid and base beakers and the mixed result" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      if (r.card === 'bottle') { s += '<rect x="250" y="40" width="100" height="150" rx="14" fill="' + (show ? COL[r.side] : '#334155') + '" opacity=".85"/><rect x="278" y="14" width="44" height="30" rx="6" fill="#cbd5e1"/><rect x="262" y="90" width="76" height="50" rx="4" fill="#f8fafc"/><text x="300" y="124" text-anchor="middle" font-size="24" font-weight="800" fill="#0f172a">pH ' + r.ph + '</text>'; if (show) s += '<text x="300" y="212" text-anchor="middle" font-size="16" font-weight="800" fill="#fde047">' + r.kind + ' (' + r.side + ')</text>'; return s + '</svg>'; }
      var sc = Math.max(r.nH, r.nOH) > 40 ? 40 / Math.max(r.nH, r.nOH) : 1, hA = Math.min(40, Math.max(2, Math.round(r.nH * sc))), hB = Math.min(40, Math.max(2, Math.round(r.nOH * sc))), eq = Math.min(hA, hB);
      function dots(n, x0, y0, col, from) { var o = ''; for (var k = 0; k < n; k++) { var gone = show && k < from; o += '<circle cx="' + (x0 + (k % 8) * 14) + '" cy="' + (y0 + Math.floor(k / 8) * 14) + '" r="5" fill="' + (gone ? '#475569' : col) + '"/>'; } return o; }
      s += '<rect x="30" y="50" width="130" height="130" rx="10" fill="#1b2140" stroke="#ef4444" stroke-width="3"/><text x="95" y="40" text-anchor="middle" font-size="13" fill="#fca5a5">' + r.ac[0] + ' (H⁺)</text>' + dots(hA, 44, 70, '#f87171', show ? eq : 0);
      s += '<rect x="440" y="50" width="130" height="130" rx="10" fill="#1b2140" stroke="#6366f1" stroke-width="3"/><text x="505" y="40" text-anchor="middle" font-size="13" fill="#a5b4fc">' + r.bs[0] + ' (OH⁻)</text>' + dots(hB, 454, 70, '#818cf8', show ? eq : 0);
      s += '<text x="300" y="30" text-anchor="middle" font-size="22">➕</text><path d="M230 60 L250 180 H350 L370 60 Z" fill="' + (show ? COL[r.res] : '#334155') + '" opacity=".8" stroke="#cbd5e1" stroke-width="3"/>';
      if (show) { var left = Math.abs(hA - hB); s += '<text x="300" y="200" text-anchor="middle" font-size="14" font-weight="800" fill="#fde047">' + (left ? left + ' ' + (hA > hB ? 'H⁺' : 'OH⁻') + ' dots left: ' + r.res : 'all paired up: neutral') + '</text><text x="300" y="130" text-anchor="middle" font-size="18" font-weight="800" fill="#0f172a">' + r.salt + '</text>'; } else s += '<text x="300" y="130" text-anchor="middle" font-size="40" fill="#cbd5e1">?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.nm, res = (G.nm || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.a + (o.ok1 ? ' ✅' : ' ❌') + ', ' + o.b + (o.ok2 ? ' ✅' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { neut: {
      title: 'Neutralization Mixer', icon: '🧫', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 11 (neutralization, salts, strong and weak acids and bases), fresh every game.',
      blurb: 'Pour an acid into a base. Name the salt it makes and decide whether the mix is acidic, neutral, or basic.',
      soloNote: 'Acid + base → salt + water. Count the H⁺ and the OH⁻: the extra one is what is left.',
      how: ['Every round: an acid beaker and a base beaker. Vote the SALT that forms (the metal from the base, the negative ion from the acid) and whether the mixture is ACIDIC, NEUTRAL, or BASIC. Count the moles of H⁺ and OH⁻.', 'Salt 40, acidic / neutral / basic 40, plus up to 20 for right answers.', '💧 An extra-drops card: the beakers are balanced, then a few drops tip it. 🍾 A mystery-bottle card: a bottle shows only its pH, so vote strong or weak, acid or base (40 / 40 / 20).'],
      solo: ['Every round: an acid beaker and a base beaker. Pick the SALT that forms and whether the mixture is ACIDIC, NEUTRAL, or BASIC.', 'Salt 40, result 40, plus 20 for a right answer.', '💧 Extra drops tip a balanced mix. 🍾 Mystery bottle: strong or weak, acid or base (40 / 40 / 20).'],
      bank: function () { return bank(); },
      deal: function (it, i) { var r = null; for (var t = 0; t < 30 && !r; t++) r = build(i); it.nm = r; },
      rows: function (q) { var r = q.nm; if (!r) return []; if (r.card === 'bottle') return [{ key: 'a', title: '🍾 What kind of solution?', def: r.o[0], opts: r.o.map(function (x) { return [x, x.charAt(0).toUpperCase() + x.slice(1)]; }) }, { key: 'b', title: '🔬 Acidic or basic?', def: 'acidic', opts: [['acidic', 'Acidic'], ['basic', 'Basic']] }];
        return [{ key: 'a', title: '🧂 The salt that forms', def: r.o[0], opts: r.o.map(function (x) { return [x, x]; }) }, { key: 'b', title: '🧫 The mixture is…', def: 'neutral', opts: [['acidic', 'Acidic'], ['neutral', 'Neutral'], ['basic', 'Basic']] }]; },
      pubx: function (q, it) { var r = it.nm; q.nm = { card: r.card, ac: r.ac, bs: r.bs, Ma: r.Ma, Va: r.Va, Mb: r.Mb, Vb: r.Vb, nH: r.nH, nOH: r.nOH, drop: r.drop, ph: r.ph, side: r.side, kind: r.kind, o: r.o, res: 'neutral', salt: '?' }; },
      pad: function (q) { return q.nm ? card(q.nm) : ''; },
      score: function (G, it, st) {
        var r = it.nm; G.nm = G.nm || {};
        if (!G.nm[r.id]) G.nm[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var a = String(api.vote(s, 'a', r.o[0])), b = String(api.vote(s, 'b', r.card === 'bottle' ? 'acidic' : 'neutral')), ok1 = a === r.ans1, ok2 = b === r.ans2;
          return { a: a, b: b, ok1: ok1, ok2: ok2, pts: (ok1 ? 40 : 0) + (ok2 ? 40 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.nm[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.ok1 && o.ok2 ? ' ✅' : o.ok1 || o.ok2 ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.nm, show = ph === 'show'; return card(r) + scene(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
