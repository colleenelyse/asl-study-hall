/* asl.cool/apgov: full AP-style mock exam (2026-12-11), route #mock
   Section I: 55 multiple-choice questions in 80 minutes (about 20 with a chart, map, reading, or cartoon from exam.js, the rest weighted by unit like the real exam).
   Section II: 4 free-response questions in 100 minutes (one Concept Application, Quantitative Analysis, SCOTUS Comparison, and Argument Essay).
   Works like the digital exam: one question at a time, Back/Next, mark for review, a question grid, a timer you can hide. Progress saves on this device; the clock
   pauses if you leave. Results: Section I score by unit, every question reviewed, free responses scored with the AP rubric (GV.exam.frq mock mode), a rough 1-5 estimate.
   Needs GV.ui (app.js: page, st, save, units, dia, sayBtn, weighted, fromKey, confetti, on) and GV.exam (stimItems, frq, item). */
(function () {
  var MK = 'aslcool-apgov-mock', HK = 'aslcool-apgov-mock-history';
  var M = null, tick = null;
  try { M = JSON.parse(localStorage.getItem(MK)); } catch (e) {}
  function save() { try { if (M) localStorage.setItem(MK, JSON.stringify(M)); else localStorage.removeItem(MK); } catch (e) {} }
  function hist() { try { return JSON.parse(localStorage.getItem(HK)) || []; } catch (e) { return []; } }
  function ui() { return GV.ui; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function strip(h) { return String(h || '').replace(/<[^>]+>/g, ''); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clock(s) { s = Math.max(0, Math.round(s)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + ('0' + m).slice(-2) : m) + ':' + ('0' + x).slice(-2); }
  var S1 = 80 * 60, S2 = 100 * 60, NQ = 55, KINDS = ['concept', 'quant', 'scotus', 'argument'], ADVICE = { concept: 20, quant: 20, scotus: 20, argument: 40 };

  var css = document.createElement('style');
  css.textContent = [
    '.mkbar{position:sticky;top:0;z-index:20;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#0c0d1f;border:1px solid var(--line);border-radius:12px;padding:8px 12px;margin-bottom:12px}',
    '.mkbar .grow{flex:1;font-weight:800}.mkbar .tm{font-weight:900;font-size:20px;font-variant-numeric:tabular-nums}.mkbar .tm.low{color:var(--pink)}.mkbar button{font-size:14px;padding:6px 12px}',
    '.mkgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(40px,1fr));gap:6px;margin:10px 0}',
    '.mkgrid button{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:8px;padding:6px 0;font-weight:800;position:relative}',
    '.mkgrid button.done{background:rgba(166,133,242,.25);border-color:var(--purple)}.mkgrid button.cur{outline:3px solid var(--yellow)}',
    '.mkgrid button.flag::after{content:"🚩";position:absolute;top:-9px;right:-5px;font-size:12px}',
    '.mkgrid button.ok{background:rgba(62,207,142,.2);border-color:var(--green)}.mkgrid button.no{background:rgba(242,102,139,.2);border-color:var(--pink)}',
    '.mkq .choice.picked{border-color:var(--purple);background:rgba(166,133,242,.22)}',
    '.mkfrq textarea{width:100%;box-sizing:border-box;min-height:120px;background:#0f1126;color:var(--ink);border:2px solid var(--line);border-radius:10px;padding:10px 12px;font:inherit;font-size:16px;line-height:1.5;margin-top:6px}',
    '.mkfrq textarea.big{min-height:320px}.mkfrq textarea:focus{outline:none;border-color:var(--purple)}',
    '.mktabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.mktabs button{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:999px;padding:6px 12px;font-weight:700;font-size:14px}.mktabs button.on{border-color:var(--purple);background:rgba(166,133,242,.22)}',
    '.mkbig{font-size:64px;font-weight:900;line-height:1;margin:6px 0}',
    '.mkrow{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}.mkrow:last-child{border:0}',
    '.mkrev{border-left:4px solid var(--line);padding:6px 0 6px 12px;margin:14px 0}.mkrev.ok{border-color:var(--green)}.mkrev.no{border-color:var(--pink)}',
    '.mkopt{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:10px 0}',
    '.mkopt button{border:2px solid var(--line);background:var(--card2);color:var(--ink);border-radius:14px;padding:12px;text-align:left;font-size:15px}.mkopt button b{display:block;font-size:17px;margin-bottom:2px}.mkopt button.on{border-color:var(--purple);background:rgba(166,133,242,.2)}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- building an exam ---------- */
  function newExam(mode, timed) {
    var mc = [];
    if (mode !== 's2') {
      // unit mix like the real exam: start from a full weighted set, then each chart/map/reading/cartoon question takes the place of one from its unit
      var st = GV.exam && GV.ui.on('stim') ? GV.exam.stimItems(20) : [], reg = ui().weighted(NQ);
      st.forEach(function (x) { var j = -1; for (var k = reg.length - 1; k >= 0; k--) if (reg[k].u === x.u) { j = k; break; } if (j < 0) j = reg.length - 1; if (j >= 0) reg.splice(j, 1); });
      // keep each stimulus set together, then mix the blocks
      var blocks = [], cur = null;
      st.forEach(function (it) { var set = it.key.split(':')[1]; if (!cur || cur.set !== set) { cur = { set: set, items: [] }; blocks.push(cur); } cur.items.push(it); });
      reg.forEach(function (it) { blocks.push({ items: [it] }); });
      shuffle(blocks).forEach(function (b) { b.items.forEach(function (it) { mc.push({ k: it.key, o: shuffle(it.ch.map(function (c, j) { return j; })) }); }); });
      mc = mc.slice(0, NQ);
    }
    var frq = [];
    if (mode !== 's1') KINDS.forEach(function (kd) {
      var pool = [];
      [1, 2, 3, 4, 5].forEach(function (u) { if (!ui().on('u' + u) || !ui().on('u' + u + '.frq')) return; (ui().U(u).frq || []).forEach(function (f, i) { if (f.kind === kd) pool.push({ u: u, i: i }); }); });
      if (pool.length) frq.push(shuffle(pool)[0]);
    });
    M = { v: 1, mode: mode, timed: timed, at: Date.now(), sec: mode === 's2' ? 2 : 1, mc: mc, ans: {}, flag: {}, i: 0, left1: S1, frq: frq, fa: frq.map(function () { return []; }), fi: 0, left2: S2, fs: frq.map(function () { return null; }), hide: false };
    save();
  }
  function itemOf(q) { var it = ui().fromKey(q.k); if (!it) return null; return { it: it, ch: q.o.map(function (j) { return it.ch[j]; }) }; }

  /* ---------- timer ---------- */
  function startTick(sec, done) {
    clearInterval(tick);
    if (!M.timed) return;
    var last = Date.now();
    tick = setInterval(function () {
      if (!M || M.sec !== sec || !/^#mock/.test(location.hash)) { clearInterval(tick); return; }
      var now = Date.now(), d = (now - last) / 1000; last = now;
      if (sec === 1) M.left1 -= d; else M.left2 -= d;
      var left = sec === 1 ? M.left1 : M.left2, el = document.getElementById('mktm');
      if (el) { el.textContent = M.hide ? '⏱ hidden' : '⏱ ' + clock(left); el.classList.toggle('low', left < 300); }
      if (Math.floor(left) % 5 === 0) save();
      if (left <= 300 && left > 299 && M.hide) { M.hide = false; }
      if (left <= 0) { clearInterval(tick); save(); done(true); }
    }, 1000);
  }
  function bar(title, left) {
    return '<div class="mkbar"><span class="grow">' + title + '</span>' + (M.timed ? '<span class="tm' + (left < 300 ? ' low' : '') + '" id="mktm">' + (M.hide ? '⏱ hidden' : '⏱ ' + clock(left)) + '</span><button class="btn" id="mkhide">' + (M.hide ? 'Show timer' : 'Hide timer') + '</button>' : '<span class="small">Untimed</span>') + '</div>';
  }
  function wireBar(redraw) { var b = document.getElementById('mkhide'); if (b) b.onclick = function () { M.hide = !M.hide; save(); redraw(); }; }

  /* ---------- intro ---------- */
  function intro() {
    var H = hist(), U = ui();
    var pick = { mode: 'full', timed: true };
    var intro = 'This mock exam works like the real AP U.S. Government and Politics exam. Section I: 55 multiple-choice questions in 80 minutes, about a third of them with a chart, map, reading, or cartoon. Section II: 4 free-response questions in 100 minutes. You get no feedback until the end, just like the real thing. Then you see every answer explained, score your free responses with the AP rubric, and get a rough estimate of your AP score.';
    U.page(['#', 'Home'], '<div class="card"><h2>📝 Full mock exam</h2><p class="lead">' + intro + ' ' + U.sayBtn(intro) + '</p>' +
      '<h3>What do you want to take?</h3><div class="mkopt" id="mkmode">' +
      [['full', '📝 The whole exam', 'Both sections, about 3 hours with an optional 10-minute break.'], ['s1', '🔘 Section I only', '55 multiple-choice questions, 80 minutes.'], ['s2', '✍️ Section II only', '4 free-response questions, 100 minutes.']].map(function (x) { return '<button data-m="' + x[0] + '"' + (x[0] === 'full' ? ' class="on"' : '') + '><b>' + x[1] + '</b>' + x[2] + '</button>'; }).join('') + '</div>' +
      '<h3>Timing</h3><div class="mkopt" id="mktime"><button data-t="1" class="on"><b>⏱ Real AP timing</b>The clock pauses if you leave this page.</button><button data-t="0"><b>🐢 No timer</b>Take as long as you need (good for extended time or a first try).</button></div>' +
      '<div class="actions"><button class="btn primary" id="mkgo" style="font-size:19px">▶ Start the exam</button></div>' +
      '<p class="small">Tips: in Section I, answer every question (there is no penalty for guessing) and use 🚩 Mark for review to come back later. In Section II, plan about 20 minutes each for the first three questions and 40 minutes for the Argument Essay.</p></div>' +
      (H.length ? '<div class="card"><h3 style="margin-top:0">Your past mock exams</h3>' + H.slice(-6).reverse().map(function (h) { return '<div class="mkrow"><span>' + new Date(h.at).toLocaleDateString() + ' · ' + esc(h.label) + '</span><b>' + esc(h.res) + '</b></div>'; }).join('') + '</div>' : ''));
    function sel(id, attr, key, num) { [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (b) { b.onclick = function () { pick[key] = num ? b.getAttribute(attr) === '1' : b.getAttribute(attr); [].forEach.call(document.querySelectorAll('#' + id + ' button'), function (x) { x.classList.toggle('on', x === b); }); }; }); }
    sel('mkmode', 'data-m', 'mode'); sel('mktime', 'data-t', 'timed', true);
    document.getElementById('mkgo').onclick = function () { newExam(pick.mode, pick.timed); render(); };
  }
  function resumeCard() {
    var U = ui(), what = M.sec === 1 ? (M.i >= M.mc.length ? 'Section I, checking your work' : 'Section I, question ' + (M.i + 1) + ' of ' + M.mc.length) : M.sec === 'brk' ? 'the break before Section II' : M.sec === 2 ? 'Section II, question ' + (M.fi + 1) + ' of ' + M.frq.length : 'your results';
    U.page(['#', 'Home'], '<div class="card"><h2>📝 Full mock exam</h2><p class="lead">You have a mock exam in progress: ' + what + '.' + (M.timed && (M.sec === 1 || M.sec === 2) ? ' Time left: ' + clock(M.sec === 1 ? M.left1 : M.left2) + '.' : '') + '</p>' +
      '<div class="actions"><button class="btn primary" id="mkres">▶ Pick up where I left off</button><button class="btn ghost" id="mknew">Throw it away and start over</button></div></div>');
    document.getElementById('mkres').onclick = function () { M.paused = false; save(); render(true); };
    document.getElementById('mknew').onclick = function () { if (confirm('Throw away this mock exam? Your answers in it will be lost.')) { M = null; save(); intro(); } };
  }

  /* ---------- Section I ---------- */
  function sec1() {
    var U = ui(), q = M.mc[M.i], x = itemOf(q);
    if (!x) { M.mc.splice(M.i, 1); if (M.i >= M.mc.length) M.i = Math.max(0, M.mc.length - 1); save(); return M.mc.length ? sec1() : endSec1(); }
    var picked = M.ans[M.i], last = M.i === M.mc.length - 1;
    U.page(null, bar('Section I · Question ' + (M.i + 1) + ' of ' + M.mc.length, M.left1) +
      '<div class="card mkq">' + (x.it.s ? U.dia(x.it.s) : '') + '<div class="qtxt">' + x.it.q + ' ' + U.sayBtn(strip(x.it.q) + '. ' + x.ch.map(function (c, i) { return 'ABCD'[i] + '. ' + strip(c.t); }).join('. ')) + '</div>' +
      '<div class="choices">' + x.ch.map(function (c, i) { return '<button class="choice' + (picked === i ? ' picked' : '') + '" data-i="' + i + '"><b>' + 'ABCD'[i] + '</b><span>' + c.t + '</span></button>'; }).join('') + '</div>' +
      '<div class="actions"><button class="btn" id="mkback"' + (M.i ? '' : ' disabled') + '>← Back</button><button class="btn" id="mkflag">' + (M.flag[M.i] ? '🚩 Marked (tap to unmark)' : '🏳️ Mark for review') + '</button><button class="btn primary" id="mknext">' + (last ? 'Review and submit →' : 'Next →') + '</button></div></div>' +
      '<details class="card"><summary><b>🔢 All questions</b> <span class="small">(' + Object.keys(M.ans).length + ' of ' + M.mc.length + ' answered' + (Object.keys(M.flag).length ? ', ' + Object.keys(M.flag).length + ' marked' : '') + ')</span></summary>' + grid() + '</details>');
    [].forEach.call(document.querySelectorAll('.mkq .choice'), function (b) { b.onclick = function () { M.ans[M.i] = +b.dataset.i; save(); [].forEach.call(document.querySelectorAll('.mkq .choice'), function (y) { y.classList.toggle('picked', y === b); }); }; });
    document.getElementById('mkback').onclick = function () { if (M.i) { M.i--; save(); sec1(); } };
    document.getElementById('mknext').onclick = function () { if (last) { M.i = M.mc.length; save(); review1(); } else { M.i++; save(); sec1(); } };
    document.getElementById('mkflag').onclick = function () { if (M.flag[M.i]) delete M.flag[M.i]; else M.flag[M.i] = 1; save(); sec1(); };
    wireGrid(); wireBar(sec1);
    startTick(1, function () { endSec1(true); });
  }
  function grid(results) {
    return '<div class="mkgrid">' + M.mc.map(function (q, i) {
      var cls = results ? (results[i] ? 'ok' : 'no') : (M.ans[i] != null ? 'done' : '') + (i === M.i ? ' cur' : '') + (M.flag[i] ? ' flag' : '');
      return '<button data-q="' + i + '" class="' + cls + '" aria-label="Question ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('') + '</div>';
  }
  function wireGrid() { [].forEach.call(document.querySelectorAll('.mkgrid [data-q]'), function (b) { b.onclick = function () { M.i = +b.dataset.q; save(); sec1(); }; }); }
  function review1() {
    var U = ui(), un = M.mc.map(function (q, i) { return i; }).filter(function (i) { return M.ans[i] == null; }), fl = Object.keys(M.flag).map(Number);
    U.page(null, bar('Section I · Check your work', M.left1) + '<div class="card"><h2 style="margin-top:0">Check your work</h2>' +
      '<p>' + (M.mc.length - un.length) + ' of ' + M.mc.length + ' answered.' + (un.length ? ' <b>' + un.length + ' not answered:</b> there is no penalty for guessing, so answer them all.' : ' 👍 Every question has an answer.') + (fl.length ? ' 🚩 ' + fl.length + ' marked for review.' : '') + '</p>' +
      '<p class="small">Tap a number to go back to it. Purple = answered, 🚩 = marked.</p>' + grid() +
      '<div class="actions"><button class="btn primary" id="mksub">✅ Submit Section I</button></div></div>');
    wireGrid(); wireBar(review1);
    document.getElementById('mksub').onclick = function () { if (un.length && !confirm(un.length + ' question' + (un.length > 1 ? 's are' : ' is') + ' not answered. Submit anyway?')) return; endSec1(); };
    startTick(1, function () { endSec1(true); });
  }
  function endSec1(timeUp) {
    clearInterval(tick);
    M.sec = M.mode === 's1' ? 'res' : 'brk'; M.timeUp1 = !!timeUp; M.i = 0; save();
    // wrong answers go to Review my mistakes, like every other quiz
    var st = ui().st();
    M.mc.forEach(function (q, i) { var x = itemOf(q); if (!x) return; var ok = M.ans[i] != null && x.ch[M.ans[i]] && x.ch[M.ans[i]].ok; if (ok) delete st.bank[q.k]; else st.bank[q.k] = (st.bank[q.k] || 0) + 1; st.seen[q.k] = 1; if (GV.skills) GV.skills.rec(x.it, ok); });
    ui().save();
    render();
  }
  function brk() {
    var U = ui();
    U.page(['#', 'Home'], '<div class="card" style="text-align:center"><h2>☕ Section I is done' + (M.timeUp1 ? ' (time ran out)' : '') + '</h2><p class="lead">On the real exam you get a 10-minute break here. Stretch, get water, then start Section II.</p>' +
      '<p>Section II: 4 free-response questions in ' + (M.timed ? '100 minutes' : 'as long as you need') + '. Type each answer in the boxes, or write on paper and type a short version.</p>' +
      '<div class="actions" style="justify-content:center"><button class="btn primary" id="mks2" style="font-size:19px">▶ Start Section II</button></div></div>');
    document.getElementById('mks2').onclick = function () { M.sec = 2; M.fi = 0; save(); render(); };
  }

  /* ---------- Section II ---------- */
  function sec2() {
    var U = ui(), ref = M.frq[M.fi], f = ref && (U.U(ref.u).frq || [])[ref.i];
    if (!f) return endSec2();
    var K = GV.exam ? GV.exam.kinds[f.kind] : ['✍️', f.kind], R = GV.exam ? GV.exam.rubric[f.kind] : { total: f.parts.length };
    var a = M.fa[M.fi] || (M.fa[M.fi] = []);
    U.page(null, bar('Section II · Question ' + (M.fi + 1) + ' of ' + M.frq.length, M.left2) +
      '<div class="mktabs">' + M.frq.map(function (r, k) { var ff = (U.U(r.u).frq || [])[r.i], kk = GV.exam && ff ? GV.exam.kinds[ff.kind] : ['✍️', '']; var n = (M.fa[k] || []).filter(function (x) { return x && x.trim(); }).length; return '<button data-f="' + k + '"' + (k === M.fi ? ' class="on"' : '') + '>' + (k + 1) + '. ' + kk[0] + ' ' + kk[1] + (n ? ' ✓' : '') + '</button>'; }).join('') + '</div>' +
      '<div class="card mkfrq"><div class="small">' + K.join(' ') + ' · ' + R.total + ' points · suggested time about ' + ADVICE[f.kind] + ' minutes</div><h2>' + esc(f.title) + '</h2>' + (f.s ? U.dia(f.s, 'big') : '') +
      '<div class="qtxt" style="font-weight:500">' + f.setup + ' ' + U.sayBtn(strip(f.setup)) + '</div>' +
      (f.kind === 'argument' ? '<p class="small">Write one essay. The boxes below follow the parts readers score: claim, two pieces of evidence, reasoning, and a response to another view. You can also write it all in the first box.</p>' : '') +
      f.parts.map(function (p, k) { return '<div style="margin:14px 0"><b>' + p.q + '</b><textarea data-k="' + k + '" aria-label="Your answer to part ' + 'ABCDE'[k] + '"' + (f.kind === 'argument' && k === 0 ? ' class="big"' : '') + '>' + esc(a[k] || '') + '</textarea></div>'; }).join('') +
      '<div class="actions"><button class="btn" id="mkfb"' + (M.fi ? '' : ' disabled') + '>← Previous question</button>' + (M.fi < M.frq.length - 1 ? '<button class="btn primary" id="mkfn">Next question →</button>' : '<button class="btn primary" id="mkfs">✅ Submit Section II</button>') + '</div></div>');
    [].forEach.call(document.querySelectorAll('.mkfrq textarea'), function (ta) { ta.oninput = function () { a[+ta.dataset.k] = ta.value; save(); }; });
    [].forEach.call(document.querySelectorAll('.mktabs [data-f]'), function (b) { b.onclick = function () { M.fi = +b.dataset.f; save(); sec2(); }; });
    var fb = document.getElementById('mkfb'); if (fb) fb.onclick = function () { M.fi--; save(); sec2(); };
    var fn = document.getElementById('mkfn'); if (fn) fn.onclick = function () { M.fi++; save(); sec2(); };
    var fs = document.getElementById('mkfs'); if (fs) fs.onclick = function () {
      var empty = M.fa.filter(function (x) { return !(x || []).some(function (y) { return y && y.trim(); }); }).length;
      if (!confirm((empty ? empty + ' question' + (empty > 1 ? 's have' : ' has') + ' no typed answer (that’s OK if you wrote on paper). ' : '') + 'Submit Section II?')) return;
      endSec2();
    };
    wireBar(sec2);
    startTick(2, function () { endSec2(true); });
  }
  function endSec2(timeUp) { clearInterval(tick); M.sec = 'res'; M.timeUp2 = !!timeUp; save(); render(); }

  /* ---------- results ---------- */
  function mcResults() {
    var right = 0, byU = {}, stim = [0, 0], plain = [0, 0], res = [];
    M.mc.forEach(function (q, i) { var x = itemOf(q), ok = !!(x && M.ans[i] != null && x.ch[M.ans[i]] && x.ch[M.ans[i]].ok); res.push(ok); if (ok) right++;
      if (x) { var u = x.it.u, b = byU[u] || (byU[u] = [0, 0]); b[1]++; if (ok) b[0]++; var c = /^s:/.test(q.k) ? stim : plain; c[1]++; if (ok) c[0]++; } });
    return { right: right, n: M.mc.length, byU: byU, stim: stim, plain: plain, res: res };
  }
  function predict(comp) { return comp >= 72 ? 5 : comp >= 58 ? 4 : comp >= 45 ? 3 : comp >= 32 ? 2 : 1; }
  function results() {
    var U = ui(), UN = U.units, R = M.mc.length ? mcResults() : null, F = M.frq;
    var frqDone = M.fs.filter(function (x) { return x; }).length, frqAll = F.length && frqDone === F.length;
    var comp = null, est = null, mcPart = R ? R.right / R.n * 50 : null, frqPart = null;
    if (frqAll) frqPart = M.fs.reduce(function (a, s) { return a + s[0] / s[1] * 12.5; }, 0);
    if (M.mode === 'full' && R && frqAll) comp = mcPart + frqPart;
    else if (M.mode === 's1' && R) comp = mcPart * 2;
    else if (M.mode === 's2' && frqAll) comp = frqPart * 2;
    if (comp != null) est = predict(comp);
    if (comp != null && !M.logged) {      // one history row per exam (rescoring updates it)
      var H = hist().filter(function (h) { return h.at !== M.logAt; }); M.logAt = M.logAt || Date.now();
      H.push({ at: M.logAt, label: M.mode === 'full' ? 'Whole exam' : M.mode === 's1' ? 'Section I' : 'Section II', res: 'About a ' + est + ' (' + Math.round(comp) + '%)' }); try { localStorage.setItem(HK, JSON.stringify(H.slice(-20))); } catch (e) {}
      M.logged = true; var st = U.st(); if (st.best.mock == null || Math.round(comp) > st.best.mock) st.best.mock = Math.round(comp); U.save(); save(); if (est >= 4) U.confetti();
    }
    var top = '<div class="card score" style="text-align:center"><div class="small">📝 Mock exam · ' + (M.mode === 'full' ? 'whole exam' : M.mode === 's1' ? 'Section I' : 'Section II') + (M.timed ? '' : ' · untimed') + '</div>' +
      (est != null ? '<div class="small" style="margin-top:8px">Estimated AP score</div><div class="mkbig">' + est + '</div><div>' + Math.round(comp) + '% of the possible composite</div>' +
        '<p class="small" style="max-width:620px;margin:8px auto">This is a rough estimate. Section I and Section II each count for half of the AP score, and each free-response question is 12.5%. The College Board sets new cutoffs every year, and these questions are ours, not real AP questions, so treat it as a ballpark.</p>'
        : '<p class="lead">' + (F.length && !frqAll ? 'Score your ' + F.length + ' free-response answers below to see your estimated AP score.' : '') + '</p>') + '</div>';
    var s1 = '';
    if (R) {
      s1 = '<div class="card"><h3 style="margin-top:0">🔘 Section I: ' + R.right + ' of ' + R.n + ' right (' + Math.round(R.right / R.n * 100) + '%)' + (M.timeUp1 ? ' · ⏱ time ran out' : '') + '</h3>' +
        Object.keys(R.byU).sort().map(function (u) { var b = R.byU[u], p = b[0] / b[1] * 100; return '<div class="prow"><span>' + UN[u].emoji + ' Unit ' + u + ': ' + UN[u].name + '</span><span>' + b[0] + '/' + b[1] + '</span></div><div class="pbar" style="--uc:' + UN[u].color + '"><i style="width:' + p + '%"></i></div>'; }).join('') +
        (GV.skills ? GV.skills.rows(M.mc.map(function (q, i) { var x = itemOf(q); return x ? { it: x.it, ok: R.res[i] } : null; }).filter(Boolean)) : '') +
        '<p class="small">With a chart, map, reading, or cartoon: ' + R.stim[0] + ' of ' + R.stim[1] + '. Without: ' + R.plain[0] + ' of ' + R.plain[1] + '. Missed questions were added to 🔁 Review my mistakes.</p>' +
        '<details><summary><b>See every question</b> (green = right, pink = missed)</summary>' + grid(R.res) + '<div id="mkrevs"></div></details></div>';
    }
    var s2 = '';
    if (F.length) {
      s2 = '<div class="card"><h3 style="margin-top:0">✍️ Section II' + (M.timeUp2 ? ' · ⏱ time ran out' : '') + '</h3><p class="small">Score each answer with the AP rubric: you’ll see your answer next to a full-credit answer, then tick what you really did.</p>' +
        F.map(function (r, k) { var f = (U.U(r.u).frq || [])[r.i], K = GV.exam ? GV.exam.kinds[f.kind] : ['✍️', '']; var s = M.fs[k]; return '<div class="mkrow"><span>' + K[0] + ' <b>' + K[1] + '</b>: ' + esc(f.title) + '</span>' + (s ? '<b>' + s[0] + ' / ' + s[1] + ' <a href="#mock/frq/' + k + '" class="small">rescore</a></b>' : '<a class="btn primary" href="#mock/frq/' + k + '">📋 Score it</a>') + '</div>'; }).join('') + '</div>';
    }
    U.page(['#', 'Home'], top + s1 + s2 + '<div class="actions"><button class="btn" id="mkdone">🏁 Finish and start a new mock exam later</button><a class="btn" href="#review">🔁 Review my mistakes</a></div>');
    [].forEach.call(document.querySelectorAll('.mkgrid [data-q]'), function (b) { b.onclick = function () { showRev(+b.dataset.q); }; });
    document.getElementById('mkdone').onclick = function () { if (comp == null && !confirm('You haven’t scored everything yet. Close this mock exam anyway?')) return; M = null; save(); location.hash = '#'; };
  }
  function showRev(i) {
    var U = ui(), q = M.mc[i], x = itemOf(q), el = document.getElementById('mkrevs'); if (!x || !el) return;
    var p = M.ans[i], right = x.ch.filter(function (c) { return c.ok; })[0], ok = p != null && x.ch[p] && x.ch[p].ok;
    el.innerHTML = '<div class="mkrev ' + (ok ? 'ok' : 'no') + '"><div class="small">Question ' + (i + 1) + ' · Unit ' + x.it.u + '</div>' + (x.it.s ? U.dia(x.it.s) : '') + '<div class="qtxt">' + x.it.q + '</div>' +
      (p == null ? '<div class="msg bad">You didn’t answer this one.</div>' : !ok ? '<div class="msg bad">❌ You picked: <b>' + x.ch[p].t.replace(/[.!?]$/, '') + '</b>. ' + x.ch[p].why + '</div>' : '') +
      '<div class="msg good">✅ <b>' + right.t + '</b>: ' + right.why + ' ' + U.sayBtn(strip(right.t + '. ' + right.why)) + '</div></div>';
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function scoreFrq(k) {
    var r = M.frq[k]; if (!r || !GV.exam) return results();
    GV.exam.frq(r.u, r.i, { answers: M.fa[k] || [], back: ['#mock', 'Mock exam results'], onSave: function (got, total) { M.fs[k] = [got, total]; M.logged = false; save(); } });
  }

  /* ---------- routing ---------- */
  function render(resumed) {
    if (!M) return intro();
    if (M.sec === 1) return M.i >= M.mc.length ? review1() : sec1();
    if (M.sec === 'brk') return brk();
    if (M.sec === 2) return sec2();
    return results();
  }
  function route(p) {
    clearInterval(tick);
    if (p[1] === 'frq' && M && M.sec === 'res') return scoreFrq(+p[2]);
    if (M && (M.sec === 1 || M.sec === 2) && !route.live) { route.live = true; return resumeCard(); }      // coming back to an exam in progress
    route.live = true;
    if (location.hash !== '#mock') { history.replaceState(null, '', '#mock'); }
    render();
  }
  window.addEventListener('hashchange', function () { if (!/^#mock/.test(location.hash)) { clearInterval(tick); route.live = false; if (M) save(); } });
  GV.mock = { route: route };
})();
