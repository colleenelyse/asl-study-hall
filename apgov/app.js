/* asl.cool/gov — engine (AP U.S. Government and Politics review; started from the asl.cool/aphg engine 2026-12-10) */
(function () {
  var app = document.getElementById('app');
  GV.labs = GV.labs || {}; GV.labOrder = GV.labOrder || [];
  var KEY = 'aslcool-gov-v1';
  var store = { best: {}, bank: {}, cards: {}, frq: {}, tally: {}, seen: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) for (var k in store) if (sv[k]) store[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pct(n) { return Math.round(n) + '%'; }

  var UNITS = [
    null,
    { n: 1, name: 'Foundations of American Democracy', color: '#f2668b', emoji: '📜', w: '15–22%', wt: 18.5, blurb: 'Democratic ideals, the Articles of Confederation, the Constitution, checks and balances, and federalism.' },
    { n: 2, name: 'Interactions Among Branches', color: '#f5c537', emoji: '🏛️', w: '25–36%', wt: 30.5, blurb: 'Congress, the president, the courts, and the bureaucracy, and how they check each other.' },
    { n: 3, name: 'Civil Liberties and Civil Rights', color: '#3ecf8e', emoji: '🗽', w: '13–18%', wt: 15.5, blurb: 'The Bill of Rights, selective incorporation, due process, and equal protection.' },
    { n: 4, name: 'Political Ideologies and Beliefs', color: '#a685f2', emoji: '🧭', w: '10–15%', wt: 12.5, blurb: 'Political socialization, public opinion polls, and how ideology shapes policy.' },
    { n: 5, name: 'Political Participation', color: '#4ab0f5', emoji: '🗳️', w: '20–27%', wt: 23.5, blurb: 'Voting, parties, interest groups, elections, campaign finance, and the media.' }
  ];
  var ALL = [1, 2, 3, 4, 5];
  function U(n) { return GV.U[n] || { notes: [], traps: [], cards: [], q: [], frq: [] }; }
  /* 2026-12-11 Teacher Portal (asl.cool/teach): teachers turn units and activities on/off. asl.cool puts window.ASLF into this page as it is sent
     (teach-worker.js siteFlags; ids in features.json). Students don't see what's off; a signed-in teacher sees everything, marked. No ASLF = everything on. */
  var F = window.ASLF || null;
  function on(id) { return !F || F.show(id); }
  function mk(id) { return F ? F.mark(id) : ''; }
  function qo(t) { return !!(F && F.qOff && F.qOff(t)); }      // per-question switch: a teacher hid this question (2026-12-11)
  function qb(t, u) { return F && F.qBtn ? F.qBtn(t, u) : ''; }
  function ready(n) { return !!(GV.U[n] && GV.U[n].q && GV.U[n].q.length) && on('u' + n); }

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
    var x = U(u).q[i]; if (!x) return null;
    return { key: u + ':' + i, u: u, t: x.t, lvl: x.lvl || 1, q: x.q, g: x.g, s: x.s, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) };
  }
  function xItem(i) {
    var x = (GV.caseQ || [])[i]; if (!x) return null;
    return { key: 'x:' + i, u: x.u, t: x.t, ref: x.ref, lvl: x.lvl || 1, q: x.q, g: x.g, s: x.s, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) };
  }
  function fromKey(k) { var p = k.split(':'), it = p[0] === 's' ? (GV.exam && on('stim') ? GV.exam.item(k) : null) : p[0] === 'x' ? xItem(+p[1]) : item(+p[0], +p[1]); return it && !qo(it.q) ? it : null; }
  function unitItems(u, filt) {
    var out = []; U(u).q.forEach(function (x, i) { if ((!filt || filt(x)) && !qo(x.q)) out.push(item(u, i)); });
    (GV.caseQ || []).forEach(function (x, i) { if (x.u === u && NOTREQ.indexOf(x.ref) < 0 && (!filt || filt(x)) && !qo(x.q)) out.push(xItem(i)); });
    return out;
  }
  function topics(u) { var t = []; U(u).q.forEach(function (x) { if (x.t && t.indexOf(x.t) < 0) t.push(x.t); }); return t.sort(function (a, b) { return parseFloat(a.split('.')[1]) - parseFloat(b.split('.')[1]); }); }
  function topicName(u, t) { var n = U(u).notes.filter(function (x) { return x.h && x.h.indexOf(t + ' ') === 0; })[0]; return n ? n.h : t; }

  /* one multiple-choice question; opts.test = no feedback */
  function mc(el, it, done, opts) {
    opts = opts || {};
    var ch = shuffle(it.ch);
    el.innerHTML = (it.s ? dia(it.s) : '') + '<div class="qtxt">' + it.q + ' ' + sayBtn(it.q + '. ' + ch.map(function (c, i) { return 'ABCD'[i] + '. ' + c.t; }).join('. ')) + '</div>' + qb(it.q, it.u ? 'Unit ' + it.u : '') +
      '<div class="choices">' + ch.map(function (c, i) { return '<button class="choice" data-i="' + i + '"><b>' + 'ABCD'[i] + '</b><span>' + c.t + '</span></button>'; }).join('') + '</div><div class="fb"></div>';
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
          var rp = GV.replay ? GV.replay(it, c, right) : '';      // mistake replay (replay.js, 2026-12-12); folded when a diagram already shows
          if (rp) fb += it.g ? '<details class="gvrpd"><summary>🔎 Where your answer went wrong</summary>' + rp + '</details>' : rp;
        }
        if (it.g) fb += '<div class="small" style="margin-top:10px">📊 The diagram for this idea:</div>' + bigPic(it.g) + '';
        el.querySelector('.fb').innerHTML = fb;
        done(c.ok, c);
      };
    });
  }
  function tally(k, ok) { var t = store.tally[k] || [0, 0]; t[1]++; if (ok) t[0]++; store.tally[k] = t; save(); }
  GV.ui = { esc: esc, shuffle: shuffle, sayBtn: sayBtn, mc: function (el, x, done) { mc(el, { q: x.q, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) }, done); }, tally: tally };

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
      page(o.back, '<div class="card">' + head() + '<div>' + (it.tag ? '<span class="tag">' + esc(it.tag) + '</span>' : it.t ? '<span class="tag">Unit ' + it.u + ' · ' + esc(it.t) + '</span>' : '') + (it.lvl === 2 ? '<span class="tag hard">AP level</span>' : '') + '</div>' + (o.intro && i === 0 ? o.intro : '') + '<div id="q"></div><div class="actions" id="nx"></div></div>');
      if (o.minutes) tick();
      mc(document.getElementById('q'), it, function (ok, c) {
        if (ok) right++;
        log.push({ it: it, ok: ok, picked: c });
        if (it.key) { if (ok) delete store.bank[it.key]; else store.bank[it.key] = (store.bank[it.key] || 0) + 1; store.seen[it.key] = 1; }
        save(); if (GV.skills) GV.skills.rec(it, ok);      // AP skill tally (daily.js, 2026-12-12)
        var last = i === items.length - 1;
        if (o.test) { if (last) finish(); else { i++; show(); } return; }
        document.getElementById('nx').innerHTML = '<button class="btn primary" id="go">' + (last ? 'See my score →' : 'Next →') + '</button>';
        document.getElementById('go').onclick = function () { stopTalk(); if (last) finish(); else { i++; show(); } };
      }, { test: o.test });
    }
    function finish(timeUp) {
      clearInterval(timerId);
      var done = log.length, score = Math.round(right / items.length * 100);
      if (o.key) { if (store.best[o.key] == null || score > store.best[o.key]) store.best[o.key] = score; save(); }
      var byU = {};
      log.forEach(function (l) { if (!UNITS[l.it.u]) return; var b = byU[l.it.u] || (byU[l.it.u] = [0, 0]); b[1]++; if (l.ok) b[0]++; });
      var misses = log.filter(function (l) { return !l.ok; });
      var units = Object.keys(byU);
      var extra = o.onDone ? o.onDone(log, score) || '' : '', skr = GV.skills && (o.skillRows || items.length >= 20) ? GV.skills.rows(log) : '';      // Daily 10 + By AP skill (2026-12-12)
      page(o.back, '<div class="card score"><div class="small">' + esc(o.title) + (timeUp ? ' · ⏱ time’s up' : '') + '</div><div class="big">' + score + '%</div><div>' + right + ' of ' + items.length + ' right' + (done < items.length ? ' (' + (items.length - done) + ' not answered)' : '') + '</div>' +
        '<p>' + (score >= 90 ? '🌟 Excellent! You are ready for this.' : score >= 70 ? '👍 Solid. Fix the misses below and you’ve got it.' : '💪 Keep going. Read the explanations below, then try again.') + '</p>' + extra +
        (units.length > 1 ? '<div style="text-align:left;max-width:520px;margin:10px auto">' + units.map(function (u) { var b = byU[u], p = b[0] / b[1] * 100; return '<div class="prow"><span>' + UNITS[u].emoji + ' Unit ' + u + '</span><span>' + b[0] + '/' + b[1] + '</span></div><div class="pbar" style="--uc:' + UNITS[u].color + '"><i style="width:' + p + '%"></i></div>'; }).join('') + '</div>' : '') +
        (skr ? '<div style="text-align:left;max-width:520px;margin:10px auto">' + skr + '</div>' : '') +
        '<div class="actions" style="justify-content:center"><button class="btn primary" id="again">' + esc(o.again || 'Try again') + '</button><a class="btn" href="' + o.back[0] + '">Back</a>' + (Object.keys(store.bank).length ? '<a class="btn" href="#review">Review my mistakes</a>' : '') + '</div></div>' +
        (misses.length ? '<div class="card missed"><h3 class="ch">What you missed</h3>' + misses.map(function (l) {
          var r = l.it.ch.filter(function (x) { return x.ok; })[0];
          return '<div class="mrow"><div class="mq">' + l.it.q + '</div>' + ((l.it.s || l.it.g) ? dia(l.it.s || l.it.g) : '') + '<div class="mw">You picked: ' + l.picked.t + '. ' + l.picked.why + '</div><div class="ma">✅ ' + r.t + '</div><div class="mw">' + r.why + ' ' + sayBtn(r.why) + '</div>' + (function () { var rp = GV.replay ? GV.replay(l.it, l.picked, r) : ''; return rp ? '<details class="gvrpd"><summary>🔎 Where your answer went wrong</summary>' + rp + '</details>' : ''; })() + '</div>';
        }).join('') + '</div>' : ''));
      if (score >= 90) confetti();
      document.getElementById('again').onclick = function () { o.items = o.remake ? o.remake() : shuffle(items); runQuiz(o); };
    }
    show();
    if (o.minutes) { clearInterval(timerId); timerId = setInterval(tick, 1000); }
  }

  /* ---------- picking questions ---------- */
  function pickN(list, n) { return shuffle(list).slice(0, n); }
  function weighted(n) {
    var avail = ALL.filter(ready), tot = 0; avail.forEach(function (u) { tot += UNITS[u].wt; });
    var counts = {}, sum = 0;
    avail.forEach(function (u) { counts[u] = Math.floor(n * UNITS[u].wt / tot); sum += counts[u]; });
    var rems = avail.slice().sort(function (a, b) { return (n * UNITS[b].wt / tot % 1) - (n * UNITS[a].wt / tot % 1); });
    for (var k = 0; sum < n; k++, sum++) counts[rems[k % rems.length]]++;
    var out = [];
    avail.forEach(function (u) {
      var all = unitItems(u), lv2 = shuffle(all.filter(function (x) { return x.lvl === 2; })), lv1 = shuffle(all.filter(function (x) { return x.lvl !== 2; }));
      var want = counts[u], h = Math.min(lv2.length, Math.ceil(want * 0.5));
      out = out.concat(lv2.slice(0, h), lv1.slice(0, want - h));
      if (out.length < 0) return;
    });
    return out; // in unit order, like a real exam that moves through topics
  }

  /* ---------- pages ---------- */
  function unitBest(u) { var b = [store.best['u' + u], store.best['u' + u + 'h']].filter(function (x) { return x != null; }); return b.length ? Math.max.apply(null, b) : null; }
  function nextStep() {
    for (var u = 1; u <= 5; u++) if (ready(u) && unitBest(u) == null) return ['#u/' + u, UNITS[u].emoji, 'Start Unit ' + u + ': ' + UNITS[u].name, 'Read the notes, then take the quick quiz.'];
    var bank = bankKeys().length;
    if (bank >= 5) return ['#review', '🔁', 'Review your ' + bank + ' saved mistakes', 'Get them right once and they leave the list.'];
    var low = null; for (var v = 1; v <= 5; v++) if (ready(v) && unitBest(v) < 80 && (!low || unitBest(v) < unitBest(low))) low = v;
    if (low) return ['#u/' + low, UNITS[low].emoji, 'Bring Unit ' + low + ' up to 80%', 'Your best so far: ' + unitBest(low) + '%. Try the quiz again.'];
    if (store.best.final == null) return ['#final', '🎓', 'Take a practice final', 'All 5 units, weighted like the AP exam.'];
    if (!Object.keys(store.frq).length) return ['#frq', '✍️', 'Try a free-response question', 'Write your answer on paper, then check it.'];
    return ['#final', '🎓', 'Beat your practice final score (' + store.best.final + '%)', 'Mix it up: try the AP-length test with the timer.'];
  }
  function raCard() {
    if (!GV.ra || !on('ra')) return '';
    var up = GV.ra.list.map(function (a) { var n = raNext(a); return n ? { a: a, n: n } : null; }).filter(Boolean).sort(function (x, y) { return dParse(x.n.s) - dParse(y.n.s); });
    var soon = up.slice(0, 2).map(function (x) { return '<a class="qk" href="#ra/' + x.a.id + '">' + x.a.icon + ' ' + x.a.name.replace(/ \(\d cases\)/, '') + ': ' + dNice(x.n.s) + '</a>'; }).join('');
    return '<a class="review" href="#ra" style="background:linear-gradient(135deg,#2f8fd6,#3ecf8e)"><span class="big">📅</span><span><small>▶ Your class</small><b>Rolling Assessments</b>' + (up.length ? 'Coming up next. Tap to study.' : 'Third tries: final exam days.') + '</span></a>' + (soon ? '<div class="quick" style="margin:-4px 0 12px">' + soon + '</div>' : '');
  }
  /* 2026-12-12 home chooser (kit/path.js): one question at a time; the old full home page is #all ("View everything") */
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
    if (!window.KPATH) return homeAll();
    var ns = nextStep(), bank = bankKeys().length;
    function L(id, href, icon, name, sub, best) { return on(id) ? { href: href, icon: icon, name: name + mk(id), sub: sub, best: best } : null; }
    var units = ALL.filter(function (u) { return on('u' + u); }).map(function (u) { var m = UNITS[u], b = unitBest(u); return { key: 'u' + u, href: '#u/' + u, icon: '<b style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;background:' + m.color + ';color:#0d0f20;font-size:22px">' + u + '</b>', label: esc(m.name), sub: m.w + ' of the AP exam' + (b != null ? ' · Best ' + b + '%' : '') }; });
    var raSoon = '';
    if (GV.ra && on('ra')) { var up = GV.ra.list.map(function (a) { var n = raNext(a); return n ? { a: a, n: n } : null; }).filter(Boolean).sort(function (x, y) { return dParse(x.n.s) - dParse(y.n.s); })[0]; if (up) raSoon = 'Next: ' + esc(up.a.name.replace(/ \(\d cases\)/, '')) + ', ' + dNice(up.n.s); }
    var solo = on('solo') ? SOLO_GAMES.map(function (x) { return { href: '#solo/' + x[0], icon: x[1], name: x[2] }; }).concat(arcadeTiles('#arcade/', '')) : [];
    var tree = { q: 'What are you getting ready for?', opts: [
      GV.ra && on('ra') ? { key: 'ra', href: '#ra', icon: '📅', label: 'A Rolling Assessment', sub: raSoon || 'The cases and documents quizzes in class' } : null,
      units.length ? { key: 'unit', icon: '📘', label: 'A unit test', sub: 'Pick the unit, then learn, practice, or quiz', next: { q: 'Which unit?', opts: units } } : null,
      { key: 'final', icon: '🎓', label: 'The final exam', sub: 'All 5 units, cases, and documents', next: { q: 'How do you want to study for the final?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Cheat sheet, cases, documents, diagrams', title: 'Go over what you need to know', items: [L('sheet', '#sheet', '📄', 'Cheat sheet', 'Every unit on one page'), L('cases', '#cases', '⚖️', 'Required cases', 'All 14 Supreme Court cases'), L('docs', '#docs', '📜', 'Required documents', 'All 13 founding documents'), L('graphs', '#graphs', '📊', 'Diagrams', 'The pictures to know'), L('cardsall', '#cards/all', '🃏', 'All flashcards', 'Every unit together')] },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'With the why after every answer', title: 'Practice questions', items: [L('daily', '#daily', '📅', 'Daily 10', '10 questions a day, mistakes come back'), L('plan', '#plan', '🗓️', 'Study plan to May 4', 'Learn, practice, polish, week by week'), L('examday', '#examday', '🧭', 'How the exam works', 'Pacing and a start plan for each question'), L('night', '#night', '🌙', 'Night before the exam', 'About an hour, then rest'), L('skills', '#skills', '📈', 'My AP skills', 'Practice the skill you miss most'), L('final', '#final', '🎓', 'Practice final', 'Learn mode shows why after each question', store.best.final), L('stim', '#stim', '📊', 'Charts, maps & cartoons', 'AP-style questions with a picture'), L('review', '#review', '🔁', 'Review my mistakes', bank ? bank + ' questions to fix' : 'Questions you missed come here')] },
        { key: 'write', icon: '✍️', label: 'The writing part', sub: 'Free response and the argument essay', title: 'The writing part', items: [L('write', '#write', '✏️', 'Writing practice', 'Small steps: reps, task words, grade a sample answer'), L('frq', '#frq', '✍️', 'Free-response practice', 'Scored with the AP rubric'), L('essay', '#essay', '🗣️', 'Argument Essay builder', 'Plan and write it step by step')] },
        { key: 'test', icon: '📝', label: 'Test myself', sub: 'Like the real thing, score at the end', title: 'Test yourself', items: [L('mock', '#mock', '📝', 'Full mock exam', 'AP length, with the timer'), L('final', '#final', '🎓', 'Practice final (test mode)', 'Pick Test mode on the next page', store.best.final), L('printtest', '#printtest', '🖨️', 'Print a practice test', 'On paper, with an answer key')] }
      ] } },
      on('class') || solo.length ? { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'Solo, or with your class', next: { q: 'Who is playing?', opts: [
        on('class') ? { key: 'join', href: '#join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' } : null,
        solo.length ? { key: 'solo', icon: '🎮', label: 'Just me', sub: solo.length + ' games', title: 'Games to play on your own', items: solo } : null
      ] } } : null,
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board', title: 'For teachers', items: [L('class', '#class', '📽️', 'Run a class game', 'Students join on their own devices'), L('graphs', '#graphs', '📊', 'Diagrams', 'Show and explain'), L('printtest', '#printtest', '🖨️', 'Print a practice test', 'With an answer key'), { href: 'teachers.html', icon: '📄', name: 'Teacher guide', sub: 'One page: what is on this site' }].concat(GV.labOrder.map(function (id) { var l = GV.labs[id]; return { href: '#lab/' + id, icon: l.icon, name: esc(l.name), sub: 'Hands-on lab' }; })) }
    ] };
    page(null, KPATH.render({ base: '#go', all: '#all', key: 'apgov', path: path || [], tree: tree,
      top: (GV.skills ? GV.skills.card() : '') + '<a class="review" href="' + ns[0] + '"><span class="big">' + ns[1] + '</span><span><small>▶ Do this next</small><b>' + esc(ns[2]) + '</b>' + esc(ns[3]) + '</span></a>' }) +
      '<p style="text-align:center;margin:4px 0 0"><a class="small" href="#progress" style="color:inherit">📊 My progress</a></p>');
  }
  function homeAll() {
    var ns = nextStep();
    var tiles = ALL.filter(function (u) { return on('u' + u); }).map(function (u) {
      var m = UNITS[u], b = unitBest(u);
      return '<a class="utile" href="#u/' + u + '" style="--uc:' + m.color + '"><div class="upic"><img src="img/u' + u + '.jpg?v=1" alt="" loading="lazy"><span class="un">' + u + '</span></div><h3>' + m.name + '</h3>' + mk('u' + u) + '<div class="ut">' + m.w + ' of the AP exam</div>' + (b != null ? '<div class="best">Best: ' + b + '%</div>' : ready(u) ? '' : '<div class="ut">Coming soon</div>') + '</a>';
    }).join('');
    var bank = bankKeys().length;
    page(null, (window.KPATH ? '<p style="margin:0 0 10px"><a class="btn" href="#go">🧭 Not sure where to start? Help me choose</a></p>' : '') +
      '<div class="card hero hpic"><img class="hpimg" src="img/overview.jpg?v=1" alt=""><div><h2>Get ready for the final 🎓</h2><p class="lead">All 5 units of AP U.S. Government and Politics, plus the 14 required Supreme Court cases and the 13 required documents. Read the notes, practice, and then take a practice final. Every wrong answer tells you why. ' + sayBtn('Get ready for the final. All 5 units of AP U.S. Government and Politics, plus the 14 required Supreme Court cases and the 13 required documents. Read the notes, practice, and then take a practice final. Every wrong answer tells you why.') + '</p></div></div>' +
      (GV.skills ? GV.skills.card() : '') + raCard() + '<a class="review" href="' + ns[0] + '"><span class="big">' + ns[1] + '</span><span><small>▶ Do this next</small><b>' + esc(ns[2]) + '</b>' + esc(ns[3]) + '</span></a>' +
      KG.home() +
      '<div class="sem">Units</div><div class="utiles">' + tiles + '</div>' +
      (window.KBWAY && KBWAY.homeLink ? KBWAY.homeLink() : ''));
  }

  function keyBox(u, m) {
    var k = (GV.keys || {})[u]; if (!k) return '';
    var cs = (GV.cases || []).filter(function (c) { return c.unit === u && NOTREQ.indexOf(c.id) < 0; }), ds = (GV.docs || []).filter(function (d) { return d.unit === u; });
    var plain = k.map(function (x) { return x.replace(/<[^>]+>/g, ''); }).join(' ');
    return '<div class="keybox" style="--uc:' + m.color + '"><div class="kbh"><h3>⭐ Key points: know these cold</h3>' + sayBtn(plain, 'Read them to me') + '</div><ol>' + k.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' +
      (cs.length ? '<div class="kbrow"><b>⚖️ Required cases:</b> ' + cs.map(function (c) { return '<a class="chipbtn" href="#case/' + c.id + '">' + esc(c.name) + ' (' + c.year + ')</a>'; }).join('') + '</div>' : '') +
      (ds.length ? '<div class="kbrow"><b>📜 Required documents:</b> ' + ds.map(function (d) { return '<a class="chipbtn" href="#doc/' + d.id + '">' + esc(d.name) + '</a>'; }).join('') + '</div>' : '') + '</div>';
  }
  function termOf(x) { var m = /^\s*<b>([^<]{2,70})<\/b>\s*(?:\(([^)]{1,60})\))?\s*[:—–-]?\s*/.exec(x); return m ? { t: m[1], rest: x.slice(m[0].length), alt: m[2] } : null; }
  function boldTerms(list) { var out = []; list.forEach(function (x) { var re = /<b>([^<]{2,40})<\/b>/g, m; while ((m = re.exec(x))) { var t = m[1].replace(/[:.]$/, ''); if (out.indexOf(t) < 0 && !/^(NOT|ONE|ALL|BOTH|LESS|MORE|NO|YES)$/.test(t)) out.push(t); } }); return out; }
  function lessonCard(u, n, i, color) {
    var num = (/^(\d+\.\d+)/.exec(n.h) || [])[1] || '', title = n.h.replace(/^\d+\.\d+\s*/, '');
    var terms = [], ideas = [], teacher = [];
    n.b.forEach(function (x) {
      if (/Your teacher|your teacher’s|your class/i.test(x)) { teacher.push(x); return; }
      var t = termOf(x); if (t && t.rest.length > 8) terms.push(t); else ideas.push(x);
    });
    var read = store.seen['n' + u + ':' + i];
    var tp = (GV.topicPics || {})[num];      // one picture per lesson (topics.js, 2026-12-15)
    var body = (window.KBWAY ? KBWAY.box(num) : '') + (tp ? '<div class="tpic"><button class="zoomimg" data-src="img/topics/' + num + '.jpg" aria-label="Enlarge the picture. ' + esc(tp[0]) + '"><img src="img/topics/' + num + '.jpg?v=1" alt="' + esc(tp[0]) + '" loading="lazy" onerror="this.closest(\'.tpic\').remove()"></button><p>' + esc(tp[1]) + '</p></div>' : '') + (ideas.length ? '<div class="ideas">' + ideas.map(function (x) { return '<div class="idea">' + x + '</div>'; }).join('') + '</div>' : '') +
      (n.g ? dia(n.g, 'big') : '') +
      (terms.length ? '<div class="tgrid">' + terms.map(function (t, k) { return '<div class="tcard" style="--uc:' + color + '"><div class="tt">' + t.t + (t.alt ? ' <span class="talt">(' + t.alt + ')</span>' : '') + '</div><div class="tb">' + t.rest + '</div></div>'; }).join('') + '</div>' : '') +
      teacher.map(function (x) { return '<div class="tnote">📚 ' + x + '</div>'; }).join('') +
      '<div class="checkme" data-u="' + u + '" data-t="' + num + '"><button class="btn">🧠 Check yourself: one quick question on ' + num + '</button></div>' +
      '<div class="actions"><button class="btn ghost markread" data-k="n' + u + ':' + i + '">' + (read ? '✅ Read' : '☐ Mark as read') + '</button><a class="btn ghost" href="#quiz/' + u + '/t/' + num + '">❓ 10 questions on ' + num + '</a></div>';
    return '<details class="lesson" id="les-' + i + '" style="--uc:' + color + '"' + (i === 0 ? ' open' : '') + '><summary><span class="lnum">' + num + '</span><span class="ltitle">' + esc(title) +
      '<span class="lmeta">' + (terms.length ? terms.length + ' key terms' : n.b.length + ' ideas') + (n.g ? ' · 📊 ' + esc(GV.graphNames[n.g] || 'diagram') : '') + '</span></span>' + (read ? '<span class="lread">✅</span>' : '') + '</summary>' +
      '<div class="lbody">' + sayBtn(n.h + '. ' + n.b.join('. '), 'Read it to me') + body + '</div></details>';
  }
  function unitPage(u, sec) {
    var m = UNITS[u], d = U(u);
    if (F && UNITS[u] && !on('u' + u)) { page(['#', 'Home'], F.closed); return; }
    if (!ready(u)) { page(['#', 'Home'], '<div class="card"><h2>' + m.emoji + ' Unit ' + u + ': ' + m.name + '</h2><p class="lead">This unit is still being written. Check back soon!</p></div>'); return; }
    var hard = d.q.filter(function (x) { return x.lvl === 2; }).length;
    var labs = GV.labOrder.filter(function (id) { return GV.labs[id].unit === u; });
    var gr = Object.keys(GV.graphUnit).filter(function (g) { return GV.graphUnit[g] === u; });
    var nread = d.notes.filter(function (n, i) { return store.seen['n' + u + ':' + i]; }).length;
    function tile(href, icon, name, p, best) { return '<a class="ptile" href="' + href + '"><span class="pti">' + icon + '</span><b>' + name + '</b><span class="ptp">' + p + '</span>' + (best != null ? '<span class="lt">Best ' + best + '%</span>' : '') + '</a>'; }
    var traps = (d.traps || []).map(function (t) { return '<div class="trapc"><div class="trx">❌ ' + t[0] + '</div><div class="trf">✅ ' + t[1] + '</div>' + sayBtn(t[0] + '. ' + t[1]) + '</div>'; }).join('');
    /* 2026-12-11 unit hub (kit/hub.js): Simulators for class first, then Learn · Practice · Quiz · Games, each on its own page (#u/3/learn) */
    var hub = { base: '#u/' + u, sections: [
      { key: 'sim', title: 'For class', blurb: 'Put it on the board: class games, diagrams, and labs.',
        items: [].concat(on('class') ? [{ href: '#class', icon: '👥', name: 'Class games', sub: 'Everyone plays on their own device; the board shows the game' }] : [],
          labs.map(function (id) { var l = GV.labs[id]; return { href: '#lab/' + id, icon: l.icon, name: esc(l.name), sub: 'Hands-on lab', done: !!store.tally['lab-' + id] }; }),
          on('graphs') ? gr.map(function (g) { return { href: '#graph/' + g, icon: '🗺️', name: esc(GV.graphNames[g]), sub: 'Diagram to show and explain' }; }) : []) },
      { key: 'learn', note: nread + ' of ' + d.notes.length + ' lessons read', done: nread >= d.notes.length,
        html: keyBox(u, m) +
          (gr.length ? '<div class="sem">🗺️ Diagrams</div><div class="mstrip">' + gr.map(function (g) { return '<button class="mthumb zoomable" data-dia="' + g + '">' + GV.g(g) + '<span>' + esc(GV.graphNames[g]) + '</span></button>'; }).join('') + '</div>' : '') +
          '<div class="sem">📖 Lessons</div><div class="tnav">' + d.notes.map(function (n, i) { var num = (/^(\d+\.\d+)/.exec(n.h) || [])[1] || (i + 1); return '<button class="chipbtn' + (store.seen['n' + u + ':' + i] ? ' on' : '') + '" data-go="' + i + '" title="' + esc(n.h) + '">' + num + '</button>'; }).join('') + '</div>' +
          d.notes.map(function (n, i) { return lessonCard(u, n, i, m.color); }).join('') },
      { key: 'practice', done: false,
        items: on('u' + u + '.cards') ? [{ href: '#cards/' + u, icon: '🃏', name: 'Flashcards' + mk('u' + u + '.cards'), sub: d.cards.length + ' cards' }].concat(on('present') && window.KPRES ? [{ href: '#present/' + u, icon: '🖥️', name: 'Present the cards' + mk('present'), sub: 'For class: one big card at a time on the board' }] : []) : [],
        html: traps ? '<div class="sem">⚠️ Common traps: the mistake and the fix</div><div class="trapgrid">' + traps + '</div>' : '' },
      { key: 'quiz', done: unitBest(u) != null,
        items: [].concat(on('u' + u + '.quiz') ? [{ href: '#quiz/' + u, icon: '❓', name: 'Quick quiz' + mk('u' + u + '.quiz'), sub: '10 from the whole unit', best: store.best['u' + u] }] : [],
          hard && on('u' + u + '.hard') ? [{ href: '#quiz/' + u + '/hard', icon: '🔥', name: 'AP-level challenge' + mk('u' + u + '.hard'), sub: '10 harder questions', best: store.best['u' + u + 'h'] }] : [],
          GV.exam && on('stim') && GV.exam.count(u) ? [{ href: '#stim/u/' + u, icon: '📊', name: 'Charts, maps & cartoons' + mk('stim'), sub: GV.exam.count(u) + ' AP-style questions with a stimulus', best: store.best['stim-u' + u] }] : [],
          d.frq && d.frq.length && on('u' + u + '.frq') ? [{ href: '#frq/' + u, icon: '✍️', name: 'Free response' + mk('u' + u + '.frq'), sub: d.frq.length + ' AP-style questions, scored with the AP rubric' }] : []) },
      { key: 'games', items: arcadeTiles('#arcade/', '/' + u) },      // 2026-12-11 shared Arcade (kit/arcade.js)
    ] };
    hub.sections[0].items.length > 6 && (hub.simCap = 4); if (sec && !KHUB.has(hub, sec)) sec = '';
    page(sec ? ['#u/' + u, 'Unit ' + u] : ['#', 'Home'],
      (sec ? '' : '<div class="ubanner" style="--uc:' + m.color + '"><img src="img/b' + u + '.jpg?v=1" alt=""' + (u === 1 ? ' style="object-position:center 8%"' : '') + '></div>') + '<div class="uhero' + (sec ? ' kh-compact' : ' hasban') + '" style="--uc:' + m.color + '"><div class="uhe"><img class="uhimg" src="img/u' + u + '.jpg?v=1" alt=""></div><div><div class="uhn">Unit ' + u + ' · ' + m.w + ' of the AP exam</div><h2>' + m.name + '</h2><div class="uhb">' + m.blurb + '</div>' +
      '<div class="pills"><span>📖 ' + d.notes.length + ' topics</span><span>❓ ' + d.q.length + ' questions</span><span>🃏 ' + d.cards.length + ' flashcards</span>' + (gr.length ? '<span>🗺️ ' + gr.length + ' diagrams</span>' : '') + '<span>✅ ' + nread + ' of ' + d.notes.length + ' read</span></div></div></div>' +
      (sec ? KHUB.section(hub, sec) : KHUB.chooser(hub)));
    if (window.KBWAY) KBWAY.wire(app);      // 2026-12-14 There's a musical for that! (kit/broadway.js)
    app.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { var el = document.getElementById('les-' + b.dataset.go); el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    app.querySelectorAll('.markread').forEach(function (b) { b.onclick = function () { var k = b.dataset.k; if (store.seen[k]) delete store.seen[k]; else store.seen[k] = 1; save(); b.textContent = store.seen[k] ? '✅ Read' : '☐ Mark as read'; }; });
    function checkOne(c) {
      var pool = unitItems(+c.dataset.u, function (x) { return x.t === c.dataset.t; }); if (!pool.length) pool = unitItems(+c.dataset.u);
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

  function quizRoute(u, mode, t) {
    var m = UNITS[u];
    if (mode === 'hard') return runQuiz({ title: 'Unit ' + u + ' AP-level challenge', key: 'u' + u + 'h', back: ['#u/' + u, 'Unit ' + u], remake: function () { return pickN(unitItems(u, function (x) { return x.lvl === 2; }), 10); }, items: pickN(unitItems(u, function (x) { return x.lvl === 2; }), 10) });
    if (mode === 't') return runQuiz({ title: topicName(u, t), key: 'u' + u + 't' + t, back: ['#u/' + u, 'Unit ' + u], remake: function () { return pickN(unitItems(u, function (x) { return x.t === t; }), 10); }, items: pickN(unitItems(u, function (x) { return x.t === t; }), 10) });
    runQuiz({ title: 'Unit ' + u + ': ' + m.name, key: 'u' + u, back: ['#u/' + u, 'Unit ' + u], remake: function () { return pickN(unitItems(u), 10); }, items: pickN(unitItems(u), 10) });
  }

  function finalPage() {
    var have = ALL.filter(ready);
    var intro = 'Questions from every unit, weighted the way the AP exam weights them: Unit 2 (the branches) counts the most, then Unit 5, Unit 1, Unit 3, and Unit 4. Questions about the required cases and documents are mixed in.';
    page(['#', 'Home'], '<div class="card setup"><h2>🎓 Practice final</h2><p class="lead">' + intro + ' ' + sayBtn(intro) + '</p>' +
      (have.length < 5 ? '<p class="small">Right now this uses Units ' + have.join(', ') + '. The rest aren’t ready or aren’t open yet.</p>' : '') +
      '<h3>How long?</h3><div class="modebar" id="len"><button class="mode" data-v="20">20 questions</button><button class="mode on" data-v="40">40 questions</button><button class="mode" data-v="55">55 questions (AP length)</button></div>' +
      '<h3>How?</h3><div class="modebar" id="how"><button class="mode on" data-v="learn">Learn mode: see why after each question</button><button class="mode" data-v="test">Test mode: score at the end</button></div>' +
      '<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="tmr"> Use a timer (AP pace: 80 minutes for 55 questions)</label>' +
      '<div class="actions"><button class="btn primary" id="start">Start →</button></div>' + (store.best.final != null ? '<p class="small">Your best practice final: ' + store.best.final + '%</p>' : '') + '</div>');
    var st = { len: 40, how: 'learn' };
    [['len', 'len'], ['how', 'how']].forEach(function (p) {
      document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (b) { b.onclick = function () { document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); st[p[1]] = p[0] === 'len' ? +b.dataset.v : b.dataset.v; }; });
    });
    document.getElementById('start').onclick = function () {
      var timed = document.getElementById('tmr').checked;
      runQuiz({ title: 'Practice final (' + st.len + ')', key: 'final', back: ['#final', 'Practice final'], test: st.how === 'test', minutes: timed ? Math.round(st.len * 80 / 55) : 0, items: weighted(st.len), remake: function () { return weighted(st.len); } });
    };
  }

  function bankKeys() { return Object.keys(store.bank).filter(function (k) { var u = k.split(':')[0]; return u === 'x' || (u === 's' ? on('stim') : on('u' + u)); }); }      // closed units stay out (2026-12-11)
  function reviewPage() {
    var keys = bankKeys();
    if (!keys.length) { page(['#', 'Home'], '<div class="card"><h2>🔁 Review my mistakes</h2><p class="lead">Nothing here yet. When you miss a question anywhere on the site, it lands here. Get it right once and it leaves.</p></div>'); return; }
    var items = keys.map(fromKey).filter(Boolean);
    runQuiz({ title: 'Review my mistakes', back: ['#', 'Home'], items: pickN(items, 10), remake: function () { return pickN(bankKeys().map(fromKey).filter(Boolean), 10); } });
  }

  /* ---------- flashcards ---------- */
  function cardsPage(which) {
    var list = [];
    (which === 'all' ? ALL.filter(function (u) { return ready(u) && on('u' + u + '.cards'); }) : [+which]).forEach(function (u) { U(u).cards.forEach(function (c, i) { if (!qo(c[0])) list.push({ u: u, k: u + ':' + i, f: c[0], b: c[1] }); }); });
    var back = which === 'all' ? ['#', 'Home'] : ['#u/' + which, 'Unit ' + which];
    var deck = shuffle(list.filter(function (c) { return !store.cards[c.k]; }));
    if (!list.length) { page(back, '<div class="card">No cards yet.</div>'); return; }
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
  var FRQK = { concept: ['💡', 'Concept Application'], quant: ['📈', 'Quantitative Analysis'], scotus: ['⚖️', 'SCOTUS Comparison'], argument: ['🗣️', 'Argument Essay'] };
  function frqList(only) {
    var out = '';
    ALL.filter(function (u) { return ready(u) && on('u' + u + '.frq'); }).forEach(function (u) {
      if (only && u !== only) return;
      var f = U(u).frq || []; if (!f.length) return;
      out += '<div class="card"><h3 class="ch">' + UNITS[u].emoji + ' Unit ' + u + ': ' + UNITS[u].name + '</h3>' + f.map(function (x, i) {
        var s = store.frq[u + ':' + i];
        return '<a class="act" href="#frq/' + u + '/' + i + '"><span class="ai">' + (FRQK[x.kind] || FRQK.concept)[0] + '</span><span><div class="an">' + esc(x.title) + '</div><div class="ap">' + (FRQK[x.kind] || FRQK.concept)[1] + ' · ' + x.parts.length + ' parts</div></span>' + (s ? '<span class="lt">' + s[0] + '/' + s[1] + '</span>' : '') + '</a>';
      }).join('') + '</div>';
    });
    var intro = 'The AP exam has 4 free-response questions in 100 minutes: a Concept Application (3 points), a Quantitative Analysis with a chart or table (4 points), a SCOTUS Comparison of a required case with one you have not studied (4 points), and an Argument Essay (6 points). Graders give a point for each part you answer correctly, using the task verb. Type or write your answer, then score it part by part with the AP rubric.';
    page(only ? ['#u/' + only, 'Unit ' + only] : ['#', 'Home'], '<div class="card"><h2>✍️ Free-response practice</h2><p class="lead">' + intro + ' ' + sayBtn(intro) + '</p>' +
      '<p class="small">Task verbs: <b>Identify</b> = name it. <b>Describe</b> = give the important details. <b>Explain</b> = say why or how, with cause and effect. <b>Compare</b> = say how two things are alike or different. <b>Develop an argument</b> = make a claim, back it with evidence from a required document, explain your reasoning, and answer the other side.</p>' + (GV.exam && on('essay') ? '<div class="actions"><a class="btn" href="#essay">🗣️ Argument Essay builder: step by step</a></div>' : '') + '</div>' + (out || '<div class="card">Coming soon.</div>'));  }
  function frqPage(u, i) {
    var f = U(u).frq[i]; if (!f) return frqList();
    var k = 0, got = [];
    function show() {
      var done = f.parts.slice(0, k).map(function (p, j) { return '<div class="frqpart"><b>' + p.q + '</b><div class="model">' + p.a + '<div class="pts">' + (got[j] ? '✅ You got this point.' : '🔁 Not yet: review this one.') + '</div></div></div>'; }).join('');
      var cur = f.parts[k];
      var body = '<div class="card"><div class="small">' + (FRQK[f.kind] || FRQK.concept).join(' ') + '</div><h2>' + esc(f.title) + '</h2>' + (f.s ? dia(f.s, 'big') : '') + '<div class="qtxt" style="font-weight:500">' + f.setup + ' ' + sayBtn(f.setup) + '</div>' + done;
      if (cur) {
        body += '<div class="frqpart"><b>' + cur.q + '</b> ' + sayBtn(cur.q) + '<p class="small">Answer on paper first. Then:</p><div class="actions"><button class="btn primary" id="show">Show the model answer</button></div><div id="ans"></div></div>';
      } else {
        var s = got.filter(Boolean).length; store.frq[u + ':' + i] = [s, f.parts.length]; save();
        body += (f.g ? '<h3>The model</h3>' + dia(f.g, 'big') : '') + '<div class="msg ' + (s === f.parts.length ? 'good' : 'info') + '">You earned ' + s + ' of ' + f.parts.length + ' points. ' + (s === f.parts.length ? '🌟 Full marks!' : 'Look at the parts marked “Not yet,” then try another question.') + '</div>' +
          '<div class="actions"><a class="btn primary" href="#frq">More free-response</a><a class="btn" href="#u/' + u + '">Unit ' + u + '</a></div>';
      }
      page(['#frq', 'Free-response'], body + '</div>');
      var b = document.getElementById('show');
      if (b) b.onclick = function () {
        document.getElementById('ans').innerHTML = '<div class="model">' + cur.a + ' ' + sayBtn(cur.a) + '<div class="pts">To earn the point: ' + cur.pts + '</div></div>' + (f.g && k === 0 ? '' : '') +
          '<p><b>Did your answer earn the point?</b></p><div class="actions"><button class="btn primary" id="y">✅ Yes</button><button class="btn" id="n">🔁 Not yet</button></div>';
        b.remove();
        document.getElementById('y').onclick = function () { got[k] = true; k++; show(); };
        document.getElementById('n').onclick = function () { got[k] = false; k++; show(); };
      };
    }
    show();
  }

  /* ---------- graphs ---------- */
  function graphsPage() {
    var out = '';
    ALL.forEach(function (u) {
      var gs = Object.keys(GV.graphUnit).filter(function (g) { return GV.graphUnit[g] === u; });
      out += '<div class="sem">' + UNITS[u].emoji + ' Unit ' + u + ': ' + UNITS[u].name + '</div><div class="gal">' + gs.map(function (g) { return '<a href="#graph/' + g + '">' + GV.g(g) + GV.graphNames[g] + '</a>'; }).join('') + '</div>';
    });
    page(['#', 'Home'], '<div class="card"><h2>📊 Diagrams</h2><p class="lead">The big processes and comparisons of AP Government in pictures. Tap one for tips on how to read it and how the AP exam uses it. ' + sayBtn('The big processes and comparisons of AP Government in pictures. Tap one for tips on how to read it and how the AP exam uses it.') + '</p></div>' + out);
  }
  function graphPage(id) {
    var tips = GV.graphTips[id] || [], u = GV.graphUnit[id];
    page(['#graphs', 'All diagrams'], '<div class="card"><h2>' + esc(GV.graphNames[id] || id) + '</h2><div class="small">Unit ' + u + '</div>' + bigPic(id, 'wide') + '<h3>How to read it</h3><ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' + sayBtn((GV.graphNames[id] || '') + '. ' + tips.join(' '), 'Read it to me') +
      '<p class="small">Practice: cover the screen, sketch it on paper with every label, then compare.</p><div class="actions"><a class="btn" href="#u/' + u + '">Unit ' + u + '</a></div></div>');
  }

  /* Teacher Portal (2026-12-11): a closed unit's part of the cheat sheet is left out for students; teachers see it tagged */
  function sheetUnit(s) { var m = /Unit (\d+)/.exec(s[0]); return m ? 'u' + m[1] : ''; }
  function sheetOpen(s) { var id = sheetUnit(s); return !id || !window.ASLF || window.ASLF.show(id); }
  function sheetMark(s) { var id = sheetUnit(s); return id && window.ASLF && window.ASLF.mark ? window.ASLF.mark(id) : ''; }
  function sheetPage() {
    page(['#', 'Home'], '<div class="card"><div class="actions noprint" style="margin-top:0"><button class="btn primary" onclick="print()">🖨️ Print</button></div><h2>📄 AP Government cheat sheet</h2><p class="lead">Every key term in one place. (You can’t bring it to the test, but writing it out from memory is great practice.)</p>' +
      GV.sheet.filter(sheetOpen).map(function (s) { return '<div class="sheeth">' + s[0] + sheetMark(s) + '</div><table class="sheet">' + s[1].map(function (r) { return '<tr><th style="width:30%">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; }).join('') + '</div>');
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
    var labs = GV.labOrder.filter(function (id) { return store.tally['lab-' + id]; }).map(function (id) { var t = store.tally['lab-' + id]; return '<li>' + GV.labs[id].icon + ' ' + GV.labs[id].name + ': ' + t[0] + ' of ' + t[1] + ' right</li>'; }).join('');
    var frqs = Object.keys(store.frq).length;
    page(['#', 'Home'], '<div class="card"><h2>📊 My progress</h2>' + rows + '<h3>Practice final</h3><p>' + (store.best.final != null ? 'Best: ' + store.best.final + '%' : 'Not taken yet.') + '</p><h3>Free-response</h3><p>' + frqs + ' question' + (frqs === 1 ? '' : 's') + ' practiced.</p>' + (labs ? '<h3>Lab challenges</h3><ul>' + labs + '</ul>' : '') +
      '<div class="actions">' + (GV.skills && on('skills') ? '<a class="btn" href="#skills">📈 My AP skills</a>' : '') + '<button class="btn ghost" id="wipe">Start fresh (erase my progress)</button></div></div>');
    document.getElementById('wipe').onclick = function () { if (confirm('Erase all your scores and saved mistakes on this device?')) { store = { best: {}, bank: {}, cards: {}, frq: {}, tally: {}, seen: {} }; save(); progressPage(); } };
  }

  function labPage(id) {
    var l = GV.labs[id]; if (!l) return home();
    page(['#u/' + l.unit, 'Unit ' + l.unit], '<div class="ptitle"><h2>' + l.icon + ' ' + l.name + '</h2><div class="lead">' + l.blurb + ' ' + sayBtn(l.name + '. ' + l.blurb) + '</div></div><div class="card" id="lab"></div>');
    l.render(document.getElementById('lab'));
  }

  /* ---------- visuals: full-screen diagrams, clause colors, vote meter, case cards ---------- */
  function dia(id, cls) { return id ? '<div class="gwrap ' + (cls || '') + '"><button class="zoomable" data-dia="' + esc(id) + '" aria-label="Enlarge: ' + esc(GV.graphNames[id] || id) + '">' + GV.g(id) + '<span class="zbadge">🔍 Tap to enlarge</span></button></div>' : ''; }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.zoomimg'); if (!b) return; var o = document.createElement('div'); o.className = 'imgov'; o.innerHTML = '<img src="' + b.dataset.src + '" alt="">'; o.onclick = function () { o.remove(); }; document.body.appendChild(o); });
  function bigPic(id, cls) { return dia(id, cls || 'big'); }
  function openZoom(id) {
    var z = 1, ov = document.createElement('div'); ov.className = 'zoomov';
    ov.innerHTML = '<div class="zbar"><b>' + esc(GV.graphNames[id] || '') + '</b><span><button class="btn" data-z="-1" aria-label="Zoom out">−</button><button class="btn" data-z="1" aria-label="Zoom in">＋</button><a class="btn" href="#graph/' + id + '">How to read it</a><button class="btn primary" data-x aria-label="Close">✕ Close</button></span></div><div class="zarea"><div class="zin">' + GV.g(id) + '</div></div>';
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    var zin = ov.querySelector('.zin');
    function setZ(v) { z = Math.max(1, Math.min(4, v)); zin.style.width = (z * 100) + '%'; }
    function close() { ov.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); if (e.key === '+' || e.key === '=') setZ(z + 0.5); if (e.key === '-') setZ(z - 0.5); }
    if (innerWidth < 700) setZ(2.5);
    document.addEventListener('keydown', key);
    ov.querySelectorAll('[data-z]').forEach(function (b) { b.onclick = function () { setZ(z + 0.5 * +b.dataset.z); }; });
    ov.querySelector('[data-x]').onclick = close;
    ov.querySelector('a').onclick = close;
    ov.querySelector('.zarea').onclick = function (e) { if (e.target === this) close(); };
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.zoomable'); if (b && !e.target.closest('.say')) { e.preventDefault(); openZoom(b.dataset.dia); } });

  var CLAUSE = [
    [/establishment|free exercise|religion/i, '#4ab0f5', '1st Amendment: religion'],
    [/1st Amendment|First Amendment|speech|press/i, '#5ee0e0', '1st Amendment: speech and press'],
    [/2nd Amendment|Second Amendment|bear arms/i, '#ff9f43', '2nd Amendment'],
    [/6th Amendment|Sixth Amendment|counsel|lawyer/i, '#3ecf8e', '6th Amendment'],
    [/equal protection/i, '#a685f2', '14th Amendment: equal protection'],
    [/commerce|necessary and proper|Article I\b|Article I,/i, '#f5c537', 'Article I: powers of Congress'],
    [/Article III|judicial/i, '#f2668b', 'Article III: the courts'],
    [/due process|privacy/i, '#ff7eb6', '14th Amendment: due process']
  ];
  function clauseOf(txt) { for (var i = 0; i < CLAUSE.length; i++) if (CLAUSE[i][0].test(txt || '')) return CLAUSE[i]; return [null, '#a4aaca', 'The Constitution']; }
  function voteMeter(v) {
    var m = String(v || '').match(/(\d+)\s*[–-]\s*(\d+)/), yes, no;
    if (m) { yes = +m[1]; no = +m[2]; } else if (/unanimous/i.test(v || '')) return '<div class="vote"><div class="vlab">🔨 Vote: <b>Unanimous</b> (every justice who took part agreed)</div></div>';
    else return '';
    var seats = '';
    for (var i = 0; i < 9; i++) seats += '<i class="' + (i < yes ? 'y' : i < yes + no ? 'n' : 'o') + '" title="' + (i < yes ? 'majority' : i < yes + no ? 'dissent' : 'did not take part') + '"></i>';
    return '<div class="vote"><div class="seats">' + seats + '</div><div class="vlab">🔨 Vote: <b>' + yes + '–' + no + '</b> · <span class="ky">■</span> majority <span class="kn">■</span> dissent' + (yes + no < 9 ? ' <span class="ko">■</span> did not take part' : '') + (no === 0 ? ' · everyone agreed' : yes - no === 1 ? ' · decided by one vote!' : '') + '</div></div>';
  }
  /* c = GV.cases entry, ra = GV.ra.cases entry (optional) */
  function caseCard(c, ra) {
    var cl = clauseOf((ra && ra.clause) || c.clause), col = cl[1];
    function panel(icon, h, txt, extra) { return txt ? '<div class="cpan"><div class="cph">' + icon + ' ' + h + '</div><div>' + txt + ' ' + sayBtn(h + '. ' + txt) + '</div>' + (extra || '') + '</div>' : ''; }
    return '<div class="ccard" style="--cc:' + col + '"><button class="cpic zoomimg" data-src="img/cases/' + c.id + '.jpg"><img src="img/cases/' + c.id + '.jpg?v=1" alt="" loading="lazy" onerror="this.parentNode.remove()"></button><div class="chead"><div class="cyear">' + c.year + '</div><div><div class="cname">' + esc(c.name) + '</div><span class="cbadge">' + cl[2] + '</span></div></div>' +
      (c.clue ? '<div class="chook">🧠 ' + c.clue + '</div>' : '') +
      '<div class="cpans">' + panel('🔎', 'What happened', ra ? ra.bg : c.facts) + panel('📜', 'The Constitution', ra ? ra.clause : c.clause, c.question ? '<div class="cq">❓ ' + c.question + '</div>' : '') + panel('🔨', 'The ruling', ra ? ra.rule : c.holding) + '</div>' +
      voteMeter(ra ? ra.vote : c.holding) + (ra && ra.alt ? '<div class="msg info">📚 ' + ra.alt + '</div>' : '') + '</div>';
  }
  function caseTimeline(list) {
    var used = {};
    var rows = list.map(function (c) { var cl = clauseOf(c.clause); used[cl[2]] = cl[1]; return '<a class="tl" href="#case/' + c.id + '" style="--cc:' + cl[1] + '"><span class="tly">' + c.year + '</span><span class="tld"></span><span class="tln"><img class="tlimg" src="img/cases/' + c.id + '.jpg?v=1" alt="" loading="lazy" onerror="this.remove()"><b>' + esc(c.name) + '</b><small>' + (c.clue || '') + '</small></span></a>'; }).join('');
    return '<div class="legend2">' + Object.keys(used).map(function (k) { return '<span style="--cc:' + used[k] + '">' + k + '</span>'; }).join('') + '</div><div class="tlwrap">' + rows + '</div>';
  }

  /* ---------- required cases and documents ---------- */
  var NOTREQ = ['roe'];
  function refs(kind) { return ((kind === 'case' ? GV.cases : GV.docs) || []).filter(function (r) { return NOTREQ.indexOf(r.id) < 0; }); }
  function refById(kind, id) { return refs(kind).filter(function (r) { return r.id === id; })[0]; }
  function refQ(id) { var out = []; (GV.caseQ || []).forEach(function (x, i) { if (x.ref === id && !qo(x.q)) out.push(xItem(i)); }); return out; }
  var MATCH = {
    case: [['facts', '🔎 Facts → case', 'Read what happened. Which case is it?'], ['holding', '🔨 Ruling → case', 'Read the decision. Which case is it?'], ['clause', '📜 Case → clause', 'Which part of the Constitution was the case about?']],
    doc: [['big', '💡 Big idea → document', 'Read the main argument. Which document is it?'], ['quote', '💬 Quote → document', 'Read the quote. Which document is it from?'], ['author', '✒️ Document → author', 'Who wrote it?']]
  };
  function refList(kind) {
    var list = refs(kind), isC = kind === 'case';
    var intro = isC ? 'The AP exam expects you to know these 14 Supreme Court cases: the facts, the constitutional question, the decision, and why it matters. (Roe v. Wade used to be on the list; it was overturned in 2022 and is no longer required.) The SCOTUS Comparison free-response question always pairs one of them with a case you have never seen.' :
      'The AP exam expects you to know these 13 founding documents. Four were added in fall 2026: Federalist No. 39, the Gettysburg Address, the Emancipation Proclamation, and The Wealth of Nations. The Argument Essay asks you to use at least one of them as evidence, and multiple-choice questions often quote them.';
    page(['#', 'Home'], '<div class="card"><h2>' + (isC ? '⚖️ Required Supreme Court cases' : '📜 Required documents') + '</h2><p class="lead">' + intro + ' ' + sayBtn(intro) + '</p>' +
      '<div class="small">Practice:</div><div class="chips">' + MATCH[kind].map(function (m) { var b = store.best['m-' + kind + '-' + m[0]]; return '<a class="chipbtn" href="#match/' + kind + '/' + m[0] + '">' + m[1] + (b != null ? ' · ' + b + '%' : '') + '</a>'; }).join('') +
      '<a class="chipbtn" href="#match/' + kind + '/q">❓ AP-style questions</a></div></div>' +
      (!list.length ? '<div class="card">Coming soon.</div>' : isC ? '<div class="card"><h3 class="ch">🕰️ The cases in time order, colored by the part of the Constitution</h3>' + caseTimeline(list) + '</div>' :
        '<div class="docgrid">' + list.map(function (r) {
          return '<a class="doc" href="#doc/' + r.id + '"><img class="dimg" src="img/docs/' + r.id + '.jpg?v=1" alt="" loading="lazy" onerror="this.remove()"><span class="dyear">' + r.year + '</span><b>' + esc(r.name) + '</b><small>' + esc(String(r.author).split(' (')[0]) + '</small><span class="dbig">' + (r.clue || '') + '</span>' + (r.id === 'fed39' || r.id === 'gettysburg' || r.id === 'emancipation' || r.id === 'wealth' ? '<span class="dnew">NEW 2026</span>' : '') + '</a>';
        }).join('') + '</div>'));
  }
  function refPage(kind, id) {
    var r = refById(kind, id); if (!r) return refList(kind);
    var isC = kind === 'case', rows;
    function row(lab, v) { return v ? '<h3>' + lab + '</h3><p>' + v + ' ' + sayBtn(v) + '</p>' : ''; }
    if (isC) rows = row('The reasoning', r.reasoning) + row('Why it matters', r.why) + row('What happened later', r.later) + row('How it connects', r.links);
    else rows = row('The big idea', r.big) + (r.points && r.points.length ? '<h3>Key points</h3><ul>' + r.points.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' + sayBtn(r.points.join(' '), 'Read them to me') : '') +
      (r.quotes && r.quotes.length ? '<h3>In its own words</h3>' + r.quotes.map(function (q) { return '<blockquote class="trap">“' + q + '” ' + sayBtn(q) + '</blockquote>'; }).join('') : '') +
      row('How it connects', r.links) + row('Using it in the Argument Essay', r.use);
    var qs = refQ(r.id), list = refs(kind), i = list.indexOf(r);
    var raC = isC && GV.ra && GV.ra.cases[r.id];
    page(['#' + kind + 's', isC ? 'All cases' : 'All documents'], (isC ? caseCard(r, raC) + '<div class="card"><div class="small">Unit ' + r.unit + (r.topic ? ' · topic ' + r.topic : '') + '</div>' :
      '<div class="card parch"><button class="cpic zoomimg" data-src="img/docs/' + r.id + '.jpg"><img src="img/docs/' + r.id + '.jpg?v=1" alt="" onerror="this.parentNode.remove()"></button><div class="small">' + esc(r.author) + ' · Unit ' + r.unit + (r.topic ? ' · topic ' + r.topic : '') + '</div><h2>📜 ' + esc(r.name) + ' (' + r.year + ')</h2>' + (r.clue ? '<div class="msg info">🧠 <b>Remember it:</b> ' + r.clue + ' ' + sayBtn(r.clue) + '</div>' : '')) + rows +
      '<div class="actions">' + (qs.length ? '<button class="btn primary" id="rq">❓ Quiz me on this one (' + qs.length + ')</button>' : '') +
      (i > 0 ? '<a class="btn" href="#' + kind + '/' + list[i - 1].id + '">← ' + esc(list[i - 1].name) + '</a>' : '') +
      (i < list.length - 1 ? '<a class="btn" href="#' + kind + '/' + list[i + 1].id + '">' + esc(list[i + 1].name) + ' →</a>' : '') + '</div></div>');
    var b = document.getElementById('rq'); if (b) b.onclick = function () { runQuiz({ title: r.name, back: ['#' + kind + '/' + r.id, r.name], items: shuffle(qs) }); };
  }
  function matchItems(kind, mode) {
    var list = refs(kind), out = [];
    list.forEach(function (r) {
      var prompt, right, others = shuffle(list.filter(function (o) { return o !== r; })).slice(0, 3), toName = true;
      if (mode === 'facts') prompt = r.facts; else if (mode === 'holding') prompt = r.holding; else if (mode === 'big') prompt = r.big;
      else if (mode === 'quote') { if (!r.quotes || !r.quotes.length) return; prompt = '“' + shuffle(r.quotes)[0] + '”'; }
      else { toName = false; prompt = r.name + ' (' + r.year + ')'; }
      if (!prompt) return;
      var field = mode === 'clause' ? 'clause' : 'author';
      if (!toName) {
        var seen = [r[field]]; others = shuffle(list).filter(function (o) { if (seen.indexOf(o[field]) >= 0) return false; seen.push(o[field]); return true; }).slice(0, 3);
        if (others.length < 3) return;
      }
      function lab(o) { return toName ? o.name + ' (' + o.year + ')' : o[field]; }
      function why(o, ok) { return ok ? (toName ? (o.clue || o.why || o.big || '') : o.name + ': ' + lab(o) + '.') : (toName ? 'That one is ' + o.name + ': ' + (o.clue || o.why || o.big || '') : 'That fits ' + o.name + ', not this one.'); }
      out.push({ u: r.unit, t: r.topic, lvl: 1, q: (toName ? '' : (mode === 'clause' ? 'Which part of the Constitution was at issue in ' : 'Who wrote ')) + prompt + (toName ? '' : '?'), ch: [{ t: lab(r), ok: true, why: why(r, true) }].concat(others.map(function (o) { return { t: lab(o), ok: false, why: why(o, false) }; })) });
    });
    return out;
  }
  function matchQuiz(kind, mode) {
    var back = ['#' + kind + 's', kind === 'case' ? 'All cases' : 'All documents'];
    if (mode === 'q') {
      var ids = refs(kind).map(function (r) { return r.id; }), all = [];
      (GV.caseQ || []).forEach(function (x, i) { if (ids.indexOf(x.ref) >= 0 && !qo(x.q)) all.push(xItem(i)); });
      return runQuiz({ title: kind === 'case' ? 'Required cases: AP-style' : 'Required documents: AP-style', key: 'm-' + kind + '-q', back: back, items: pickN(all, 10), remake: function () { return pickN(all, 10); } });
    }
    var m = MATCH[kind].filter(function (x) { return x[0] === mode; })[0] || MATCH[kind][0];
    runQuiz({ title: m[1].replace(/^\S+ /, ''), key: 'm-' + kind + '-' + m[0], back: back, items: pickN(matchItems(kind, m[0]), 10), remake: function () { return pickN(matchItems(kind, m[0]), 10); } });
  }

  /* ---------- the class's Rolling Assessments (teacher.js) ---------- */
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function dParse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function dNice(s) { var d = dParse(s); return DAYS[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate(); }
  function today0() { var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function raNext(a) { var t = today0(); for (var i = 0; i < a.dates.length; i++) if (dParse(a.dates[i]) >= t) return { i: i, s: a.dates[i] }; return null; }
  function raById(id) { return GV.ra.list.filter(function (a) { return a.id === id; })[0]; }
  function caseName(id) { var c = (GV.cases || []).filter(function (x) { return x.id === id; })[0]; return c ? c.name : id; }
  function raWhen(a) {
    var n = raNext(a), t = today0();
    if (!n) return 'Both class dates are done. Third try: final exam days.';
    var days = Math.round((dParse(n.s) - t) / 864e5);
    return (n.i === 0 ? '1st' : '2nd') + ' try: ' + dNice(n.s) + (days === 0 ? ' (TODAY)' : days === 1 ? ' (tomorrow)' : ' (in ' + days + ' days)');
  }
  /* the "boxes" of an assessment: [label, prompt shown, answer, alt note] */
  function raBoxes(a) {
    var R = GV.ra, out = [];
    if (a.id === 'articles') R.articles.forEach(function (r) { out.push([r[0], r[0] + ': main focus', r[1]]); out.push([r[0], r[0] + ': key powers and ideas', r[2]]); });
    else if (a.id === 'amend') R.amend.forEach(function (r) { out.push([r[0], r[0], r[1], R.amendAlt[r[0]]]); });
    else if (a.kind === 'cases') a.cases.forEach(function (id) { var c = R.cases[id], n = caseName(id); out.push([n, n + ': background of the case', c.bg]); out.push([n, n + ': clause, article, or amendment (explained)', c.clause]); out.push([n, n + ': ruling (and vote)', c.rule + ' Vote: ' + c.vote + '.', c.alt]); });
    else R.docs.forEach(function (d) { out.push([d.name, d.name + ((d.take === 2) ? ' (2nd take only)' : '') + ': the main argument and key ideas', d.big + '<ul>' + d.key.map(function (k) { return '<li>' + k + '</li>'; }).join('') + '</ul>', d.alt]); });
    return out;
  }
  function raHome() {
    var R = GV.ra;
    page(['#', 'Home'], '<div class="card"><h2>📅 Rolling Assessments</h2><p class="lead">' + R.intro + ' ' + sayBtn(R.intro) + '</p><p class="small">Built from your teacher’s review sheets. Where other sources say something a little differently, you’ll see both, marked 📚.</p></div>' +
      '<div class="card">' + R.list.slice().sort(function (x, y) { var a = raNext(x), b = raNext(y); return (a ? dParse(a.s) : 9e15) - (b ? dParse(b.s) : 9e15); }).map(function (a) {
        var b = store.best['ra-' + a.id], n = raNext(a), soon = n && (dParse(n.s) - today0()) / 864e5 <= 4;
        return '<a class="act' + (soon ? ' see' : '') + '" href="#ra/' + a.id + '"><span class="ai">' + a.icon + '</span><span><div class="an">' + a.name + '</div><div class="ap">' + (soon ? '⏰ ' : '') + raWhen(a) + '</div></span>' + (b != null ? '<span class="lt">Best ' + b + '%</span>' : '') + '</a>';
      }).join('') + '<p class="small">' + R.finals + '.</p></div>');
  }
  var AMCAP = ["Speech, religion, press, assembly, and petition", "Keep and bear arms", "No soldiers housed in your home", "No unreasonable searches and seizures", "Plead the Fifth; due process (federal)", "Speedy public trial, jury, and a lawyer", "Jury trials in civil cases", "No cruel and unusual punishment", "Rights beyond the ones listed", "Leftover powers go to the states or the people", "Limits lawsuits against states", "Separate electoral votes for President and Vice President", "Abolished slavery", "Citizenship, equal protection, due process (states)", "No denying the vote because of race", "Federal income tax", "The people elect senators", "Prohibition (banned alcohol)", "Women’s right to vote", "New terms start in January (lame duck)", "Ended Prohibition", "Two-term limit for the President", "Electoral votes for Washington, D.C.", "No poll taxes", "Presidential succession and disability", "Voting age 18", "Congress’s pay raises wait until after an election"];
  var ONLIST = [1, 2, 4, 5, 6, 8, 9, 10, 13, 14, 15, 17, 19, 22, 24, 25, 26];
  GV.AMCAP = AMCAP;      // class games (class.js): Crack the Vault shows these captions
  function numGallery() {
    return '<div class="card"><h3 class="ch">🔢 Remember the number</h3><p class="small">Each picture builds the amendment’s number into a memory hook. Tap one to see it big. ⭐ = on your teacher’s list.</p><div class="numgrid">' + AMCAP.map(function (c, i) { var n = i + 1; return '<button class="numt zoomimg" data-src="img/num/' + n + '.jpg"><img src="img/num/' + n + '.jpg?v=1" alt="" loading="lazy" onerror="this.parentNode.remove()"><span><b>' + n + (ONLIST.indexOf(n) >= 0 ? ' ⭐' : '') + '</b> ' + c + '</span></button>'; }).join('') + '</div></div>';
  }
  function raStudy(id) {
    var a = raById(id); if (!a) return raHome();
    var boxes = raBoxes(a), groups = [], last = null;
    boxes.forEach(function (b) { if (!last || last.n !== b[0]) { last = { n: b[0], rows: [] }; groups.push(last); } last.rows.push(b); });
    var body = a.kind === 'cases' ? a.cases.map(function (id2) { var c = (GV.cases || []).filter(function (x) { return x.id === id2; })[0]; return c ? caseCard(c, GV.ra.cases[id2]) + '<div class="actions" style="margin:-6px 0 18px"><a class="btn" href="#ra/' + id + '/c/' + id2 + '">❓ Quiz me on ' + esc(c.name.split(' v. ')[0]) + '</a></div>' : ''; }).join('') : groups.map(function (g) {
      var head = '';
      return (head ? '<h3 class="ch" style="margin-top:16px">⚖️ ' + esc(head) + '</h3>' : '') + g.rows.map(function (b) {
        var lab = a.kind === 'cases' ? b[1].split(': ').slice(1).join(': ') : b[1]; lab = lab.charAt(0).toUpperCase() + lab.slice(1);
        var ai = a.id === 'amend' ? GV.ra.amend.map(function (r) { return r[0]; }).indexOf(b[0]) : -1, apic = ai >= 0 && a.refs ? '<button class="ampic zoomimg" data-src="img/amend/' + a.refs[ai] + '.jpg"><img src="img/amend/' + a.refs[ai] + '.jpg?v=1" alt="" loading="lazy" onerror="this.parentNode.remove()"></button>' : '';
        return '<div class="trap' + (ai >= 0 ? ' amrow' : '') + '">' + apic + '<div><b>' + esc(lab) + '</b><br>' + b[2] + ' ' + sayBtn(lab + '. ' + b[2]) + (b[3] ? '<div class="msg info" style="margin-top:6px">📚 ' + b[3] + '</div>' : '') + '</div></div>';
      }).join('');
    }).join('');
    page(['#ra', 'Rolling Assessments'], '<div class="card"><h2>' + a.icon + ' ' + a.name + '</h2><div class="lead">' + raWhen(a) + '</div>' + (a.note ? '<p class="small">' + a.note + '</p>' : '') +
      '<div class="actions"><a class="btn primary" href="#ra/' + id + '/test">📝 Practice it like the test</a>' + (raHasQ(a) ? '<a class="btn primary" href="#ra/' + id + '/practice">🎯 Practice test (20 questions)</a>' : '') + '<a class="btn" href="#ra/' + id + '/drill">❓ Quick drill</a>' + (a.kind === 'cases' ? '<a class="btn" href="#cases">⚖️ More on each case</a>' : '') + '</div>' +
      (raHasQ(a) ? '<div class="small" style="margin-top:10px">Quiz me on one ' + (a.id === 'articles' ? 'article' : a.id === 'amend' ? 'amendment' : a.refs ? 'document' : 'case') + ':</div><div class="chips">' + (a.cases || a.refs).map(function (r) { var b = store.best['rac-' + r]; return '<a class="chipbtn" href="#ra/' + id + '/c/' + r + '">' + esc(a.id === 'articles' ? artName(r) : a.id === 'amend' ? amName(r).replace(' Amendment', '').replace(' (the five freedoms)', ': five freedoms').replace(' clause', '') : a.refs ? refName(r).replace('Federalist No. ', 'Fed ').replace('Letter from a Birmingham Jail', 'Birmingham Jail') : caseName(r).split(' v. ')[0].replace('New York Times Co.', 'NYT')) + (b != null ? ' · ' + b + '%' : '') + '</a>'; }).join('') + '</div>' : '') + '</div>' +
      (id === 'amend' ? numGallery() : '') + (a.kind === 'cases' ? body : '<div class="card"><h3 class="ch">📖 What to know</h3>' + (id === 'articles' ? '<p class="small">🧠 ' + GV.ra.articlesHook + '</p>' : '') + body + '</div>'));
  }
  /* quick multiple-choice drill built from the boxes */
  function raDrillItems(a) {
    var R = GV.ra, out = [];
    function mk(q, right, pool, why) { var o = shuffle(pool.filter(function (p) { return p[0] !== right[0] && p[1] !== right[1]; })).slice(0, 3); if (o.length < 3) return; out.push({ q: q, ch: [{ t: right[1], ok: true, why: why || 'Yes.' }].concat(o.map(function (p) { return { t: p[1], ok: false, why: p[0] ? (p[0].length > 60 ? 'That one goes with something else on this test.' : 'That is ' + p[0] + '.') : 'No case on this test had that vote.' }; })) }); }
    if (a.id === 'articles') {
      var f = R.articles.map(function (r) { return [r[0], r[1]]; }), nm = R.articles.map(function (r) { return [r[1], r[0]]; });
      R.articles.forEach(function (r) { mk('What is the main focus of ' + r[0] + '?', [r[0], r[1]], f, r[0] + ': ' + r[2]); mk('Which article? ' + r[2], [r[1], r[0]], nm, r[0] + ' is about ' + r[1].toLowerCase()); });
    } else if (a.id === 'amend') {
      var ans = R.amend.map(function (r) { return [r[0], r[1]]; }), nms = R.amend.map(function (r) { return [r[1], r[0]]; });
      R.amend.forEach(function (r) { mk('What does the ' + r[0] + ' say?', [r[0], r[1]], ans, r[0] + ': ' + r[1]); if (!/clause|five freedoms/.test(r[0])) mk('Which amendment? ' + r[1], [r[1], r[0]], nms.filter(function (p) { return !/clause|five freedoms/.test(p[1]); }), r[0] + '.'); });
    } else if (a.kind === 'cases') {
      var cs = a.cases.map(function (id) { return { id: id, n: caseName(id), c: R.cases[id] }; });
      var byBg = cs.map(function (x) { return [x.c.bg, x.n]; }), byRule = cs.map(function (x) { return [x.c.rule, x.n]; }), byVote = cs.map(function (x) { return [x.n, x.c.vote]; });
      cs.forEach(function (x) {
        mk('Which case? ' + x.c.bg, [x.c.bg, x.n], byBg, x.n + ': ' + x.c.rule);
        mk('Which case had this ruling? ' + x.c.rule, [x.c.rule, x.n], byRule, x.n + '.');
        if (!/Unanimous/.test(x.c.vote) || x.id === 'brown') mk('What was the vote in ' + x.n + '?', [x.n, x.c.vote], byVote.filter(function (p) { return p[1].slice(0, 3) !== x.c.vote.slice(0, 3); }).concat([['', '8–1']]), x.n + ': ' + x.c.vote + '.' + (x.c.alt ? ' 📚 ' + x.c.alt : ''));
      });
    } else {
      var db = R.docs.map(function (d) { return [d.big, d.name]; }), dk = [];
      R.docs.forEach(function (d) { d.key.forEach(function (k) { dk.push([k, d.name]); }); });
      R.docs.forEach(function (d) { mk('Which document? ' + d.big, [d.big, d.name], db, d.name + ': ' + d.big); var k = shuffle(d.key)[0]; mk('Which document says this? ' + k, [k, d.name], dk.filter(function (p) { return p[1] !== d.name; }).concat([[k, d.name]]), d.name + '.'); });
    }
    return out;
  }
  var AMQ = { scotus1: 'q1', scotus2: 'q2', docs: 'qd', amend: 'qa', articles: 'qr' };
  function raHasQ(a) { return !!(a.cases || (a.refs && GV.ra[AMQ[a.id]])); }
  function amName(id) { var a = raById('amend'), i = a && a.refs ? a.refs.indexOf(id) : -1; return i >= 0 ? GV.ra.amend[i][0] : ''; }
  function artName(id) { if (id === 'aoc') return 'Articles of Confederation'; var a = raById('articles'), i = a && a.refs ? a.refs.indexOf(id) : -1; return i >= 0 ? GV.ra.articles[i][0] : ''; }
  function refName(id) { if (/^a\d/.test(id)) return amName(id); if (/^art\d|^aoc$/.test(id)) return artName(id); var d = (GV.docs || []).filter(function (x) { return x.id === id; })[0]; return d ? d.name : caseName(id); }
  GV.refName = refName;      // class games (class.js): Amendment Auction card names
  function raAuthored(a, ref) {
    var out = [], refs = ref ? [ref] : (a.cases || a.refs || []);
    ((GV.ra && GV.ra[AMQ[a.id]]) || []).forEach(function (x) { if (refs.indexOf(x.ref) >= 0) out.push({ u: 3, lvl: x.k === 'apply' || x.k === 'compare' ? 2 : 1, q: x.q, tag: refName(x.ref), ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) }); });
    (GV.caseQ || []).forEach(function (x, i) { if (refs.indexOf(x.ref) >= 0 && !qo(x.q)) out.push(xItem(i)); });
    return out;
  }
  function raPractice(id, ref) {
    var a = raById(id); if (!a || !(a.cases || a.refs)) return raHome();
    var title = ref ? refName(ref) : a.name.replace(/ \(\d cases\)/, '') + ': practice test';
    function make() { var au = raAuthored(a, ref), gen = raDrillItems(a); if (ref) { var nm = a.id === 'articles' ? artName(ref) : a.id === 'amend' ? amName(ref) : a.refs ? GV.ra.docs[a.refs.indexOf(ref)].name : caseName(ref); gen = gen.filter(function (g) { return g.ch[0].t === nm || g.q.indexOf(nm) >= 0; }); } return pickN(au, ref ? 10 : 16).concat(pickN(gen, ref ? 2 : 4)); }
    runQuiz({ title: title, key: ref ? 'rac-' + ref : 'rap-' + id, back: ['#ra/' + id, a.name], items: shuffle(make()), remake: function () { return shuffle(make()); } });
  }
  function raDrill(id) {
    var a = raById(id); if (!a) return raHome();
    var all = raDrillItems(a);
    runQuiz({ title: a.name + ': quick drill', key: 'rad-' + id, back: ['#ra/' + id, a.name], items: pickN(all, 12), remake: function () { return pickN(raDrillItems(a), 12); } });
  }
  /* paper-style practice: one box at a time, reveal, mark yourself */
  function raTest(id) {
    var a = raById(id); if (!a) return raHome();
    var boxes = a.id === 'amend' ? raBoxes(a) : raBoxes(a), k = 0, got = 0;
    function show() {
      if (k >= boxes.length) {
        var pct = Math.round(got / boxes.length * 100), sc = '';
        if (a.scale) { var s = a.scale.filter(function (x) { return got >= x[0]; })[0]; sc = ' On your teacher’s scale that is <b>' + s[1] + ' out of 10</b>.'; }
        if (store.best['ra-' + id] == null || pct > store.best['ra-' + id]) store.best['ra-' + id] = pct; save();
        page(['#ra/' + id, a.name], '<div class="card score"><div class="small">' + a.name + '</div><div class="big">' + got + ' / ' + boxes.length + '</div><p>' + pct + '% of the boxes.' + sc + '</p><div class="actions" style="justify-content:center"><button class="btn primary" id="again">Try again</button><a class="btn" href="#ra/' + id + '">Study sheet</a></div></div>');
        if (pct >= 90) confetti();
        document.getElementById('again').onclick = function () { raTest(id); };
        return;
      }
      var b = boxes[k];
      page(['#ra/' + id, a.name], '<div class="card"><div class="qtop"><span>' + a.name + ': practice it like the test</span><span>' + (k + 1) + ' / ' + boxes.length + '</span></div><div class="bar"><i style="width:' + (k / boxes.length * 100) + '%"></i></div>' +
        '<div class="qtxt">' + esc(b[1]) + ' ' + sayBtn(b[1]) + '</div><p class="small">Say it or write it on paper first. Then check.</p><div id="ans"><div class="actions"><button class="btn primary" id="show">Show the answer</button></div></div></div>');
      document.getElementById('show').onclick = function () {
        document.getElementById('ans').innerHTML = '<div class="model">' + b[2] + ' ' + sayBtn(b[2]) + '</div>' + (b[3] ? '<div class="msg info">📚 ' + b[3] + '</div>' : '') + '<p><b>Did you get the main idea?</b></p><div class="actions"><button class="btn primary" id="y">✅ Yes</button><button class="btn" id="n">🔁 Not yet</button></div>';
        document.getElementById('y').onclick = function () { got++; k++; show(); };
        document.getElementById('n').onclick = function () { k++; show(); };
      };
    }
    show();
  }

  // 👥 Class games (2026-12-11): loaded only when someone opens them (class.js, cg-data.js)
  // Solo games (class.js soloIds, in its menu order). Keep in step with class.js GROUPS.
  var SOLO_GAMES = [['vault', '🔐', 'Crack the Vault'], ['tug', '🪢', 'Founders’ Tug-of-War'], ['flaw', '🧩', 'Fix the Flaw'], ['fed', '🎚️', 'Federalism Slider'], ['triangle', '🔺', 'Iron Triangle'], ['court', '⚖️', 'Supreme Court in Session'], ['branch', '🏛️', 'Three Branches'], ['bill', '📜', 'Bill’s Journey'], ['race', '🗳️', 'Race to 270'], ['rights', '🧱', 'Rights Map'], ['auction', '💎', 'Amendment Auction'], ['lines', '🗺️', 'Draw the Lines'], ['poll', '📊', 'Poll Lab'], ['budget', '💵', 'Budget Battle'], ['chart', '📈', 'Chart Challenge']];
  function classGames(which) {
    function go() { if (window.GOVGAMES) window.GOVGAMES[which](app); else page(['#', 'Home'], '<div class="card">The class games could not load. Check the internet and try again.</div>'); }
    if (window.GOVGAMES) return go();
    app.innerHTML = '<div class="card">Loading the class games…</div>';
    var files = ['cg-data.js?v=3', 'cg-data2.js?v=2', 'class.js?v=7'], k = 0;
    (function next() { if (k >= files.length) return go(); var sc = document.createElement('script'); sc.src = files[k++]; sc.onload = next; sc.onerror = go; document.body.appendChild(sc); })();
  }
  GV.ui.runQuiz = runQuiz; GV.ui.page = page; GV.ui.dia = dia; GV.ui.st = function () { return store; }; GV.ui.save = save; GV.ui.units = UNITS; GV.ui.on = on; GV.ui.confetti = confetti; GV.ui.U = U; GV.ui.weighted = weighted; GV.ui.fromKey = fromKey; GV.ui.unitItems = unitItems; GV.ui.ready = ready; GV.ui.bankKeys = bankKeys;      // for exam.js (2026-12-11)
  /* ---------- 2026-12-11 shared study tools (kit/arcade.js, kit/present.js, kit/printtest.js): this site's questions and cards in the kit's common format ---------- */
  function kItem(it) { return { q: it.q, c: it.ch.map(function (c) { return c.t; }), a: 0, whys: it.ch.map(function (c) { return c.why; }), pic: it.s && GV.g ? GV.g(it.s) : '' }; }      // right answer first here; the kit shuffles
  function arcadeTiles(pre, post) { return on('arcade') && window.KARC ? [{ href: pre + 'drag' + post, icon: KARC.tile('capitol', 'drag').icon, name: KARC.tile('capitol', 'drag').name + mk('arcade'), sub: KARC.tile('capitol', 'drag').sub }, { href: pre + 'cones' + post, icon: KARC.tile('capitol', 'cones').icon, name: KARC.tile('capitol', 'cones').name + mk('arcade'), sub: KARC.tile('capitol', 'cones').sub }] : []; }
  function kitTool(p) {
    var u = +p[p[0] === 'arcade' ? 2 : 1] || 0, units = ALL.filter(ready), back = u ? ['#u/' + u, 'Unit ' + u] : ['#', 'Home'];
    if (u && units.indexOf(u) < 0) return page(['#', 'Home'], F && F.closed ? F.closed : '<div class="card">That unit isn’t open yet.</div>');
    page(null, '<div id="kit-tool"></div>'); var el = document.getElementById('kit-tool');
    if (p[0] === 'arcade' && window.KARC) return KARC.mount(el, { theme: 'capitol', game: p[1], title: u ? 'Unit ' + u + ': ' + UNITS[u].name : 'Every open unit', back: back, readAloud: true, other: '#arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (u ? '/' + u : ''),
      items: [].concat.apply([], (u ? [u] : units).map(function (n) { return unitItems(n); })).map(kItem) });
    if (p[0] === 'present' && window.KPRES && u) return on('u' + u + '.cards') ? KPRES.mount(el, { title: 'Unit ' + u + ' flashcards', back: back, readAloud: true, labels: ['Term', 'Definition'], cards: U(u).cards.filter(function (c) { return !qo(c[0]); }) }) : page(back, F.closed);
    if (p[0] === 'printtest' && window.KPRINT) return KPRINT.mount(el, { title: 'AP Government practice test', back: ['#', 'Home'], units: units.map(function (n) { return { id: n, name: 'Unit ' + n + ': ' + UNITS[n].name, items: unitItems(n).map(kItem) }; }) });
    page(['#', 'Home'], '<div class="card">This tool could not load. Check the internet and try again.</div>');
  }
  function route() {
    stopTalk(); clearInterval(timerId);
    var h = location.hash.replace(/^#\/?/, ''), p = h.split('/');
    try {
      if (!h) return home();
      if (p[0] === 'g') return groupPage(p[1]);
      if (p[0] === 'go') return home(p.slice(1));
      if (p[0] === 'all') return homeAll();
      if (F && (p[0] === 'solo' ? !on('solo') : (p[0] === 'class' || /^join/.test(p[0])) && !on('class'))) return page(['#', 'Home'], F.closed);      // Teacher Portal switches (2026-12-11)
      if (p[0] === 'class' || p[0] === 'solo' || /^join/.test(p[0])) return classGames(/^join/.test(p[0]) ? 'join' : p[0] === 'solo' ? 'solo' : 'host');
      var gid = { final: 'final', review: 'review', graphs: 'graphs', graph: 'graphs', sheet: 'sheet', ra: 'ra', cases: 'cases', case: 'cases', docs: 'docs', doc: 'docs', u: 'u' + p[1],
        quiz: 'u' + p[1] + (p[2] === 'hard' ? '.hard' : '.quiz'), arcade: 'arcade', present: 'present', printtest: 'printtest', cards: !p[1] || p[1] === 'all' ? 'cardsall' : 'u' + p[1] + '.cards', frq: p[1] ? 'u' + p[1] + '.frq' : 'frq', stim: 'stim', essay: 'essay', mock: 'mock', daily: 'daily', skills: 'skills', write: 'write', night: 'night', examday: 'examday', plan: 'plan' }[p[0]];
      if (F && gid && !on(gid)) return page(['#', 'Home'], F.closed);      // a student following an old link to something that's off
      if (p[0] === 'u') return unitPage(+p[1], p[2] || '');
      if (p[0] === 'arcade' || p[0] === 'present' || p[0] === 'printtest') return kitTool(p);
      if (p[0] === 'quiz') return quizRoute(+p[1], p[2], p[3]);
      if (p[0] === 'final') return finalPage();
      if (p[0] === 'review') return reviewPage();
      if (p[0] === 'cards') return cardsPage(p[1] || 'all');
      if (p[0] === 'frq') return p.length >= 3 ? (GV.exam ? GV.exam.frq(+p[1], +p[2]) : frqPage(+p[1], +p[2])) : frqList(p[1] ? +p[1] : 0);
      if (p[0] === 'mock' && GV.mock) return GV.mock.route(p);
      if (p[0] === 'plan' && GV.plan) return GV.plan.page();      // Study plan to the exam (plan.js, 2026-12-16)
      if (p[0] === 'examday' && GV.examday) return GV.examday.page();      // How the exam works (examday.js, 2026-12-16)
      if (p[0] === 'night' && GV.night) return GV.night.page();      // Night before the exam (night.js, 2026-12-16)
      if (p[0] === 'daily' && GV.skills) return GV.skills.page();      // Daily 10 + AP skills (daily.js, 2026-12-12)
      if (p[0] === 'skills' && GV.skills) return GV.skills.skillsPage(p);
      if (p[0] === 'write' && GV.write) return GV.write.route(p);      // Writing practice (write.js, 2026-12-12)
      if (p[0] === 'stim' && GV.exam) return GV.exam.stim(p);
      if (p[0] === 'essay' && GV.exam) return GV.exam.essay(p);
      if (p[0] === 'graphs') return graphsPage();
      if (p[0] === 'graph') return graphPage(p[1]);
      if (p[0] === 'sheet') return sheetPage();
      if (p[0] === 'progress') return progressPage();
      if (p[0] === 'lab') return labPage(p[1]);
      if (p[0] === 'ra') return !p[1] ? raHome() : p[2] === 'drill' ? raDrill(p[1]) : p[2] === 'test' ? raTest(p[1]) : p[2] === 'practice' ? raPractice(p[1]) : p[2] === 'c' ? raPractice(p[1], p[3]) : raStudy(p[1]);
      if (p[0] === 'cases') return refList('case');
      if (p[0] === 'docs') return refList('doc');
      if (p[0] === 'case') return refPage('case', p[1]);
      if (p[0] === 'doc') return refPage('doc', p[1]);
      if (p[0] === 'match') return matchQuiz(p[1], p[2]);
      home();
    } catch (e) { console.error(e); page(['#', 'Home'], '<div class="card">Something went wrong on this page. <a href="#">Go home</a></div>'); }
  }
  /* ---------- groups (kit/groups.js, 2026-12-15): the course home asks "What do you want to do?" with Learn / Practice / Simulators / Games / Quiz ---------- */
  function kgActs() {
    var L = [], seen = {};
    function add(g, u, href, t, d) { var k = g + '|' + u + '|' + href; if (seen[k]) return; seen[k] = 1; L.push({ g: g, u: u, href: href, t: t, d: d || '' }); }
    function txt(x) { return String(x || '').replace(/<[^>]*>/g, ''); }
    ALL.filter(ready).forEach(function (n) {
      var m = UNITS[n], d = U(n), labs = GV.labOrder.filter(function (id) { return GV.labs[id].unit === n; }), gr = Object.keys(GV.graphUnit).filter(function (g) { return GV.graphUnit[g] === n; });
      add('learn', n, '#u/' + n, 'Unit ' + n + ' overview: ' + m.name, 'Every part of the unit in one place.');
      add('learn', n, '#u/' + n + '/learn', 'Unit ' + n + ' lessons', d.notes.length + ' lessons with key terms and diagrams.');
      if (on('u' + n + '.cards')) add('practice', n, '#cards/' + n, 'Flashcards: Unit ' + n, d.cards.length + ' cards.');
      if (on('present') && window.KPRES && on('u' + n + '.cards')) add('practice', n, '#present/' + n, 'Present the cards: Unit ' + n, 'For class: one big card at a time.');
      if (on('u' + n + '.quiz')) add('tests', n, '#quiz/' + n, 'Quick quiz: Unit ' + n, '10 from the whole unit.');
      if (d.q.some(function (x) { return x.lvl === 2; }) && on('u' + n + '.hard')) add('tests', n, '#quiz/' + n + '/hard', 'AP-level challenge: Unit ' + n, '10 harder questions.');
      if (GV.exam && on('stim') && GV.exam.count(n)) add('practice', n, '#stim/u/' + n, 'Charts, maps & cartoons: Unit ' + n, GV.exam.count(n) + ' AP-style questions with a stimulus.');
      if (d.frq && d.frq.length && on('u' + n + '.frq')) add('practice', n, '#frq/' + n, 'Free response: Unit ' + n, d.frq.length + ' AP-style questions, scored with the AP rubric.');
      labs.forEach(function (id) { add('labs', n, '#lab/' + id, txt(GV.labs[id].name), 'Hands-on lab.'); });
      if (on('graphs')) gr.forEach(function (g) { add('labs', n, '#graph/' + g, txt(GV.graphNames[g]), 'Diagram to show and explain.'); });
      arcadeTiles('#arcade/', '/' + n).forEach(function (t) { add('games', n, t.href, txt(t.name), t.sub); });
    });
    GV.labOrder.forEach(function (id) { if (!ready(GV.labs[id].unit)) add('labs', 0, '#lab/' + id, txt(GV.labs[id].name), 'Hands-on lab.'); });
    [['cases', '#cases', 'Required cases', 'The 14 Supreme Court cases you must know.'], ['docs', '#docs', 'Required documents', 'The 13 required documents.'], ['sheet', '#sheet', 'Cheat sheet', 'The key facts on one page.']].forEach(function (x) { if (on(x[0])) add('learn', 0, x[1], x[2], x[3]); });
    if (on('graphs')) add('labs', 0, '#graphs', 'Diagrams', 'Every diagram, ready to show and explain.');
    [['daily', '#daily', 'Daily 10', '10 questions a day.'], ['plan', '#plan', 'Study plan to May 4', 'A plan counted back from the exam.'], ['examday', '#examday', 'How the exam works', 'Pacing and a start plan for every part.'], ['night', '#night', 'Night before the exam', 'A short plan for the evening before.'], ['skills', '#skills', 'My AP skills', 'See which AP skills are strong.'], ['write', '#write', 'Writing practice', 'Build your writing step by step.'], ['frq', '#frq', 'Free-response practice', 'AP-style questions with the AP rubric.'],
      ['stim', '#stim', 'Charts, maps & cartoons', 'AP-style stimulus questions.'], ['essay', '#essay', 'Argument Essay builder', 'Plan and write the argument essay.'], ['cardsall', '#cards/all', 'All flashcards', 'Every deck.'], ['review', '#review', 'Review my mistakes', 'Questions you missed wait here.']].forEach(function (x) { if (on(x[0])) add('practice', 0, x[1], x[2], x[3]); });
    if (GV.ra && on('ra')) add('practice', 0, '#ra', 'Rolling Assessments', 'Study what is coming up in your class.');
    add('practice', 0, '#progress', 'My progress', 'See what you have tried.');
    [['final', '#final', 'Practice final', 'Questions from every unit, with a score by unit.'], ['mock', '#mock', 'Full mock exam', 'A full-length practice exam.'], ['printtest', '#printtest', 'Print a practice test', 'With an answer key.']].forEach(function (x) { if (on(x[0])) add('tests', 0, x[1], x[2], x[3]); });
    if (on('solo')) { add('games', 0, '#solo', 'All solo games', 'Play on your own, at your own pace.'); SOLO_GAMES.forEach(function (x) { add('games', 0, '#solo/' + x[0], txt(x[2]), 'Solo game.'); }); arcadeTiles('#arcade/', '').forEach(function (t) { add('games', 0, t.href, txt(t.name), t.sub + ' (every open unit)'); }); }
    if (on('class')) { add('games', 0, '#join', 'Join a class game', 'Type the code on the board.'); add('games', 0, '#class', 'Run a class game', 'For teachers: put a game on the board.'); }
    return L;
  }
  function groupOf(hash) {
    var p = (hash || '#').replace(/^#\/?/, '').split('/'), k = p[0].replace(/\?.*/, '');
    if (k === 'g') return p[1];
    if (k === 'u') return { sim: 'labs', practice: 'practice', quiz: 'tests', games: 'games' }[p[2]] || 'learn';
    return { cases: 'learn', case: 'learn', docs: 'learn', doc: 'learn', sheet: 'learn', lab: 'labs', graphs: 'labs', graph: 'labs',
      daily: 'practice', night: 'practice', examday: 'practice', plan: 'practice', skills: 'practice', write: 'practice', frq: 'practice', stim: 'practice', essay: 'practice', cards: 'practice', present: 'practice', review: 'practice', progress: 'practice', ra: 'practice', match: 'practice',
      solo: 'games', join: 'games', class: 'games', arcade: 'games', quiz: 'tests', final: 'tests', mock: 'tests', printtest: 'tests' }[k] || null;
  }
  function groupPage(g) { page(null, KG.hub(g)); document.title = (KG.GROUPS.filter(function (x) { return x.id === g; })[0] || { name: 'Activities' }).name + ' · ' + document.title.replace(/^.* · /, ''); }
  KG.init({ app: app, site: 'apgov', units: ALL.filter(ready).map(function (n) { return { n: n, name: UNITS[n].name }; }), acts: kgActs, groupOf: groupOf, rerender: function () { route(); } });

  window.addEventListener('hashchange', route);
  route(); KG.sync();
})();
