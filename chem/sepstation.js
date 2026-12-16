/* 🔬 Separation Station (2026-12-15): idea 4 on dev/chem-game-ideas-2026-12-15.html, a Unit 5 separating-mixtures game for the class pack + solo.
   - Every round: a mystery mixture and what you want out of it. Teams plan the line: Step 1, Step 2, Step 3 (or "Done, that's all I need").
     Tools: 🧲 magnet, 🧻 filter, ☀️ evaporate, ⚗️ distill, 🖍️ chromatography. Some mixtures need one step, some two or three, in the right order.
   - Reveal: the machine runs the right line and pours out each part, and each team's line is checked step by step.
   - Scoring: 25 per right step, +40 for a perfect line (every step right and nothing extra), plus up to 20 for answers.
   - Chance: 🔥 a rush order card (some rounds): a perfect line pays ×1.5, but a wrong step costs 20. Under half right = no rush bonus.
   - Teams score by share right, so no one player sinks a team. */
(function () {
  'use strict';
  var TOOL = { mag: ['🧲', 'Magnet'], fil: ['🧻', 'Filter'], cry: ['☀️', 'Evaporate'], dis: ['⚗️', 'Distill'], chr: ['🖍️', 'Chromatography'], done: ['✅', 'Done: I have what I want'] };
  var ONE = [
    ['Sand and iron filings (you want the iron)', 'mag', 'Iron is magnetic and sand is not.'], ['Sulfur powder and iron filings (you want the iron)', 'mag', 'Only the iron sticks to a magnet.'], ['Paper clips mixed into rice (you want the clips)', 'mag', 'Steel paper clips are magnetic.'],
    ['Sand and water (you want the sand)', 'fil', 'Sand doesn’t dissolve, so the filter catches it and the water passes through.'], ['Chalk dust in water (you want the chalk)', 'fil', 'Chalk doesn’t dissolve, so the filter traps it.'], ['Coffee grounds and coffee (you want the coffee)', 'fil', 'The grounds don’t dissolve: filtration.'],
    ['Salt water (you want the salt)', 'cry', 'Salt is dissolved, so a filter can’t catch it. Evaporate the water and salt crystals are left.'], ['Sugar water (you want the sugar)', 'cry', 'The sugar is dissolved. Evaporate the water to get the sugar crystals back.'],
    ['Salt water (you want drinkable water)', 'dis', 'Boil it: water turns to steam and leaves the salt behind; cool the steam to collect pure water.'], ['Alcohol and water (you want the alcohol)', 'dis', 'Alcohol boils at a lower temperature, so it boils off first.'], ['Ocean water (you want fresh water)', 'dis', 'The salts are dissolved, so collect the water by boiling and cooling it.'],
    ['Black ink (you want to see the dyes in it)', 'chr', 'Different dyes travel up wet paper at different speeds, so they spread into separate colors.'], ['Green leaf pigments (you want to see them separately)', 'chr', 'Chromatography separates pigments by how far each travels up the paper.'], ['A marker’s color (you want to see which dyes make it)', 'chr', 'The dyes in the marker climb the paper at different speeds.']];
  var MULTI = [
    ['Sand, salt and iron filings (you want the salt)', ['mag', 'fil', 'cry'], ['Pull the iron out with a magnet first.', 'Add water: the salt dissolves, the sand doesn’t. Filter to catch the sand.', 'Evaporate the water from the salt water to get the salt.']],
    ['Iron filings, sand and sugar (you want the sugar)', ['mag', 'fil', 'cry'], ['A magnet removes the iron.', 'Add water so the sugar dissolves; filter out the sand.', 'Evaporate the water to get the sugar crystals.']],
    ['Gravel, salt and water (you want the water)', ['fil', 'dis'], ['Filter out the gravel; it doesn’t dissolve.', 'Distill the salt water: boil it and collect the water vapor as pure water.']],
    ['Nails, sand and salt water (you want the salt)', ['mag', 'fil', 'cry'], ['A magnet takes the nails.', 'Filter out the sand.', 'Evaporate the water so the salt is left.']],
    ['Muddy salt water (you want clean drinking water)', ['fil', 'dis'], ['Filter out the mud: it doesn’t dissolve.', 'Distill the salty water to collect pure water.']],
    ['Iron filings in ink water (you want the iron, then the ink’s dyes)', ['mag', 'chr'], ['Pull the iron out with a magnet.', 'Chromatography shows the separate dyes in the ink.']]];
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(c) { var s = {}; return c.every(function (x) { if (s[x]) return false; s[x] = 1; return true; }); }
  function item(q, c, w, why) { return uniq(c) ? { q: q, c: c, a: 0, w: w, why: why, unit: '5' } : null; }
  function nm(k) { return TOOL[k][0] + ' ' + TOOL[k][1]; }

  function round(i) {
    var multi = i > 0 && Math.random() < 0.55, mx, steps, why, title;
    if (multi) { mx = pick(MULTI); title = mx[0]; steps = mx[1]; why = mx[2]; } else { mx = pick(ONE); title = mx[0]; steps = [mx[1]]; why = [mx[2]]; }
    return { id: i + '-' + Math.random().toString(36).slice(2, 7), title: title, steps: steps, why: why, rows: 3, rush: Math.random() < 0.25 };
  }

  // ---------- questions ----------
  function qTool() { var m = pick(ONE), o = shuffle(['mag', 'fil', 'cry', 'dis', 'chr'].filter(function (k) { return k !== m[1]; })).slice(0, 3);
    return item('<b>' + m[0] + '</b>. Which method?', [nm(m[1])].concat(o.map(nm)), ['', 'Look at which property is different between the parts.', 'Look at which property is different between the parts.', 'Look at which property is different between the parts.'], m[2] + ' So use the <b>' + TOOL[m[1]][1].toLowerCase() + '</b>.'); }
  function qFirst() { var m = pick(MULTI.filter(function (x) { return x[1].length >= 2; })), o = shuffle(['mag', 'fil', 'cry', 'dis', 'chr'].filter(function (k) { return k !== m[1][0]; })).slice(0, 3);
    return item('<b>' + m[0] + '</b>. What is the FIRST step?', [nm(m[1][0])].concat(o.map(nm)), ['', 'Something else has to come out first.', 'Something else has to come out first.', 'Something else has to come out first.'], m[2][0] + ' Then: ' + m[1].slice(1).map(function (k) { return TOOL[k][1].toLowerCase(); }).join(', then ') + '.'); }
  var FACTS = [['Why can’t you filter the salt out of salt water?', ['The salt is dissolved, so it passes through the filter', 'Salt is magnetic', 'Salt is too heavy', 'Filters only work on gases'], 'Dissolved particles are smaller than the filter’s holes, so they pass right through.'],
    ['What property does distillation use?', ['Different boiling points', 'Different colors', 'Magnetism', 'Different sizes of crystals'], 'The part with the lower boiling point turns to vapor first, then is cooled and collected.'],
    ['What property does chromatography use?', ['Different parts travel at different speeds', 'Different melting points', 'Magnetism', 'Different densities'], 'Different dyes stick to the paper differently, so they climb at different speeds and spread out.'],
    ['Separating a mixture is a…', ['physical change: nothing new is made', 'chemical change', 'nuclear change', 'combustion'], 'The parts keep their identity, so mixtures are separated by physical means.']];
  function fact() { var x = pick(FACTS); return item(x[0], x[1], ['', 'Think about what differs between the parts.', 'Think about what differs between the parts.', 'Think about what differs between the parts.'], x[2]); }
  function bank() { var out = []; for (var k = 0; k < 7; k++) [qTool, qTool, qFirst, qFirst, fact].forEach(function (m) { var x = m(); if (x) out.push(x); }); return out; }

  window.CHEM_SEP = function (api) {
    var TEAMS = api.TEAMS;
    function machine(it, show) {
      var r = it.sp, still = api.calm(), n = r.steps.length, s = '<svg viewBox="0 0 600 150" role="img" aria-label="The separating machine" style="width:100%;height:auto;display:block;border-radius:12px;background:#151830">';
      s += '<rect x="14" y="40" width="96" height="76" rx="12" fill="#1b2140" stroke="#64748b"/><text x="62" y="62" text-anchor="middle" font-size="12" fill="#cbd5e1">mixture</text>';
      for (var k = 0; k < 9; k++) s += '<circle cx="' + (34 + (k % 3) * 22) + '" cy="' + (78 + Math.floor(k / 3) * 12) + '" r="5" fill="' + ['#d6b97a', '#4ab0f5', '#6b7280'][k % 3] + '"/>';
      var gap = (600 - 140) / n;
      r.steps.forEach(function (tk, j) {
        var x = 130 + j * gap, w = gap - 24, beg = (0.3 + j * 0.9).toFixed(1);
        s += '<line x1="' + (x - 20) + '" y1="78" x2="' + x + '" y2="78" stroke="#64748b" stroke-width="3"/><rect x="' + x + '" y="34" width="' + w + '" height="88" rx="12" fill="#1b2140" stroke="' + (show ? '#5eead4' : '#334155') + '" stroke-width="2"' + (show && !still ? ' opacity="0.25"><animate attributeName="opacity" from=".25" to="1" dur=".4s" begin="' + beg + 's" fill="freeze"/></rect>' : '/>') +
          '<text x="' + (x + w / 2) + '" y="' + (show ? 70 : 78) + '" text-anchor="middle" font-size="30"' + (show && !still ? ' opacity="0"><set attributeName="opacity" to="1" begin="' + beg + 's" fill="freeze"/>' : '>') + (show ? TOOL[tk][0] : '❓') + '</text>' +
          (show ? '<text x="' + (x + w / 2) + '" y="102" text-anchor="middle" font-size="12.5" font-weight="700" fill="#e2e8f0"' + (still ? '' : ' opacity="0"') + '>' + TOOL[tk][1] + (still ? '' : '<set attributeName="opacity" to="1" begin="' + beg + 's" fill="freeze"/>') + '</text>' : '');
      });
      return s + '</svg>';
    }
    function lines(G, it) {
      var r = it.sp, res = (G.sp || {})[r.id] || [];
      return '<div style="display:grid;gap:3px;margin-top:8px;font-size:15px">' + r.steps.map(function (k, j) { return '<div><b>Step ' + (j + 1) + ':</b> ' + nm(k) + '. ' + r.why[j] + '</div>'; }).join('') + (r.steps.length < 3 ? '<div><b>Step ' + (r.steps.length + 1) + ':</b> ' + nm('done') + '.</div>' : '') +
        (r.rush ? '<div>🔥 A rush order was in play.</div>' : '') + res.map(function (o, t) { if (!o) return ''; var who = G.solo ? '⭐ You' : TEAMS[t][2] + ' ' + TEAMS[t][0]; if (o.none) return '<div><b>' + who + '</b>: no answers.</div>';
          return '<div><b>' + who + '</b>: ' + o.pick.map(function (k, j) { return (o.ok[j] ? '✅ ' : '❌ ') + TOOL[k][0]; }).join(' → ') + (o.perfect ? ' · perfect line!' : '') + (o.rush ? (o.perfect ? ' · 🔥 ×1.5' : ' · 🔥 rush: −20') : '') + ' → <b>' + o.pts + '</b></div>'; }).join('') + '</div>';
    }
    function rowsOf(r) { var opts = ['mag', 'fil', 'cry', 'dis', 'chr', 'done']; return [0, 1, 2].map(function (j) { return { key: 's' + j, title: '🔬 Step ' + (j + 1), def: j === 0 ? 'mag' : 'done', opts: opts.map(function (k) { return [k, nm(k)]; }) }; }); }
    return { sep: {
      title: 'Separation Station', icon: '🔬', rounds: 8, secs: 90,
      qfrom: 'Questions: Unit 5 (separating mixtures: magnet, filter, evaporate, distill, chromatography), fresh every game.',
      blurb: 'Plan the line of tools that separates a mystery mixture. Order matters, and “Done” is an answer.',
      soloNote: 'Pick the tool for each step, or “Done.” Order matters.',
      how: ['Every round: a mystery mixture and what you want out of it. Plan up to three steps, using the magnet, filter, evaporate, distill, or chromatography. Pick “Done” when you have what you want.', 'Order matters: you can’t evaporate salt out of water while sand is still in the way.',
        '25 per right step, +40 for a perfect line (every step right and nothing extra), plus up to 20 for right answers.', '🔥 A rush order card (some rounds): a perfect line pays ×1.5, but a wrong step costs 20. Under half right: no rush bonus.'],
      solo: ['Every round: a mystery mixture and what you want out of it. Plan up to three steps with the magnet, filter, evaporate, distill, or chromatography, and pick “Done” when you have it.', 'Order matters.', '25 per right step, +40 for a perfect line, plus 20 for a right answer.', '🔥 A rush order card: a perfect line pays ×1.5, but a wrong step costs 20.'],
      bank: function () { return bank(); },
      deal: function (it, i) { it.sp = round(i); },
      rows: function (q) { return q.sp ? rowsOf(q.sp) : []; },
      pubx: function (q, it) { var r = it.sp; q.sp = { title: r.title, rush: r.rush, steps: r.steps.map(function () { return '?'; }) }; },
      pad: function (q) { var r = q.sp; return r ? '<div class="cpcard2">🔬 ' + r.title + '</div>' + (r.rush ? '<div class="cpsm" style="text-align:center">🔥 Rush order</div>' : '') : ''; },
      score: function (G, it, st) {
        var r = it.sp; G.sp = G.sp || {};
        if (!G.sp[r.id]) G.sp[r.id] = st.map(function (s) {
          if (!s.n) return { none: 1, pts: 0 };
          var want = r.steps.concat(['done', 'done', 'done']).slice(0, 3), pick = [0, 1, 2].map(function (j) { return api.vote(s, 's' + j, j === 0 ? 'mag' : 'done'); }), ok = pick.map(function (k, j) { return k === want[j]; });
          var right = ok.filter(Boolean).length, perfect = right === 3, pts = ok.slice(0, r.steps.length).filter(Boolean).length * 25 + (perfect ? 40 : 0) + Math.round(20 * s.mult), rush = r.rush && s.mult >= 0.5 - 1e-9;
          if (rush) pts = perfect ? Math.round(pts * 1.5) : Math.max(0, pts - 20);
          return { pick: pick, ok: ok, perfect: perfect, rush: rush, pts: pts };
        });
        var res = G.sp[r.id]; return { pts: res.map(function (o) { return o.pts; }), note: res.map(function (o, t) { return o.none ? '' : api.teamChip(t) + (o.perfect ? ' ✅ perfect line' : ' ' + o.ok.filter(Boolean).length + '/3'); }).filter(Boolean).join(' · ') };
      },
      board: function (G, it, ph) { var r = it.sp; return '<div class="cpcard2">🔬 ' + r.title + '</div>' + (r.rush ? '<div class="cpsm" style="text-align:center">🔥 Rush order: perfect ×1.5, a wrong step −20</div>' : '') + machine(it, ph === 'show') + (ph === 'show' ? lines(G, it) : '<div class="cpsm" style="text-align:center;margin-top:6px">Plan Step 1, Step 2, Step 3. Pick “Done” when you have it.</div>'); }
    } };
  };
})();
