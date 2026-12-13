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
  /* Estimated AP score from the composite percent. College Board doesn't publish exact cutoffs and they move each year;
     (not used on apush: Section I only, no AP score estimate) */
  var CUTS = [[70, 5], [57, 4], [45, 3], [32, 2], [0, 1]];
  function estimate(p) { for (var j = 0; j < CUTS.length; j++) if (p >= CUTS[j][0]) return CUTS[j][1]; return 1; }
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
  function S() { var st = C().store(); st.exam = st.exam || {}; return st.exam; }
  function frq(x) { return C().U(x[0]).frq[x[1]]; }
  var BACK = ['#', 'Home'], tm2 = null;

  US.examPage = function () {
    var c = C(), ex = S(), cur = ex.cur;
    if (cur && cur.stage === 'frq') return sectionTwo();
    if (cur && cur.stage === 'break') return breakPage();
    if (cur && cur.stage === 'score') return scorePage(cur.q || 0);
    var lead = 'This is Section I of the AP U.S. History exam, built like the new exam starting in May 2027. Part A: 55 multiple-choice questions in 55 minutes. Part B: 3 short-answer questions in 40 minutes, all required, each with a source and each from a different period. Then you score your short answers with a checklist. Section I is 60% of your AP score. (Section II, the document-based question and the long essay, is coming to this site later.)';
    var hist = (ex.hist || []).slice(-5).reverse();
    c.page(['#', 'Home'], '<div class="card setup"><h2>⏱️ Practice Section I</h2><p class="lead">' + lead + ' ' + c.sayBtn(lead) + '</p>' +
      '<h3>Which periods?</h3><div class="modebar" id="sc"><button class="mode on" data-v="ap">All 9 periods (the real exam)</button><button class="mode" data-v="sem1">Only the periods on my semester final</button></div>' +
      '<h3>Time</h3><div class="modebar" id="tt">' + TIMES.map(function (t, j) { return '<button class="mode' + (j === 0 ? ' on' : '') + '" data-v="' + t.v + '">' + t.t + '</button>'; }).join('') + '</div>' +
      '<p class="small">Pick extra time if you get it on tests. It takes about 1 hour and 40 minutes at standard time, with a short break. Your short answers save as you type.</p>' +
      '<div class="actions"><button class="btn primary" id="go">Start Part A</button></div>' +
      (hist.length ? '<h3>Your past exams</h3>' + hist.map(function (h) { return '<div class="prow"><span>' + h.d + (h.scope === 'sem1' ? ' · my final’s periods' : '') + '</span><span>MC ' + h.mc + ' · Short answer ' + h.frq + '/' + h.fn + ' · <b>' + h.comp + '%</b></span></div>'; }).join('') : '') + '</div>');
    var o = { scope: 'ap', mult: 1 };
    [['sc', 'scope'], ['tt', 'mult']].forEach(function (p) {
      document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (b) { b.onclick = function () { document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); o[p[1]] = p[1] === 'mult' ? +b.dataset.v : b.dataset.v; }; });
    });
    document.getElementById('go').onclick = function () {
      var items = c.weighted(55, o.scope), fq = pickFrqs(o.scope);
      if (!items.length) { c.page(BACK, '<div class="card">' + c.CLOSED_MSG + '</div>'); return; }
      ex.cur = { scope: o.scope, mult: o.mult, frqs: fq, ans: {}, marks: {}, stage: 'mc' }; c.save();
      c.runQuiz({ title: 'Part A: Multiple choice', back: BACK, test: true, minutes: o.mult ? Math.round(55 * o.mult) : 0, items: items,
        hold: function (r) {
          var byU = {}, miss = [];
          r.log.forEach(function (l) { var b = byU[l.it.u] || (byU[l.it.u] = [0, 0]); b[1]++; if (l.ok) b[0]++; else miss.push({ k: l.it.key, p: l.picked ? l.picked.t : '' }); });
          var cu = S().cur; cu.mc = { right: r.right, total: r.total, answered: r.log.length, byU: byU, miss: miss, timeUp: !!r.timeUp }; cu.stage = 'break'; c.save(); breakPage();
        } });
    };
  };
  function breakPage() {
    var c = C(), cu = S().cur;
    c.page(BACK, '<div class="card score"><div class="big">☕</div><h2>Part A is done' + (cu.mc && cu.mc.timeUp ? ' (time’s up)' : '') + '</h2><p>On the real exam you go straight on to the short answers. Take a breath, then start.</p>' +
      '<p class="small">You’ll see your multiple-choice score at the end, with your short answers.</p><div class="actions" style="justify-content:center"><button class="btn primary" id="s2">Start Part B: short answer</button></div></div>');
    document.getElementById('s2').onclick = function () { cu.stage = 'frq'; cu.t2 = Date.now(); cu.q = 0; c.save(); sectionTwo(); };
  }
  function sectionTwo() {
    var c = C(), cu = S().cur, qi = cu.q || 0, f = frq(cu.frqs[qi]), lim = cu.mult ? Math.round(40 * cu.mult) * 60 : 0;
    if (!cu.t2) cu.t2 = Date.now();
    function left() { return lim - Math.floor((Date.now() - cu.t2) / 1000); }
    if (lim && left() <= 0) return toScoring(true);
    var tabs = cu.frqs.map(function (x, j) { var n = frq(x).parts.filter(function (p, k) { return (cu.ans[j + ':' + k] || '').trim(); }).length; return '<button class="mode' + (j === qi ? ' on' : '') + '" data-q="' + j + '">Question ' + (j + 1) + ' <span class="small">' + n + '/3</span></button>'; }).join('');
    c.page(BACK, '<div class="card"><div class="qtop"><span>Part B: Short answer</span><span>' + (lim ? '<span class="timer" id="tm2"></span>' : '<span id="tm2">No timer</span>') + '</span></div>' +
      '<div class="modebar" id="qt" style="margin:8px 0">' + tabs + '</div>' +
      '<h2 style="margin:6px 0">Question ' + (qi + 1) + '</h2><div class="qtxt" style="font-weight:500">' + f.setup + ' ' + c.sayBtn(f.setup) + '</div>' + (f.s ? c.dia(f.s) : '') +
      f.parts.map(function (p, k) { return '<div class="frqpart"><b>' + p.q + '</b> ' + c.sayBtn(p.q) + '<textarea class="frqta" data-k="' + k + '" rows="3" placeholder="Type your answer.">' + c.esc(cu.ans[qi + ':' + k] || '') + '</textarea></div>'; }).join('') +
      VERBS + '<p class="small">Your answers save as you type. If you leave, open Practice Section I again to pick up where you stopped (the clock keeps running).</p><div class="actions">' + (qi > 0 ? '<button class="btn" data-go="' + (qi - 1) + '">← Question ' + qi + '</button>' : '') + (qi < cu.frqs.length - 1 ? '<button class="btn primary" data-go="' + (qi + 1) + '">Question ' + (qi + 2) + ' →</button>' : '') +
      '<button class="btn' + (qi === cu.frqs.length - 1 ? ' primary' : '') + '" id="fin">I’m done: score my answers</button></div></div>');
    [].forEach.call(document.querySelectorAll('.frqta'), function (ta) { ta.oninput = function () { cu.ans[qi + ':' + ta.dataset.k] = ta.value; c.save(); }; });
    [].forEach.call(document.querySelectorAll('[data-q],[data-go]'), function (b) { b.onclick = function () { cu.q = +(b.dataset.q != null ? b.dataset.q : b.dataset.go); c.save(); sectionTwo(); }; });
    document.getElementById('fin').onclick = function () {
      var empty = 0; cu.frqs.forEach(function (x, j) { frq(x).parts.forEach(function (p, k) { if (!(cu.ans[j + ':' + k] || '').trim()) empty++; }); });
      if (empty && !confirm(empty + ' part' + (empty > 1 ? 's are' : ' is') + ' still blank. Score your answers anyway?')) return;
      toScoring(false);
    };
    clearInterval(tm2);
    if (lim) {
      var tick = function () { var el = document.getElementById('tm2'); if (!el) { clearInterval(tm2); return; } var s = left(); if (s <= 0) { clearInterval(tm2); toScoring(true); return; } el.textContent = '⏱ ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); el.className = 'timer' + (s < 300 ? ' low' : ''); };
      tick(); tm2 = setInterval(tick, 1000);
    }
  }
  function toScoring(timeUp) { clearInterval(tm2); var cu = S().cur; cu.stage = 'score'; cu.q = 0; cu.timeUp2 = timeUp; C().save(); scorePage(0); }
  function scorePage(qi) {
    var c = C(), cu = S().cur, f = frq(cu.frqs[qi]);
    c.page(BACK, '<div class="card"><div class="qtop"><span>Score your short answers</span><span>Question ' + (qi + 1) + ' of ' + cu.frqs.length + '</span></div>' +
      (qi === 0 ? '<div class="msg info" style="margin-top:6px">' + (cu.timeUp2 ? '⏱ Time’s up for the short answers. ' : '') + 'Now score yourself the way AP graders do: one point per part (A, B, and C). For each part, compare your answer with the model and tick only the boxes your answer really meets. Be honest: the estimate is only as good as your ticks.</div>' : '') +
      '<h2 style="margin:10px 0 4px">Question ' + (qi + 1) + ': ' + c.esc(f.title) + '</h2><details class="setupbox"><summary>The question and source</summary><div class="qtxt" style="font-weight:500">' + f.setup + '</div>' + (f.s ? c.dia(f.s) : '') + '</details>' +
      f.parts.map(function (p, k) { return '<div class="frqpart"><b>' + p.q + '</b>' + partBox('e' + k, p, cu.ans[qi + ':' + k] || '', cu.marks[qi + ':' + k]) + '</div>'; }).join('') +
      '<div class="actions">' + (qi > 0 ? '<button class="btn" id="prv">← Question ' + qi + '</button>' : '') + '<button class="btn primary" id="nx">' + (qi < cu.frqs.length - 1 ? 'Question ' + (qi + 2) + ' →' : 'See my results') + '</button></div></div>');
    f.parts.forEach(function (p, k) { wireBox('e' + k, function (m) { cu.marks[qi + ':' + k] = m; c.save(); }); });
    var pv = document.getElementById('prv'); if (pv) pv.onclick = function () { cu.q = qi - 1; c.save(); scorePage(qi - 1); };
    document.getElementById('nx').onclick = function () {
      if (qi < cu.frqs.length - 1) { cu.q = qi + 1; c.save(); scorePage(qi + 1); } else results();
    };
  }
  function results() {
    var c = C(), ex = S(), cu = ex.cur, mc = cu.mc || { right: 0, total: 60, byU: {}, miss: [] };
    var perQ = cu.frqs.map(function (x, j) { return frq(x).parts.reduce(function (s, p, k) { return s + (earned(cu.marks[j + ':' + k] || []) ? 1 : 0); }, 0); });
    var fp = perQ.reduce(function (a, b) { return a + b; }, 0), fn = cu.frqs.reduce(function (s, x) { return s + frq(x).parts.length; }, 0);
    var comp = Math.round((40 * mc.right / mc.total + 20 * fp / fn) / 60 * 100), est = 0;      // Section I only: MC is 40% of the exam, short answer 20%
    var byU = {}; Object.keys(mc.byU).forEach(function (u) { byU[u] = mc.byU[u].slice(); });
    cu.frqs.forEach(function (x, j) { var b = byU[x[0]] || (byU[x[0]] = [0, 0]); b[0] += perQ[j]; b[1] += frq(x).parts.length; });
    var us = Object.keys(byU).sort(function (a, b) { return byU[a][0] / byU[a][1] - byU[b][0] / byU[b][1]; }), weak = us.slice(0, 2).filter(function (u) { return byU[u][0] / byU[u][1] < 0.8; });
    var d = new Date(), ds = (d.getMonth() + 1) + '/' + d.getDate();
    ex.hist = (ex.hist || []).concat([{ d: ds, scope: cu.scope, mc: mc.right + '/' + mc.total, frq: fp, fn: fn, comp: comp, est: est }]).slice(-20);
    ex.last = cu; delete ex.cur; c.store().best.exam = Math.max(c.store().best.exam || 0, comp); c.save();
    var words5 = { 5: 'Extremely well qualified', 4: 'Well qualified', 3: 'Qualified (most colleges give credit for a 3 or higher)', 2: 'Possibly qualified', 1: 'No recommendation yet' };
    var missHtml = (mc.miss || []).map(function (m) {
      var p = String(m.k).split(':'), it = c.item(+p[0], +p[1]); if (!it) return '';
      var r = it.ch.filter(function (x) { return x.ok; })[0];
      return '<div class="mrow"><div class="mq">' + it.q + '</div>' + (it.s ? c.dia(it.s) : '') + (m.p ? '<div class="mw">You picked: ' + m.p + '</div>' : '<div class="mw">Not answered.</div>') + '<div class="ma">✅ ' + r.t + '</div><div class="mw">' + r.why + '</div></div>';
    }).join('');
    c.page(['#', 'Home'], '<div class="card score"><div class="small">Practice Section I' + (cu.scope === 'sem1' ? ' · my final’s periods' : '') + '</div><div class="small" style="margin-top:8px">Section I score</div><div class="big">' + comp + '%</div>' +
      '<div class="exrow"><div><div class="small">Part A: multiple choice</div><b>' + mc.right + ' of ' + mc.total + '</b> (' + Math.round(mc.right / mc.total * 100) + '%)</div><div><div class="small">Part B: short answer</div><b>' + fp + ' of ' + fn + '</b> points</div><div><div class="small">Section I (MC counts double)</div><b>' + comp + '%</b></div></div>' +
      '<p class="small">Section I is 60% of the AP exam. This site does not predict an AP score (1 to 5) yet, because Section II (the DBQ and the long essay) is not here yet, and College Board changes the cutoffs each year. Your short-answer points come from your own checklist ticks.</p>' +
      '<div style="text-align:left;max-width:520px;margin:10px auto"><div class="small" style="margin-bottom:4px">By period (both parts)</div>' + us.slice().sort(function (a, b) { return a - b; }).map(function (u) { var b = byU[u], U2 = c.UNITS[u]; return '<div class="prow"><span>' + U2.emoji + ' Period ' + u + '</span><span>' + b[0] + '/' + b[1] + '</span></div><div class="pbar" style="--uc:' + U2.color + '"><i style="width:' + (b[0] / b[1] * 100) + '%"></i></div>'; }).join('') + '</div>' +
      '<div style="text-align:left;max-width:520px;margin:10px auto">' + cu.frqs.map(function (x, j) { return '<div class="prow"><span>✍️ Short answer ' + (j + 1) + ': ' + c.esc(frq(x).title) + '</span><span>' + perQ[j] + '/' + frq(x).parts.length + '</span></div>'; }).join('') + '</div>' +
      (weak.length ? '<div class="msg info" style="text-align:left"><b>Study these next:</b> ' + weak.map(function (u) { return 'Period ' + u + ' (' + c.UNITS[u].name + ')'; }).join(' and ') + '.<div class="actions">' + weak.map(function (u) { return '<a class="btn primary" href="#u/' + u + '">' + c.UNITS[u].emoji + ' Period ' + u + '</a><a class="btn" href="#frq/' + u + '">✍️ Period ' + u + ' short answer</a>'; }).join('') + '</div></div>' : '') +
      '<div class="actions" style="justify-content:center"><a class="btn primary" href="#exam/' + Date.now() + '">Take another practice Section I</a><a class="btn" href="#review">Review my mistakes</a><a class="btn" href="#">Home</a></div></div>' +
      (missHtml ? '<div class="card missed"><h3 class="ch">Multiple-choice questions you missed</h3>' + missHtml + '</div>' : ''));
    if (comp >= 80 && c.confetti) c.confetti();
  }
})();
