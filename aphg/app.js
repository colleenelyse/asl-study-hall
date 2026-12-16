/* asl.cool/aphg — engine (AP Human Geography review; started from the AP Micro engine 2026-12-10) */
(function () {
  var app = document.getElementById('app');
  HG.labs = HG.labs || {}; HG.labOrder = HG.labOrder || []; HG.drill = HG.drill || {}; HG.drillOrder = HG.drillOrder || [];
  var KEY = 'aslcool-aphg-v1';
  var store = { best: {}, bank: {}, cards: {}, frq: {}, tally: {}, seen: {}, daily: {}, exam: {}, frqtxt: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) for (var k in store) if (sv[k]) store[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pct(n) { return Math.round(n) + '%'; }

  var UNITS = [
    null,
    { n: 1, name: 'Thinking Geographically', color: '#f2668b', emoji: '🗺️', w: '8–10%', wt: 9, blurb: 'Maps, geographic data, spatial concepts, scale, and regions.' },
    { n: 2, name: 'Population and Migration', color: '#f5c537', emoji: '👨‍👩‍👧', w: '12–17%', wt: 14.5, blurb: 'Where people live, the DTM, population pyramids, policies, and why people move.' },
    { n: 3, name: 'Cultural Patterns and Processes', color: '#3ecf8e', emoji: '🎭', w: '12–17%', wt: 14.5, blurb: 'Cultural landscapes, diffusion, language, and religion.' },
    { n: 4, name: 'Political Patterns and Processes', color: '#a685f2', emoji: '🏛️', w: '12–17%', wt: 14.5, blurb: 'States and nations, boundaries, governance, devolution, and supranationalism.' },
    { n: 5, name: 'Agriculture and Rural Land Use', color: '#4ab0f5', emoji: '🌾', w: '12–17%', wt: 14.5, blurb: 'Farming types, the agricultural revolutions, Von Thünen, and the global food system.' },
    { n: 6, name: 'Cities and Urban Land Use', color: '#ff9f43', emoji: '🏙️', w: '12–17%', wt: 14.5, blurb: 'Urbanization, city models, density, and urban challenges.' },
    { n: 7, name: 'Industrial and Economic Development', color: '#5ee0e0', emoji: '🏭', w: '12–17%', wt: 14.5, blurb: 'The Industrial Revolution, economic sectors, development measures, theories, and trade.' }
  ];
  var ALL = [1, 2, 3, 4, 5, 6, 7];
  function U(n) { return HG.U[n] || { notes: [], traps: [], cards: [], q: [], frq: [] }; }
  function has(n) { return !!(HG.U[n] && HG.U[n].q && HG.U[n].q.length); }
  function unitOpen(id) { return !window.ASLF || window.ASLF.show(id); }  // 2026-12-11 Teacher Portal: closed units stay out of mixed practice (ids u1..u7 in features.json)
  function ready(n) { return has(n) && unitOpen('u' + n); }
  function qo(t) { return !!(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); }      // per-question switch (2026-12-11): a teacher hid this question
  function qb(t, u) { return window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }   // the teacher's hide button ('' for students)
  var CLOSED_MSG = 'Your teacher hasn’t opened any units for this yet.';

  /* ---------- read aloud ---------- */
  var voice = null, speakingBtn = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]US/i.test(v.lang); });
    voice = vs.filter(function (v) { return /Samantha|Google US English|Aria|Jenny|Natural/i.test(v.name); })[0] || vs[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function plain(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).replace(/<br\s*\/?>/gi, '. ').replace(/<\/(li|div|p|tr|h3|td|th)>/gi, '. ');
    return d.textContent.replace(/→/g, ', then ').replace(/≥/g, ' at least ').replace(/≤/g, ' at most ').replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/−/g, ' minus ')
      .replace(/↑/g, ' up ').replace(/↓/g, ' down ').replace(/Δ/g, 'change in ').replace(/\bDTM\b/g, 'D T M').replace(/\bCBR\b/g, 'C B R').replace(/\bCDR\b/g, 'C D R').replace(/\bNIR\b/g, 'N I R').replace(/\bTFR\b/g, 'T F R').replace(/\bIMR\b/g, 'I M R').replace(/\bHDI\b/g, 'H D I').replace(/\bGII\b/g, 'G I I').replace(/\bGDP\b/g, 'G D P').replace(/\bGNI\b/g, 'G N I').replace(/\bGNP\b/g, 'G N P').replace(/\bPPP\b/g, 'P P P').replace(/\bCBD\b/g, 'C B D').replace(/\bEEZ\b/g, 'E E Z').replace(/\bGIS\b/g, 'G I S').replace(/\bGPS\b/g, 'G P S').replace(/\bUNCLOS\b/g, 'UN-clos').replace(/\bUSMCA\b/g, 'U S M C A').replace(/\bGMOs?\b/g, 'G M O').replace(/\bNGOs?\b/g, 'N G O').replace(/\bEPZs?\b/g, 'E P Z').replace(/\bSEZs?\b/g, 'S E Z').replace(/\bMR\b/g, 'M R').replace(/\bMC\b/g, 'M C').replace(/\bATC\b/g, 'A T C').replace(/\bAVC\b/g, 'A V C').replace(/\bAFC\b/g, 'A F C')
      .replace(/\bMRP\b/g, 'M R P').replace(/\bMRC\b/g, 'M R C').replace(/\bDWL\b/g, 'deadweight loss').replace(/\bPPC\b/g, 'P P C').replace(/\bMSB\b/g, 'M S B').replace(/\bMSC\b/g, 'M S C').replace(/\bMPB\b/g, 'M P B').replace(/\bMPC\b/g, 'M P C')
      .replace(/\s+/g, ' ').trim();
  }
  function say(text, btn) {
    if (!window.speechSynthesis) { alert('Read aloud isn’t available in this browser.'); return; }
    if (speechSynthesis.speaking && speakingBtn === btn) { speechSynthesis.cancel(); mark(null); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.rate = 0.92;
    u.onend = u.onerror = function () { if (speakingBtn === btn) mark(null); };
    mark(btn); speechSynthesis.speak(u);
  }
  function mark(b) { if (speakingBtn) speakingBtn.classList.remove('on'); speakingBtn = b; if (b) b.classList.add('on'); }
  function sayBtn(html, label) { return '<button class="say" type="button" data-say="' + esc(plain(html)) + '" aria-label="Read aloud">🔊' + (label ? ' <span>' + label + '</span>' : '') + '</button>'; }
  document.addEventListener('click', function (e) { var b = e.target.closest('.say'); if (b) { e.preventDefault(); e.stopPropagation(); say(b.getAttribute('data-say'), b); } }, true);
  function stopTalk() { if (window.speechSynthesis) speechSynthesis.cancel(); mark(null); }

  function page(back, body) {
    app.innerHTML = (back ? '<div class="crumbs"><a class="back" href="' + back[0] + '">← ' + esc(back[1]) + '</a></div>' : '') + body;
    window.scrollTo(0, 0);
  }
  function confetti() {
    var c = document.createElement('div'); c.className = 'confetti'; var cols = ['#f2668b', '#f5c537', '#3ecf8e', '#a685f2', '#4ab0f5'];
    for (var i = 0; i < 70; i++) { var b = document.createElement('i'); b.style.left = Math.random() * 100 + '%'; b.style.background = cols[i % 5]; b.style.animationDelay = Math.random() * 0.8 + 's'; c.appendChild(b); }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 3500);
  }

  /* ---------- items ---------- */
  function item(u, i) {
    var x = U(u).q[i]; if (!x || qo(x.q)) return null;
    return { key: u + ':' + i, u: u, t: x.t, lvl: x.lvl || 1, q: x.q, g: x.g, s: x.s, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: noRight(x.w[j]) }; }) };
  }
  function unitItems(u, filt) { var out = []; U(u).q.forEach(function (x, i) { if ((!filt || filt(x)) && !qo(x.q)) out.push(item(u, i)); }); return out; }
  function topics(u) { var t = []; U(u).q.forEach(function (x) { if (x.t && t.indexOf(x.t) < 0) t.push(x.t); }); return t.sort(function (a, b) { return parseFloat(a.split('.')[1]) - parseFloat(b.split('.')[1]); }); }
  function topicName(u, t) { var n = U(u).notes.filter(function (x) { return x.h && x.h.indexOf(t + ' ') === 0; })[0]; return n ? n.h : t; }

  /* one multiple-choice question; opts.test = no feedback */
  function mc(el, it, done, opts) {
    opts = opts || {};
    var ch = shuffle(it.ch);
    el.innerHTML = (it.s ? dia(it.s) : '') + '<div class="qtxt">' + it.q + ' ' + sayBtn(it.q + '. ' + ch.map(function (c, i) { return 'ABCDE'[i] + '. ' + c.t; }).join('. ')) + '</div>' + (it.key || it.hid ? qb(it.hid || it.q, it.hid ? 'Unit ' + it.u + ' study guide term' : 'Unit ' + it.u) : '') +
      '<div class="choices">' + ch.map(function (c, i) { return '<button class="choice" data-i="' + i + '"><b>' + 'ABCDE'[i] + '</b><span>' + c.t + '</span></button>'; }).join('') + '</div><div class="fb"></div>';
    var btns = el.querySelectorAll('.choice');
    btns.forEach(function (b) {
      b.onclick = function () {
        var c = ch[+b.dataset.i], right = ch.filter(function (x) { return x.ok; })[0];
        btns.forEach(function (x) { x.disabled = true; });
        if (opts.test) { b.classList.add('picked'); done(c.ok, c); return; }
        btns.forEach(function (x, i) { if (ch[i].ok) x.classList.add('right'); else if (x !== b) x.classList.add('dim'); });
        var fb;
        if (c.ok) fb = '<div class="msg good">✅ <b>Right!</b> ' + c.why + ' ' + sayBtn(c.why) + '</div>';
        else {
          b.classList.add('wrong');
          fb = '<div class="msg bad">❌ <b>Not quite.</b> ' + c.why + ' ' + sayBtn(c.why) +
            '<div class="rightans">✅ <b>' + right.t + '</b>: ' + right.why + ' ' + sayBtn(right.why) + '</div></div>';
        }
        var rp = !c.ok && HG.replay ? HG.replay(it, c, right) : '';   // 2026-12-12 mistake replay (replay.js): your pick vs the right answer on the model
        fb += rp;
        if (it.g) fb += rp ? '<details class="nsec" style="margin-top:10px"><summary>🗺️ See the full model</summary><div class="nbody">' + dia(it.g) + '</div></details>' : '<div class="small" style="margin-top:10px">🗺️ The model for this idea:</div>' + dia(it.g);
        el.querySelector('.fb').innerHTML = fb;
        done(c.ok, c);
      };
    });
  }
  function noRight(w) { return String(w == null ? '' : w).replace(/^Right[.!] +(?=\S)/, ''); }   // 2026-12-15: the feedback box already says “Right!”
  function tally(k, ok) { var t = store.tally[k] || [0, 0]; t[1]++; if (ok) t[0]++; store.tally[k] = t; save(); }
  HG.ui = { esc: esc, shuffle: shuffle, sayBtn: sayBtn, mc: function (el, x, done) { mc(el, { q: x.q, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: noRight(x.w[j]) }; }) }, done); }, tally: tally };

  /* ---------- quiz runner ---------- */
  var timerId = null;
  function runQuiz(o) {
    // o: { title, items, key, back:[href,label], test, minutes }
    var items = o.items, i = 0, right = 0, log = [], t0 = Date.now();
    if (!items.length) { page(o.back, '<div class="card">No questions yet. Check back soon!</div>'); return; }
    function head() {
      return '<div class="qtop"><span>' + esc(o.title) + '</span><span>' + (o.minutes ? '<span class="timer" id="tm"></span> · ' : '') + (i + 1) + ' / ' + items.length + '</span></div><div class="bar"><i style="width:' + (i / items.length * 100) + '%"></i></div>';
    }
    function tick() {
      var el = document.getElementById('tm'); if (!el) { clearInterval(timerId); return; }
      var left = o.minutes * 60 - Math.floor((Date.now() - t0) / 1000);
      if (left <= 0) { clearInterval(timerId); finish(true); return; }
      el.textContent = '⏱ ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    }
    function show() {
      var it = items[i];
      page(o.back, '<div class="card">' + head() + '<div>' + (it.t ? '<span class="tag">Unit ' + it.u + ' · ' + esc(it.t) + '</span>' : '') + (it.lvl === 2 ? '<span class="tag hard">AP level</span>' : '') + '</div><div id="q"></div><div class="actions" id="nx"></div></div>');
      if (o.minutes) tick();
      (it.render || mc)(document.getElementById('q'), it, function (ok, c) {
        if (ok) right++;
        log.push({ it: it, ok: ok, picked: c });
        if (it.key) { if (ok) delete store.bank[it.key]; else store.bank[it.key] = (store.bank[it.key] || 0) + 1; store.seen[it.key] = 1; }
        if (it.skill) tally('sk-' + it.skill, ok);
        save();
        var last = i === items.length - 1;
        if (o.test) { if (last) finish(); else { i++; show(); } return; }
        document.getElementById('nx').innerHTML = '<button class="btn primary" id="go">' + (last ? 'See my score →' : 'Next →') + '</button>';
        document.getElementById('go').onclick = function () { stopTalk(); if (last) finish(); else { i++; show(); } };
      }, { test: o.test });
    }
    function finish(timeUp) {
      clearInterval(timerId);
      if (o.hold) { o.hold({ right: right, total: items.length, log: log, timeUp: !!timeUp }); return; }   // 2026-12-12: the practice AP exam takes over after Section I (exam.js)
      var done = log.length, score = Math.round(right / items.length * 100);
      if (o.key) { if (store.best[o.key] == null || score > store.best[o.key]) store.best[o.key] = score; save(); }
      var byU = {};
      log.forEach(function (l) { var b = byU[l.it.u] || (byU[l.it.u] = [0, 0]); b[1]++; if (l.ok) b[0]++; });
      var misses = log.filter(function (l) { return !l.ok; });
      var units = Object.keys(byU);
      page(o.back, '<div class="card score"><div class="small">' + esc(o.title) + (timeUp ? ' · ⏱ time’s up' : '') + '</div><div class="big">' + score + '%</div><div>' + right + ' of ' + items.length + ' right' + (done < items.length ? ' (' + (items.length - done) + ' not answered)' : '') + '</div>' +
        '<p>' + (score >= 90 ? '🌟 Excellent! You are ready for this.' : score >= 70 ? '👍 Solid. Fix the misses below and you’ve got it.' : '💪 Keep going. Read the explanations below, then try again.') + '</p>' +
        (units.length > 1 ? '<div style="text-align:left;max-width:520px;margin:10px auto">' + units.map(function (u) { var b = byU[u], p = b[0] / b[1] * 100; return '<div class="prow"><span>' + UNITS[u].emoji + ' Unit ' + u + '</span><span>' + b[0] + '/' + b[1] + '</span></div><div class="pbar" style="--uc:' + UNITS[u].color + '"><i style="width:' + p + '%"></i></div>'; }).join('') + '</div>' : '') +
        '<div class="actions" style="justify-content:center"><button class="btn primary" id="again">Try again</button><a class="btn" href="' + o.back[0] + '">Back</a>' + (Object.keys(store.bank).length ? '<a class="btn" href="#review">Review my mistakes</a>' : '') + '</div></div>' +
        (misses.length ? '<div class="card missed"><h3 class="ch">What you missed</h3>' + misses.map(function (l) {
          var r = l.it.ch.filter(function (x) { return x.ok; })[0] || { t: '', why: '' }, fig = (l.it.s || l.it.g) ? dia(l.it.s || l.it.g) : '', rp = HG.replay ? HG.replay(l.it, l.picked, r) : '';
          if (rp && fig) rp = '<details class="nsec"><summary>🔎 See your pick on the model</summary><div class="nbody">' + rp + '</div></details>';   // never stack a second picture under one already shown
          return '<div class="mrow"><div class="mq">' + (l.it.mq || l.it.q) + '</div>' + fig + '<div class="mw">You picked: ' + l.picked.t + '. ' + l.picked.why + '</div><div class="ma">✅ ' + r.t + '</div><div class="mw">' + r.why + ' ' + sayBtn(r.why) + '</div>' + rp + '</div>';
        }).join('') + '</div>' : ''));
      if (score >= 90) confetti();
      if (o.onFinish) o.onFinish(score);
      document.getElementById('again').onclick = function () { o.items = o.remake ? o.remake() : shuffle(items); runQuiz(o); };
    }
    show();
    if (o.minutes) { clearInterval(timerId); timerId = setInterval(tick, 1000); }
  }

  /* ---------- picking questions ---------- */
  function pickN(list, n) { return shuffle(list).slice(0, n); }
  /* Semester 1 final (her class, Dec 16-18, 2026): 60 MC over Units 1-4, Unit 4 only what was taught (study guide terms). */
  var SEM1 = { units: [1, 2, 3, 4], wt: { 1: 22, 2: 28, 3: 30, 4: 20 }, u4topics: ['4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7'], dates: 'December 16–18' };
  HG.SEM1 = SEM1;
  var SEM2 = { units: [5, 6, 7], wt: { 5: 1, 6: 1, 7: 1 } };      // 2026-12-16 Semester 2 practice test, split evenly
  function semOf(scope) { return scope === 'sem1' ? SEM1 : scope === 'sem2' ? SEM2 : null; }
  function inScope(u, x, scope) { return scope !== 'sem1' || u !== 4 || SEM1.u4topics.indexOf(x.t) >= 0; }
  function weighted(n, scope) {
    var sm = semOf(scope), avail = (sm ? sm.units : ALL).filter(ready), W = function (u) { return sm ? sm.wt[u] : UNITS[u].wt; }, tot = 0;
    avail.forEach(function (u) { tot += W(u); });
    if (!avail.length) return [];
    var counts = {}, sum = 0;
    avail.forEach(function (u) { counts[u] = Math.floor(n * W(u) / tot); sum += counts[u]; });
    var rems = avail.slice().sort(function (a, b) { return (n * W(b) / tot % 1) - (n * W(a) / tot % 1); });
    for (var k = 0; sum < n; k++, sum++) counts[rems[k % rems.length]]++;
    var out = [];
    avail.forEach(function (u) {
      var all = unitItems(u, function (x) { return inScope(u, x, scope); }), lv2 = shuffle(all.filter(function (x) { return x.lvl === 2; })), lv1 = shuffle(all.filter(function (x) { return x.lvl !== 2; }));
      var want = counts[u], pics = shuffle(all.filter(function (x) { return x.s; })).slice(0, Math.round(want * 0.25)), got = {};      // 2026-12-12: about 1 in 4 starts from a map, chart, or table (stim.js), like the AP exam
      pics.forEach(function (x) { got[x.key] = 1; }); lv2 = lv2.filter(function (x) { return !got[x.key]; }); lv1 = lv1.filter(function (x) { return !got[x.key]; });
      var rest = want - pics.length, h = Math.min(lv2.length, Math.ceil(rest * 0.5));
      out = out.concat(pics, lv2.slice(0, h), lv1.slice(0, rest - h));
    });
    return out; // in unit order, like a real exam that moves through topics
  }

  /* ---------- pages ---------- */
  function unitBest(u) { var b = [store.best['u' + u], store.best['u' + u + 'h']].filter(function (x) { return x != null; }); return b.length ? Math.max.apply(null, b) : null; }
  /* 2026-12-15: 'study' until Dec 13, 'week' Dec 14-18 (the final), then 'spring' (Units 5-7 first), all by the date */
  function phase() { var d = HG.testDay || new Date(); return d >= new Date(2026, 11, 19) ? 'spring' : d >= new Date(2026, 11, 14) ? 'week' : 'study'; }
  function nextStep() {
    var ph = phase(), from = ph === 'spring' ? 5 : 1, to = ph === 'spring' ? 7 : 4;
    if (ph === 'week') {
      if (store.best.sem1 == null) return ['#final/sem1', '🎓', 'Take the Semester 1 practice final', 'See which units need one more look. Short on time? Pick 20 questions.'];
      var fix = Object.keys(store.bank).filter(function (k) { var x = +k.split(':')[0]; return x <= 4 && unitOpen('u' + x); }).length;
      if (fix >= 5) return ['#review', '🔁', 'Review your saved mistakes', fix + ' from Units 1 to 4. Get them right once and they leave the list.'];
      return ['#night', '🌙', 'Take a last look before the final', 'Test facts, a 10-question check, and the terms people mix up.'];
    }
    for (var u = from; u <= to; u++) if (ready(u) && unitBest(u) == null) return ['#u/' + u, UNITS[u].emoji, 'Start Unit ' + u + ': ' + UNITS[u].name, 'Read the notes, then take the quick quiz.'];
    var bank = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); }).length;      // closed units' mistakes aren't counted (2026-12-11)
    if (bank >= 5) return ['#review', '🔁', 'Review your ' + bank + ' saved mistakes', 'Get them right once and they leave the list.'];
    var low = null; for (var v = from; v <= to; v++) if (ready(v) && unitBest(v) < 80 && (!low || unitBest(v) < unitBest(low))) low = v;
    if (low) return ['#u/' + low, UNITS[low].emoji, 'Bring Unit ' + low + ' up to 80%', 'Your best so far: ' + unitBest(low) + '%. Try the quiz again.'];
    if (ph === 'spring' && store.best.sem2 == null) return ['#final/sem2', '📝', 'Take the Semester 2 practice test', 'Units 5 to 7 mixed together. Short on time? Pick 20 questions.'];
    if (ph === 'spring') return ['#exam', '🏁', 'Try the practice AP exam', 'All 7 units: multiple choice and free response.'];
    if (store.best.sem1 == null) return ['#final/sem1', '🎓', 'Take the Semester 1 practice final', 'Units 1 to 4, built like your class final.'];
    if (!Object.keys(store.frq).length) return ['#frq', '✍️', 'Try a free-response question', 'Type your answer, then score it with the checklist.'];
    return ['#final/sem1', '🎓', 'Beat your practice final score (' + store.best.sem1 + '%)', 'Try test mode with the timer: 60 questions in 60 minutes.'];
  }
  /* 2026-12-12 home chooser (kit/path.js, same pattern as apgov): one question at a time, built from her class's Canvas course
     (Semester 1 final Dec 16-18: 60 MC, Units 1-4, no FRQ; each unit: MCQ quiz, FRQ, Prep Quiz of map + vocabulary matching, Learning Checks).
     The old full home page is homeAll() at #all ("View everything"). */
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
    if (!window.KPATH) return homeAll();
    var ns = nextStep(), bank = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); }).length, sg = (HG.SG || []).length;
    var open = ALL.filter(function (u) { return has(u) && unitOpen('u' + u); });
    function uIcon(u) { return '<b style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;background:' + UNITS[u].color + ';color:#0d0f20;font-size:22px">' + u + '</b>'; }
    function uSub(u) { var b = unitBest(u); return (u <= 4 ? (phase() === 'spring' ? 'Semester 1' : 'Semester 1 · on your final') : 'Semester 2' + (phase() === 'spring' ? '' : ' (spring)')) + (b != null ? ' · Best ' + b + '%' : ''); }
    function units(hrefOf) { return open.map(function (u) { return { key: 'u' + u, href: hrefOf(u), icon: uIcon(u), label: esc(UNITS[u].name), sub: uSub(u) }; }); }
    var daily = { href: '#daily', icon: '📅', name: 'Daily 10', sub: (store.daily || {}).d === today() ? '✅ Done today' + (streak() ? ' · 🔥 ' + streak() + '-day streak' : '') : '10 quick questions on your weak spots' };
    var review = { href: '#review', icon: '🔁', name: 'Review my mistakes', sub: bank ? bank + ' questions to fix' : 'Questions you miss come here' };
    var prep = open.map(function (u) {
      var hasSG = (HG.SG || []).some(function (x) { return x.u === u; });
      return { key: 'u' + u, icon: uIcon(u), label: esc(UNITS[u].name), sub: uSub(u), title: 'Unit ' + u + ' vocabulary', items: [].concat(
        HG.VDEF && HG.VDEF.u[u] ? [{ href: '#vlist/' + u, icon: '📒', name: 'Class vocabulary list', sub: 'Every term on your class list: definition, significance, example' }, { href: '#vmatch/' + u, icon: '🔗', name: 'Prep Quiz matching', sub: 'Match terms to definitions, like the quiz', best: store.best['vm' + u] }] : [],
        hasSG ? [{ href: '#sg/' + u, icon: '📋', name: 'Study guide terms', sub: 'The terms on your class study guide' }, { href: '#sgcards/' + u, icon: '🃏', name: 'Study guide flashcards', sub: 'Term on the front, meaning on the back' }, { href: '#sgquiz/' + u, icon: '❓', name: 'Study guide term quiz', sub: '10 questions', best: store.best['sg' + u] }] : [],
        [{ href: '#cards/' + u, icon: '🗂️', name: 'Unit flashcards', sub: U(u).cards.length + ' cards' }, { href: '#drill/match/' + u, icon: '🔗', name: 'Match it', sub: 'Match terms to meanings, 5 at a time', best: store.best['d-match' + u] }]),
        html: '<p class="small" style="margin:0 2px 14px">This site has the vocabulary part. Practice the map part with your class map list.</p>' };
    });
    var solo = [{ href: '#solo', icon: '🎮', name: 'Solo games', sub: 'Pick a game and a unit' }].concat(arcadeTiles('#arcade/', ''));
    var tree = { q: 'What are you getting ready for?', opts: [
      phase() === 'spring' ? null : { key: 'final', icon: '🎓', label: 'The Semester 1 final', sub: SEM1.dates.replace('December', 'Dec') + ': 60 multiple-choice questions on Units 1–4. No FRQ.', next: { q: 'How do you want to study for the final?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Study guide terms, cheat sheet, models', title: 'Go over what you need to know', items: [
          HG.nightPage ? { href: '#night', icon: '🌙', name: 'The night before the final', sub: 'Test facts, a last check, and the pairs people mix up' } : null,
          sg ? { href: '#sg', icon: '📋', name: 'Final study guide terms', sub: 'Every term on your class study guide' } : null,
          { href: '#sheet', icon: '📄', name: 'Cheat sheet', sub: 'Each unit on one page' },
          { href: '#graphs', icon: '🗺️', name: 'Models and diagrams', sub: 'The models to know, tap to enlarge' },
          sg ? { href: '#sgcards', icon: '🃏', name: 'Study guide flashcards', sub: 'All 4 units' } : null,
          { href: '#cards/all', icon: '🗂️', name: 'All flashcards', sub: 'Every unit together' }].filter(Boolean) },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'With the why after every answer', title: 'Practice questions', items: [
          { href: '#final/sem1', icon: '🎓', name: 'Semester 1 practice final', sub: 'Learn mode shows why after each question', best: store.best.sem1 },
          sg ? { href: '#sgquiz', icon: '📋', name: 'Study guide term quiz', sub: '10 terms from your study guide', best: store.best.sg0 } : null, daily, review].filter(Boolean) },
        { key: 'test', icon: '📝', label: 'Test myself', sub: 'Like the real final, score at the end', title: 'Test yourself', items: [
          { href: '#final/sem1', icon: '⏱️', name: 'Semester 1 practice final', sub: 'Pick 60 questions, Test mode, and the timer: 60 minutes, like the real one', best: store.best.sem1 },
          window.KPRINT ? { href: '#printtest', icon: '🖨️', name: 'Print a practice test', sub: 'On paper, with an answer key' } : null].filter(Boolean) },
        { key: 'unit', icon: '📘', label: 'One unit at a time', sub: 'Units 1–4: notes, practice, and quizzes', next: { q: 'Which unit?', opts: units(function (u) { return '#u/' + u; }).filter(function (o) { return +o.key.slice(1) <= 4; }) } }
      ] } },
      open.length ? { key: 'unit', icon: '📘', label: 'A unit test', sub: 'The unit MCQ or FRQ', next: { q: 'Which unit?', opts: units(function (u) { return '#u/' + u; }) } } : null,
      open.length ? { key: 'prep', icon: '🔤', label: 'A Prep Quiz', sub: 'Map and vocabulary matching', next: { q: 'Which unit?', opts: prep } } : null,
      open.length ? { key: 'writing', icon: '✍️', label: 'FRQs and DBQs for class', sub: 'Practice the writing skills, one step at a time', href: '#write' } : null,
      open.length ? { key: 'class', icon: '📖', label: 'Today’s class or a Learning Check', sub: 'Read the lesson, then check yourself', next: { q: 'Which unit are you on?', opts: units(function (u) { return '#u/' + u + '/learn'; }) } } : null,
      { key: 'ap', icon: '🏁', label: 'The AP exam in May', sub: 'All 7 units: multiple choice and free response', next: { q: 'How do you want to study for the AP exam?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Cheat sheet, models, labs', title: 'Go over what you need to know', items: [
          { href: '#sheet', icon: '📄', name: 'Cheat sheet', sub: 'Each unit on one page' }, { href: '#graphs', icon: '🗺️', name: 'Models and diagrams', sub: 'The models to know' },
          HG.labOrder.length ? { href: '#labs', icon: '🧪', name: 'Hands-on labs', sub: HG.labOrder.length + ' models you can move' } : null, { href: '#cards/all', icon: '🗂️', name: 'All flashcards', sub: 'Every unit together' }].filter(Boolean) },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'Drills and practice tests', title: 'Practice questions', items: [
          { href: '#final/ap', icon: '🏁', name: 'AP practice final', sub: 'All 7 units, weighted like the AP exam', best: store.best.final },
          HG.drillOrder.length ? { href: '#drills', icon: '⚡', name: 'Drills', sub: 'Sort, order, match, crunch, and explain' } : null, daily, review].filter(Boolean) },
        { key: 'write', icon: '✍️', label: 'The free-response part', sub: 'Three 7-part questions on the AP exam', title: 'Free-response practice', items: [
          { href: '#frq', icon: '✍️', name: 'Free-response practice', sub: 'Type each part, then score it point by point' },
          { href: '#write', icon: '🧑‍⚖️', name: 'FRQ skills: Grade It, Fix It, Match the verb', sub: '5-minute practices on what earns a point' },
          { href: '#dbq', icon: '📜', name: 'DBQ workshop', sub: 'One step at a time, then a timed DBQ' },
          HG.drill.explain ? { href: '#drill/explain', icon: HG.drill.explain.icon, name: esc(HG.drill.explain.name), sub: 'Claim, because, and a real example' } : null,
          HG.drill.order ? { href: '#drill/order', icon: HG.drill.order.icon, name: esc(HG.drill.order.name), sub: 'Cause-and-effect steps in order' } : null].filter(Boolean) },
        { key: 'test', icon: '📝', label: 'Test myself', sub: 'Score at the end', title: 'Test yourself', items: [
          { href: '#exam', icon: '🏁', name: 'Full practice AP exam', sub: 'Both sections, timed, with an estimated AP score (1–5)' },
          { href: '#final/ap', icon: '⏱️', name: 'AP practice final', sub: 'Multiple choice only: pick Test mode and the timer', best: store.best.final },
          window.KPRINT ? { href: '#printtest', icon: '🖨️', name: 'Print a practice test', sub: 'On paper, with an answer key' } : null].filter(Boolean) }
      ] } },
      { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'Solo, or with your class', next: { q: 'Who is playing?', opts: [
        { key: 'join', href: '#join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' },
        { key: 'solo', icon: '🎮', label: 'Just me', sub: 'At your own pace', title: 'Games to play on your own', items: solo }
      ] } },
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board', next: { q: 'What do you need?', opts: [
        { key: 'class', href: '#classgames', icon: '📽️', label: 'Run a class game', sub: 'Students join on their own devices' },
        HG.labOrder.length ? { key: 'labs', icon: '🧪', label: 'Labs to show', sub: 'Move the models in front of the class', title: 'Hands-on labs', items: HG.labOrder.map(function (id) { var l = HG.labs[id]; return { href: '#lab/' + id, icon: l.icon, name: esc(l.name), sub: 'Unit ' + l.unit }; }) } : null,
        window.KPRES && open.length ? { key: 'present', icon: '🖥️', label: 'Present the flashcards', sub: 'One big card at a time', title: 'Present the flashcards', items: open.map(function (u) { return { href: '#present/' + u, icon: UNITS[u].emoji, name: 'Unit ' + u, sub: esc(UNITS[u].name) }; }) } : null,
        { key: 'show', icon: '🗺️', label: 'Models and the cheat sheet', sub: 'Show and explain', title: 'Show and explain', items: [{ href: '#graphs', icon: '🗺️', name: 'Models and diagrams', sub: 'Tap one to enlarge it' }, { href: '#sheet', icon: '📄', name: 'Cheat sheet', sub: 'Each unit on one page' }] },
        window.KPRINT ? { key: 'print', href: '#printtest', icon: '🖨️', label: 'Print a practice test', sub: 'With an answer key' } : null,
        { key: 'guide', href: 'teachers.html', icon: '📄', label: 'Teacher guide', sub: 'One page: what is on this site' }
      ] } }
    ] };
    page(null, KPATH.render({ base: '#go', all: '#all', key: 'aphg', path: path || [], tree: tree,
      top: '<a class="review" href="' + ns[0] + '"><span class="big">' + ns[1] + '</span><span><small>▶ Do this next</small><b>' + esc(ns[2]) + '</b>' + esc(ns[3]) + '</span></a>' }) +
      '<p style="text-align:center;margin:4px 0 0"><a class="small" href="#progress" style="color:inherit">📊 My progress</a></p>');
  }
  function homeAll() {
    var ns = nextStep();
    var tile = function (u) {
      var m = UNITS[u], b = unitBest(u);
      return '<a class="utile" href="#u/' + u + '" style="--uc:' + m.color + '"><div class="upic"><img src="img/u' + u + '.jpg?v=' + (u == 3 ? 2 : 1) + '" alt="" loading="lazy"><span class="un">' + u + '</span></div><h3>' + m.name + '</h3><div class="ut">' + m.w + ' of the AP exam</div>' + (b != null ? '<div class="best">Best: ' + b + '%</div>' : has(u) ? '' : '<div class="ut">Coming soon</div>') + '</a>';
    };
    var tiles = [1, 2, 3, 4].map(tile).join(''), tiles2 = [5, 6, 7].map(tile).join('');
    var bank = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); }).length;      // closed units' mistakes aren't counted (2026-12-11)
    page(null, (window.KPATH ? '<p style="margin:0 0 10px"><a class="btn" href="#go">🧭 Not sure where to start? Help me choose</a></p>' : '') +
      (function () {
        if (phase() === 'spring') { var s2 = 'Semester 2 covers Units 5 to 7: farming, cities, and how economies grow. The AP exam in May covers all 7 units, so keep Units 1 to 4 fresh with the Daily 10.';
          return '<div class="card hero"><h2>Welcome to Semester 2 🌱</h2><p class="lead">' + s2 + ' ' + sayBtn(s2) + '</p><div class="actions"><a class="btn primary" href="#u/5">🌾 Start Unit 5</a><a class="btn" href="#exam">🏁 Practice AP exam</a><a class="btn" href="#final/sem1">Review Semester 1</a></div></div>'; }
        var t = 'Your Semester 1 final is ' + SEM1.dates + ': 60 multiple-choice questions in 60 minutes over Units 1 to 4 (only the Unit 4 terms on your study guide). Read the notes, learn your study guide terms, practice, and then take the practice final. Every wrong answer tells you why.';
        return '<div class="card hero"><h2>Get ready for the Semester 1 final 🎓</h2><p class="lead">' + t + ' ' + sayBtn(t) + '</p><div class="actions"><a class="btn primary" href="#final/sem1">📝 Semester 1 practice final</a>' + ((HG.SG || []).length ? '<a class="btn" href="#sg">📋 Final study guide terms</a>' : '') + (HG.nightPage ? '<a class="btn" href="#night">🌙 The night before</a>' : '') + '</div></div>'; })() +
      '<a class="review" href="' + ns[0] + '"><span class="big">' + ns[1] + '</span><span><small>▶ Do this next</small><b>' + esc(ns[2]) + '</b>' + esc(ns[3]) + '</span></a>' +
      ((store.daily || {}).d === today() ? '<div class="card" style="padding:12px 16px">✅ Daily 10 done today. 🔥 ' + streak() + '-day streak. <a href="#daily">Do another</a></div>'
        : '<a class="review" href="#daily" style="background:linear-gradient(135deg,#1f8a5b,#2f8fd6)"><span class="big">📅</span><span><small>' + (streak() ? '🔥 ' + streak() + '-day streak' : 'Start a streak') + '</small><b>Daily 10</b>10 quick questions aimed at your weak spots and saved mistakes.</span></a>') +
      KG.home() +
      (phase() === 'spring' ? '<div class="sem">Semester 2 units</div><div class="utiles">' + tiles2 + '</div><div class="sem">Semester 1 units (review)</div><div class="utiles">' + tiles + '</div>'
        : '<div class="sem">Semester 1 units (on your final)</div><div class="utiles">' + tiles + '</div><div class="sem">Semester 2 units (spring)</div><div class="utiles">' + tiles2 + '</div>') +
      (window.KBWAY && KBWAY.homeLink ? KBWAY.homeLink() : ''));
  }

  /* ---------- visual notes (2026-12-10: lesson cards, key-term cards, tap-to-enlarge diagrams) ---------- */
  function dia(id, cls) { return id ? '<div class="gwrap ' + (cls || '') + '"><button class="zoomable" data-dia="' + esc(id) + '" aria-label="Enlarge: ' + esc(HG.graphNames[id] || id) + '">' + HG.g(id) + '<span class="zbadge">🔍 Tap to enlarge</span></button></div>' : ''; }
  function termOf(x) { var m = /^\s*<b>([^<]{2,70})<\/b>\s*(?:\(([^)]{1,60})\))?\s*[:—–-]?\s*/.exec(x); return m ? { t: m[1], rest: x.slice(m[0].length), alt: m[2] } : null; }
  function boldTerms(list) { var out = []; list.forEach(function (x) { var re = /<b>([^<]{2,40})<\/b>/g, m; while ((m = re.exec(x))) { var t = m[1].replace(/[:.]$/, ''); if (out.indexOf(t) < 0 && !/^(NOT|ONE|ALL|BOTH|LESS|MORE|NO|YES)$/.test(t)) out.push(t); } }); return out; }
  var TOPIC_PICS = ['1.1', '1.2', '1.3', '1.4', '1.5', '1.6', '1.7', '2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '2.8', '2.9', '2.10', '2.11', '2.12', '3.1', '3.2', '3.3', '3.4', '3.5', '3.6', '3.7', '3.8', '4.1', '4.2', '4.3', '4.4', '4.5', '4.6', '4.7', '4.8', '4.9', '4.10', '5.1', '5.2', '5.3', '5.4', '5.5', '5.6', '5.7', '5.8', '5.9', '5.10', '5.11', '5.12', '6.1', '6.2', '6.3', '6.4', '6.5', '6.6', '6.7', '6.8', '6.9', '6.10', '6.11', '7.1', '7.2', '7.4', '7.5', '7.6', '7.7', '7.8'];   // topic pictures in img/t<num>.jpg (2026-12-11)
  /* 2026-12-12: her model pictures inside the lesson (tap to open full size) */
  var MODEL_PICS = {
    '5.6': [['shifting-cultivation', 'Shifting cultivation (slash and burn), an extensive subsistence practice in tropical rain forests: farmers cut and burn a small patch of forest, the ash fertilizes the soil, they grow crops for a few years until the soil wears out, and then they move on and let the forest grow back (fallow).'],
      ['pastoral-nomadism', 'Pastoral nomadism, an extensive subsistence practice in dry grasslands like Central Asia: herders move their animals (sheep, goats, camels) with the seasons between pastures, living in portable homes like the yurt.'],
      ['intensive-subsistence', 'Intensive subsistence farming, as in wet-rice regions of East and Southeast Asia: a lot of labor on small plots, with terraces, irrigation, and flooded paddies, so a family can feed many people from a little land.'],
      ['plantation-agriculture', 'Plantation agriculture: large commercial farms in the tropics that grow one or two export crops, like sugarcane and bananas, and often process them on site. Plantations began under colonialism and depended on enslaved and, later, low-paid labor.'],
      ['mediterranean-agriculture', 'Mediterranean agriculture: in places with dry summers and mild, wet winters (around the Mediterranean Sea, California, Chile, South Africa, Australia), farmers grow olives, grapes, citrus, and vegetables, often on terraced hillsides.'],
      ['mixed-crop-livestock-farming', 'Mixed crop and livestock farming, as in the U.S. Corn Belt and much of Western Europe: farmers grow crops like corn and alfalfa, feed much of the harvest to their own animals, and use the manure to fertilize the fields. Most of the income comes from the animals.'],
      ['dairy-farming', 'Dairy farming, an intensive commercial practice, as in Wisconsin, New York, and the Netherlands: cows are milked in a barn with machines, the milk is kept cold in a tank, and refrigerated or insulated trucks rush it to nearby cities. The area that supplies a city with milk is its milkshed.'],
      ['commercial-grain-farming', 'Commercial grain farming, an extensive practice, as in the U.S. Great Plains, the Canadian Prairies, and Ukraine: huge fields of wheat, big machines like this combine, and very few workers. Grain is stored in bins and elevators until it is sold.'],
      ['livestock-ranching', 'Ranching, an extensive commercial practice on land that is often too dry for crops, as in Texas, Wyoming, the Argentine Pampas, and the Australian Outback: a few cattle graze across a very large area.']],
    '5.7': [['agricultural-mechanization', 'Mechanization: machines do work that once took many people and animals. One driver in a combine can harvest a huge wheat field while a tractor pulls a seed drill. These machines cost a lot, so they pay off best on large farms (economies of scale).']],
    '5.10': [['agricultural-irrigation', 'Irrigation: pumps move stored water to a long sprinkler arm on wheels, so crops can grow in a dry place. The benefit is more food. The costs can include drained rivers and aquifers, and salt left in the soil when the water evaporates (soil salinization).'],
      ['agricultural-deforestation', 'Deforestation for farming: a tropical rain forest (left) is cut down for crop fields (right), leaving stumps and bare soil. Effects include lost biodiversity, more carbon dioxide in the air, and soil erosion.'],
      ['desertification', 'Desertification: productive grassland and cropland in a dry region (left) loses its plants and topsoil until the ground is bare and cracked (right). Causes include overgrazing, overcultivation, cutting trees for fuel, and drought.'],
      ['soil-conservation', 'Soil erosion and soil conservation on the same hill: rows planted straight up and down the slope (left) let rain wash the topsoil away and carve a gully. Contour plowing (right) follows the curve of the hill, and strips of grass slow the water, so the soil stays and the stream runs clear.'],
      ['crop-rotation', 'Crop rotation: farmers change what they plant in each field from season to season, such as corn, then clover, then a cover crop, then wheat. Clover is a legume, so it adds nitrogen back to the soil, and switching crops helps break up pests and diseases.'],
      ['sustainable-irrigation', 'Sustainable irrigation: a tank collects rain from the roof, and drip lines send small amounts of water right to the roots. Straw mulch keeps the soil from drying out. Less water is lost to evaporation than with sprinklers.']],
    '5.11': [['agricultural-biotechnology', 'Agricultural biotechnology: scientists study and change the DNA of crops such as corn and soybeans to add traits, like resisting insects or surviving drought. Supporters point to bigger harvests; critics worry about seed costs, loss of crop variety, and effects on nature.'],
      ['precision-agriculture', 'Precision agriculture: a farmer uses drones, GPS-guided tractors, and soil sensors to see what each part of a field needs. Colors on the map show differences inside one field, so water and fertilizer go only where they are needed.'],
      ['vertical-farming', 'Vertical farming: crops like lettuce and basil grow indoors on stacked shelves under LED lights, with water pumped past their roots. It uses little land and can be close to city customers, but it needs a lot of electricity.']],
    '5.2': [['land-survey-comparison', 'Three land survey systems side by side: township and range (a square grid, as in the U.S. Midwest), metes and bounds (irregular lots traced by landmarks like streams, rocks, and trees, as in the original 13 colonies), and long lots (narrow strips running back from a river, as in French Quebec and Louisiana).'],
      ['township-and-range', 'Township and range: a township is 6 miles by 6 miles, split into 36 sections of 1 square mile (640 acres) each. Sections are numbered back and forth, starting with 1 in the northeast corner. A section can be split into quarter sections of 160 acres, like the southeast quarter of section 27 shown here.'],
      ['metes-and-bounds', 'Metes and bounds: a property line is described by walking from landmark to landmark (a big tree, a rock, a stream) with distances and directions, so lots have irregular shapes.'],
      ['long-lot-survey', 'Long lot survey: each farm is a long, narrow strip that touches the river, so every family gets water and a river landing, with the house near the water and fields and woods stretching back.']],
    '2.10': [['intervening-opportunities', 'Intervening opportunities: a migrant sets out for the big city (dashed line), but jobs and homes in closer towns along the way make many people stop early, so fewer and fewer reach the planned destination.'],
      ['ravenstein-laws', 'Ravenstein’s laws of migration: most migrants move a short distance; long-distance migrants usually go to big cities; many move in steps; most migration is rural to urban; every flow creates a counterflow back; and men and women differ in how far they tend to move.']],
    '1.4': [['distance-decay', 'Distance decay: the farther a place is from the center, the less interaction it has with it. The line drops from the big city to the small town to the farmhouse.'],
      ['time-space-compression', 'Time-space compression: jets, container ships, fast trains, phones, and video calls make faraway places feel closer, because people, goods, and ideas move between them faster.']],
    '6.4': [['central-place-theory', 'Central place theory: one large city (center) is surrounded by more towns and many more villages, each serving a hexagon-shaped market area. Bigger places offer more goods and services and have a larger range and threshold.']],
    '6.5': [['hoyt-sector-model', 'Hoyt sector model: wedges grow outward from the CBD along transportation lines. Industry and low-income housing follow the railroads, and high-income housing grows in its own wedge away from industry.'],
      ['multiple-nuclei-model', 'Harris-Ullman multiple nuclei model: the city has several centers (nodes), such as the CBD, an airport, a university, a shopping mall, and an industrial port, each with its own activities and neighborhoods around it.'],
      ['galactic-city-model', 'Galactic city (peripheral) model: a central city is surrounded by suburbs and a beltway, with edge cities of offices, shopping malls, and industry along the highways.'],
      ['latin-american-city-model', 'Latin American city model (Griffin-Ford): a commercial spine runs out from the CBD with wealthy homes on both sides; neighborhoods get poorer farther out, with squatter settlements (periférico) at the edge.'],
      ['african-city-model', 'African city model (de Blij): many cities have three CBDs: a modern one, a colonial one, and a traditional open-air market. Around them are ethnic and mixed neighborhoods, informal settlements, factories, and new satellite townships.'],
      ['southeast-asian-city-model', 'Southeast Asian city model (McGee): the old colonial port is the focal point, with a government zone, a Western commercial zone, and an "alien" commercial zone such as a Chinatown. Market gardens, squatter areas, new suburbs, and industrial parks surround it.']]
  };
  function modelPics(num) {
    return (MODEL_PICS[num] || []).map(function (m) { return '<figure class="mpic"><a href="img/m-' + m[0] + '.jpg?v=1" target="_blank" rel="noopener"><img src="img/m-' + m[0] + '.jpg?v=1" alt="' + esc(m[1]) + '" loading="lazy"></a><figcaption>' + m[1] + ' ' + sayBtn(m[1]) + '</figcaption></figure>'; }).join('');
  }
  function lessonCard(u, n, i, color) {
    var num = (/^(\d+\.\d+)/.exec(n.h) || [])[1] || '', title = n.h.replace(/^\d+\.\d+\s*/, '');
    var terms = [], ideas = [], teacher = [];
    n.b.forEach(function (x) {
      if (/Your teacher|your teacher’s|your class/i.test(x)) { teacher.push(x); return; }
      var t = termOf(x); if (t && t.rest.length > 8) terms.push(t); else ideas.push(x);
    });
    var read = store.seen['n' + u + ':' + i];
    var pic = TOPIC_PICS.indexOf(num) >= 0 ? 'img/t' + num + '.jpg?v=' + (['2.11', '3.1', '3.5', '5.7', '7.5'].indexOf(num) >= 0 ? 7 : ['2.3', '5.2'].indexOf(num) >= 0 ? 6 : num === '3.4' ? 5 : 4) : '';
    var body = (window.KBWAY ? KBWAY.box(num) : '') + (pic ? '<img class="lpic" src="' + pic + '" alt="" loading="lazy">' : '') + (ideas.length ? '<div class="ideas">' + ideas.map(function (x) { return '<div class="idea">' + x + '</div>'; }).join('') + '</div>' : '') +
      modelPics(num) +
      (n.g ? dia(n.g, 'big') : '') +
      (terms.length ? '<div class="tgrid">' + terms.map(function (t, k) { return '<div class="tcard" style="--uc:' + color + '"><div class="tt">' + t.t + (t.alt ? ' <span class="talt">(' + t.alt + ')</span>' : '') + '</div><div class="tb">' + t.rest + '</div></div>'; }).join('') + '</div>' : '') +
      teacher.map(function (x) { return '<div class="tnote">📚 ' + x + '</div>'; }).join('') +
      '<div class="checkme" data-u="' + u + '" data-t="' + num + '"><button class="btn">🧠 Check yourself: one quick question on ' + num + '</button></div>' +
      '<div class="actions"><button class="btn ghost markread" data-k="n' + u + ':' + i + '">' + (read ? '✅ Read' : '☐ Mark as read') + '</button><a class="btn ghost" href="#quiz/' + u + '/t/' + num + '">❓ 10 questions on ' + num + '</a></div>';
    return '<details class="lesson" id="les-' + i + '" style="--uc:' + color + '"' + (i === 0 ? ' open' : '') + '><summary>' + (pic ? '<img class="lthumb" src="' + pic + '" alt="" loading="lazy">' : '') + '<span class="lnum">' + num + '</span><span class="ltitle">' + esc(title) +
      '<span class="lmeta">' + (terms.length ? terms.length + ' key terms' : n.b.length + ' ideas') + (n.g ? ' · 🗺️ ' + esc(HG.graphNames[n.g] || 'diagram') : '') + '</span></span>' + (read ? '<span class="lread">✅</span>' : '') + '</summary>' +
      '<div class="lbody">' + sayBtn(n.h + '. ' + n.b.join('. '), 'Read it to me') + body + '</div></details>';
  }
  function unitPage(u, sec) {
    var m = UNITS[u], d = U(u);
    if (!has(u)) { page(['#', 'Home'], '<div class="card"><h2>' + m.emoji + ' Unit ' + u + ': ' + m.name + '</h2><p class="lead">This unit is still being written. Check back soon!</p></div>'); return; }
    var hard = d.q.filter(function (x) { return x.lvl === 2; }).length;
    var labs = HG.labOrder.filter(function (id) { return HG.labs[id].unit === u; });
    var gr = Object.keys(HG.graphUnit).filter(function (g) { return HG.graphUnit[g] === u; });
    var ds = HG.drillOrder.filter(function (id) { return HG.drill[id].count(u); });
    var nread = d.notes.filter(function (n, i) { return store.seen['n' + u + ':' + i]; }).length;
    var traps = (d.traps || []).map(function (t) { return '<div class="trapc"><div class="trx">❌ ' + t[0] + '</div><div class="trf">✅ ' + t[1] + '</div>' + sayBtn(t[0] + '. ' + t[1]) + '</div>'; }).join('');
    /* 2026-12-11 unit hub (kit/hub.js): Simulators for class first (labs + models to show), then Learn · Practice · Quiz, each on its own page (#u/3/learn) */
    var hub = { base: '#u/' + u, sections: [
      { key: 'sim', title: 'For class', blurb: 'Put it on the board: class games, labs, and models.',
        items: [].concat([{ href: '#classgames', icon: '👥', name: 'Class games', sub: 'Everyone plays on their own device; the board shows the game' }], labs.map(function (id) { var l = HG.labs[id]; return { href: '#lab/' + id, icon: l.icon, name: esc(l.name), sub: 'Hands-on lab' }; }),
          gr.map(function (g) { return { href: '#graph/' + g, icon: '🗺️', name: esc(HG.graphNames[g] || g), sub: 'Model to show and explain' }; })) },
      { key: 'learn', note: nread + ' of ' + d.notes.length + ' lessons read', done: nread >= d.notes.length,
        items: (HG.SG || []).some(function (x) { return x.u === u; }) ? [{ href: '#sg/' + u, icon: '📋', name: 'Study guide terms', sub: 'Your final’s term list' }] : [],
        html: (gr.length ? '<div class="sem">🗺️ Models</div><div class="mstrip">' + gr.map(function (g) { return '<button class="mthumb zoomable" data-dia="' + g + '">' + HG.g(g) + '<span>' + esc(HG.graphNames[g]) + '</span></button>'; }).join('') + '</div>' : '') +
          '<div class="sem">📖 Lessons</div><div class="tnav">' + d.notes.map(function (n, i) { var num = (/^(\d+\.\d+)/.exec(n.h) || [])[1] || (i + 1); return '<button class="chipbtn' + (store.seen['n' + u + ':' + i] ? ' on' : '') + '" data-go="' + i + '" title="' + esc(n.h) + '">' + num + '</button>'; }).join('') + '</div>' +
          d.notes.map(function (n, i) { return lessonCard(u, n, i, m.color); }).join('') },
      { key: 'practice', done: false,
        items: [].concat([{ href: '#cards/' + u, icon: '🃏', name: 'Flashcards', sub: d.cards.length + ' cards' }], HG.mixCount && HG.mixCount(u) ? [{ href: '#mix/' + u, icon: '🔀', name: 'Don’t mix these up', sub: HG.mixCount(u) + ' sets of look-alikes, plus a 10-question check', best: store.best['mix' + u] }] : [], window.KPRES ? [{ href: '#present/' + u, icon: '🖥️', name: 'Present the cards', sub: 'For class: one big card at a time on the board' }] : [],
          ds.map(function (id) { var dd = HG.drill[id]; return { href: '#drill/' + id + '/' + u, icon: dd.icon, name: esc(dd.name), sub: dd.blurb, best: store.best['d-' + id + u] }; })),
        html: traps ? '<div class="sem">⚠️ Common traps: the mistake and the fix</div><div class="trapgrid">' + traps + '</div>' : '' },
      { key: 'quiz', done: unitBest(u) != null,
        items: [].concat([{ href: '#quiz/' + u, icon: '❓', name: 'Quick quiz', sub: '10 from the whole unit', best: store.best['u' + u] }],
          hard ? [{ href: '#quiz/' + u + '/hard', icon: '🔥', name: 'AP-level challenge', sub: '10 harder questions', best: store.best['u' + u + 'h'] }] : [],
          d.frq && d.frq.length ? [{ href: '#frq/' + u, icon: '✍️', name: 'Free response', sub: d.frq.length + ' AP-style questions' }] : []) },
      { key: 'games', items: arcadeTiles('#arcade/', '/' + u) }      // 2026-12-11 shared Arcade (kit/arcade.js)
    ] };
    hub.sections[0].items.length > 6 && (hub.simCap = 4); if (sec && !KHUB.has(hub, sec)) sec = '';
    page(sec ? ['#u/' + u, 'Unit ' + u] : ['#', 'Home'],
      '<div class="uhero' + (sec ? ' kh-compact' : '') + '" style="--uc:' + m.color + '"><div class="uhe"><img class="uhimg" src="img/u' + u + '.jpg?v=' + (u == 3 ? 2 : 1) + '" alt=""></div><div><div class="uhn">Unit ' + u + ' · ' + m.w + ' of the AP exam</div><h2>' + m.name + '</h2><div class="uhb">' + m.blurb + '</div>' +
      '<div class="pills"><span>📖 ' + d.notes.length + ' topics</span><span>❓ ' + d.q.length + ' questions</span><span>🃏 ' + d.cards.length + ' flashcards</span>' + (gr.length ? '<span>🗺️ ' + gr.length + ' models</span>' : '') + '<span>✅ ' + nread + ' of ' + d.notes.length + ' read</span></div></div></div>' +
      (sec ? KHUB.section(hub, sec) : KHUB.chooser(hub)));
    if (window.KBWAY) KBWAY.wire(app);      // 2026-12-14 There's a musical for that! (kit/broadway.js)
    app.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { var el = document.getElementById('les-' + b.dataset.go); el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    app.querySelectorAll('.markread').forEach(function (b) { b.onclick = function () { var k = b.dataset.k; if (store.seen[k]) delete store.seen[k]; else store.seen[k] = 1; save(); b.textContent = store.seen[k] ? '✅ Read' : '☐ Mark as read'; }; });
    function checkOne(c) {
      var pool = unitItems(+c.dataset.u, function (x) { return x.t === c.dataset.t; }); if (!pool.length) pool = unitItems(+c.dataset.u);
      if (!pool.length) { c.innerHTML = '<div class="small">No questions yet. Check back soon!</div>'; return; }
      var it = pool[Math.floor(Math.random() * pool.length)];
      c.innerHTML = '<div class="card inner"></div>';
      mc(c.firstChild, it, function (ok) {
        if (it.key) { if (ok) delete store.bank[it.key]; else store.bank[it.key] = (store.bank[it.key] || 0) + 1; store.seen[it.key] = 1; save(); }
        var nb = document.createElement('div'); nb.className = 'actions'; nb.innerHTML = '<button class="btn">🧠 Another one</button>'; c.firstChild.appendChild(nb);
        nb.firstChild.onclick = function () { stopTalk(); checkOne(c); };
      });
    }
    app.querySelectorAll('.checkme').forEach(function (c) { c.querySelector('button').onclick = function () { checkOne(c); }; });
  }

  /* ---------- tap any diagram to enlarge: full screen, zoom buttons, pinch or scroll to pan ---------- */
  function openZoom(id) {
    var z = 1, ov = document.createElement('div'); ov.className = 'zoomov';
    ov.innerHTML = '<div class="zbar"><b>' + esc(HG.graphNames[id] || '') + '</b><span><button class="btn" data-z="-1" aria-label="Zoom out">−</button><button class="btn" data-z="1" aria-label="Zoom in">＋</button>' + (HG.graphUnit[id] ? '<a class="btn" href="#graph/' + id + '">How to read it</a>' : '') + '<button class="btn primary" data-x aria-label="Close">✕ Close</button></span></div><div class="zarea"><div class="zin">' + HG.g(id) + '</div></div>';
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    var zin = ov.querySelector('.zin');
    function setZ(v) { z = Math.max(1, Math.min(4, v)); zin.style.width = (z * 100) + '%'; }
    function close() { ov.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); if (e.key === '+' || e.key === '=') setZ(z + 0.5); if (e.key === '-') setZ(z - 0.5); }
    if (innerWidth < 700) setZ(2.5);
    document.addEventListener('keydown', key);
    ov.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { setZ(z + 0.5 * +b.dataset.z); }; });
    ov.querySelector('[data-x]').onclick = close;
    var zl = ov.querySelector('a'); if (zl) zl.onclick = close;   // no “How to read it” link for q- pictures (2026-12-12 fix)
    ov.querySelector('.zarea').onclick = function (e) { if (e.target === this) close(); };
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.zoomable'); if (b && !e.target.closest('.say')) { e.preventDefault(); openZoom(b.dataset.dia); } });

  function quizRoute(u, mode, t) {
    var m = UNITS[u];
    if (mode === 'hard') return runQuiz({ title: 'Unit ' + u + ' AP-level challenge', key: 'u' + u + 'h', back: ['#u/' + u, 'Unit ' + u], remake: function () { return pickN(unitItems(u, function (x) { return x.lvl === 2; }), 10); }, items: pickN(unitItems(u, function (x) { return x.lvl === 2; }), 10) });
    if (mode === 't') return runQuiz({ title: topicName(u, t), key: 'u' + u + 't' + t, back: ['#u/' + u, 'Unit ' + u], remake: function () { return pickN(unitItems(u, function (x) { return x.t === t; }), 10); }, items: pickN(unitItems(u, function (x) { return x.t === t; }), 10) });
    runQuiz({ title: 'Unit ' + u + ': ' + m.name, key: 'u' + u, back: ['#u/' + u, 'Unit ' + u], remake: function () { return pickN(unitItems(u), 10); }, items: pickN(unitItems(u), 10) });
  }

  function finalPage(scope) {
    scope = scope === 'ap' || scope === 'sem2' ? scope : 'sem1';
    var sem = scope === 'sem1', s2 = scope === 'sem2', bkey = scope === 'ap' ? 'final' : scope;
    var lead = s2 ? 'Units 5 to 7 mixed together, with about the same number of questions from each unit. It is for practice: your teacher’s Semester 2 test may be set up differently.' : sem ? 'Built like your class final (' + SEM1.dates + '): multiple choice only, over Units 1–4. Unit 4 includes only what your class has covered (the Unit 4 terms on your study guide). The real test is 60 questions in 60 minutes.'
      : 'All 7 units, weighted the way the AP exam weights them (Unit 1 counts a little less; Units 2–7 count the same). Use this in the spring and for the AP exam in May.';
    page(['#', 'Home'], '<div class="card setup"><h2>' + (s2 ? '🌱 Semester 2 practice test' : '🎓 Practice final') + '</h2>' +
      '<div class="modebar" style="margin-top:10px"><a class="mode' + (sem ? ' on' : '') + '" href="#final/sem1" style="text-decoration:none">📝 Semester 1 final (Units 1–4)</a><a class="mode' + (s2 ? ' on' : '') + '" href="#final/sem2" style="text-decoration:none">🌱 Semester 2 test (Units 5–7)</a><a class="mode' + (scope === 'ap' ? ' on' : '') + '" href="#final/ap" style="text-decoration:none">🏁 Whole AP course (Units 1–7)</a></div>' +
      '<p class="lead">' + lead + ' ' + sayBtn(lead) + '</p>' +
      '<h3>How long?</h3><div class="modebar" id="len"><button class="mode" data-v="20">20 questions</button><button class="mode" data-v="40">40 questions</button><button class="mode on" data-v="60">60 questions' + (s2 ? '' : ' (real length)') + '</button></div>' +
      '<h3>How?</h3><div class="modebar" id="how"><button class="mode on" data-v="learn">Learn mode: see why after each question</button><button class="mode" data-v="test">Test mode: score at the end</button></div>' +
      '<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="tmr"> Use a timer (' + (s2 ? '' : 'real pace: ') + '1 minute per question)</label>' +
      '<div class="actions"><button class="btn primary" id="start">Start →</button></div>' + (store.best[bkey] != null ? '<p class="small">Your best: ' + store.best[bkey] + '%</p>' : '') + '</div>');
    var st = { len: 60, how: 'learn' };
    [['len', 'len'], ['how', 'how']].forEach(function (p) {
      document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (b) { b.onclick = function () { document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); st[p[1]] = p[0] === 'len' ? +b.dataset.v : b.dataset.v; }; });
    });
    document.getElementById('start').onclick = function () {
      var timed = document.getElementById('tmr').checked;
      if (!weighted(1, scope).length) { page(['#final/' + scope, 'Practice final'], '<div class="card">' + CLOSED_MSG + '</div>'); return; }
      runQuiz({ title: (s2 ? 'Semester 2 practice test' : sem ? 'Semester 1 final' : 'AP practice final') + ' (' + st.len + ')', key: bkey, back: ['#final/' + scope, s2 ? 'Semester 2 practice test' : 'Practice final'], test: st.how === 'test', minutes: timed ? st.len : 0, items: weighted(st.len, scope), remake: function () { return weighted(st.len, scope); } });
    };
  }

  /* ---------- the class study guide terms (sg.js: HG.SG) ---------- */
  function sgOpen(x, u) { return u ? x.u === u : unitOpen('u' + x.u); }  // all-units list: skip closed units
  function sgPage(u) {
    var list = (HG.SG || []).filter(function (x) { return sgOpen(x, u); });
    if (!list.length) { page(['#', 'Home'], '<div class="card">' + ((HG.SG || []).length && !u ? CLOSED_MSG : 'The study guide terms are coming soon.') + '</div>'); return; }
    var units = [1, 2, 3, 4].filter(function (k) { return unitOpen('u' + k) && (HG.SG || []).some(function (x) { return x.u === k; }); });
    var intro = 'Every key term from your Semester 1 study guide, the way your teacher asks for it: the definition, an explanation, a real example, and how it relates to another term. Cover the right side and say each part out loud, then check.';
    page(['#', 'Home'], '<div class="card guide"><h2>📋 Final study guide terms</h2><p class="lead">' + intro + ' ' + sayBtn(intro) + '</p>' +
      '<div class="chips"><a class="chipbtn' + (u ? '' : ' on') + '" href="#sg">All units</a>' + units.map(function (k) { return '<a class="chipbtn' + (u === k ? ' on' : '') + '" href="#sg/' + k + '">Unit ' + k + '</a>'; }).join('') + '</div>' +
      '<div class="actions"><a class="btn primary" href="#sgquiz/' + (u || 0) + '">❓ Quiz me on these terms</a><a class="btn" href="#sgcards/' + (u || 0) + '">🃏 Flashcards</a><button class="btn noprint" onclick="print()">🖨️ Print</button></div>' +
      list.map(function (x, i) {
        var prev = i ? list[i - 1].u : 0;
        return (x.u !== prev ? '<h3 class="gh" style="color:' + UNITS[x.u].color + '">' + UNITS[x.u].emoji + ' Unit ' + x.u + ': ' + UNITS[x.u].name + '</h3>' : '') +
          '<details class="nsec"><summary>' + esc(x.term) + '</summary><div class="nbody">' + sayBtn(x.term + '. ' + x.def + ' ' + x.expl + ' Example: ' + x.ex + ' Relate: ' + x.relate, 'Read it to me') +
          '<table class="sheet gtab"><tr><th>Definition</th><td>' + x.def + '</td></tr><tr><th>Explanation</th><td>' + x.expl + '</td></tr><tr><th>Example</th><td>' + x.ex + '</td></tr><tr><th>Relate</th><td>' + x.relate + '</td></tr></table></div></details>';
      }).join('') + '</div>');
  }
  function sgItems(u, n) {
    var list = (HG.SG || []).filter(function (x) { return sgOpen(x, u) && !qo(x.term); });
    return shuffle(list).slice(0, n).map(function (x) {
      var pool = shuffle((HG.SG || []).filter(function (y) { return y !== x && y.u === x.u && y.term !== x.term; })).slice(0, 3);
      var askEx = Math.random() < 0.4;
      return { u: x.u, hid: x.term, q: askEx ? 'Which study guide term does this example show?<br><i>' + x.ex + '</i>' : 'Which study guide term matches this definition?<br><i>' + x.def + '</i>',
        ch: [{ t: esc(x.term), ok: true, why: x.def }].concat(pool.map(function (y) { return { t: esc(y.term), ok: false, why: '<b>' + esc(y.term) + '</b> means: ' + y.def }; })) };
    });
  }
  function sgCards(u) {
    var list = shuffle((HG.SG || []).filter(function (x) { return sgOpen(x, u) && !qo(x.term); }));
    var i = 0, flipped = false, back = ['#sg' + (u ? '/' + u : ''), 'Study guide terms'];
    if (!list.length) { page(back, '<div class="card">' + CLOSED_MSG + '</div>'); return; }
    function show() {
      if (i >= list.length) { page(back, '<div class="card score"><div class="big">🃏</div><h2>Deck done!</h2><div class="actions" style="justify-content:center"><a class="btn primary" href="#sgcards/' + (u || 0) + '/' + Date.now() + '">Shuffle and go again</a><a class="btn" href="' + back[0] + '">Back</a></div></div>'); return; }
      var x = list[i], b = '<b>Definition:</b> ' + x.def + '<br><b>Example:</b> ' + x.ex + '<br><b>Relate:</b> ' + x.relate;
      page(back, '<div class="card"><div class="qtop"><span>Study guide flashcards</span><span>' + (i + 1) + ' / ' + list.length + '</span></div><div class="bar"><i style="width:' + (i / list.length * 100) + '%"></i></div>' +
        '<button class="flash' + (flipped ? ' flipped' : '') + '" id="fc"><span class="small">' + (flipped ? 'Unit ' + x.u : 'Unit ' + x.u + ' · say the definition, an example, and a related term, then tap') + '</span><span class="ftxt">' + (flipped ? b : esc(x.term)) + '</span></button>' +
        '<div class="actions" style="justify-content:center">' + sayBtn(flipped ? b : x.term) + qb(x.term, 'Unit ' + x.u + ' study guide term') + (flipped ? '<button class="btn" id="again">🔁 Study again</button><button class="btn primary" id="got">✅ Got it</button>' : '<button class="btn primary" id="flip">Flip</button>') + '</div></div>');
      document.getElementById('fc').onclick = function () { flipped = !flipped; show(); };
      var f = document.getElementById('flip'); if (f) f.onclick = function () { flipped = true; show(); };
      var a = document.getElementById('again'); if (a) a.onclick = function () { list.push(x); i++; flipped = false; show(); };
      var g = document.getElementById('got'); if (g) g.onclick = function () { i++; flipped = false; show(); };
    }
    show();
  }

  function reviewPage() {
    var keys = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); });
    if (!keys.length) { page(['#', 'Home'], '<div class="card"><h2>🔁 Review my mistakes</h2><p class="lead">Nothing here yet. When you miss a question anywhere on the site, it lands here. Get it right once and it leaves.</p></div>'); return; }
    var items = keys.map(function (k) { var p = k.split(':'); return unitOpen('u' + p[0]) ? item(+p[0], +p[1]) : null; }).filter(Boolean);  // saved mistakes from closed units are kept, just skipped
    if (!items.length) { page(['#', 'Home'], '<div class="card"><h2>🔁 Review my mistakes</h2><p class="lead">Nothing to review right now. The questions you missed are in parts your teacher has closed for now. Keep practicing, and new mistakes will show up here.</p><div class="actions"><a class="btn primary" href="#daily">Try the Daily 10</a></div></div>'); return; }
    runQuiz({ title: 'Review my mistakes', back: ['#', 'Home'], items: pickN(items, 10), remake: function () { return pickN(Object.keys(store.bank).map(function (k) { var p = k.split(':'); return unitOpen('u' + p[0]) ? item(+p[0], +p[1]) : null; }).filter(Boolean), 10); } });
  }

  /* ---------- flashcards ---------- */
  function cardsPage(which) {
    var list = [];
    (which === 'all' ? ALL.filter(function (u) { return unitOpen('u' + u) && unitOpen('u' + u + '.cards'); }) : [+which]).forEach(function (u) { U(u).cards.forEach(function (c, i) { if (!qo(c[0])) list.push({ u: u, k: u + ':' + i, f: c[0], b: c[1] }); }); });
    var back = which === 'all' ? ['#', 'Home'] : ['#u/' + which, 'Unit ' + which];
    var deck = shuffle(list.filter(function (c) { return !store.cards[c.k]; }));
    if (!list.length) { page(back, '<div class="card">' + (which === 'all' && window.ASLF ? CLOSED_MSG : 'No cards yet.') + '</div>'); return; }
    var i = 0, flipped = false;
    function show() {
      if (i >= deck.length) {
        page(back, '<div class="card score"><div class="big">🃏</div><h2>Deck done!</h2><p>' + Object.keys(store.cards).filter(function (k) { return list.some(function (c) { return c.k === k; }); }).length + ' of ' + list.length + ' cards marked “Got it.”</p><div class="actions" style="justify-content:center"><button class="btn primary" id="rs">Start over with all cards</button><a class="btn" href="' + back[0] + '">Back</a></div></div>');
        document.getElementById('rs').onclick = function () { list.forEach(function (c) { delete store.cards[c.k]; }); save(); cardsPage(which); };
        return;
      }
      var c = deck[i];
      page(back, '<div class="card"><div class="qtop"><span>Flashcards' + (which === 'all' ? '' : ': Unit ' + which) + '</span><span>' + (i + 1) + ' / ' + deck.length + '</span></div><div class="bar"><i style="width:' + (i / deck.length * 100) + '%"></i></div>' +
        '<button class="flash' + (flipped ? ' flipped' : '') + '" id="fc"><span class="small">' + (flipped ? 'Answer' : 'Unit ' + c.u + ' · tap to flip') + '</span><span class="ftxt">' + (flipped ? c.b : c.f) + '</span></button>' +
        '<div class="actions" style="justify-content:center">' + sayBtn(flipped ? c.b : c.f) + qb(c.f, 'Unit ' + c.u + ' flashcard') + (flipped ? '<button class="btn" id="again">🔁 Study again</button><button class="btn primary" id="got">✅ Got it</button>' : '<button class="btn primary" id="flip">Flip</button>') + '</div></div>');
      document.getElementById('fc').onclick = function () { flipped = !flipped; show(); };
      var f = document.getElementById('flip'); if (f) f.onclick = function () { flipped = true; show(); };
      var a = document.getElementById('again'); if (a) a.onclick = function () { deck.push(c); i++; flipped = false; show(); };
      var g = document.getElementById('got'); if (g) g.onclick = function () { store.cards[c.k] = 1; save(); i++; flipped = false; show(); };
    }
    if (!deck.length) { i = 0; deck = []; }
    show();
  }

  /* ---------- free response ---------- */
  function frqList(only) {
    var out = '';
    ALL.forEach(function (u) {
      if (only && u !== only) return;
      if (!only && !(unitOpen('u' + u) && unitOpen('u' + u + '.frq'))) return;
      var f = U(u).frq || []; if (!f.length) return;
      out += '<div class="card"><h3 class="ch">' + UNITS[u].emoji + ' Unit ' + u + ': ' + UNITS[u].name + '</h3>' + f.map(function (x, i) {
        var s = store.frq[u + ':' + i];
        return '<a class="act" href="#frq/' + u + '/' + i + '"><span class="ai">✍️</span><span><div class="an">' + esc(x.title) + '</div><div class="ap">' + x.parts.length + ' parts</div></span>' + (s ? '<span class="lt">' + s[0] + '/' + s[1] + '</span>' : '') + '</a>';
      }).join('') + '</div>';
    });
    var intro = 'The AP exam has 3 free-response questions in 75 minutes, each worth 7 points (parts A through G). Question 1 has no stimulus, question 2 has one (a map, chart, or picture), and question 3 has two. Graders give a point for each part you answer correctly, using the task verb: identify, describe, explain, or compare. Type your answer to each part (or write it on paper), then check it against the model answer and tick the scoring checklist: you earn the point only when every box is ticked.';
    page(only ? ['#u/' + only, 'Unit ' + only] : ['#', 'Home'], '<div class="card"><h2>✍️ Free-response practice</h2><p class="lead">' + intro + ' ' + sayBtn(intro) + '</p>' +
      HG.frqKit.VERBS + '<p class="small">Your class FRQs start with 4 parts (A–D) and build to 7 (A–G). Each question here lets you practice just parts A–D, A–E, or A–F, and shows what your score would post as out of 30.</p></div>' + (out || '<div class="card">Coming soon.</div>'));  }
  function frqPage(u, i, n) { return HG.frqPractice(u, i, n); }   // 2026-12-12: type, check, and score each part with a checklist (exam.js)

  /* ---------- graphs ---------- */
  function graphsPage() {
    var out = '';
    ALL.filter(function (u) { return unitOpen('u' + u); }).forEach(function (u) {
      var gs = Object.keys(HG.graphUnit).filter(function (g) { return HG.graphUnit[g] === u; });
      out += '<div class="sem">' + UNITS[u].emoji + ' Unit ' + u + ': ' + UNITS[u].name + '</div><div class="gal">' + gs.map(function (g) { return '<a href="#graph/' + g + '">' + HG.g(g) + HG.graphNames[g] + '</a>'; }).join('') + '</div>';
    });
    page(['#', 'Home'], '<div class="card"><h2>🗺️ Models and diagrams</h2><p class="lead">AP questions use these models all the time: on maps, charts, and in the free-response section. Tap one for tips on how to read it. ' + sayBtn('AP questions use these models all the time: on maps, charts, and in the free-response section. Tap one for tips on how to read it.') + '</p></div>' + out);
  }
  function graphPage(id) {
    var tips = HG.graphTips[id] || [], u = HG.graphUnit[id];
    page(['#graphs', 'All models'], '<div class="card"><h2>' + esc(HG.graphNames[id] || id) + '</h2><div class="small">Unit ' + u + '</div>' + dia(id, 'wide') + '<h3>How to read it</h3><ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' + sayBtn((HG.graphNames[id] || '') + '. ' + tips.join(' '), 'Read it to me') +
      '<p class="small">Practice: cover the screen, sketch it on paper with every label, then compare.</p><div class="actions"><a class="btn" href="#u/' + u + '">Unit ' + u + '</a></div></div>');
  }

  /* Teacher Portal (2026-12-11): a closed unit's part of the cheat sheet is left out for students; teachers see it tagged */
  function sheetUnit(s) { var m = /Unit (\d+)/.exec(s[0]); return m ? 'u' + m[1] : ''; }
  function sheetOpen(s) { var id = sheetUnit(s); return !id || !window.ASLF || window.ASLF.show(id); }
  function sheetMark(s) { var id = sheetUnit(s); return id && window.ASLF && window.ASLF.mark ? window.ASLF.mark(id) : ''; }
  function sheetPage() {
    page(['#', 'Home'], '<div class="card"><div class="actions noprint" style="margin-top:0"><button class="btn primary" onclick="print()">🖨️ Print</button></div><h2>📄 AP Human Geography cheat sheet</h2><p class="lead">Every key term, model, and formula in one place. (You can’t bring it to the test, but writing it out from memory is great practice.)</p>' +
      HG.sheet.filter(sheetOpen).map(function (s) { return '<div class="sheeth">' + s[0] + sheetMark(s) + '</div><table class="sheet">' + s[1].map(function (r) { return '<tr><th style="width:30%">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; }).join('') + '</div>');
  }

  function progressPage() {
    var rows = ALL.map(function (u) {
      var m = UNITS[u], all = U(u).q.length, seen = 0, missed = 0;
      for (var k in store.seen) if (k.split(':')[0] == u) seen++;
      for (var k2 in store.bank) if (k2.split(':')[0] == u) missed++;
      var b = unitBest(u);
      return '<div class="prow"><span>' + m.emoji + ' Unit ' + u + ': ' + m.name + '</span><span>' + (b != null ? 'Best ' + b + '%' : '—') + '</span></div><div class="pbar" style="--uc:' + m.color + '"><i style="width:' + (b || 0) + '%"></i></div>' +
        '<div class="small" style="margin:-6px 0 12px">' + seen + ' of ' + all + ' questions seen · ' + missed + ' saved to review</div>';
    }).join('');
    var labs = HG.labOrder.filter(function (id) { return store.tally['lab-' + id]; }).map(function (id) { var t = store.tally['lab-' + id]; return '<li>' + HG.labs[id].icon + ' ' + HG.labs[id].name + ': ' + t[0] + ' of ' + t[1] + ' right</li>'; }).join('');
    var frqs = Object.keys(store.frq).length;
    page(['#', 'Home'], '<div class="card"><h2>📊 My progress</h2>' + rows + '<h3>Practice final</h3><p>Semester 1 (Units 1–4): ' + (store.best.sem1 != null ? 'best ' + store.best.sem1 + '%' : 'not taken yet') + '. Semester 2 (Units 5–7): ' + (store.best.sem2 != null ? 'best ' + store.best.sem2 + '%' : 'not taken yet') + '. Whole AP course: ' + (store.best.final != null ? 'best ' + store.best.final + '%' : 'not taken yet') + '.</p><h3>Daily 10</h3><p>' + (store.best.daily != null ? 'Best: ' + store.best.daily + '%. Longest streak: ' + ((store.daily || {}).best || 0) + ' days.' : 'Not tried yet.') + '</p>' + (HG.drillOrder.length ? '<h3>Drills</h3><ul>' + HG.drillOrder.map(function (id) { var d = HG.drill[id]; return '<li>' + d.icon + ' ' + esc(d.name) + ': ' + (store.best['d-' + id] != null ? 'best ' + store.best['d-' + id] + '% (all units)' : 'not tried yet') + '</li>'; }).join('') + '</ul>' : '') + '<h3>Free-response</h3><p>' + frqs + ' question' + (frqs === 1 ? '' : 's') + ' practiced.</p>' + (labs ? '<h3>Lab challenges</h3><ul>' + labs + '</ul>' : '') +
      '<div class="actions"><button class="btn ghost" id="wipe">Start fresh (erase my progress)</button></div></div>');
    document.getElementById('wipe').onclick = function () { if (confirm('Erase all your scores and saved mistakes on this device?')) { store = { best: {}, bank: {}, cards: {}, frq: {}, tally: {}, seen: {}, daily: {} }; save(); progressPage(); } };
  }

  function labPage(id) {
    var l = HG.labs[id]; if (!l) return home();
    page(['#u/' + l.unit, 'Unit ' + l.unit], '<div class="ptitle"><h2>' + l.icon + ' ' + l.name + '</h2><div class="lead">' + l.blurb + ' ' + sayBtn(l.name + '. ' + l.blurb) + '</div></div><div class="card" id="lab"></div>');
    l.render(document.getElementById('lab'));
  }

  /* ---------- drills and Daily 10 ---------- */
  function drillRoute(id, u) {
    var d = HG.drill[id]; if (!d) return home();
    var make = function () { return d.make(u || 0, 10); };
    if (!u && window.ASLF && !ALL.some(function (k) { return unitOpen('u' + k) && d.count(k); })) return page(['#drills', 'Drills'], '<div class="card">' + CLOSED_MSG + '</div>');
    runQuiz({ title: d.name + (u ? ': Unit ' + u : ': all units'), key: 'd-' + id + (u || ''), back: u ? ['#u/' + u, 'Unit ' + u] : ['#drills', 'Drills'], items: make(), remake: make });
  }
  function drillsPage() {
    page(['#', 'Home'], '<div class="card"><h2>⚡ Drills</h2><p class="lead">Quick rounds of 10 that train one skill at a time: sorting examples, putting steps in order, the population math, picking the right model, and building explanations. ' + sayBtn('Quick rounds of 10 that train one skill at a time.') + '</p>' +
      HG.drillOrder.map(function (id) { var d = HG.drill[id]; return '<a class="act" href="#drill/' + id + '"><span class="ai">' + d.icon + '</span><span><div class="an">' + esc(d.name) + '</div><div class="ap">' + d.blurb + '</div></span>' + (store.best['d-' + id] != null ? '<span class="lt">Best ' + store.best['d-' + id] + '%</span>' : '') + '</a>'; }).join('') + '</div>');
  }
  function labsPage() {
    page(['#', 'Home'], '<div class="card"><h2>🧪 Labs</h2><p class="lead">Hands-on models: move the sliders, drag things around, and watch what changes. Each lab ends with a challenge. ' + sayBtn('Hands-on models: move the sliders, drag things around, and watch what changes. Each lab ends with a challenge.') + '</p>' +
      HG.labOrder.map(function (id) { var l = HG.labs[id]; var t = store.tally['lab-' + id]; return '<a class="act" href="#lab/' + id + '"><span class="ai">' + l.icon + '</span><span><div class="an">' + esc(l.name) + ' <span class="small">· Unit ' + l.unit + '</span></div><div class="ap">' + l.blurb + '</div></span>' + (t ? '<span class="lt">' + t[0] + '/' + t[1] + '</span>' : '') + '</a>'; }).join('') + '</div>');
  }
  function dstr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function today() { return dstr(new Date()); }
  function yesterday() { return dstr(new Date(Date.now() - 864e5)); }
  function streak() { var dl = store.daily || {}; return dl.d === today() || dl.d === yesterday() ? dl.streak || 0 : 0; }
  /* Units 1-4 until the final; from Dec 19 on, also each of Units 5-7 once the student has tried something in it (2026-12-16) */
  function dailyUnits() {
    return SEM1.units.concat(phase() === 'spring' ? SEM2.units.filter(function (u) { var re = new RegExp('^u' + u), b = new RegExp('^' + u + ':'); return Object.keys(store.best).some(function (k) { return re.test(k); }) || Object.keys(store.bank).some(function (k) { return b.test(k); }); }) : []).filter(ready);
  }
  function dailyItems() {
    // saved mistakes first, then weak units, then a little of everything; plus 2 drill items
    var out = [], bank = shuffle(Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); })).slice(0, 4).map(function (k) { var p = k.split(':'); return item(+p[0], +p[1]); }).filter(Boolean);
    out = out.concat(bank);
    var dus = dailyUnits(), weak = dus.slice().sort(function (a, b) { return (unitBest(a) == null ? -1 : unitBest(a)) - (unitBest(b) == null ? -1 : unitBest(b)); }).slice(0, 3), cur = dus[dus.length - 1];
    if (cur > 4) weak = [cur].concat(weak.filter(function (u) { return u !== cur; }).slice(0, 2));      // spring: always include the newest unit they have started
    var have = {}; out.forEach(function (x) { have[x.key] = 1; });
    var pool = shuffle([].concat.apply([], weak.map(function (u) { return unitItems(u); })).concat(shuffle([].concat.apply([], dus.map(function (u) { return unitItems(u, function (x) { return inScope(u, x, 'sem1'); }); }))).slice(0, 20)));
    shuffle(pool.filter(function (x) { return x.s; })).slice(0, 2).forEach(function (x) { if (out.length < 8 && !have[x.key]) { have[x.key] = 1; out.push(x); } });      // 2 picture questions (2026-12-12)
    pool.forEach(function (x) { if (out.length < 8 && !have[x.key]) { have[x.key] = 1; out.push(x); } });
    var ds = HG.drillOrder.filter(function (id) { return !HG.drill[id].noDaily; });
    shuffle(ds).slice(0, 2).forEach(function (id) { var us = dus.filter(function (k) { return HG.drill[id].count(k); }); if (!us.length) return; var m = HG.drill[id].make(us[Math.floor(Math.random() * us.length)], 1); if (m && m[0]) out.push(m[0]); });
    var wg = HG.wrDaily ? HG.wrDaily(dus) : null;      // one Grade It item (2026-12-12)
    out = shuffle(out); if (wg) { out = out.slice(0, 9); out.push(wg); }
    return shuffle(out).slice(0, 10);
  }
  function dailyPage() {
    if (window.ASLF && !dailyUnits().length) return page(['#', 'Home'], '<div class="card">' + CLOSED_MSG + '</div>');
    runQuiz({ title: 'Daily 10', key: 'daily', back: ['#', 'Home'], items: dailyItems(), remake: dailyItems, onFinish: function () {
      var dl = store.daily || {}, t = today();
      if (dl.d !== t) { dl.streak = dl.d === yesterday() ? (dl.streak || 0) + 1 : 1; dl.d = t; dl.best = Math.max(dl.best || 0, dl.streak); store.daily = dl; save(); }
    } });
  }

  /* ---------- 2026-12-11 shared study tools (kit/arcade.js, kit/present.js, kit/printtest.js): this site's questions and cards in the kit's common format.
     Closed units and hidden questions stay out (ready, unitItems); the Teacher Portal's arcade / present / printtest switches guard the routes. ---------- */
  function kItem(it) { return { q: it.q, c: it.ch.map(function (c) { return c.t; }), a: 0, whys: it.ch.map(function (c) { return c.why; }), pic: it.s && HG.g ? HG.g(it.s) : '' }; }      // right answer first here; the kit shuffles
  function arcadeTiles(pre, post) { return window.KARC ? [{ href: pre + 'drag' + post, icon: KARC.tile('map', 'drag').icon, name: KARC.tile('map', 'drag').name, sub: KARC.tile('map', 'drag').sub }, { href: pre + 'cones' + post, icon: KARC.tile('map', 'cones').icon, name: KARC.tile('map', 'cones').name, sub: KARC.tile('map', 'cones').sub }] : []; }
  function kitTool(p) {
    var u = +p[p[0] === 'arcade' ? 2 : 1] || 0, units = ALL.filter(ready), back = u ? ['#u/' + u, 'Unit ' + u] : ['#', 'Home'], F = window.ASLF;
    if (u && units.indexOf(u) < 0) return page(['#', 'Home'], '<div class="card">That unit isn’t open yet.</div>');
    page(null, '<div id="kit-tool"></div>'); var el = document.getElementById('kit-tool');
    if (p[0] === 'arcade' && window.KARC) return KARC.mount(el, { theme: 'map', game: p[1], title: u ? 'Unit ' + u + ': ' + UNITS[u].name : 'Every open unit', back: back, readAloud: true, other: '#arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (u ? '/' + u : ''),
      items: [].concat.apply([], (u ? [u] : units).map(function (n) { return unitItems(n); })).map(kItem) });
    if (p[0] === 'present' && window.KPRES && u) return F && F.hit && !(F.teacher && !F.preview) && F.hit('#cards/' + u) ? page(back, '<div class="card">Your teacher hasn’t opened these flashcards yet.</div>') :
      KPRES.mount(el, { title: 'Unit ' + u + ' flashcards', back: back, readAloud: true, labels: ['Term', 'Definition'], cards: U(u).cards.filter(function (c) { return !qo(c[0]); }) });
    if (p[0] === 'printtest' && window.KPRINT) return KPRINT.mount(el, { title: 'AP Human Geography practice test', back: ['#', 'Home'], units: units.map(function (n) { return { id: n, name: 'Unit ' + n + ': ' + UNITS[n].name, items: unitItems(n).map(kItem) }; }) });
    page(['#', 'Home'], '<div class="card">This tool could not load. Check the internet and try again.</div>');
  }
  /* 👥 Class games + 🎮 solo games (2026-12-11): the shared pack ../kit/classpack.js (5 games on this site's questions), loaded the first time.
     #classgames = the projector, #join = students join with a code, #solo = play alone. Teacher Portal ids: classgames, sologames. */
  function gamesCard() { return '<div class="sem">Games</div><div class="card"><p class="small" style="margin-top:0">Play solo any time, at your own pace. Or play together in class: your teacher puts a game on the board, and you join with a code.</p><div class="actions" style="margin-top:0"><a class="btn primary" href="#join">🙋 Join a class game</a><a class="btn" href="#solo">🎮 Play solo</a><a class="btn ghost" href="#classgames">📽️ Run a class game (teachers)</a></div></div>'; }
  function classPack(mode) {
    var cfg = { site: 'aphg', name: 'AP Human Geography', url: 'asl.cool/aphg',
      units: ALL.filter(function (u) { return has(u) && unitOpen('u' + u); }).map(function (u) { return { id: String(u), name: 'Unit ' + u + ': ' + UNITS[u].name }; }),
      bank: function (ids) { var out = []; ids.forEach(function (u) { U(+u).q.forEach(function (x) { if (x.c && x.c.length >= 4) out.push({ q: x.q, c: x.c, a: 0, w: x.w, unit: u, fig: x.s ? dia(x.s) : '' }); }); }); return out; } };
    if (window.CLASSPACK) return CLASSPACK.open(app, mode, cfg);
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = '../kit/classpack.js?v=2';
    sc.onload = function () { CLASSPACK.open(app, mode, cfg); }; sc.onerror = function () { app.innerHTML = '<div class="card">The games could not load. Check the internet and try again. <a href="#">Home</a></div>'; };
    document.body.appendChild(sc);
  }
  function route() {
    stopTalk(); clearInterval(timerId);
    var h = location.hash.replace(/^#\/?/, ''), p = h.split('/');
    try {
      if (!h) return home();
      if (p[0] === 'g') return groupPage(p[1]);
      if (p[0] === 'go') return home(p.slice(1));
      if (p[0] === 'all') return homeAll();
      if (p[0] === 'classgames' || p[0] === 'solo' || /^join/.test(p[0])) return classPack(p[0] === 'classgames' ? 'host' : p[0] === 'solo' ? 'solo' : 'join');
      if (p[0] === 'u') return unitPage(+p[1], p[2] || '');
      if (p[0] === 'arcade' || p[0] === 'present' || p[0] === 'printtest') return kitTool(p);
      if (p[0] === 'quiz') return quizRoute(+p[1], p[2], p[3]);
      if (p[0] === 'final') return finalPage(p[1]);
      if (p[0] === 'exam') return HG.examPage();
      if (p[0] === 'night' && HG.nightPage) return HG.nightPage();
      if (p[0] === 'mix' && HG.mixRoute) return HG.mixRoute(+p[1] || 0);      // 2026-12-15 Don't mix these up (mixups.js)
      if (p[0] === 'write' || p[0] === 'dbq') return HG.writeRoute(p);
      if (/^v(list|cards|match|quiz|link)$/.test(p[0])) return HG.vocabRoute(p);   // 2026-12-12 class vocabulary lists (vocabpage.js)
      if (p[0] === 'espen' || p[0] === 'context') return HG.espenRoute(p);   // 2026-12-12 writing practice (writing.js)
      if (p[0] === 'sg') return sgPage(p[1] ? +p[1] : 0);
      if (p[0] === 'sgquiz') { var su = +p[1] || 0; return runQuiz({ title: 'Study guide terms' + (su ? ': Unit ' + su : ''), key: 'sg' + su, back: ['#sg' + (su ? '/' + su : ''), 'Study guide terms'], items: sgItems(su, 10), remake: function () { return sgItems(su, 10); } }); }
      if (p[0] === 'sgcards') return sgCards(+p[1] || 0);
      if (p[0] === 'review') return reviewPage();
      if (p[0] === 'cards') return cardsPage(p[1] || 'all');
      if (p[0] === 'frq') return p.length >= 3 ? frqPage(+p[1], +p[2], p[3]) : frqList(p[1] ? +p[1] : 0);
      if (p[0] === 'graphs') return graphsPage();
      if (p[0] === 'graph') return graphPage(p[1]);
      if (p[0] === 'sheet') return sheetPage();
      if (p[0] === 'progress') return progressPage();
      if (p[0] === 'lab') return labPage(p[1]);
      if (p[0] === 'labs') return labsPage();
      if (p[0] === 'drills') return drillsPage();
      if (p[0] === 'drill') return drillRoute(p[1], p[2] ? +p[2] : 0);
      if (p[0] === 'daily') return dailyPage();
      home();
    } catch (e) { console.error(e); page(['#', 'Home'], '<div class="card">Something went wrong on this page. <a href="#">Go home</a></div>'); }
  }
  HG.core = { page: page, dia: dia, esc: esc, sayBtn: sayBtn, stopTalk: stopTalk, shuffle: shuffle, store: function () { return store; }, save: save, U: U, UNITS: UNITS, ready: ready, unitOpen: unitOpen, weighted: weighted, runQuiz: runQuiz, item: item, confetti: confetti, CLOSED_MSG: CLOSED_MSG };   // for exam.js
  /* ---------- groups (kit/groups.js, 2026-12-15): the course home asks "What do you want to do?" with Learn / Practice / Simulators / Games / Quiz ---------- */
  function kgActs() {
    var L = [], seen = {};
    function add(g, u, href, t, d) { var k = g + '|' + u + '|' + href; if (seen[k]) return; seen[k] = 1; L.push({ g: g, u: u, href: href, t: t, d: d || '' }); }
    function txt(x) { return String(x || '').replace(/<[^>]*>/g, ''); }
    ALL.filter(ready).forEach(function (n) {
      var m = UNITS[n], d = U(n), labs = HG.labOrder.filter(function (id) { return HG.labs[id].unit === n; }), gr = Object.keys(HG.graphUnit).filter(function (g) { return HG.graphUnit[g] === n; });
      add('learn', n, '#u/' + n, 'Unit ' + n + ' overview: ' + m.name, 'Every part of the unit in one place.');
      add('learn', n, '#u/' + n + '/learn', 'Unit ' + n + ' lessons', d.notes.length + ' lessons with key terms and models.');
      if ((HG.SG || []).some(function (x) { return x.u === n; })) add('learn', n, '#sg/' + n, 'Study guide terms: Unit ' + n, 'Your final’s term list.');
      if (HG.VDEF && HG.VDEF.u[n]) add('learn', n, '#vlist/' + n, 'Class vocabulary list: Unit ' + n, 'Every term on your class list.');
      add('practice', n, '#cards/' + n, 'Flashcards: Unit ' + n, d.cards.length + ' cards.');
      if (HG.mixCount && HG.mixCount(n)) add('practice', n, '#mix/' + n, 'Don’t mix these up: Unit ' + n, HG.mixCount(n) + ' sets of look-alikes, plus a 10-question check.');
      if (window.KPRES) add('practice', n, '#present/' + n, 'Present the cards: Unit ' + n, 'For class: one big card at a time.');
      HG.drillOrder.filter(function (id) { return HG.drill[id].count(n); }).forEach(function (id) { add('practice', n, '#drill/' + id + '/' + n, txt(HG.drill[id].name), HG.drill[id].blurb); });
      if (d.frq && d.frq.length) add('practice', n, '#frq/' + n, 'Free response: Unit ' + n, d.frq.length + ' AP-style questions.');
      add('tests', n, '#quiz/' + n, 'Quick quiz: Unit ' + n, '10 from the whole unit.');
      if (d.q.some(function (x) { return x.lvl === 2; })) add('tests', n, '#quiz/' + n + '/hard', 'AP-level challenge: Unit ' + n, '10 harder questions.');
      labs.forEach(function (id) { add('labs', n, '#lab/' + id, txt(HG.labs[id].name), 'Hands-on lab.'); });
      gr.forEach(function (g) { add('labs', n, '#graph/' + g, txt(HG.graphNames[g] || g), 'Model to show and explain.'); });
      arcadeTiles('#arcade/', '/' + n).forEach(function (t) { add('games', n, t.href, txt(t.name), t.sub); });
    });
    HG.labOrder.forEach(function (id) { if (!ready(HG.labs[id].unit)) add('labs', 0, '#lab/' + id, txt(HG.labs[id].name), 'Hands-on lab.'); });
    if ((HG.SG || []).length) add('learn', 0, '#sg', 'Study guide terms', 'Your final’s term list.');
    add('learn', 0, '#vlist/1', 'Class vocabulary lists', 'Every term on your class list.');
    add('learn', 0, '#sheet', 'Cheat sheet', 'The key facts on one page.');
    if (HG.nightPage) add('learn', 0, '#night', 'The night before', 'A calm last look before the test.');
    add('practice', 0, '#daily', 'Daily 10', '10 quick questions aimed at your weak spots.');
    if (HG.drillOrder.length) add('practice', 0, '#drills', 'Drills', 'Quick rounds that train one skill at a time.');
    add('practice', 0, '#write', 'FRQ and DBQ practice', 'Build your writing step by step.');
    add('practice', 0, '#frq', 'Free-response practice', 'AP-style questions.');
    add('practice', 0, '#cards/all', 'All flashcards', 'Every deck.');
    if (HG.mixRoute) add('practice', 0, '#mix', 'Don’t mix these up', 'Look-alike ideas side by side, plus a 10-question check.');
    add('practice', 0, '#review', 'Review my mistakes', 'Questions you missed wait here.');
    add('practice', 0, '#progress', 'My progress', 'See what you have tried.');
    add('tests', 0, '#final/sem1', 'Practice final', 'Semester 1 practice final.');
    if (SEM2.units.some(ready)) add('tests', 0, '#final/sem2', 'Semester 2 practice test', 'Units 5 to 7 mixed together.');
    add('tests', 0, '#exam', 'Practice AP exam', 'A full-length practice exam.');
    if (window.KPRINT) add('tests', 0, '#printtest', 'Print a practice test', 'With an answer key.');
    if (HG.labOrder.length) add('labs', 0, '#labs', 'All labs', 'Every hands-on lab.');
    add('labs', 0, '#graphs', 'Models and diagrams', 'Every model, ready to show and explain.');
    add('games', 0, '#join', 'Join a class game', 'Type the code on the board.');
    add('games', 0, '#solo', 'Play solo', 'Play on your own, at your own pace.');
    add('games', 0, '#classgames', 'Run a class game', 'For teachers: put a game on the board.');
    arcadeTiles('#arcade/', '').forEach(function (t) { add('games', 0, t.href, txt(t.name), t.sub + ' (every open unit)'); });
    return L;
  }
  function groupOf(hash) {
    var p = (hash || '#').replace(/^#\/?/, '').split('/'), k = p[0].replace(/\?.*/, '');
    if (k === 'g') return p[1];
    if (k === 'u') return { sim: 'labs', practice: 'practice', quiz: 'tests', games: 'games' }[p[2]] || 'learn';
    if (/^v(list|link)$/.test(k)) return 'learn';
    if (/^v(cards|match|quiz)$/.test(k)) return 'practice';
    return { sg: 'learn', sheet: 'learn', night: 'learn', lab: 'labs', labs: 'labs', graphs: 'labs', graph: 'labs',
      daily: 'practice', mix: 'practice', drills: 'practice', drill: 'practice', write: 'practice', dbq: 'practice', espen: 'practice', context: 'practice', sgquiz: 'practice', sgcards: 'practice', frq: 'practice', cards: 'practice', present: 'practice', review: 'practice', progress: 'practice',
      solo: 'games', join: 'games', classgames: 'games', arcade: 'games', quiz: 'tests', final: 'tests', exam: 'tests', printtest: 'tests' }[k] || null;
  }
  function groupPage(g) { page(null, KG.hub(g)); document.title = (KG.GROUPS.filter(function (x) { return x.id === g; })[0] || { name: 'Activities' }).name + ' · ' + document.title.replace(/^.* · /, ''); }
  KG.init({ app: app, site: 'aphg', units: ALL.filter(ready).map(function (n) { return { n: n, name: UNITS[n].name }; }), acts: kgActs, groupOf: groupOf, rerender: function () { route(); } });

  window.addEventListener('hashchange', route);
  route(); KG.sync();
})();
