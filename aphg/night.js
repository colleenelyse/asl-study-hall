/* asl.cool/aphg — 2026-12-13: "The night before the final" (#night), for the Semester 1 final (Units 1-4).
   One page: what the test looks like, a last 10-question check (your own saved mistakes first), the pairs students mix up
   (drawn from the mistake-replay table in replay.js, so the facts match the replays), and every study-guide term with its
   definition (sg.js). Printable. Nothing is sent anywhere; scores stay in this browser like the rest of the site. */
(function () {
  window.HG = window.HG || {};
  var MIX = [
    [1, 'Unit 1: Thinking Geographically', ['location', 'region', 'determ', 'thematic', 'projection', 'wallerstein']],
    [2, 'Unit 2: Population and Migration', ['density', 'dtm', 'etm', 'natal', 'pushpull', 'forced']],
    [3, 'Unit 3: Cultural Patterns and Processes', ['diffusion', 'language', 'blend', 'religion', 'converge', 'forces']],
    [4, 'Unit 4: Political Patterns and Processes', ['nation', 'boundary', 'shape', 'gov', 'gerry']]
  ];
  function model(id) { var M = HG.replayModels || []; for (var i = 0; i < M.length; i++) if (M[i].id === id) return M[i]; return null; }
  function lastCheck() {
    var C = HG.core, store = C.store(), S = HG.SEM1 || { units: [1, 2, 3, 4], u4topics: [] };
    var ok = function (u, i) { var x = C.U(u).q[i]; return x && S.units.indexOf(u) >= 0 && (u !== 4 || S.u4topics.indexOf(x.t) >= 0) && C.unitOpen('u' + u); };
    var mine = Object.keys(store.bank).map(function (k) { var p = k.split(':'); return [+p[0], +p[1]]; }).filter(function (p) { return ok(p[0], p[1]); }).map(function (p) { return C.item(p[0], p[1]); });
    mine = C.shuffle(mine).slice(0, 10);
    var fill = mine.length < 10 ? C.weighted(10 - mine.length, 'sem1').filter(function (x) { return mine.every(function (m) { return m.q !== x.q; }); }) : [];
    return mine.concat(fill).slice(0, 10);
  }
  HG.nightPage = function () {
    var C = HG.core, esc = C.esc, say = C.sayBtn, store = C.store();
    var nMine = Object.keys(store.bank).filter(function (k) { return +k.split(':')[0] <= 4; }).length;
    var facts = [
      '60 multiple-choice questions in 60 minutes: about 1 minute each.',
      'Each question has 5 choices (A–E). Read all five before you pick.',
      'Units 1–4. Unit 4 covers only what your class has done (the Unit 4 terms on your study guide).',
      'No free response, and no retake.',
      'Watch for NOT, EXCEPT, and LEAST in the question: they flip what you are looking for.',
      'Stuck? Cross out the choices you know are wrong, pick the best one left, and move on. Come back if there is time.',
      'Answer every question. A blank is always wrong.'
    ];
    var factTxt = facts.join(' ');
    var mixHtml = MIX.map(function (u) {
      var cards = u[2].map(model).filter(Boolean).map(function (m) {
        return '<details class="nmix"><summary>' + esc(m.name) + '</summary><table class="sheet">' + m.items.map(function (x) { return '<tr><th style="width:32%">' + esc(x.n) + '</th><td>' + esc(x.f) + '</td></tr>'; }).join('') + '</table></details>';
      }).join('');
      return C.unitOpen('u' + u[0]) ? '<div class="sheeth">' + esc(u[1]) + '</div>' + cards : '';
    }).join('');
    var sg = (HG.SG || []).filter(function (t) { return C.unitOpen('u' + t.u); });
    var sgHtml = [1, 2, 3, 4].map(function (u) {
      var rows = sg.filter(function (t) { return t.u === u; });
      if (!rows.length) return '';
      return '<details class="nmix"><summary>Unit ' + u + ' study guide terms (' + rows.length + ')</summary><table class="sheet">' + rows.map(function (t) { return '<tr><th style="width:32%">' + esc(t.term) + '</th><td>' + t.def + '</td></tr>'; }).join('') + '</table></details>';
    }).join('');
    C.page(['#', 'Home'], '<div class="card"><div class="actions noprint" style="margin-top:0"><button class="btn" id="nprint">🖨️ Print this page</button></div>' +
      '<h2>🌙 The night before the final</h2><p class="lead">Semester 1 final, ' + esc((HG.SEM1 && HG.SEM1.dates) || 'December 16–18') + '. A short last look, not a cram session: sleep helps your memory more than one more hour of studying. ' + say('The night before the final. A short last look, not a cram session: sleep helps your memory more than one more hour of studying.') + '</p>' +
      '<h3>📋 What the test looks like</h3><ul>' + facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>' + say(factTxt) +
      '<div class="noprint"><h3>✅ One last check</h3><p>' + (nMine ? '10 questions, starting with ones you missed before (' + nMine + ' saved).' : '10 questions from Units 1–4, mixed like the final.') + ' You see why after each one.</p>' +
      '<div class="actions"><button class="btn primary" id="ngo">Start the last check →</button><a class="btn" href="#final/sem1">Full practice final</a></div></div>' +
      '<h3>🔀 Don’t mix these up</h3><p class="small">The pairs students confuse most. Tap one to open it.</p>' + mixHtml +
      (sgHtml ? '<h3>📖 Your study guide terms</h3><p class="small">One-line definitions. The full page with examples is on <a href="#sg">Final study guide terms</a>.</p>' + sgHtml : '') +
      '<p class="small" style="margin-top:14px">Good luck. You’ve got this. 💙</p></div>');
    document.getElementById('ngo').onclick = function () {
      C.runQuiz({ title: 'Last check before the final', back: ['#night', 'The night before'], items: lastCheck(), remake: lastCheck });
    };
    document.getElementById('nprint').onclick = function () { document.querySelectorAll('details.nmix').forEach(function (d) { d.open = true; }); window.print(); };
  };
})();
