/* asl.cool/apush — engine (AP U.S. History review; started from the AP Human Geography engine 2026-12-12) */
(function () {
  var app = document.getElementById('app');
  US.labs = US.labs || {}; US.labOrder = US.labOrder || []; US.drill = US.drill || {}; US.drillOrder = US.drillOrder || [];
  var KEY = 'aslcool-apush-v1';
  var store = { best: {}, bank: {}, cards: {}, frq: {}, tally: {}, seen: {}, daily: {}, exam: {}, frqtxt: {}, acts: {}, passport: { seen: {} } };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) for (var k in store) if (sv[k]) store[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pct(n) { return Math.round(n) + '%'; }

  var UNITS = [
    null,
    { n: 1, name: 'Period 1: 1491–1607', short: 'Contact and conquest', yrs: '1491–1607', color: '#f2668b', emoji: '🌎', w: '4–6%', wt: 5, blurb: 'Native American societies, European exploration, the Columbian Exchange, and the Spanish colonial system.' },
    { n: 2, name: 'Period 2: 1607–1754', short: 'Colonial America', yrs: '1607–1754', color: '#f5c537', emoji: '⛵', w: '6–8%', wt: 7, blurb: 'English, French, Spanish, and Dutch colonies; colonial regions; Atlantic trade; slavery; and colonial society.' },
    { n: 3, name: 'Period 3: 1754–1800', short: 'Revolution and a new nation', yrs: '1754–1800', color: '#3ecf8e', emoji: '🔔', w: '10–17%', wt: 13.5, blurb: 'The Seven Years’ War, the road to revolution, independence, the Articles, the Constitution, and the early republic.' },
    { n: 4, name: 'Period 4: 1800–1848', short: 'The early republic', yrs: '1800–1848', color: '#a685f2', emoji: '🗳️', w: '10–17%', wt: 13.5, blurb: 'Jefferson to Jackson, the Market Revolution, expanding democracy, reform movements, and the South.' },
    { n: 5, name: 'Period 5: 1844–1877', short: 'Expansion, Civil War, Reconstruction', yrs: '1844–1877', color: '#4ab0f5', emoji: '⚔️', w: '10–17%', wt: 13.5, blurb: 'Manifest Destiny, the sectional crisis, the Civil War, and Reconstruction.' },
    { n: 6, name: 'Period 6: 1865–1898', short: 'The Gilded Age', yrs: '1865–1898', color: '#ff9f43', emoji: '🏭', w: '10–17%', wt: 13.5, blurb: 'The West, the New South, industrial capitalism, labor, immigration, cities, and Gilded Age politics.' },
    { n: 7, name: 'Period 7: 1890–1945', short: 'Empire, reform, depression, war', yrs: '1890–1945', color: '#5ee0e0', emoji: '📻', w: '10–17%', wt: 13.5, blurb: 'Imperialism, the Progressives, World War I, the 1920s, the Great Depression, the New Deal, and World War II.' },
    { n: 8, name: 'Period 8: 1945–1980', short: 'Cold War and civil rights', yrs: '1945–1980', color: '#ff7eb6', emoji: '🚀', w: '10–17%', wt: 13.5, blurb: 'The Cold War, the postwar economy and culture, civil rights movements, the Great Society, and Vietnam.' },
    { n: 9, name: 'Period 9: 1980–Present', short: 'Toward a new century', yrs: '1980–present', color: '#b5e655', emoji: '💻', w: '4–6%', wt: 5, blurb: 'Reagan and conservatism, the end of the Cold War, a changing economy, immigration, and 21st-century challenges.' }
  ];
  var ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  function U(n) { return US.U[n] || { notes: [], traps: [], cards: [], q: [], frq: [] }; }
  function has(n) { return !!(US.U[n] && US.U[n].q && US.U[n].q.length); }
  function unitOpen(id) { return !window.ASLF || window.ASLF.show(id); }  // 2026-12-11 Teacher Portal: closed units stay out of mixed practice (ids u1..u7 in features.json)
  function ready(n) { return has(n) && unitOpen('u' + n); }
  function qo(t) { return !!(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); }      // per-question switch (2026-12-11): a teacher hid this question
  function qb(t, u) { return window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }   // the teacher's hide button ('' for students)
  var CLOSED_MSG = 'Your teacher hasn’t opened any periods for this yet.';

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
    return { key: u + ':' + i, u: u, t: x.t, lvl: x.lvl || 1, q: x.q, g: x.g, s: x.s, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j], j: j }; }) };
  }
  function unitItems(u, filt) { var out = []; U(u).q.forEach(function (x, i) { if ((!filt || filt(x)) && !qo(x.q)) out.push(item(u, i)); }); return out; }
  function topics(u) { var t = []; U(u).q.forEach(function (x) { if (x.t && t.indexOf(x.t) < 0) t.push(x.t); }); return t.sort(function (a, b) { return parseFloat(a.split('.')[1]) - parseFloat(b.split('.')[1]); }); }
  function topicName(u, t) { var n = U(u).notes.filter(function (x) { return x.h && x.h.indexOf(t + ' ') === 0; })[0]; return n ? n.h : t; }

  /* one multiple-choice question; opts.test = no feedback */

  /* 2026-12-12 mistake replay (kit/mistake.js look; asked for on every study site): on a question where the choices are events with
     dates (when.js, checked by apush-materials/mistake-dates.js), the student's pick (✗) and the right answer (✓) drop onto a small
     timeline at their real years, with the source's year when the question has one, and the gap is labeled. Nothing is saved or sent. */
  function timeReplay(it, right, pick) {
    if (window.KMIST) KMIST.css();
    var W = (US.when || {})[it.key]; if (!W || !right || !pick || right.j == null || pick.j == null) return '';
    var ry = W.d[right.j], py = W.d[pick.j], sy = W.src; if (ry == null || py == null || ry === py) return '';
    var ys = [ry, py].concat(sy ? [sy] : []), lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys), pad = Math.max(4, Math.round((hi - lo) * 0.14));
    lo -= pad; hi += pad;
    function X(y) { return Math.round(40 + (y - lo) / (hi - lo) * 620); }
    var step = [1, 2, 5, 10, 20, 25, 50, 100].filter(function (s) { return (hi - lo) / s <= 8; })[0] || 100, ticks = '';
    for (var t = Math.ceil(lo / step) * step; t <= hi; t += step) ticks += '<line x1="' + X(t) + '" y1="66" x2="' + X(t) + '" y2="74" stroke="currentColor" opacity=".5"/><text x="' + X(t) + '" y="90" text-anchor="middle" font-size="12" fill="currentColor" opacity=".7">' + t + '</text>';
    var gap = Math.abs(py - ry), a = Math.min(X(py), X(ry)), b = Math.max(X(py), X(ry));
    var svg = '<svg class="tlr" viewBox="0 0 700 150" role="img" aria-label="Timeline: your pick ' + py + ', the right answer ' + ry + (sy ? ', the source ' + sy : '') + '">' +
      '<line x1="30" y1="70" x2="670" y2="70" stroke="currentColor" stroke-width="3" opacity=".6"/>' + ticks +
      (sy ? '<g class="m0"><rect x="' + (X(sy) - 7) + '" y="63" width="14" height="14" rx="3" fill="#a4aaca"/><text x="' + X(sy) + '" y="112" text-anchor="middle" font-size="13" font-weight="700" fill="#a4aaca">📜 source, ' + sy + '</text></g>' : '') +
      '<g class="m1"><circle cx="' + X(ry) + '" cy="70" r="11" fill="#6fdc8c"/><text x="' + X(ry) + '" y="75" text-anchor="middle" font-size="13" font-weight="900" fill="#0b2a16">✓</text><text x="' + X(ry) + '" y="44" text-anchor="middle" font-size="14" font-weight="800" fill="#6fdc8c">right, ' + ry + '</text></g>' +
      '<g class="m2"><circle cx="' + X(py) + '" cy="70" r="11" fill="#ff7b8f"/><text x="' + X(py) + '" y="75" text-anchor="middle" font-size="13" font-weight="900" fill="#3a0b14">✗</text><text x="' + X(py) + '" y="' + (sy && Math.abs(X(py) - X(sy)) < 90 ? 138 : 112) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#ff7b8f">your pick, ' + py + '</text></g>' +
      '<g class="m3"><path d="M' + a + ' 22 L' + a + ' 28 L' + b + ' 28 L' + b + ' 22" fill="none" stroke="#ffe49a" stroke-width="2"/><text x="' + ((a + b) / 2) + '" y="17" text-anchor="middle" font-size="13" font-weight="800" fill="#ffe49a">' + gap + (gap === 1 ? ' year' : ' years') + '</text></g></svg>';
    var stem = plain(it.q).replace(/^[\s\S]*?(?=[A-Z][^.?]*\?\s*$)/, ''), extra = '';
    var askCause = /\b(response to|resulted from|caused by|most directly caused|shaped|helped lead to|blamed|weakened|built on|contributed to the trend)\b/i.test(stem);
    var askLater = /\b(later|as a direct result|result of|carried forward|put this idea into action|contributed to)\b/i.test(stem) && !askCause;
    if (sy && askCause && py > sy && ry <= sy) extra = 'Your pick came <b>after</b> the source (' + sy + '), so it could not have caused what the source describes.';
    else if (sy && askLater && py < sy && ry >= sy) extra = 'Your pick came <b>before</b> the source (' + sy + '), so it cannot be a result of it.';
    else if (!sy && askCause && /panic of (\d{4})/i.test(stem) && py > +RegExp.$1) extra = 'Your pick came <b>after</b> the ' + esc(RegExp.lastMatch) + ', so it could not have caused it.';
    return '<div class="kmx"><h4>🕰️ Where your pick lands in time</h4><p class="kmx-sub">Your pick happened in <b>' + py + '</b>, ' + gap + (gap === 1 ? ' year ' : ' years ') + (py > ry ? 'after' : 'before') + ' the right answer (' + ry + ').</p>' + svg +
      '<div class="kmx-row no" style="animation-delay:.2s"><b>✗ ' + py + '</b><span class="kmx-math">' + pick.t + '</span><span class="kmx-res">your pick</span></div>' +
      '<div class="kmx-row ok" style="animation-delay:.5s"><b>✓ ' + ry + '</b><span class="kmx-math">' + right.t + '</span><span class="kmx-res">right</span></div>' +
      (extra ? '<ul class="kmx-diff"><li style="animation-delay:.8s">' + extra + '</li></ul>' : '') + '</div>';
  }
  function mc(el, it, done, opts) {
    opts = opts || {};
    var ch = shuffle(it.ch);
    el.innerHTML = (it.s ? dia(it.s) : '') + '<div class="qtxt">' + it.q + ' ' + sayBtn(it.q + '. ' + ch.map(function (c, i) { return 'ABCD'[i] + '. ' + c.t; }).join('. ')) + '</div>' + (it.key || it.hid ? qb(it.hid || it.q, it.hid ? 'Period ' + it.u + ' study guide term' : 'Period ' + it.u) : '') +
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
          var tr = timeReplay(it, right, c); if (tr) fb += it.g ? '<details class="nsec"><summary>🕰️ Where your pick lands in time</summary>' + tr + '</details>' : tr;
        }
        if (it.g) fb += '<div class="small" style="margin-top:10px">🗺️ The timeline for this idea:</div>' + dia(it.g);
        el.querySelector('.fb').innerHTML = fb;
        done(c.ok, c);
      };
    });
  }
  function tally(k, ok) { var t = store.tally[k] || [0, 0]; t[1]++; if (ok) t[0]++; store.tally[k] = t; save(); }
  US.ui = { timeReplay: timeReplay, esc: esc, shuffle: shuffle, sayBtn: sayBtn, mc: function (el, x, done) { mc(el, { q: x.q, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) }, done); }, tally: tally };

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
      page(o.back, '<div class="card">' + head() + '<div>' + (it.t ? '<span class="tag">Period ' + it.u + ' · ' + esc(it.t) + '</span>' : '') + (it.lvl === 2 ? '<span class="tag hard">AP level</span>' : '') + '</div><div id="q"></div><div class="actions" id="nx"></div></div>');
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
        (units.length > 1 ? '<div style="text-align:left;max-width:520px;margin:10px auto">' + units.map(function (u) { var b = byU[u], p = b[0] / b[1] * 100; return '<div class="prow"><span>' + UNITS[u].emoji + ' Period ' + u + '</span><span>' + b[0] + '/' + b[1] + '</span></div><div class="pbar" style="--uc:' + UNITS[u].color + '"><i style="width:' + p + '%"></i></div>'; }).join('') + '</div>' : '') +
        '<div class="actions" style="justify-content:center"><button class="btn primary" id="again">Try again</button><a class="btn" href="' + o.back[0] + '">Back</a>' + (Object.keys(store.bank).length ? '<a class="btn" href="#review">Review my mistakes</a>' : '') + '</div></div>' +
        (misses.length ? '<div class="card missed"><h3 class="ch">What you missed</h3>' + misses.map(function (l) {
          var r = l.it.ch.filter(function (x) { return x.ok; })[0] || { t: '', why: '' };
          return '<div class="mrow"><div class="mq">' + (l.it.mq || l.it.q) + '</div>' + ((l.it.s || l.it.g) ? dia(l.it.s || l.it.g) : '') + '<div class="mw">You picked: ' + l.picked.t + '. ' + l.picked.why + '</div>' + (l.it.s || l.it.g ? '' : timeReplay(l.it, r, l.picked)) + '<div class="ma">✅ ' + r.t + '</div><div class="mw">' + r.why + ' ' + sayBtn(r.why) + '</div></div>';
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
  /* Semester final (2026-12-12): no class calendar yet, so the student ticks the periods their class has covered (store.sem; default 1-5). */
  var SEM1 = { wt: {} };
  Object.defineProperty(SEM1, 'units', { get: function () { var a = (store.sem && store.sem.length ? store.sem : [1, 2, 3, 4, 5]).filter(function (u) { return u >= 1 && u <= 9; }); return a.length ? a : [1]; } });
  US.SEM1 = SEM1;
  function semLabel() { var a = SEM1.units; return a.length === 1 ? 'Period ' + a[0] : 'Periods ' + a.join(', ').replace(/, (\d)$/, ', and $1').replace(/^(\d), and/, '$1 and'); }
  function inScope(u, x, scope) { return true; }
  function weighted(n, scope) {
    var avail = (scope === 'sem1' ? SEM1.units : ALL).filter(ready), W = function (u) { return UNITS[u].wt; }, tot = 0;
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
  function nextStep() {
    for (var u = 1; u <= 9; u++) if (SEM1.units.indexOf(u) >= 0 && ready(u) && unitBest(u) == null) return ['#u/' + u, UNITS[u].emoji, 'Start ' + UNITS[u].name, 'Read the lessons, then take the quick quiz.'];
    var bank = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); }).length;
    if (bank >= 5) return ['#review', '🔁', 'Review your ' + bank + ' saved mistakes', 'Get them right once and they leave the list.'];
    var low = null; SEM1.units.forEach(function (v) { if (ready(v) && unitBest(v) < 80 && (!low || unitBest(v) < unitBest(low))) low = v; });
    if (low) return ['#u/' + low, UNITS[low].emoji, 'Bring Period ' + low + ' up to 80%', 'Your best so far: ' + unitBest(low) + '%. Try the quiz again.'];
    if (store.best.sem1 == null) return ['#final/sem1', '🎓', 'Take the semester practice final', semLabel() + ', with the why after every answer.'];
    if (!Object.keys(store.frq).length) return ['#frq', '✍️', 'Try a short-answer question', 'Type your answer, then score it with the checklist.'];
    return ['#final/sem1', '🎓', 'Beat your practice final score (' + store.best.sem1 + '%)', 'Try test mode with the timer.'];
  }
  /* home chooser (kit/path.js, same pattern as aphg/apgov). No Canvas course yet (2026-12-12): built from the College Board CED.
     The full home page is homeAll() at #all ("View everything"). */
  function uIcon(u) { return '<b style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;background:' + UNITS[u].color + ';color:#0d0f20;font-size:22px">' + u + '</b>'; }
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
    if (!window.KPATH) return homeAll();
    var ns = nextStep(), bank = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); }).length;
    var open = ALL.filter(function (u) { return has(u) && unitOpen('u' + u); });
    function uSub(u) { var b = unitBest(u); return UNITS[u].short + ' · ' + UNITS[u].w + ' of the exam' + (b != null ? ' · Best ' + b + '%' : ''); }
    function units(hrefOf, only) { return open.filter(function (u) { return !only || only.indexOf(u) >= 0; }).map(function (u) { return { key: 'u' + u, href: hrefOf(u), icon: uIcon(u), label: esc(UNITS[u].name), sub: uSub(u) }; }); }
    var daily = { href: '#daily', icon: '📅', name: 'Daily 10', sub: (store.daily || {}).d === today() ? '✅ Done today' + (streak() ? ' · 🔥 ' + streak() + '-day streak' : '') : '10 quick questions on your weak spots' };
    var review = { href: '#review', icon: '🔁', name: 'Review my mistakes', sub: bank ? bank + ' questions to fix' : 'Questions you miss come here' };
    var solo = [{ href: '#solo', icon: '🎮', name: 'Solo games', sub: 'Pick a game and a period' }].concat(arcadeTiles('#arcade/', ''));
    var tree = { q: 'What are you getting ready for?', opts: [
      { key: 'final', icon: '🎓', label: 'My semester final', sub: 'Pick the periods your class covered (now: ' + semLabel() + ')', next: { q: 'How do you want to study for the final?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Lessons, timelines, key dates', title: 'Go over what you need to know', items: [
          { href: '#sheet', icon: '📅', name: 'Key dates sheet', sub: 'Every period’s timeline on one page' },
          { href: '#graphs', icon: '🗺️', name: 'Timelines', sub: 'One for each period, tap to enlarge' },
          { href: '#cards/sem', icon: '🗂️', name: 'Flashcards for my final', sub: semLabel() }] },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'With the why after every answer', title: 'Practice questions', items: [
          { href: '#final/sem1', icon: '🎓', name: 'Semester practice final', sub: 'Learn mode shows why after each question', best: store.best.sem1 }, daily, review,
          { href: '#frq', icon: '✍️', name: 'Short-answer practice', sub: 'Source-based, like the new AP exam' }] },
        { key: 'essays', icon: '📜', label: 'Essays (DBQ and LEQ)', sub: 'If your final has an essay', title: 'Essay practice', items: [window.ASLF && !window.ASLF.show('dbq') ? null : { href: '#dbq', icon: '📜', name: 'DBQ workshop', sub: 'Step by step, then a timed DBQ with the rubric' }, window.ASLF && !window.ASLF.show('leq') ? null : { href: '#leq', icon: '🧭', name: 'LEQ builder', sub: 'Step by step, then a timed LEQ with the rubric' }].filter(Boolean) },
        { key: 'test', icon: '📝', label: 'Test myself', sub: 'Score at the end', title: 'Test yourself', items: [
          { href: '#final/sem1', icon: '⏱️', name: 'Semester practice final', sub: 'Pick Test mode and the timer', best: store.best.sem1 },
          window.KPRINT ? { href: '#printtest', icon: '🖨️', name: 'Print a practice test', sub: 'On paper, with an answer key' } : null].filter(Boolean) },
        { key: 'unit', icon: '📘', label: 'One period at a time', sub: 'Lessons, practice, and quizzes', next: { q: 'Which period?', opts: units(function (u) { return '#u/' + u; }, SEM1.units) } },
        { key: 'pick', href: '#final/sem1', icon: '☑️', label: 'Change which periods are on my final', sub: 'Now: ' + semLabel() }
      ] } },
      open.length ? { key: 'unit', icon: '📘', label: 'A period test or today’s class', sub: 'Lessons, then check yourself', next: { q: 'Which period?', opts: units(function (u) { return '#u/' + u; }) } } : null,
      { key: 'ap', icon: '🏁', label: 'The AP exam in May', sub: 'All 9 periods: multiple choice and short answer', next: { q: 'How do you want to study for the AP exam?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Timelines, key dates, flashcards', title: 'Go over what you need to know', items: [
          { href: '#sheet', icon: '📅', name: 'Key dates sheet', sub: 'Every period on one page' }, { href: '#graphs', icon: '🗺️', name: 'Timelines', sub: 'One for each period' },
          { href: '#cards/all', icon: '🗂️', name: 'All flashcards', sub: 'Every period together' }] },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'Source-based, like the real exam', title: 'Practice questions', items: [
          { href: '#final/ap', icon: '🏁', name: 'AP practice final', sub: 'All 9 periods, weighted like the AP exam', best: store.best.final }, daily, review] },
        { key: 'write', icon: '✍️', label: 'The writing part', sub: 'Short answer, the DBQ, and the LEQ', title: 'The writing part', items: [
          { href: '#frq', icon: '✍️', name: 'Short-answer practice', sub: 'Type each part, then score it with the checklist' }, window.ASLF && !window.ASLF.show('dbq') ? null : { href: '#dbq', icon: '📜', name: 'DBQ workshop', sub: 'Step by step, then a timed DBQ with the rubric' }, window.ASLF && !window.ASLF.show('leq') ? null : { href: '#leq', icon: '🧭', name: 'LEQ builder', sub: 'Step by step, then a timed LEQ with the rubric' }].filter(Boolean) },
        { key: 'test', icon: '📝', label: 'Test myself', sub: 'Timed, score at the end', title: 'Test yourself', items: [
          { href: '#exam', icon: '🏁', name: 'Practice AP Exam', sub: 'The full exam or any part, timed like May 2027, with a score estimate' },
          { href: '#final/ap', icon: '⏱️', name: 'AP practice final', sub: 'Multiple choice only: pick Test mode and the timer', best: store.best.final },
          window.KPRINT ? { href: '#printtest', icon: '🖨️', name: 'Print a practice test', sub: 'On paper, with an answer key' } : null].filter(Boolean) }
      ] } },
      US.actsOn && US.actsOn() ? { key: 'explore', icon: '✨', label: 'Explore history hands-on', sub: 'Moving maps, election night, decision points, and more', title: 'Explore history', items: US.actsTiles().concat(window.ASLF && !window.ASLF.show('passport') ? [] : [{ href: '#passport', icon: '🛂', name: 'My History passport', sub: 'Stamps for each period you finish' }]) } : null,
      { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'Solo, or with your class', next: { q: 'Who is playing?', opts: [
        { key: 'join', href: '#join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' },
        { key: 'solo', icon: '🎮', label: 'Just me', sub: 'At your own pace', title: 'Games to play on your own', items: solo }
      ] } },
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board', next: { q: 'What do you need?', opts: [
        { key: 'class', href: '#classgames', icon: '📽️', label: 'Run a class game', sub: 'Students join on their own devices' },
        window.KPRES && open.length ? { key: 'present', icon: '🖥️', label: 'Present the flashcards', sub: 'One big card at a time', title: 'Present the flashcards', items: open.map(function (u) { return { href: '#present/' + u, icon: UNITS[u].emoji, name: 'Period ' + u, sub: UNITS[u].yrs }; }) } : null,
        { key: 'show', icon: '🗺️', label: 'Timelines and key dates', sub: 'Show and explain', title: 'Show and explain', items: [{ href: '#graphs', icon: '🗺️', name: 'Timelines', sub: 'Tap one to enlarge it' }, { href: '#sheet', icon: '📅', name: 'Key dates sheet', sub: 'Every period on one page' }].concat(US.actsTiles ? US.actsTiles().filter(function (t) { return /^#(maps|elect|charts|decide)$/.test(t.href); }) : []) },
        window.KPRINT ? { key: 'print', href: '#printtest', icon: '🖨️', label: 'Print a practice test', sub: 'With an answer key' } : null
      ].filter(Boolean) } }
    ].filter(Boolean) };
    page(null, KPATH.render({ base: '#go', all: '#all', key: 'apush', path: path || [], tree: tree,
      top: '<a class="review" href="' + ns[0] + '"><span class="big">' + ns[1] + '</span><span><small>▶ Do this next</small><b>' + esc(ns[2]) + '</b>' + esc(ns[3]) + '</span></a>' }) +
      '<p style="text-align:center;margin:4px 0 0"><a class="small" href="#progress" style="color:inherit">📊 My progress</a>' + (window.ASLF && !window.ASLF.show('passport') ? '' : ' · <a class="small" href="#passport" style="color:inherit">🛂 My History passport</a>') + '</p>');
  }
  function homeAll() {
    var ns = nextStep();
    var tile = function (u) {
      var m = UNITS[u], b = unitBest(u);
      var tp = (US.pics || {})['P' + u + '-TILE'];
      return '<a class="utile" href="#u/' + u + '" style="--uc:' + m.color + '">' + (tp && tp.src ? '<img class="utimg" src="' + esc(tp.src) + '" alt="" loading="lazy">' : '') + '<div class="uicon"><span class="un">' + u + '</span>' + m.emoji + '</div><h3>' + esc(m.short) + '</h3><div class="ut">' + m.yrs + ' · ' + m.w + ' of the exam</div>' + (b != null ? '<div class="best">Best: ' + b + '%</div>' : has(u) ? '' : '<div class="ut">Coming soon</div>') + '</a>';
    };
    var bank = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); }).length;
    var t = 'Study all nine periods of U.S. history, from 1491 to the present. Read the lessons, learn the timeline, practice with sources the way the AP exam does, and take a practice final. Every wrong answer tells you why.';
    page(null, (window.KPATH ? '<p style="margin:0 0 10px"><a class="btn" href="#go">🧭 Not sure where to start? Help me choose</a></p>' : '') +
      '<div class="card hero"><h2>AP U.S. History 🇺🇸</h2><p class="lead">' + t + ' ' + sayBtn(t) + '</p><div class="actions"><a class="btn primary" href="#final/sem1">🎓 Semester practice final</a><a class="btn" href="#final/ap">🏁 AP practice final</a></div></div>' +
      '<a class="review" href="' + ns[0] + '"><span class="big">' + ns[1] + '</span><span><small>▶ Do this next</small><b>' + esc(ns[2]) + '</b>' + esc(ns[3]) + '</span></a>' +
      ((store.daily || {}).d === today() ? '<div class="card" style="padding:12px 16px">✅ Daily 10 done today. 🔥 ' + streak() + '-day streak. <a href="#daily">Do another</a></div>'
        : '<a class="review" href="#daily" style="background:linear-gradient(135deg,#1f8a5b,#2f8fd6)"><span class="big">📅</span><span><small>' + (streak() ? '🔥 ' + streak() + '-day streak' : 'Start a streak') + '</small><b>Daily 10</b>10 quick questions aimed at your weak spots and saved mistakes.</span></a>') +
      KG.home() +
      '<div class="sem">The nine periods</div><div class="utiles">' + ALL.map(tile).join('') + '</div>' +
      (window.KBWAY && KBWAY.homeLink ? KBWAY.homeLink() : ''));
  }

  /* ---------- visual notes (2026-12-10: lesson cards, key-term cards, tap-to-enlarge diagrams) ---------- */
  function dia(id, cls) { return id ? '<div class="gwrap ' + (cls || '') + '"><button class="zoomable" data-dia="' + esc(id) + '" aria-label="Enlarge: ' + esc(US.graphNames[id] || id) + '">' + US.g(id) + '<span class="zbadge">🔍 Tap to enlarge</span></button></div>' : ''; }
  function termOf(x) { var m = /^\s*<b>([^<]{2,70})<\/b>\s*(?:\(([^)]{1,60})\))?\s*[:—–-]?\s*/.exec(x); return m ? { t: m[1], rest: x.slice(m[0].length), alt: m[2] } : null; }
  function boldTerms(list) { var out = []; list.forEach(function (x) { var re = /<b>([^<]{2,40})<\/b>/g, m; while ((m = re.exec(x))) { var t = m[1].replace(/[:.]$/, ''); if (out.indexOf(t) < 0 && !/^(NOT|ONE|ALL|BOTH|LESS|MORE|NO|YES)$/.test(t)) out.push(t); } }); return out; }
  var TOPIC_PICS = [];   // topic pictures in img/t<num>.jpg (none yet)
  /* 2026-12-12 real pictures (pics.js, built from apush-materials/APUSH picture list). Colleen's rules: real pictures first;
     a hard picture sits behind a warning that names WHAT IS SHOWN (dead bodies, death, violence, …) and opens on a tap;
     less troubling pictures of the same event come first; copyright-unclear pictures = a description + a link to the owner. */
  function picsFor(u, num) {
    var P = US.pics || {};
    return Object.keys(P).map(function (k) { return P[k]; }).filter(function (p) { return p.u === u && p.t === num && p.role !== 'banner'; })
      .sort(function (a, b) { return ((a.warn ? 2 : 0) + (a.link ? 1 : 0)) - ((b.warn ? 2 : 0) + (b.link ? 1 : 0)); });
  }
  function warnChips(w) { return (w || []).map(function (x) { return '<span class="cwchip">Shows: ' + esc(x) + '</span>'; }).join(''); }
  function picCredit(p) { return '<span class="pcred">' + esc(p.cred || '') + (p.lic ? ' ' + esc(p.lic) : '') + (p.ocred ? ' ' + esc(p.ocred) : '') + (p.page ? ' <a href="' + esc(p.page) + '" target="_blank" rel="noopener">Source ↗</a>' : '') + '</span>'; }
  function picFig(p) {
    if (p.link) return '<div class="pfig plink"><div class="plinkb"><div class="plt">🖼️ ' + esc(p.title || '') + '</div>' + (p.warn ? '<div>' + warnChips(p.warn) + '</div>' : '') +
      '<p>' + esc(p.cap) + '</p><a class="btn" href="' + esc(p.link) + '" target="_blank" rel="noopener">See it at ' + esc(p.at || 'its owner’s site') + ' ↗</a>' +
      '<div class="pcred">This picture is still under copyright, so you see it on its owner’s site.</div></div></div>';
    var img = '<button class="pzoom" data-pid="' + esc(p.id) + '" aria-label="Enlarge: ' + esc(p.alt) + '"><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="lazy"><span class="zbadge">🔍</span></button>';
    var cap = '<figcaption>' + esc(p.cap) + ' ' + picCredit(p) + '</figcaption>';
    if (p.orig) img = '<div class="pcolor"><div>' + img + '<span class="ptag">' + esc(p.ctag || '🎨 Colorized') + '</span></div><div><button class="pzoom" data-pid="' + esc(p.id) + '-o" aria-label="Enlarge the original black-and-white photo"><img src="' + esc(p.orig) + '" alt="The original black-and-white photograph" loading="lazy"><span class="zbadge">🔍</span></button><span class="ptag">📷 Original</span></div></div>';
    if (!p.warn || !p.warn.length) return '<figure class="pfig">' + img + cap + '</figure>';
    return '<figure class="pfig pwarn"><div class="cwbox"><div class="cwl">⚠️ Content warning</div><div>' + warnChips(p.warn) + '</div><p>' + esc(p.wtext || '') + '</p>' +
      sayBtn('Content warning. ' + (p.wtext || '')) + '<button class="btn cwshow" type="button">Show the picture</button></div><div class="cwpic" hidden>' + img + cap + '</div></figure>';
  }
  function picGallery(u, num) { var ps = picsFor(u, num); return ps.length ? '<div class="pgal">' + ps.map(picFig).join('') + '</div>' : ''; }
  function picThumb(u, num) { var p = picsFor(u, num).filter(function (x) { return x.src && !x.warn; })[0]; return p ? p.src : ''; }
  function openPic(id) {
    var p = (US.pics || {})[id], og = /-o$/.test(id); if (og) { p = (US.pics || {})[id.slice(0, -2)]; if (p) p = { id: id, src: p.orig, alt: 'The original black-and-white photograph: ' + p.alt, cap: p.cap, cred: p.ocred || p.cred, lic: p.lic, page: p.page }; } if (!p) return;
    var ov = document.createElement('div'); ov.className = 'zoomov';
    ov.innerHTML = '<div class="zbar"><b>' + esc(p.alt) + '</b><span><button class="btn" data-x aria-label="Close">✕ Close</button></span></div><div class="pzbig"><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '"><p>' + esc(p.cap) + ' ' + picCredit(p) + '</p></div>';
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    function close() { ov.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key); ov.querySelector('[data-x]').onclick = close;
    ov.onclick = function (e) { if (e.target === ov) close(); };
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.cwshow');
    if (b) { var f = b.closest('.pwarn'); f.querySelector('.cwpic').hidden = false; b.closest('.cwbox').classList.add('opened'); b.remove(); return; }
    var z = e.target.closest && e.target.closest('.pzoom'); if (z) { e.preventDefault(); openPic(z.dataset.pid); }
  });
  function lessonCard(u, n, i, color) {
    var num = (/^(\d+\.\d+)/.exec(n.h) || [])[1] || '', title = n.h.replace(/^\d+\.\d+\s*/, '');
    var terms = [], ideas = [], teacher = [];
    n.b.forEach(function (x) {
      if (/Your teacher|your teacher’s|your class/i.test(x)) { teacher.push(x); return; }
      var t = termOf(x); if (t && t.rest.length > 8) terms.push(t); else ideas.push(x);
    });
    var read = store.seen['n' + u + ':' + i];
    var pic = picThumb(u, num);
    var body = (window.KBWAY ? KBWAY.box(num) : '') + (ideas.length ? '<div class="ideas">' + ideas.map(function (x) { return '<div class="idea">' + x + '</div>'; }).join('') + '</div>' : '') +
      picGallery(u, num) +
      (n.g ? dia(n.g, 'big') : '') +
      (terms.length ? '<div class="tgrid">' + terms.map(function (t, k) { return '<div class="tcard" style="--uc:' + color + '"><div class="tt">' + t.t + (t.alt ? ' <span class="talt">(' + t.alt + ')</span>' : '') + '</div><div class="tb">' + t.rest + '</div></div>'; }).join('') + '</div>' : '') +
      teacher.map(function (x) { return '<div class="tnote">📚 ' + x + '</div>'; }).join('') +
      '<div class="checkme" data-u="' + u + '" data-t="' + num + '"><button class="btn">🧠 Check yourself: one quick question on ' + num + '</button></div>' +
      '<div class="actions"><button class="btn ghost markread" data-k="n' + u + ':' + i + '">' + (read ? '✅ Read' : '☐ Mark as read') + '</button><a class="btn ghost" href="#quiz/' + u + '/t/' + num + '">❓ 10 questions on ' + num + '</a></div>';
    return '<details class="lesson" id="les-' + i + '" style="--uc:' + color + '"' + (i === 0 ? ' open' : '') + '><summary>' + (pic ? '<img class="lthumb" src="' + pic + '" alt="" loading="lazy">' : '') + '<span class="lnum">' + num + '</span><span class="ltitle">' + esc(title) +
      '<span class="lmeta">' + (terms.length ? terms.length + ' key terms' : n.b.length + ' ideas') + (n.g ? ' · 🗺️ ' + esc(US.graphNames[n.g] || 'diagram') : '') + '</span></span>' + (read ? '<span class="lread">✅</span>' : '') + '</summary>' +
      '<div class="lbody">' + sayBtn(n.h + '. ' + n.b.join('. '), 'Read it to me') + body + '</div></details>';
  }
  function periodBanner(u) { var p = (US.pics || {})['P' + u + '-BAN']; return p && p.src ? '<figure class="ubanner"><button class="pzoom" data-pid="' + esc(p.id) + '" aria-label="Enlarge: ' + esc(p.alt) + '"><img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '"></button><figcaption>' + esc(p.cap) + ' ' + picCredit(p) + '</figcaption></figure>' : ''; }
  function unitPage(u, sec) {
    var m = UNITS[u], d = U(u);
    if (!has(u)) { page(['#', 'Home'], '<div class="card"><h2>' + m.emoji + ' ' + m.name + '</h2><p class="lead">This period is still being written. Check back soon!</p></div>'); return; }
    var hard = d.q.filter(function (x) { return x.lvl === 2; }).length;
    var labs = US.labOrder.filter(function (id) { return US.labs[id].unit === u; });
    var gr = Object.keys(US.graphUnit).filter(function (g) { return US.graphUnit[g] === u; });
    var ds = US.drillOrder.filter(function (id) { return US.drill[id].count(u); });
    var nread = d.notes.filter(function (n, i) { return store.seen['n' + u + ':' + i]; }).length;
    var traps = (d.traps || []).map(function (t) { return '<div class="trapc"><div class="trx">❌ ' + t[0] + '</div><div class="trf">✅ ' + t[1] + '</div>' + sayBtn(t[0] + '. ' + t[1]) + '</div>'; }).join('');
    /* 2026-12-11 unit hub (kit/hub.js): Simulators for class first (labs + models to show), then Learn · Practice · Quiz, each on its own page (#u/3/learn) */
    var hub = { base: '#u/' + u, sections: [
      { key: 'sim', title: 'For class', blurb: 'Put it on the board: class games and the timeline.',
        items: [].concat([{ href: '#classgames', icon: '👥', name: 'Class games', sub: 'Everyone plays on their own device; the board shows the game' }], labs.map(function (id) { var l = US.labs[id]; return { href: '#lab/' + id, icon: l.icon, name: esc(l.name), sub: 'Hands-on lab' }; }),
          gr.map(function (g) { return { href: '#graph/' + g, icon: '🗺️', name: esc(US.graphNames[g] || g), sub: 'Timeline to show and explain' }; })) },
      { key: 'learn', note: nread + ' of ' + d.notes.length + ' lessons read', done: nread >= d.notes.length,
        items: (US.SG || []).some(function (x) { return x.u === u; }) ? [{ href: '#sg/' + u, icon: '📋', name: 'Study guide terms', sub: 'Your final’s term list' }] : [],
        html: (gr.length ? '<details class="nsec"><summary>🗺️ The Period ' + u + ' timeline (tap to open)</summary><div class="nbody">' + gr.map(function (g) { return dia(g, 'wide'); }).join('') + '</div></details>' : '') +
          '<div class="sem">📖 Lessons</div><div class="tnav">' + d.notes.map(function (n, i) { var num = (/^(\d+\.\d+)/.exec(n.h) || [])[1] || (i + 1); return '<button class="chipbtn' + (store.seen['n' + u + ':' + i] ? ' on' : '') + '" data-go="' + i + '" title="' + esc(n.h) + '">' + num + '</button>'; }).join('') + '</div>' +
          d.notes.map(function (n, i) { return lessonCard(u, n, i, m.color); }).join('') },
      { key: 'practice', done: false,
        items: [].concat([{ href: '#cards/' + u, icon: '🃏', name: 'Flashcards', sub: d.cards.length + ' cards' }], window.KPRES ? [{ href: '#present/' + u, icon: '🖥️', name: 'Present the cards', sub: 'For class: one big card at a time on the board' }] : [],
          ds.map(function (id) { var dd = US.drill[id]; return { href: '#drill/' + id + '/' + u, icon: dd.icon, name: esc(dd.name), sub: dd.blurb, best: store.best['d-' + id + u] }; })),
        html: traps ? '<div class="sem">⚠️ Common traps: the mistake and the fix</div><div class="trapgrid">' + traps + '</div>' : '' },
      { key: 'quiz', done: unitBest(u) != null,
        items: [].concat([{ href: '#quiz/' + u, icon: '❓', name: 'Quick quiz', sub: '10 from the whole period', best: store.best['u' + u] }],
          hard ? [{ href: '#quiz/' + u + '/hard', icon: '🔥', name: 'AP-level challenge', sub: '10 harder questions', best: store.best['u' + u + 'h'] }] : [],
          d.frq && d.frq.length ? [{ href: '#frq/' + u, icon: '✍️', name: 'Free response', sub: d.frq.length + ' AP-style questions' }] : []) },
      { key: 'games', items: (US.actsUnitLinks ? US.actsUnitLinks(u) : []).concat(arcadeTiles('#arcade/', '/' + u)) }      // 2026-12-11 shared Arcade (kit/arcade.js)
    ] };
    hub.sections[0].items.length > 6 && (hub.simCap = 4); if (sec && !KHUB.has(hub, sec)) sec = '';
    page(sec ? ['#u/' + u, 'Period ' + u] : ['#', 'Home'],
      (sec ? '' : periodBanner(u)) + '<div class="uhero' + (sec ? ' kh-compact' : '') + '" style="--uc:' + m.color + '"><div class="uhe">' + m.emoji + '</div><div><div class="uhn">' + m.yrs + ' · ' + m.w + ' of the AP exam</div><h2>Period ' + u + ': ' + esc(m.short) + '</h2><div class="uhb">' + m.blurb + '</div>' +
      '<div class="pills"><span>📖 ' + d.notes.length + ' topics</span><span>❓ ' + d.q.length + ' questions</span><span>🃏 ' + d.cards.length + ' flashcards</span>' + (gr.length ? '<span>🗺️ timeline</span>' : '') + '<span>✅ ' + nread + ' of ' + d.notes.length + ' read</span></div></div></div>' +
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
    ov.innerHTML = '<div class="zbar"><b>' + esc(US.graphNames[id] || '') + '</b><span><button class="btn" data-z="-1" aria-label="Zoom out">−</button><button class="btn" data-z="1" aria-label="Zoom in">＋</button>' + (US.graphUnit[id] ? '<a class="btn" href="#graph/' + id + '">How to read it</a>' : '') + '<button class="btn primary" data-x aria-label="Close">✕ Close</button></span></div><div class="zarea"><div class="zin">' + US.g(id) + '</div></div>';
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

  function quizRoute(u, mode, t) {
    var m = UNITS[u];
    if (mode === 'hard') return runQuiz({ title: 'Period ' + u + ' AP-level challenge', key: 'u' + u + 'h', back: ['#u/' + u, 'Period ' + u], remake: function () { return pickN(unitItems(u, function (x) { return x.lvl === 2; }), 10); }, items: pickN(unitItems(u, function (x) { return x.lvl === 2; }), 10) });
    if (mode === 't') return runQuiz({ title: topicName(u, t), key: 'u' + u + 't' + t, back: ['#u/' + u, 'Period ' + u], remake: function () { return pickN(unitItems(u, function (x) { return x.t === t; }), 10); }, items: pickN(unitItems(u, function (x) { return x.t === t; }), 10) });
    runQuiz({ title: 'Period ' + u + ': ' + m.name, key: 'u' + u, back: ['#u/' + u, 'Period ' + u], remake: function () { return pickN(unitItems(u), 10); }, items: pickN(unitItems(u), 10) });
  }

  function finalPage(scope) {
    scope = scope === 'ap' ? 'ap' : 'sem1';
    var sem = scope === 'sem1';
    var lead = sem ? 'Multiple choice over the periods on your semester final, weighted the way the AP exam weights them. Tick the periods your class has covered. Most questions start from a source, like the real exam.'
      : 'All 9 periods, weighted the way the AP exam weights them (Periods 1, 2, and 9 count less; Periods 3 to 8 count the most). The real exam has 55 multiple-choice questions in 55 minutes.';
    page(['#', 'Home'], '<div class="card setup"><h2>🎓 Practice final</h2>' +
      '<div class="modebar" style="margin-top:10px"><a class="mode' + (sem ? ' on' : '') + '" href="#final/sem1" style="text-decoration:none">📝 Semester final (' + semLabel() + ')</a><a class="mode' + (sem ? '' : ' on') + '" href="#final/ap" style="text-decoration:none">🏁 Whole AP course (Periods 1–9)</a></div>' +
      '<p class="lead">' + lead + ' ' + sayBtn(lead) + '</p>' +
      (sem ? '<h3>Which periods are on your final?</h3><div class="modebar" id="per">' + ALL.map(function (u) { return '<button class="mode' + (SEM1.units.indexOf(u) >= 0 ? ' on' : '') + '" data-v="' + u + '" aria-pressed="' + (SEM1.units.indexOf(u) >= 0) + '">' + u + ' · ' + UNITS[u].yrs + '</button>'; }).join('') + '</div><p class="small">Not sure? Ask your teacher, or check your class calendar. Many classes reach Period 4 or 5 by the end of the first semester.</p>' : '') +
      '<h3>How long?</h3><div class="modebar" id="len"><button class="mode" data-v="20">20 questions</button><button class="mode" data-v="40">40 questions</button><button class="mode on" data-v="55">55 questions (AP length)</button></div>' +
      '<h3>How?</h3><div class="modebar" id="how"><button class="mode on" data-v="learn">Learn mode: see why after each question</button><button class="mode" data-v="test">Test mode: score at the end</button></div>' +
      '<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="tmr"> Use a timer (AP pace: 1 minute per question)</label>' +
      '<div class="actions"><button class="btn primary" id="start">Start</button></div>' + (store.best[sem ? 'sem1' : 'final'] != null ? '<p class="small">Your best: ' + store.best[sem ? 'sem1' : 'final'] + '%</p>' : '') + '</div>');
    var st = { len: 55, how: 'learn' };
    [['len', 'len'], ['how', 'how']].forEach(function (p) {
      document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (b) { b.onclick = function () { document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); st[p[1]] = p[0] === 'len' ? +b.dataset.v : b.dataset.v; }; });
    });
    document.querySelectorAll('#per .mode').forEach(function (b) { b.onclick = function () {
      var on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      store.sem = [].map.call(document.querySelectorAll('#per .mode.on'), function (x) { return +x.dataset.v; }); save();
      var a = document.querySelector('.modebar a.mode'); if (a) a.textContent = '📝 Semester final (' + semLabel() + ')';
    }; });
    document.getElementById('start').onclick = function () {
      var timed = document.getElementById('tmr').checked;
      if (!weighted(1, scope).length) { page(['#final/' + scope, 'Practice final'], '<div class="card">' + (window.ASLF ? CLOSED_MSG : 'Those periods are still being written. Pick other periods, or check back soon.') + '</div>'); return; }
      runQuiz({ title: (sem ? 'Semester final' : 'AP practice final') + ' (' + st.len + ')', key: sem ? 'sem1' : 'final', back: ['#final/' + scope, 'Practice final'], test: st.how === 'test', minutes: timed ? st.len : 0, items: weighted(st.len, scope), remake: function () { return weighted(st.len, scope); } });
    };
  }

  /* ---------- the class study guide terms (sg.js: US.SG) ---------- */
  function sgOpen(x, u) { return u ? x.u === u : unitOpen('u' + x.u); }  // all-units list: skip closed units
  function sgPage(u) {
    var list = (US.SG || []).filter(function (x) { return sgOpen(x, u); });
    if (!list.length) { page(['#', 'Home'], '<div class="card">' + ((US.SG || []).length && !u ? CLOSED_MSG : 'The study guide terms are coming soon.') + '</div>'); return; }
    var units = [1, 2, 3, 4].filter(function (k) { return unitOpen('u' + k) && (US.SG || []).some(function (x) { return x.u === k; }); });
    var intro = 'Every key term from your Semester 1 study guide, the way your teacher asks for it: the definition, an explanation, a real example, and how it relates to another term. Cover the right side and say each part out loud, then check.';
    page(['#', 'Home'], '<div class="card guide"><h2>📋 Final study guide terms</h2><p class="lead">' + intro + ' ' + sayBtn(intro) + '</p>' +
      '<div class="chips"><a class="chipbtn' + (u ? '' : ' on') + '" href="#sg">All units</a>' + units.map(function (k) { return '<a class="chipbtn' + (u === k ? ' on' : '') + '" href="#sg/' + k + '">Period ' + k + '</a>'; }).join('') + '</div>' +
      '<div class="actions"><a class="btn primary" href="#sgquiz/' + (u || 0) + '">❓ Quiz me on these terms</a><a class="btn" href="#sgcards/' + (u || 0) + '">🃏 Flashcards</a><button class="btn noprint" onclick="print()">🖨️ Print</button></div>' +
      list.map(function (x, i) {
        var prev = i ? list[i - 1].u : 0;
        return (x.u !== prev ? '<h3 class="gh" style="color:' + UNITS[x.u].color + '">' + UNITS[x.u].emoji + ' Period ' + x.u + ': ' + UNITS[x.u].name + '</h3>' : '') +
          '<details class="nsec"><summary>' + esc(x.term) + '</summary><div class="nbody">' + sayBtn(x.term + '. ' + x.def + ' ' + x.expl + ' Example: ' + x.ex + ' Relate: ' + x.relate, 'Read it to me') +
          '<table class="sheet gtab"><tr><th>Definition</th><td>' + x.def + '</td></tr><tr><th>Explanation</th><td>' + x.expl + '</td></tr><tr><th>Example</th><td>' + x.ex + '</td></tr><tr><th>Relate</th><td>' + x.relate + '</td></tr></table></div></details>';
      }).join('') + '</div>');
  }
  function sgItems(u, n) {
    var list = (US.SG || []).filter(function (x) { return sgOpen(x, u) && !qo(x.term); });
    return shuffle(list).slice(0, n).map(function (x) {
      var pool = shuffle((US.SG || []).filter(function (y) { return y !== x && y.u === x.u && y.term !== x.term; })).slice(0, 3);
      var askEx = Math.random() < 0.4;
      return { u: x.u, hid: x.term, q: askEx ? 'Which study guide term does this example show?<br><i>' + x.ex + '</i>' : 'Which study guide term matches this definition?<br><i>' + x.def + '</i>',
        ch: [{ t: esc(x.term), ok: true, why: x.def }].concat(pool.map(function (y) { return { t: esc(y.term), ok: false, why: '<b>' + esc(y.term) + '</b> means: ' + y.def }; })) };
    });
  }
  function sgCards(u) {
    var list = shuffle((US.SG || []).filter(function (x) { return sgOpen(x, u) && !qo(x.term); }));
    var i = 0, flipped = false, back = ['#sg' + (u ? '/' + u : ''), 'Study guide terms'];
    if (!list.length) { page(back, '<div class="card">' + CLOSED_MSG + '</div>'); return; }
    function show() {
      if (i >= list.length) { page(back, '<div class="card score"><div class="big">🃏</div><h2>Deck done!</h2><div class="actions" style="justify-content:center"><a class="btn primary" href="#sgcards/' + (u || 0) + '/' + Date.now() + '">Shuffle and go again</a><a class="btn" href="' + back[0] + '">Back</a></div></div>'); return; }
      var x = list[i], b = '<b>Definition:</b> ' + x.def + '<br><b>Example:</b> ' + x.ex + '<br><b>Relate:</b> ' + x.relate;
      page(back, '<div class="card"><div class="qtop"><span>Study guide flashcards</span><span>' + (i + 1) + ' / ' + list.length + '</span></div><div class="bar"><i style="width:' + (i / list.length * 100) + '%"></i></div>' +
        '<button class="flash' + (flipped ? ' flipped' : '') + '" id="fc"><span class="small">' + (flipped ? 'Period ' + x.u : 'Period ' + x.u + ' · say the definition, an example, and a related term, then tap') + '</span><span class="ftxt">' + (flipped ? b : esc(x.term)) + '</span></button>' +
        '<div class="actions" style="justify-content:center">' + sayBtn(flipped ? b : x.term) + qb(x.term, 'Period ' + x.u + ' study guide term') + (flipped ? '<button class="btn" id="again">🔁 Study again</button><button class="btn primary" id="got">✅ Got it</button>' : '<button class="btn primary" id="flip">Flip</button>') + '</div></div>');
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
    (which === 'all' || which === 'sem' ? ALL.filter(function (u) { return (which === 'all' || SEM1.units.indexOf(u) >= 0) && unitOpen('u' + u) && unitOpen('u' + u + '.cards'); }) : [+which]).forEach(function (u) { U(u).cards.forEach(function (c, i) { if (!qo(c[0])) list.push({ u: u, k: u + ':' + i, f: c[0], b: c[1] }); }); });
    var back = which === 'all' || which === 'sem' ? ['#', 'Home'] : ['#u/' + which, 'Period ' + which];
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
      page(back, '<div class="card"><div class="qtop"><span>Flashcards' + (which === 'all' ? '' : which === 'sem' ? ': my final' : ': Period ' + which) + '</span><span>' + (i + 1) + ' / ' + deck.length + '</span></div><div class="bar"><i style="width:' + (i / deck.length * 100) + '%"></i></div>' +
        '<button class="flash' + (flipped ? ' flipped' : '') + '" id="fc"><span class="small">' + (flipped ? 'Answer' : 'Period ' + c.u + ' · tap to flip') + '</span><span class="ftxt">' + (flipped ? c.b : c.f) + '</span></button>' +
        '<div class="actions" style="justify-content:center">' + sayBtn(flipped ? c.b : c.f) + qb(c.f, 'Period ' + c.u + ' flashcard') + (flipped ? '<button class="btn" id="again">🔁 Study again</button><button class="btn primary" id="got">✅ Got it</button>' : '<button class="btn primary" id="flip">Flip</button>') + '</div></div>');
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
      out += '<div class="card"><h3 class="ch">' + UNITS[u].emoji + ' ' + UNITS[u].name + ': ' + UNITS[u].short + '</h3>' + f.map(function (x, i) {
        var s = store.frq[u + ':' + i];
        return '<a class="act" href="#frq/' + u + '/' + i + '"><span class="ai">' + ({ secondary: '📚', primary: '📜', data: '📊' }[x.src] || '✍️') + '</span><span><div class="an">' + esc(x.title) + '</div><div class="ap">' + ({ secondary: 'Historians’ argument (secondary source)', primary: 'Primary source', data: 'Chart, picture, or map' }[x.src] || '') + ' · ' + x.parts.length + ' parts</div></span>' + (s ? '<span class="lt">' + s[0] + '/' + s[1] + '</span>' : '') + '</a>';
      }).join('') + '</div>';
    });
    var intro = 'On the AP exam (starting May 2027), the short-answer section has 3 questions in 40 minutes, and you must answer all 3. Every one starts with a source: question 1 with one or two historians’ arguments (secondary sources), question 2 with a primary source, and question 3 with a picture, map, or chart. Each part, A, B, and C, is worth 1 point. Type your answer to each part (or write it on paper), then check it against the model answer and tick the scoring checklist: you earn the point only when every box is ticked.';
    page(only ? ['#u/' + only, 'Period ' + only] : ['#', 'Home'], '<div class="card"><h2>✍️ Short-answer practice</h2><p class="lead">' + intro + ' ' + sayBtn(intro) + '</p>' +
      '<p class="small">Task verbs: <b>Identify</b> = name it. <b>Describe</b> = give details of what it was. <b>Explain</b> = say why or how, with cause and effect. Always name a <b>specific</b> piece of evidence: a person, law, event, court case, or year.</p></div>' + (out || '<div class="card">Coming soon.</div>'));  }
  function frqPage(u, i) { return US.frqPractice(u, i); }   // 2026-12-12: type, check, and score each part with a checklist (exam.js)

  /* ---------- graphs ---------- */
  function graphsPage() {
    var out = '';
    ALL.filter(function (u) { return unitOpen('u' + u); }).forEach(function (u) {
      var gs = Object.keys(US.graphUnit).filter(function (g) { return US.graphUnit[g] === u; });
      out += '<div class="sem">' + UNITS[u].emoji + ' ' + UNITS[u].name + ': ' + UNITS[u].short + '</div><div class="gal">' + gs.map(function (g) { return '<a href="#graph/' + g + '">' + US.g(g) + US.graphNames[g] + '</a>'; }).join('') + '</div>';
    });
    page(['#', 'Home'], '<div class="card"><h2>🗺️ Timelines</h2><p class="lead">One timeline for each period. On the AP exam you have to know what came first and what caused what, so learn the order, not just the dates. Tap one to enlarge it. ' + sayBtn('One timeline for each period. On the AP exam you have to know what came first and what caused what, so learn the order, not just the dates. Tap one to enlarge it.') + '</p></div>' + out);
  }
  function graphPage(id) {
    var tips = US.graphTips[id] || [], u = US.graphUnit[id];
    page(['#graphs', 'All timelines'], '<div class="card"><h2>' + esc(US.graphNames[id] || id) + '</h2><div class="small">Period ' + u + '</div>' + dia(id, 'wide') + '<h3>How to read it</h3><ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' + sayBtn((US.graphNames[id] || '') + '. ' + tips.join(' '), 'Read it to me') +
      '<p class="small">Practice: cover the screen, write the events in order on paper, then compare.</p><div class="actions"><a class="btn" href="#u/' + u + '">Period ' + u + '</a></div></div>');
  }

  /* Teacher Portal (2026-12-11): a closed unit's part of the cheat sheet is left out for students; teachers see it tagged */
  function sheetUnit(s) { var m = /Unit (\d+)/.exec(s[0]); return m ? 'u' + m[1] : ''; }
  function sheetOpen(s) { var id = sheetUnit(s); return !id || !window.ASLF || window.ASLF.show(id); }
  function sheetMark(s) { var id = sheetUnit(s); return id && window.ASLF && window.ASLF.mark ? window.ASLF.mark(id) : ''; }
  function sheetPage() {
    page(['#', 'Home'], '<div class="card"><div class="actions noprint" style="margin-top:0"><button class="btn primary" onclick="print()">🖨️ Print</button></div><h2>📅 Key dates sheet</h2><p class="lead">The big events of each period in order. Dates matter less than ORDER and CAUSE on the AP exam: for each line, ask “what caused this, and what did it lead to?”</p>' +
      ALL.filter(function (u) { return unitOpen('u' + u) && (U(u).tl || []).length; }).map(function (u) { return '<div class="sheeth" style="color:' + UNITS[u].color + '">' + UNITS[u].emoji + ' ' + esc(UNITS[u].name) + ': ' + esc(UNITS[u].short) + '</div><table class="sheet">' + U(u).tl.map(function (r) { return '<tr><th style="width:18%">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; }).join('') + '</div>');
  }

  function progressPage() {
    var rows = ALL.map(function (u) {
      var m = UNITS[u], all = U(u).q.length, seen = 0, missed = 0;
      for (var k in store.seen) if (k.split(':')[0] == u) seen++;
      for (var k2 in store.bank) if (k2.split(':')[0] == u) missed++;
      var b = unitBest(u);
      return '<div class="prow"><span>' + m.emoji + ' ' + m.name + '</span><span>' + (b != null ? 'Best ' + b + '%' : '—') + '</span></div><div class="pbar" style="--uc:' + m.color + '"><i style="width:' + (b || 0) + '%"></i></div>' +
        '<div class="small" style="margin:-6px 0 12px">' + seen + ' of ' + all + ' questions seen · ' + missed + ' saved to review</div>';
    }).join('');
    var labs = US.labOrder.filter(function (id) { return store.tally['lab-' + id]; }).map(function (id) { var t = store.tally['lab-' + id]; return '<li>' + US.labs[id].icon + ' ' + US.labs[id].name + ': ' + t[0] + ' of ' + t[1] + ' right</li>'; }).join('');
    var frqs = Object.keys(store.frq).length;
    page(['#', 'Home'], '<div class="card"><h2>📊 My progress</h2>' + rows + '<h3>Practice final</h3><p>Semester final: ' + (store.best.sem1 != null ? 'best ' + store.best.sem1 + '%' : 'not taken yet') + '. Whole AP course: ' + (store.best.final != null ? 'best ' + store.best.final + '%' : 'not taken yet') + '.</p><h3>Daily 10</h3><p>' + (store.best.daily != null ? 'Best: ' + store.best.daily + '%. Longest streak: ' + ((store.daily || {}).best || 0) + ' days.' : 'Not tried yet.') + '</p>' + (US.drillOrder.length ? '<h3>Drills</h3><ul>' + US.drillOrder.map(function (id) { var d = US.drill[id]; return '<li>' + d.icon + ' ' + esc(d.name) + ': ' + (store.best['d-' + id] != null ? 'best ' + store.best['d-' + id] + '% (all units)' : 'not tried yet') + '</li>'; }).join('') + '</ul>' : '') + '<h3>Short answer</h3><p>' + frqs + ' question' + (frqs === 1 ? '' : 's') + ' practiced.</p>' + (labs ? '<h3>Lab challenges</h3><ul>' + labs + '</ul>' : '') +
      '<div class="actions"><button class="btn ghost" id="wipe">Start fresh (erase my progress)</button></div></div>');
    document.getElementById('wipe').onclick = function () { if (confirm('Erase all your scores and saved mistakes on this device?')) { store = { best: {}, bank: {}, cards: {}, frq: {}, tally: {}, seen: {}, daily: {}, exam: {}, frqtxt: {}, acts: {}, passport: { seen: {} } }; save(); progressPage(); } };
  }

  function labPage(id) {
    var l = US.labs[id]; if (!l) return home();
    page(['#u/' + l.unit, 'Period ' + l.unit], '<div class="ptitle"><h2>' + l.icon + ' ' + l.name + '</h2><div class="lead">' + l.blurb + ' ' + sayBtn(l.name + '. ' + l.blurb) + '</div></div><div class="card" id="lab"></div>');
    l.render(document.getElementById('lab'));
  }

  /* ---------- drills and Daily 10 ---------- */
  function drillRoute(id, u) {
    var d = US.drill[id]; if (!d) return home();
    var make = function () { return d.make(u || 0, 10); };
    if (!u && window.ASLF && !ALL.some(function (k) { return unitOpen('u' + k) && d.count(k); })) return page(['#drills', 'Drills'], '<div class="card">' + CLOSED_MSG + '</div>');
    runQuiz({ title: d.name + (u ? ': Period ' + u : ': all units'), key: 'd-' + id + (u || ''), back: u ? ['#u/' + u, 'Period ' + u] : ['#drills', 'Drills'], items: make(), remake: make });
  }
  function drillsPage() {
    page(['#', 'Home'], '<div class="card"><h2>⚡ Drills</h2><p class="lead">Quick rounds of 10 that train one skill at a time: sorting examples, putting steps in order, the population math, picking the right model, and building explanations. ' + sayBtn('Quick rounds of 10 that train one skill at a time.') + '</p>' +
      US.drillOrder.map(function (id) { var d = US.drill[id]; return '<a class="act" href="#drill/' + id + '"><span class="ai">' + d.icon + '</span><span><div class="an">' + esc(d.name) + '</div><div class="ap">' + d.blurb + '</div></span>' + (store.best['d-' + id] != null ? '<span class="lt">Best ' + store.best['d-' + id] + '%</span>' : '') + '</a>'; }).join('') + '</div>');
  }
  function labsPage() {
    page(['#', 'Home'], '<div class="card"><h2>🧪 Labs</h2><p class="lead">Hands-on models: move the sliders, drag things around, and watch what changes. Each lab ends with a challenge. ' + sayBtn('Hands-on models: move the sliders, drag things around, and watch what changes. Each lab ends with a challenge.') + '</p>' +
      US.labOrder.map(function (id) { var l = US.labs[id]; var t = store.tally['lab-' + id]; return '<a class="act" href="#lab/' + id + '"><span class="ai">' + l.icon + '</span><span><div class="an">' + esc(l.name) + ' <span class="small">· Period ' + l.unit + '</span></div><div class="ap">' + l.blurb + '</div></span>' + (t ? '<span class="lt">' + t[0] + '/' + t[1] + '</span>' : '') + '</a>'; }).join('') + '</div>');
  }
  function dstr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function today() { return dstr(new Date()); }
  function yesterday() { return dstr(new Date(Date.now() - 864e5)); }
  function streak() { var dl = store.daily || {}; return dl.d === today() || dl.d === yesterday() ? dl.streak || 0 : 0; }
  function dailyItems() {
    // saved mistakes first, then weak units, then a little of everything; plus 2 drill items
    var out = [], bank = shuffle(Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); })).slice(0, 4).map(function (k) { var p = k.split(':'); return item(+p[0], +p[1]); }).filter(Boolean);
    out = out.concat(bank);
    var weak = SEM1.units.filter(ready).sort(function (a, b) { return (unitBest(a) == null ? -1 : unitBest(a)) - (unitBest(b) == null ? -1 : unitBest(b)); }).slice(0, 3);
    var have = {}; out.forEach(function (x) { have[x.key] = 1; });
    var pool = shuffle([].concat.apply([], weak.map(function (u) { return unitItems(u); })).concat(shuffle([].concat.apply([], SEM1.units.filter(ready).map(function (u) { return unitItems(u, function (x) { return inScope(u, x, 'sem1'); }); }))).slice(0, 20)));
    shuffle(pool.filter(function (x) { return x.s; })).slice(0, 2).forEach(function (x) { if (out.length < 8 && !have[x.key]) { have[x.key] = 1; out.push(x); } });      // 2 picture questions (2026-12-12)
    pool.forEach(function (x) { if (out.length < 8 && !have[x.key]) { have[x.key] = 1; out.push(x); } });
    var ds = US.drillOrder.filter(function (id) { return !US.drill[id].noDaily; });
    shuffle(ds).slice(0, 2).forEach(function (id) { var us = SEM1.units.filter(function (k) { return unitOpen('u' + k) && US.drill[id].count(k); }); if (!us.length) return; var m = US.drill[id].make(us[Math.floor(Math.random() * us.length)], 1); if (m && m[0]) out.push(m[0]); });
    return shuffle(out).slice(0, 10);
  }
  function dailyPage() {
    if (window.ASLF && !SEM1.units.some(ready)) return page(['#', 'Home'], '<div class="card">' + CLOSED_MSG + '</div>');
    runQuiz({ title: 'Daily 10', key: 'daily', back: ['#', 'Home'], items: dailyItems(), remake: dailyItems, onFinish: function () {
      var dl = store.daily || {}, t = today();
      if (dl.d !== t) { dl.streak = dl.d === yesterday() ? (dl.streak || 0) + 1 : 1; dl.d = t; dl.best = Math.max(dl.best || 0, dl.streak); store.daily = dl; save(); }
    } });
  }

  /* ---------- 2026-12-11 shared study tools (kit/arcade.js, kit/present.js, kit/printtest.js): this site's questions and cards in the kit's common format.
     Closed units and hidden questions stay out (ready, unitItems); the Teacher Portal's arcade / present / printtest switches guard the routes. ---------- */
  function kItem(it) { return { q: it.q, c: it.ch.map(function (c) { return c.t; }), a: 0, whys: it.ch.map(function (c) { return c.why; }), pic: it.s && US.g ? US.g(it.s) : '' }; }      // right answer first here; the kit shuffles
  function arcadeTiles(pre, post) { return window.KARC ? [{ href: pre + 'drag' + post, icon: KARC.tile('map', 'drag').icon, name: KARC.tile('map', 'drag').name, sub: KARC.tile('map', 'drag').sub }, { href: pre + 'cones' + post, icon: KARC.tile('map', 'cones').icon, name: KARC.tile('map', 'cones').name, sub: KARC.tile('map', 'cones').sub }] : []; }
  function kitTool(p) {
    var u = +p[p[0] === 'arcade' ? 2 : 1] || 0, units = ALL.filter(ready), back = u ? ['#u/' + u, 'Period ' + u] : ['#', 'Home'], F = window.ASLF;
    if (u && units.indexOf(u) < 0) return page(['#', 'Home'], '<div class="card">That unit isn’t open yet.</div>');
    page(null, '<div id="kit-tool"></div>'); var el = document.getElementById('kit-tool');
    if (p[0] === 'arcade' && window.KARC) return KARC.mount(el, { theme: 'map', game: p[1], title: u ? 'Period ' + u + ': ' + UNITS[u].name : 'Every open unit', back: back, readAloud: true, other: '#arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (u ? '/' + u : ''),
      items: [].concat.apply([], (u ? [u] : units).map(function (n) { return unitItems(n); })).map(kItem) });
    if (p[0] === 'present' && window.KPRES && u) return F && F.hit && !(F.teacher && !F.preview) && F.hit('#cards/' + u) ? page(back, '<div class="card">Your teacher hasn’t opened these flashcards yet.</div>') :
      KPRES.mount(el, { title: 'Period ' + u + ' flashcards', back: back, readAloud: true, labels: ['Term', 'Definition'], cards: U(u).cards.filter(function (c) { return !qo(c[0]); }) });
    if (p[0] === 'printtest' && window.KPRINT) return KPRINT.mount(el, { title: 'AP U.S. History practice test', back: ['#', 'Home'], units: units.map(function (n) { return { id: n, name: 'Period ' + n + ': ' + UNITS[n].name, items: unitItems(n).map(kItem) }; }) });
    page(['#', 'Home'], '<div class="card">This tool could not load. Check the internet and try again.</div>');
  }
  /* 👥 Class games + 🎮 solo games (2026-12-11): the shared pack ../kit/classpack.js (5 games on this site's questions), loaded the first time.
     #classgames = the projector, #join = students join with a code, #solo = play alone. Teacher Portal ids: classgames, sologames. */
  function gamesCard() { return '<div class="sem">Games</div><div class="card"><p class="small" style="margin-top:0">Play solo any time, at your own pace. Or play together in class: your teacher puts a game on the board, and you join with a code.</p><div class="actions" style="margin-top:0"><a class="btn primary" href="#join">🙋 Join a class game</a><a class="btn" href="#solo">🎮 Play solo</a><a class="btn ghost" href="#classgames">📽️ Run a class game (teachers)</a></div></div>'; }
  function classPack(mode) {
    var cfg = { site: 'apush', name: 'AP U.S. History', url: 'asl.cool/apush',
      units: ALL.filter(function (u) { return has(u) && unitOpen('u' + u); }).map(function (u) { return { id: String(u), name: 'Period ' + u + ': ' + UNITS[u].name }; }),
      bank: function (ids) { var out = []; ids.forEach(function (u) { U(+u).q.forEach(function (x) { if (x.c && x.c.length === 4) out.push({ q: x.q, c: x.c, a: 0, w: x.w, unit: u, fig: x.s ? dia(x.s) : '' }); }); }); return out; } };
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
      if (p[0] === 'exam') return US.examPage();
      if (p[0] === 'sg') return sgPage(p[1] ? +p[1] : 0);
      if (p[0] === 'sgquiz') { var su = +p[1] || 0; return runQuiz({ title: 'Study guide terms' + (su ? ': Period ' + su : ''), key: 'sg' + su, back: ['#sg' + (su ? '/' + su : ''), 'Study guide terms'], items: sgItems(su, 10), remake: function () { return sgItems(su, 10); } }); }
      if (p[0] === 'sgcards') return sgCards(+p[1] || 0);
      if (p[0] === 'review') return reviewPage();
      if (p[0] === 'cards') return cardsPage(p[1] || 'all');
      if (p[0] === 'frq') return p.length >= 3 ? frqPage(+p[1], +p[2]) : frqList(p[1] ? +p[1] : 0);
      if (p[0] === 'graphs') return graphsPage();
      if (p[0] === 'graph') return graphPage(p[1]);
      if (p[0] === 'sheet') return sheetPage();
      if (p[0] === 'progress') return progressPage();
      if (p[0] === 'lab') return labPage(p[1]);
      if (p[0] === 'labs') return labsPage();
      if (p[0] === 'drills') return drillsPage();
      if (p[0] === 'drill') return drillRoute(p[1], p[2] ? +p[2] : 0);
      if (p[0] === 'daily') return dailyPage();
      if ((p[0] === 'essays' || p[0] === 'dbq' || p[0] === 'leq') && US.essayRoute) return US.essayRoute(p);      // 2026-12-12 Section II practice (essays.js)
      if (US.actsHas && US.actsHas(p[0])) return US.actsRoute(p);      // 2026-12-13 interactive activities + History passport (acts.js)
      home();
    } catch (e) { console.error(e); page(['#', 'Home'], '<div class="card">Something went wrong on this page. <a href="#">Go home</a></div>'); }
  }
  US.core = { page: page, dia: dia, esc: esc, sayBtn: sayBtn, stopTalk: stopTalk, shuffle: shuffle, store: function () { return store; }, save: save, U: U, UNITS: UNITS, ready: ready, unitOpen: unitOpen, weighted: weighted, runQuiz: runQuiz, item: item, confetti: confetti, CLOSED_MSG: CLOSED_MSG };   // for exam.js
  /* ---------- groups (kit/groups.js, 2026-12-15): the course home asks "What do you want to do?" with Learn / Practice / Simulators / Games / Quiz ---------- */
  function kgActs() {
    var L = [], seen = {};
    function add(g, u, href, t, d) { var k = g + '|' + u + '|' + href; if (seen[k]) return; seen[k] = 1; L.push({ g: g, u: u, href: href, t: t, d: d || '' }); }
    function txt(x) { return String(x || '').replace(/<[^>]*>/g, ''); }
    var offP = window.ASLF && !window.ASLF.show('passport');
    ALL.filter(ready).forEach(function (n) {
      var m = UNITS[n], d = U(n), labs = US.labOrder.filter(function (id) { return US.labs[id].unit === n; }), gr = Object.keys(US.graphUnit).filter(function (g) { return US.graphUnit[g] === n; });
      add('learn', n, '#u/' + n, 'Period ' + n + ' overview: ' + m.short, 'Every part of the period in one place.');
      add('learn', n, '#u/' + n + '/learn', 'Period ' + n + ' lessons', d.notes.length + ' lessons with key terms and timelines.');
      if ((US.SG || []).some(function (x) { return x.u === n; })) add('learn', n, '#sg/' + n, 'Study guide terms: Period ' + n, 'Your final’s term list.');
      add('practice', n, '#cards/' + n, 'Flashcards: Period ' + n, d.cards.length + ' cards.');
      if (window.KPRES) add('practice', n, '#present/' + n, 'Present the cards: Period ' + n, 'For class: one big card at a time.');
      US.drillOrder.filter(function (id) { return US.drill[id].count(n); }).forEach(function (id) { add('practice', n, '#drill/' + id + '/' + n, txt(US.drill[id].name), US.drill[id].blurb); });
      if (d.frq && d.frq.length) add('practice', n, '#frq/' + n, 'Free response: Period ' + n, d.frq.length + ' AP-style questions.');
      add('tests', n, '#quiz/' + n, 'Quick quiz: Period ' + n, '10 from the whole period.');
      if (d.q.some(function (x) { return x.lvl === 2; })) add('tests', n, '#quiz/' + n + '/hard', 'AP-level challenge: Period ' + n, '10 harder questions.');
      labs.forEach(function (id) { add('labs', n, '#lab/' + id, txt(US.labs[id].name), 'Hands-on lab.'); });
      gr.forEach(function (g) { add('labs', n, '#graph/' + g, txt(US.graphNames[g] || g), 'Timeline to show and explain.'); });
      (US.actsUnitLinks ? US.actsUnitLinks(n) : []).forEach(function (x) { add('labs', n, x.href, txt(x.name), txt(x.sub)); });
      arcadeTiles('#arcade/', '/' + n).forEach(function (t) { add('games', n, t.href, txt(t.name), t.sub); });
    });
    add('learn', 0, '#sheet', 'Key dates sheet', 'The key dates on one page.');
    if ((US.SG || []).length) add('learn', 0, '#sg', 'Study guide terms', 'Your final’s term list.');
    add('practice', 0, '#daily', 'Daily 10', '10 quick questions aimed at your weak spots.');
    if (US.drillOrder.length) add('practice', 0, '#drills', 'Drills', 'Quick rounds that train one skill at a time.');
    add('practice', 0, '#frq', 'Short-answer practice', 'AP-style short answers.');
    if (!(window.ASLF && !window.ASLF.show('dbq') && !window.ASLF.show('leq'))) add('practice', 0, '#essays', 'Essays: DBQ and LEQ', 'Build your essay step by step.');
    add('practice', 0, '#cards/all', 'All flashcards', 'Every deck.');
    add('practice', 0, '#review', 'Review my mistakes', 'Questions you missed wait here.');
    add('practice', 0, '#progress', 'My progress', 'See what you have tried.');
    if (!offP) add('practice', 0, '#passport', 'My History passport', 'Earn a stamp for each period.');
    add('tests', 0, '#final/sem1', 'Semester practice final', 'A practice final for the semester.');
    add('tests', 0, '#final/ap', 'AP practice final', 'A practice final in the AP style.');
    add('tests', 0, '#exam', 'Practice AP Exam', 'The full exam or any part, with a score estimate.');
    if (window.KPRINT) add('tests', 0, '#printtest', 'Print a practice test', 'With an answer key.');
    add('labs', 0, '#graphs', 'Timelines', 'Every timeline, ready to show and explain.');
    if (US.labOrder.length) add('labs', 0, '#labs', 'All labs', 'Every hands-on lab.');
    if (US.actsOn && US.actsOn()) { add('labs', 0, '#acts', 'Explore history', 'Hands-on ways to learn U.S. history.'); US.actsTiles().forEach(function (x) { add('labs', 0, x.href, txt(x.name), txt(x.sub)); }); }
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
    if (k === 'passport') return 'practice';
    if (US.actsHas && US.actsHas(k)) return 'labs';
    return { sg: 'learn', sheet: 'learn', lab: 'labs', labs: 'labs', graphs: 'labs', graph: 'labs',
      daily: 'practice', drills: 'practice', drill: 'practice', frq: 'practice', essays: 'practice', dbq: 'practice', leq: 'practice', sgquiz: 'practice', sgcards: 'practice', cards: 'practice', present: 'practice', review: 'practice', progress: 'practice',
      solo: 'games', join: 'games', classgames: 'games', arcade: 'games', quiz: 'tests', final: 'tests', exam: 'tests', printtest: 'tests' }[k] || null;
  }
  function groupPage(g) { page(null, KG.hub(g)); document.title = (KG.GROUPS.filter(function (x) { return x.id === g; })[0] || { name: 'Activities' }).name + ' · ' + document.title.replace(/^.* · /, ''); }
  KG.init({ app: app, site: 'apush', unitWord: 'Period', units: ALL.filter(ready).map(function (n) { return { n: n, name: UNITS[n].short }; }), acts: kgActs, groupOf: groupOf, rerender: function () { route(); } });

  window.addEventListener('hashchange', route);
  route(); KG.sync();
})();
