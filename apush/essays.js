/* asl.cool/apush — 2026-12-12: Section II practice. DBQ workshop and LEQ builder (May 2027 format: one required DBQ, 1754–1980, 7 documents,
   60 minutes; one required broad LEQ, 40 minutes). Rubrics: DBQ 7 points, LEQ 6 points.
   Routes: #essays (hub), #dbq, #dbq/<id>, #dbq/<id>/<step>, #leq, #leq/<id>, #leq/<id>/<step>.
   Content: dbq.js and leq.js call US.ESS.dbq({...}) and US.ESS.leq({...}). Documents are real, exact, public-domain primary sources.
   Uses US.core (app.js), US.ui.mc (app.js), and US.pics (pics.js). Teacher Portal ids: 'dbq', 'leq' (features.json). Plain ES5. */
(function () {
  US.ESS = { dbqs: [], leqs: [], dbq: function (o) { this.dbqs.push(o); }, leq: function (o) { this.leqs.push(o); } };
  function C() { return US.core; }
  function on(id) { return !window.ASLF || window.ASLF.show(id); }
  function st() { var s = C().store(); s.ess = s.ess || {}; return s; }
  function rec(id, k, v) { var s = st(); s.ess[id] = s.ess[id] || {}; if (v === null) delete s.ess[id][k]; else s.ess[id][k] = v; C().save(); }
  function got(id) { return st().ess[id] || {}; }
  function mcCh(x) { return x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }); }
  function E(t) { return C().esc(t); }
  var HUB = ['#essays', 'Essays: DBQ and LEQ'];
  function dbqs() { return US.ESS.dbqs.filter(function (d) { return C().unitOpen('u' + d.period); }); }
  function leqs() { return US.ESS.leqs; }

  /* ---------- rubrics ---------- */
  var DBQ_RUB = [
    { name: 'Thesis (1 point)', c: 'My thesis answers the prompt with a claim AND a line of reasoning (my “because”). It is in the introduction or the conclusion.' },
    { name: 'Contextualization (1 point)', c: 'I described the bigger situation before or during the time in the prompt, and connected it to the prompt (more than a phrase).' },
    { name: 'Evidence from the documents (point 1 of 2)', c: 'I accurately described what at least 3 documents say.' },
    { name: 'Evidence from the documents (point 2 of 2)', c: 'I used at least 4 documents to SUPPORT my argument, not just summarize them.' },
    { name: 'Evidence beyond the documents (1 point)', c: 'I used one specific, accurate example that is NOT in the documents, and explained how it supports my argument.' },
    { name: 'Sourcing (1 point)', c: 'For at least 2 documents, I explained how or why the author’s point of view, purpose, historical situation, or audience matters for my argument.' },
    { name: 'Complexity (1 point)', c: 'My essay shows a complex understanding: for example, I weighed more than one cause, explained both sides, used documents to qualify my argument, or connected to another time period.' }];
  var LEQ_RUB = [
    { name: 'Thesis (1 point)', c: 'My thesis answers the prompt with a claim AND a line of reasoning. It is in the introduction or the conclusion.' },
    { name: 'Contextualization (1 point)', c: 'I described the bigger situation before or during the time in the prompt, and connected it to the prompt.' },
    { name: 'Evidence (point 1 of 2)', c: 'I named at least two specific, accurate examples that fit the prompt.' },
    { name: 'Evidence (point 2 of 2)', c: 'I used specific examples to SUPPORT my argument, explaining how each one proves my claim.' },
    { name: 'Historical reasoning (point 1 of 2)', c: 'I used the prompt’s reasoning skill (causation, comparison, or continuity and change) to organize my argument.' },
    { name: 'Complexity (point 2 of 2)', c: 'My essay shows a complex understanding: for example, both change AND continuity, more than one cause weighed against each other, similarities AND differences, or a counterargument I answered.' }];
  function rubTable(R) { return '<table class="sheet gtab">' + R.map(function (r) { return '<tr><th>' + r.name + '</th><td>' + r.c.replace(/\bMy\b/g, 'Your').replace(/\bmy\b/g, 'your').replace(/\bI\b/g, 'you') + '</td></tr>'; }).join('') + '</table>'; }
  var TNOTE = 'This is the College Board rubric used on the AP exam. If your teacher’s rubric is different, follow your teacher’s.';
  function rubricCards(which) {
    var t1 = 'The DBQ (document-based question) is 25 percent of your AP score. You get 7 documents and 60 minutes: about 15 minutes to read and plan, then 45 to write. It is scored out of 7 points.';
    var t2 = 'The LEQ (long essay question) is 15 percent of your AP score. You get one broad question that covers several periods and 40 minutes. You choose which examples to write about. It is scored out of 6 points.';
    return (which !== 'leq' ? '<div class="card"><h2>📜 How the DBQ is scored</h2><p class="lead">' + t1 + ' ' + C().sayBtn(t1) + '</p>' + rubTable(DBQ_RUB) +
        '<p class="small"><b>HIPP</b> helps with sourcing: <b>H</b>istorical situation, <b>I</b>ntended audience, <b>P</b>urpose, and <b>P</b>oint of view. Pick one, and explain why it matters for your argument. ' + TNOTE + '</p></div>' : '') +
      (which !== 'dbq' ? '<div class="card"><h2>🧭 How the LEQ is scored</h2><p class="lead">' + t2 + ' ' + C().sayBtn(t2) + '</p>' + rubTable(LEQ_RUB) + '<p class="small">' + TNOTE + '</p></div>' : '');
  }

  /* ---------- hub ---------- */
  function tile(href, icon, name, sub, tag) { return '<a class="act" href="' + href + '"><span class="ai">' + icon + '</span><span><div class="an">' + name + '</div><div class="ap">' + sub + '</div></span>' + (tag ? '<span class="lt">' + tag + '</span>' : '') + '</a>'; }
  function progTag(id, steps, full, max) { var r = got(id), n = steps.filter(function (x) { return r[x.k] != null; }).length; return r.full != null ? 'Scored ' + r.full + '/' + max : n ? n + '/' + steps.length + ' steps' : ''; }
  function dbqTiles() { return dbqs().map(function (d) { return tile('#dbq/' + d.id, '📜', 'Period ' + d.period + ': ' + E(d.title), d.prompt, progTag(d.id, DSTEPS, 'full', 7)); }).join('') || '<p class="small">' + C().CLOSED_MSG + '</p>'; }
  function leqTiles() { return leqs().map(function (d) { return tile('#leq/' + d.id, SK[d.skill].icon, E(d.title) + ' <span class="small">(' + d.years + ')</span>', d.prompt, progTag(d.id, LSTEPS, 'full', 6)); }).join(''); }
  function hub() {
    var c = C(), t = 'Section II of the AP exam is two essays: one DBQ and one LEQ. Practice them one step at a time first, then write a whole essay with the timer and score it with the real rubric.';
    c.page(['#', 'Home'], '<div class="card"><h2>✍️ Essays: DBQ and LEQ</h2><p class="lead">' + t + ' ' + c.sayBtn(t) + '</p><div class="actions">' + (on('dbq') ? '<a class="btn primary" href="#dbq">📜 DBQ workshop</a>' : '') + (on('leq') ? '<a class="btn primary" href="#leq">🧭 LEQ builder</a>' : '') + '</div></div>' +
      (on('dbq') ? '<div class="sem">DBQ workshop (documents, 60 minutes)</div><div class="card">' + dbqTiles() + '<p class="small"><a href="#dbq">How the DBQ is scored →</a></p></div>' : '') +
      (on('leq') ? '<div class="sem">LEQ builder (no documents, 40 minutes)</div><div class="card">' + leqTiles() + '<p class="small"><a href="#leq">How the LEQ is scored →</a></p></div>' : '') +
      (!on('dbq') && !on('leq') ? '<div class="card">Your teacher hasn’t opened essay practice yet.</div>' : ''));
  }

  /* ---------- documents ---------- */
  function picDoc(x) {
    var p = (US.pics || {})[x.pic]; if (!p || !p.src) return '<div class="dbody">' + x.body + '</div>';
    return '<button class="pzoom docpic" data-pid="' + E(p.id) + '" aria-label="Enlarge Document ' + x.n + '"><img src="' + E(p.src) + '" alt="' + E(x.body) + '" loading="lazy"><span class="zbadge">🔍</span></button><div class="dbody small">' + x.body + '</div><div class="pcred">' + E(p.cred || '') + (p.lic ? ' ' + E(p.lic) : '') + '</div>';
  }
  function docHtml(x) { return '<div class="doc"><div class="dhead">Document ' + x.n + '</div><div class="dsrc">Source: ' + x.src + '</div>' + (x.pic ? picDoc(x) : '<div class="dbody">' + x.body + '</div>') + '</div>'; }
  function allDocs(d, open) { return '<details class="setupbox"' + (open ? ' open' : '') + '><summary>The prompt and all ' + d.docs.length + ' documents</summary><p><b>' + d.prompt + '</b></p>' + d.docs.map(docHtml).join('') + '<p class="small">The documents are real primary sources. Some are shortened (…), as on the AP exam.</p></details>'; }

  /* ---------- shared pieces ---------- */
  function listBox(id, items) { return '<div class="chk" data-box="' + id + '"><div class="small" style="margin-bottom:4px"><b>Checklist.</b> Tick every box your writing really meets.</div>' + items.map(function (t, j) { return '<label class="ck"><input type="checkbox" data-j="' + j + '"> <span>' + t + '</span></label>'; }).join('') + '<div class="ptline" id="pl-' + id + '"></div></div>'; }
  function marks(id) { var b = document.querySelector('[data-box="' + id + '"]'); return b ? [].map.call(b.querySelectorAll('input'), function (x) { return x.checked; }) : []; }
  function wireList(id, fmt) { var b = document.querySelector('[data-box="' + id + '"]'); function upd() { var m = marks(id), n = m.filter(Boolean).length, el = document.getElementById('pl-' + id); el.textContent = fmt(n, m.length); el.className = 'ptline' + (n === m.length ? ' good' : ''); } b.addEventListener('change', upd); upd(); }
  function stepsCard(kind, d, steps, max, sub) {
    var r = got(d.id);
    return '<div class="card"><div class="small">' + sub + '</div><h2>' + E(d.title) + '</h2><p class="qtxt"><b>' + d.prompt + '</b> ' + C().sayBtn(d.prompt) + '</p>' +
      '<p class="small">Do the steps in order the first time. Each one teaches one rubric point. Then write the whole essay with the timer.</p>' +
      steps.map(function (x, j) { var v = r[x.k]; return tile('#' + kind + '/' + d.id + '/' + x.k, x.icon, 'Step ' + (j + 1) + ': ' + x.name, x.sub, v == null ? '' : 'Done · ' + (x.k === 'full' ? v + '/' + max : typeof v === 'string' ? v : v + '%')); }).join('') +
      (kind === 'dbq' ? '<div class="actions"><a class="btn" href="#dbq/' + d.id + '/print">🖨️ Print the prompt and documents</a></div>' : '') + '</div>';
  }
  function mcStep(kind, d, key, title, lead, x, ownPh, ownChecks, model, next) {
    var c = C(), back = ['#' + kind + '/' + d.id, d.title];
    c.page(back, '<div class="card"><h2>' + title + '</h2><p class="lead">' + lead + '</p><p><b>The prompt:</b> ' + d.prompt + '</p><div id="q"></div><div id="own"></div></div>');
    US.ui.mc(document.getElementById('q'), x, function (ok) {
      rec(d.id, key, ok ? 100 : 0);
      if (!ownPh) { document.getElementById('own').innerHTML = (model ? '<div class="model">' + model + '</div>' : '') + '<div class="actions">' + next + '</div>'; return; }
      var r = got(d.id), tk = key + 'Txt';
      document.getElementById('own').innerHTML = '<h3>Now write your own</h3>' + (kind === 'dbq' ? allDocs(d, false) : '') + '<textarea class="frqta" id="ta" rows="4" placeholder="' + E(ownPh) + '">' + E(r[tk] || '') + '</textarea><div class="actions"><button class="btn primary" id="chk">Check mine</button></div><div id="tres"></div>';
      var ta = document.getElementById('ta'); ta.oninput = function () { rec(d.id, tk, ta.value); };
      document.getElementById('chk').onclick = function () {
        document.getElementById('tres').innerHTML = '<div class="model">' + model + '</div>' + listBox('own', ownChecks) + '<div class="actions">' + next + '</div>';
        wireList('own', function (n, m) { return n === m ? '✅ This would earn the point.' : n + ' of ' + m + ' boxes ticked'; });
      };
    });
  }

  /* ---------- DBQ ---------- */
  var DSTEPS = [
    { k: 'unpack', icon: '🔍', name: 'Unpack the prompt', sub: 'What is it really asking?' },
    { k: 'docs', icon: '📄', name: 'Read the documents', sub: 'Main idea and sourcing (HIPP) for all 7' },
    { k: 'group', icon: '🗂️', name: 'Group the documents', sub: 'Which documents make the same point?' },
    { k: 'context', icon: '🌎', name: 'Contextualization', sub: 'Set the scene, then connect it' },
    { k: 'thesis', icon: '🎯', name: 'Thesis', sub: 'A claim and a line of reasoning' },
    { k: 'body', icon: '🧱', name: 'A body paragraph', sub: 'Use documents, explain, source, and add outside evidence' },
    { k: 'complex', icon: '🧠', name: 'Complexity', sub: 'The hardest point: weigh, qualify, connect' },
    { k: 'full', icon: '⏱️', name: 'Write the whole DBQ', sub: 'Timed, then score it with the rubric' }];
  function dbqById(id) { return dbqs().filter(function (d) { return d.id === id; })[0]; }
  function dbqRoute(p) {
    var c = C();
    if (!on('dbq')) return c.page(HUB, '<div class="card">Your teacher hasn’t opened the DBQ workshop yet.</div>');
    if (!p[1]) return c.page(HUB, rubricCards('dbq') + '<div class="card"><h3 class="ch">Pick a DBQ</h3>' + dbqTiles() + '</div>');
    var d = dbqById(p[1]); if (!d) return dbqRoute(['dbq']);
    var k = p[2], back = ['#dbq/' + d.id, d.title], nx = function (s, label) { return '<a class="btn primary" href="#dbq/' + d.id + '/' + s + '">Next: ' + label + ' →</a><a class="btn" href="#dbq/' + d.id + '">All steps</a>'; };
    function quiz(title, items, key) { c.runQuiz({ title: title, back: back, items: items, remake: function () { return c.shuffle(items.slice()); }, onFinish: function (sc) { rec(d.id, key, sc); } }); }
    if (!k) return c.page(['#dbq', 'DBQ workshop'], stepsCard('dbq', d, DSTEPS, 7, 'Period ' + d.period + ' DBQ · ' + d.years));
    if (k === 'print') return printDbq(d);
    if (k === 'unpack') return quiz('Unpack the prompt', [{ u: d.period, q: '<b>The prompt:</b> ' + d.prompt + '<br><br>' + d.unpack.q, ch: mcCh(d.unpack) }], 'unpack');
    if (k === 'docs') {
      var items = [];
      d.docs.forEach(function (x) {
        items.push({ u: d.period, t: 'Document ' + x.n + ': main idea', q: docHtml(x) + '<b>' + x.main.q + '</b>', mq: 'Document ' + x.n + ': ' + x.main.q, ch: mcCh(x.main) });
        items.push({ u: d.period, t: 'Document ' + x.n + ': sourcing', q: docHtml(x) + '<b>' + x.hipp.q + '</b>', mq: 'Document ' + x.n + ': ' + x.hipp.q, ch: mcCh(x.hipp) });
      });
      return c.runQuiz({ title: 'Read the documents', back: back, items: items, onFinish: function (sc) { rec(d.id, 'docs', sc); } });
    }
    if (k === 'group') return groupStep(d, back, nx('context', 'contextualization'));
    if (k === 'context') return mcStep('dbq', d, 'context', '🌎 Contextualization', 'Contextualization describes the bigger situation <b>before or during</b> the years in the prompt, and then <b>connects</b> it to the prompt. One sentence or a name-drop is not enough: write 2 to 4 sentences, and end by tying it to the question.', d.context,
      'Before this time… At the same time… This set the stage for…', ['It describes events or trends from before or during the prompt’s years.', 'It is more than one sentence or a name-drop.', 'It ends by connecting that situation to the prompt.'], '<b>Model contextualization:</b> ' + d.model.context + ' ' + c.sayBtn(d.model.context), nx('thesis', 'thesis'));
    if (k === 'thesis') return mcStep('dbq', d, 'thesis', '🎯 Thesis', 'A thesis answers the prompt with a <b>claim</b> and a <b>line of reasoning</b> (the reasons you will prove). “Evaluate the extent” prompts need an extent: to a great extent, partly, or very little.', d.theses,
      'To a … extent, … because … and …, although …', ['It answers the prompt (it does not just restate it).', 'It makes a claim someone could argue with.', 'It gives a line of reasoning: the reasons I will prove.', 'It says how much (the extent) or which cause mattered most.'], '<b>Model thesis:</b> ' + d.model.thesis + ' ' + c.sayBtn(d.model.thesis), nx('body', 'a body paragraph'));
    if (k === 'body') return bodyStep(d, back, nx('complex', 'complexity'));
    if (k === 'complex') return mcStep('dbq', d, 'complex', '🧠 Complexity', 'The complexity point goes to essays that show a <b>deeper</b> understanding. Ways to earn it: weigh which cause mattered most and why, explain how documents disagree, use sourcing to qualify your argument, or connect to a different time period. It has to run through your argument, not sit in one phrase.', d.complexity,
      '', null, d.model.body.length > 2 ? '<b>A model complexity paragraph:</b> ' + d.model.body[d.model.body.length - 1] : '', nx('full', 'write the whole DBQ'));
    if (k === 'full') return fullStep('dbq', d, back);
    dbqRoute(['dbq', d.id]);
  }
  function groupStep(d, back, next) {
    var c = C(), pick = d.groups.map(function () { return {}; });
    c.page(back, '<div class="card"><h2>🗂️ Group the documents</h2><p class="lead">Strong DBQs group documents that make the same point, then write one body paragraph for each group. For each group below, tap the documents that belong in it. Each document goes in only one group.</p>' + allDocs(d, true) +
      d.groups.map(function (g, j) { return '<div class="frqpart"><b>' + g.name + '</b><div class="chips" data-g="' + j + '">' + d.docs.map(function (x) { return '<button class="chipbtn" data-n="' + x.n + '" aria-pressed="false">Doc ' + x.n + '</button>'; }).join(' ') + '</div><div id="gr' + j + '"></div></div>'; }).join('') +
      '<div class="actions"><button class="btn primary" id="chk">Check my groups</button></div><div id="gres"></div></div>');
    [].forEach.call(document.querySelectorAll('[data-g] .chipbtn'), function (b) { b.onclick = function () { var j = +b.parentNode.dataset.g, n = +b.dataset.n; if (pick[j][n]) delete pick[j][n]; else pick[j][n] = 1; b.classList.toggle('on', !!pick[j][n]); b.setAttribute('aria-pressed', !!pick[j][n]); }; });
    document.getElementById('chk').onclick = function () {
      var right = 0;
      d.groups.forEach(function (g, j) {
        var mine = Object.keys(pick[j]).map(Number).sort(), want = g.docs.slice().sort(), ok = mine.join() === want.join();
        if (ok) right++;
        document.getElementById('gr' + j).innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ Right: ' : '❌ This group is Documents ' + want.join(', ') + '. ') + g.why + '</div>';
      });
      rec(d.id, 'group', right + '/' + d.groups.length);
      document.getElementById('gres').innerHTML = '<div class="msg info">You got ' + right + ' of ' + d.groups.length + ' groups. Some documents could fit more than one group. What matters on the exam is that you can explain why each document supports your point.</div><div class="actions">' + next + '</div>';
    };
  }
  function bodyStep(d, back, next) {
    var c = C(), r = got(d.id);
    c.page(back, '<div class="card"><h2>🧱 Write a body paragraph</h2><p class="lead">Pick one group of documents. Start with a topic sentence that supports your thesis. Use at least 2 documents, explain how each one supports your claim, source one of them (HIPP), and add one specific example from outside the documents.</p>' +
      (r.thesisTxt ? '<div class="yours"><b>Your thesis:</b> ' + E(r.thesisTxt) + '</div>' : '') + allDocs(d, true) +
      '<div class="small">Groups you could use: ' + d.groups.map(function (g) { return '<b>' + g.name + '</b> (Docs ' + g.docs.join(', ') + ')'; }).join('; ') + '</div>' +
      '<textarea class="frqta" id="ta" rows="8" placeholder="Topic sentence… Document 2 shows… This supports my claim because… The author was a … writing to …, so… Another example is…">' + E(r.bodyTxt || '') + '</textarea><div class="actions"><button class="btn primary" id="chk">Check my paragraph</button></div><div id="bres"></div></div>');
    var ta = document.getElementById('ta'); ta.oninput = function () { rec(d.id, 'bodyTxt', ta.value); };
    document.getElementById('chk').onclick = function () {
      var t = ta.value, h = [], docs = (t.match(/\b(doc(ument)?s?\.?\s*\d)/gi) || []).length;
      if (t.trim() && docs < 2) h.push('Name the documents you use, like “Document 2 shows…”. Use at least 2.');
      if (t.trim() && !/\b(because|so|this shows|which means|this supports|as a result|proves)\b/i.test(t)) h.push('After each document, explain how it supports your claim: “This supports my claim because…”.');
      if (t.trim() && !/\b(author|wrote|written|speaker|purpose|audience|point of view|as a|intended|was trying)\b/i.test(t)) h.push('Add sourcing: why does it matter who wrote the document, for whom, when, or why?');
      document.getElementById('bres').innerHTML = (h.length ? '<div class="hint">💡 ' + h.join('<br>💡 ') + '</div>' : '') +
        listBox('bd', ['My topic sentence supports my thesis.', 'I used the content of at least 2 documents and named them.', 'I explained HOW each document supports my claim, not just quoted it.', 'For one document, I explained why its point of view, purpose, situation, or audience matters (sourcing).', 'I added one specific example from outside the documents.']) +
        '<details class="setupbox"><summary>See a model body paragraph</summary><p>' + d.model.body[0] + '</p><p class="small"><b>Outside evidence you could use:</b> ' + d.outside.join('; ') + '</p></details>' +
        '<div class="actions">' + next + '</div>';
      wireList('bd', function (n, m) { rec(d.id, 'body', Math.round(n / m * 100)); return n + ' of ' + m + ' boxes ticked'; });
    };
  }
  function printDbq(d) {
    var c = C();
    c.page(['#dbq/' + d.id, d.title], '<div class="card printme"><div class="actions noprint"><button class="btn primary" id="pr">🖨️ Print</button></div><h2>DBQ: ' + E(d.title) + '</h2><p class="small">Suggested reading and planning time: 15 minutes. Suggested writing time: 45 minutes.</p><p><b>Directions:</b> Read the documents and write an essay that answers the question. Develop a thesis with a line of reasoning; describe the broader context; support your argument with at least 4 documents and one piece of evidence beyond the documents; explain the point of view, purpose, historical situation, or audience of at least 2 documents; and show a complex understanding.</p><p><b>' + d.prompt + '</b></p>' + d.docs.map(docHtml).join('') + '<p class="small">From asl.cool/apush. Documents are real primary sources, shortened as marked (…).</p></div>');
    document.getElementById('pr').onclick = function () { window.print(); };
  }

  /* ---------- LEQ ---------- */
  var SK = { cause: { icon: '⛓️', name: 'Causation', tip: 'Explain WHY something happened (causes) or what it led to (effects), and which mattered most.' },
             ccot: { icon: '🔄', name: 'Continuity and change over time', tip: 'Explain what changed AND what stayed the same, and why.' },
             compare: { icon: '⚖️', name: 'Comparison', tip: 'Explain how two things were alike AND different, and why.' } };
  var LSTEPS = [
    { k: 'unpack', icon: '🔍', name: 'Unpack the prompt', sub: 'The task and the reasoning skill' },
    { k: 'context', icon: '🌎', name: 'Contextualization', sub: 'Set the scene, then connect it' },
    { k: 'thesis', icon: '🎯', name: 'Thesis', sub: 'A claim and a line of reasoning' },
    { k: 'evidence', icon: '🧩', name: 'Pick your evidence', sub: 'Specific, accurate, and on topic' },
    { k: 'complex', icon: '🧠', name: 'Complexity', sub: 'Show both sides of the skill' },
    { k: 'full', icon: '⏱️', name: 'Write the whole LEQ', sub: 'Timed, then score it with the rubric' }];
  function leqById(id) { return leqs().filter(function (d) { return d.id === id; })[0]; }
  function leqRoute(p) {
    var c = C();
    if (!on('leq')) return c.page(HUB, '<div class="card">Your teacher hasn’t opened the LEQ builder yet.</div>');
    if (!p[1]) return c.page(HUB, rubricCards('leq') + '<div class="card"><h3 class="ch">Pick an LEQ</h3><p class="small">On the May 2027 exam the LEQ is one broad question that covers several periods, and you choose the examples. Every question here works that way.</p>' + leqTiles() + '</div>');
    var d = leqById(p[1]); if (!d) return leqRoute(['leq']);
    var k = p[2], back = ['#leq/' + d.id, d.title], nx = function (s, label) { return '<a class="btn primary" href="#leq/' + d.id + '/' + s + '">Next: ' + label + ' →</a><a class="btn" href="#leq/' + d.id + '">All steps</a>'; };
    var sk = SK[d.skill];
    if (!k) return c.page(['#leq', 'LEQ builder'], stepsCard('leq', d, LSTEPS, 6, sk.icon + ' ' + sk.name + ' · ' + d.years));
    if (k === 'unpack') return c.runQuiz({ title: 'Unpack the prompt', back: back, items: [
      { q: '<b>The prompt:</b> ' + d.prompt + '<br><br>' + d.unpack.q, ch: mcCh(d.unpack) },
      { q: '<b>The prompt:</b> ' + d.prompt + '<br><br>' + d.skillq.q, ch: mcCh(d.skillq) }], onFinish: function (sc) { rec(d.id, 'unpack', sc); } });
    if (k === 'context') return mcStep('leq', d, 'context', '🌎 Contextualization', 'Describe the bigger situation <b>before or during</b> the years in the prompt, then <b>connect</b> it to the question. Write 2 to 4 sentences.', d.context,
      'Before ' + d.years.split('–')[0] + '… This set the stage for…', ['It describes events or trends from before or during the prompt’s years.', 'It is more than one sentence or a name-drop.', 'It ends by connecting that situation to the prompt.'], '<b>Model contextualization:</b> ' + d.model.context + ' ' + c.sayBtn(d.model.context), nx('thesis', 'thesis'));
    if (k === 'thesis') return mcStep('leq', d, 'thesis', '🎯 Thesis', 'Your thesis answers the prompt with a <b>claim</b> and a <b>line of reasoning</b>, framed by the skill: <b>' + sk.name + '</b>. ' + sk.tip, d.theses,
      'Although …, … changed / caused / differed … because … and …', ['It answers the prompt (it does not just restate it).', 'It makes a claim someone could argue with.', 'It gives a line of reasoning: the reasons I will prove.', 'It uses the skill: ' + sk.name.toLowerCase() + '.'], '<b>Model thesis:</b> ' + d.model.thesis + ' ' + c.sayBtn(d.model.thesis), nx('evidence', 'pick your evidence'));
    if (k === 'evidence') return evStep(d, back, nx('complex', 'complexity'));
    if (k === 'complex') return mcStep('leq', d, 'complex', '🧠 Complexity', 'For the second reasoning point, show the <b>whole</b> picture: ' + ({ cause: 'weigh causes against each other, or explain both short-term and long-term causes.', ccot: 'explain what changed AND what stayed the same.', compare: 'explain similarities AND differences.' })[d.skill] + ' A counterargument you answer also works.', d.complexity,
      '', null, d.model.body.length > 2 ? '<b>A model complexity paragraph:</b> ' + d.model.body[d.model.body.length - 1] : '', nx('full', 'write the whole LEQ'));
    if (k === 'full') return fullStep('leq', d, back);
    leqRoute(['leq', d.id]);
  }
  function evStep(d, back, next) {
    var c = C(), ev = d.evidence, picked = {}, its = c.shuffle(ev.items.map(function (x, j) { return { x: x, j: j }; }));
    c.page(back, '<div class="card"><h2>🧩 Pick your evidence</h2><p class="lead">Evidence points go to <b>specific</b> examples (a named law, event, person, or group, ideally with a date) that fit the prompt’s years and topic. ' + E(ev.q) + '</p><p><b>The prompt:</b> ' + d.prompt + '</p>' +
      '<div class="chips evpick">' + its.map(function (o) { return '<button class="chipbtn" data-j="' + o.j + '" aria-pressed="false">' + o.x.t + '</button>'; }).join(' ') + '</div><div class="actions"><button class="btn primary" id="chk">Check my picks</button></div><div id="eres"></div></div>');
    [].forEach.call(document.querySelectorAll('.evpick .chipbtn'), function (b) { b.onclick = function () { var j = +b.dataset.j; picked[j] = !picked[j]; b.classList.toggle('on', picked[j]); b.setAttribute('aria-pressed', !!picked[j]); }; });
    document.getElementById('chk').onclick = function () {
      var right = 0;
      var rows = ev.items.map(function (x, j) { var ok = !!picked[j] === !!x.ok; if (ok) right++; return '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (x.ok ? '✅ Good evidence: ' : '🚫 Not strong evidence: ') + '<b>' + x.t + '</b>. ' + x.why + (ok ? '' : ' (' + (picked[j] ? 'You picked it.' : 'You left it out.') + ')') + '</div>'; });
      var pc = Math.round(right / ev.items.length * 100); rec(d.id, 'evidence', pc);
      document.getElementById('eres').innerHTML = '<div class="msg info">You sorted ' + right + ' of ' + ev.items.length + ' correctly.</div>' + rows.join('') + '<details class="setupbox"><summary>More evidence you could use</summary><ul>' + d.outside.map(function (o) { return '<li>' + o + '</li>'; }).join('') + '</ul></details><div class="actions">' + next + '</div>';
    };
  }

  /* ---------- the whole essay, timed ---------- */
  var tmr = null;
  function fullStep(kind, d, back) {
    var c = C(), r = got(d.id), w = r.write, mins = kind === 'dbq' ? 60 : 40, max = kind === 'dbq' ? 7 : 6;
    clearInterval(tmr);
    if (w && w.done) return scoreFull(kind, d, back);
    if (!w) {
      c.page(back, '<div class="card setup"><h2>⏱️ Write the whole ' + kind.toUpperCase() + '</h2><p class="lead">' + (kind === 'dbq' ? 'On the exam you get 60 minutes for the DBQ: about 15 to read the documents and plan, then about 45 to write. Write contextualization, a thesis, 2 or 3 body paragraphs that use at least 4 documents, sourcing for 2 documents, outside evidence, and complexity.' : 'On the exam you get 40 minutes for the LEQ. Plan for about 5 minutes, then write contextualization, a thesis, 2 or 3 body paragraphs with specific evidence, and complexity.') + '</p>' +
        '<h3>Time</h3><div class="modebar" id="tt"><button class="mode on" data-v="1">Standard (' + mins + ' min)</button><button class="mode" data-v="1.5">Time and a half (' + mins * 1.5 + ' min)</button><button class="mode" data-v="2">Double time (' + mins * 2 + ' min)</button><button class="mode" data-v="0">No timer</button></div>' +
        '<h3>Where will you write?</h3><div class="modebar" id="wh"><button class="mode on" data-v="type">Type it here</button><button class="mode" data-v="paper">On paper (the timer runs here)</button></div>' +
        '<p class="small">Your essay saves as you type. If you leave, come back to this step to keep going.</p><div class="actions"><button class="btn primary" id="go">Start →</button></div></div>');
      var mult = 1, where = 'type';
      function wire(sel, f) { [].forEach.call(document.querySelectorAll(sel + ' .mode'), function (b) { b.onclick = function () { [].forEach.call(document.querySelectorAll(sel + ' .mode'), function (x) { x.classList.remove('on'); }); b.classList.add('on'); f(b.dataset.v); }; }); }
      wire('#tt', function (v) { mult = +v; }); wire('#wh', function (v) { where = v; });
      document.getElementById('go').onclick = function () { rec(d.id, 'write', { t0: Date.now(), mult: mult, paper: where === 'paper', txt: '' }); fullStep(kind, d, back); };
      return;
    }
    var lim = w.mult ? Math.round(mins * w.mult) * 60 : 0;
    function left() { return lim - Math.floor((Date.now() - w.t0) / 1000); }
    function end(up) { w.done = true; w.timeUp = !!up; rec(d.id, 'write', w); clearInterval(tmr); scoreFull(kind, d, back); }
    if (lim && left() <= 0) return end(true);
    c.page(back, '<div class="card"><div class="qtop"><span>' + (kind === 'dbq' ? '📜 ' : '🧭 ') + E(d.title) + '</span><span id="tmd">' + (lim ? '' : 'No timer') + '</span></div><p><b>' + d.prompt + '</b></p>' + (kind === 'dbq' ? allDocs(d, true) : '') +
      (w.paper ? '<div class="msg info">Write on paper. When you finish, tap the button to score your essay.</div>' : '<textarea class="frqta" id="ta" rows="18" placeholder="Contextualization… Thesis… Body paragraph 1… Body paragraph 2… Body paragraph 3 or complexity… Conclusion">' + E(w.txt || '') + '</textarea><div class="small" id="wc"></div>') +
      '<div class="actions"><button class="btn primary" id="fin">I’m done: score my essay</button></div></div>');
    var ta = document.getElementById('ta'), wc = document.getElementById('wc');
    if (ta) { var count = function () { wc.textContent = (ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0) + ' words · many strong ' + kind.toUpperCase() + 's are ' + (kind === 'dbq' ? '600 to 1,000' : '450 to 800') + ' words'; }; ta.oninput = function () { w.txt = ta.value; rec(d.id, 'write', w); count(); }; count(); }
    document.getElementById('fin').onclick = function () { end(false); };
    if (lim) {
      var tick = function () { var el = document.getElementById('tmd'); if (!el) { clearInterval(tmr); return; } var sl = left(); if (sl <= 0) return end(true); el.textContent = '⏱ ' + Math.floor(sl / 60) + ':' + ('0' + sl % 60).slice(-2); el.className = 'timer' + (sl < 300 ? ' low' : ''); };
      tick(); tmr = setInterval(tick, 1000);
    }
  }
  function scoreFull(kind, d, back) {
    var c = C(), w = got(d.id).write || {}, R = kind === 'dbq' ? DBQ_RUB : LEQ_RUB, max = R.length;
    c.page(back, '<div class="card"><h2>' + (kind === 'dbq' ? '📜' : '🧭') + ' Score your ' + kind.toUpperCase() + '</h2>' + (w.timeUp ? '<div class="msg info">⏱ Time’s up.</div>' : '') + '<p class="lead">Read your essay, then tick each rubric point you really earned. Be honest: this is practice. The model essay below shows what each point looks like.</p>' +
      '<div class="yours" style="white-space:pre-wrap;max-height:340px;overflow:auto">' + (w.txt ? E(w.txt) : '<i>You wrote this one on paper.</i>') + '</div>' +
      '<div class="chk" data-box="rb">' + R.map(function (x, j) { return '<label class="ck"><input type="checkbox" data-j="' + j + '"> <span><b>' + x.name + ':</b> ' + x.c + '</span></label>'; }).join('') + '<div class="ptline" id="pl-rb"></div></div>' +
      '<details class="setupbox"><summary>See the model essay</summary><p><b>Contextualization:</b> ' + d.model.context + '</p><p><b>Thesis:</b> ' + d.model.thesis + '</p>' + d.model.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '<p class="small"><b>' + (kind === 'dbq' ? 'Outside evidence' : 'Evidence') + ' you could use:</b> ' + d.outside.join('; ') + '</p></details>' +
      '<div class="actions"><button class="btn primary" id="save">Save my score</button><button class="btn" id="redo">Write it again</button><a class="btn" href="#' + kind + '">Another ' + kind.toUpperCase() + '</a></div></div>');
    wireList('rb', function (n) { return n + ' of ' + max + ' points'; });
    document.getElementById('save').onclick = function () {
      var n = marks('rb').filter(Boolean).length; rec(d.id, 'full', n);
      c.page(back, '<div class="card score"><div class="big">' + n + '/' + max + '</div><h2>' + (n >= max - 1 ? '🌟 That’s a strong essay.' : n >= Math.ceil(max / 2) ? '👍 Solid. Go after the points you missed next time.' : '💪 Good practice. Try the steps again for the parts you missed.') + '</h2><div class="actions" style="justify-content:center"><a class="btn primary" href="#' + kind + '">Another ' + kind.toUpperCase() + '</a><a class="btn" href="#' + kind + '/' + d.id + '">All steps</a><a class="btn" href="#essays">Essays home</a></div></div>');
      if (n >= max - 1 && c.confetti) c.confetti();
    };
    document.getElementById('redo').onclick = function () { if (!confirm('Start a new essay? Your saved essay will be cleared.')) return; rec(d.id, 'write', null); fullStep(kind, d, back); };
  }

  US.essayRoute = function (p) {
    if (p[0] === 'dbq') return dbqRoute(p);
    if (p[0] === 'leq') return leqRoute(p);
    hub();
  };
  US.ESS.api = { allDocs: allDocs, dbqs: dbqs, leqs: leqs, DBQ_RUB: DBQ_RUB, LEQ_RUB: LEQ_RUB, wireList: wireList, marks: marks };      // used by exam.js (the full practice AP exam)
  US.essayCounts = function () { return { dbq: US.ESS.dbqs.length, leq: US.ESS.leqs.length }; };
})();
