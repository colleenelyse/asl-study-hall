/* 🏭 Sort Factory (2026-12-15): idea 3 on dev/chem-game-ideas-2026-12-15.html, a Unit 5 sorting game for the class pack + solo.
   - Every round: four items ride the conveyor belt. Matter belt: Element / Compound / Homogeneous mixture / Heterogeneous mixture.
     Change belt: Physical change / Chemical change. Teams vote a bin for each item.
   - Streak: a team's belt speeds up with every right sort in a row (15, 20, 25, 30, 35 points per item). A wrong sort only ends the speed-up.
   - Cards: ⚡ speed-up (the next item pays double), 🧊 jam (a wrong sort on that item doesn't end your streak).
   - Answers matter: 75%+ right = a spare jam (your first wrong sort of the round doesn't end your streak); under half right = the belt slips (streak bonus is capped at +10).
   - Plus up to 20 for answers. Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var MAT = { el: 'Element', cmp: 'Compound', homo: 'Homogeneous mixture', hetero: 'Heterogeneous mixture' }, CHG = { p: 'Physical change', c: 'Chemical change' };
  // [name, emoji, bin, why]
  var M = [
    ['Gold ring (pure gold)', '💍', 'el', 'Gold is element Au: only gold atoms.'], ['Oxygen gas', '🫧', 'el', 'Oxygen gas is O₂: two atoms stuck together, but both are oxygen.'], ['Aluminum foil', '🪙', 'el', 'Aluminum foil is element Al.'],
    ['Helium in a balloon', '🎈', 'el', 'Helium is element He.'], ['Diamond', '💎', 'el', 'Diamond is pure carbon (C): one kind of atom.'], ['Copper wire', '🔌', 'el', 'Copper is element Cu.'], ['Iron nail (pure iron)', '🔩', 'el', 'Iron is element Fe.'],
    ['Pure water', '💧', 'cmp', 'Water is H₂O: hydrogen and oxygen bonded in a fixed ratio.'], ['Table salt', '🧂', 'cmp', 'Salt is NaCl: sodium and chlorine bonded together.'], ['Sugar', '🍬', 'cmp', 'Sugar is C₁₂H₂₂O₁₁: three elements bonded together.'],
    ['Carbon dioxide', '☁️', 'cmp', 'CO₂: carbon and oxygen bonded together.'], ['Baking soda', '🥄', 'cmp', 'Baking soda is NaHCO₃: one substance made of several elements.'], ['Rust', '🟫', 'cmp', 'Rust is iron oxide (Fe₂O₃).'], ['Ammonia', '🧴', 'cmp', 'Ammonia is NH₃: nitrogen and hydrogen bonded.'],
    ['Salt water', '🌊', 'homo', 'The salt dissolves: every drop is the same. A solution.'], ['Air', '🌬️', 'homo', 'Air is mostly N₂ and O₂, evenly mixed: you can’t see separate parts.'], ['Kool-Aid', '🥤', 'homo', 'The powder dissolves evenly. A solution.'],
    ['Brass', '🎺', 'homo', 'Brass is copper and zinc melted and mixed evenly: an alloy is a homogeneous mixture.'], ['Vinegar', '🍶', 'homo', 'Acetic acid dissolved evenly in water.'], ['Sweet tea', '🍵', 'homo', 'The sugar and tea dissolve evenly.'],
    ['Sand and water', '🏖️', 'hetero', 'You can see the sand settle out: the parts aren’t spread evenly.'], ['Trail mix', '🥜', 'hetero', 'You can see and pick out the different pieces.'], ['Italian dressing', '🥗', 'hetero', 'The oil and vinegar separate into layers.'],
    ['Granite', '🪨', 'hetero', 'You can see different colored crystals in the rock.'], ['Chocolate chip cookie', '🍪', 'hetero', 'You can see the chips: every bite is different.'], ['Cereal in milk', '🥣', 'hetero', 'You can see the cereal pieces in the milk.'], ['Pizza', '🍕', 'hetero', 'You can see the different toppings and parts.']];
  var X = [
    ['Ice melting', '🧊', 'p', 'Still H₂O. Only the state changed.'], ['Cutting paper', '✂️', 'p', 'Smaller pieces, same paper.'], ['Sugar dissolving in water', '☕', 'p', 'The sugar is still sugar. It can be evaporated back.'], ['Boiling water', '♨️', 'p', 'Liquid water becomes water vapor: the same substance.'],
    ['Crushing a can', '🥫', 'p', 'The shape changes, not the metal.'], ['Breaking a glass', '🍷', 'p', 'Smaller pieces of the same glass.'], ['Bending a wire', '🧵', 'p', 'The shape changes, not the substance.'], ['Water freezing', '❄️', 'p', 'Still water, now solid.'], ['Dew forming on grass', '🌿', 'p', 'Water vapor condenses to liquid water: same substance.'],
    ['Wood burning', '🔥', 'c', 'New substances (ash, CO₂, smoke) form: a chemical change.'], ['Iron rusting', '🔩', 'c', 'Iron and oxygen make iron oxide: a new substance.'], ['Baking a cake', '🎂', 'c', 'The batter turns into something new: gas, color and texture change for good.'], ['Milk going sour', '🥛', 'c', 'New substances with a new smell and taste.'],
    ['Silver tarnishing', '🍴', 'c', 'Silver reacts with sulfur in air: a new substance.'], ['An egg frying', '🍳', 'c', 'The proteins change for good: it can’t go back to raw.'], ['A banana ripening', '🍌', 'c', 'New substances make the new color, smell and taste.'], ['Baking soda + vinegar fizzing', '🌋', 'c', 'A gas (CO₂) forms: a new substance.'],
    ['Fireworks exploding', '🎆', 'c', 'Light, heat and new substances form.'], ['A leaf changing color', '🍂', 'c', 'Chlorophyll breaks down and new pigments show.'], ['Digesting food', '🍔', 'c', 'Enzymes break food into new molecules.']];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why, u) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: u || '5' } : null; }

  // ---------- questions ----------
  function qClass() { var t = pick(M), o = Object.keys(MAT).filter(function (k) { return k !== t[2]; });
    return item('<b>' + t[0] + '</b> is a…', [MAT[t[2]]].concat(o.map(function (k) { return MAT[k]; })), ['', 'Ask: one kind of particle, or more than one?', 'Ask: one kind of particle, or more than one?', 'Ask: one kind of particle, or more than one?'], t[3] + ' So it is a <b>' + MAT[t[2]].toLowerCase() + '</b>.'); }
  function qWhichIs() { var k = pick(Object.keys(MAT)), r = pick(M.filter(function (x) { return x[2] === k; })), o = shuffle(M.filter(function (x) { return x[2] !== k; })).slice(0, 3);
    return item('Which one is a <b>' + MAT[k].toLowerCase() + '</b>?', [r[0]].concat(o.map(function (x) { return x[0]; })), ['', 'That is a ' + MAT[o[0][2]].toLowerCase() + '.', 'That is a ' + MAT[o[1][2]].toLowerCase() + '.', 'That is a ' + MAT[o[2][2]].toLowerCase() + '.'], r[3]); }
  function qChange() { var t = pick(X), o = t[2] === 'p' ? 'c' : 'p'; return item('<b>' + t[0] + '</b>: physical or chemical change?', [CHG[t[2]], CHG[o], 'Neither: nothing changes', 'Both at the same time'], ['', 'Ask: is there a NEW substance?', 'Something does change here.', 'It is one or the other.'], t[3] + ' <b>' + CHG[t[2]] + '</b>.'); }
  var FACTS = [['Which is a sign of a CHEMICAL change?', ['A gas bubbles off and a new color appears', 'Ice melts', 'Paper is cut in half', 'Sugar dissolves'], 'Gas, a new color, light, heat and a new smell can be signs of a new substance forming.'],
    ['A mixture differs from a compound because in a mixture…', ['the parts keep their own properties and aren’t bonded in a fixed ratio', 'the parts are bonded in a fixed ratio', 'it is always a liquid', 'it is made of only one element'], 'Compounds are bonded in a fixed ratio. Mixtures can be separated by physical means.'],
    ['What makes a mixture HOMOGENEOUS?', ['It looks the same throughout', 'You can see different parts', 'It is a solid', 'It has only one element'], 'Homogeneous = the same all the way through (a solution). Heterogeneous = you can see different parts.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about new substances.', 'Think about new substances.', 'Think about new substances.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qClass, qClass, qWhichIs, qWhichIs, qChange, qChange, fact].forEach(function (m) { var x = m(); if (x) out.push(x); }); return out; }

  function round(i) {
    var matter = i % 2 === 0 ? Math.random() < 0.7 : Math.random() < 0.3, pool = matter ? M : X, bins = matter ? MAT : CHG, ks = Object.keys(bins), its = [];
    var byBin = {}; pool.forEach(function (x) { (byBin[x[2]] = byBin[x[2]] || []).push(x); });
    var need = shuffle(ks); while (its.length < 4) { var k = need[its.length % need.length], c = pick(byBin[k]); if (its.indexOf(c) < 0) its.push(c); }
    its = shuffle(its); var cards = ['speed', 'jam', null, null].sort(function () { return Math.random() - 0.5; });
    return { id: i + '-' + Math.random().toString(36).slice(2, 7), matter: matter, bins: ks, its: its.map(function (x, k) { return { n: x[0], e: x[1], b: x[2], why: x[3], card: cards[k] }; }) };
  }

  window.CHEM_SORT = function (api) {
    var TEAMS = api.TEAMS;
    function label(r, b) { return (r.matter ? MAT : CHG)[b]; }
    function st(G) { if (!G.sfs) G.sfs = G.score.map(function () { return 0; }); return G.sfs; }
    function belt(G, it, ph) {
      var r = it.sf, show = ph === 'show', still = api.calm(), s = '<svg viewBox="0 0 600 150" role="img" aria-label="A conveyor belt with four items" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      s += '<rect x="10" y="96" width="580" height="16" rx="8" fill="#334155"/>';
      for (var k = 0; k < 30; k++) s += '<line x1="' + (24 + k * 19) + '" y1="98" x2="' + (24 + k * 19) + '" y2="110" stroke="#475569" stroke-width="2">' + (still ? '' : '<animate attributeName="x1" from="' + (24 + k * 19) + '" to="' + (43 + k * 19) + '" dur="1.2s" repeatCount="indefinite"/><animate attributeName="x2" from="' + (24 + k * 19) + '" to="' + (43 + k * 19) + '" dur="1.2s" repeatCount="indefinite"/>') + '</line>';
      r.its.forEach(function (x, j) {
        var cx = 75 + j * 150, c = x.card === 'speed' ? '#fbbf24' : x.card === 'jam' ? '#60a5fa' : '#475569';
        s += '<g transform="translate(' + cx + ' 0)"><rect x="-62" y="8" width="124" height="82" rx="10" fill="#1b2140" stroke="' + c + '" stroke-width="' + (x.card ? 3 : 1.5) + '"/><text x="0" y="46" text-anchor="middle" font-size="30">' + x.e + '</text>' +
          '<foreignObject x="-60" y="52" width="120" height="38"><div xmlns="http://www.w3.org/1999/xhtml" style="color:#e2e8f0;font-size:12.5px;font-weight:700;text-align:center;line-height:1.15">' + x.n + '</div></foreignObject>' +
          (x.card ? '<text x="50" y="26" text-anchor="end" font-size="16">' + (x.card === 'speed' ? '⚡' : '🧊') + '</text>' : '') +
          (show ? '<text x="0" y="132" text-anchor="middle" font-size="13" font-weight="800" fill="#5eead4"' + (still ? '' : ' opacity="0"') + '>' + label(r, x.b).replace(' mixture', '').replace(' change', '') + (still ? '' : '<set attributeName="opacity" to="1" begin="' + (0.3 + j * 0.5).toFixed(1) + 's" fill="freeze"/>') + '</text>' : '') + '</g>';
      });
      return s + '</svg><div class="cpsm" style="text-align:center;margin-top:4px">⚡ speed-up: the next item pays double · 🧊 jam: a wrong sort here doesn’t end your streak</div>';
    }
    function lines(G, it) {
      var r = it.sf, res = (G.sf || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px">' + r.its.map(function (x, j) { return '<div>' + x.e + ' <b>' + x.n + '</b>: ' + label(r, x.b) + '. ' + x.why + '</div>'; }).join('') + res.map(function (o, t) {
        if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
        return '<div><b>' + who + '</b>: ' + o.seq.map(function (v) { return v ? '✅' : '❌'; }).join(' ') + ' · streak 🔥' + o.streak + (o.spare ? ' (spare jam used)' : '') + (o.cap ? ' (belt slipped: bonus capped)' : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>';
    }
    return { sort: {
      title: 'Sort Factory', icon: '🏭', rounds: 8, secs: 75,
      qfrom: 'Questions: Unit 5 (element, compound or mixture; physical or chemical change), fresh every game.',
      blurb: 'Sort the items on the conveyor belt into the right bins. A streak speeds up the belt and the points.',
      soloNote: 'Sort each item into its bin. Every right one in a row pays more.',
      how: ['Every round: four items ride the belt. Vote a bin for each: Element, Compound, Homogeneous or Heterogeneous mixture, or Physical or Chemical change.', 'A streak speeds up your belt: each right sort in a row pays more (15, 20, 25, 30, 35). A wrong sort ends the streak, not your points.',
        '⚡ speed-up card: that item pays double. 🧊 jam card: a wrong sort on that item doesn’t end your streak.', '75% or more right: a spare jam (your first wrong sort of the round doesn’t end your streak). Under half right: the belt slips, so the streak bonus is capped at +10.', 'Plus up to 20 for right answers.'],
      solo: ['Every round: four items ride the belt. Pick a bin for each.', 'Each right sort in a row pays more (15, 20, 25, 30, 35). A wrong sort ends the streak, not your points.', '⚡ speed-up card: that item pays double. 🧊 jam card: a wrong sort there doesn’t end your streak.',
        'A right answer gives a spare jam. A wrong answer makes the belt slip (streak bonus capped at +10).', 'Plus 20 for a right answer.'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.sf = round(i); },
      rows: function (q) { var r = q.sf; if (!r) return []; return r.its.map(function (x, j) { return { key: 'i' + j, title: x.e + ' ' + x.n + (x.card === 'speed' ? ' ⚡' : x.card === 'jam' ? ' 🧊' : ''), def: r.bins[0], opts: r.bins.map(function (b) { return [b, label(r, b)]; }) }; }); },
      pubx: function (q, it) { var r = it.sf; q.sf = { matter: r.matter, bins: r.bins, its: r.its.map(function (x) { return { n: x.n, e: x.e, card: x.card }; }) }; },
      pad: function () { return '<div class="cpsm" style="text-align:center">Sort each item into a bin. ⚡ pays double, 🧊 protects your streak.</div>'; },
      score: function (G, it, sx) {
        var r = it.sf, S = st(G); G.sf = G.sf || {};
        if (!G.sf[r.id]) G.sf[r.id] = sx.map(function (s, t) {
          if (!s.n) return { none: 1, pts: 0 };
          var streak = S[t], spare = s.mult >= 0.75 - 1e-9, cap = s.mult < 0.5 - 1e-9, seq = [], pts = Math.round(20 * s.mult), used = false;
          r.its.forEach(function (x, j) {
            var ok = api.vote(s, 'i' + j, r.bins[0]) === x.b, base = 15 + 5 * Math.min(streak, 4); if (cap) base = Math.min(base, 25);
            if (ok) { pts += base * (x.card === 'speed' ? 2 : 1); streak++; } else { if (x.card === 'jam' || (spare && !used)) { if (x.card !== 'jam') used = true; } else streak = 0; }
            seq.push(ok);
          });
          S[t] = streak; return { seq: seq, streak: streak, spare: used, cap: cap, pts: pts };
        });
        var res = G.sf[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + ' ' + o.seq.filter(Boolean).length + '/4 🔥' + o.streak; }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.sf; return '<div class="cpsm" style="text-align:center;margin-bottom:6px">' + (r.matter ? 'Matter belt: Element · Compound · Homogeneous mixture · Heterogeneous mixture' : 'Change belt: Physical change · Chemical change') + '</div>' + belt(G, it, ph) + (ph === 'show' ? lines(G, it) : ''); }
    } };
  };
})();
