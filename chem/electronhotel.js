/* 🏨 Electron Hotel (2026-12-15): idea 6 on dev/chem-game-ideas-2026-12-15b.html, a Unit 4 electron-configuration game for the class pack + solo.
   - Every round: a number of electrons to check in (an atom, from Li to Kr, never chromium or copper, which the course skips). Teams vote the LAST sublevel the electrons check into,
     and how many electrons are UNPAIRED once everyone is in (Hund's rule: guests spread out before sharing a room).
   - Reveal: the hotel lights up room by room in building order (1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p) and the last floor glows.
   - Scoring: right last sublevel = 40, right unpaired count = 40, plus up to 20 for answers.
   - Chance and risk: 🌀 a checkout card (some rounds): the atom has become an ion, so electrons check out (or in), and the configuration changes (Na becomes Na⁺).
     🎟️ a VIP card (some rounds): both rows right pays ×1.5, but a miss costs 20. Under half right = the VIP card skips that team. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var C = window.Chem;
  var ORDER = [['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6], ['4s', 2], ['3d', 10], ['4p', 6]];
  var SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function sup(n) { return String(n).split('').map(function (d) { return SUP[d]; }).join(''); }
  function config(n) { var out = []; for (var i = 0; i < ORDER.length && n > 0; i++) { var k = Math.min(n, ORDER[i][1]); out.push([ORDER[i][0], k, ORDER[i][1]]); n -= k; } return out; }
  function unpaired(cfg) { var u = 0; cfg.forEach(function (p) { var b = p[2] / 2; u += p[1] <= b ? p[1] : p[2] - p[1]; }); return u; }
  function lastOf(n) { var c = config(n); return c[c.length - 1]; }
  function lab(p) { return p[0] + sup(p[1]); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '4' } : null; }
  function el(z) { return C.PT[z - 1]; }
  var IONS = [[3, 1], [11, 1], [19, 1], [12, 2], [20, 2], [13, 3], [7, -3], [8, -2], [9, -1], [15, -3], [16, -2], [17, -1], [35, -1]];
  function symOf(z, ch) { return el(z).s + (ch ? sup(Math.abs(ch)).replace('¹', '') + (ch > 0 ? '⁺' : '⁻') : ''); }
  function atomZ() { var z; do z = ri(3, 36); while (z === 24 || z === 29); return z; }
  function why(r) { var cfg = config(r.n), l = cfg[cfg.length - 1];
    return (r.ion ? symOf(r.z, r.ch) + ' (' + el(r.z).n + ', Z = ' + r.z + ') has ' + r.n + ' electrons. ' : el(r.z).n + ' has ' + r.n + ' electrons. ') + 'Filling in order: ' + cfg.map(lab).join(' ') + '. The last sublevel is <b>' + lab(l) + '</b>. Unpaired electrons (spread out first, then pair up): <b>' + r.up + '</b>.'; }
  function build(i) {
    var card = i > 0 ? pick([null, null, null, 'ion', 'vip']) : null, z, ch = 0, n;
    if (card === 'ion') { var io = pick(IONS); z = io[0]; ch = io[1]; n = z - ch; } else { z = atomZ(); n = z; }
    var cfg = config(n), l = cfg[cfg.length - 1], up = unpaired(cfg), ans = lab(l), c = [{ v: ans, w: '' }], seen = {}; seen[ans] = 1;
    var idx = ORDER.map(function (o) { return o[0]; }).indexOf(l[0]), cands = [];
    if (l[1] > 1) cands.push([[l[0], l[1] - 1], 'One electron too few: count the electrons and fill each sublevel to its limit before moving on.']);
    if (l[1] < l[2]) cands.push([[l[0], l[1] + 1], 'One electron too many: count the electrons again.']);
    if (idx > 0) cands.push([[ORDER[idx - 1][0], ORDER[idx - 1][1]], 'That sublevel is full, so the electrons moved on past it.']);
    if (idx < ORDER.length - 1) cands.push([[ORDER[idx + 1][0], 1], 'That is one sublevel too far: the electrons stop before it.']);
    if (l[0] === '4s') cands.push([['3d', 1], '4s fills BEFORE 3d. The ladder goes 3p, 4s, 3d.']); if (l[0] === '3d') cands.push([['4s', 2], '3d fills AFTER 4s, so the 3d electrons are the last ones in.']); if (l[0] === '3p' || l[0] === '3s') cands.push([['3d', 1], '3d does not come until after 4s.']);
    shuffle(cands).forEach(function (x) { var v = x[0][0] + sup(x[0][1]); if (!seen[v] && c.length < 5) { seen[v] = 1; c.push({ v: v, w: x[1] }); } });
    var g = 0; while (c.length < 5 && g++ < 30) { var o = pick(ORDER), v2 = o[0] + sup(ri(1, o[1])); if (!seen[v2]) { seen[v2] = 1; c.push({ v: v2, w: 'Check the filling order and the electron count.' }); } }
    var ord = ORDER.map(function (o) { return o[0]; });
    c.sort(function (a, b) { var ia = ord.indexOf(a.v.slice(0, 2)), ib = ord.indexOf(b.v.slice(0, 2)); return ia - ib || a.v.localeCompare(b.v); });
    return { id: i + '-' + Math.random().toString(36).slice(2, 7), z: z, ch: ch, n: n, ion: card === 'ion', card: card, last: ans, up: up, opts: c };
  }
  function qLast() { var r = build(0), o = r.opts.filter(function (x) { return x.v !== r.last; }); return item('Fill in order. Which sublevel does the <b>last</b> electron of <b>' + symOf(r.z, 0) + ' (' + el(r.z).n + ')</b> go into?', [r.last].concat(o.map(function (x) { return x.v; })), [''].concat(o.map(function (x) { return x.w; })), why(r)); }
  function qUnp() { var r = build(0), c = [r.up, r.up + 1, Math.max(0, r.up - 1), r.up + 2, r.up === 0 ? 4 : 0].filter(function (x, i, a) { return x >= 0 && x <= 5 && a.indexOf(x) === i; }).slice(0, 4); if (c.length < 4) return null; return item('How many <b>unpaired</b> electrons does <b>' + symOf(r.z, 0) + ' (' + el(r.z).n + ')</b> have in its ground state?', c.map(String), ['', 'Remember Hund’s rule: electrons spread into empty boxes before pairing up.', 'Remember Hund’s rule: electrons spread into empty boxes before pairing up.', 'Remember Hund’s rule: electrons spread into empty boxes before pairing up.'], why(r)); }
  function qAfter() { var k = pick([['1s', '2s'], ['2s', '2p'], ['2p', '3s'], ['3s', '3p'], ['3p', '4s'], ['4s', '3d'], ['3d', '4p']]), o = shuffle(ORDER.map(function (x) { return x[0]; }).filter(function (x) { return x !== k[1] && x !== k[0]; })).slice(0, 3); return item('Which sublevel fills right after <b>' + k[0] + '</b>?', [k[1]].concat(o), ['', 'Follow the ladder: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p.', 'Follow the ladder: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p.', 'Follow the ladder: 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p.'], 'The filling order is 1s, 2s, 2p, 3s, 3p, <b>4s</b>, 3d, 4p. After ' + k[0] + ' comes <b>' + k[1] + '</b>.'); }
  function qIon() { var io = pick(IONS), n = io[0] - io[1], cfg = config(n); return item('How many electrons does <b>' + symOf(io[0], io[1]) + '</b> have?', [String(n), String(io[0]), String(n + 2 * io[1]), String(Math.abs(io[1]))], ['', 'That is the atom’s electron count. An ion has gained or lost electrons.', 'You moved the wrong way: a positive ion LOSES electrons, a negative ion GAINS them.', 'That is the charge, not the electron count.'], el(io[0]).n + ' has ' + io[0] + ' electrons as an atom. ' + (io[1] > 0 ? 'It loses ' + io[1] : 'It gains ' + Math.abs(io[1])) + ', so <b>' + n + '</b> electrons: ' + cfg.map(lab).join(' ') + '.'); }
  function qWhich() { var z = atomZ(), cfg = config(z), l = cfg[cfg.length - 1], o = shuffle([z + 1, z - 1, z + 2, z - 2, z - 3, z + 3]).filter(function (x) { return x >= 1 && x <= 36 && x !== 24 && x !== 29; }).slice(0, 3); return item('Which element has the electron configuration <b>' + cfg.map(lab).join(' ') + '</b>?', [el(z).n].concat(o.map(function (x) { return el(x).n; })), ['', 'Add up the superscripts: that is the atomic number.', 'Add up the superscripts: that is the atomic number.', 'Add up the superscripts: that is the atomic number.'], 'The electrons add up to ' + z + ': that is <b>' + el(z).n + '</b>.'); }
  var FACTS = [['How many electrons can a p sublevel hold?', ['6', '2', '10', '14'], 'A p sublevel has 3 orbitals (boxes), and each box holds 2 electrons: 6.'], ['How many electrons can an s sublevel hold?', ['2', '6', '10', '1'], 'One box, two electrons.'], ['How many electrons can a d sublevel hold?', ['10', '6', '2', '14'], 'Five boxes, two electrons each.'],
    ['What is Hund’s rule?', ['Electrons fill empty boxes one at a time before pairing up', 'Electrons pair up as soon as possible', 'Two electrons in a box must spin the same way', 'The highest energy fills first'], 'Like guests taking separate rooms before doubling up.'], ['What does the Pauli exclusion principle say about two electrons in the same orbital?', ['They must have opposite spins', 'They must have the same spin', 'They must be in different shells', 'Only one is allowed'], 'Each box holds at most two electrons, one spinning up and one down.'],
    ['Which sublevel fills first: 4s or 3d?', ['4s', '3d', 'They fill together', 'Neither'], '4s is lower in energy, so it fills before 3d.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about boxes and spins.', 'Think about boxes and spins.', 'Think about boxes and spins.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qLast, qLast, qUnp, qAfter, qIon, qWhich, fact].forEach(function (m) { var x = null; for (var t = 0; t < 12 && !x; t++) { try { x = m(); } catch (e) { x = null; } } if (x) out.push(x); }); return out; }

  window.CHEM_HOTEL = function (api) {
    var TEAMS = api.TEAMS;
    function title(r) { return r.ion ? symOf(r.z, r.ch) : el(r.z).s; }
    function card(r) { return '<div class="cpcard2">🏨 Check in <b>' + r.n + ' electrons</b> (' + (r.ion ? '<b>' + symOf(r.z, r.ch) + '</b>, the ion of ' + el(r.z).n.toLowerCase() + ', atomic number ' + r.z : '<b>' + el(r.z).n + '</b>, atomic number ' + r.z) + '). Which sublevel is the <b>last</b> one used, and how many electrons are <b>unpaired</b>?</div>' + (r.ion ? '<div class="cpsm" style="text-align:center;margin:4px 0">🌀 Checkout card: this atom became an ion. Use the ELECTRON count, not the atomic number.</div>' : r.card === 'vip' ? '<div class="cpsm" style="text-align:center;margin:4px 0">🎟️ VIP card: both rows right pays ×1.5, but a miss costs 20. Under half right: the card skips you.</div>' : ''); }
    function hotel(r, show) {
      var cfg = config(r.n), still = api.calm(), last = cfg.length ? cfg[cfg.length - 1][0] : '', RH = 25, s = '<svg viewBox="0 0 600 ' + (ORDER.length * RH + 20) + '" role="img" aria-label="Electron hotel with rooms for each sublevel" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">', k = 0, nameCol = { s: '#f2668b', p: '#3ecf8e', d: '#a685f2' };
      var fill = {}; cfg.forEach(function (p) { fill[p[0]] = p[1]; });
      var order = []; ORDER.forEach(function (o, i) { order.push([o, i]); });
      order.slice().reverse().forEach(function (x, row) { var o = x[0], i = x[1], y = 10 + row * RH, boxes = o[1] / 2, e = fill[o[0]] || 0, col = nameCol[o[0].charAt(1)], isLast = show && o[0] === last;
        s += '<rect x="6" y="' + y + '" width="588" height="' + (RH - 3) + '" rx="6" fill="' + (isLast ? '#2a2f57' : '#1b2140') + '" stroke="' + (isLast ? '#fde047' : '#2a2f57') + '" stroke-width="' + (isLast ? 2 : 1) + '"/><text x="16" y="' + (y + 17) + '" font-size="14" font-weight="800" fill="' + col + '">' + o[0] + '</text>';
        for (var b = 0; b < boxes; b++) { var bx = 70 + b * 36, up = e > b, dn = e > boxes + b; s += '<rect x="' + bx + '" y="' + (y + 2) + '" width="30" height="' + (RH - 7) + '" rx="3" fill="#0f1226" stroke="' + col + '"/>';
          if (show) { var d1 = (0.15 + (ORDER.slice(0, i).reduce(function (a, q) { return a + q[1]; }, 0) + b) * 0.07).toFixed(2); if (up) s += '<text x="' + (bx + 9) + '" y="' + (y + 17) + '" font-size="15" fill="#e2e8f0"' + (still ? '' : ' opacity="0"') + '>↑' + (still ? '' : '<set attributeName="opacity" to="1" begin="' + d1 + 's" fill="freeze"/>') + '</text>'; if (dn) s += '<text x="' + (bx + 18) + '" y="' + (y + 17) + '" font-size="15" fill="#e2e8f0"' + (still ? '' : ' opacity="0"') + '>↓' + (still ? '' : '<set attributeName="opacity" to="1" begin="' + (+d1 + 0.04 + ORDER[i][1] * 0.07).toFixed(2) + 's" fill="freeze"/>') + '</text>'; } }
        if (show && e) s += '<text x="' + (70 + boxes * 36 + 10) + '" y="' + (y + 17) + '" font-size="13" fill="#cbd5e1">' + o[0] + sup(e) + '</text>'; });
      s += '<text x="590" y="' + (ORDER.length * RH + 14) + '" text-anchor="end" font-size="12" fill="#a4aaca">' + (show ? 'Each box holds 2 electrons (↑↓). Highest floor used glows.' : 'Rooms are boxes. Check in ' + r.n + ' electrons, lowest rooms first.') + '</text>';
      return s + '</svg>';
    }
    function lines(G, it) { var r = it.eh, res = (G.eh || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px"><div>✅ ' + why(r) + '</div>' + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: last ' + o.l + (o.okL ? ' ✅' : ' ❌') + ', unpaired ' + o.u + (o.okU ? ' ✅' : ' ❌') + (o.vip ? (o.okL && o.okU ? ' · 🎟️ ×1.5' : ' · 🎟️ −20') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>'; }
    return { hotel: {
      title: 'Electron Hotel', icon: '🏨', rounds: 8, secs: 75,
      qfrom: 'Questions: Unit 4 (electron configurations, filling order, unpaired electrons, ions), fresh every game.',
      blurb: 'Check electrons into the rooms of the hotel, lowest floor first. Find the last room used and count who is sharing.',
      soloNote: 'Fill 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p in order. Spread out before pairing up.',
      how: ['Every round: a number of electrons to check in. They fill 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p in order, spreading into empty boxes before pairing up (Hund’s rule). Vote the LAST sublevel used and how many electrons are UNPAIRED.', 'Right last sublevel pays 40, right unpaired count pays 40, plus up to 20 for right answers.',
        '🌀 A checkout card: the atom is an ion, so use the electron count, not the atomic number. 🎟️ A VIP card: both rows right pays ×1.5, a miss costs 20. Under half right: the VIP card skips you.'],
      solo: ['Every round: electrons to check in. They fill 1s, 2s, 2p, 3s, 3p, 4s, 3d, 4p in order, spreading into empty boxes before pairing up. Pick the LAST sublevel used and how many electrons are UNPAIRED.', 'Last sublevel = 40, unpaired = 40, plus 20 for a right answer.', '🌀 Checkout: an ion, so count electrons. 🎟️ VIP: both right ×1.5, a miss −20.'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.eh = build(i); },
      rows: function (q) { var r = q.eh; return r ? [{ key: 'l', title: '🏨 Last sublevel used', def: r.opts[2].v, opts: r.opts.map(function (x) { return [x.v, x.v]; }) }, { key: 'u', title: '🧍 Unpaired electrons', def: '0', opts: [0, 1, 2, 3, 4, 5].map(function (n) { return [String(n), String(n)]; }) }] : []; },
      pubx: function (q, it) { var r = it.eh; q.eh = { z: r.z, ch: r.ch, n: r.n, ion: r.ion, card: r.card, opts: r.opts.map(function (x) { return { v: x.v }; }) }; },
      pad: function (q) { return q.eh ? card(q.eh) : ''; },
      score: function (G, it, st) {
        var r = it.eh; G.eh = G.eh || {};
        if (!G.eh[r.id]) G.eh[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 }; var l = String(api.vote(s, 'l', r.opts[2].v)), u = String(api.vote(s, 'u', '0')), okL = l === r.last, okU = +u === r.up, vip = r.card === 'vip' && s.mult >= 0.5 - 1e-9, pts = (okL ? 40 : 0) + (okU ? 40 : 0) + Math.round(20 * s.mult);
          if (vip) pts = okL && okU ? Math.round(pts * 1.5) : Math.max(0, pts - 20); return { l: l, u: u, okL: okL, okU: okU, vip: vip, pts: pts };
        });
        var res = G.eh[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.okL && o.okU ? ' ✅' : o.okL || o.okU ? ' ½' : ' ❌'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.eh, show = ph === 'show'; return card(r) + hotel(r, show) + (show ? lines(G, it) : ''); }
    } };
  };
})();
