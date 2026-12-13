/* asl.cool/apgov: Writing practice (2026-12-12): #write hub, #write/rep (writing reps: one FRQ part at a time), #write/verbs (task-word drill),
   #write/grade and #write/grade/<id> (grade a sample answer with the AP rubric).
   Added later 2026-12-12: #write/fix (fix a near-miss answer), #write/arg (Argument Essay drills from GV.ESSAYS), #write/scotus (SCOTUS comparison drills, GV.WRITE.scotus).
   Reps reuse the site's free-response questions (GV.U[u].frq) and exam.js helpers (quick checks, point checklists, task verbs); near-miss answers,
   the drill, and the samples are in write-data.js. Progress stays on this device (localStorage aslcool-apgov-write). Nothing typed leaves the device. */
(function () {
  var WK = 'aslcool-apgov-write';
  var W; try { W = JSON.parse(localStorage.getItem(WK)) || {}; } catch (e) { W = {}; }
  W.reps = W.reps || {}; W.days = W.days || {}; W.graded = W.graded || {}; W.fix = W.fix || {};
  function save() { try { localStorage.setItem(WK, JSON.stringify(W)); } catch (e) {} }
  function ui() { return GV.ui; }
  function esc(s) { return ui().esc(s); }
  function strip(h) { return String(h).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var KIND = { concept: ['💡', 'Concept Application'], quant: ['📈', 'Quantitative Analysis'], scotus: ['⚖️', 'SCOTUS Comparison'], argument: ['🗣️', 'Argument Essay'] };
  var KORDER = ['concept', 'quant', 'scotus', 'argument'];
  /* grading rows for samples: [label, max points, which parts it reads] */
  var ROWS = {
    concept: [['Part A', 1, [0]], ['Part B', 1, [1]], ['Part C', 1, [2]]],
    quant: [['Part A', 1, [0]], ['Part B', 1, [1]], ['Part C', 1, [2]], ['Part D', 1, [3]]],
    scotus: [['Part A: the shared clause', 1, [0]], ['Part B, point 1: describe the required case', 1, [1], 'Accurate facts or ruling of the required case.'], ['Part B, point 2: explain why the outcomes are alike or different', 1, [1], 'The reason the outcomes differ (or match), tied to the clause from Part A.'], ['Part C: a response or effect', 1, [2]]],
    argument: [['Claim or thesis', 1, [0]], ['Evidence (0 to 3)', 3, [1, 2]], ['Reasoning', 1, [3]], ['Responds to an opposing view', 1, [4]]]
  };
  var EVNOTE = 'Evidence: 1 point for one accurate, relevant piece; 2 points if it supports the claim; 3 points for two pieces that support the claim, one from a listed document. With no claim, evidence can earn only 1.';

  function frqOf(ref) { var p = ref.split(':'), f = (ui().U(+p[0]).frq || [])[+p[1]]; return f ? { u: +p[0], i: +p[1], f: f } : null; }
  function allParts(kind) {      // every rep: { u, i, k, f }
    var out = [], U = ui();
    [1, 2, 3, 4, 5].filter(U.ready).forEach(function (u) { (U.U(u).frq || []).forEach(function (f, i) { if (!U.on('u' + u + '.frq')) return; if (kind && kind !== 'mix' && f.kind !== kind) return; f.parts.forEach(function (p, k) { out.push({ u: u, i: i, k: k, f: f }); }); }); });
    return out;
  }
  function verbTip(q) {
    var v = GV.exam && GV.exam.verbOf ? GV.exam.verbOf(q) : null, V = GV.exam && GV.exam.verbs;
    return v && V && V[v] ? '<div class="tipline">Task word: <b>' + v + '</b>. ' + V[v][0] + (V[v][1] ? ' <span class="small">' + V[v][1] + '</span>' : '') + '</div>' : '';
  }
  function repsToday() { return W.days[today()] || 0; }
  function stats() { var n = 0, got = 0; for (var k in W.reps) { n += W.reps[k][1]; got += W.reps[k][0]; } return { n: n, got: got, graded: Object.keys(W.graded).length }; }

  /* ---------- hub ---------- */
  function hub() {
    var U = ui(), s = stats();
    var intro = 'Free-response questions are where many students lose points, usually because they aren’t sure what earns a point. Practice in small pieces here: one part at a time, then score real-looking answers the way an AP reader does.';
    function tile(href, icon, name, sub, note) { return '<a class="ptile" href="' + href + '"><span class="pti">' + icon + '</span><b>' + name + '</b><span class="ptp">' + sub + '</span>' + (note ? '<span class="lt">' + note + '</span>' : '') + '</a>'; }
    U.page(['#', 'Home'], '<div class="ptitle"><h2>✍️ Writing practice</h2><div class="lead">' + intro + ' ' + U.sayBtn(intro) + '</div></div>' +
      '<div class="sem">Small steps (5 minutes or less)</div><div class="ptiles">' +
      tile('#write/rep', '✏️', 'Writing reps', 'One part of a free-response question. Write 1–3 sentences, then check it.', s.n ? s.n + ' done' + (repsToday() ? ' · ' + repsToday() + ' today' : '') : '') +
      tile('#write/verbs', '🔤', 'Task-word drill', 'Identify, describe, explain, conclude: pick the answer that earns the point.', '') +
      tile('#write/fix', '🩹', 'Fix this answer', 'A real-looking answer that just misses the point. Rewrite it so it earns the point.', Object.keys(W.fix).length ? Object.keys(W.fix).length + ' fixed' : '') +
      tile('#write/grade', '🧑‍⚖️', 'Grade a sample answer', 'Score a student’s answer with the AP rubric, then see how a reader scored it.', s.graded ? s.graded + ' of ' + GV.WRITE.samples.length + ' graded' : '') + '</div>' +
      '<div class="sem">Drills for one question type</div><div class="ptiles">' +
      tile('#write/arg', '🗣️', 'Argument Essay drills', 'Pick the defensible claim, the evidence that supports it, and the best answer to the other side.', '') +
      tile('#write/scotus', '⚖️', 'SCOTUS comparison drills', GV.WRITE.scotus.length + ' cases not on the required list, each paired with a required case. Name the clause and explain the outcome.', '') + '</div>' +
      '<div class="sem">Whole questions</div><div class="ptiles">' +
      (U.on('frq') ? tile('#frq', '📋', 'Full free-response questions', 'All four AP types, scored with the AP rubric.', '') : '') +
      (U.on('essay') ? tile('#essay', '🗣️', 'Argument Essay builder', 'Build the essay step by step with sentence starters.', '') : '') +
      (U.on('mock') ? tile('#mock', '📝', 'Full mock exam', 'Section II has all four types, timed like the real exam.', '') : '') + '</div>' +
      '<div class="card"><h3 style="margin-top:0">The four free-response questions on the AP exam</h3><table class="wtab"><tr><th>Question</th><th>Points</th><th>What earns the points</th></tr>' +
      '<tr><td>💡 Concept Application</td><td>3</td><td>Describe the idea in the scenario, explain how it connects, and explain an effect or response.</td></tr>' +
      '<tr><td>📈 Quantitative Analysis</td><td>4</td><td>Identify a number, describe a trend, draw a conclusion, and connect it to a course idea.</td></tr>' +
      '<tr><td>⚖️ SCOTUS Comparison</td><td>4</td><td>Name the shared clause, describe the required case, explain why the outcomes differ (or match), and explain a response.</td></tr>' +
      '<tr><td>🗣️ Argument Essay</td><td>6</td><td>A claim, evidence (one from a listed document), reasoning that explains HOW, and an answer to the other side.</td></tr></table>' +
      '<p class="small">You don’t need fancy writing. AP readers give points for the right content, even in plain or messy sentences.</p></div>');
  }

  /* ---------- writing reps ---------- */
  var repKind = 'mix', lastRep = null;
  function pickRep(kind, daily) {
    var list = allParts(kind); if (!list.length) return null;
    if (daily) {      // a different question type each day
      var n = Math.floor(new Date().setHours(0, 0, 0, 0) / 864e5), kd = KORDER[n % 4], l2 = allParts(kd); if (l2.length) list = l2;
    }
    var fresh = list.filter(function (x) { return !W.reps[x.u + ':' + x.i + ':' + x.k]; });
    var pool = fresh.length ? fresh : list;
    var r = pool[Math.floor(Math.random() * pool.length)];
    if (lastRep && pool.length > 1 && r.u + ':' + r.i + ':' + r.k === lastRep) r = pool[(pool.indexOf(r) + 1) % pool.length];
    return r;
  }
  function repPage(p) {
    var daily = p[2] === 'daily';
    if (p[2] && /^\d+:\d+:\d+$/.test(p[2])) { var q = p[2].split(':'), fo = frqOf(q[0] + ':' + q[1]); if (fo) return rep({ u: fo.u, i: fo.i, k: +q[2], f: fo.f }, false); }
    var r = pickRep(repKind, daily); if (!r) { ui().page(['#write', 'Writing practice'], '<div class="card">No free-response questions are open right now.</div>'); return; }
    rep(r, daily);
  }
  function rep(r, daily) {
    var U = ui(), f = r.f, part = f.parts[r.k], K = KIND[f.kind], key = r.u + ':' + r.i + ':' + r.k; lastRep = key;
    var earlier = f.parts.slice(0, r.k);
    var chips = '<div class="modebar wchips">' + [['mix', '🔀 Mix']].concat(KORDER.map(function (k) { return [k, KIND[k][0] + ' ' + KIND[k][1]]; })).map(function (c) { return '<button class="mode' + (repKind === c[0] && !daily ? ' on' : '') + '" data-k="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    U.page(['#write', 'Writing practice'], '<div class="ptitle"><h2>✏️ ' + (daily ? 'Today’s writing rep' : 'Writing rep') + '</h2><div class="lead">One part, one to three sentences. Then check it against what earns the point.</div></div>' + (daily ? '' : chips) +
      '<div class="card"><div class="small">' + K.join(' ') + ' · Unit ' + r.u + ' · ' + esc(f.title) + '</div>' + (f.s ? U.dia(f.s, 'big') : '') +
      '<div class="qtxt" style="font-weight:500">' + f.setup + ' ' + U.sayBtn(strip(f.setup)) + '</div>' +
      (earlier.length ? '<details class="wearly"><summary>Parts before this one, already answered for you</summary>' + earlier.map(function (e) { return '<div class="wpart"><b>' + e.q + '</b><div class="small">' + e.a + '</div></div>'; }).join('') + '</details>' : '') +
      '<div class="fpart wfocus"><b>' + part.q + '</b> ' + U.sayBtn(strip(part.q)) + verbTip(part.q) +
      '<textarea id="wta" aria-label="Your answer" placeholder="Your answer…"></textarea><div class="wc" id="wwc"></div></div>' +
      '<div class="actions"><button class="btn primary" id="wcheck">Check my answer</button><button class="btn" id="wskip">Different question</button></div><div id="wfb"></div></div>');
    var ta = document.getElementById('wta'); ta.focus();
    ta.oninput = function () { var n = (ta.value.match(/\S+/g) || []).length; document.getElementById('wwc').textContent = n ? n + ' word' + (n === 1 ? '' : 's') : ''; };
    [].forEach.call(document.querySelectorAll('.wchips .mode'), function (b) { b.onclick = function () { repKind = b.dataset.k; repPage(['write', 'rep']); }; });
    document.getElementById('wskip').onclick = function () { repPage(['write', 'rep', daily ? 'daily' : '']); };
    document.getElementById('wcheck').onclick = function () {
      var txt = ta.value, verb = GV.exam && GV.exam.verbOf ? GV.exam.verbOf(part.q) : null;
      var checks = GV.exam && GV.exam.checksFor ? GV.exam.checksFor(f, r.k, part) : [{ label: 'To earn the point: ' + (part.pts || ''), needs: [] }];
      var near = GV.WRITE.near[key];
      document.getElementById('wcheck').disabled = true; ta.readOnly = true;
      document.getElementById('wfb').innerHTML = (GV.exam && GV.exam.quick ? GV.exam.quick(txt, part, verb) : '') +
        '<div class="wbox"><div class="sem" style="margin:0 0 6px">What earns the point</div>' + checks.map(function (c) { return '<div class="wneed"><b>' + c.label + '</b>' + (c.needs || []).map(function (n) { return '<label class="wck"><input type="checkbox"> ' + n + '</label>'; }).join('') + '</div>'; }).join('') + '</div>' +
        '<div class="wpair"><div class="wgood"><div class="sem" style="margin:0 0 4px">✅ Earns the point</div>' + part.a + ' ' + U.sayBtn(strip(part.a)) + '</div>' +
        (near ? '<div class="wnear"><div class="sem" style="margin:0 0 4px">❌ Close, but no point</div><div>“' + near[0] + '”</div><div class="small" style="margin-top:6px"><b>Why not:</b> ' + near[1] + '</div></div>' : '') + '</div>' +
        '<div class="wself"><b>Be honest: did your answer earn the point?</b><div class="actions" style="margin-top:6px"><button class="btn primary" data-got="1">✅ Yes, it earned it</button><button class="btn" data-got="0">Not yet</button></div></div>';
      [].forEach.call(document.querySelectorAll('.wself [data-got]'), function (b) {
        b.onclick = function () {
          var got = +b.dataset.got, t = W.reps[key] || [0, 0]; t[1]++; if (got) t[0]++; W.reps[key] = t; W.days[today()] = (W.days[today()] || 0) + 1; save();
          var n = repsToday();
          document.querySelector('.wself').innerHTML = '<div class="msg ' + (got ? 'good' : 'info') + '">' + (got ? '🎉 Nice. That’s a point on the real exam.' : '👍 Good call. Read the two answers above, then try this part again later. Being honest is how you get better.') +
            ' <span class="small">' + n + ' rep' + (n === 1 ? '' : 's') + ' today.</span></div><div class="actions"><button class="btn primary" id="wnext">Next rep →</button>' + (got ? '' : '<button class="btn" id="wagain">Try this one again</button>') + '<a class="btn" href="#frq/' + r.u + '/' + r.i + '">Do the whole question</a>' + (daily ? '<a class="btn" href="#daily">Back to Daily 10</a>' : '') + '</div>';
          document.getElementById('wnext').onclick = function () { repPage(['write', 'rep']); };
          var ag = document.getElementById('wagain'); if (ag) ag.onclick = function () { rep(r, daily); };
          if (got && n === 1) U.confetti();
        };
      });
      document.getElementById('wfb').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  }

  /* ---------- task-word drill ---------- */
  function verbs() {
    var U = ui();
    function items() { return U.shuffle(GV.WRITE.verbs).slice(0, 10).map(function (x) { return { tag: 'Task words', q: x[0], ch: x[1].map(function (c, j) { return { t: c, ok: j === 0, why: x[2][j] }; }) }; }); }
    U.runQuiz({ title: 'Task-word drill', back: ['#write', 'Writing practice'], items: items(), remake: items,
      intro: '<div class="msg info" style="margin-bottom:10px">Each question shows what an AP prompt asks. Pick the answer an AP reader would give the point to.</div>' });
  }

  /* ---------- grade a sample answer ---------- */
  function gradeList() {
    var U = ui();
    var intro = 'Each sample is a made-up student answer to a question on this site. Score it part by part with the AP rubric, then compare with how an AP reader would score it. Seeing where points come from makes your own answers stronger.';
    var by = {}; GV.WRITE.samples.forEach(function (s) { var fo = frqOf(s.ref); if (fo && U.ready(fo.u)) (by[fo.f.kind] = by[fo.f.kind] || []).push({ s: s, fo: fo }); });
    U.page(['#write', 'Writing practice'], '<div class="ptitle"><h2>🧑‍⚖️ Grade a sample answer</h2><div class="lead">' + intro + ' ' + U.sayBtn(intro) + '</div></div>' +
      KORDER.filter(function (k) { return by[k]; }).map(function (k) {
        return '<div class="sem">' + KIND[k][0] + ' ' + KIND[k][1] + '</div><div class="ptiles">' + by[k].map(function (x) {
          var g = W.graded[x.s.id];
          return '<a class="ptile" href="#write/grade/' + x.s.id + '"><span class="pti">📄</span><b>' + esc(x.fo.f.title) + '</b><span class="ptp">' + esc(x.s.label) + ' · Unit ' + x.fo.u + '</span>' + (g ? '<span class="lt">You matched ' + g[0] + ' of ' + g[1] + '</span>' : '') + '</a>';
        }).join('') + '</div>';
      }).join(''));
  }
  function grade(id) {
    var U = ui(), s = GV.WRITE.samples.filter(function (x) { return x.id === id; })[0], fo = s && frqOf(s.ref);
    if (!fo) return gradeList();
    var f = fo.f, rows = ROWS[f.kind], total = rows.reduce(function (a, r) { return a + r[1]; }, 0), K = KIND[f.kind];
    U.page(['#write/grade', 'Grade a sample answer'], '<div class="card"><div class="small">' + K.join(' ') + ' · Unit ' + fo.u + ' · ' + total + ' points</div><h2>' + esc(f.title) + '</h2>' + (f.s ? U.dia(f.s, 'big') : '') +
      '<div class="qtxt" style="font-weight:500">' + f.setup + ' ' + U.sayBtn(strip(f.setup)) + '</div></div>' +
      '<div class="card"><h3 style="margin-top:0">📄 ' + esc(s.label) + '</h3>' + f.parts.map(function (p, k) { return '<div class="wpart"><b>' + p.q + '</b><div class="wans">' + esc(s.answers[k] || '(no answer)') + ' ' + U.sayBtn(s.answers[k] || '') + '</div></div>'; }).join('') + '</div>' +
      '<div class="card"><h3 style="margin-top:0">📋 Your scoring</h3><p class="small">For each row, pick the points you think this answer earns. Then check with the AP reader.' + (f.kind === 'argument' ? ' ' + EVNOTE : '') + '</p>' +
      rows.map(function (r, j) {
        var need = r[3] || r[2].map(function (k) { return f.parts[k].pts; }).filter(Boolean).join(' ');
        return '<div class="grow" data-j="' + j + '"><div><b>' + r[0] + '</b>' + (need && f.kind !== 'argument' ? '<div class="small">Needs: ' + need + '</div>' : '') + '</div><div class="gpick" role="radiogroup" aria-label="' + esc(r[0]) + '">' +
          Array.apply(null, Array(r[1] + 1)).map(function (_, v) { return '<button class="mode" role="radio" aria-checked="false" data-v="' + v + '">' + v + '</button>'; }).join('') + '</div><div class="gres"></div></div>';
      }).join('') +
      '<div class="actions"><button class="btn primary" id="gcheck">Check my scoring</button></div><div id="gsum"></div></div>');
    var pick = {};
    [].forEach.call(document.querySelectorAll('.grow'), function (row) {
      [].forEach.call(row.querySelectorAll('.gpick .mode'), function (b) { b.onclick = function () { if (row.classList.contains('done')) return; [].forEach.call(row.querySelectorAll('.gpick .mode'), function (x) { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); b.classList.add('on'); b.setAttribute('aria-checked', 'true'); pick[row.dataset.j] = +b.dataset.v; }; });
    });
    document.getElementById('gcheck').onclick = function () {
      var miss = rows.filter(function (r, j) { return pick[j] == null; }).length;
      if (miss && !confirm(miss + ' row' + (miss > 1 ? 's have' : ' has') + ' no score yet. Check anyway?')) return;
      var match = 0, reader = 0;
      rows.forEach(function (r, j) {
        var row = document.querySelector('.grow[data-j="' + j + '"]'), real = s.score[j][0], ok = pick[j] === real; reader += real; if (ok) match++;
        row.classList.add('done', ok ? 'ok' : 'off');
        row.querySelector('.gres').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ You matched the reader: ' : (pick[j] == null ? 'The reader gave ' : '❌ You gave ' + pick[j] + '; the reader gave ')) + '<b>' + real + ' of ' + r[1] + '</b>. ' + s.score[j][1] + ' ' + U.sayBtn(s.score[j][1]) + '</div>';
      });
      W.graded[s.id] = [match, rows.length]; save();
      document.getElementById('gcheck').remove();
      var next = GV.WRITE.samples[(GV.WRITE.samples.indexOf(s) + 1) % GV.WRITE.samples.length];
      document.getElementById('gsum').innerHTML = '<div class="msg ' + (match === rows.length ? 'good' : 'info') + '"><b>You matched the AP reader on ' + match + ' of ' + rows.length + ' rows.</b> The reader’s total: ' + reader + ' of ' + total + ' points.</div>' +
        '<div class="actions"><a class="btn primary" href="#frq/' + fo.u + '/' + fo.i + '">Now write your own answer →</a><a class="btn" href="#write/grade/' + next.id + '">Next sample</a><a class="btn" href="#write/grade">All samples</a></div>';
      if (match === rows.length) U.confetti();
    };
  }

  /* ---------- fix this answer (near-miss answers from write-data.js) ---------- */
  function fixPage(p) {
    var U = ui(), list = allParts('mix').filter(function (x) { return GV.WRITE.near[x.u + ':' + x.i + ':' + x.k]; });
    if (!list.length) { U.page(['#write', 'Writing practice'], '<div class="card">No free-response questions are open right now.</div>'); return; }
    var r = null;
    if (p[2]) r = list.filter(function (x) { return x.u + ':' + x.i + ':' + x.k === p[2]; })[0];
    if (!r) { var fresh = list.filter(function (x) { return !W.fix[x.u + ':' + x.i + ':' + x.k]; }), pool = fresh.length ? fresh : list; r = pool[Math.floor(Math.random() * pool.length)]; if (pool.length > 1 && r.u + ':' + r.i + ':' + r.k === lastFix) r = pool[(pool.indexOf(r) + 1) % pool.length]; }
    var f = r.f, part = f.parts[r.k], key = r.u + ':' + r.i + ':' + r.k, near = GV.WRITE.near[key], K = KIND[f.kind]; lastFix = key;
    U.page(['#write', 'Writing practice'], '<div class="ptitle"><h2>🩹 Fix this answer</h2><div class="lead">This answer is close, but an AP reader would not give it the point. Change it so it earns the point. Keep what works.</div></div>' +
      '<div class="card"><div class="small">' + K.join(' ') + ' · Unit ' + r.u + ' · ' + esc(f.title) + '</div>' + (f.s ? U.dia(f.s, 'big') : '') +
      '<details class="wearly"' + (f.s ? '' : ' open') + '><summary>The question’s scenario</summary><div class="qtxt" style="font-weight:500">' + f.setup + ' ' + U.sayBtn(strip(f.setup)) + '</div></details>' +
      '<div class="fpart wfocus"><b>' + part.q + '</b> ' + U.sayBtn(strip(part.q)) + verbTip(part.q) +
      '<div class="wnear" style="margin:8px 0"><div class="sem" style="margin:0 0 4px">A student wrote</div>“' + near[0] + '” ' + U.sayBtn(near[0]) + '</div>' +
      '<label class="small" for="wta"><b>Your fixed answer</b> (start from theirs or write your own)</label><textarea id="wta"></textarea><div class="wc" id="wwc"></div></div>' +
      '<div class="actions"><button class="btn primary" id="wcheck">Check my fix</button><button class="btn" id="wskip">Different answer</button></div><div id="wfb"></div></div>');
    var ta = document.getElementById('wta'); ta.value = near[0].replace(/<[^>]+>/g, '');
    ta.oninput = function () { var n = (ta.value.match(/\S+/g) || []).length; document.getElementById('wwc').textContent = n ? n + ' word' + (n === 1 ? '' : 's') : ''; }; ta.oninput();
    document.getElementById('wskip').onclick = function () { fixPage(['write', 'fix']); };
    document.getElementById('wcheck').onclick = function () {
      var txt = ta.value, verb = GV.exam && GV.exam.verbOf ? GV.exam.verbOf(part.q) : null, same = txt.replace(/\s+/g, ' ').trim() === ta.defaultValue.replace(/\s+/g, ' ').trim() || txt.replace(/\s+/g, ' ').trim() === near[0].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (same) { document.getElementById('wfb').innerHTML = '<div class="msg info">You haven’t changed it yet. What is missing? Read the task word above, then add it.</div>'; return; }
      document.getElementById('wcheck').disabled = true; ta.readOnly = true;
      document.getElementById('wfb').innerHTML = (GV.exam && GV.exam.quick ? GV.exam.quick(txt, part, verb) : '') +
        '<div class="wnear"><div class="sem" style="margin:0 0 4px">Why the original missed</div>' + near[1] + ' ' + U.sayBtn(strip(near[1])) + '</div>' +
        '<div class="wgood" style="margin-top:10px"><div class="sem" style="margin:0 0 4px">✅ One answer that earns the point</div>' + part.a + ' ' + U.sayBtn(strip(part.a)) + '</div>' +
        '<div class="wself"><b>Be honest: does your fix earn the point now?</b><div class="actions" style="margin-top:6px"><button class="btn primary" data-got="1">✅ Yes, it’s fixed</button><button class="btn" data-got="0">Not yet</button></div></div>';
      [].forEach.call(document.querySelectorAll('.wself [data-got]'), function (b) {
        b.onclick = function () {
          var got = +b.dataset.got; if (got) W.fix[key] = 1; save();
          document.querySelector('.wself').innerHTML = '<div class="msg ' + (got ? 'good' : 'info') + '">' + (got ? '🎉 Fixed. You just turned 0 points into 1.' : '👍 Compare your fix with the answer above, then try again.') + '</div><div class="actions"><button class="btn primary" id="wnext">Next answer to fix →</button>' + (got ? '' : '<button class="btn" id="wagain">Try this one again</button>') + '<a class="btn" href="#write">Writing practice</a></div>';
          document.getElementById('wnext').onclick = function () { fixPage(['write', 'fix']); };
          var ag = document.getElementById('wagain'); if (ag) ag.onclick = function () { fixPage(['write', 'fix', key]); };
        };
      });
      document.getElementById('wfb').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  }
  var lastFix = null;

  /* ---------- Argument Essay drills (built from the essay prompts in exam-data.js) ---------- */
  function lc(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function docName(id) { var d = (GV.docs || []).filter(function (x) { return x.id === id; })[0]; return d ? d.name : id; }
  function argItems() {
    var U = ui(), out = [];
    (GV.ESSAYS || []).filter(function (e) { return !e.u || U.ready(e.u); }).forEach(function (e) {
      e.sides.forEach(function (sd, si) {
        var ot = e.sides[1 - si], head = '<div class="small" style="margin-bottom:6px"><b>Prompt:</b> ' + esc(e.prompt) + '</div>';
        out.push({ tag: 'Claim', q: head + 'Which sentence is a <b>defensible claim</b> that sets up a line of reasoning?', ch: [
          { t: sd.pos + ', because ' + sd.because + '.', ok: true, why: 'It takes one side and gives a reason, so the reader knows where the essay is going.' },
          { t: 'There are good arguments on both sides of this question, and people disagree.', ok: false, why: 'This doesn’t take a side. A claim has to pick one position.' },
          { t: 'This essay will discuss ' + lc(e.title.replace(/\?$/, '')) + '.', ok: false, why: 'This only restates the topic. It doesn’t say which side you’re on or why.' },
          { t: sd.pos + '.', ok: false, why: 'It takes a side, but with no reason it doesn’t set up a line of reasoning. Add a “because.”' }] });
        var d0 = sd.docs[0], od = ot.docs.filter(function (d) { return ot.ev[d]; })[0];
        out.push({ tag: 'Evidence', q: head + '<b>Claim:</b> ' + esc(sd.pos) + '.<br>Which evidence <b>best supports this claim</b>?', ch: [
          { t: sd.ev[d0] + ' (' + docName(d0) + ')', ok: true, why: 'It is specific, from a listed document, and it backs up this side.' },
          { t: ot.ev[od] + ' (' + docName(od) + ')', ok: false, why: 'This is accurate, but it supports the other side (' + lc(ot.pos) + '). Save it for your rebuttal.' },
          { t: 'The ' + docName(d0) + ' is a very important document in American history.', ok: false, why: 'This names a document but says nothing from it. Evidence needs a specific idea or detail.' },
          { t: 'Most people agree with this claim, so it must be true.', ok: false, why: 'Popularity isn’t evidence. Use a document or a real example.' }] });
        out.push({ tag: 'Rebuttal', q: head + '<b>Claim:</b> ' + esc(sd.pos) + '.<br>Which sentence <b>responds to an opposing view</b> and earns the point?', ch: [
          { t: 'Some argue that ' + lc(ot.pos) + ', because ' + ot.because + '. However, that misses the bigger point: ' + sd.because + '.', ok: true, why: 'It states the other side fairly, then explains why your claim still holds (refute, concede, or rebut).' },
          { t: 'Some people think that ' + lc(ot.pos) + '.', ok: false, why: 'It names the other view but never answers it. You have to respond to it.' },
          { t: 'People who disagree just haven’t done their research.', ok: false, why: 'This attacks the people, not their reasoning. Readers want you to answer the argument.' },
          { t: 'Some argue that ' + lc(ot.pos) + ', and they might be right.', ok: false, why: 'This gives up your claim. A concession has to end by showing why your side is still stronger.' }] });
      });
    });
    return out;
  }
  function argDrill() {
    var U = ui();
    function items() { var all = U.shuffle(argItems()), by = { Claim: [], Evidence: [], Rebuttal: [] }; all.forEach(function (x) { by[x.tag].push(x); }); return by.Claim.slice(0, 3).concat(by.Evidence.slice(0, 4), by.Rebuttal.slice(0, 3)).map(function (x) { return { tag: x.tag, q: x.q, ch: U.shuffle(x.ch) }; }); }
    U.runQuiz({ title: 'Argument Essay drills', back: ['#write', 'Writing practice'], items: items(), remake: items,
      intro: '<div class="msg info" style="margin-bottom:10px">The Argument Essay is worth 6 points: 1 for a claim, up to 3 for evidence, 1 for reasoning, and 1 for responding to the other side. These questions practice the claim, the evidence, and the response. The prompts are the same ones as in the <a href="#essay">essay builder</a>.</div>' });
  }

  /* ---------- SCOTUS comparison drills (GV.WRITE.scotus) ---------- */
  function caseName(id) { var c = (GV.cases || []).filter(function (x) { return x.id === id; })[0]; return c ? '<i>' + esc(c.name) + '</i> (' + c.year + ')' : id; }
  function noRight(t) { return String(t).replace(/^Right\.\s*/, ''); }
  function scotusItems() {
    var U = ui(), out = [];
    GV.WRITE.scotus.forEach(function (c) {
      var head = '<div class="wcase"><div class="sem" style="margin:0 0 4px">Non-required case: <i>' + esc(c.name) + '</i> (' + c.year + ')</div>' + esc(c.facts) + '</div>', req = caseName(c.req);
      out.push({ tag: 'SCOTUS · Part A', q: head + 'Which clause or constitutional principle do <i>' + esc(c.name) + '</i> and ' + req + ' have in common?', ch: c.clause.map(function (t, j) { return { t: t, ok: j === 0, why: j === 0 ? 'Name it this clearly in Part A.' : 'That isn’t what the two cases share. The shared one is ' + lc(c.clause[0]) + '.' }; }) });
      out.push({ tag: 'SCOTUS · Part B', q: head + 'The outcomes of <i>' + esc(c.name) + '</i> and ' + req + ' are ' + (c.same ? '<b>alike</b>' : '<b>different</b>') + '. Which explanation earns the Part B point?', ch: c.why.map(function (t, j) { return { t: t, ok: j === 0, why: noRight(c.whys[j]) + (j === 0 ? ' <span class="small"><b>A full-credit Part B:</b> ' + esc(c.model) + '</span>' : '') }; }) });
    });
    return out;
  }
  function scotusDrill() {
    var U = ui();
    function items() { var c = U.shuffle(GV.WRITE.scotus.slice()).slice(0, 5).map(function (x) { return x.id; }), all = scotusItems(), out = [];
      c.forEach(function (id) { all.forEach(function (it) { if (it.q.indexOf(GV.WRITE.scotus.filter(function (x) { return x.id === id; })[0].facts.slice(0, 40)) >= 0) out.push({ tag: it.tag, q: it.q, ch: U.shuffle(it.ch) }); }); });
      return out; }
    U.runQuiz({ title: 'SCOTUS comparison drills', back: ['#write', 'Writing practice'], items: items(), remake: items,
      intro: '<div class="msg info" style="margin-bottom:10px">On the exam you read about a case you haven’t studied and compare it with a required case. Each case here gets two questions: the shared clause (Part A) and why the outcomes are alike or different (Part B). Review the <a href="#cases">required cases</a> first if you need to.</div>' });
  }

  function route(p) {
    if (p[1] === 'rep') return repPage(p);
    if (p[1] === 'verbs') return verbs();
    if (p[1] === 'fix') return fixPage(p);
    if (p[1] === 'arg') return argDrill();
    if (p[1] === 'scotus') return scotusDrill();
    if (p[1] === 'grade') return p[2] ? grade(p[2]) : gradeList();
    hub();
  }
  GV.write = { route: route, repsToday: repsToday };
})();
