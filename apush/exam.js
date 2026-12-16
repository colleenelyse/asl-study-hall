/* asl.cool/apush — 2026-12-12 (from aphg): practice Section I like May 2027 (#exam: 55 MC + 3 short answer) and point-by-point short-answer scoring (#frq/u/i).
   Loaded before app.js; uses US.core (set by app.js) only when a page is opened. */
(function () {
  function C() { return US.core; }
  function cap(s) { s = String(s).trim(); return s.charAt(0).toUpperCase() + s.slice(1); }
  function txt(h) { return String(h).replace(/<[^>]+>/g, ''); }
  function words(s) { return String(s || '').trim().split(/\s+/).filter(Boolean).length; }

  /* ---------- the scoring checklist (shared by practice and the exam) ---------- */
  function verb(q) { var m = txt(q).match(/^\s*\([A-G]\)\s*([A-Za-z]+)/); return m ? m[1].toLowerCase() : ''; }
  function asksExample(p) { return /\bexample\b/i.test(txt(p.q)) && !/example/i.test(p.pts); }
  function checks(p) {
    var list = String(p.pts).replace(/\.\s*$/, '').split(/\s+AND\s+/).map(function (s) { return cap(/^that /i.test(s) ? 'says ' + s : s) + '.'; });
    var v = verb(p.q);
    if (v === 'explain') list.push('I said <b>why or how</b> (a “because” or “so” that links cause and effect), not just named it.');
    else if (v === 'describe') list.push('I gave <b>details</b>, not just a one-word name.');
    else if (v === 'compare') list.push('I talked about <b>both</b> things and said how they are alike or different.');
    if (asksExample(p)) list.push('I named a <b>specific</b> piece of evidence (a person, law, event, or year).');
    return list;
  }
  function hints(p, typed) {
    if (!typed || !typed.trim()) return [];
    var v = verb(p.q), out = [], n = words(typed);
    if (v === 'explain' && !/\b(because|so|since|therefore|thus|leads? to|led to|lead to|caus|result|which means|means that|allows?|makes?|forces?)/i.test(typed))
      out.push('Your answer doesn’t have a “because” or “so” yet. Explain answers need the <b>why</b>.');
    if ((v === 'explain' || v === 'describe' || v === 'compare') && n < 8)
      out.push('This is short for ' + (v === 'explain' ? 'an' : 'a') + ' “' + v + '” question. Graders look for a full sentence or two.');
    if (asksExample(p) && !/[a-z,;:]\s+[A-Z][a-z]/.test(typed) && !/^\s*[A-Z][a-z]+\s+[A-Z]/.test(typed))
      out.push('Specific evidence usually has a name or a date: a person, a law, an event, or a year.');
    if (v === 'compare' && !/\b(both|while|whereas|but|unlike|like|than|similar|differ|same)\b/i.test(typed))
      out.push('Compare answers need a word like “both,” “while,” “but,” or “unlike” to connect the two things.');
    return out;
  }
  /* one part's scoring box. id is unique on the page; marks = saved ticks (array of booleans) */
  function partBox(id, p, typed, marks, noEcho) {
    var c = C(), cs = checks(p), h = hints(p, typed);
    return (noEcho ? '' : typed && typed.trim() ? '<div class="yours"><b>Your answer:</b> ' + c.esc(typed).replace(/\n/g, '<br>') + '</div>' : '<div class="yours small">You wrote this one on paper. Compare it with the model answer.</div>') +
      (h.length ? '<div class="hint">' + h.map(function (x) { return '💡 ' + x; }).join('<br>') + '</div>' : '') +
      '<div class="model"><b>Model answer:</b> ' + p.a + ' ' + c.sayBtn(p.a) + '</div>' +
      '<div class="chk" data-box="' + id + '"><div class="small" style="margin-bottom:4px"><b>Scoring checklist.</b> Tick every box your answer meets. All boxes = 1 point.</div>' +
      cs.map(function (t, j) { return '<label class="ck"><input type="checkbox" data-j="' + j + '"' + (marks && marks[j] ? ' checked' : '') + '> <span>' + t + '</span></label>'; }).join('') +
      '<div class="ptline" id="pl-' + id + '"></div></div>';
  }
  function boxMarks(id) { var b = document.querySelector('[data-box="' + id + '"]'); return b ? [].map.call(b.querySelectorAll('input'), function (x) { return x.checked; }) : []; }
  function earned(m) { return m.length > 0 && m.every(Boolean); }
  function wireBox(id, onChange) {
    var b = document.querySelector('[data-box="' + id + '"]'); if (!b) return;
    function upd() {
      var m = boxMarks(id), n = m.filter(Boolean).length, el = document.getElementById('pl-' + id);
      el.className = 'ptline ' + (earned(m) ? 'good' : '');
      el.innerHTML = earned(m) ? '✅ 1 point' : '0 points so far · ' + n + ' of ' + m.length + ' boxes ticked';
      if (onChange) onChange(m);
    }
    b.addEventListener('change', upd); upd();
  }
  var VERBS = '<p class="small">Task verbs: <b>Identify</b> = name it. <b>Define</b> = say what it means. <b>Describe</b> = give details. <b>Explain</b> = say why or how, with cause and effect. <b>Compare</b> = say how two things are alike or different.</p>';

  /* ---------- free-response practice: type, check, tick (replaces "write on paper, then Yes / Not yet") ---------- */
  US.frqPractice = function (u, i) {
    var c = C(), st = c.store(), f = c.U(u).frq[i];
    if (!f) { location.hash = '#frq'; return; }
    st.frqtxt = st.frqtxt || {};
    var k = 0, got = [], back = ['#frq', 'Short answer'];
    function key(j) { return u + ':' + i + ':' + j; }
    function show() {
      var done = f.parts.slice(0, k).map(function (p, j) {
        return '<details class="frqpart"><summary><b>' + p.q + '</b> ' + (got[j] ? '<span class="lt ok">✅ point</span>' : '<span class="lt no">🔁 not yet</span>') + '</summary>' +
          (st.frqtxt[key(j)] ? '<div class="yours"><b>Your answer:</b> ' + c.esc(st.frqtxt[key(j)]) + '</div>' : '') + '<div class="model">' + p.a + '</div></details>';
      }).join('');
      var cur = f.parts[k];
      var body = '<div class="card"><div class="qtop"><span>' + c.esc(f.title) + '</span><span>' + (cur ? 'Part ' + (k + 1) + ' of ' + f.parts.length : 'Done') + '</span></div><div class="bar"><i style="width:' + (k / f.parts.length * 100) + '%"></i></div>' +
        '<details class="setupbox"' + (k === 0 ? ' open' : '') + '><summary>The question and source</summary><div class="qtxt" style="font-weight:500">' + f.setup + ' ' + c.sayBtn(f.setup) + '</div>' + (f.s ? c.dia(f.s) : '') + '</details>' + done;
      if (cur) {
        body += '<div class="frqpart"><b>' + cur.q + '</b> ' + c.sayBtn(cur.q) +
          '<textarea class="frqta" id="ta" rows="4" placeholder="Type your answer here, or write it on paper.">' + c.esc(st.frqtxt[key(k)] || '') + '</textarea>' +
          '<div class="actions"><button class="btn primary" id="chk">Check my answer</button></div><div id="ans"></div></div>';
      } else {
        var s = got.filter(Boolean).length; st.frq[u + ':' + i] = [s, f.parts.length]; c.save();
        var miss = f.parts.map(function (p, j) { return got[j] ? null : verb(p.q); }).filter(Boolean), ex = miss.filter(function (v) { return v === 'explain'; }).length;
        body += (f.g ? '<h3>The model</h3>' + c.dia(f.g) : '') + '<div class="msg ' + (s === f.parts.length ? 'good' : 'info') + '">You earned ' + s + ' of ' + f.parts.length + ' points. ' +
          (s === f.parts.length ? '🌟 Full marks!' : ex >= 2 ? 'Most of your missed points were “explain” parts. Next time, add a “because” to every explain answer.' : 'Open the parts marked “not yet” above to compare, then try another question.') + '</div>' +
          '<div class="actions"><a class="btn primary" href="#frq">More short answers</a><a class="btn" href="#frq/' + u + '/' + i + '/' + Date.now() + '">Try this one again</a><a class="btn" href="#u/' + u + '">Period ' + u + '</a></div>';
      }
      c.page(back, body + '</div>');
      var ta = document.getElementById('ta');
      if (ta) ta.oninput = function () { st.frqtxt[key(k)] = ta.value; c.save(); };
      var b = document.getElementById('chk');
      if (b) b.onclick = function () {
        c.stopTalk && c.stopTalk();
        var typed = ta.value; ta.readOnly = true; b.remove();
        document.getElementById('ans').innerHTML = partBox('p', cur, typed, null, true) + '<div class="actions"><button class="btn primary" id="nxt">' + (k === f.parts.length - 1 ? 'See my score →' : 'Next part →') + '</button></div>';
        wireBox('p');
        document.getElementById('nxt').onclick = function () { got[k] = earned(boxMarks('p')); k++; show(); };
      };
    }
    show();
  };

  /* ---------- the full practice AP exam ---------- */
  var TIMES = [{ v: 1, t: 'Standard time' }, { v: 1.5, t: 'Time and a half' }, { v: 2, t: 'Double time' }, { v: 0, t: 'No timer' }];
  /* 2026-12-16: the whole May 2027 exam. Weights: multiple choice 40%, short answer 20%, DBQ 25%, LEQ 15%.
     College Board does not publish the cutoffs for a 1 to 5 and they move each year, so the estimate is a range, labeled unofficial. */
  var CUTS = [[70, 5], [57, 4], [45, 3], [32, 2], [0, 1]];
  function estimate(p) { for (var j = 0; j < CUTS.length; j++) if (p >= CUTS[j][0]) return CUTS[j][1]; return 1; }
  var PARTS = { mc: { name: 'Multiple choice', min: 55, w: 40 }, saq: { name: 'Short answer', min: 40, w: 20 }, dbq: { name: 'Document-based question (DBQ)', min: 60, w: 25 }, leq: { name: 'Long essay (LEQ)', min: 40, w: 15 } };
  var MODES = [
    { k: 'full', name: 'Full exam', sub: 'All four parts, 3 hours 15 minutes', plan: ['mc', 'saq', 'dbq', 'leq'] },
    { k: 's1', name: 'Section I', sub: 'Multiple choice + short answer, 1 hour 35 minutes', plan: ['mc', 'saq'] },
    { k: 's2', name: 'Section II', sub: 'DBQ + long essay, 1 hour 40 minutes', plan: ['dbq', 'leq'] },
    { k: 'mc', name: 'Multiple choice only', sub: '55 questions, 55 minutes', plan: ['mc'] },
    { k: 'saq', name: 'Short answer only', sub: '3 questions, 40 minutes', plan: ['saq'] },
    { k: 'dbq', name: 'DBQ only', sub: '7 documents, 60 minutes', plan: ['dbq'] },
    { k: 'leq', name: 'Long essay only', sub: '1 question, 40 minutes', plan: ['leq'] }];
  function kind(f) { return { secondary: 0, primary: 1, data: 2 }[f.src] || 0; }      // SAQ 1 secondary, SAQ 2 primary, SAQ 3 non-text (May 2027)
  function units(scope) { return (scope === 'sem1' ? US.SEM1.units : [1, 2, 3, 4, 5, 6, 7, 8, 9]).filter(function (u) { return C().ready(u); }); }
  function pickFrqs(scope) {
    var c = C(), pool = [[], [], []];
    units(scope).forEach(function (u) { if (!c.unitOpen('u' + u + '.frq')) return; (c.U(u).frq || []).forEach(function (f, i) { pool[kind(f)].push([u, i]); }); });
    var out = [], used = {};
    [0, 1, 2].forEach(function (k) {
      var list = c.shuffle(pool[k]), pick = list.filter(function (x) { return !used[x[0]]; })[0] || list[0];
      if (!pick) { var any = c.shuffle(pool[0].concat(pool[1], pool[2])).filter(function (x) { return !out.some(function (y) { return y[0] === x[0] && y[1] === x[1]; }); })[0]; pick = any; }
      if (pick) { out.push(pick); used[pick[0]] = 1; }
    });
    return out;
  }
  /* a fresh essay each time: the one this student has seen the least, chosen at random among ties */
  function pickEssay(k, scope) {
    var c = C(), A = US.ESS && US.ESS.api, ex = S(), seen = ex.seenE = ex.seenE || {}, u = units(scope);
    if (!A) return null;
    var pool = (k === 'dbq' ? A.dbqs() : A.leqs()).filter(function (d) { return k === 'dbq' ? u.indexOf(d.period) >= 0 : d.periods.every(function (p) { return u.indexOf(p) >= 0; }); });
    if (!pool.length) pool = k === 'dbq' ? A.dbqs() : A.leqs();
    if (!pool.length) return null;
    var low = Math.min.apply(null, pool.map(function (d) { return seen[d.id] || 0; }));
    var d = c.shuffle(pool.filter(function (x) { return (seen[x.id] || 0) === low; }))[0];
    seen[d.id] = (seen[d.id] || 0) + 1; return d.id;
  }
  function S() { var st = C().store(); st.exam = st.exam || {}; return st.exam; }
  function frq(x) { return C().U(x[0]).frq[x[1]]; }
  function planOf(cu) { return cu.plan || ['mc', 'saq']; }
  function essay(k, id) { return (k === 'dbq' ? US.ESS.dbqs : US.ESS.leqs).filter(function (d) { return d.id === id; })[0]; }
  var BACK = ['#', 'Home'], tm2 = null;
  function css() {
    if (document.getElementById('examcss')) return;
    var s = document.createElement('style'); s.id = 'examcss';
    s.textContent = '.xsplit{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;margin:8px 0}.xsplit .xdocs{max-height:70vh;overflow:auto;border:1px solid #cbd3dc;border-radius:8px;padding:6px 10px}.xsplit .xans textarea{min-height:62vh;width:100%;box-sizing:border-box}.xbig{font-size:1.2em}.xbig .small{font-size:.9em}.xbig textarea{font-size:1em}@media(max-width:900px){.xsplit{grid-template-columns:1fr}.xsplit .xdocs{max-height:none}}.xtbl{width:100%;border-collapse:collapse;margin:8px 0;text-align:left}.xtbl th,.xtbl td{padding:6px 8px;border-bottom:1px solid #d9dee5}.xrub{display:grid;grid-template-columns:auto 1fr;gap:2px 8px;text-align:left;font-size:.95em;margin:4px 0 8px}';
    document.head.appendChild(s);
  }

  US.examPage = function () {
    var c = C(), ex = S(), cur = ex.cur; css();
    if (cur && cur.stage === 'frq') return sectionTwo();
    if (cur && (cur.stage === 'dbq' || cur.stage === 'leq')) return essayPage(cur.stage);
    if (cur && cur.stage === 'break') return breakPage(cur.bn || 'saq');
    if (cur && cur.stage === 'score') return cur.sk && cur.sk !== 'saq' ? essayScore(cur.sk) : scorePage(cur.q || 0);
    var lead = 'Practice the whole AP U.S. History exam, built like the new exam starting in May 2027: 55 multiple-choice questions (55 minutes, 40% of your score), 3 short-answer questions (40 minutes, 20%), one document-based question (60 minutes, 25%), and one long essay (40 minutes, 15%). Take the full exam or just one part. You score your own written answers with the College Board rubrics, then get an unofficial AP score estimate and a list of what to study next. Every time you start, you get fresh questions.';
    var hist = (ex.hist || []).slice(-5).reverse();
    c.page(['#', 'Home'], '<div class="card setup"><h2>🏁 Practice AP Exam</h2><p class="lead">' + lead + ' ' + c.sayBtn(lead) + '</p>' +
      '<h3>What do you want to take?</h3><div class="modebar" id="md">' + MODES.map(function (m, j) { return '<button class="mode' + (j === 0 ? ' on' : '') + '" data-v="' + m.k + '" title="' + m.sub + '">' + m.name + '</button>'; }).join('') + '</div><p class="small" id="mdsub"></p>' +
      '<h3>Which periods?</h3><div class="modebar" id="sc"><button class="mode on" data-v="ap">All 9 periods (the real exam)</button><button class="mode" data-v="sem1">Only the periods on my semester final</button></div>' +
      '<h3>Time</h3><div class="modebar" id="tt">' + TIMES.map(function (t, j) { return '<button class="mode' + (j === 0 ? ' on' : '') + '" data-v="' + t.v + '">' + t.t + '</button>'; }).join('') + '</div>' +
      '<h3>Settings that help</h3><div class="modebar" id="ac"><button class="mode on" data-v="side" aria-pressed="true">Digital layout: documents beside my answer</button><button class="mode" data-v="big" aria-pressed="false">Larger text</button><button class="mode" data-v="paper" aria-pressed="false">Write the essays on paper</button></div>' +
      '<p class="small">Pick extra time or the other settings if you get them on tests. Your written answers save as you type. If you leave, open Practice AP Exam again to pick up where you stopped (the clock keeps running).</p>' +
      '<div class="actions"><button class="btn primary" id="go">Start</button></div>' +
      (hist.length ? '<h3>Your past practice</h3>' + hist.map(function (h) { return '<div class="prow"><span>' + h.d + ' · ' + (h.m || 'Section I') + (h.scope === 'sem1' ? ' · my final’s periods' : '') + '</span><span>' + (h.est ? 'AP score about ' + h.est + ' · ' : '') + '<b>' + h.comp + '%</b></span></div>'; }).join('') : '') + '</div>');
    var o = { mode: 'full', scope: 'ap', mult: 1, side: true, big: false, paper: false };
    function mins() { var m = MODES.filter(function (x) { return x.k === o.mode; })[0], t = m.plan.reduce(function (s, k) { return s + PARTS[k].min; }, 0); if (!o.mult) return m.sub + '. No timer.'; t = Math.round(t * o.mult); return m.sub.replace(/,.*$/, '') + ': about ' + (t >= 60 ? Math.floor(t / 60) + ' hour' + (t >= 120 ? 's' : '') + (t % 60 ? ' ' : '') : '') + (t % 60 ? t % 60 + ' minutes' : '') + ' at your time setting. ' + (m.plan.length > 1 ? 'Parts run one after another with a short pause between.' : ''); }
    function sub() { document.getElementById('mdsub').textContent = mins(); }
    [['md', 'mode'], ['sc', 'scope'], ['tt', 'mult']].forEach(function (p) {
      document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (b) { b.onclick = function () { document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); o[p[1]] = p[1] === 'mult' ? +b.dataset.v : b.dataset.v; sub(); }; });
    });
    document.querySelectorAll('#ac .mode').forEach(function (b) { b.onclick = function () { b.classList.toggle('on'); b.setAttribute('aria-pressed', b.classList.contains('on')); o[b.dataset.v] = b.classList.contains('on'); }; });
    sub();
    document.getElementById('go').onclick = function () {
      var m = MODES.filter(function (x) { return x.k === o.mode; })[0], plan = m.plan.slice(), items = [], fq = [], ess = {};
      if (plan.indexOf('mc') >= 0) { items = c.weighted(55, o.scope); if (!items.length) { c.page(BACK, '<div class="card">' + c.CLOSED_MSG + '</div>'); return; } }
      if (plan.indexOf('saq') >= 0) fq = pickFrqs(o.scope);
      plan = plan.filter(function (k) { if (k === 'saq') return fq.length; if (k === 'dbq' || k === 'leq') { var id = pickEssay(k, o.scope); if (id) ess[k] = { id: id, txt: '' }; return !!id; } return true; });
      if (!plan.length) { c.page(BACK, '<div class="card">' + c.CLOSED_MSG + '</div>'); return; }
      ex.cur = { mode: m.name, plan: plan, scope: o.scope, mult: o.mult, side: o.side, big: o.big, paper: o.paper, frqs: fq, ans: {}, marks: {}, ess: ess, emarks: {}, stage: plan[0] };
      c.save(); startPart(plan[0], items);
    };
  };
  function startPart(k, items) {
    var c = C(), ex = S(), cu = ex.cur;
    if (k === 'mc') {
      cu.stage = 'mc'; c.save();
      c.runQuiz({ title: 'Multiple choice', back: BACK, test: true, minutes: cu.mult ? Math.round(55 * cu.mult) : 0, items: items || c.weighted(55, cu.scope),
        hold: function (r) {
          var byU = {}, miss = [];
          r.log.forEach(function (l) { var b = byU[l.it.u] || (byU[l.it.u] = [0, 0]); b[1]++; if (l.ok) b[0]++; else miss.push({ k: l.it.key, p: l.picked ? l.picked.t : '' }); });
          var cu2 = S().cur; cu2.mc = { right: r.right, total: r.total, answered: r.log.length, byU: byU, miss: miss, timeUp: !!r.timeUp }; c.save(); nextAfter('mc');
        } });
    } else if (k === 'saq') { cu.stage = 'frq'; cu.t2 = Date.now(); cu.q = 0; c.save(); sectionTwo(); }
    else { cu.stage = k; cu.ess[k].t0 = Date.now(); c.save(); essayPage(k); }
  }
  function nextAfter(k) {
    var cu = S().cur, pl = planOf(cu), nx = pl[pl.indexOf(k) + 1];
    if (nx) { cu.stage = 'break'; cu.bn = nx; C().save(); return breakPage(nx); }
    startScoring();
  }
  function breakPage(nx) {
    var c = C(), cu = S().cur, P = PARTS[nx], t = cu.mult ? Math.round(P.min * cu.mult) + ' minutes' : 'no timer';
    c.page(BACK, '<div class="card score"><div class="big">☕</div><h2>Part done' + (cu.mc && cu.mc.timeUp && nx === 'saq' ? ' (time’s up)' : '') + '</h2><p>Take a breath, then start the next part: <b>' + P.name + '</b> (' + t + ').</p>' +
      '<p class="small">You will see all your scores at the end.</p><div class="actions" style="justify-content:center"><button class="btn primary" id="s2">Start: ' + P.name + '</button></div></div>');
    document.getElementById('s2').onclick = function () { startPart(nx); };
  }
  function startScoring() {
    var cu = S().cur, order = planOf(cu).filter(function (k) { return k !== 'mc'; });
    if (!order.length) return results();
    startScore(order[0]);
  }
  function startScore(k) { var cu = S().cur; cu.stage = 'score'; cu.sk = k; cu.q = 0; C().save(); if (k === 'saq') scorePage(0); else essayScore(k); }
  function scoreAdvance(k) {
    var cu = S().cur, order = planOf(cu).filter(function (x) { return x !== 'mc'; }), nx = order[order.indexOf(k) + 1];
    if (nx) startScore(nx); else results();
  }
  function scoreLabel(k) { var cu = S().cur, order = planOf(cu).filter(function (x) { return x !== 'mc'; }), nx = order[order.indexOf(k) + 1]; return nx ? 'Next: score your ' + (nx === 'saq' ? 'short answers' : nx.toUpperCase()) : 'See my results'; }
  function timerLoop(left, onEnd) {
    clearInterval(tm2);
    var tick = function () { var el = document.getElementById('tm2'); if (!el) { clearInterval(tm2); return; } var s = left(); if (s <= 0) { clearInterval(tm2); onEnd(); return; } el.textContent = '⏱ ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); el.className = 'timer' + (s < 300 ? ' low' : ''); };
    tick(); tm2 = setInterval(tick, 1000);
  }
  function sectionTwo() {
    var c = C(), cu = S().cur, qi = cu.q || 0, f = frq(cu.frqs[qi]), lim = cu.mult ? Math.round(40 * cu.mult) * 60 : 0;
    if (!cu.t2) cu.t2 = Date.now();
    function left() { return lim - Math.floor((Date.now() - cu.t2) / 1000); }
    if (lim && left() <= 0) return doneSaq();
    var tabs = cu.frqs.map(function (x, j) { var n = frq(x).parts.filter(function (p, k) { return (cu.ans[j + ':' + k] || '').trim(); }).length; return '<button class="mode' + (j === qi ? ' on' : '') + '" data-q="' + j + '">Question ' + (j + 1) + ' <span class="small">(' + n + '/' + frq(x).parts.length + ')</span></button>'; }).join('');
    c.page(BACK, '<div class="card' + (cu.big ? ' xbig' : '') + '"><div class="qtop"><span>Short answer</span><span>' + (lim ? '<span class="timer" id="tm2"></span>' : '<span id="tm2">No timer</span>') + '</span></div>' +
      '<div class="modebar" id="qt" style="margin:8px 0">' + tabs + '</div>' +
      '<h2 style="margin:6px 0">Question ' + (qi + 1) + '</h2><div class="qtxt" style="font-weight:500">' + f.setup + ' ' + c.sayBtn(f.setup) + '</div>' + (f.s ? c.dia(f.s) : '') +
      f.parts.map(function (p, k) { return '<div class="frqpart"><b>' + p.q + '</b> ' + c.sayBtn(p.q) + '<textarea class="frqta" data-k="' + k + '" rows="3" placeholder="Type your answer.">' + c.esc(cu.ans[qi + ':' + k] || '') + '</textarea></div>'; }).join('') +
      VERBS + '<p class="small">Your answers save as you type.</p><div class="actions">' + (qi > 0 ? '<button class="btn" data-go="' + (qi - 1) + '">← Question ' + qi + '</button>' : '') + (qi < cu.frqs.length - 1 ? '<button class="btn" data-go="' + (qi + 1) + '">Question ' + (qi + 2) + ' →</button>' : '') +
      '<button class="btn' + (qi === cu.frqs.length - 1 ? ' primary' : '') + '" id="fin">I’m done with the short answers</button></div></div>');
    [].forEach.call(document.querySelectorAll('.frqta'), function (ta) { ta.oninput = function () { cu.ans[qi + ':' + ta.dataset.k] = ta.value; c.save(); }; });
    [].forEach.call(document.querySelectorAll('[data-q],[data-go]'), function (b) { b.onclick = function () { cu.q = +(b.dataset.q != null ? b.dataset.q : b.dataset.go); c.save(); sectionTwo(); }; });
    document.getElementById('fin').onclick = function () {
      var empty = 0; cu.frqs.forEach(function (x, j) { frq(x).parts.forEach(function (p, k) { if (!(cu.ans[j + ':' + k] || '').trim()) empty++; }); });
      if (empty && !confirm(empty + ' part' + (empty > 1 ? 's are' : ' is') + ' still blank. Finish the short answers anyway?')) return;
      doneSaq(false);
    };
    if (lim) timerLoop(left, function () { doneSaq(true); });
  }
  function doneSaq(up) { clearInterval(tm2); var cu = S().cur; cu.timeUp2 = !!up; cu.q = 0; C().save(); nextAfter('saq'); }
  /* ---------- the DBQ and the LEQ ---------- */
  function essayPage(k) {
    var c = C(), cu = S().cur, A = US.ESS.api, P = PARTS[k], e = cu.ess[k], d = essay(k, e.id), lim = cu.mult ? Math.round(P.min * cu.mult) * 60 : 0;
    if (!e.t0) e.t0 = Date.now();
    function left() { return lim - Math.floor((Date.now() - e.t0) / 1000); }
    function end(up) { clearInterval(tm2); e.timeUp = !!up; c.save(); nextAfter(k); }
    if (lim && left() <= 0) return end(true);
    var ta = cu.paper ? '<div class="msg info">Write your essay on paper. The timer keeps running here. When you finish, tap the button, then score it with the rubric.</div>' : '<textarea class="frqta" id="ta" rows="18" placeholder="Contextualization… Thesis… Body paragraphs… Complexity… Conclusion">' + c.esc(e.txt || '') + '</textarea><div class="small" id="wc"></div>';
    var body = k === 'dbq' ? (cu.side && !cu.paper ? '<div class="xsplit"><div class="xdocs">' + A.allDocs(d, true) + '</div><div class="xans">' + ta + '</div></div>' : A.allDocs(d, true) + ta) : ta;
    c.page(BACK, '<div class="card' + (cu.big ? ' xbig' : '') + '"><div class="qtop"><span>' + (k === 'dbq' ? '📜 DBQ' : '🧭 Long essay') + '</span><span>' + (lim ? '<span class="timer" id="tm2"></span>' : '<span id="tm2">No timer</span>') + '</span></div><p><b>' + d.prompt + '</b></p>' +
      (k === 'leq' ? '<p class="small">On the exam you choose your own examples. Plan for about 5 minutes, then write.</p>' : '<p class="small">About 15 minutes to read and plan, then about 45 to write.</p>') + body +
      '<div class="actions"><button class="btn primary" id="fin">I’m done with the ' + (k === 'dbq' ? 'DBQ' : 'long essay') + '</button></div></div>');
    var t = document.getElementById('ta'), wc = document.getElementById('wc');
    if (t) { var count = function () { wc.textContent = words(t.value) + ' words · many strong ' + k.toUpperCase() + 's are ' + (k === 'dbq' ? '600 to 1,000' : '450 to 800') + ' words'; }; t.oninput = function () { e.txt = t.value; c.save(); count(); }; count(); }
    document.getElementById('fin').onclick = function () { if (t && !t.value.trim() && !confirm('You have not written anything yet. Finish this part anyway?')) return; end(false); };
    if (lim) timerLoop(left, function () { end(true); });
  }
  function essayScore(k) {
    var c = C(), cu = S().cur, A = US.ESS.api, e = cu.ess[k], d = essay(k, e.id), R = k === 'dbq' ? A.DBQ_RUB : A.LEQ_RUB;
    c.page(BACK, '<div class="card' + (cu.big ? ' xbig' : '') + '"><h2>' + (k === 'dbq' ? '📜 Score your DBQ' : '🧭 Score your long essay') + '</h2>' + (e.timeUp ? '<div class="msg info">⏱ Time’s up for this part.</div>' : '') +
      '<p class="lead">Read your essay, then tick each rubric point you really earned. Be honest: this is practice, and the model essay shows what each point looks like.</p>' +
      '<p><b>' + d.prompt + '</b></p><div class="yours" style="white-space:pre-wrap;max-height:340px;overflow:auto">' + (e.txt ? c.esc(e.txt) : '<i>You wrote this one on paper.</i>') + '</div>' +
      '<div class="chk" data-box="rb">' + R.map(function (x, j) { return '<label class="ck"><input type="checkbox" data-j="' + j + '"' + ((cu.emarks[k] || [])[j] ? ' checked' : '') + '> <span><b>' + x.name + ':</b> ' + x.c + '</span></label>'; }).join('') + '<div class="ptline" id="pl-rb"></div></div>' +
      (k === 'dbq' ? A.allDocs(d, false) : '') +
      '<details class="setupbox"><summary>See the model essay</summary><p><b>Contextualization:</b> ' + d.model.context + '</p><p><b>Thesis:</b> ' + d.model.thesis + '</p>' + d.model.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '<p class="small"><b>' + (k === 'dbq' ? 'Outside evidence' : 'Evidence') + ' you could use:</b> ' + d.outside.join('; ') + '</p></details>' +
      '<div class="actions"><button class="btn primary" id="nx">' + scoreLabel(k) + '</button></div></div>');
    A.wireList('rb', function (n) { cu.emarks[k] = A.marks('rb'); c.save(); return n + ' of ' + R.length + ' points'; });
    document.getElementById('nx').onclick = function () { cu.emarks[k] = A.marks('rb'); c.save(); scoreAdvance(k); };
  }
  function scorePage(qi) {
    var c = C(), cu = S().cur, f = frq(cu.frqs[qi]);
    c.page(BACK, '<div class="card' + (cu.big ? ' xbig' : '') + '"><div class="qtop"><span>Score your short answers</span><span>Question ' + (qi + 1) + ' of ' + cu.frqs.length + '</span></div>' +
      (qi === 0 ? '<div class="msg info" style="margin-top:6px">' + (cu.timeUp2 ? '⏱ Time’s up for the short answers. ' : '') + 'Now score yourself the way AP graders do: one point per part (A, B, and C). For each part, compare your answer with the model and tick only the boxes your answer really meets. Be honest: the estimate is only as good as your ticks.</div>' : '') +
      '<h2 style="margin:10px 0 4px">Question ' + (qi + 1) + ': ' + c.esc(f.title) + '</h2><details class="setupbox"><summary>The question and source</summary><div class="qtxt" style="font-weight:500">' + f.setup + '</div>' + (f.s ? c.dia(f.s) : '') + '</details>' +
      f.parts.map(function (p, k) { return '<div class="frqpart"><b>' + p.q + '</b>' + partBox('e' + k, p, cu.ans[qi + ':' + k] || '', cu.marks[qi + ':' + k]) + '</div>'; }).join('') +
      '<div class="actions">' + (qi > 0 ? '<button class="btn" id="prv">← Question ' + qi + '</button>' : '') + '<button class="btn primary" id="nx">' + (qi < cu.frqs.length - 1 ? 'Question ' + (qi + 2) + ' →' : scoreLabel('saq')) + '</button></div></div>');
    f.parts.forEach(function (p, k) { wireBox('e' + k, function (m) { cu.marks[qi + ':' + k] = m; c.save(); }); });
    var pv = document.getElementById('prv'); if (pv) pv.onclick = function () { cu.q = qi - 1; c.save(); scorePage(qi - 1); };
    document.getElementById('nx').onclick = function () {
      if (qi < cu.frqs.length - 1) { cu.q = qi + 1; c.save(); scorePage(qi + 1); } else scoreAdvance('saq');
    };
  }
  var STEP_DBQ = ['thesis', 'context', 'docs', 'docs', 'body', 'body', 'complex'], STEP_LEQ = ['thesis', 'context', 'evidence', 'evidence', 'unpack', 'complex'];
  var STEP_NAME = { thesis: 'Thesis', context: 'Contextualization', docs: 'Reading the documents', body: 'Body paragraphs and sourcing', complex: 'Complexity', evidence: 'Picking evidence', unpack: 'Unpacking the prompt' };
  function results() {
    var c = C(), ex = S(), cu = ex.cur, pl = planOf(cu), A = US.ESS && US.ESS.api, has = function (k) { return pl.indexOf(k) >= 0; };
    var mc = cu.mc || { right: 0, total: 55, byU: {}, miss: [] };
    var perQ = has('saq') ? cu.frqs.map(function (x, j) { return frq(x).parts.reduce(function (s, p, k) { return s + (earned(cu.marks[j + ':' + k] || []) ? 1 : 0); }, 0); }) : [];
    var fp = perQ.reduce(function (a, b) { return a + b; }, 0), fn = has('saq') ? cu.frqs.reduce(function (s, x) { return s + frq(x).parts.length; }, 0) : 0;
    var rub = { dbq: A ? A.DBQ_RUB : [], leq: A ? A.LEQ_RUB : [] }, got = {}, frac = {};
    ['dbq', 'leq'].forEach(function (k) { if (has(k)) { got[k] = (cu.emarks[k] || []).filter(Boolean).length; } });
    if (has('mc')) frac.mc = mc.right / mc.total;
    if (has('saq')) frac.saq = fp / fn;
    ['dbq', 'leq'].forEach(function (k) { if (has(k)) frac[k] = got[k] / rub[k].length; });
    var wsum = 0, wtot = 0, lost = [];
    Object.keys(frac).forEach(function (k) { wsum += PARTS[k].w * frac[k]; wtot += PARTS[k].w; lost.push({ k: k, pts: PARTS[k].w * (1 - frac[k]) }); });
    var comp = Math.round(wsum / wtot * 100), all4 = wtot === 100, est = 0, lo = 0, hi = 0;
    if (all4) { est = estimate(comp); lo = estimate(comp - 4); hi = estimate(comp + 4); }
    var byU = {}; Object.keys(mc.byU || {}).forEach(function (u) { byU[u] = mc.byU[u].slice(); });
    if (has('saq')) cu.frqs.forEach(function (x, j) { var b = byU[x[0]] || (byU[x[0]] = [0, 0]); b[0] += perQ[j]; b[1] += frq(x).parts.length; });
    var us = Object.keys(byU).sort(function (a, b) { return byU[a][0] / byU[a][1] - byU[b][0] / byU[b][1]; }), weak = us.slice(0, 2).filter(function (u) { return byU[u][0] / byU[u][1] < 0.8; });
    var d = new Date(), ds = (d.getMonth() + 1) + '/' + d.getDate();
    ex.hist = (ex.hist || []).concat([{ d: ds, m: cu.mode || 'Section I', scope: cu.scope, comp: comp, est: est }]).slice(-20);
    ex.last = cu; delete ex.cur; if (all4 || (has('mc') && has('saq') && pl.length === 2)) c.store().best.exam = Math.max(c.store().best.exam || 0, comp); c.save();
    var missHtml = (mc.miss || []).map(function (m) {
      var p = String(m.k).split(':'), it = c.item(+p[0], +p[1]); if (!it) return '';
      var r = it.ch.filter(function (x) { return x.ok; })[0];
      return '<div class="mrow"><div class="mq">' + it.q + '</div>' + (it.s ? c.dia(it.s) : '') + (m.p ? '<div class="mw">You picked: ' + m.p + '</div>' : '<div class="mw">Not answered.</div>') + '<div class="ma">✅ ' + r.t + '</div><div class="mw">' + r.why + '</div></div>';
    }).join('');
    /* what to study next: the part that cost the most weighted points first, then the exact rubric rows that were missed */
    lost.sort(function (a, b) { return b.pts - a.pts; });
    var tips = [];
    ['dbq', 'leq'].forEach(function (k) {
      if (!has(k)) return; var steps = k === 'dbq' ? STEP_DBQ : STEP_LEQ, seen = {}, ma = cu.emarks[k] || [];
      rub[k].forEach(function (r, j) { if (ma[j]) return; var s = steps[j]; if (seen[s]) return; seen[s] = 1; tips.push('<li><b>' + k.toUpperCase() + ' · ' + r.name.replace(/ \((point )?\d of \d\)| \(1 point\)/, '') + ':</b> practice it step by step. <a class="btn" href="#' + k + '/' + cu.ess[k].id + '/' + s + '">' + STEP_NAME[s] + ' →</a></li>'); });
    });
    var parts = pl.map(function (k) {
      var s = k === 'mc' ? mc.right + ' of ' + mc.total : k === 'saq' ? fp + ' of ' + fn : got[k] + ' of ' + rub[k].length;
      return '<tr><td>' + PARTS[k].name + '</td><td>' + PARTS[k].w + '%</td><td>' + s + ' points</td><td><b>' + Math.round(frac[k] * 100) + '%</b></td></tr>';
    }).join('');
    var est5 = { 5: 'Extremely well qualified', 4: 'Well qualified', 3: 'Qualified (most colleges give credit for a 3 or higher)', 2: 'Possibly qualified', 1: 'No recommendation yet' };
    var big = all4 ? '<div class="small" style="margin-top:8px">Unofficial AP score estimate</div><div class="big">' + (lo === hi ? est : lo + ' to ' + hi) + '</div><div class="small">' + (lo === hi ? est5[est] : 'Right between a ' + lo + ' and a ' + hi + ' (a ' + est + ' is the closer guess).') + '</div><div class="small" style="margin-top:6px">Weighted exam score: <b>' + comp + '%</b></div>'
      : '<div class="small" style="margin-top:8px">Score on the part' + (pl.length > 1 ? 's' : '') + ' you took</div><div class="big">' + comp + '%</div>';
    var note = all4 ? '<p class="small">This estimate is not official. College Board sets the cutoffs for a 1 to 5 each year and does not share them ahead of time, so this uses typical cutoffs and shows a range. Students usually score their own essays a little high, so ask your teacher to read one essay and compare.</p>'
      : '<p class="small">An AP score (1 to 5) needs all four parts, because multiple choice is 40%, short answer 20%, the DBQ 25%, and the long essay 15%. <a href="#exam/' + Date.now() + '">Take the full exam</a> for an estimate.</p>';
    var rubList = ['dbq', 'leq'].filter(has).map(function (k) { var ma = cu.emarks[k] || []; return '<div style="text-align:left;max-width:560px;margin:10px auto"><div class="small" style="margin-bottom:4px">' + (k === 'dbq' ? 'DBQ rubric' : 'LEQ rubric') + ': ' + got[k] + ' of ' + rub[k].length + '</div><div class="xrub">' + rub[k].map(function (r, j) { return '<span>' + (ma[j] ? '✅' : '⬜') + '</span><span>' + r.name + '</span>'; }).join('') + '</div></div>'; }).join('');
    c.page(['#', 'Home'], '<div class="card score"><div class="small">' + c.esc(cu.mode || 'Section I') + (cu.scope === 'sem1' ? ' · my final’s periods' : '') + '</div>' + big +
      '<table class="xtbl"><tr><th>Part</th><th>Counts</th><th>You earned</th><th></th></tr>' + parts + '</table>' + note + rubList +
      (us.length ? '<div style="text-align:left;max-width:520px;margin:10px auto"><div class="small" style="margin-bottom:4px">By period (multiple choice and short answer)</div>' + us.slice().sort(function (a, b) { return a - b; }).map(function (u) { var b = byU[u], U2 = c.UNITS[u]; return '<div class="prow"><span>' + U2.emoji + ' Period ' + u + '</span><span>' + b[0] + '/' + b[1] + '</span></div><div class="pbar" style="--uc:' + U2.color + '"><i style="width:' + (b[0] / b[1] * 100) + '%"></i></div>'; }).join('') + '</div>' : '') +
      (has('saq') ? '<div style="text-align:left;max-width:520px;margin:10px auto">' + cu.frqs.map(function (x, j) { return '<div class="prow"><span>✍️ Short answer ' + (j + 1) + ': ' + c.esc(frq(x).title) + '</span><span>' + perQ[j] + '/' + frq(x).parts.length + '</span></div>'; }).join('') + '</div>' : '') +
      '<div class="msg info" style="text-align:left"><b>Study these next</b>' + (all4 && lost[0] && lost[0].pts > 0 ? '<br>Biggest chance to gain points: <b>' + PARTS[lost[0].k].name + '</b> (you missed about ' + Math.round(lost[0].pts) + ' of the 100 weighted points there).' : '') +
        (tips.length ? '<ul>' + tips.join('') + '</ul>' : '') + (weak.length ? '<br>Review: ' + weak.map(function (u) { return c.UNITS[u].name; }).join(' and ') + '.<div class="actions">' + weak.map(function (u) { return '<a class="btn primary" href="#u/' + u + '">' + c.UNITS[u].emoji + ' Period ' + u + '</a><a class="btn" href="#frq/' + u + '">✍️ Period ' + u + ' short answer</a>'; }).join('') + '</div>' : '') +
        (!tips.length && !weak.length ? '<br>Nothing stands out as weak. Take another version to keep it sharp.' : '') + '</div>' +
      '<div class="actions" style="justify-content:center"><a class="btn primary" href="#exam/' + Date.now() + '">Take another version</a><a class="btn" href="#review">Review my mistakes</a><a class="btn" href="#">Home</a></div></div>' +
      (missHtml ? '<div class="card missed"><h3 class="ch">Multiple-choice questions you missed</h3>' + missHtml + '</div>' : ''));
    if (comp >= 80 && c.confetti) c.confetti();
  }
})();
