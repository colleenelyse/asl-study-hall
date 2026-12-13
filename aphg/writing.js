/* asl.cool/aphg — 2026-12-12: writing practice for class FRQs and DBQs.
   #write = the hub; #write/grade|fix|verb/<unit or 0>; #dbq = the DBQ workshop; #dbq/<id>/<step>.
   Content is in wrdata.js (HG.WR.add(unit, { grade, verbs, dbq })). Uses HG.core (app.js) and HG.frqKit (exam.js). */
(function () {
  HG.WR = { u: {}, add: function (n, o) { this.u[n] = o; } };
  function C() { return HG.core; }
  function K() { return HG.frqKit; }
  function st() { var s = C().store(); s.wr = s.wr || {}; s.dbq = s.dbq || {}; return s; }
  function openUnits() { return [1, 2, 3, 4, 5, 6, 7].filter(function (u) { return HG.WR.u[u] && C().unitOpen('u' + u); }); }
  function pickU(u) { return u ? (openUnits().indexOf(u) >= 0 ? [u] : []) : openUnits(); }
  function frqTitle(u, f) { var x = (C().U(u).frq || [])[f]; return x ? x.title : ''; }
  function mcCh(x) { return x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }); }
  var HUB = ['#write', 'Writing practice'];

  /* ---------- Grade It: is this a point? ---------- */
  function gradeItem(u, g) {
    var c = C();
    var shortId = g.ok && /^(identify|name|state)$/.test(K().verb(g.q)) && g.a.trim().split(/\s+/).length < 5, why = g.why + (shortId ? ' (On the AP exam a few words are enough. Your class FRQ guide asks for one complete sentence that restates the question.)' : '');
    return { u: u, t: frqTitle(u, g.f), hid: 'wr:' + g.a.slice(0, 40),
      q: '<b>' + g.q + '</b><div class="yours"><b>A student wrote:</b> ' + g.a + '</div><div class="small">To earn the point: ' + g.pts + '</div><div style="margin-top:6px">Does this answer earn the point?</div>',
      mq: '<b>' + g.q + '</b><div class="yours"><b>A student wrote:</b> ' + g.a + '</div>',
      ch: [{ t: 'Yes, it earns the point', ok: g.ok, why: g.ok ? why : 'This answer doesn’t earn the point.' },
           { t: 'No, it doesn’t earn the point', ok: !g.ok, why: g.ok ? 'This answer does earn the point.' : g.why }] };
  }
  function gradeItems(u, n) {
    var out = []; pickU(u).forEach(function (k) { HG.WR.u[k].grade.forEach(function (g) { out.push(gradeItem(k, g)); }); });
    return C().shuffle(out).slice(0, n);
  }
  HG.wrDaily = function (units) {   // one Grade It item in the Daily 10
    var us = units.filter(function (u) { return HG.WR.u[u] && C().unitOpen('u' + u); }); if (!us.length) return null;
    var u = us[Math.floor(Math.random() * us.length)], g = C().shuffle(HG.WR.u[u].grade)[0]; return g ? gradeItem(u, g) : null;
  };

  /* ---------- Match the verb ---------- */
  var VD = { identify: 'names it', describe: 'gives details of what it is or looks like', explain: 'says why or how, with cause and effect' };
  var VL = { identify: 'It identifies (only names it)', describe: 'It describes (gives details)', explain: 'It explains (says why or how)' };
  function verbItems(u, n) {
    var out = [];
    pickU(u).forEach(function (k) {
      HG.WR.u[k].verbs.forEach(function (v) {
        if (Math.random() < 0.5) {
          var w = ['identify', 'describe', 'explain'][Math.floor(Math.random() * 3)];
          out.push({ u: k, t: v.about, q: 'Read this answer about <b>' + v.about + '</b>:<div class="yours">' + v.a[w] + '</div>What does this answer do?',
            ch: ['identify', 'describe', 'explain'].map(function (x) { return { t: VL[x], ok: x === w, why: x === w ? 'This answer ' + VD[w] + '.' + (w === 'explain' ? ' Look for the “because” or “so” that links a cause to an effect.' : w === 'describe' ? ' It tells what it is like, but not why it happens.' : ' It names the idea and stops. (In class, write identify answers as one complete sentence.)') : 'An answer that ' + x + 's would ' + VD[x] + '. This one doesn’t do that.' }; }) });
        } else {
          out.push({ u: k, t: v.about, q: '<b>' + v.q.explain + '</b><br>Which answer earns the point?',
            ch: ['explain', 'describe', 'identify'].map(function (x) { return { t: v.a[x], ok: x === 'explain', why: x === 'explain' ? 'This one explains: it says why or how, with a clear cause and effect.' : x === 'describe' ? 'This one only describes. An explain question needs the why or how (a “because” or “so”).' : 'This one only names the idea. An explain question needs the why or how.' }; }) });
        }
      });
    });
    return C().shuffle(out).slice(0, n);
  }

  /* ---------- Fix It: rewrite a 0-point answer ---------- */
  function fixRun(u) {
    var c = C(), s = st(), list = [];
    pickU(u).forEach(function (k) { HG.WR.u[k].grade.forEach(function (g) { if (!g.ok && g.fix) list.push({ u: k, g: g }); }); });
    list = c.shuffle(list).slice(0, 5);
    if (!list.length) return c.page(HUB, '<div class="card">' + c.CLOSED_MSG + '</div>');
    var i = 0, got = 0;
    function show() {
      if (i >= list.length) {
        s.best['wfix' + u] = Math.max(s.best['wfix' + u] || 0, Math.round(got / list.length * 100)); c.save();
        return c.page(HUB, '<div class="card score"><div class="big">🛠️</div><h2>You fixed ' + got + ' of ' + list.length + ' answers</h2><p>Fixing answers is how you learn what graders want. Next, try writing your own from scratch.</p><div class="actions" style="justify-content:center"><a class="btn primary" href="#write/fix/' + u + '/' + Date.now() + '">Fix 5 more</a><a class="btn" href="#frq">✍️ Free-response practice</a><a class="btn" href="#write">Writing practice</a></div></div>');
      }
      var x = list[i], g = x.g, p = { q: g.q, pts: g.pts };
      c.page(HUB, '<div class="card"><div class="qtop"><span>🛠️ Fix It · Unit ' + x.u + '</span><span>' + (i + 1) + ' / ' + list.length + '</span></div><div class="bar"><i style="width:' + (i / list.length * 100) + '%"></i></div>' +
        '<div class="small">' + c.esc(frqTitle(x.u, g.f)) + '</div><div class="frqpart"><b>' + g.q + '</b> ' + c.sayBtn(g.q) + '<div class="small">To earn the point: ' + g.pts + '</div>' +
        '<div class="yours"><b>A student wrote (0 points):</b> ' + g.a + '</div><div class="hint">🧑‍⚖️ <b>Why it got no point:</b> ' + g.why + '</div>' +
        '<p><b>Your turn:</b> rewrite it so it earns the point.</p><textarea class="frqta" id="ta" rows="4" placeholder="Type your fixed answer."></textarea>' +
        '<div class="actions"><button class="btn primary" id="chk">Check my fix</button></div><div id="ans"></div></div></div>');
      var ta = document.getElementById('ta'), b = document.getElementById('chk');
      b.onclick = function () {
        ta.readOnly = true; b.remove();
        var pa = { q: g.q, pts: g.pts, a: g.fix };
        document.getElementById('ans').innerHTML = K().partBox('fx', pa, ta.value, null, true).replace('<b>Model answer:</b>', '<b>One fix that earns the point:</b>') +
          '<div class="actions"><button class="btn primary" id="nx">' + (i === list.length - 1 ? 'Finish →' : 'Next answer →') + '</button></div>';
        K().wireBox('fx');
        document.getElementById('nx').onclick = function () { if (K().earned(K().boxMarks('fx'))) got++; i++; show(); };
      };
    }
    show();
  }

  /* ---------- the hub ---------- */
  function hub() {
    var c = C(), us = openUnits(), s = st();
    if (!us.length) return c.page(['#', 'Home'], '<div class="card">' + c.CLOSED_MSG + '</div>');
    var lead = 'FRQs and DBQs get easier with small, focused practice. Start with Grade It to learn what earns a point, then Fix It, then write your own. For DBQs, the workshop walks you through one step at a time.';
    function tile(href, icon, name, sub, best) { return '<a class="act" href="' + href + '"><span class="ai">' + icon + '</span><span><div class="an">' + name + '</div><div class="ap">' + sub + '</div></span>' + (best != null ? '<span class="lt">Best ' + best + '%</span>' : '') + '</a>'; }
    c.page(['#', 'Home'], '<div class="card"><h2>✍️ Writing practice: FRQs and DBQs</h2><p class="lead">' + lead + ' ' + c.sayBtn(lead) + '</p></div>' +
      '<div class="sem">FRQ skills (5 minutes each)</div><div class="card">' +
      tile('#write/grade/0', '🧑‍⚖️', 'Grade It', 'Read a student’s answer. Does it earn the point? See the grader’s reason.', s.best.wgrade0) +
      tile('#write/fix/0', '🛠️', 'Fix It', 'Rewrite a 0-point answer so it earns the point.', s.best.wfix0) +
      tile('#write/verb/0', '🎯', 'Match the verb', 'Identify, describe, or explain? Learn what each one asks for.', s.best.wverb0) +
      tile('#frq', '✍️', 'Write a whole FRQ', 'Type all 7 parts, then score each with the checklist.') +
      tile('#exam', '🏁', 'Full practice AP exam', 'Both sections, timed, with an estimated AP score.') +
      tile('#espen', '🧭', 'ESPeN', 'Sort effects: Economic, Social, Political, eNvironmental.', s.best.espen) +
      '<div class="chips" style="margin-top:10px"><span class="small">Just one unit:</span> ' + us.map(function (u) { return '<a class="chipbtn" href="#write/grade/' + u + '">Grade It: Unit ' + u + '</a>'; }).join(' ') + '</div></div>' +
      '<div class="sem">DBQ workshop</div><div class="card">' + dbqTiles() + '<p class="small"><a href="#dbq">How DBQs are scored →</a> · <a href="#context">🕰️ Background: world events and empires (for contextualization)</a></p></div>');
  }
  function dbqTiles() {
    var s = st();
    return openUnits().map(function (u) {
      var d = HG.WR.u[u].dbq, r = s.dbq[d.id] || {}, n = STEPS.filter(function (x) { return r[x.k] != null; }).length;
      return '<a class="act" href="#dbq/' + d.id + '"><span class="ai">📜</span><span><div class="an">Unit ' + u + ': ' + C().esc(d.title) + '</div><div class="ap">' + d.prompt + '</div></span>' + (n ? '<span class="lt">' + n + '/' + STEPS.length + ' steps</span>' : '') + '</a>';
    }).join('');
  }

  /* ---------- DBQ workshop ---------- */
  var STEPS = [
    { k: 'unpack', icon: '🔍', name: 'Unpack the prompt', sub: 'What is it really asking?' },
    { k: 'docs', icon: '📄', name: 'Read the documents', sub: 'Main idea and sourcing for all 6' },
    { k: 'group', icon: '🗂️', name: 'Group the documents', sub: 'Which documents go together?' },
    { k: 'thesis', icon: '🎯', name: 'Write a thesis', sub: 'Pick the strongest, then write your own' },
    { k: 'body', icon: '🧱', name: 'Write a body paragraph', sub: 'Use documents, explain, and source' },
    { k: 'full', icon: '⏱️', name: 'Write the whole DBQ', sub: 'Timed, then score it with the rubric' }];
  var RUBRIC = [
    { k: 'A', name: 'Thesis (1 point)', c: 'My thesis makes a claim that answers the prompt AND gives a line of reasoning (my “because”).' },
    { k: 'B', name: 'Contextualization (1 point)', c: 'I described the bigger situation (before or around this topic) and connected it to the prompt.' },
    { k: 'C1', name: 'Evidence from the documents (point 1 of 2)', c: 'I accurately described what at least 3 documents say.' },
    { k: 'C2', name: 'Evidence from the documents (point 2 of 2)', c: 'I used at least 4 documents to SUPPORT my argument (not just summarized them).' },
    { k: 'D', name: 'Evidence beyond the documents (1 point)', c: 'I used one specific, accurate example that is not in the documents.' },
    { k: 'E', name: 'Sourcing (1 point)', c: 'For at least 2 documents, I explained why the source’s point of view, purpose, historical situation, or audience matters for my argument.' },
    { k: 'F', name: 'Complexity (1 point)', c: 'My essay shows deeper understanding: I explained more than one side, a counterargument, change and continuity, or connections across scales.' }];
  function dbqById(id) { var hit = null; openUnits().forEach(function (u) { if (HG.WR.u[u].dbq.id === id) hit = { u: u, d: HG.WR.u[u].dbq }; }); return hit; }
  function docHtml(x) { return '<div class="doc"><div class="dhead">Document ' + x.n + '</div><div class="dsrc">Source: ' + x.src + '</div><div class="dbody">' + x.body + '</div></div>'; }
  function allDocs(d, open) { return '<details class="setupbox"' + (open ? ' open' : '') + '><summary>The prompt and all 6 documents</summary><p><b>' + d.prompt + '</b></p>' + d.docs.map(docHtml).join('') + '</details>'; }
  function rec(id, k, v) { var s = st(); s.dbq[id] = s.dbq[id] || {}; s.dbq[id][k] = v; C().save(); }
  function rubricCard() {
    var t = 'Most AP teachers score DBQs out of 7 points with this rubric (it comes from the AP history exams). If your teacher’s rubric is different, follow your teacher’s.';
    return '<div class="card"><h2>📜 How DBQs are scored</h2><p class="lead">' + t + ' ' + C().sayBtn(t) + '</p><table class="sheet gtab">' + RUBRIC.map(function (r) { return '<tr><th>' + r.name + '</th><td>' + r.c.replace(/^I |^My /, function (m) { return m === 'I ' ? 'You ' : 'Your '; }).replace(/\bmy\b/g, 'your').replace(/\bI\b/g, 'you') + '</td></tr>'; }).join('') + '</table>' +
      '<p class="small"><b>HIPP</b> is a way to remember sourcing: <b>H</b>istorical situation, <b>I</b>ntended audience, <b>P</b>urpose, and <b>P</b>oint of view. Pick one and explain why it matters for the argument.</p></div>';
  }
  function dbqList() {
    var c = C(); if (!openUnits().length) return c.page(['#', 'Home'], '<div class="card">' + c.CLOSED_MSG + '</div>');
    c.page(HUB, rubricCard() + '<div class="card"><h3 class="ch">Pick a DBQ</h3>' + dbqTiles() + '</div>');
  }
  function dbqSet(id) {
    var c = C(), hit = dbqById(id); if (!hit) return dbqList();
    var d = hit.d, r = st().dbq[id] || {};
    c.page(['#dbq', 'DBQ workshop'], '<div class="card"><div class="small">Unit ' + hit.u + ' DBQ</div><h2>' + c.esc(d.title) + '</h2><p class="qtxt"><b>' + d.prompt + '</b> ' + c.sayBtn(d.prompt) + '</p>' +
      '<p class="small">Do the steps in order the first time. Each step teaches one part of the DBQ. The documents were written for practice.</p>' +
      STEPS.map(function (x, j) { return '<a class="act" href="#dbq/' + id + '/' + x.k + '"><span class="ai">' + x.icon + '</span><span><div class="an">Step ' + (j + 1) + ': ' + x.name + '</div><div class="ap">' + x.sub + '</div></span>' + (r[x.k] != null ? '<span class="lt">Done · ' + (x.k === 'full' ? r[x.k] + '/7' : x.k === 'group' ? r[x.k] : r[x.k] + '%') + '</span>' : '') + '</a>'; }).join('') + '</div>');
  }
  function dbqStep(id, k) {
    var c = C(), hit = dbqById(id); if (!hit) return dbqList();
    var d = hit.d, u = hit.u, back = ['#dbq/' + id, d.title];
    function quiz(title, items, key) { c.runQuiz({ title: title, back: back, items: items, remake: function () { return c.shuffle(items); }, onFinish: function (sc) { rec(id, key, sc); } }); }
    if (k === 'unpack') return quiz('Unpack the prompt', [{ u: u, q: '<b>The prompt:</b> ' + d.prompt + '<br><br>' + d.unpack.q, ch: mcCh(d.unpack) }], 'unpack');
    if (k === 'docs') {
      var items = [];
      d.docs.forEach(function (x) {
        items.push({ u: u, t: 'Document ' + x.n + ': main idea', q: docHtml(x) + '<b>' + x.main.q + '</b>', mq: 'Document ' + x.n + ': ' + x.main.q, ch: mcCh(x.main) });
        items.push({ u: u, t: 'Document ' + x.n + ': sourcing', q: docHtml(x) + '<b>' + x.hipp.q + '</b>', mq: 'Document ' + x.n + ': ' + x.hipp.q, ch: mcCh(x.hipp) });
      });
      return quiz('Read the documents', items, 'docs');
    }
    if (k === 'group') return groupStep(id, hit, back);
    if (k === 'thesis') return thesisStep(id, hit, back);
    if (k === 'body') return bodyStep(id, hit, back);
    if (k === 'full') return fullStep(id, hit, back);
    dbqSet(id);
  }
  function groupStep(id, hit, back) {
    var c = C(), d = hit.d, pick = d.groups.map(function () { return {}; });
    c.page(back, '<div class="card"><h2>🗂️ Group the documents</h2><p class="lead">Strong DBQs group documents that make the same point, then write one paragraph per group. For each group below, tap the documents that belong in it. Each document goes in only one group.</p>' + allDocs(d, true) +
      d.groups.map(function (g, j) { return '<div class="frqpart"><b>' + g.name + '</b><div class="chips" data-g="' + j + '">' + d.docs.map(function (x) { return '<button class="chipbtn" data-n="' + x.n + '">Doc ' + x.n + '</button>'; }).join(' ') + '</div><div id="gr' + j + '"></div></div>'; }).join('') +
      '<div class="actions"><button class="btn primary" id="chk">Check my groups</button></div><div id="gres"></div></div>');
    [].forEach.call(document.querySelectorAll('[data-g] .chipbtn'), function (b) { b.onclick = function () { var j = +b.parentNode.dataset.g, n = +b.dataset.n; if (pick[j][n]) delete pick[j][n]; else pick[j][n] = 1; b.classList.toggle('on', !!pick[j][n]); }; });
    document.getElementById('chk').onclick = function () {
      var right = 0;
      d.groups.forEach(function (g, j) {
        var mine = Object.keys(pick[j]).map(Number).sort(), want = g.docs.slice().sort(), ok = mine.join() === want.join();
        if (ok) right++;
        document.getElementById('gr' + j).innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + (ok ? '✅ Right: ' : '❌ This group is Documents ' + want.join(', ') + '. ') + g.why + '</div>';
      });
      rec(id, 'group', right + '/' + d.groups.length);
      document.getElementById('gres').innerHTML = '<div class="msg info">You got ' + right + ' of ' + d.groups.length + ' groups. Some documents could fit more than one group; what matters is that you can explain why you put each one where you did.</div><div class="actions"><a class="btn primary" href="#dbq/' + id + '/thesis">Next: write a thesis →</a><a class="btn" href="#dbq/' + id + '">All steps</a></div>';
    };
  }
  function listBox(id, items) { return '<div class="chk" data-box="' + id + '"><div class="small" style="margin-bottom:4px"><b>Checklist.</b> Tick every box your writing really meets.</div>' + items.map(function (t, j) { return '<label class="ck"><input type="checkbox" data-j="' + j + '"> <span>' + t + '</span></label>'; }).join('') + '<div class="ptline" id="pl-' + id + '"></div></div>'; }
  function wireList(id, fmt) { var b = document.querySelector('[data-box="' + id + '"]'); function upd() { var m = K().boxMarks(id), n = m.filter(Boolean).length; var el = document.getElementById('pl-' + id); el.textContent = fmt(n, m.length); el.className = 'ptline' + (n === m.length ? ' good' : ''); } b.addEventListener('change', upd); upd(); }
  function thesisStep(id, hit, back) {
    var c = C(), d = hit.d, s = st();
    c.page(back, '<div class="card"><h2>🎯 Write a thesis</h2><p class="lead">A DBQ thesis is one or two sentences that answer the prompt with a <b>claim</b> and a <b>line of reasoning</b> (the reasons you will prove). “Evaluate the degree” prompts need a degree: to a large degree, partly, or very little.</p><p><b>The prompt:</b> ' + d.prompt + '</p><div id="q"></div><div id="own"></div></div>');
    HG.ui.mc(document.getElementById('q'), { q: d.theses.q, c: d.theses.c, w: d.theses.w }, function (ok) {
      rec(id, 'thesis', ok ? 100 : 0);
      var saved = (s.dbq[id] || {}).thesisTxt || '';
      document.getElementById('own').innerHTML = '<h3>Now write your own</h3>' + allDocs(d, false) + '<textarea class="frqta" id="ta" rows="3" placeholder="To a … degree, … because … and …">' + c.esc(saved) + '</textarea><div class="actions"><button class="btn primary" id="chk">Check my thesis</button></div><div id="tres"></div>';
      var ta = document.getElementById('ta'); ta.oninput = function () { rec(id, 'thesisTxt', ta.value); };
      document.getElementById('chk').onclick = function () {
        var t = ta.value, h = [];
        if (t.trim() && !/\b(because|since|due to|as a result|by|through|so)\b/i.test(t)) h.push('Add your line of reasoning: “… because …”.');
        if (t.trim() && /degree/i.test(d.prompt) && !/\b(large|great|small|limited|moderate|partly|partial|some|little|mostly|largely|significant)/i.test(t)) h.push('This prompt asks “to what degree.” Say how much: to a large degree, partly, or very little.');
        document.getElementById('tres').innerHTML = (h.length ? '<div class="hint">💡 ' + h.join('<br>💡 ') + '</div>' : '') + '<div class="model"><b>Model thesis:</b> ' + d.model.thesis + ' ' + c.sayBtn(d.model.thesis) + '</div>' +
          listBox('th', ['It answers the prompt (not just restates it).', 'It makes a claim someone could argue with.', 'It gives a line of reasoning: the reasons I will prove.', d.prompt.match(/degree/i) ? 'It says how much (the degree).' : 'It is one or two sentences.']) +
          '<div class="actions"><a class="btn primary" href="#dbq/' + id + '/body">Next: write a body paragraph →</a></div>';
        wireList('th', function (n, m) { return n === m ? '✅ This thesis would earn the point.' : n + ' of ' + m + ' boxes ticked'; });
      };
    });
  }
  function bodyStep(id, hit, back) {
    var c = C(), d = hit.d, r = st().dbq[id] || {};
    c.page(back, '<div class="card"><h2>🧱 Write a body paragraph</h2><p class="lead">Pick one group of documents. Start with a topic sentence that supports your thesis. Use at least 2 documents, explain how each supports your claim, source one of them, and add one example from outside the documents.</p>' +
      (r.thesisTxt ? '<div class="yours"><b>Your thesis:</b> ' + c.esc(r.thesisTxt) + '</div>' : '') + allDocs(d, true) +
      '<div class="small">Groups you could use: ' + d.groups.map(function (g) { return '<b>' + g.name + '</b> (Docs ' + g.docs.join(', ') + ')'; }).join('; ') + '</div>' +
      '<textarea class="frqta" id="ta" rows="8" placeholder="Topic sentence… Document 2 shows… This supports my claim because… The author is a … so… Another example is…">' + c.esc(r.bodyTxt || '') + '</textarea><div class="actions"><button class="btn primary" id="chk">Check my paragraph</button></div><div id="bres"></div></div>');
    var ta = document.getElementById('ta'); ta.oninput = function () { rec(id, 'bodyTxt', ta.value); };
    document.getElementById('chk').onclick = function () {
      var t = ta.value, h = [], docs = (t.match(/\b(doc(ument)?s?\.?\s*\d)/gi) || []).length;
      if (t.trim() && docs < 2) h.push('Name the documents you use, like “Document 2 shows…”. Graders need to see at least 2.');
      if (t.trim() && !/\b(because|so|this shows|which means|this supports|as a result)\b/i.test(t)) h.push('After each document, explain how it supports your claim: “This supports my claim because…”.');
      if (t.trim() && !/\b(author|written|speaker|purpose|audience|point of view|as a|because (he|she|they) (is|was|are|were))\b/i.test(t)) h.push('Add sourcing: why does it matter who wrote the document, for whom, or why?');
      document.getElementById('bres').innerHTML = (h.length ? '<div class="hint">💡 ' + h.join('<br>💡 ') + '</div>' : '') +
        listBox('bd', ['My topic sentence supports my thesis.', 'I used the content of at least 2 documents and named them.', 'I explained HOW each document supports my claim, not just quoted it.', 'For one document, I explained why its point of view, purpose, situation, or audience matters (sourcing).', 'I added one specific example from outside the documents.']) +
        '<details class="setupbox"><summary>See a model body paragraph</summary>' + d.model.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '<p class="small"><b>Outside evidence you could use:</b> ' + d.outside.join('; ') + '</p></details>' +
        '<div class="actions"><a class="btn primary" href="#dbq/' + id + '/full">Next: write the whole DBQ →</a></div>';
      wireList('bd', function (n, m) { rec(id, 'body', Math.round(n / m * 100)); return n + ' of ' + m + ' boxes ticked'; });
    };
  }
  var tmD = null;
  function fullStep(id, hit, back) {
    var c = C(), d = hit.d, s = st(), r = s.dbq[id] || {}, w = r.write;
    clearInterval(tmD);
    if (w && w.done) return scoreFull(id, hit, back);
    if (!w) {
      c.page(back, '<div class="card setup"><h2>⏱️ Write the whole DBQ</h2><p class="lead">On a real DBQ you get about 15 minutes to read the documents and plan, then about 45 minutes to write: 60 minutes in all. Write a thesis, contextualization, 2 or 3 body paragraphs using at least 4 documents, sourcing, and outside evidence.</p>' +
        '<h3>Time</h3><div class="modebar" id="tt"><button class="mode on" data-v="1">Standard (60 min)</button><button class="mode" data-v="1.5">Time and a half (90 min)</button><button class="mode" data-v="2">Double time (120 min)</button><button class="mode" data-v="0">No timer</button></div>' +
        '<p class="small">Your essay saves as you type. If you leave, come back to this step to keep going.</p><div class="actions"><button class="btn primary" id="go">Start →</button></div></div>');
      var mult = 1;
      [].forEach.call(document.querySelectorAll('#tt .mode'), function (b) { b.onclick = function () { [].forEach.call(document.querySelectorAll('#tt .mode'), function (x) { x.classList.remove('on'); }); b.classList.add('on'); mult = +b.dataset.v; }; });
      document.getElementById('go').onclick = function () { rec(id, 'write', { t0: Date.now(), mult: mult, txt: (r.write || {}).txt || '' }); fullStep(id, hit, back); };
      return;
    }
    var lim = w.mult ? Math.round((d.minutes || 60) * w.mult) * 60 : 0;
    function left() { return lim - Math.floor((Date.now() - w.t0) / 1000); }
    if (lim && left() <= 0) { w.done = true; w.timeUp = true; rec(id, 'write', w); return scoreFull(id, hit, back); }
    c.page(back, '<div class="card"><div class="qtop"><span>📜 ' + c.esc(d.title) + '</span><span id="tmd">' + (lim ? '' : 'No timer') + '</span></div>' + allDocs(d, true) +
      '<textarea class="frqta" id="ta" rows="18" placeholder="Contextualization… Thesis… Body paragraph 1… Body paragraph 2… Conclusion">' + c.esc(w.txt || '') + '</textarea>' +
      '<div class="small" id="wc"></div><div class="actions"><button class="btn primary" id="fin">I’m done: score my essay</button></div></div>');
    var ta = document.getElementById('ta'), wc = document.getElementById('wc');
    function count() { wc.textContent = (ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0) + ' words · many strong DBQs are 500–900 words'; }
    ta.oninput = function () { w.txt = ta.value; rec(id, 'write', w); count(); }; count();
    document.getElementById('fin').onclick = function () { w.done = true; rec(id, 'write', w); clearInterval(tmD); scoreFull(id, hit, back); };
    if (lim) {
      var tick = function () { var el = document.getElementById('tmd'); if (!el) { clearInterval(tmD); return; } var sl = left(); if (sl <= 0) { clearInterval(tmD); w.done = true; w.timeUp = true; rec(id, 'write', w); scoreFull(id, hit, back); return; } el.textContent = '⏱ ' + Math.floor(sl / 60) + ':' + ('0' + sl % 60).slice(-2); el.className = 'timer' + (sl < 300 ? ' low' : ''); };
      tick(); tmD = setInterval(tick, 1000);
    }
  }
  function scoreFull(id, hit, back) {
    var c = C(), d = hit.d, w = (st().dbq[id] || {}).write || {};
    c.page(back, '<div class="card"><h2>📜 Score your DBQ</h2>' + (w.timeUp ? '<div class="msg info">⏱ Time’s up.</div>' : '') + '<p class="lead">Read your essay, then tick each rubric point you really earned. Be honest: this is practice, and the model essay below shows what each point looks like.</p>' +
      '<div class="yours" style="white-space:pre-wrap;max-height:340px;overflow:auto">' + (w.txt ? c.esc(w.txt) : '<i>You wrote this one on paper.</i>') + '</div>' +
      '<div class="chk" data-box="rb">' + RUBRIC.map(function (x, j) { return '<label class="ck"><input type="checkbox" data-j="' + j + '"> <span><b>' + x.name + ':</b> ' + x.c + '</span></label>'; }).join('') + '<div class="ptline" id="pl-rb"></div></div>' +
      '<details class="setupbox"><summary>See the model essay</summary><p><b>Contextualization:</b> ' + d.context + '</p><p><b>Thesis:</b> ' + d.model.thesis + '</p>' + d.model.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '<p class="small"><b>Outside evidence you could use:</b> ' + d.outside.join('; ') + '</p></details>' +
      '<div class="actions"><button class="btn primary" id="save">Save my score</button><button class="btn" id="redo">Write it again</button><a class="btn" href="#dbq">Another DBQ</a></div></div>');
    wireList('rb', function (n) { return n + ' of 7 points'; });
    document.getElementById('save').onclick = function () { var n = K().boxMarks('rb').filter(Boolean).length; rec(id, 'full', n); c.page(back, '<div class="card score"><div class="big">' + n + '/7</div><h2>' + (n >= 6 ? '🌟 That’s a strong DBQ.' : n >= 4 ? '👍 Solid. Aim for the points you missed next time.' : '💪 Good practice. Try the steps again for the parts you missed.') + '</h2><div class="actions" style="justify-content:center"><a class="btn primary" href="#dbq">Another DBQ</a><a class="btn" href="#dbq/' + id + '">All steps</a><a class="btn" href="#write">Writing practice</a></div></div>'); if (n >= 6 && c.confetti) c.confetti(); };
    document.getElementById('redo').onclick = function () { if (!confirm('Start a new essay? Your saved essay will be cleared.')) return; rec(id, 'write', null); fullStep(id, hit, back); };
  }

  /* ---------- routes ---------- */
  HG.writeRoute = function (p) {
    var c = C(), u = +p[2] || 0;
    if (!openUnits().length) return c.page(['#', 'Home'], '<div class="card">' + c.CLOSED_MSG + '</div>');
    if (p[0] === 'dbq') return p[1] ? (p[2] ? dbqStep(p[1], p[2]) : dbqSet(p[1])) : dbqList();
    if (p[1] === 'grade') return c.runQuiz({ title: '🧑‍⚖️ Grade It' + (u ? ': Unit ' + u : ''), key: 'wgrade' + u, back: HUB, items: gradeItems(u, 10), remake: function () { return gradeItems(u, 10); } });
    if (p[1] === 'verb') return c.runQuiz({ title: '🎯 Match the verb' + (u ? ': Unit ' + u : ''), key: 'wverb' + u, back: HUB, items: verbItems(u, 10), remake: function () { return verbItems(u, 10); } });
    if (p[1] === 'fix') return fixRun(u);
    hub();
  };
})();
