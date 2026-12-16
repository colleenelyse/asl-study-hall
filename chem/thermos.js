/* 🥤 Thermos Showdown (2026-12-16): idea 1 on dev/chem-game-ideas-2026-12-16.html, a Unit 2 calorimetry game for the class pack + solo.
   - Every round: two things are mixed in a cup (hot water into cold water, or a hot metal block into water). Heat lost by the hot one equals heat gained by the cold one.
     Teams vote the FINAL temperature. A thermometer for each cup slides to the answer.
   - Scoring: right = 80, the answer next to it = 30, plus up to 20 for answers.
   - Chance: 🔎 a mystery-material card names the metal but hides its specific heat (read it from the table on the page).
     🕳️ a leaky-lid card: after mixing, the cup loses a few degrees to the room (subtract it at the end). Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var MET = [['aluminum', 0.215], ['iron', 0.108], ['copper', 0.092], ['gold', 0.031], ['silver', 0.056], ['lead', 0.031]];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function r1(x) { return Math.round(x * 10) / 10; }
  function f1(x) { var r = r1(x); return r % 1 === 0 ? String(r) : r.toFixed(1); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '2' } : null; }

  function build(i, force) {
    for (var t = 0; t < 300; t++) {
      var metal = force === 'water' ? false : force === 'metal' ? true : Math.random() < Math.min(0.7, 0.15 + i / 8), card = i > 0 ? pick([null, null, null, 'leak', metal ? 'mystery' : 'leak']) : null;
      var o = { metal: metal, card: card };
      if (!metal) {
        var m1 = pick([50, 100, 150, 200]), m2 = pick([50, 100, 150, 200]), T1 = ri(6, 9) * 10, T2 = ri(1, 4) * 10, Tf = (m1 * T1 + m2 * T2) / (m1 + m2);
        if (m1 === m2 && false) continue; if (!(Math.abs(Tf * 10 - Math.round(Tf * 10)) < 1e-7)) continue;
        o.h = { n: 'hot water', m: m1, T: T1, c: 1 }; o.k = { n: 'cold water', m: m2, T: T2, c: 1 }; o.Tf0 = Tf; o.card = card === 'mystery' ? null : card;
      } else {
        var met = pick(MET), mm = pick([100, 150, 200, 250]), Tm = pick([100, 120, 150, 180, 200]), mw = pick([100, 150, 200, 300]), Tw = ri(1, 3) * 10, Tf2 = (mm * met[1] * Tm + mw * Tw) / (mm * met[1] + mw);
        o.h = { n: met[0] + ' block', m: mm, T: Tm, c: met[1], metal: met[0] }; o.k = { n: 'water', m: mw, T: Tw, c: 1 }; o.Tf0 = Tf2;
      }
      var leak = o.card === 'leak' ? ri(2, 4) : 0, Tf = o.Tf0 - leak; if (Tf < 5 || Tf > 100) continue; o.leak = leak; o.Tf = Tf; o.ans = f1(Tf);
      var avg = (o.h.T + o.k.T) / 2, wt = (o.h.m * o.h.T + o.k.m * o.k.T) / (o.h.m + o.k.m);
      var cand = [[o.Tf0, leak ? 'That is the temperature right after mixing, but the lid leaked: subtract the ' + leak + ' °C lost to the room.' : null], [avg - leak, 'That is the plain average of the two temperatures. Heat flow depends on mass' + (metal ? ' and specific heat' : '') + ', so weight the average.'], [wt - leak, 'That treats the block like water. A metal changes temperature much more easily than water: use m × c.'],
        [o.Tf + ri(2, 4), 'Close, but check the arithmetic: heat lost by the hot one equals heat gained by the cold one.'], [o.Tf - ri(2, 4), 'Close, but check the arithmetic: heat lost by the hot one equals heat gained by the cold one.'], [o.h.T - (o.h.T - o.k.T) * 0.3, 'The final temperature must be between the two starting temperatures, closer to the one with more “heat capacity” (mass × c).'], [o.k.T + 5, 'That is far too close to the cold start.']];
      var opts = [{ v: o.ans, w: '', n: Tf }], seen = {}; seen[o.ans] = 1;
      cand.forEach(function (x) { if (x[1] === null) return; var v = f1(x[0]); if (+v > 0 && +v < 200 && !seen[v] && opts.length < 5) { seen[v] = 1; opts.push({ v: v, w: x[1], n: x[0] }); } });
      var g = 0; while (opts.length < 5 && g++ < 30) { var v2 = f1(Tf + ri(-9, 9)); if (!seen[v2] && +v2 > 0) { seen[v2] = 1; opts.push({ v: v2, w: 'Check the heat balance again.', n: +v2 }); } }
      if (opts.length < 5) continue; opts.sort(function (a, b) { return +a.v - +b.v; }); o.opts = opts; return o;
    }
    return null;
  }
  function cTxt(o) { return o.metal && o.card !== 'mystery' ? ' (c = ' + o.h.c + ' cal/g·°C)' : ''; }
  function text(o) { return o.metal ? 'A <b>' + o.h.m + ' g ' + o.h.n + '</b>' + cTxt(o) + ' at <b>' + o.h.T + ' °C</b> is dropped into <b>' + o.k.m + ' g of water</b> (c = 1.00) at <b>' + o.k.T + ' °C</b>.' : '<b>' + o.h.m + ' g of hot water</b> at <b>' + o.h.T + ' °C</b> is poured into <b>' + o.k.m + ' g of cold water</b> at <b>' + o.k.T + ' °C</b>.'; }
  function why(o) { var qh = o.h.m * o.h.c, qk = o.k.m * o.k.c;
    return 'Heat lost = heat gained: ' + o.h.m + ' × ' + o.h.c + ' × (' + o.h.T + ' − T) = ' + o.k.m + ' × ' + o.k.c + ' × (T − ' + o.k.T + '). Solving: T = (' + f1(qh) + ' × ' + o.h.T + ' + ' + f1(qk) + ' × ' + o.k.T + ') ÷ (' + f1(qh) + ' + ' + f1(qk) + ') = <b>' + f1(o.Tf0) + ' °C</b>' + (o.leak ? '; the leaky lid then loses ' + o.leak + ' °C: <b>' + o.ans + ' °C</b>' : '') + '.'; }

  function qFinal() { var o = build(5, Math.random() < 0.5 ? 'water' : 'metal'); if (!o || o.card === 'mystery') return null; var wr = o.opts.filter(function (x) { return x.v !== o.ans; });
    return item(text(o) + (o.leak ? ' After mixing, the lid leaks and the cup loses ' + o.leak + ' °C.' : '') + ' What is the final temperature?', [o.ans + ' °C'].concat(wr.map(function (x) { return x.v + ' °C'; })), [''].concat(wr.map(function (x) { return x.w; })), why(o)); }
  function qWhich() { var a = pick(MET), b = pick(MET.filter(function (x) { return x[0] !== a[0]; })), hi = a[1] > b[1] ? a : b, lo = hi === a ? b : a; return item('The same heat is added to equal masses of <b>' + a[0] + '</b> (c = ' + a[1] + ') and <b>' + b[0] + '</b> (c = ' + b[1] + '). Which one gets hotter?', [lo[0], hi[0], 'They warm the same', 'Not enough information'], ['', 'A bigger c means it takes MORE heat to raise the temperature, so it warms less.', 'They have different specific heats.', 'You have the mass, the heat, and c.'], 'q = m × c × ΔT. Same q and m, so a smaller c means a bigger ΔT: <b>' + lo[0] + '</b> gets hotter (c = ' + lo[1] + ').'); }
  var FACTS = [['In a calorimeter, the heat lost by the hot object is…', ['equal to the heat gained by the cold object', 'greater than the heat gained', 'zero', 'less than the heat gained'], 'Energy is conserved: what one loses the other gains (in a perfect cup).'], ['Why does a foam cup with a lid make a better calorimeter?', ['It loses less heat to the room', 'It makes heat', 'It cools the water', 'It has a high specific heat'], 'Less heat escapes, so the numbers match the equation better.'],
    ['What is the specific heat of liquid water in cal/g·°C?', ['1.00', '0.50', '4.18', '0.09'], '1.00 cal/g·°C (which is 4.18 J/g·°C).'], ['Which has the larger specific heat: water or most metals?', ['water', 'the metals', 'They are equal', 'It depends on color'], 'Water takes a lot of heat to warm up. That is why the ocean stays cool in summer.'], ['In q = m × c × ΔT, what does ΔT mean?', ['final temperature minus starting temperature', 'the starting temperature', 'the temperature of the room', 'the mass'], 'ΔT is the change in temperature.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about energy conservation.', 'Think about energy conservation.', 'Think about energy conservation.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 8; k++) [qFinal, qFinal, qFinal, qWhich, fact].forEach(function (m) { var x = null; for (var t = 0; t < 12 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_THERMOS = function (api) {
    var TEAMS = api.TEAMS;
    function table() { return '<div class="cpsm" style="text-align:center;margin-top:4px">c (cal/g·°C): ' + MET.map(function (m) { return m[0] + ' ' + m[1]; }).join(' · ') + '. Water 1.00.</div>'; }
    function card(o) { return '<div class="cpcard2">🥤 ' + text(o) + ' What is the final temperature?</div>' + (o.card === 'mystery' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🔎 Mystery-material card: the specific heat is hidden. Read it from the table below.</div>' : o.card === 'leak' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🕳️ Leaky-lid card: after mixing, the cup loses <b>' + o.leak + ' °C</b> to the room.</div>' : '') + (o.metal ? table() : ''); }
    function cups(o, show) {
      var still = api.calm(), hi = Math.max(o.h.T, 100) + 10, H = 130, s = '<svg viewBox="0 0 600 220" role="img" aria-label="Thermometers for the two cups and the final temperature" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      function bar(x, T, lab, col, sub) { var h = H * T / hi; s += '<rect x="' + x + '" y="30" width="46" height="' + H + '" rx="8" fill="#0f1226" stroke="#475569"/><rect x="' + (x) + '" y="' + (30 + H - h) + '" width="46" height="' + h + '" rx="8" fill="' + col + '"' + (show && !still && lab === 'final' ? ' opacity=".9"' : '') + '/><text x="' + (x + 23) + '" y="' + (30 + H - h - 6) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">' + T + '°</text><text x="' + (x + 23) + '" y="180" text-anchor="middle" font-size="13" fill="#e2e8f0">' + sub[0] + '</text><text x="' + (x + 23) + '" y="198" text-anchor="middle" font-size="12" fill="#a4aaca">' + sub[1] + '</text>'; }
      bar(60, o.h.T, 'h', '#ef4444', [o.h.metal || 'hot water', o.h.m + ' g']); bar(200, o.k.T, 'k', '#38bdf8', ['cold water', o.k.m + ' g']);
      s += '<text x="150" y="105" text-anchor="middle" font-size="26">➜</text>';
      if (show) { bar(430, +o.ans, 'final', '#a78bfa', ['final' + (o.leak ? ' (leak)' : ''), '']); s += '<path d="M290 95 H400" stroke="#fde047" stroke-width="3" stroke-dasharray="6 5"' + (still ? '' : '><animate attributeName="stroke-dashoffset" from="0" to="-22" dur="1s" repeatCount="indefinite"/></path>') + (still ? '/>' : ''); s += '<text x="345" y="88" text-anchor="middle" font-size="12" fill="#fde047">heat flows</text>'; if (o.leak) s += '<text x="520" y="' + (30 + H - H * o.Tf0 / hi) + '" font-size="12" fill="#a4aaca">before the leak: ' + f1(o.Tf0) + '°</text>'; }
      else s += '<text x="430" y="105" text-anchor="middle" font-size="40" fill="#6b7299">?</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.tm, res = (G.tm || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.v + ' °C' + (o.ok ? ' ✅' : o.near ? ' (next to it)' : ' ❌') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { thermos: {
      title: 'Thermos Showdown', icon: '🥤', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 2 (calorimetry: q = mcΔT, heat lost = heat gained, specific heat), fresh every game.',
      blurb: 'Mix a hot thing and a cold thing in a cup. Predict the final temperature, using heat lost = heat gained.',
      soloNote: 'Heat lost by the hot one = heat gained by the cold one.',
      how: ['Every round: something hot goes into something cold. Vote the final temperature. Heat lost by the hot one equals heat gained by the cold one, so weight the average by mass × specific heat.', 'Right pays 80, the answer next to it pays 30, plus up to 20 for right answers.',
        '🔎 A mystery-material card hides the specific heat: read it from the table. 🕳️ A leaky-lid card: the cup loses a few degrees after mixing.'],
      solo: ['Every round: something hot goes into something cold. Pick the final temperature. Heat lost = heat gained, weighted by mass × specific heat.', 'Right = 80, next to it = 30, plus 20 for a right answer.', '🔎 Mystery material: read c from the table. 🕳️ Leaky lid: subtract the degrees lost.'],
      bank: function () { return bank(); },
      deal: function (it, i) { var o = null; for (var t = 0; t < 20 && !o; t++) o = build(i); o.id = i + '-' + Math.random().toString(36).slice(2, 7); it.tm = o; },
      rows: function (q) { var o = q.tm; return o ? [{ key: 'o', title: '🥤 Final temperature (°C)', def: o.opts[2].v, opts: o.opts.map(function (x) { return [x.v, x.v + ' °C']; }) }] : []; },
      pubx: function (q, it) { var o = it.tm; q.tm = { metal: o.metal, card: o.card, leak: o.leak, h: o.h, k: o.k, opts: o.opts.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.tm ? card(q.tm) : ''; },
      score: function (G, it, st) {
        var o = it.tm; G.tm = G.tm || {};
        if (!G.tm[o.id]) G.tm[o.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var v = String(api.vote(s, 'o', o.opts[2].v)), ok = v === o.ans, ix = o.opts.map(function (x) { return x.v; }), near = !ok && Math.abs(ix.indexOf(v) - ix.indexOf(o.ans)) === 1;
          return { v: v, ok: ok, near: near, pts: (ok ? 80 : near ? 30 : 0) + Math.round(20 * s.mult) };
        });
        var res = G.tm[o.id]; return { pts: res.map(function (x) { return x.pts; }), note: res.map(function (x, t) { return x.none ? '' : api.teamChip(t) + (x.ok ? ' ✅' : x.near ? ' close' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var o = it.tm, show = ph === 'show'; return card(o) + cups(o, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
