/* 🎈 Balloon Drop (2026-12-12): Colleen's pick from dev/chem-game-ideas-2026-12-12.html. A Unit 1 gas-law game for the shared class pack
   (kit/classpack.js, through cfg.games) and its solo mode.
   - Every round: a gas-law question AND a team vote on the burner temperature (300, 400, 500, or 600 K).
   - Charles's law runs the balloon: hotter gas = bigger balloon (3 L at 300 K ... 6 L at 600 K) = it rises higher and drifts farther (3 ... 6 km).
   - A wind card flips each round (calm, breezes, jet stream, or a surprise gust nobody knows until landing). Teams aim for the landing platform.
   - Teams score by the SHARE of members who are right (the pack's rule). Under half right: the burner sputters (100 K cooler, so the balloon
     is smaller and lands short). 75% or more right: "steady hands" fix a 1 km miss. Near misses still score. No one player can sink a team.
   - Questions are made fresh here (Boyle, Charles, Gay-Lussac, combined, kelvin, what-happens, which-law), each wrong choice with its own why. */
(function () {
  'use strict';
  var TEMPS = [300, 400, 500, 600];
  var CARDS = [['calm', '🌤️ Calm air', 'No wind. The balloon lands where its size sends it.', 0], ['east', '🌬️ East breeze', 'Every balloon drifts 1 km farther.', 1],
    ['west', '🍃 West breeze', 'Every balloon is pushed 1 km back.', -1], ['gust', '🌪️ Gusty', 'A surprise gust: 1 km back, no change, or 1 km farther. Nobody knows until landing!', 0],
    ['jet', '💨 Jet stream', 'Every balloon drifts 2 km farther.', 2]];
  var MAXK = 9;
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fmt(x) { return String(+(+x).toPrecision(3)); }
  function C2K(c) { return c + 273; }

  // ---------- the questions ----------
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '1' } : null; }
  var KC = [[200, -73], [250, -23], [300, 27], [350, 77], [400, 127], [500, 227], [600, 327]];
  function boyle() {
    var P1 = pick([1, 2, 3, 4]), V1 = pick([2, 3, 4, 6, 8, 12]), f = pick([2, 3, 4, 0.5]), P2 = P1 * f, V2 = V1 / f;
    return item('A gas fills <b>' + V1 + ' L</b> at <b>' + P1 + ' atm</b>. The pressure changes to <b>' + fmt(P2) + ' atm</b> at the same temperature. What is the new volume?',
      [fmt(V2) + ' L', fmt(V1 * f) + ' L', V1 + ' L', fmt(P1 * V1) + ' L'],
      ['', 'That is backward. Pressure and volume are inverse (Boyle’s law): ' + (f > 1 ? 'more pressure squeezes the gas smaller.' : 'less pressure lets it spread out.'), 'The pressure changed, so the volume has to change too.', 'That is only P₁ × V₁. Divide by P₂ to get V₂.'],
      'Boyle’s law: P₁V₁ = P₂V₂, so V₂ = ' + P1 + ' × ' + V1 + ' ÷ ' + fmt(P2) + ' = <b>' + fmt(V2) + ' L</b>. ' + (f > 1 ? 'More pressure, less room.' : 'Less pressure, more room.'));
  }
  function tPair() { var a = pick(KC), b = pick(KC.filter(function (x) { return x !== a; })); return [a, b]; }
  function charlesGay(gay) {
    var tp = tPair(), T1 = tp[0], T2 = tp[1], A1 = pick([2, 3, 4, 5, 6]), A2 = A1 * T2[0] / T1[0], u = gay ? 'atm' : 'L', what = gay ? 'pressure' : 'volume';
    var c = [fmt(A2) + ' ' + u, fmt(A1 * T1[0] / T2[0]) + ' ' + u, A1 + ' ' + u], w = ['', 'That is flipped. Temperature and ' + what + ' are direct: ' + (T2[0] > T1[0] ? 'hotter means more.' : 'colder means less.'), 'The temperature changed, so the ' + what + ' changes too.'];
    var cc = T1[1] ? A1 * T2[1] / T1[1] : 0;
    if (T1[1] && cc > 0) { c.push(fmt(cc) + ' ' + u); w.push('That used °C. Gas laws only work in kelvin: add 273 first.'); }
    else { c.push(fmt(A2 * 2) + ' ' + u); w.push('Check the ratio: multiply by T₂ ÷ T₁, both in kelvin.'); }
    return item((gay ? 'A sealed, rigid can holds gas at <b>' + A1 + ' atm</b> and <b>' + T1[1] + ' °C</b>. It is ' + (T2[0] > T1[0] ? 'heated' : 'cooled') + ' to <b>' + T2[1] + ' °C</b>. What is the new pressure?'
      : 'A balloon holds <b>' + A1 + ' L</b> of gas at <b>' + T1[1] + ' °C</b>. It is ' + (T2[0] > T1[0] ? 'heated' : 'cooled') + ' to <b>' + T2[1] + ' °C</b> at the same pressure. What is the new volume?'), c, w,
      (gay ? 'Gay-Lussac’s law: P₁ ÷ T₁ = P₂ ÷ T₂' : 'Charles’s law: V₁ ÷ T₁ = V₂ ÷ T₂') + ', in kelvin: ' + T1[1] + ' °C = ' + T1[0] + ' K and ' + T2[1] + ' °C = ' + T2[0] + ' K. So ' + A1 + ' × ' + T2[0] + ' ÷ ' + T1[0] + ' = <b>' + fmt(A2) + ' ' + u + '</b>.');
  }
  function combined() {
    var tp = tPair(), T1 = tp[0], T2 = tp[1], P1 = pick([1, 2, 3]), P2 = pick([1, 2, 3, 4].filter(function (p) { return p !== P1; })), V1 = pick([2, 4, 6, 8]), V2 = P1 * V1 * T2[0] / (T1[0] * P2);
    return item('A gas fills <b>' + V1 + ' L</b> at <b>' + P1 + ' atm</b> and <b>' + T1[1] + ' °C</b>. It changes to <b>' + P2 + ' atm</b> and <b>' + T2[1] + ' °C</b>. What is the new volume?',
      [fmt(V2) + ' L', fmt(P1 * V1 / P2) + ' L', fmt(P1 * V1 * T1[0] / (T2[0] * P2)) + ' L', fmt(P2 * V1 * T2[0] / (T1[0] * P1)) + ' L'],
      ['', 'That only used the pressures (Boyle’s law). The temperature changed too, so use the combined gas law.', 'The temperatures are flipped. Hotter gas takes up more room, so T₂ goes on top.', 'The pressures are flipped. More pressure squeezes the gas, so P₂ goes on the bottom.'],
      'Combined gas law: V₂ = P₁ × V₁ × T₂ ÷ (T₁ × P₂), in kelvin: ' + P1 + ' × ' + V1 + ' × ' + T2[0] + ' ÷ (' + T1[0] + ' × ' + P2 + ') = <b>' + fmt(V2) + ' L</b>.');
  }
  function kelvin() {
    var c = pick([-73, -23, 0, 25, 37, 100, 150]);
    return item('A weather balloon’s gas is at <b>' + c + ' °C</b>. What is that in kelvin?', [C2K(c) + ' K', (c - 273) + ' K', c + ' K', (273 - c) + ' K'],
      ['', 'Kelvin is never negative here. Add 273, don’t subtract.', 'Gas laws need kelvin: add 273 to the °C.', 'Close, but it is °C + 273, not 273 − °C.'],
      'K = °C + 273, so ' + c + ' + 273 = <b>' + C2K(c) + ' K</b>.');
  }
  var WHAT = [
    ['A sealed bag of chips is driven up a mountain, where the air pressure outside is lower. What happens to the bag?', ['It puffs up', 'It shrinks', 'Nothing changes', 'The chips get hotter'], 'Less pressure pushing on the outside lets the gas inside spread out: Boyle’s law (pressure ↓, volume ↑).'],
    ['A balloon is dipped into hot water. What happens to it?', ['It gets bigger', 'It gets smaller', 'Nothing changes', 'Its gas particles slow down'], 'Hotter particles move faster and push harder, so the balloon grows: Charles’s law (temperature ↑, volume ↑).'],
    ['A balloon is put in the freezer. What happens to it?', ['It gets smaller', 'It gets bigger', 'Nothing changes', 'Its gas particles speed up'], 'Colder particles move slower and push less, so the balloon shrinks: Charles’s law (temperature ↓, volume ↓).'],
    ['A closed spray can is left in a hot car. What happens to the gas inside?', ['Its pressure goes up', 'Its pressure goes down', 'Its volume gets bigger', 'Nothing changes'], 'The can can’t grow, so the faster particles hit the walls harder and more often: Gay-Lussac’s law (temperature ↑, pressure ↑). That’s why the label says to keep it away from heat.'],
    ['You push the plunger of a sealed syringe and squeeze the gas into less room. What happens to the pressure?', ['It goes up', 'It goes down', 'It stays the same', 'It drops to zero'], 'Less room means the particles hit the walls more often: Boyle’s law (volume ↓, pressure ↑).'],
    ['Car tires are checked on a cold winter morning. Compared with a hot afternoon, the tire pressure is…', ['lower', 'higher', 'the same', 'zero'], 'Colder gas particles move slower and hit the tire walls less: Gay-Lussac’s law (temperature ↓, pressure ↓).'],
    ['When a gas is heated, what happens to its particles?', ['They move faster', 'They move slower', 'They get bigger', 'They stop moving'], 'Temperature measures how fast particles move. The particles themselves don’t grow; they just speed up.']];
  function what() { var x = pick(WHAT); return item(x[0], x[1], ['', 'Picture the particles. Hotter = faster; less room = more hits on the walls.', 'Picture the particles. Hotter = faster; less room = more hits on the walls.', 'Picture the particles. Hotter = faster; less room = more hits on the walls.'], x[2]); }
  var LAWS = [['Temperature and volume change. The pressure stays the same.', 'Charles’s law'], ['Pressure and volume change. The temperature stays the same.', 'Boyle’s law'],
    ['Temperature and pressure change. The volume stays the same.', 'Gay-Lussac’s law'], ['Pressure, volume, AND temperature all change.', 'The combined gas law']];
  function which() { var x = pick(LAWS);
    return item('Which gas law fits? <b>' + x[0] + '</b>', [x[1]].concat(LAWS.filter(function (y) { return y !== x; }).map(function (y) { return y[1]; })),
      ['', 'Check which two things change.', 'Check which two things change.', 'Check which two things change.'],
      'Boyle: P and V. Charles: V and T. Gay-Lussac: P and T. Combined: all three. Here it is <b>' + x[1] + '</b>.'); }
  function bank() {
    var out = [], makers = [boyle, boyle, charlesGay, charlesGay, function () { return charlesGay(true); }, function () { return charlesGay(true); }, combined, kelvin, what, what, which];
    for (var k = 0; k < 4; k++) makers.forEach(function (m) { var x = null; for (var tries = 0; tries < 6 && !x; tries++) x = m(); if (x) out.push(x); });
    return out;
  }

  // ---------- the flight picture ----------
  function X(km) { return 34 + km * 54; }
  var GROUND = 222;
  function sky(pad) {
    var s = '<defs><linearGradient id="bdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2a5a"/><stop offset="1" stop-color="#3b4f8f"/></linearGradient></defs>' +
      '<rect width="600" height="262" fill="url(#bdsky)" rx="12"/><rect y="' + GROUND + '" width="600" height="40" fill="#2f5d3a"/>';
    for (var k = 0; k <= MAXK; k++) s += '<line x1="' + X(k) + '" y1="' + GROUND + '" x2="' + X(k) + '" y2="' + (GROUND + 6) + '" stroke="#cfe" stroke-width="2"/><text x="' + X(k) + '" y="' + (GROUND + 30) + '" text-anchor="middle" font-size="18" font-weight="700" fill="#e6f4ea">' + k + '</text>';
    s += '<text x="548" y="' + (GROUND + 30) + '" text-anchor="start" font-size="16" fill="#e6f4ea" opacity=".85">km</text>';
    s += '<rect x="22" y="' + (GROUND - 10) + '" width="36" height="10" fill="#94a3b8"/>';      // launch pad
    s += '<g><rect x="' + (X(pad) - 24) + '" y="' + (GROUND - 9) + '" width="48" height="9" rx="2" fill="#f5c537"/><line x1="' + (X(pad) + 18) + '" y1="' + (GROUND - 9) + '" x2="' + (X(pad) + 18) + '" y2="' + (GROUND - 46) + '" stroke="#f5c537" stroke-width="3"/>' +
      '<path d="M' + (X(pad) + 18) + ' ' + (GROUND - 46) + ' l20 7 l-20 7z" fill="#f2668b"/><text x="' + X(pad) + '" y="' + (GROUND - 16) + '" text-anchor="middle" font-size="18">🎯</text></g>';
    return s;
  }
  function balloon(col, r, dots, speed, label, grow) {      // drawn around (0,0) = the basket; envelope above
    var s = '<line x1="-5" y1="-8" x2="' + (-r * 0.6) + '" y2="' + (-8 - r * 0.9) + '" stroke="#ddd" stroke-width="1.5"/><line x1="5" y1="-8" x2="' + (r * 0.6) + '" y2="' + (-8 - r * 0.9) + '" stroke="#ddd" stroke-width="1.5"/>' +
      '<circle cx="0" cy="' + (-10 - r * 1.5) + '" r="' + r + '" fill="' + col + '" fill-opacity=".9" stroke="#fff" stroke-width="2">' + (grow ? '<animate attributeName="r" from="5" to="' + r + '" begin="' + grow + '" dur=".7s" fill="freeze"/>' : '') + '</circle><rect x="-6" y="-9" width="12" height="9" rx="2" fill="#8b5a2b"/>';
    for (var d = 0; d < dots; d++) {
      var a = d * 2.4, cx = Math.cos(a) * r * 0.45, cy = -10 - r * 1.5 + Math.sin(a) * r * 0.45;
      s += '<circle r="2.2" fill="#fff" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '">' + (speed ? '<animate attributeName="cx" values="' + cx.toFixed(1) + ';' + (-cx).toFixed(1) + ';' + cx.toFixed(1) + '" dur="' + speed + 's" repeatCount="indefinite"/>' : '') + '</circle>';
    }
    return s + (label ? '<text x="0" y="' + (-14 - r * 2.5) + '" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">' + label + '</text>' : '');
  }
  function size(T) { return 5 + T / 100 * 2.6; }

  window.CHEM_BALLOON = function (api) {
    var TEAMS = api.TEAMS;
    function card(i) { return CARDS[i] || CARDS[0]; }
    function legend() { return '<div style="display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:16px;margin:6px 0">' + TEMPS.map(function (T) { return '<span>🔥 <b>' + T + ' K</b> → ' + T / 100 + ' L balloon → flies <b>' + T / 100 + ' km</b></span>'; }).join('') + '</div><div class="cpsm" style="text-align:center">Charles’s law: double the kelvin, double the volume. A bigger balloon rises higher and drifts farther.</div>'; }
    function cardBox(i, pad) { var c = card(i); return '<div class="cpcard2">' + c[1] + ': ' + c[2] + '</div><p class="cpbig" style="margin:6px 0">🎯 Land on the platform at <b>' + pad + ' km</b>.</p>'; }
    function pic(G, it, ph) {
      var n = G.score.length, s = '<svg viewBox="0 0 600 262" role="img" aria-label="Balloons flying toward the landing platform at ' + it.pad + ' kilometers" style="width:100%;height:auto;display:block;border-radius:12px">' + sky(it.pad), still = api.calm();
      for (var t = 0; t < n; t++) {
        var L = ph === 'show' && G.land ? G.land[t] : null, col = TEAMS[t][1], alt = 48 + t * (n > 4 ? 24 : 32);
        if (!L) { s += '<g transform="translate(' + (30 + t * 5) + ' ' + (GROUND - 10) + ')">' + balloon(col, 6, 0, 0, '') + '</g>'; continue; }
        if (L.stay) { s += '<g transform="translate(' + (30 + t * 5) + ' ' + (GROUND - 10) + ')">' + balloon(col, 6, 0, 0, '') + '</g>'; continue; }
        var same = [], j = 0; G.land.forEach(function (o, k) { if (o && !o.stay && o.land === L.land) { if (k === t) j = same.length; same.push(k); } });
        var r = size(L.T), x1 = X(L.land) + (j - (same.length - 1) / 2) * 30, sp = (1.2 * 300 / L.T).toFixed(2), lab = n > 1 ? TEAMS[t][2] : '';
        if (still) { s += '<g transform="translate(' + x1.toFixed(1) + ' ' + GROUND + ')">' + balloon(col, r, 4, 0, lab) + '</g>'; continue; }
        var path = 'M 34 ' + GROUND + ' C 60 ' + (GROUND - 60) + ' 70 ' + alt + ' ' + (34 + (x1 - 34) * 0.25).toFixed(1) + ' ' + alt + ' L ' + (34 + (x1 - 34) * 0.8).toFixed(1) + ' ' + alt + ' Q ' + x1.toFixed(1) + ' ' + alt + ' ' + x1.toFixed(1) + ' ' + GROUND;
        var b0 = (0.3 + t * 0.3).toFixed(1) + 's';
        s += '<g transform="translate(' + (30 + t * 5) + ' ' + (GROUND - 10) + ')"><set attributeName="opacity" to="0" begin="' + b0 + '" fill="freeze"/>' + balloon(col, 6, 0, 0, '') + '</g>' +
          '<g opacity="0"><set attributeName="opacity" to="1" begin="' + b0 + '" fill="freeze"/><animateMotion dur="3.4s" begin="' + b0 + '" fill="freeze" path="' + path + '" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .6 1"/>' +
          balloon(col, r, 4, sp, lab, b0) + '</g>';
      }
      s += '</svg>';
      return s;
    }
    function result(G) {
      if (!G.land) return '';
      return '<div style="display:grid;gap:4px;margin-top:8px;font-size:16px">' + G.land.map(function (L, t) {
        if (!L) return '';
        var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0];
        if (L.stay) return '<div><b>' + who + '</b>: no answers, so the balloon stayed on the ground.</div>';
        return '<div><b>' + who + '</b>: ' + (L.sput ? 'burner sputtered to <b>' + L.T + ' K</b> (' + (G.solo ? 'wrong answer' : 'under half right') + ')' : '<b>' + L.T + ' K</b>') + ' = ' + L.T / 100 + ' km' + (L.wind ? ', wind ' + (L.wind > 0 ? '+' : '') + L.wind : '') +
          ' → landed at <b>' + L.land + ' km</b>' + (L.nudge ? (G.solo ? ' (your right answer fixed a 1 km miss)' : ' (steady hands fixed a 1 km miss)') : '') + ': ' + (L.off === 0 ? '🎯 on the platform!' : L.off + ' km off') + '</div>';
      }).join('') + '</div>';
    }
    return { balloon: {
      title: 'Balloon Drop', icon: '🎈', rounds: 8, secs: 60,
      qfrom: 'Questions: Unit 1 gas laws (Boyle, Charles, Gay-Lussac, combined, kelvin), with fresh numbers every game.',
      blurb: 'Pick the burner temperature to land your weather balloon on the platform. Charles’s law sets its size; the wind card can blow it off course.',
      soloNote: 'Answer the gas-law question and pick your burner temperature. Land on the platform for 100. Near misses still score.',
      how: ['Every round, a landing platform 🎯 is somewhere from 2 to 8 km away, and a wind card flips.', 'Everyone answers the gas-law question AND votes on the burner: 300, 400, 500, or 600 K. Your team’s setting is the one most of your team picked.',
        'Charles’s law: hotter gas = bigger balloon. 300 K flies 3 km, 400 K flies 4 km, 500 K flies 5 km, 600 K flies 6 km. Then the wind pushes it.',
        'If under half your team is right, the burner sputters 100 K cooler. If 75% or more are right, steady hands fix a 1 km miss.',
        'On the platform: 100. One km off: 50. Two km off: 20. Plus up to 40 for right answers. 🌪️ Gusty rounds hide the wind until landing.'],
      solo: ['Every round, a landing platform 🎯 is somewhere from 2 to 8 km away, and a wind card flips.', 'Pick your answer AND your burner: 300, 400, 500, or 600 K.',
        'Charles’s law: hotter gas = bigger balloon. 300 K flies 3 km … 600 K flies 6 km. Then the wind pushes it.', 'A wrong answer makes the burner sputter 100 K cooler. A right answer gives steady hands that fix a 1 km miss.',
        'On the platform: 100. One km off: 50. Two km off: 20. Plus 40 for a right answer. 🌪️ Gusty rounds hide the wind until landing.'],
      bank: function () { return bank(); },
      deal: function (it, i) {
        it.card = i === 0 ? 0 : Math.floor(Math.random() * CARDS.length);
        var w = CARDS[it.card][3]; it.pad = pick(TEMPS) / 100 + w;
        it.gust = CARDS[it.card][0] === 'gust' ? pick([-1, 0, 1]) : 0;
      },
      rows: function () { return [{ key: 'h', title: '🔥 Burner: how hot should the gas be?', def: 400, opts: TEMPS.map(function (T) { return [T, T + ' K → ' + T / 100 + ' km']; }) }]; },
      pubx: function (q, it) { q.card = it.card; q.pad = it.pad; },
      score: function (G, it, st) {
        var wind = CARDS[it.card][3] + it.gust, note = [], pts = [];
        G.land = [];
        if (CARDS[it.card][0] === 'gust') note.push('🌪️ The gust was ' + (it.gust ? (it.gust > 0 ? '+1 km' : '−1 km') : 'calm after all'));
        st.forEach(function (s, t) {
          if (!s.n) { G.land.push({ stay: 1 }); pts.push(0); return; }
          var T = api.vote(s, 'h', 400); T = TEMPS.indexOf(T) >= 0 ? T : 400;
          var sput = s.mult < 0.5 - 1e-9; if (sput) T -= 100;
          var land = Math.max(0, Math.min(MAXK, T / 100 + wind)), off = Math.abs(land - it.pad), nudge = false;
          if (off === 1 && s.mult >= 0.75 - 1e-9) { land = it.pad; off = 0; nudge = true; }
          var p = Math.round(40 * s.mult) + (off === 0 ? 100 : off === 1 ? 50 : off === 2 ? 20 : 0);
          G.land.push({ T: T, land: land, off: off, sput: sput, nudge: nudge, wind: wind });
          pts.push(p);
          note.push(api.teamChip(t) + (off === 0 ? ' 🎯 landed on the platform' : ' landed ' + off + ' km off'));
        });
        return { pts: pts, note: note.join(' · ') };
      },
      board: function (G, it, ph) { return (ph === 'ask' ? cardBox(it.card, it.pad) : '<div class="cpcard2">' + card(it.card)[1] + ' · 🎯 platform at ' + it.pad + ' km</div>') + pic(G, it, ph) + (ph === 'show' ? result(G) : legend()); },
      pad: function (q) { return cardBox(q.card, q.pad) + legend(); }
    } };
  };
})();
