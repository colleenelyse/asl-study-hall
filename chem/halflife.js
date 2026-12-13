/* ☢️ Half-Life Hold or Fold (2026-12-12): idea 2 on dev/chem-game-ideas-2026-12-12.html, a Unit 3 nuclear game for the class pack (cfg.games) + solo.
   Story: each team drives a batch of 16 atoms of a medical isotope toward hospitals that pay more per atom the farther they are (50, 110, 240, 500; tuned 2026-12-12 so strong teams gain by driving far and weaker teams by delivering early).
   - Every round the team votes 🚚 HOLD (drive to the next stop: time passes, atoms decay) or 🏥 DELIVER (sell the atoms here, get a fresh batch).
   - True chemistry: each atom has a 50% chance to decay in one half-life (each atom is random, so "about half" go, never exactly half).
     Right answers change the TIME on the road, not the decay: 75%+ right = express (half a half-life, about 29% decay);
     under half right = detour (1½ half-lives, about 65% decay). (No "shields": shielding blocks radiation, it can't stop decay.)
   - Nobody answering? The truck waits, but time still passes, so the atoms still decay. The last round delivers every batch where it is.
   - Teams score by the share of members who are right (the pack's rule), so no one player can sink a team. */
(function () {
  'use strict';
  var STOPS = [['Lab', 0], ['Clinic', 50], ['Hospital', 110], ['City', 240], ['Research', 500]], N0 = 16;
  var P_EXP = 1 - Math.pow(0.5, 0.5), P_NORM = 0.5, P_DET = 1 - Math.pow(0.5, 1.5);
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '3' } : null; }
  function fmt(x) { return String(+(+x).toPrecision(3)); }
  function at(n) { return n + (n === 1 ? ' atom' : ' atoms'); }

  // ---------- Unit 3 questions ----------
  var HL = [['iodine-131', 8, 'days'], ['technetium-99m', 6, 'hours'], ['strontium-90', 29, 'years'], ['cobalt-60', 5, 'years'], ['phosphorus-32', 14, 'days'], ['radon-222', 4, 'days']];
  function left() {
    var x = pick(HL), m = pick([80, 160, 200, 240, 320, 400, 640]), n = pick([2, 3, 4]), t = n * x[1], r = m / Math.pow(2, n);
    return item('A <b>' + m + ' g</b> sample of ' + x[0] + ' has a half-life of <b>' + x[1] + ' ' + x[2] + '</b>. How much is left after <b>' + t + ' ' + x[2] + '</b>?',
      [fmt(r) + ' g', fmt(m / (2 * n)) + ' g', fmt(m - r) + ' g', fmt(m / Math.pow(2, n - 1)) + ' g'],
      ['', 'Half-lives don’t divide by 2 × ' + n + '. Each one halves what is left: halve ' + n + ' times.', 'That is how much DECAYED. The question asks what is left.', 'One halving short. Count the half-lives: ' + t + ' ÷ ' + x[1] + ' = ' + n + '.'],
      t + ' ÷ ' + x[1] + ' = <b>' + n + ' half-lives</b>. Halve ' + n + ' times: ' + m + (function () { var s = '', v = m; for (var i = 0; i < n; i++) { v /= 2; s += ' → ' + fmt(v); } return s; })() + ' g. <b>' + fmt(r) + ' g</b> is left.');
  }
  function findHL() {
    var n = pick([2, 3, 4]), h = pick([2, 5, 10, 12, 20]), u = pick(['days', 'years', 'hours']), m = pick([80, 160, 320, 400, 800]), t = n * h, f = Math.pow(2, n);
    return item('A sample decays from <b>' + m + ' g</b> to <b>' + fmt(m / f) + ' g</b> in <b>' + t + ' ' + u + '</b>. What is its half-life?',
      [h + ' ' + u, fmt(t / f) + ' ' + u, fmt(t / 2) + ' ' + u, t + ' ' + u],
      ['', 'That divided by ' + f + ' (the fraction). Divide the time by the NUMBER of half-lives (' + n + ').', 'That assumes only 2 half-lives passed. Count the halvings.', 'That is the whole time. Several half-lives passed.'],
      m + ' → ' + fmt(m / f) + ' g is ' + n + ' halvings, so <b>' + n + ' half-lives</b> passed. ' + t + ' ÷ ' + n + ' = <b>' + h + ' ' + u + '</b>.');
  }
  function frac() {
    var n = pick([2, 3, 4, 5]), d = Math.pow(2, n);
    return item('What fraction of a radioactive sample is still left after <b>' + n + ' half-lives</b>?', ['1/' + d, '1/' + (2 * n), '1/' + (d * 2), (d - 1) + '/' + d],
      ['', 'Not 1 ÷ (2 × ' + n + '). Multiply ½ by itself ' + n + ' times.', 'One halving too many.', 'That is the fraction that DECAYED.'],
      '½ for each half-life: ' + Array(n + 1).join('½ × ').replace(/ × $/, '') + ' = <b>1/' + d + '</b>.');
  }
  var DECAY = [['uranium-238', 238, 92, 'a', 'thorium'], ['radium-226', 226, 88, 'a', 'radon'], ['polonium-210', 210, 84, 'a', 'lead'], ['americium-241', 241, 95, 'a', 'neptunium'], ['radon-222', 222, 86, 'a', 'polonium'],
    ['carbon-14', 14, 6, 'b', 'nitrogen'], ['iodine-131', 131, 53, 'b', 'xenon'], ['strontium-90', 90, 38, 'b', 'yttrium'], ['cobalt-60', 60, 27, 'b', 'nickel'], ['thorium-234', 234, 90, 'b', 'protactinium']];
  function decay() {
    var x = pick(DECAY), A = x[1], Z = x[2], al = x[3] === 'a', r = al ? [A - 4, Z - 2] : [A, Z + 1], o = al ? [A, Z + 1] : [A - 4, Z - 2], s = al ? [A - 2, Z - 4] : [A, Z - 1];
    function t(p) { return 'mass number ' + p[0] + ', atomic number ' + p[1]; }
    return item('<b>' + x[0] + '</b> (atomic number ' + Z + ') gives off ' + (al ? 'an <b>alpha</b>' : 'a <b>beta</b>') + ' particle. What nucleus is left?',
      [t(r), t(o), t(s), t([A, Z])],
      ['', 'That is what ' + (al ? 'beta' : 'alpha') + ' decay would do.', al ? 'Mixed up: an alpha particle has mass 4 and charge 2, so the mass number drops by 4 and the atomic number by 2.' : 'Backward: in beta decay a neutron turns into a proton, so the atomic number goes UP by 1.', 'Something has to change: the particle carries ' + (al ? 'mass and charge' : 'charge') + ' away.'],
      (al ? 'Alpha = ⁴₂He: top ' + A + ' − 4 = ' + r[0] + ', bottom ' + Z + ' − 2 = ' + r[1] : 'Beta = an electron, ⁰₋₁e: the top stays ' + A + ', the bottom goes ' + Z + ' + 1 = ' + r[1]) + '. Atomic number ' + r[1] + ' is <b>' + x[4] + '-' + r[0] + '</b>.');
  }
  var FACTS = [
    ['Which radiation is stopped by a sheet of paper?', ['Alpha', 'Beta', 'Gamma', 'None of them'], 'Alpha particles are big and slow (helium nuclei), so paper or skin stops them. Beta needs aluminum; gamma needs thick lead or concrete.'],
    ['Which radiation has no mass and no charge?', ['Gamma', 'Alpha', 'Beta', 'A neutron'], 'Gamma rays are pure energy (light), so they carry no mass and no charge.'],
    ['Which radiation goes the deepest and needs thick lead or concrete to stop it?', ['Gamma', 'Alpha', 'Beta', 'They are all stopped by paper'], 'Gamma has no mass or charge, so it passes through the most material.'],
    ['A beta particle is…', ['a fast electron', 'a helium nucleus', 'a ray of pure energy', 'a proton'], 'In beta decay a neutron turns into a proton and shoots out an electron.'],
    ['An alpha particle is…', ['a helium nucleus (2 protons, 2 neutrons)', 'a fast electron', 'a ray of pure energy', 'one neutron'], 'Alpha = ⁴₂He: 2 protons and 2 neutrons.'],
    ['Splitting a big nucleus (like uranium-235) into smaller ones is called…', ['fission', 'fusion', 'alpha decay', 'ionization'], 'Fission = splitting (think “fissure,” a crack). Nuclear power plants use fission.'],
    ['Joining small nuclei (like hydrogen) into a bigger one, the way the Sun makes energy, is called…', ['fusion', 'fission', 'beta decay', 'combustion'], 'Fusion = joining (think “fuse together”). It powers the Sun and other stars.'],
    ['After one half-life, how many of the atoms in a sample have decayed?', ['About half', 'Exactly half', 'All of them', 'None of them'], 'Each atom decays at random, so it is ABOUT half. With huge numbers of atoms it gets very close to exactly half.'],
    ['Heating a radioactive sample or putting it in lead changes its half-life by…', ['nothing: the half-life stays the same', 'making it shorter', 'making it longer', 'stopping the decay'], 'A half-life belongs to the nucleus. Heat, pressure, and shielding don’t change it. Lead only blocks the radiation that comes out.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about what each kind of radiation is made of.', 'Think about what each kind of radiation is made of.', 'Think about what each kind of radiation is made of.'], x[2]); }
  var ISO = [['carbon-14', 14, 6], ['nitrogen-15', 15, 7], ['uranium-235', 235, 92], ['cobalt-60', 60, 27], ['iodine-131', 131, 53], ['strontium-90', 90, 38], ['oxygen-18', 18, 8], ['chlorine-37', 37, 17]];
  function neut() {
    var x = pick(ISO), n = x[1] - x[2];
    return item('How many <b>neutrons</b> are in one atom of <b>' + x[0] + '</b> (atomic number ' + x[2] + ')?', [String(n), String(x[2]), String(x[1]), String(x[1] + x[2])],
      ['', 'That is the number of PROTONS (the atomic number).', 'That is the mass number: protons + neutrons together.', 'Subtract, don’t add: mass number − atomic number.'],
      'Neutrons = mass number − atomic number = ' + x[1] + ' − ' + x[2] + ' = <b>' + n + '</b>.');
  }
  function bank() {
    var out = [], makers = [left, left, left, findHL, findHL, frac, decay, decay, fact, fact, neut];
    for (var k = 0; k < 4; k++) makers.forEach(function (m) { var x = null; for (var tries = 0; tries < 6 && !x; tries++) x = m(); if (x) out.push(x); });
    return out;
  }

  // ---------- the road picture ----------
  function SX(k) { return 92 + k * 118; }
  var HEAD = 54, LANE = 62, GLOW = '#7CFC6A', DEAD = '#4a4f63';
  function fresh() { var a = []; for (var i = 0; i < N0; i++) a.push(1); return a; }
  function count(a) { return a.reduce(function (s, x) { return s + x; }, 0); }

  window.CHEM_HALF = function (api) {
    var TEAMS = api.TEAMS;
    function truck(col, alive, dec, delay, fade) {      // drawn with its left edge at 0
      var s = '<rect x="0" y="0" width="56" height="40" rx="7" fill="#1b1e3a" stroke="' + col + '" stroke-width="3"/><circle cx="12" cy="44" r="5" fill="#94a3b8"/><circle cx="44" cy="44" r="5" fill="#94a3b8"/>';
      for (var i = 0; i < N0; i++) {
        var cx = 9 + (i % 4) * 12.6, cy = 7 + Math.floor(i / 4) * 8.8, on = alive[i], d = dec && dec.indexOf(i) >= 0;
        if (d && delay != null) {
          var b = (delay + Math.random() * 1.2).toFixed(2) + 's';
          s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="3.6" fill="' + GLOW + '"><animate attributeName="fill" values="' + GLOW + ';#fff;' + DEAD + '" dur=".5s" begin="' + b + '" fill="freeze"/><animate attributeName="r" values="3.6;6;3.6" dur=".5s" begin="' + b + '" fill="freeze"/></circle>';
        } else s += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="3.6" fill="' + (on ? GLOW : DEAD) + '"' + (on && fade ? '><animate attributeName="opacity" to="0" dur=".6s" begin="' + fade + '" fill="freeze"/></circle>' : '/>');
      }
      return s;
    }
    function pic(G, ph) {
      var n = G.score.length, H = HEAD + n * LANE + 6, still = api.calm(), s = '<svg viewBox="0 0 600 ' + H + '" role="img" aria-label="Each team’s truck of atoms on the road to the hospitals" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      STOPS.forEach(function (st, k) { s += '<text x="' + SX(k) + '" y="22" text-anchor="middle" font-size="16" font-weight="800" fill="#e7e9ff">' + st[0] + '</text><text x="' + SX(k) + '" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#f5c537">' + (st[1] ? st[1] + ' each' : 'start') + '</text>'; });
      for (var t = 0; t < n; t++) {
        var y0 = HEAD + t * LANE, h = G.hl[t], ev = ph === 'show' ? h.ev : null, col = TEAMS[t][1];
        s += '<line x1="56" y1="' + (y0 + 52) + '" x2="590" y2="' + (y0 + 52) + '" stroke="#3a3f5c" stroke-width="3" stroke-dasharray="10 8"/>';
        STOPS.forEach(function (st, k) { s += '<circle cx="' + SX(k) + '" cy="' + (y0 + 52) + '" r="4" fill="#3a3f5c"/>'; });
        s += '<text x="6" y="' + (y0 + 32) + '" font-size="20">' + (G.solo ? '⭐' : TEAMS[t][2]) + '</text>';
        if (!ev) { s += '<g transform="translate(' + (SX(h.stop) - 28) + ' ' + (y0 + 4) + ')">' + truck(col, h.alive, null) + '</g>'; continue; }
        if (ev.sold != null) {      // delivered: the truck at the stop, atoms fade, money pops, then a fresh truck waits at the lab next round
          s += '<g transform="translate(' + (SX(ev.from) - 28) + ' ' + (y0 + 4) + ')">' + truck(col, ev.before, null, null, still ? null : '.6s') + '</g>' +
            '<text x="' + (SX(ev.from) + 34) + '" y="' + (y0 + 26) + '" font-size="18" font-weight="900" fill="#f5c537">+' + ev.sold + (still ? '' : '<animate attributeName="y" from="' + (y0 + 40) + '" to="' + (y0 + 22) + '" dur=".8s" fill="freeze"/>') + '</text>';
          continue;
        }
        var x0 = SX(ev.from) - 28, x1 = SX(ev.to) - 28;
        if (still) { s += '<g transform="translate(' + x1 + ' ' + (y0 + 4) + ')">' + truck(col, h.alive, null) + '</g>'; continue; }
        s += '<g transform="translate(' + x0 + ' ' + (y0 + 4) + ')">' + (x1 !== x0 ? '<animateTransform attributeName="transform" type="translate" from="' + x0 + ' ' + (y0 + 4) + '" to="' + x1 + ' ' + (y0 + 4) + '" dur="1.4s" begin=".2s" fill="freeze"/>' : '') + truck(col, ev.before, ev.dec, 0.5) + '</g>';
      }
      return s + '</svg>';
    }
    function lines(G) {
      return '<div style="display:grid;gap:4px;margin-top:8px;font-size:16px">' + G.hl.map(function (h, t) {
        var e = h.ev; if (!e) return '';
        var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0];
        if (e.sold != null) return '<div><b>' + who + '</b> delivered <b>' + at(e.n0) + '</b> at the ' + STOPS[e.from][0] + ' × ' + STOPS[e.from][1] + ' = <b>+' + e.sold + '</b>' + (e.auto ? ' (last round: delivered where it was)' : '') + '. A fresh batch of 16 waits at the lab.</div>';
        var why = { exp: 'express route (half a half-life, about 29% decay)', norm: 'one half-life (each atom: 50% chance)', det: 'detour (1½ half-lives, about 65% decay)', wait: 'no answers, so the truck waited, but one half-life still passed' }[e.kind];
        return '<div><b>' + who + '</b>: ' + why + ': <b>' + e.n0 + ' → ' + at(e.n1) + '</b> (expected about ' + fmt(e.n0 * (1 - e.p)) + ')' + (e.to !== e.from ? ', now at the ' + STOPS[e.to][0] : '') + '.' + (e.n1 === 0 ? ' 💨 Every atom decayed: a fresh batch waits at the lab.' : '') + '</div>';
      }).join('') + '</div><div class="cpsm" style="text-align:center;margin-top:6px">Each atom decays at random, so the count only comes out ABOUT half. The half-life never changes.</div>';
    }
    function legend() { return '<div class="cpsm" style="text-align:center;margin-top:6px">🚚 Hold: drive on, one half-life passes (each atom has a 50% chance to decay). ⚡ 75%+ right: express, half a half-life. 🐢 Under half right: detour, 1½ half-lives. 🏥 Deliver: sell every atom at this stop’s price.</div>'; }
    return { half: {
      title: 'Half-Life Hold or Fold', icon: '☢️', rounds: 10, secs: 45,
      qfrom: 'Questions: Unit 3 nuclear chemistry (half-life math, alpha and beta decay, radiation types, fission and fusion, isotopes), with fresh numbers every game.',
      blurb: 'Drive a truck of medical isotope atoms to the hospitals. Farther pays more, but every half-life about half your atoms decay. Hold or deliver?',
      soloNote: 'Drive your atoms farther for a bigger price, or deliver before they decay. Right answers take the express route.',
      how: ['Your team’s truck starts at the lab with 16 atoms of a medical isotope. Each stop pays more per atom: Clinic 50, Hospital 110, City 240, Research 500.',
        'Every round, everyone answers AND votes: 🚚 Hold (drive to the next stop) or 🏥 Deliver (sell your atoms here, and a fresh batch of 16 waits at the lab).',
        'Driving takes one half-life: each atom has a 50% chance to decay. It is random, so you lose ABOUT half.',
        '75% or more right: ⚡ express route, only half a half-life (about 29% decay). Under half right: 🐢 detour, 1½ half-lives (about 65% decay).',
        'If all your atoms decay, you start over at the lab. On the last round, every truck delivers where it is.'],
      solo: ['Your truck starts at the lab with 16 atoms. Each stop pays more per atom: Clinic 50, Hospital 110, City 240, Research 500.',
        'Every round, pick your answer AND 🚚 Hold (drive on) or 🏥 Deliver (sell here; a fresh batch of 16 waits at the lab).',
        'Driving takes one half-life: each atom has a 50% chance to decay.', 'A right answer takes the ⚡ express route (half a half-life, about 29% decay). A wrong answer is a 🐢 detour (1½ half-lives, about 65%).',
        'If every atom decays, you start over at the lab. The last round delivers where you are.'],
      bank: function () { return bank(); },
      init: function (G) { G.hl = G.score.map(function () { return { stop: 0, alive: fresh() }; }); },
      rows: function () { return [{ key: 'm', title: '☢️ Hold or deliver?', def: 'h', opts: [['h', '🚚 Hold: drive to the next stop'], ['d', '🏥 Deliver: sell every atom here']] }]; },
      pubx: function (q, it, G) { q.hl = G.hl.map(function (h) { return [h.stop, count(h.alive)]; }); q.last = G.i + 1 >= G.deck.length; },
      score: function (G, it, st, solo, last) {
        var pts = [], note = [];
        if (!G.hl) this.init(G);
        st.forEach(function (s, t) {
          var h = G.hl[t], n0 = count(h.alive), before = h.alive.slice(), e = { from: h.stop, to: h.stop, before: before, n0: n0 }, p = Math.round(20 * s.mult);
          var act = s.n ? api.vote(s, 'm', 'h') : 'wait';
          if (act === 'd' && h.stop === 0) act = 'h';
          if (act === 'h' && h.stop === STOPS.length - 1) act = 'd';
          if (act === 'd') { e.sold = n0 * STOPS[h.stop][1]; p += e.sold; h.alive = fresh(); h.stop = 0; note.push(api.teamChip(t) + ' delivered for +' + e.sold); }
          else {
            e.kind = act === 'wait' ? 'wait' : s.mult >= 0.75 - 1e-9 ? 'exp' : s.mult < 0.5 - 1e-9 ? 'det' : 'norm';
            e.p = e.kind === 'exp' ? P_EXP : e.kind === 'det' ? P_DET : P_NORM; e.dec = [];
            h.alive = h.alive.map(function (a, i) { if (a && Math.random() < e.p) { e.dec.push(i); return 0; } return a; });
            if (act !== 'wait') h.stop++; e.to = h.stop; e.n1 = count(h.alive);
            note.push(api.teamChip(t) + ': ' + n0 + ' → ' + at(e.n1));
            if (e.n1 === 0) { h.alive = fresh(); h.stop = 0; }
            else if (last && STOPS[h.stop][1]) { var v = e.n1 * STOPS[h.stop][1]; p += v; note.push(api.teamChip(t) + ' delivered on the last round for +' + v); e.lastSold = v; }
          }
          h.ev = e; pts.push(p);
        });
        return { pts: pts, note: note.join(' · ') };
      },
      board: function (G, it, ph) {
        if (!G.hl) this.init(G);
        var last = G.i + 1 >= G.deck.length;
        return (ph === 'ask' && last ? '<span class="cptag gold">⚠️ Last round: every truck delivers where it ends up.</span>' : '') + pic(G, ph) + (ph === 'show' ? lines(G) : legend());
      },
      pad: function (q, t) {
        if (!q.hl || t == null || !q.hl[t]) return '';
        var h = q.hl[t], st = STOPS[h[0]];
        return '<p class="cpbig">🚚 Your truck: <b>' + at(h[1]) + '</b> at the <b>' + st[0] + '</b>' + (st[1] ? ' (pays ' + st[1] + ' each = ' + h[1] * st[1] + ')' : '') + '.' + (h[0] < STOPS.length - 1 ? ' Next stop pays ' + STOPS[h[0] + 1][1] + ' each.' : ' This is the last stop.') + (q.last ? ' <b>Last round!</b>' : '') + '</p>';
      }
    } };
  };
})();
