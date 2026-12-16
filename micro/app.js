/* asl.cool/micro — engine (AP Microeconomics review) */
(function () {
  var app = document.getElementById('app');
  var KEY = 'aslcool-micro-v1';
  var store = { best: {}, bank: {}, cards: {}, frq: {}, tally: {}, seen: {}, daily: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) for (var k in sv) if (sv[k] != null) store[k] = sv[k]; } catch (e) {}   // 2026-12-11: keep every saved key (plan, name, mockHist were dropped on reload)
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pct(n) { return Math.round(n) + '%'; }

  var UNITS = [
    null,
    { n: 1, name: 'Basic Economic Concepts', color: '#f2668b', emoji: '🧭', w: '12–15%', wt: 13.5, blurb: 'Scarcity, PPCs, comparative advantage, marginal thinking.' },
    { n: 2, name: 'Supply and Demand', color: '#f5c537', emoji: '📈', w: '20–25%', wt: 22.5, blurb: 'Shifts, elasticity, surplus, price controls, taxes, trade.' },
    { n: 3, name: 'Production, Cost, and Perfect Competition', color: '#3ecf8e', emoji: '🏭', w: '22–25%', wt: 23.5, blurb: 'Cost curves, MR = MC, shutdown, long-run equilibrium.' },
    { n: 4, name: 'Imperfect Competition', color: '#a685f2', emoji: '👑', w: '15–22%', wt: 18.5, blurb: 'Monopoly, price discrimination, monopolistic competition, game theory.' },
    { n: 5, name: 'Factor Markets', color: '#4ab0f5', emoji: '👷', w: '10–13%', wt: 11.5, blurb: 'MRP, hiring, least-cost rule, monopsony.' },
    { n: 6, name: 'Market Failure and the Role of Government', color: '#ff9f43', emoji: '🏛️', w: '8–13%', wt: 10.5, blurb: 'Externalities, public goods, government action, inequality.' }
  ];
  function U(n) { return MI.U[n] || { notes: [], traps: [], cards: [], q: [], frq: [] }; }
  function has(n) { return !!(MI.U[n] && MI.U[n].q && MI.U[n].q.length); }
  function unitOpen(id) { return !window.ASLF || window.ASLF.show(id); }  // 2026-12-11 Teacher Portal: closed units stay out of mixed practice (ids u1..u6 in features.json)
  function ready(n) { return has(n) && unitOpen('u' + n); }
  function qo(t) { return !!(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); }      // per-question switch (2026-12-11): a teacher hid this question
  function qb(t, u) { return window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }   // the teacher's hide button ('' for students)
  var CLOSED_MSG = 'Your teacher hasn’t opened any units for this yet.';
  /* all-units drills (u = 0): when some units are closed, build the round from the open units only (each drill's own make(unit, n)) */
  function anyClosed() { for (var k = 1; k <= 6; k++) if (!unitOpen('u' + k)) return true; return false; }
  Object.keys(MI.drill || {}).forEach(function (id) {
    var dd = MI.drill[id], mk = dd.make, ct = dd.count;
    if (!mk) return;
    dd.make = function (u, n) {
      if (u || !anyClosed()) return mk.call(dd, u, n);
      var out = [];
      [1, 2, 3, 4, 5, 6].forEach(function (k) { if (unitOpen('u' + k) && (!ct || ct.call(dd, k))) out = out.concat(mk.call(dd, k, n).filter(Boolean)); });
      return shuffle(out).slice(0, n);
    };
    if (ct) dd.count = function (u) { if (u || !anyClosed()) return ct.call(dd, u); var c = 0; for (var k = 1; k <= 6; k++) if (unitOpen('u' + k)) c += ct.call(dd, k); return c; };
  });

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
      .replace(/↑/g, ' up ').replace(/↓/g, ' down ').replace(/Δ/g, 'change in ').replace(/\bMR\b/g, 'M R').replace(/\bMC\b/g, 'M C').replace(/\bATC\b/g, 'A T C').replace(/\bAVC\b/g, 'A V C').replace(/\bAFC\b/g, 'A F C')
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
    return { key: u + ':' + i, u: u, t: x.t, lvl: x.lvl || 1, q: x.q, g: x.g, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) };
  }
  function unitItems(u, filt) { var out = []; U(u).q.forEach(function (x, i) { if ((!filt || filt(x)) && !qo(x.q)) out.push(item(u, i)); }); return out; }
  function topics(u) { var t = []; U(u).q.forEach(function (x) { if (x.t && t.indexOf(x.t) < 0) t.push(x.t); }); return t.sort(function (a, b) { return parseFloat(a.split('.')[1]) - parseFloat(b.split('.')[1]); }); }
  function topicName(u, t) { var n = U(u).notes.filter(function (x) { return x.h && x.h.indexOf(t + ' ') === 0; })[0]; return n ? n.h : t; }

  /* one multiple-choice question; opts.test = no feedback */
  function mc(el, it, done, opts) {
    opts = opts || {};
    var ch = it.keep ? it.ch.slice() : shuffle(it.ch);
    el.innerHTML = '<div class="qtxt">' + it.q + ' ' + sayBtn(it.thumbs ? it.q : it.q + '. ' + ch.map(function (c, i) { return 'ABCDEF'[i] + '. ' + c.t; }).join('. ')) + '</div>' + (it.key ? qb(it.q, 'Unit ' + it.u) : '') +
      '<div class="choices' + (it.thumbs ? ' thumbs' : '') + '">' + ch.map(function (c, i) { return '<button class="choice" data-i="' + i + '"><b>' + 'ABCDEF'[i] + '</b><span>' + c.t + '</span></button>'; }).join('') + '</div><div class="fb"></div>';
    var btns = el.querySelectorAll('.choice');
    it.hinted = 0; if (!opts.test && MI.hints) MI.hints.mount(el, it, ch);   /* 2026-12-16 step-by-step hints (hints.js) */
    btns.forEach(function (b) {
      b.onclick = function () {
        var c = ch[+b.dataset.i], right = ch.filter(function (x) { return x.ok; })[0];
        btns.forEach(function (x) { x.disabled = true; });
        if (MI.hints) MI.hints.done(el);
        var tkey = it.key || (it.ws && MI.traps ? MI.traps.genKey(it.ws) : ''), trap = tkey && MI.traps && !(c.ok && it.hinted) ? MI.traps.note(tkey, it.ch.indexOf(c)) : null;   /* 2026-12-16 My common traps (traps.js) */
        if (opts.test) { b.classList.add('picked'); done(c.ok, c); return; }
        btns.forEach(function (x, i) { if (ch[i].ok) x.classList.add('right'); else if (x !== b) x.classList.add('dim'); });
        var fb, rw = function (w) { return String(w || '').replace(/^Right[.!]\s*/, ''); };
        if (c.ok) fb = '<div class="msg good">✅ <b>Right!</b> ' + rw(c.why) + ' ' + sayBtn(rw(c.why)) + '</div>';
        else {
          b.classList.add('wrong');
          fb = '<div class="msg bad">❌ <b>Not quite.</b> ' + c.why + ' ' + sayBtn(c.why) +
            '<div class="rightans">✅ <b>' + (it.thumbs ? 'Graph ' + 'ABCDEF'[ch.indexOf(right)] + ' (green)' : right.t) + '</b>: ' + rw(right.why) + ' ' + sayBtn(rw(right.why)) + '</div></div>';
        }
        if (trap) fb += MI.traps.flag(trap);
        if (c.ok && it.hinted && it.key) fb += '<p class="small hnote">💡 You used ' + (it.hinted === 1 ? 'a hint' : it.hinted + ' hints') + '. This question will come back in the Daily 10 in 2 days, so you can try it on your own.</p>';
        if (!c.ok && MI.replay) fb += '<div class="rplslot">' + MI.replay(it, it.ch.indexOf(c) - 1) + '</div>';   /* 2026-12-12 mistake replay: your pick vs the right one */
        if (!c.ok && it.g && MI.tryit && MI.tryit.has(it.g)) fb += '<div class="rtryslot"><button class="btn rtry" type="button" data-g="' + it.g + '">🎛️ Test it on the graph</button><span class="small"> Move this graph yourself and watch what changes.</span></div>';   /* 2026-12-13 */
        /* 2026-12-12 animated walkthrough: plays after a mistake; a button after a right answer. The static graph stays for questions without one. */
        var xl = MI.explain && !it.noX ? MI.explain.forItem(it) : null;
        if (xl) fb += '<div class="xslot">' + (c.ok ? '<button class="btn ghost xopen" type="button">🎬 Watch it step by step</button>' : '') + '</div>';
        else if (it.g) fb += '<div class="small" style="margin-top:10px">📊 The graph for this idea:</div><div class="gwrap small-g">' + MI.g(it.g) + '</div>';
        el.querySelector('.fb').innerHTML = fb;
        if (xl) { var xs = el.querySelector('.fb .xslot'); if (c.ok) xs.firstChild.onclick = function () { MI.explain.mount(xs, xl); }; else MI.explain.mount(xs, xl, { lead: 'See the idea:' }); }
        done(c.ok, c);
      };
    });
  }
  /* 2026-12-12 mistakes come back on their own: a miss is saved (store.bank, as before) AND scheduled to come back in the Daily 10 in 2 days (store.due).
     The first right answer clears it from Review my mistakes and schedules one more check 4 days later; the second right answer retires it. */
  function dayPlus(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function markQ(key, ok, hinted) {
    if (ok && hinted) { (store.due || (store.due = {}))[key] = { n: 0, d: dayPlus(2) }; store.seen[key] = 1; return; }   /* right with a hint: not cleared, comes back to try alone */
    var due = store.due || (store.due = {}), d = due[key];
    if (!ok) { store.bank[key] = (store.bank[key] || 0) + 1; due[key] = { n: 0, d: dayPlus(2) }; }
    else { delete store.bank[key]; if (d) { if (d.n >= 1) delete due[key]; else { d.n = 1; d.d = dayPlus(4); } } }
    store.seen[key] = 1;
  }
  function dueNow() { var due = store.due || {}, t = dayPlus(0); return Object.keys(due).filter(function (k) { return due[k].d <= t && unitOpen('u' + k.split(':')[0]); }).sort(function (a, b) { return due[a].d < due[b].d ? -1 : 1; }); }
  function tally(k, ok) { var t = store.tally[k] || [0, 0]; t[1]++; if (ok) t[0]++; store.tally[k] = t; save(); }
  MI.predictTally = function (id, ok) { tally('g-' + id, ok); };
  /* graph predictions (Try it › Predict first, Graph challenge): totals and the graphs to try again */
  function graphStats() {
    var r = 0, n = 0, weak = [];
    Object.keys(store.tally).forEach(function (k) {
      if (k.indexOf('g-') !== 0) return; var v = store.tally[k], id = k.slice(2); r += v[0]; n += v[1];
      if (MI.graphNames[id] && v[1] >= 3 && v[0] / v[1] < 0.8) weak.push({ id: id, pct: Math.round(100 * v[0] / v[1]), n: v[1] });
    });
    weak.sort(function (x, y) { return x.pct - y.pct || y.n - x.n; });
    return { r: r, n: n, pct: n ? Math.round(100 * r / n) : null, weak: weak.slice(0, 5) };
  }
  /* drag-the-graph skills (Work the PPC, Move the curve, Set the price, Find the point, Graph workout) */
  function dragStats() {
    var r = 0, n = 0, rows = [];
    (MI.dragSkills || []).forEach(function (s) {
      var v = store.tally['k-' + s.k]; if (!v || !v[1]) return; r += v[0]; n += v[1];
      rows.push({ s: s, pct: Math.round(100 * v[0] / v[1]), n: v[1], weak: v[1] >= 3 && v[0] / v[1] < 0.8 });
    });
    return { r: r, n: n, pct: n ? Math.round(100 * r / n) : null, rows: rows };
  }
  MI.dragWeight = function (k) { var v = store.tally['k-' + k]; if (!v || v[1] < 3) return 2; return v[0] / v[1] < 0.8 ? 3 : 1; };
  function dragList(ds, links) {
    return '<ul class="tricky">' + ds.rows.map(function (w) { return '<li>' + (w.weak ? '🔁 ' : w.n >= 3 ? '✅ ' : '') + '<b>' + esc(w.s.name) + '</b> <span class="small">(' + w.pct + '% right in ' + w.n + ')</span>' + (links && w.weak ? ' <a href="' + w.s.href + '">Practice →</a>' : '') + '</li>'; }).join('') + '</ul>';
  }
  function graphWeakList(gs, links) {
    return '<ul class="tricky">' + gs.weak.map(function (w) { return '<li><b>' + esc(MI.graphNames[w.id]) + '</b> <span class="small">(' + w.pct + '% right in ' + w.n + ' predictions)</span>' + (links ? ' <a href="#graph/' + w.id + '">Try it again →</a>' : '') + '</li>'; }).join('') + '</ul>';
  }
  MI.ui = { esc: esc, shuffle: shuffle, sayBtn: sayBtn, mcFull: mc, mc: function (el, x, done) { mc(el, { q: x.q, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) }, done); }, tally: tally };

  /* 2026-12-16 Scratch Paper "Show Me How to Start": the blank setup for the question on screen (start.js) */
  var curQ = null;
  window.KSCRATCH_START = function () { return curQ && document.getElementById('q') && MI.start ? MI.start(curQ) : null; };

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
      var it = items[i]; curQ = it;
      page(o.back, '<div class="card">' + head() + '<div>' + (it.u && !it.basic ? '<span class="tag">Unit ' + it.u + (it.t ? ' · ' + esc(it.t) : '') + '</span>' : '') + (it.back ? '<span class="tag" style="background:#f2b84b;color:#231a00">🔁 Back for another try</span>' : '') + (it.lvl === 2 ? '<span class="tag hard">AP level</span>' : '') + '</div><div id="q"></div><div class="actions" id="nx"></div></div>');
      if (o.minutes) tick();
      (it.render || mc)(document.getElementById('q'), it, function (ok, c) {
        if (ok) right++;
        log.push({ it: it, ok: ok, picked: c, hinted: it.hinted });
        if (it.dk && !(ok && it.hinted)) tally('k-' + it.dk, ok);
        if (it.key) { markQ(it.key, ok, it.hinted); if (it.t && !(ok && it.hinted)) tally('t' + it.u + '|' + it.t, ok); else save(); }
        var last = i === items.length - 1;
        if (o.test) { if (last) finish(); else { i++; show(); } return; }
        if (it.render && !it.noX && MI.explain) {   /* hands-on drills: the matching walkthrough under their own feedback (2026-12-12) */
          var xl = MI.explain.forItem(it), qd = document.getElementById('q');
          if (!ok && qd && MI.replayShift) { var rp = MI.replayShift(it, c); if (rp) { var rd = document.createElement('div'); rd.className = 'rplslot'; rd.innerHTML = rp; qd.appendChild(rd); } }
          if (xl && qd) { var xs = document.createElement('div'); xs.className = 'xslot'; qd.appendChild(xs);
            if (ok) { xs.innerHTML = '<button class="btn ghost xopen" type="button">🎬 Watch it step by step</button>'; xs.firstChild.onclick = function () { MI.explain.mount(xs, xl); }; }
            else MI.explain.mount(xs, xl, { lead: 'See the idea:' }); }
        }
        var sim = !ok && it.key ? similar(it, items) : null;
        document.getElementById('nx').innerHTML = (sim ? '<button class="btn" id="simb">🔁 Try a similar one (bonus)</button>' : '') + '<button class="btn primary" id="go">' + (last ? 'See my score →' : 'Next →') + '</button><div id="simq" style="width:100%"></div>';
        if (sim) document.getElementById('simb').onclick = function () {
          this.remove();
          var box = document.getElementById('simq');
          box.innerHTML = '<div class="card inner"><div class="small">Bonus question on the same idea (it doesn’t change your score)</div><div id="simin"></div></div>';
          mc(document.getElementById('simin'), sim, function (ok2) { markQ(sim.key, ok2, sim.hinted); save(); });
          box.scrollIntoView({ behavior: 'smooth', block: 'start' });
        };
        document.getElementById('go').onclick = function () { stopTalk(); if (last) finish(); else { i++; show(); } };
      }, { test: o.test });
    }
    function finish(timeUp) {
      clearInterval(timerId);
      var done = log.length, score = Math.round(right / items.length * 100);
      var hh = log.filter(function (l) { return l.ok && l.hinted; }).length, solo = Math.round((right - hh) / items.length * 100);   /* the saved score counts only answers without hints */
      if (o.key) { if (store.best[o.key] == null || solo > store.best[o.key]) store.best[o.key] = solo; save(); }
      var byU = {};
      log.forEach(function (l) { if (l.it.basic) return; var b = byU[l.it.u] || (byU[l.it.u] = [0, 0]); b[1]++; if (l.ok) b[0]++; });
      var misses = log.filter(function (l) { return !l.ok; });
      var units = Object.keys(byU);
      page(o.back, '<div class="card score"><div class="small">' + esc(o.title) + (timeUp ? ' · ⏱ time’s up' : '') + '</div><div class="big">' + score + '%</div><div>' + right + ' of ' + items.length + ' right' + (hh ? ', ' + hh + ' with a hint' : '') + (done < items.length ? ' (' + (items.length - done) + ' not answered)' : '') + '</div>' +
        '<p>' + (hh && score >= 70 ? '💡 Nice work. ' + (o.key ? 'Your saved score is ' + solo + '%, because it counts only the answers you got without hints. ' : '') + 'Try again with fewer hints to see what you know on your own.' : score >= 90 ? '🌟 Excellent! You are ready for this.' : score >= 70 ? '👍 Solid. Fix the misses below and you’ve got it.' : '💪 Keep going. Read the explanations below, then try again.') + '</p>' +
        (units.length > 1 ? '<div style="text-align:left;max-width:520px;margin:10px auto">' + units.map(function (u) { var b = byU[u], p = b[0] / b[1] * 100; return '<div class="prow"><span>' + UNITS[u].emoji + ' Unit ' + u + '</span><span>' + b[0] + '/' + b[1] + '</span></div><div class="pbar" style="--uc:' + UNITS[u].color + '"><i style="width:' + p + '%"></i></div>'; }).join('') + '</div>' : '') +
        '<div class="actions" style="justify-content:center">' + (misses.length ? '<button class="btn primary" id="redo">🎯 Practice the ' + misses.length + ' I missed</button>' : '') + '<button class="btn' + (misses.length ? '' : ' primary') + '" id="again">Try again</button><a class="btn" href="' + o.back[0] + '">Back</a>' + (Object.keys(store.bank).length ? '<a class="btn" href="#review">Review my mistakes</a>' : '') + '</div></div>' +
        (misses.length ? '<div class="card missed"><h3 class="ch">What you missed</h3>' + misses.map(function (l) {
          var r = l.it.ch.filter(function (x) { return x.ok; })[0];
          if (l.it.sc) return '<div class="mrow"><div class="mq">' + l.it.q + '</div><div class="mw">You tapped: ' + l.picked.t + '. ' + l.picked.why + '</div><div class="ma">✅ ' + r.t + '</div><div class="mw">' + r.why + ' ' + sayBtn(r.why) + '</div></div>';
          return '<div class="mrow"><div class="mq">' + l.it.q + '</div>' + (l.it.g ? dia(l.it.g) + '<a class="small glink" href="#graph/' + l.it.g + '">🎛️ Play with this graph</a>' : '') + '<div class="mw">You picked: ' + l.picked.t + '. ' + l.picked.why + '</div><div class="ma">✅ ' + r.t + '</div><div class="mw">' + r.why + ' ' + sayBtn(r.why) + '</div></div>';
        }).join('') + '</div>' : ''));
      if (solo >= 90) confetti();
      if (o.onFinish) o.onFinish(score, timeUp);
      var rd = document.getElementById('redo');
      if (rd) rd.onclick = function () { var m = misses.map(function (l) { return l.it; }); runQuiz({ title: 'The ones I missed', back: o.back, items: shuffle(m), remake: function () { return shuffle(m); } }); };
      document.getElementById('again').onclick = function () { o.items = o.remake ? o.remake() : shuffle(items); runQuiz(o); };
    }
    show();
    if (o.minutes) { clearInterval(timerId); timerId = setInterval(tick, 1000); }
  }

  function similar(it, items) {
    var inQuiz = {}; items.forEach(function (x) { if (x.key) inQuiz[x.key] = 1; });
    var same = unitItems(it.u, function (x) { return x.t === it.t; }).filter(function (x) { return !inQuiz[x.key]; });
    return same.length ? same[Math.floor(Math.random() * same.length)] : null;
  }
  /* ---------- picking questions ---------- */
  function pickN(list, n) { return shuffle(list).slice(0, n); }
  function weighted(n) {
    var avail = [1, 2, 3, 4, 5, 6].filter(ready), tot = 0; avail.forEach(function (u) { tot += UNITS[u].wt; });
    if (!avail.length) return [];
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
  function finalItems(n, mix, drag) {
    if (!mix) return weighted(n);
    if (![1, 2, 3, 4, 5, 6].some(ready)) return [];
    var k = Math.round(n * 0.25), base = weighted(n - k), extra = [];
    var gens = [MI.drill.tap, MI.drill.which, MI.drill.crunch, MI.drill.shift].concat(MI.drill.predict ? [MI.drill.predict] : []).concat(drag && MI.drill.workout ? [MI.drill.workout] : []);   // drag questions: practice final only, never the mock (the real MCQ has none)
    for (var i = 0; i < k; i++) { var it = gens[i % gens.length].make(0, 1)[0]; if (it) extra.push(it); }
    return base.concat(extra).sort(function (a, b) { return a.u - b.u; });
  }

  /* ---------- pages ---------- */
  function unitBest(u) { var b = [store.best['u' + u], store.best['u' + u + 'h']].filter(function (x) { return x != null; }); return b.length ? Math.max.apply(null, b) : null; }
  function nextStep() {
    var tp = MI.traps && !planShut('#traps') && MI.traps.top(unitOpen); if (tp) return ['#traps/' + tp.id, '🪤', 'Beat a trap: ' + tp.n, 'You’ve slipped here ' + store.traps[tp.id].n + ' times. Five quick questions can fix it.'];
    for (var u = 1; u <= 6; u++) if (ready(u) && unitBest(u) == null) return ['#u/' + u, UNITS[u].emoji, 'Start Unit ' + u + ': ' + UNITS[u].name, 'Read the notes, then take the quick quiz.'];
    var bank = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); }).length;      // closed units' mistakes aren't counted (2026-12-11)
    if (bank >= 5) return ['#review', '🔁', 'Review your ' + bank + ' saved mistakes', 'Get them right once and they leave the list.'];
    var low = null; for (var v = 1; v <= 6; v++) if (ready(v) && unitBest(v) < 80 && (!low || unitBest(v) < unitBest(low))) low = v;
    if (low) return ['#u/' + low, UNITS[low].emoji, 'Bring Unit ' + low + ' up to 80%', 'Your best so far: ' + unitBest(low) + '%. Try the quiz again.'];
    if (store.best['d-tap'] == null) return ['#drill/tap', '👆', 'Read the graph', 'Tap the profit, the deadweight loss, the shutdown point… the AP exam loves these.'];
    if (store.best['d-crunch'] == null) return ['#drill/crunch', '🔢', 'Number crunch', 'Quick calculations with new numbers every time.'];
    if (store.best.final == null) return ['#final', '🎓', 'Take a practice final', 'All 6 units, weighted like the AP exam.'];
    if (!Object.keys(store.frq).length) return ['#frq', '✍️', 'Try a free-response question', 'Draw the graph on paper, then check it.'];
    return ['#final', '🎓', 'Beat your practice final score (' + store.best.final + '%)', 'Mix it up: try the AP-length test with the timer.'];
  }
  /* 2026-12-12 home chooser (kit/path.js, same pattern as apgov). No Canvas course for this class: built from what we know
     (a semester class with its final on all 6 units, then the AP exam; spring students use it from day one). The old home page is homeAll() at #all. */
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
    if (!window.KPATH) return homeAll();
    var ns = nextStep(), bank = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); }).length;
    var open = [1, 2, 3, 4, 5, 6].filter(function (u) { return has(u) && unitOpen('u' + u); });
    function uIcon(u) { return '<b style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;background:' + UNITS[u].color + ';color:#0d0f20;font-size:22px">' + u + '</b>'; }
    function units(hrefOf) { return open.map(function (u) { var b = unitBest(u); return { key: 'u' + u, href: hrefOf(u), icon: uIcon(u), label: esc(UNITS[u].name), sub: UNITS[u].w + ' of the AP exam' + (b != null ? ' · Best ' + b + '%' : '') }; }); }
    function D(id, sub) { var d = MI.drill[id]; return d ? { href: '#drill/' + id, icon: d.icon, name: esc(d.name), sub: sub || '', best: store.best['d-' + id] } : null; }
    var nDue = dueNow().length, daily = { href: '#daily', icon: '📅', name: 'Daily 10', sub: nDue && (store.daily || {}).d !== today() ? '🔁 ' + nDue + (nDue === 1 ? ' missed question is' : ' missed questions are') + ' back today' : (store.daily || {}).d === today() ? '✅ Done today' + (streak() ? ' · 🔥 ' + streak() + '-day streak' : '') : '10 quick questions on your weak spots' };
    var review = { href: '#review', icon: '🔁', name: 'Review my mistakes', sub: bank ? bank + ' questions to fix' : 'Questions you miss come here' };
    var gchal = { href: '#gchal/0/' + Date.now(), icon: '🎲', name: 'Graph challenge', sub: 'Predict what a what-if does to a graph' };
    /* every drill sits in one group; a drill added later (not named here) lands in "Words and explaining" so nothing is dropped */
    var GROUPS = [
      ['drag', '✋', 'Move the graph yourself', 'Drag curves, dots, and price lines', ['workout', 'ppc', 'move', 'tilt', 'control', 'price', 'mktfirm', 'point']],
      ['read', '👆', 'Read a graph', 'Tap the area, pick the graph, predict', ['tap', 'area', 'which', 'shift', 'predict', 'inspect']],
      ['nums', '🔢', 'Numbers and choices', 'Calculations and decisions at the margin', ['crunch', 'esort', 'margin', 'spend']],
      ['words', '🏷️', 'Words and explaining', 'Vocabulary, cause and effect, explanations', ['nameit', 'compare', 'match', 'chain', 'explain', 'draw']]
    ], named = {};
    GROUPS.forEach(function (g) { g[4].forEach(function (id) { named[id] = 1; }); });
    MI.drillOrder.forEach(function (id) { if (!named[id]) GROUPS[3][4].push(id); });
    var drills = { q: 'What kind of drill?', opts: GROUPS.map(function (g) {
      return { key: g[0], icon: g[1], label: g[2], sub: g[3], title: g[2], items: g[4].map(function (id) { var d = MI.drill[id]; return d ? D(id, d.blurb.split(/[.:]/)[0]) : null; }).filter(Boolean).concat(g[0] === 'read' ? [gchal] : []) };
    }) };
    var pods = podEps().length;
    var solo = [{ href: '#solo', icon: '🎮', name: 'Solo games', sub: 'Pick a game and a unit' }].concat(arcadeTiles('#arcade/', ''));
    var tree = { q: 'What are you getting ready for?', opts: [
      { key: 'final', icon: '🎓', label: 'The final exam', sub: 'All 6 units', next: { q: 'How do you want to study for the final?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Cheat sheet, study guides, graphs', title: 'Go over what you need to know', items: [
          { href: '#sheet', icon: '📄', name: 'Cheat sheet', sub: 'Each unit on one page' }, { href: '#words', icon: '🔎', name: 'Word list', sub: 'Every key word in plain English' }, { href: '#guide', icon: '📘', name: 'Study guides', sub: 'Printable, one per unit' },
          { href: '#graphs', icon: '📊', name: 'The must-know graphs', sub: 'Every graph, with Try it' }, { href: '#cards/all', icon: '🃏', name: 'All flashcards', sub: 'Every unit together' },
          pods ? { href: '#pod', icon: '🎧', name: 'Everyday Econ podcast', sub: pods + ' episodes' } : null,
          { href: '#plan', icon: '🗓️', name: 'My study plan', sub: 'A day-by-day plan to your test date' }].filter(Boolean) },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'With the why after every answer', title: 'Practice questions', items: [
          { href: '#final', icon: '🎓', name: 'Practice final', sub: 'Learn mode shows why after each question', best: store.best.final }, daily, review, { href: '#traps', icon: '🪤', name: 'My common traps', sub: 'The mix-ups behind your wrong answers' },
          D('crunch', 'New numbers every time'), D('which', 'Read an event, pick the graph'), D('shift', 'Which curve moves, and which way')].filter(Boolean) },
        { key: 'drills', icon: '⚡', label: 'Graphs and drills', sub: MI.drillOrder.length + ' drills, one skill at a time', next: drills },
        { key: 'write', icon: '✍️', label: 'The free-response part', sub: 'Draw the graph, explain the why', title: 'Free-response practice', items: [
          { href: '#frq', icon: '✍️', name: 'Free-response practice', sub: 'Draw on paper, then check' }, D('explain', 'What happens, why, and the rule'), D('chain', 'Cause and effect in order'), D('draw', 'Draw a graph by hand, then check it'), D('verbs', 'Identify, explain, calculate: what each asks'), { href: '#grade', icon: '🧑‍🏫', name: 'Grade this answer', sub: 'Score a student answer like a grader' }].filter(Boolean) },
        { key: 'test', icon: '📝', label: 'Test myself', sub: 'Score at the end', title: 'Test yourself', items: [
          { href: '#final', icon: '⏱️', name: 'Practice final (test mode)', sub: 'Pick Test mode on the next page', best: store.best.final },
          { href: '#ready', icon: '🎯', name: 'Am I ready?', sub: 'See which units you have mastered' },
          { href: '#reel', icon: '🌙', name: 'Night-before review', sub: 'Watch a unit’s walkthroughs back to back, read aloud' },
          { href: '#examday', icon: '🌅', name: 'Exam day tips', sub: 'Pacing, tricky questions, the night before' },
          window.KPRINT ? { href: '#printtest', icon: '🖨️', name: 'Print a practice test', sub: 'On paper, with an answer key' } : null].filter(Boolean) }
      ] } },
      open.length ? { key: 'unit', icon: '📘', label: 'A unit test', sub: 'Pick the unit, then learn, practice, or quiz', next: { q: 'Which unit?', opts: units(function (u) { return '#u/' + u; }) } } : null,
      open.length ? { key: 'class', icon: '📖', label: 'Today’s class or homework', sub: 'Read the lesson, then check yourself', next: { q: 'Which unit are you on?', opts: units(function (u) { return '#u/' + u + '/learn'; }) } } : null,
      { key: 'ap', icon: '🏁', label: 'The AP exam in May', sub: '60 multiple choice, then 3 free response', title: 'Get ready for the AP exam', items: [
        { href: '#mock', icon: '🏁', name: 'Mock AP exam', sub: 'Both sections, timed like the real one' },
        { href: '#final', icon: '🎓', name: 'Practice final', sub: 'All 6 units, weighted like the AP exam', best: store.best.final },
        { href: '#frq', icon: '✍️', name: 'Free-response practice', sub: 'Draw on paper, then check' },
        { href: '#ready', icon: '🎯', name: 'Am I ready?', sub: 'Which units you have mastered' },
        { href: '#plan', icon: '🗓️', name: 'My study plan', sub: 'A day-by-day plan to exam day' },
        { href: '#sheet', icon: '📄', name: 'Cheat sheet', sub: 'Each unit on one page' }, { href: '#words', icon: '🔎', name: 'Word list', sub: 'Every key word in plain English' },
        { href: '#drill/verbs', icon: '🔤', name: 'Task words', sub: 'What each free-response task word asks for' },
        { href: '#grade', icon: '🧑‍🏫', name: 'Grade this answer', sub: 'Score student answers like an AP reader' },
        { href: '#reel', icon: '🌙', name: 'Night-before review', sub: 'Each unit’s walkthroughs back to back' },
        { href: '#examday', icon: '🌅', name: 'Exam day tips', sub: 'Pacing and test-taking for the real thing' }] },
      { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'Solo, or with your class', next: { q: 'Who is playing?', opts: [
        { key: 'join', href: '#join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' },
        { key: 'solo', icon: '🎮', label: 'Just me', sub: 'At your own pace', title: 'Games to play on your own', items: solo }
      ] } },
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board', next: { q: 'What do you need?', opts: [
        { key: 'class', href: '#classgames', icon: '📽️', label: 'Run a class game', sub: 'Students join on their own devices' },
        { key: 'labs', icon: '🧪', label: 'Labs to show', sub: 'Move the numbers in front of the class', title: 'Hands-on labs', items: MI.labOrder.map(function (id) { var l = MI.labs[id]; return { href: '#lab/' + id, icon: l.icon, name: esc(l.name), sub: 'Unit ' + l.unit }; }) },
        { key: 'graphs', icon: '📊', label: 'Graphs to show', sub: 'Every graph has Try it buttons', title: 'Graphs to show', items: [{ href: '#graphs', icon: '📊', name: 'The must-know graphs', sub: 'Pick one, then use Try it' }, gchal] },
        window.KPRES && open.length ? { key: 'present', icon: '🖥️', label: 'Present the flashcards', sub: 'One big card at a time', title: 'Present the flashcards', items: open.map(function (u) { return { href: '#present/' + u, icon: UNITS[u].emoji, name: 'Unit ' + u, sub: esc(UNITS[u].name) }; }) } : null,
        window.KPRINT ? { key: 'print', href: '#printtest', icon: '🖨️', label: 'Print a practice test', sub: 'With an answer key' } : null,
        { key: 'guide', href: 'teachers.html', icon: '📄', label: 'Teacher guide', sub: 'One page: what is on this site' }
      ] } }
    ] };
    page(null, KPATH.render({ base: '#go', all: '#all', key: 'micro', path: path || [], tree: tree,
      top: todayCard() + '<a class="review" href="' + ns[0] + '"><span class="big">' + ns[1] + '</span><span><small>▶ Do this next</small><b>' + esc(ns[2]) + '</b>' + esc(ns[3]) + '</span></a>' }) +
      '<p style="text-align:center;margin:4px 0 0"><a class="small" href="#progress" style="color:inherit">📊 My progress</a></p>');
    wireToday();
  }
  function homeAll() {
    var ns = nextStep();
    var tiles = [1, 2, 3, 4, 5, 6].map(function (u) {
      var m = UNITS[u], b = unitBest(u);
      return '<a class="utile" href="#u/' + u + '" style="--uc:' + m.color + '"><div class="upic"><img src="img/u' + u + '.jpg?v=1" alt="" loading="lazy"><span class="un">' + u + '</span></div><h3>' + m.name + '</h3><div class="ut">' + m.w + ' of the AP exam</div>' + (b != null ? '<div class="best">Best: ' + b + '%</div>' : has(u) ? '' : '<div class="ut">Coming soon</div>') + '</a>';
    }).join('');
    var bank = Object.keys(store.bank).filter(function (k) { return unitOpen('u' + k.split(':')[0]); }).length;      // closed units' mistakes aren't counted (2026-12-11)
    page(null, (window.KPATH ? '<p style="margin:0 0 10px"><a class="btn" href="#go">🧭 Not sure where to start? Help me choose</a></p>' : '') +
      '<div class="card hero"><h2>Get ready for the final 🎓</h2><p class="lead">All 6 units of AP Microeconomics. Read the notes, play with the graphs, practice, and then take a practice final. Every wrong answer tells you why. ' + sayBtn('Get ready for the final. All 6 units of AP Microeconomics. Read the notes, play with the graphs, practice, and then take a practice final. Every wrong answer tells you why.') + '</p></div>' +
      todayCard() + '<a class="review" href="' + ns[0] + '"><span class="big">' + ns[1] + '</span><span><small>▶ Do this next</small><b>' + esc(ns[2]) + '</b>' + esc(ns[3]) + '</span></a>' +
      ((store.daily || {}).d === today() ? '<div class="card" style="padding:12px 16px">✅ Daily 10 done today. 🔥 ' + streak() + '-day streak. <a href="#daily">Do another</a></div>'
        : '<a class="review" href="#daily" style="background:linear-gradient(135deg,#1f8a5b,#2f8fd6)"><span class="big">📅</span><span><small>' + (streak() ? '🔥 ' + streak() + '-day streak' : 'Start a streak') + '</small><b>Daily 10</b>' + (dueNow().length ? '🔁 ' + dueNow().length + ' missed question' + (dueNow().length === 1 ? ' is' : 's are') + ' back today, plus your weak spots.' : '10 quick questions aimed at your weak spots and saved mistakes.') + '</span></a>') +
      KG.home() +
      '<div class="sem">Units</div><div class="utiles">' + tiles + '</div>' +
      '');
    wireToday();
  }

  /* ---------- Everyday Econ podcast (Colleen 2026-12-09; shared player ../podcast/player.js, episodes in podcast.js).
     Students see an episode only when it is approved AND has audio; ?preview=1 shows drafts. ---------- */
  var PREVIEW = /[?&]preview=1/.test(location.search);
  function podEps(u) { var P = window.MICRO_POD; if (!P || !window.Podcast) return []; return P.episodes.filter(function (e) { return (u ? e.unit === u : !e.unit || unitOpen('u' + e.unit)) && (PREVIEW || (e.status === 'approved' && e.audio)); }); }
  function podMount(list) {
    list.forEach(function (e) {
      var el = document.getElementById('pod-' + e.id); if (!el) return;
      Podcast.mount(el, { id: 'micro-' + e.id, title: 'Episode ' + e.episode + ': ' + e.title, sub: e.summary + (e.minutes ? ' (' + e.minutes + ' min)' : ''), audio: e.audio, minutes: e.minutes,
        draft: e.status !== 'approved', hosts: window.MICRO_POD.hosts, lines: e.lines }, MI.podvis && MI.podvis.has(e.id) ? { key: 'aslcool-micro-pod', stage: true, onLine: MI.podvis.stage(e.id, e.lines) } : { key: 'aslcool-micro-pod' });
    });
  }
  function podSlots(list) { return list.map(function (e) { return '<div id="pod-' + e.id + '" class="noprint"></div>'; }).join(''); }
  function podPage() {
    var list = podEps();
    page(['#', 'Home'], '<div class="card"><h2>🎧 Everyday Econ podcast</h2><p class="lead">Short episodes that walk through AP Micro with everyday examples. Ms. Nell explains, and Max asks the questions you might ask. Every episode has the words on screen, so you can read along. ' + sayBtn('Short episodes that walk through AP Micro with everyday examples.') + '</p></div>' +
      (list.length ? podSlots(list) : '<div class="card">New episodes are on the way. Check back soon!</div>'));
    podMount(list);
  }
  /* ---------- visual notes (2026-12-10: lesson cards, key-term cards, tap-to-enlarge diagrams) ---------- */
  function dia(id, cls) { return id ? '<div class="gwrap ' + (cls || '') + '"><button class="zoomable" data-dia="' + esc(id) + '" aria-label="Enlarge: ' + esc(MI.graphNames[id] || id) + '">' + MI.g(id) + '<span class="zbadge">🔍 Tap to enlarge</span></button></div>' : ''; }
  function termOf(x) { var m = /^\s*<b>([^<]{2,70})<\/b>\s*(?:\(([^)]{1,60})\))?\s*[:—–-]?\s*/.exec(x); return m ? { t: m[1], rest: x.slice(m[0].length), alt: m[2] } : null; }
  function boldTerms(list) { var out = []; list.forEach(function (x) { var re = /<b>([^<]{2,40})<\/b>/g, m; while ((m = re.exec(x))) { var t = m[1].replace(/[:.]$/, ''); if (out.indexOf(t) < 0 && !/^(NOT|ONE|ALL|BOTH|LESS|MORE|NO|YES)$/.test(t)) out.push(t); } }); return out; }
  var TOPIC_PICS = ['2.6'];
  /* 2026-12-12 hands-on inside the lesson: "Move it yourself" turns the still graph into the moveable one (tryit.js) in place, and the matching lab (labs.js) opens inside the lesson */
  function labShut(id) { var F = window.ASLF; return !!(F && F.hit && !(F.teacher && !F.preview) && F.hit('#lab/' + id)); }   // Teacher Portal lab switches ('labs', 'u2.lab-shift') hide the in-lesson lab too
  var LESSON_TRY = { '1.5': 'sunk', '4.1': 'mrgap', '6.3': 'freeride', '1.6': 'budget', '2.5': 'income', '3.4': 'profittypes' };   // 2026-12-13 moveable graphs for lessons with no still graph (tryit.js)
  var LESSON_LAB = { '1.4': 'trade', '2.3': 'elastic', '2.7': ['shift', 'twoshift'], '2.8': 'controls', '2.9': 'money', '3.2': 'costs', '3.6': 'firm', '4.2': 'mono', '4.5': 'game', '5.3': 'hire', '6.2': 'ext', '6.5': 'pie' };
  function lessonCard(u, n, i, color) {
    var num = (/^(\d+\.\d+)/.exec(n.h) || [])[1] || '', title = n.h.replace(/^\d+\.\d+\s*/, '');
    var terms = [], ideas = [], teacher = [];
    n.b.forEach(function (x) {
      if (/Your teacher|your teacher’s|your class/i.test(x)) { teacher.push(x); return; }
      var t = termOf(x); if (t && t.rest.length > 8) terms.push(t); else ideas.push(x);
    });
    var read = store.seen['n' + u + ':' + i], pic = TOPIC_PICS.indexOf(num) >= 0;
    var body = (ideas.length ? '<div class="ideas">' + ideas.map(function (x) { return '<div class="idea">' + x + '</div>'; }).join('') + '</div>' : '') +
      (n.g ? '<div class="lgraph">' + dia(n.g, 'big') + '</div>' + (MI.tryit && MI.tryit.has(n.g) ? '<div class="lmoveslot"><button class="btn primary lmove" type="button" data-g="' + n.g + '">🎛️ Move it yourself</button><span class="small"> Drag sliders and tap what-ifs; the graph redraws right here.</span></div>' : '') : '') +
      (!n.g && LESSON_TRY[num] && MI.tryit && MI.tryit.has(LESSON_TRY[num]) ? '<div class="lmoveslot"><button class="btn primary lmove" type="button" data-g="' + LESSON_TRY[num] + '">🎛️ Try it yourself</button><span class="small"> Drag the sliders and watch the graph and numbers change.</span></div>' : '') +
      [].concat(LESSON_LAB[num] || []).filter(function (id) { return MI.labs && MI.labs[id] && !labShut(id); }).map(function (id) { return '<div class="llabslot"><button class="btn llab" type="button" data-lab="' + id + '">' + MI.labs[id].icon + ' Open the lab here: ' + esc(MI.labs[id].name) + '</button></div>'; }).join('') +
      (MI.explain && MI.explain.has(num) ? '<div class="xslot" data-t="' + num + '"><button class="btn primary xopen" type="button">🎬 Watch it step by step</button></div>' : '') +
      (terms.length ? '<div class="kgrid">' + terms.map(function (t, k) { return '<div class="tcard" style="--uc:' + color + '"><div class="tt">' + t.t + (t.alt ? ' <span class="talt">(' + t.alt + ')</span>' : '') + '</div><div class="tb">' + t.rest + '</div></div>'; }).join('') + '</div>' : '') +
      teacher.map(function (x) { return '<div class="kteach">📚 ' + x + '</div>'; }).join('') +
      '<div class="checkme" data-u="' + u + '" data-t="' + num + '"><button class="btn">🧠 Check yourself: one quick question on ' + num + '</button></div>' +
      '<div class="actions"><button class="btn ghost markread" data-k="n' + u + ':' + i + '">' + (read ? '✅ Read' : '☐ Mark as read') + '</button><a class="btn ghost" href="#quiz/' + u + '/t/' + num + '">❓ 10 questions on ' + num + '</a></div>';
    return '<details class="lesson" id="les-' + i + '" style="--uc:' + color + '"' + (i === 0 ? ' open' : '') + '><summary>' + (pic ? '<img class="lthumb" src="img/t' + num + '.jpg?v=1" alt="" loading="lazy">' : '') + '<span class="lnum">' + num + '</span><span class="ltitle">' + esc(title) +
      '<span class="lmeta">' + (terms.length ? terms.length + (terms.length === 1 ? ' key term' : ' key terms') : n.b.length + ' ideas') + (n.g ? ' · 🗺️ ' + esc(MI.graphNames[n.g] || 'diagram') : '') + '</span></span>' + (read ? '<span class="lread">✅</span>' : '') + '</summary>' +
      '<div class="lbody">' + (pic ? '<img class="lpic" src="img/t' + num + '.jpg?v=1" alt="" loading="lazy">' : '') + sayBtn(n.h + '. ' + n.b.join('. '), 'Read it to me') + body + '</div></details>';
  }
  function unitPage(u, sec) {
    var m = UNITS[u], d = U(u);
    if (!has(u)) { page(['#', 'Home'], '<div class="card"><h2>' + m.emoji + ' Unit ' + u + ': ' + m.name + '</h2><p class="lead">This unit is still being written. Check back soon!</p></div>'); return; }
    var hard = d.q.filter(function (x) { return x.lvl === 2; }).length;
    var labs = MI.labOrder.filter(function (id) { return MI.labs[id].unit === u; });
    var gr = Object.keys(MI.graphUnit).filter(function (g) { return MI.graphUnit[g] === u; });
    var live = gr.filter(function (g) { return MI.tryit && MI.tryit.has(g); });
    var ds = MI.drillOrder.filter(function (id) { return MI.drill[id].count(u); });
    var nread = d.notes.filter(function (n, i) { return store.seen['n' + u + ':' + i]; }).length;
    var pods = podEps(u);
    var traps = (d.traps || []).map(function (t) { return '<div class="trapc"><div class="trx">❌ ' + t[0] + '</div><div class="trf">✅ ' + t[1] + '</div>' + sayBtn(t[0] + '. ' + t[1]) + '</div>'; }).join('');
    /* 2026-12-11 unit hub (kit/hub.js): Simulators for class first (labs + graphs you can move), then Learn · Practice · Quiz, each on its own page (#u/3/learn) */
    var hub = { base: '#u/' + u, sections: [
      { key: 'sim', title: 'For class', blurb: 'Put it on the board: class games, labs, and graphs.',
        items: [].concat([{ href: '#classgames', icon: '👥', name: 'Class games', sub: 'Everyone plays on their own device; the board shows the game' }], labs.map(function (id) { var l = MI.labs[id]; return { href: '#lab/' + id, icon: l.icon, name: esc(l.name), sub: 'Hands-on lab' }; }),
          live.map(function (g) { return { href: '#graph/' + g, icon: '🎛️', name: esc(MI.graphNames[g] || g), sub: 'Graph you can move' }; })) },
      { key: 'learn', note: nread + ' of ' + d.notes.length + ' lessons read', done: nread >= d.notes.length,
        items: [{ href: '#guide/' + u, icon: '📘', name: 'Printable study guide', sub: 'Notes, traps, graphs, terms' }].concat(reelList(u).length ? [{ href: '#reel/' + u, icon: '🌙', name: 'Watch the whole unit', sub: reelList(u).length + ' walkthroughs back to back, read aloud' }] : []),
        html: (pods.length ? '<div class="card"><h3 class="ch">🎧 Listen first</h3>' + podSlots(pods) + '</div>' : '') +
          (gr.length ? '<div class="sem">📊 Graphs</div><div class="mstrip">' + gr.map(function (g) { return '<button class="mthumb zoomable" data-dia="' + g + '">' + MI.g(g) + '<span>' + esc(MI.graphNames[g]) + '</span></button>'; }).join('') + '</div>' : '') +
          '<div class="sem">📖 Lessons</div><div class="tnav">' + d.notes.map(function (n, i) { var num = (/^(\d+\.\d+)/.exec(n.h) || [])[1] || (i + 1); return '<button class="chipbtn' + (store.seen['n' + u + ':' + i] ? ' on' : '') + '" data-go="' + i + '" title="' + esc(n.h) + '">' + num + '</button>'; }).join('') + '</div>' +
          d.notes.map(function (n, i) { return lessonCard(u, n, i, m.color); }).join('') },
      { key: 'practice', done: false,
        items: [].concat([{ href: '#cards/' + u, icon: '🃏', name: 'Flashcards', sub: d.cards.length + ' cards' }], window.KPRES ? [{ href: '#present/' + u, icon: '🖥️', name: 'Present the cards', sub: 'For class: one big card at a time on the board' }] : [],
          ds.map(function (id) { var dd = MI.drill[id]; return { href: '#drill/' + id + '/' + u, icon: dd.icon, name: esc(dd.name), sub: dd.blurb, best: store.best['d-' + id + u] }; }),
          gr.some(MI.tryit.canPredict) ? [{ href: '#gchal/' + u + '/' + Date.now(), icon: '🎲', name: 'Graph challenge', sub: 'Predict, then watch it move' }] : []),
        html: traps ? '<div class="sem">⚠️ Common traps: the mistake and the fix</div><div class="trapgrid">' + traps + '</div>' : '' },
      { key: 'quiz', done: unitBest(u) != null,
        items: [].concat([{ href: '#quiz/' + u, icon: '❓', name: 'Quick quiz', sub: '10 from the whole unit', best: store.best['u' + u] }],
          hard ? [{ href: '#quiz/' + u + '/hard', icon: '🔥', name: 'AP-level challenge', sub: '10 harder questions', best: store.best['u' + u + 'h'] }] : [],
          d.frq && d.frq.length ? [{ href: '#frq/' + u, icon: '✍️', name: 'Free response', sub: d.frq.length + ' AP-style questions' }] : []) },
      { key: 'games', items: arcadeTiles('#arcade/', '/' + u) }      // 2026-12-11 shared Arcade (kit/arcade.js)
    ] };
    hub.sections[0].items.length > 6 && (hub.simCap = 4); if (sec && !KHUB.has(hub, sec)) sec = '';
    page(sec ? ['#u/' + u, 'Unit ' + u] : ['#', 'Home'],
      '<div class="uhero' + (sec ? ' kh-compact' : '') + '" style="--uc:' + m.color + '"><div class="uhe"><img class="uhimg" src="img/u' + u + '.jpg?v=1" alt=""></div><div><div class="uhn">Unit ' + u + ' · ' + m.w + ' of the AP exam</div><h2>' + m.name + '</h2><div class="uhb">' + m.blurb + '</div>' +
      '<div class="pills"><span>📖 ' + d.notes.length + ' topics</span><span>❓ ' + d.q.length + ' questions</span><span>🃏 ' + d.cards.length + ' flashcards</span>' + (gr.length ? '<span>📊 ' + gr.length + ' graphs</span>' : '') + '<span>✅ ' + nread + ' of ' + d.notes.length + ' read</span></div></div></div>' +
      (sec ? KHUB.section(hub, sec) : KHUB.chooser(hub)));
    app.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { var el = document.getElementById('les-' + b.dataset.go); el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; });
    app.querySelectorAll('.markread').forEach(function (b) { b.onclick = function () { var k = b.dataset.k; if (store.seen[k]) delete store.seen[k]; else store.seen[k] = 1; save(); b.textContent = store.seen[k] ? '✅ Read' : '☐ Mark as read'; }; });
    function checkOne(c) {
      var pool = unitItems(+c.dataset.u, function (x) { return x.t === c.dataset.t; }); if (!pool.length) pool = unitItems(+c.dataset.u);
      if (!pool.length) { c.innerHTML = '<div class="small">No questions yet. Check back soon!</div>'; return; }
      var it = pool[Math.floor(Math.random() * pool.length)];
      c.innerHTML = '<div class="card inner"></div>';
      mc(c.firstChild, it, function (ok) {
        if (it.key) { markQ(it.key, ok, it.hinted); save(); }
        var nb = document.createElement('div'); nb.className = 'actions'; nb.innerHTML = '<button class="btn">🧠 Another one</button>'; c.firstChild.appendChild(nb);
        nb.firstChild.onclick = function () { stopTalk(); checkOne(c); };
      });
    }
    podMount(podEps(u));
    app.querySelectorAll('.checkme').forEach(function (c) { c.querySelector('button').onclick = function () { checkOne(c); }; });
  }

  /* ---------- tap any diagram to enlarge: full screen, zoom buttons, pinch or scroll to pan ---------- */
  function openZoom(id) {
    var z = 1, ov = document.createElement('div'); ov.className = 'zoomov';
    ov.innerHTML = '<div class="zbar"><b>' + esc(MI.graphNames[id] || '') + '</b><span><button class="btn" data-z="-1" aria-label="Zoom out">−</button><button class="btn" data-z="1" aria-label="Zoom in">＋</button><a class="btn" href="#graph/' + id + '">🎛️ Try it</a><button class="btn primary" data-x aria-label="Close">✕ Close</button></span></div><div class="zarea"><div class="zin">' + MI.g(id) + '</div></div>';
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
    if (mode === 'hard') return runQuiz({ title: 'Unit ' + u + ' AP-level challenge', key: 'u' + u + 'h', back: ['#u/' + u, 'Unit ' + u], remake: function () { return pickN(unitItems(u, function (x) { return x.lvl === 2; }), 10); }, items: pickN(unitItems(u, function (x) { return x.lvl === 2; }), 10) });
    if (mode === 't') return runQuiz({ title: topicName(u, t), key: 'u' + u + 't' + t, back: ['#u/' + u, 'Unit ' + u], remake: function () { return pickN(unitItems(u, function (x) { return x.t === t; }), 10); }, items: pickN(unitItems(u, function (x) { return x.t === t; }), 10) });
    runQuiz({ title: 'Unit ' + u + ': ' + m.name, key: 'u' + u, back: ['#u/' + u, 'Unit ' + u], remake: function () { return pickN(unitItems(u), 10); }, items: pickN(unitItems(u), 10) });
  }

  /* ---------- Mock AP exam: Section I = 60 questions in 70 minutes; Section II = 3 free-response (1 long, 2 short) in 60 minutes,
     self-scored with the model answers. Composite = 2/3 multiple choice + 1/3 free response (long counts half of Section II). ---------- */
  var mockFR = null;
  function apEst(c) { return c >= 70 ? 5 : c >= 57 ? 4 : c >= 45 ? 3 : c >= 33 ? 2 : 1; }
  function mockPage() {
    var m = store.mock || {}, last = (store.mockHist || []).slice(-1)[0];
    page(['#', 'Home'], '<div class="card setup"><h2>🏁 Mock AP exam</h2><p class="lead">The whole exam, the real way: Section I is 60 multiple-choice questions in 70 minutes. Section II is 3 free-response questions (one long, two short) in 60 minutes, written on paper and then graded with the model answers. ' + sayBtn('The whole exam, the real way. Section I is 60 multiple-choice questions in 70 minutes. Section two is 3 free-response questions in 60 minutes, written on paper and then graded with the model answers.') + '</p>' +
      '<ul><li>Set aside about 2 hours and 15 minutes, or do Section I now and Section II later (your Section I score is saved).</li><li>Have paper and a pencil ready for Section II.</li><li>No feedback until the end, just like the real thing.</li></ul>' +
      (m.mcq != null && m.fr == null ? '<div class="msg info">Section I is done: <b>' + m.mcq + '%</b>. Ready for Section II?</div><div class="actions"><button class="btn primary" id="s2">Start Section II →</button><button class="btn" id="s1">Redo Section I</button></div>'
        : '<div class="actions"><button class="btn primary" id="s1">Start Section I →</button></div>') +
      (last ? '<p class="small">Last mock exam (' + last.d + '): multiple choice ' + last.mcq + '%, free response ' + last.fr + '%, estimated AP score ' + last.ap + '.</p>' : '') + '</div>');
    var b2 = document.getElementById('s2'); if (b2) b2.onclick = mockSec2;
    document.getElementById('s1').onclick = function () {
      if (!weighted(1).length) { page(['#mock', 'Mock AP exam'], '<div class="card">' + CLOSED_MSG + '</div>'); return; }
      runQuiz({ title: 'Mock exam, Section I', key: 'mock1', back: ['#mock', 'Mock AP exam'], test: true, minutes: 70, items: finalItems(60, true),
        onFinish: function (score) {
          store.mock = { mcq: score }; save();
          var sc = document.querySelector('.score .actions');
          if (sc) sc.insertAdjacentHTML('beforebegin', '<div class="msg info" style="text-align:left">Section I saved. Take a short break if you like, then do Section II (free response). It counts for one third of the exam. <div class="actions"><a class="btn primary" href="#mock">Go to Section II →</a></div></div>');
        } });
    };
  }
  function pickFR() {
    var all = [];
    [1, 2, 3, 4, 5, 6].filter(function (u) { return unitOpen('u' + u); }).forEach(function (u) { (U(u).frq || []).forEach(function (f, i) { all.push({ u: u, i: i, f: f }); }); });
    all = shuffle(all);
    var longs = all.filter(function (x) { return x.u >= 2 && x.u <= 4; }).sort(function (a, b) { return b.f.parts.length - a.f.parts.length; });
    if (!longs.length) longs = all.slice().sort(function (a, b) { return b.f.parts.length - a.f.parts.length; });   // Units 2-4 closed: longest open question
    if (!longs.length) return [];
    var L = longs.slice(0, 4)[Math.floor(Math.random() * Math.min(4, longs.length))];
    var shorts = all.filter(function (x) { return x !== L && x.u !== L.u && x.f.title !== L.f.title; }).sort(function (a, b) { return a.f.parts.length - b.f.parts.length; }), S = [];
    shorts.forEach(function (x) { if (S.length < 2 && !S.some(function (y) { return y.u === x.u || y.f.title === x.f.title; })) S.push(x); });
    return [L].concat(shuffle(S));
  }
  function mockSec2() {
    var qs = pickFR(), t0 = Date.now();
    if (!qs.length) { page(['#mock', 'Mock AP exam'], '<div class="card">' + CLOSED_MSG + '</div>'); return; }
    mockFR = qs;
    page(['#mock', 'Mock AP exam'], '<div class="card"><div class="qtop"><span>Mock exam, Section II</span><span class="timer" id="tm"></span></div>' +
      '<p class="lead">Write your answers on paper. Draw every graph with labeled axes and labeled curves. When you’re done (or time is up), grade yourself with the model answers.</p></div>' +
      qs.map(function (x, n) {
        return '<div class="card"><h3>Question ' + (n + 1) + (n === 0 ? ' (long, counts half of Section II)' : ' (short)') + ': ' + esc(x.f.title) + '</h3><div class="qtxt" style="font-weight:500">' + x.f.setup + ' ' + sayBtn(x.f.setup) + '</div>' +
          x.f.parts.map(function (p) { return '<div class="frqpart"><b>' + p.q + '</b> ' + sayBtn(p.q) + '</div>'; }).join('') + '</div>';
      }).join('') + '<div class="actions"><button class="btn primary" id="grade">I’m done writing: grade my answers →</button></div>');
    function tick() {
      var el = document.getElementById('tm'); if (!el) { clearInterval(timerId); return; }
      var left = 3600 - Math.floor((Date.now() - t0) / 1000);
      if (left <= 0) { clearInterval(timerId); el.textContent = '⏱ Time’s up: put your pencil down'; return; }
      el.textContent = '⏱ ' + Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    }
    clearInterval(timerId); tick(); timerId = setInterval(tick, 1000);
    document.getElementById('grade').onclick = function () { clearInterval(timerId); mockGrade(qs); };
  }
  function mockGrade(qs) {
    var got = qs.map(function (x) { return x.f.parts.map(function () { return null; }); });
    page(['#mock', 'Mock AP exam'], '<div class="card"><h2>Grade your free response</h2><p class="lead">For each part, read the model answer and what earns the point. Be strict, like a real grader: if a label is missing, the point is missed.</p></div>' +
      qs.map(function (x, n) {
        return '<div class="card"><h3>Question ' + (n + 1) + ': ' + esc(x.f.title) + '</h3>' + (x.f.g ? dia(x.f.g) : '') +
          x.f.parts.map(function (p, j) {
            return '<div class="frqpart"><b>' + p.q + '</b><div class="model">' + p.a + ' ' + sayBtn(p.a) + '<div class="pts">To earn the point: ' + p.pts + '</div></div>' +
              '<div class="actions" data-q="' + n + '" data-p="' + j + '"><button class="btn mk" data-v="1">✅ I earned it</button><button class="btn mk" data-v="0">🔁 Missed it</button></div></div>';
          }).join('') + '</div>';
      }).join('') + '<div class="actions"><button class="btn primary" id="fin" disabled>See my estimated AP score →</button><span class="small" id="left"></span></div>');
    function upd() {
      var n = 0; got.forEach(function (g) { g.forEach(function (v) { if (v === null) n++; }); });
      document.getElementById('fin').disabled = n > 0; document.getElementById('left').textContent = n ? n + ' part' + (n > 1 ? 's' : '') + ' left to grade' : '';
    }
    document.querySelectorAll('.mk').forEach(function (b) {
      b.onclick = function () {
        var a = b.parentNode; got[+a.dataset.q][+a.dataset.p] = b.dataset.v === '1';
        a.querySelectorAll('.mk').forEach(function (x) { x.classList.remove('primary'); }); b.classList.add('primary'); upd();
      };
    });
    upd();
    document.getElementById('fin').onclick = function () {
      var pct = got.map(function (g) { return g.filter(Boolean).length / g.length; });
      var wts = [0.5, 0.25, 0.25].slice(0, pct.length), wsum = wts.reduce(function (a, b) { return a + b; }, 0);   // fewer than 3 questions only when the teacher has closed units
      var fr = Math.round(100 * pct.reduce(function (a, v, j) { return a + v * wts[j]; }, 0) / wsum);
      qs.forEach(function (x, n) { store.frq[x.u + ':' + x.i] = [got[n].filter(Boolean).length, got[n].length]; });
      var mcq = (store.mock || {}).mcq || 0, comp = Math.round(mcq * 2 / 3 + fr / 3), ap = apEst(comp);
      var d = new Date(), ds = (d.getMonth() + 1) + '/' + d.getDate();
      store.mockHist = (store.mockHist || []).concat([{ d: ds, mcq: mcq, fr: fr, comp: comp, ap: ap }]).slice(-10); store.mock = {}; save();
      page(['#mock', 'Mock AP exam'], '<div class="card score"><div class="small">Mock AP exam</div><div class="big">' + ap + '</div><div><b>Estimated AP score</b> (out of 5)</div>' +
        '<div style="text-align:left;max-width:520px;margin:14px auto"><div class="prow"><span>Section I: multiple choice (two thirds)</span><span>' + mcq + '%</span></div><div class="prow"><span>Section II: free response (one third)</span><span>' + fr + '%</span></div><div class="prow"><span><b>Combined</b></span><span><b>' + comp + ' of 100</b></span></div></div>' +
        '<p>' + (ap >= 4 ? '🌟 You’re on track. Keep the streak going and review your misses.' : ap === 3 ? '👍 Passing range. Your trickiest topics are the fastest way up.' : '💪 Not there yet, and that’s what practice is for. Start with your trickiest topics.') + '</p>' +
        '<p class="small">This is a rough estimate. The College Board sets the real cutoffs each year and doesn’t publish them ahead of time, and your free-response score here is self-graded.</p>' +
        '<div class="actions" style="justify-content:center"><a class="btn primary" href="#progress">🧩 My trickiest topics</a><a class="btn" href="#mock">Mock exam page</a></div></div>');
      if (ap >= 4) confetti();
    };
  }
  function finalPage() {
    var have = [1, 2, 3, 4, 5, 6].filter(has);
    page(['#', 'Home'], '<div class="card setup"><h2>🎓 Practice final</h2><p class="lead">Questions from every unit, weighted the way the AP exam weights them (Units 2 and 3 count most). ' + sayBtn('Questions from every unit, weighted the way the AP exam weights them. Units 2 and 3 count most.') + '</p>' +
      (have.length < 6 ? '<p class="small">Right now this uses Units ' + have.join(', ') + '. The rest are still being written.</p>' : '') +
      '<h3>How long?</h3><div class="modebar" id="len"><button class="mode" data-v="20">20 questions</button><button class="mode on" data-v="40">40 questions</button><button class="mode" data-v="60">60 questions (AP length)</button></div>' +
      '<h3>How?</h3><div class="modebar" id="how"><button class="mode on" data-v="learn">Learn mode: see why after each question</button><button class="mode" data-v="test">Test mode: score at the end</button></div>' +
      '<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="mix" checked> Mix in graph-reading and calculation questions (about 1 in 4), like the real exam</label>' +
      '<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="tmr"> Use a timer (AP pace: 70 minutes for 60 questions)</label>' +
      '<div class="actions"><button class="btn primary" id="start">Start →</button></div>' + (store.best.final != null ? '<p class="small">Your best practice final: ' + store.best.final + '%</p>' : '') + '</div>');
    var st = { len: 40, how: 'learn' };
    [['len', 'len'], ['how', 'how']].forEach(function (p) {
      document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (b) { b.onclick = function () { document.querySelectorAll('#' + p[0] + ' .mode').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); st[p[1]] = p[0] === 'len' ? +b.dataset.v : b.dataset.v; }; });
    });
    document.getElementById('start').onclick = function () {
      var timed = document.getElementById('tmr').checked, mix = document.getElementById('mix').checked;
      if (!weighted(1).length) { page(['#final', 'Practice final'], '<div class="card">' + CLOSED_MSG + '</div>'); return; }
      runQuiz({ title: 'Practice final (' + st.len + ')', key: 'final', back: ['#final', 'Practice final'], test: st.how === 'test', minutes: timed ? Math.round(st.len * 70 / 60) : 0, items: finalItems(st.len, mix, true), remake: function () { return finalItems(st.len, mix, true); } });
    };
  }

  function drillRoute(id, u) {
    var d = MI.drill[id]; if (!d) return home();
    var make = function () { return d.make(u, 10); };
    if (!u && window.ASLF && !d.count(0)) return page(['#', 'Home'], '<div class="card">' + CLOSED_MSG + '</div>');
    runQuiz({ title: d.name + (u ? ': Unit ' + u : ': all units'), key: 'd-' + id + (u || ''), back: u ? ['#u/' + u, 'Unit ' + u] : ['#', 'Home'], items: make(), remake: make });
  }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function yesterday() { var d = new Date(Date.now() - 864e5); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function streak() { var dl = store.daily || {}; return dl.d === today() || dl.d === yesterday() ? dl.streak || 0 : 0; }
  function dailyItems() {
    var units = [1, 2, 3, 4, 5, 6].filter(ready).sort(function (a, b) { var x = unitBest(a), y = unitBest(b); return (x == null ? -1 : x) - (y == null ? -1 : y); });
    var weak = units.slice(0, 2), out = [];
    /* due-today comebacks first (up to 4, oldest first), then saved mistakes, so there are at least 3 mistake questions when there are any */
    var take = dueNow().slice(0, 4), have = {}; take.forEach(function (k) { have[k] = 1; });
    pickN(Object.keys(store.bank).filter(function (k) { return !have[k] && unitOpen('u' + k.split(':')[0]); }), Math.max(0, 3 - take.length)).forEach(function (k) { take.push(k); });
    take.forEach(function (k) { var p = k.split(':'), it = item(+p[0], +p[1]); if (it) { if (store.due && store.due[k]) it.back = 1; out.push(it); } });
    var used = {}; out.forEach(function (x) { used[x.key] = 1; });
    var pool = shuffle(unitItems(weak[0]).concat(unitItems(weak[1] || weak[0]))).filter(function (x) { return !used[x.key]; });
    out = out.concat(pool.slice(0, 7 - out.length));
    shuffle([MI.drill.tap, MI.drill.crunch, MI.drill.chain].concat(MI.drill.predict ? [MI.drill.predict] : []).concat(MI.drill.workout ? [MI.drill.workout] : [])).slice(0, 3).forEach(function (d) { var it = d.make(Math.random() < 0.5 ? weak[0] : 0, 1)[0] || d.make(0, 1)[0]; if (it) out.push(it); });
    return shuffle(out);
  }
  function dailyPage() {
    if (window.ASLF && ![1, 2, 3, 4, 5, 6].some(ready)) return page(['#', 'Home'], '<div class="card">' + CLOSED_MSG + '</div>');
    runQuiz({ title: 'Daily 10', key: 'daily', back: ['#', 'Home'], items: dailyItems(), remake: dailyItems, onFinish: function () {
      var dl = store.daily || {}, t = today();
      if (dl.d !== t) { dl.streak = dl.d === yesterday() ? (dl.streak || 0) + 1 : 1; dl.d = t; dl.best = Math.max(dl.best || 0, dl.streak); store.daily = dl; save(); }
      var sc = document.querySelector('.score p'); if (sc) sc.insertAdjacentHTML('afterend', '<p><b>🔥 ' + dl.streak + '-day streak!</b> Come back tomorrow for a new Daily 10.</p>');
    } });
  }
  /* 2026-12-16 My common traps: traps.js finds the mix-up behind a wrong pick; practice uses the questions that set that trap, then more from its lesson */
  if (MI.hints) MI.hints.shut = function () { return planShut('#hints'); };   /* Teacher Portal switch 'hints' */
  if (MI.traps) { MI.traps.bind(function () { return store.traps || (store.traps = {}); }, save); MI.traps.shut = labShut; }
  function trapItems(t) {
    var s = (store.traps || {})[t.id] || {}, done = s.r || {};
    function get(k) { var p = k.split(':'); return unitOpen('u' + p[0]) ? item(+p[0], +p[1]) : null; }
    var fresh = shuffle(t.qs.filter(function (k) { return !done[k]; })), old = shuffle(t.qs.filter(function (k) { return done[k]; }));
    var out = fresh.concat(old).map(get).filter(Boolean).slice(0, 5);
    if (out.length < 5) out = out.concat(pickN(unitItems(t.u, function (x) { return x.t === t.l; }).filter(function (it) { return t.qs.indexOf(it.key) < 0; }), 5 - out.length));
    return out;
  }
  function trapsPage(id) {
    page(['#', 'Home'], MI.traps.page(unitOpen, id));
    app.querySelectorAll('.trgo').forEach(function (b) { b.onclick = function () { var t = MI.traps.byId[b.dataset.trap]; runQuiz({ title: 'Beat the trap: ' + t.n, back: ['#traps/' + t.id, 'This trap'], items: trapItems(t), remake: function () { return trapItems(t); } }); }; });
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
    (which === 'all' ? [1, 2, 3, 4, 5, 6].filter(function (u) { return unitOpen('u' + u) && unitOpen('u' + u + '.cards'); }) : [+which]).forEach(function (u) { U(u).cards.forEach(function (c, i) { if (!qo(c[0])) list.push({ u: u, k: u + ':' + i, f: c[0], b: c[1] }); }); });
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
    [1, 2, 3, 4, 5, 6].forEach(function (u) {
      if (only && u !== only) return;
      if (!only && !(unitOpen('u' + u) && unitOpen('u' + u + '.frq'))) return;
      var f = U(u).frq || []; if (!f.length) return;
      out += '<div class="card"><h3 class="ch">' + UNITS[u].emoji + ' Unit ' + u + ': ' + UNITS[u].name + '</h3>' + f.map(function (x, i) {
        var s = store.frq[u + ':' + i];
        return '<a class="act" href="#frq/' + u + '/' + i + '"><span class="ai">✍️</span><span><div class="an">' + esc(x.title) + '</div><div class="ap">' + x.parts.length + ' parts</div></span>' + (s ? '<span class="lt">' + s[0] + '/' + s[1] + '</span>' : '') + '</a>';
      }).join('') + '</div>';
    });
    page(only ? ['#u/' + only, 'Unit ' + only] : ['#', 'Home'], '<div class="card"><h2>✍️ Free-response practice</h2><p class="lead">The AP exam has 3 free-response questions (one long, two short). Graders give a point for each correct, labeled piece. Work on paper first: draw the graph and write your answer. Then check yourself against the model answer. ' + sayBtn('The AP exam has 3 free-response questions. Graders give a point for each correct, labeled piece. Work on paper first: draw the graph and write your answer. Then check yourself against the model answer.') + '</p>' +
      '<p class="small">Graph checklist: label both axes, label every curve, mark equilibrium values with dashed lines to the axes, and use arrows for shifts.</p><div class="actions"><a class="btn" href="#drill/verbs' + (only ? '/' + only : '') + '">🔤 Task words drill</a><a class="btn" href="#grade">🧑‍🏫 Grade this answer</a><a class="btn ghost" href="#examday">🌅 Exam day tips</a></div></div>' + (out || '<div class="card">Coming soon.</div>'));
  }
  function frqPage(u, i) {
    var f = U(u).frq[i]; if (!f) return frqList();
    var k = 0, got = [];
    function show() {
      var done = f.parts.slice(0, k).map(function (p, j) { return '<div class="frqpart"><b>' + p.q + '</b><div class="model">' + p.a + '<div class="pts">' + (got[j] ? '✅ You got this point.' : '🔁 Not yet: review this one.') + '</div></div></div>'; }).join('');
      var cur = f.parts[k];
      var body = '<div class="card"><h2>' + esc(f.title) + '</h2><div class="qtxt" style="font-weight:500">' + f.setup + ' ' + sayBtn(f.setup) + '</div>' + done;
      if (cur) {
        body += '<div class="frqpart"><b>' + cur.q + '</b> ' + sayBtn(cur.q) + '<p class="small">Answer on paper first. Then:</p><div class="actions"><button class="btn primary" id="show">Show the model answer</button></div><div id="ans"></div></div>';
      } else {
        var s = got.filter(Boolean).length; store.frq[u + ':' + i] = [s, f.parts.length]; save();
        body += (f.g ? '<h3>The graph</h3>' + dia(f.g) + '<a class="small glink" href="#graph/' + f.g + '">🎛️ Play with this graph</a>' : '') + '<div class="msg ' + (s === f.parts.length ? 'good' : 'info') + '">You earned ' + s + ' of ' + f.parts.length + ' points. ' + (s === f.parts.length ? '🌟 Full marks!' : 'Look at the parts marked “Not yet,” then try another question.') + '</div>' +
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
    [1, 2, 3, 4, 5, 6].filter(function (u) { return unitOpen('u' + u); }).forEach(function (u) {
      var gs = Object.keys(MI.graphUnit).filter(function (g) { return MI.graphUnit[g] === u; });
      out += '<div class="sem">' + UNITS[u].emoji + ' Unit ' + u + ': ' + UNITS[u].name + '</div><div class="gal">' + gs.map(function (g) { return '<a href="#graph/' + g + '">' + MI.g(g) + MI.graphNames[g] + '</a>'; }).join('') + '</div>';
    });
    page(['#', 'Home'], '<div class="card"><h2>📊 The must-know graphs</h2><p class="lead">AP free-response questions almost always ask you to draw one of these. Tap one for the “how to draw it” tips, then change the facts with 🎛️ Try it and test yourself with 🎯 Predict first. ' + sayBtn('AP free-response questions almost always ask you to draw one of these. Tap one for the how to draw it tips, then change the facts with Try it, and test yourself with Predict first.') + '</p><div class="actions"><a class="btn primary" href="#gchal/0/' + Date.now() + '">🎲 Graph challenge: a random graph, predict what happens</a></div></div>' + out);
  }
  function graphChallenge(u) {
    var pool = Object.keys(MI.graphUnit).filter(function (g) { return (u ? MI.graphUnit[g] === u : unitOpen('u' + MI.graphUnit[g])) && MI.tryit.canPredict(g); });
    if (!pool.length) return page(['#graphs', 'All graphs'], '<div class="card">' + CLOSED_MSG + '</div>');
    var last = sessionStorage.getItem('micro-gchal'), pick = pool.filter(function (g) { return g !== last; });
    var id = (pick.length ? pick : pool)[Math.floor(Math.random() * (pick.length || pool.length))];
    sessionStorage.setItem('micro-gchal', id);
    graphPage(id, { predict: true, next: '#gchal/' + u + '/' + Date.now() });
  }
  function graphPage(id, mode) {
    var tips = MI.graphTips[id] || [], u = MI.graphUnit[id];
    page(['#graphs', 'All graphs'], '<div class="card"><h2>' + esc(MI.graphNames[id] || id) + '</h2><div class="small">Unit ' + u + '</div>' + dia(id, 'wide') + (MI.tryit && MI.tryit.has(id) ? '<div id="tryit"></div>' : '') + '<h3>How to draw it</h3><ul>' + tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' + sayBtn((MI.graphNames[id] || '') + '. ' + tips.join(' '), 'Read it to me') +
      '<p class="small">Practice: cover the screen, draw it on paper with every label, then compare.</p><div class="actions"><a class="btn" href="#u/' + u + '">Unit ' + u + '</a></div></div>');
    var te = document.getElementById('tryit'); if (te) MI.tryit.mount(te, id, mode);
  }

  function guidePage(u) {
    var m = UNITS[u], d = U(u);
    if (!has(u)) return home();
    var gr = Object.keys(MI.graphUnit).filter(function (g) { return MI.graphUnit[g] === u; });
    page(['#u/' + u, 'Unit ' + u], '<div class="card guide"><div class="actions noprint" style="margin-top:0"><button class="btn primary" onclick="print()">🖨️ Print or save as PDF</button></div>' +
      '<h2>' + m.emoji + ' Unit ' + u + ' study guide: ' + m.name + '</h2><p class="lead">' + m.blurb + ' (' + m.w + ' of the AP exam)</p>' +
      '<h3>📖 Notes</h3>' + d.notes.map(function (n) { return '<div class="gsec"><h4>' + esc(n.h) + '</h4><ul>' + n.b.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; }).join('') +
      ((d.traps || []).length ? '<h3>⚠️ Common traps</h3><ul>' + d.traps.map(function (t) { return '<li><b>' + t[0] + ':</b> ' + t[1] + '</li>'; }).join('') + '</ul>' : '') +
      (gr.length ? '<h3>📊 Graphs to know</h3><div class="ggrid">' + gr.map(function (g) { return '<div class="gsec"><h4>' + MI.graphNames[g] + '</h4>' + MI.g(g) + '<ul>' + (MI.graphTips[g] || []).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>' : '') +
      '<h3>🃏 Key terms</h3><table class="sheet">' + d.cards.map(function (c) { return '<tr><th style="width:34%">' + c[0] + '</th><td>' + c[1] + '</td></tr>'; }).join('') + '</table></div>');
  }
  function guidesPage() {
    page(['#', 'Home'], '<div class="card"><h2>📘 Study guides</h2><p class="lead">One printable page per unit: all the notes, the traps, the graphs with drawing tips, and the key terms. Great for studying on paper. ' + sayBtn('One printable page per unit: all the notes, the traps, the graphs with drawing tips, and the key terms.') + '</p>' +
      [1, 2, 3, 4, 5, 6].map(function (u) { return '<a class="act" href="#guide/' + u + '"><span class="ai">' + UNITS[u].emoji + '</span><span><div class="an">Unit ' + u + ': ' + UNITS[u].name + '</div><div class="ap">' + UNITS[u].w + ' of the exam</div></span></a>'; }).join('') + '</div>');
  }
  /* Teacher Portal (2026-12-11): a closed unit's part of the cheat sheet is left out for students; teachers see it tagged */
  function sheetUnit(s) { var m = /Unit (\d+)/.exec(s[0]); return m ? 'u' + m[1] : ''; }
  function sheetOpen(s) { var id = sheetUnit(s); return !id || !window.ASLF || window.ASLF.show(id); }
  function sheetMark(s) { var id = sheetUnit(s); return id && window.ASLF && window.ASLF.mark ? window.ASLF.mark(id) : ''; }
  function sheetPage() {
    page(['#', 'Home'], '<div class="card"><div class="actions noprint" style="margin-top:0"><button class="btn primary" onclick="print()">🖨️ Print</button></div><h2>📄 AP Micro cheat sheet</h2><p class="lead">Every rule and formula on one page. (You can’t bring it to the test, but writing it out from memory is great practice.)</p>' +
      MI.sheet.filter(sheetOpen).map(function (s) { return '<div class="sheeth">' + s[0] + sheetMark(s) + '</div><table class="sheet">' + s[1].map(function (r) { return '<tr><th style="width:30%">' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>'; }).join('') + '</div>');
  }

  /* topics with the lowest accuracy (at least 3 tries), else the most saved mistakes */
  function trickiest(n) {
    var out = [];
    Object.keys(store.tally).forEach(function (k) {
      if (k.charAt(0) !== 't' || k.indexOf('|') < 0) return;
      var u = +k.slice(1, k.indexOf('|')), t = k.slice(k.indexOf('|') + 1), v = store.tally[k];
      if (v[1] >= 3 && v[0] / v[1] < 0.8) out.push({ u: u, t: t, pct: Math.round(100 * v[0] / v[1]), n: v[1] });
    });
    if (!out.length) {
      var c = {};
      Object.keys(store.bank).forEach(function (k) { var p = k.split(':'), x = U(+p[0]).q[+p[1]]; if (x && x.t) { var kk = p[0] + '|' + x.t; c[kk] = (c[kk] || 0) + 1; } });
      Object.keys(c).filter(function (k) { return c[k] >= 2; }).forEach(function (k) { var p = k.split('|'); out.push({ u: +p[0], t: p[1], miss: c[k] }); });
      out.sort(function (a, b) { return b.miss - a.miss; });
    } else out.sort(function (a, b) { return a.pct - b.pct || b.n - a.n; });
    return out.slice(0, n || 5);
  }
  function trickyList(list, links) {
    return '<ul class="tricky">' + list.map(function (x) {
      return '<li>' + UNITS[x.u].emoji + ' <b>' + esc(topicName(x.u, x.t)) + '</b> <span class="small">(' + (x.pct != null ? x.pct + '% right in ' + x.n + ' tries' : x.miss + ' saved mistakes') + ')</span>' + (links ? ' <a href="#quiz/' + x.u + '/t/' + x.t + '">Practice it →</a>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function reportPage() {
    var d = new Date(), tk = trickiest(5), known = Object.keys(store.cards).length, frqs = Object.keys(store.frq).length;
    var seenAll = Object.keys(store.seen).length, qAll = [1, 2, 3, 4, 5, 6].reduce(function (a, u) { return a + U(u).q.length; }, 0);
    var rows = [1, 2, 3, 4, 5, 6].map(function (u) {
      var seen = 0, tl = [0, 0];
      for (var k in store.seen) if (k.split(':')[0] == u) seen++;
      Object.keys(store.tally).forEach(function (k) { if (k.indexOf('t' + u + '|') === 0) { tl[0] += store.tally[k][0]; tl[1] += store.tally[k][1]; } });
      var b = store.best['u' + u], h = store.best['u' + u + 'h'];
      return '<tr><th>' + UNITS[u].emoji + ' Unit ' + u + '<span class="rn">: ' + UNITS[u].name + '</span></th><td>' + (b != null ? b + '%' : '—') + '</td><td>' + (h != null ? h + '%' : '—') + '</td><td>' + (tl[1] ? Math.round(100 * tl[0] / tl[1]) + '% of ' + tl[1] : '—') + '</td><td>' + seen + ' / ' + U(u).q.length + '</td></tr>';
    }).join('');
    page(['#progress', 'My progress'], '<div class="card report"><div class="actions noprint" style="margin-top:0"><button class="btn primary" onclick="print()">🖨️ Print or save as PDF</button></div>' +
      '<h2>📋 AP Microeconomics study report</h2>' +
      '<p><label class="noprint small" for="rname">Your name (stays on this device): </label><input id="rname" class="rname" value="' + esc(store.name || '') + '" placeholder="Your name"> <span class="small">· ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + '</span></p>' +
      '<div style="overflow-x:auto"><table class="sheet rtab"><tr><th>Unit</th><th>Best quiz</th><th>Best AP-level</th><th>All answers</th><th>Seen</th></tr>' + rows + '</table></div>' +
      '<div class="rgrid"><div><b>' + seenAll + '</b> of ' + qAll + ' questions seen</div><div><b>' + (store.best.final != null ? store.best.final + '%' : '—') + '</b> best practice final</div><div><b>' + ((store.mockHist || []).length ? store.mockHist[store.mockHist.length - 1].ap : '—') + '</b> latest mock AP estimate (rough)</div><div><b>' + streak() + '</b>-day streak (longest ' + ((store.daily || {}).best || 0) + ')</div><div><b>' + known + '</b> flashcards marked “got it”</div><div><b>' + frqs + '</b> free-response questions practiced</div><div><b>' + Object.keys(store.bank).length + '</b> mistakes saved to review</div>' + (function () { var gs = graphStats(); return '<div><b>' + (gs.n ? gs.pct + '%' : '—') + '</b> graph predictions right' + (gs.n ? ' (' + gs.n + ')' : '') + '</div>'; })() + (function () { var ds = dragStats(); return '<div><b>' + (ds.n ? ds.pct + '%' : '—') + '</b> hands-on answers right' + (ds.n ? ' (' + ds.n + ')' : '') + '</div>'; })() + '</div>' +
      '<h3>Final-review drills (best)</h3><p>' + MI.drillOrder.map(function (id) { var dd = MI.drill[id]; return dd.icon + ' ' + dd.name + ': ' + (store.best['d-' + id] != null ? store.best['d-' + id] + '%' : '—'); }).join(' · ') + '</p>' +
      '<h3>Trickiest topics</h3>' + (tk.length ? trickyList(tk, false) : '<p>None yet: keep practicing and this fills in.</p>') +
      (function () { var gs = graphStats(); return gs.weak.length ? '<h3>Graphs to practice</h3>' + graphWeakList(gs, false) : ''; })() +
      (function () { var ds = dragStats(); return ds.n ? '<h3>Hands-on skills</h3>' + dragList(ds, false) : ''; })() +
      '<p class="small">From the asl.cool AP Micro Review. Practice only; scores are kept on this device.</p></div>');
    var rn = document.getElementById('rname'); rn.oninput = function () { store.name = rn.value.slice(0, 60); save(); };
  }
  /* 2026-12-11 Am I ready? Exam readiness from real practice only (no invented mastery %, no AP score guess).
     Status per unit: Not started / In progress (under 20 answers) / Needs more practice / Mastered
     (20+ answers, 80%+ right, 80%+ of the unit's topics tried, and 70%+ on the AP-level challenge when the unit has one). */
  function readyUnit(u) {
    var tl = [0, 0], tops = topics(u), tried = 0, weak = [];
    tops.forEach(function (t) { var v = store.tally['t' + u + '|' + t]; if (!v) return; tl[0] += v[0]; tl[1] += v[1]; if (v[1] >= 3) { tried++; if (v[0] / v[1] < 0.7) weak.push({ t: t, pct: Math.round(100 * v[0] / v[1]), n: v[1] }); } });
    var n = tl[1], pct = n ? Math.round(100 * tl[0] / n) : null, hasHard = U(u).q.some(function (x) { return x.lvl === 2; }), hard = store.best['u' + u + 'h'];
    var cover = tops.length ? tried / tops.length : 0, st, why = [];
    if (!n) st = 'none';
    else if (n < 20) { st = 'prog'; why.push('Answer at least 20 questions in this unit so the check means something (' + n + ' so far).'); }
    else {
      if (pct < 80) why.push('Get to 80% right (now ' + pct + '%).');
      if (cover < 0.8) why.push('Practice more of the topics: ' + tried + ' of ' + tops.length + ' tried at least 3 times.');
      if (hasHard && (hard == null || hard < 70)) why.push(hard == null ? 'Take the AP-level challenge and score 70% or more.' : 'Score 70% or more on the AP-level challenge (best so far ' + hard + '%).');
      st = why.length ? 'need' : 'done';
    }
    weak.sort(function (a, b) { return a.pct - b.pct; });
    return { u: u, n: n, r: tl[0], pct: pct, st: st, why: why, weak: weak, tried: tried, tops: tops.length, hard: hard, hasHard: hasHard };
  }
  var RST = { none: ['Not started', '#8b91b8', '⚪'], prog: ['In progress', '#4ab0f5', '🔵'], need: ['Needs more practice', '#f5c537', '🟡'], done: ['Mastered', '#3ecf8e', '🟢'] };
  function readyPage() {
    var rs = [1, 2, 3, 4, 5, 6].map(readyUnit), mast = rs.filter(function (r) { return r.st === 'done'; });
    var wDone = mast.reduce(function (a, r) { return a + UNITS[r.u].wt; }, 0), wAll = [1, 2, 3, 4, 5, 6].reduce(function (a, u) { return a + UNITS[u].wt; }, 0);
    var gs = graphStats(), ds = dragStats(), fp = [0, 0];
    Object.keys(store.frq).forEach(function (k) { var v = store.frq[k]; if (v && v[1]) { fp[0] += v[0]; fp[1] += v[1]; } });
    var dr = store.tally['k-draw'];
    /* next steps: heavier units that need the most work first */
    var rank = { none: 2, prog: 2, need: 1.5, done: 0 }, steps = [];
    rs.filter(function (r) { return r.st !== 'done' && unitOpen('u' + r.u); }).sort(function (a, b) { return rank[b.st] * UNITS[b.u].wt - rank[a.st] * UNITS[a.u].wt; }).forEach(function (r) {
      if (steps.length >= 3) return;
      var m = UNITS[r.u];
      if (r.st === 'none' || r.st === 'prog') steps.push(['#quiz/' + r.u, m.emoji + ' Unit ' + r.u + ': ' + m.name, r.st === 'none' ? 'Start with a quick quiz. This unit is ' + m.w + ' of the exam.' : 'Keep going: answer ' + (20 - r.n) + ' more questions here.']);
      else if (r.weak.length) steps.push(['#quiz/' + r.u + '/t/' + r.weak[0].t, m.emoji + ' ' + esc(topicName(r.u, r.weak[0].t)), 'Your weakest topic in Unit ' + r.u + ': ' + r.weak[0].pct + '% right in ' + r.weak[0].n + ' tries.']);
      else if (r.hasHard && (r.hard == null || r.hard < 70)) steps.push(['#quiz/' + r.u + '/hard', m.emoji + ' Unit ' + r.u + ' AP-level challenge', r.why[r.why.length - 1]]);
      else steps.push(['#u/' + r.u, m.emoji + ' Unit ' + r.u + ': ' + m.name, r.why[0] || 'Keep practicing.']);
    });
    if (steps.length < 3 && !fp[1]) steps.push(['#frq', '✍️ Free response', 'One-third of the AP exam is free response. Try one and score it with the rubric.']);
    if (steps.length < 3 && (!dr || dr[1] < 3)) steps.push(['#drill/draw', '✏️ Draw it on paper', 'Practice drawing the must-know graphs by hand.']);
    if (steps.length < 3 && gs.weak.length) steps.push(['#graph/' + gs.weak[0].id, '📊 ' + esc(MI.graphNames[gs.weak[0].id]), 'Your weakest graph: ' + gs.weak[0].pct + '% right in ' + gs.weak[0].n + ' tries.']);
    function skill(name, got, of, unit, href) { return '<div class="prow"><span>' + name + '</span><span>' + (of ? got + ' of ' + of + ' ' + unit + ' (' + Math.round(100 * got / of) + '%)' : '<a href="' + href + '">Not started</a>') + '</span></div>'; }
    var intro = 'This page uses only your own practice on this device. It is not an AP score prediction. A unit is Mastered when you have answered at least 20 of its questions, got 80% or more right, tried most of its topics, and scored 70% or more on its AP-level challenge.';
    page(['#progress', 'My progress'],
      '<div class="ptitle"><h2>🎯 Am I ready?</h2><div class="lead">' + intro + ' ' + sayBtn(intro) + '</div></div>' +
      '<div class="card"><div class="rgrid"><div><b>' + mast.length + ' of 6</b> units mastered</div><div><b>' + Math.round(100 * wDone / wAll) + '%</b> of the exam’s weight is in units you have mastered</div></div>' +
      (steps.length ? '<h3>Your next steps</h3>' + steps.map(function (x, i) { return '<a class="act" href="' + x[0] + '"><span class="ai">' + (i + 1) + '</span><span><div class="an">' + x[1] + '</div><div class="ap">' + x[2] + '</div></span></a>'; }).join('') : '<div class="msg good">🎉 Every unit is Mastered. Keep it fresh with the Daily 10 and a timed mock AP exam.</div>') + '</div>' +
      '<div class="card"><h3 style="margin-top:0">Unit by unit</h3>' + rs.map(function (r) {
        var m = UNITS[r.u], s = unitOpen('u' + r.u) ? RST[r.st] : ['Not open yet', '#8b91b8', '🔒'];      // Teacher Portal (2026-12-11): a closed unit says so instead of Not started
        return '<div class="prow"><span>' + m.emoji + ' Unit ' + r.u + ': ' + m.name + ' <span class="small">(' + m.w + ')</span></span><span style="color:' + s[1] + ';font-weight:800;white-space:nowrap">' + s[2] + ' ' + s[0] + '</span></div>' +
          '<div class="small" style="margin:-4px 0 12px">' + (r.n ? r.r + ' of ' + r.n + ' right · ' + r.tried + ' of ' + r.tops + ' topics tried' + (r.hasHard ? ' · AP-level best ' + (r.hard != null ? r.hard + '%' : 'not taken') : '') : 'No questions answered yet.') +
          (r.why.length ? '<br>To master it: ' + r.why.join(' ') : '') + (r.weak.length ? '<br>Topics that need review: ' + r.weak.slice(0, 3).map(function (w) { return '<a href="#quiz/' + r.u + '/t/' + w.t + '">' + w.t + '</a> (' + w.pct + '%)'; }).join(', ') : '') + '</div>';
      }).join('') + '</div>' +
      '<div class="card"><h3 style="margin-top:0">Exam skills</h3><p class="small">The AP exam is 60 multiple-choice questions (two-thirds of the score) and 3 free-response questions (one-third), and both lean on graphs.</p>' +
      skill('❓ Multiple choice', rs.reduce(function (a, r) { return a + r.r; }, 0), rs.reduce(function (a, r) { return a + r.n; }, 0), 'right', '#daily') +
      skill('📊 Reading graphs', gs.r, gs.n, 'right', '#gchal') +
      skill('✋ Working the graphs', ds.r, ds.n, 'right', '#drill/move') +
      skill('✍️ Free response', fp[0], fp[1], 'points', '#frq') +
      '<div class="actions"><a class="btn primary" href="' + (steps[0] ? steps[0][0] : '#mock') + '">' + (steps[0] ? 'Start my next step' : 'Take a mock AP exam') + '</a><a class="btn ghost" href="#progress">My progress</a></div></div>');
  }
  function progressPage() {
    var rows = [1, 2, 3, 4, 5, 6].map(function (u) {
      var m = UNITS[u], all = U(u).q.length, seen = 0, missed = 0;
      for (var k in store.seen) if (k.split(':')[0] == u) seen++;
      for (var k2 in store.bank) if (k2.split(':')[0] == u) missed++;
      var b = unitBest(u);
      return '<div class="prow"><span>' + m.emoji + ' Unit ' + u + ': ' + m.name + '</span><span>' + (b != null ? 'Best ' + b + '%' : '—') + '</span></div><div class="pbar" style="--uc:' + m.color + '"><i style="width:' + (b || 0) + '%"></i></div>' +
        '<div class="small" style="margin:-6px 0 12px">' + seen + ' of ' + all + ' questions seen · ' + missed + ' saved to review</div>';
    }).join('');
    var labs = MI.labOrder.filter(function (id) { return store.tally['lab-' + id]; }).map(function (id) { var t = store.tally['lab-' + id]; return '<li>' + MI.labs[id].icon + ' ' + MI.labs[id].name + ': ' + t[0] + ' of ' + t[1] + ' right</li>'; }).join('');
    var frqs = Object.keys(store.frq).length;
    page(['#', 'Home'], '<div class="card"><h2>📊 My progress</h2>' + rows + (function () { var tk = trickiest(5); return '<h3>🧩 My trickiest topics</h3>' + (tk.length ? trickyList(tk, true) : '<p class="small">Answer more questions and your trickiest topics show up here.</p>'); })() + '<h3>Mock AP exam</h3><p>' + ((store.mockHist || []).length ? store.mockHist.map(function (h) { return h.d + ': estimated ' + h.ap + ' (multiple choice ' + h.mcq + '%, free response ' + h.fr + '%)'; }).join('<br>') : 'Not taken yet.') + '</p><h3>Practice final</h3><p>' + (store.best.final != null ? 'Best: ' + store.best.final + '%' : 'Not taken yet.') + '</p><h3>Daily 10</h3><p>' + (store.best.daily != null ? 'Best: ' + store.best.daily + '%. Longest streak: ' + ((store.daily || {}).best || 0) + ' days.' : 'Not tried yet.') + '</p><h3>Final-review drills</h3><ul>' + MI.drillOrder.map(function (id) { var d = MI.drill[id]; return '<li>' + d.icon + ' ' + d.name + ': ' + (store.best['d-' + id] != null ? 'best ' + store.best['d-' + id] + '% (all units)' : 'not tried yet') + '</li>'; }).join('') + '</ul>' + (function () { var gs = graphStats(); return '<h3>🎯 Graph predictions</h3><p>' + (gs.n ? gs.r + ' of ' + gs.n + ' right (' + gs.pct + '%).' : 'Not tried yet. Try the <a href="#gchal/0/' + Date.now() + '">🎲 Graph challenge</a>.') + '</p>' + (gs.weak.length ? '<p class="small">Graphs to try again:</p>' + graphWeakList(gs, true) : ''); })() + (function () { var ds = dragStats(); return '<h3>🖐️ Hands-on skills (graphs, shopping, explaining)</h3>' + (ds.n ? '<p>' + ds.r + ' of ' + ds.n + ' right (' + ds.pct + '%). 🔁 means it needs more practice (under 80%).</p>' + dragList(ds, true) : '<p>Not tried yet. Try the <a href="#drill/workout">🖐️ Graph workout</a>.</p>'); })() + '<h3>Free-response</h3><p>' + frqs + ' question' + (frqs === 1 ? '' : 's') + ' practiced.</p>' + (labs ? '<h3>Lab challenges</h3><ul>' + labs + '</ul>' : '') +
      '<div class="actions"><a class="btn primary" href="#ready">🎯 Am I ready?</a><a class="btn primary" href="#plan">🗓️ My study plan</a><a class="btn ghost" href="#report">📋 Printable report</a><button class="btn ghost" id="wipe">Start fresh (erase my progress)</button></div></div>');
    document.getElementById('wipe').onclick = function () { if (confirm('Erase all your scores and saved mistakes on this device?')) { store = { best: {}, bank: {}, cards: {}, frq: {}, tally: {}, seen: {}, daily: {} }; try { localStorage.removeItem('micro-words'); } catch (e) {} save(); progressPage(); } };
  }

  /* 2026-12-11 My study plan (#plan): pick the exam date and minutes a day; a day-by-day list of 15-minute tasks,
     weighted by each unit's share of the exam and its Am I ready? status. Saved on this device (store.plan). Closed units are left out. */
  function dkey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dparse(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  /* Teacher Portal: a task whose page is closed (or in a closed unit) is left out of a new plan, and shows as Not open yet on a saved one. Teachers see everything. */
  function planShut(h) { var F = window.ASLF; if (!F || (F.teacher && !F.preview)) return false; var m = /^#(?:u|quiz|frq|guide|drill\/[^\/]+)\/(\d)/.exec(h); return !!((F.hit && F.hit(h)) || (m && !unitOpen('u' + m[1]))); }
  function makePlan(exam, mins) {
    var start = new Date(); start.setHours(0, 0, 0, 0);
    var end = dparse(exam), days = [];
    for (var d = new Date(start); d < end && days.length < 21; d.setDate(d.getDate() + 1)) days.push(dkey(d));
    if (!days.length) return null;
    var per = Math.max(1, Math.round(mins / 15)), F = { none: 1, prog: 0.85, need: 0.65, done: 0.25 };
    var open = [1, 2, 3, 4, 5, 6].filter(function (u) { return unitOpen('u' + u); });
    if (!open.length) return null;
    var rs = {}; open.forEach(function (u) { rs[u] = readyUnit(u); });
    /* each unit's queue of tasks, best first */
    var q = {};
    open.forEach(function (u) {
      var r = rs[u], m = UNITS[u], L = [];
      if (r.st === 'none') L.push(['#u/' + u + '/learn', '📖 Read the Unit ' + u + ' lessons you have not read yet']);
      L.push(['#quiz/' + u, '❓ Unit ' + u + ' quick quiz (10 questions)']);
      r.weak.slice(0, 2).forEach(function (w) { L.push(['#quiz/' + u + '/t/' + w.t, '🧩 Fix a weak topic: ' + esc(topicName(u, w.t))]); });
      if (r.hasHard) L.push(['#quiz/' + u + '/hard', '🔥 Unit ' + u + ' AP-level challenge']);
      if (MI.drill.draw && MI.drill.draw.count(u)) L.push(['#drill/draw/' + u, '✏️ Draw the Unit ' + u + ' graphs on paper']);
      if ((U(u).frq || []).length) L.push(['#frq/' + u, '✍️ One Unit ' + u + ' free-response question']);
      L.push(['#u/' + u + '/practice', '🎯 A Unit ' + u + ' practice drill of your choice']);
      L.push(['#quiz/' + u, '❓ Unit ' + u + ' quick quiz again: aim for 80%+']);
      L = L.filter(function (t) { return !planShut(t[0]); });
      q[u] = { L: L, i: 0, w: L.length ? m.wt * F[r.st] : 0, used: 0 };
    });
    var tail = [];   // the last two days: review, then a full practice test
    if (days.length >= 3) tail = [[['#review', '🔁 Review my mistakes'], ['#sheet', '📄 Cheat sheet: write it out from memory, then check']], [[mins >= 60 ? '#mock' : '#final', mins >= 60 ? '🏁 Mock AP exam (timed)' : '🎓 Practice final (all 6 units)'], ['#ready', '🎯 Check Am I ready?']]];
    tail = tail.map(function (d) { var k = d.filter(function (t) { return !planShut(t[0]); }); return k.length ? k : [['#ready', '🎯 Check Am I ready?']]; });
    if (!open.some(function (u) { return q[u].w; })) return null;
    var plain = days.length - tail.length, out = [];
    for (var di = 0; di < days.length; di++) {
      var tasks = [];
      if (di >= plain) tasks = tail[di - plain].slice();
      else {
        if (per >= 2 && !planShut('#daily')) tasks.push(['#daily', '📅 Daily 10 (warm-up)']);
        while (tasks.length < per) {
          /* the unit furthest behind its fair share of the exam weight goes next */
          var best = null; open.forEach(function (u) { var x = q[u]; if (!x.w) return; var sc = x.used / x.w; if (!best || sc < q[best].used / q[best].w) best = u; });
          var x = q[best], t = x.L[Math.min(x.i, x.L.length - 1)]; x.i++; x.used++;
          if (tasks.some(function (z) { return z[1] === t[1]; })) t = ['#u/' + best + '/practice', '🎯 Another Unit ' + best + ' drill'];
          tasks.push(t);
        }
      }
      out.push({ d: days[di], t: tasks });
    }
    return { exam: exam, mins: mins, made: dkey(new Date()), days: out, done: {} };
  }
  function planPage() {
    var pl = store.plan, today = dkey(new Date());
    var nd = new Date(); nd.setDate(nd.getDate() + 7); var defExam = (pl && pl.exam) || dkey(nd);
    var form = '<div class="card"><h3 style="margin-top:0">' + (pl ? 'Change my plan' : 'Make my plan') + '</h3>' +
      '<label class="small" for="pexam">My exam date</label><br><input type="date" id="pexam" value="' + defExam + '" min="' + today + '" style="font-size:16px;padding:8px;border-radius:10px;margin:4px 0 10px">' +
      '<div class="small">Time I can study each day</div><div class="modebar" id="pmins">' + [15, 30, 45, 60].map(function (m) { return '<button class="mode' + (((pl && pl.mins) || 30) === m ? ' on' : '') + '" data-m="' + m + '">' + m + ' minutes</button>'; }).join('') + '</div>' +
      '<div class="actions"><button class="btn primary" id="pmake">' + (pl ? 'Make a new plan' : 'Make my plan') + '</button></div><div id="pmsg"></div>' +
      (pl ? '<p class="small">A new plan uses your latest practice, so it moves time to the units you need most. Your ticks on the old plan are cleared.</p>' : '') + '</div>';
    var body = '';
    if (pl) {
      var n = 0, dn = 0; pl.days.forEach(function (d, i) { d.t.forEach(function (t, j) { n++; if (pl.done[i + '-' + j]) dn++; }); });
      var left = Math.round((dparse(pl.exam) - dparse(today)) / 864e5);
      body = '<div class="card"><div class="rgrid"><div><b>' + (left > 0 ? left + (left === 1 ? ' day' : ' days') : 'Exam day') + '</b> ' + (left > 0 ? 'until your exam' : '') + '</div><div><b>' + dn + ' of ' + n + '</b> tasks done</div></div>' +
        '<div class="pbar" style="--uc:#3ecf8e;margin-top:10px"><i style="width:' + (n ? Math.round(100 * dn / n) : 0) + '%"></i></div></div>' +
        pl.days.map(function (d, i) {
          var dt = dparse(d.d), isT = d.d === today, past = d.d < today, all = d.t.every(function (t, j) { return pl.done[i + '-' + j]; });
          var head = (isT ? '⭐ Today · ' : '') + dt.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) + (all ? ' ✅' : '');
          return '<details class="card pday"' + (isT || (!past && i === 0) ? ' open' : '') + ' style="padding:12px 16px' + (isT ? ';border:2px solid var(--purple)' : '') + '"><summary style="font-weight:800;cursor:pointer">' + head + ' <span class="small">(' + d.t.length + ' tasks, about ' + d.t.length * 15 + ' minutes)</span></summary>' +
            d.t.map(function (t, j) { var k = i + '-' + j, on = !!pl.done[k]; return '<div style="display:flex;gap:10px;align-items:center;margin:8px 0"><input type="checkbox" class="ptick" data-k="' + k + '"' + (on ? ' checked' : '') + ' aria-label="Done: ' + esc(t[1].replace(/<[^>]+>/g, '')) + '" style="width:22px;height:22px;flex:0 0 auto">' + (planShut(t[0]) ? '<span style="opacity:.6">' + t[1] + ' <span class="small">🔒 Not open yet</span></span>' : '<a href="' + t[0] + '"' + (on ? ' style="opacity:.6;text-decoration:line-through"' : '') + '>' + t[1] + '</a>') + '</div>'; }).join('') + '</details>';
        }).join('');
    }
    var intro = 'Pick your exam date and how much time you have each day. You get a day-by-day list of 15-minute tasks. Units that are a bigger part of the exam, and units you have practiced least, get more time. Tick each task when you finish it.';
    page(['#progress', 'My progress'], '<div class="ptitle"><h2>🗓️ My study plan</h2><div class="lead">' + intro + ' ' + sayBtn(intro) + '</div></div>' + body + form);
    var mins = (pl && pl.mins) || 30;
    app.querySelectorAll('#pmins .mode').forEach(function (b) { b.onclick = function () { app.querySelectorAll('#pmins .mode').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); mins = +b.dataset.m; }; });
    document.getElementById('pmake').onclick = function () {
      var ex = document.getElementById('pexam').value;
      if (!ex || ex <= today) { document.getElementById('pmsg').innerHTML = '<div class="msg bad">Pick an exam date after today.</div>'; return; }
      var np = makePlan(ex, mins);
      if (!np) { document.getElementById('pmsg').innerHTML = '<div class="msg bad">' + CLOSED_MSG + '</div>'; return; }
      store.plan = np; save(); planPage(); scrollTo(0, 0);
    };
    app.querySelectorAll('.ptick').forEach(function (c) { c.onchange = function () { if (c.checked) store.plan.done[c.dataset.k] = 1; else delete store.plan.done[c.dataset.k]; save(); var a = c.nextElementSibling; a.style.opacity = c.checked ? '.6' : ''; a.style.textDecoration = c.checked ? 'line-through' : ''; }; });
  }
  /* 2026-12-12 Today card: today's tasks from My study plan, ticked right on the home page (same ticks as #plan). '' with no plan or no day today. */
  function todayCard() {
    var pl = store.plan; if (!pl || !pl.days) return '';
    var t = today(), i = -1; pl.days.forEach(function (d, k) { if (d.d === t) i = k; });
    if (i < 0) return '';
    var d = pl.days[i], left = d.t.filter(function (x, j) { return !pl.done[i + '-' + j]; }).length;
    return '<div class="card" id="today" style="border:2px solid var(--purple);padding:14px 16px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><b style="font-size:1.1em">⭐ Today’s study plan</b><a class="small" href="#plan">Open my plan</a></div>' +
      '<div class="small" id="tleft" style="margin-top:2px">' + (left ? left + ' of ' + d.t.length + ' tasks left today' : '✅ All of today’s tasks are done. Nice work!') + '</div>' +
      d.t.map(function (x, j) { var k = i + '-' + j, on = !!pl.done[k]; return '<div style="display:flex;gap:10px;align-items:center;margin:8px 0"><input type="checkbox" class="ttick" data-k="' + k + '"' + (on ? ' checked' : '') + ' aria-label="Done: ' + esc(plain(x[1])) + '" style="width:22px;height:22px;flex:0 0 auto">' + (planShut(x[0]) ? '<span style="opacity:.6">' + x[1] + ' <span class="small">🔒 Not open yet</span></span>' : '<a href="' + x[0] + '"' + (on ? ' style="opacity:.6;text-decoration:line-through"' : '') + '>' + x[1] + '</a>') + '</div>'; }).join('') + '</div>';
  }
  function wireToday() {
    app.querySelectorAll('.ttick').forEach(function (c) { c.onchange = function () {
      if (c.checked) store.plan.done[c.dataset.k] = 1; else delete store.plan.done[c.dataset.k]; save();
      var a = c.nextElementSibling; a.style.opacity = c.checked ? '.6' : ''; a.style.textDecoration = c.checked ? 'line-through' : '';
      var all = app.querySelectorAll('.ttick'), n = [].filter.call(all, function (x) { return !x.checked; }).length;
      document.getElementById('tleft').textContent = n ? n + ' of ' + all.length + ' tasks left today' : '✅ All of today’s tasks are done. Nice work!';
    }; });
  }

  /* 2026-12-12 Grade this answer (#grade, #grade/N): score a made-up student's free response point by point, then compare with a grader. Samples in finalprep.js (MI.grade). */
  function gradeList() { return (MI.grade || []).map(function (g, i) { g.i = i; return g; }).filter(function (g) { return unitOpen('u' + g.u); }).sort(function (a, b) { return a.u - b.u || a.i - b.i; }); }
  function gradePage(n) {
    var L = gradeList(); if (!L.length) return page(['#frq', 'Free response'], '<div class="card">' + CLOSED_MSG + '</div>');
    store.gradeDone = store.gradeDone || {};
    if (isNaN(n)) {
      var intro = 'Score made-up student answers the way an AP reader would. For each rubric point, decide: did this answer earn it? Then see how a grader scored it, and why. It is one of the fastest ways to learn what graders want.';
      return page(['#frq', 'Free response'], '<div class="ptitle"><h2>🧑‍🏫 Grade this answer</h2><div class="lead">' + intro + ' ' + sayBtn(intro) + '</div></div><div class="card">' +
        L.map(function (g) { var r = store.gradeDone[g.i]; return '<a class="btn" style="display:flex;justify-content:space-between;margin:6px 0" href="#grade/' + g.i + '"><span>' + UNITS[g.u].emoji + ' Unit ' + g.u + ': ' + esc(g.title) + '</span><span class="small">' + (r ? 'Matched ' + r[0] + ' of ' + r[1] : 'Not started') + '</span></a>'; }).join('') + '</div>');
    }
    var g = MI.grade[n]; if (!g || !unitOpen('u' + g.u)) return gradePage(NaN);
    var pos = L.indexOf(g), nx = L[(pos + 1) % L.length], pick = {};
    page(['#grade', 'Grade this answer'], '<div class="ptitle"><h2>🧑‍🏫 ' + esc(g.title) + '</h2><div class="small">Unit ' + g.u + ' · Sample ' + (pos + 1) + ' of ' + L.length + '</div></div>' +
      '<div class="card"><h3 style="margin-top:0">The question ' + sayBtn(g.q) + '</h3><p>' + g.q + '</p></div>' +
      '<div class="card" style="border-left:5px solid #f2b84b"><h3 style="margin-top:0">A student’s answer ' + sayBtn(g.a) + '</h3><p style="font-family:Georgia,serif;font-size:1.06em">' + g.a + '</p></div>' +
      '<div class="card"><h3 style="margin-top:0">The rubric: did the answer earn each point?</h3>' + g.pts.map(function (p, j) {
        return '<div class="gpt" data-j="' + j + '" style="border-top:1px solid rgba(255,255,255,.12);padding:10px 0"><div><b>Point ' + (j + 1) + ':</b> ' + esc(p[0]) + '</div><div class="modebar" style="margin-top:6px"><button class="mode" data-v="1">✅ Earned</button><button class="mode" data-v="0">❌ Not earned</button></div><div class="gres"></div></div>';
      }).join('') + '<div class="actions"><button class="btn primary" id="gcheck" disabled>Check my grading</button></div><div id="gsum"></div></div>');
    var chk = document.getElementById('gcheck');
    app.querySelectorAll('.gpt').forEach(function (row) { row.querySelectorAll('.mode').forEach(function (b) { b.onclick = function () {
      if (chk.dataset.done) return;
      row.querySelectorAll('.mode').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); pick[row.dataset.j] = +b.dataset.v;
      chk.disabled = Object.keys(pick).length < g.pts.length;
    }; }); });
    chk.onclick = function () {
      chk.dataset.done = 1; chk.style.display = 'none'; var m = 0;
      g.pts.forEach(function (p, j) {
        var ok = pick[j] === p[1]; if (ok) m++; tally('k-grade', ok);
        app.querySelector('.gpt[data-j="' + j + '"] .gres').innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '" style="margin-top:8px">' + (ok ? 'You matched the grader. ' : 'A grader would mark this ' + (p[1] ? 'EARNED. ' : 'NOT earned. ') ) + esc(p[2]) + '</div>';
      });
      var prev = store.gradeDone[g.i]; if (!prev || m >= prev[0]) store.gradeDone[g.i] = [m, g.pts.length]; save();
      var earned = g.pts.filter(function (p) { return p[1]; }).length;
      document.getElementById('gsum').innerHTML = '<div class="score" style="margin-top:12px"><p><b>You graded ' + m + ' of ' + g.pts.length + ' points the way a grader would.</b> This answer scored ' + earned + ' out of ' + g.pts.length + '.</p>' +
        '<p class="small">Remember: each point is graded on its own, so one wrong part does not sink the rest. Write something for every part.</p></div>' +
        '<div class="actions"><a class="btn primary" href="#grade/' + nx.i + '">Next answer to grade</a><a class="btn" href="#drill/verbs">🔤 Task words drill</a><a class="btn ghost" href="#grade">All answers to grade</a></div>';
    };
  }

  /* 2026-12-12 Night-before review (#reel, #reel/N): every walkthrough in a unit, back to back like a short video, read aloud (explain.js reel) */
  var reelNow = null;
  window.addEventListener('hashchange', function () { if (reelNow) { reelNow.stop(); reelNow = null; } });
  function reelList(u) {
    var T = MI.explain ? MI.explain.topics : {}, out = [];
    Object.keys(T).filter(function (t) { return t.split('.')[0] === String(u); }).sort(function (a, b) { return +a.split('.')[1] - +b.split('.')[1]; })
      .forEach(function (t) { T[t].forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); }); });
    return out;
  }
  function reelMins(list) { var c = 0; list.forEach(function (id) { MI.explain.scenes[id].steps.forEach(function (st) { c += 3.2 + st.cap.length * 0.06; }); }); return Math.max(1, Math.round(c / 60)); }
  function reelPage(u) {
    if (!MI.explain || !MI.explain.reel) return home();
    var open = [1, 2, 3, 4, 5, 6].filter(function (n) { return unitOpen('u' + n) && reelList(n).length; });
    if (!u || open.indexOf(u) < 0) {
      if (!open.length) return page(['#', 'Home'], '<div class="card">' + CLOSED_MSG + '</div>');
      return page(['#', 'Home'], '<div class="card"><h2>🌙 Night-before review</h2><p>Pick a unit. Every walkthrough in it plays back to back, like a short video, and each step is read aloud. Pause, go back, or skip any time.</p>' +
        '<div class="actions" style="flex-direction:column;align-items:stretch">' + open.map(function (n) { var L = reelList(n); return '<a class="btn' + (n === open[0] ? ' primary' : '') + '" href="#reel/' + n + '">Unit ' + n + ': ' + esc(UNITS[n].name) + ' · ' + L.length + ' walkthroughs, about ' + reelMins(L) + ' min</a>'; }).join('') + '</div></div>');
    }
    var list = reelList(u), title = 'Unit ' + u + ' review', nextU = open.filter(function (n) { return n > u; })[0];
    page(['#reel', 'Night-before review'], '<div class="card"><h2>🌙 Unit ' + u + ': ' + esc(UNITS[u].name) + '</h2><p class="small">' + list.length + ' walkthroughs, about ' + reelMins(list) + ' minutes. Each step is read aloud; tap 🔊 to turn it off.</p><div id="reelbox"><div class="actions"><button class="btn primary" id="reelgo">▶ Start the review</button></div></div></div>');
    document.getElementById('reelgo').onclick = function () {
      reelNow = MI.explain.reel(document.getElementById('reelbox'), list, { title: title, onDone: function (el) {
        reelNow = null;
        el.innerHTML = '<div class="msg good">🎉 <b>That’s all of Unit ' + u + '.</b> Now check yourself while it’s fresh.</div><div class="actions"><a class="btn primary" href="#quiz/' + u + '">❓ Quick quiz: Unit ' + u + '</a>' +
          (nextU ? '<a class="btn" href="#reel/' + nextU + '">🌙 Next: Unit ' + nextU + ' review</a>' : '') + '<button class="btn" id="reelagain">↺ Watch again</button><a class="btn" href="#u/' + u + '">Return to Unit</a></div>';
        document.getElementById('reelagain').onclick = function () { reelPage(u); document.getElementById('reelgo').click(); };
      } });
    };
  }
  /* 2026-12-12 Exam-day page (#examday): pacing, multiple-choice and free-response tips, a graph-label checklist, and a night-before checklist (ticks saved). */
  function examDayPage() {
    store.edc = store.edc || {};
    function sec(icon, h, list) { var txt = h + '. ' + list.join(' '); return '<div class="card"><h3 style="margin-top:0">' + icon + ' ' + h + ' ' + sayBtn(txt) + '</h3><ul style="margin:0;padding-left:20px;line-height:1.55">' + list.map(function (x) { return '<li style="margin:5px 0">' + x + '</li>'; }).join('') + '</ul></div>'; }
    var NIGHT = ['Look over the cheat sheet once. No brand-new topics tonight.', 'Pack: two sharpened pencils, an eraser, a pen, and a water bottle. Ask your teacher if a calculator is allowed.', 'Lay out your clothes and set two alarms.', 'Get a full night of sleep. Sleep helps you remember more than late-night cramming does.', 'In the morning, eat breakfast and do a Daily 10 as a warm-up.'];
    var intro = 'Tips for the test itself: how to pace yourself, how to beat tricky multiple-choice questions, and how to earn every point on the free response.';
    page(['#', 'Home'], '<div class="ptitle"><h2>🌅 Exam day</h2><div class="lead">' + intro + ' ' + sayBtn(intro) + '</div></div>' +
      sec('⏱️', 'Pace yourself', ['<b>Your class final:</b> before you start, count the questions and check the clock. Plan to be halfway done at the halfway time.', '<b>The AP exam:</b> 60 multiple-choice questions in 70 minutes is a little over 1 minute each. Then 3 free-response questions in 60 minutes: about 25 minutes for the long one and 17 minutes for each short one.', 'Stuck for more than a minute? Mark it, skip it, and come back at the end.', 'Save the last 5 minutes to check that you answered every question.']) +
      sec('🔘', 'Multiple choice', ['Read the question, then answer it in your head <b>before</b> you look at the choices.', 'Cross out choices you know are wrong. Two left? Pick the one that uses the right rule.', 'Watch for <b>NOT</b>, <b>EXCEPT</b>, and <b>LEAST</b>. Circle them.', 'For a graph question, sketch the graph in the margin. A 10-second sketch beats guessing.', 'Ask: is this the whole market or one firm? Does the price of the good itself change (a move along the curve), or something else (a shift)?', 'On the AP exam a wrong answer costs nothing, so answer every question.', 'Change an answer only when you find a real reason.']) +
      sec('✍️', 'Free response', ['Label each part: (a), (b), (c). Answer in the same order.', 'Know the task word. Identify = just the answer. Explain = the answer plus the because. Calculate = show the math. <a href="#drill/verbs">Practice task words</a>', 'Explain answers follow one pattern: what happens, because of the economic reason.', 'Use the numbers and labels from the question (like $15 or Q₂), not made-up ones.', 'If you get one part wrong, keep going. Each point is graded on its own, and later parts are often graded using your earlier answer.', 'Never leave a part blank. A short attempt can earn a point; a blank never does.', 'Cross out mistakes with one line instead of erasing a good graph.']) +
      sec('📈', 'Every graph needs', ['Both axes labeled (for example, Price and Quantity, or Wage and Quantity of labor)', 'Every curve labeled (D, S, MC, MR, ATC, MRP …)', 'The starting point marked: P₁ and Q₁ on the axes, with dotted lines from the curves', 'A shift shown with a new labeled curve (S₂) and an arrow', 'The new result marked: P₂ and Q₂', 'Shaded areas labeled (profit, deadweight loss, consumer surplus)']) +
      '<div class="card"><h3 style="margin-top:0">🌙 The night before ' + sayBtn('The night before. ' + NIGHT.join(' ')) + '</h3>' + NIGHT.map(function (x, j) { return '<label style="display:flex;gap:10px;align-items:flex-start;margin:8px 0;cursor:pointer"><input type="checkbox" class="etick" data-k="' + j + '"' + (store.edc[j] ? ' checked' : '') + ' style="width:22px;height:22px;flex:0 0 auto;margin-top:1px"><span>' + x + '</span></label>'; }).join('') + '</div>' +
      '<div class="card"><h3 style="margin-top:0">Last practice before the test</h3><div class="actions" style="margin-top:0"><a class="btn primary" href="#sheet">📄 Cheat sheet</a><a class="btn" href="#drill/verbs">🔤 Task words</a><a class="btn" href="#grade">🧑‍🏫 Grade this answer</a><a class="btn" href="#review">🔁 Review my mistakes</a><a class="btn" href="#final">🎓 Practice final</a><a class="btn" href="#mock">🏁 Mock AP exam</a></div></div>');
    app.querySelectorAll('.etick').forEach(function (c) { c.onchange = function () { if (c.checked) store.edc[c.dataset.k] = 1; else delete store.edc[c.dataset.k]; save(); }; });
  }
  function labPage(id) {
    var l = MI.labs[id]; if (!l) return home();
    page(['#u/' + l.unit, 'Unit ' + l.unit], '<div class="ptitle"><h2>' + l.icon + ' ' + l.name + '</h2><div class="lead">' + l.blurb + ' ' + sayBtn(l.name + '. ' + l.blurb) + '</div></div><div class="card" id="lab"></div>');
    l.render(document.getElementById('lab'));
  }

  /* ---------- 2026-12-11 shared study tools (kit/arcade.js, kit/present.js, kit/printtest.js): this site's questions and cards in the kit's common format.
     Closed units and hidden questions stay out (ready, unitItems); the Teacher Portal's arcade / present / printtest switches guard the routes. ---------- */
  function kItem(it) { return { q: it.q, c: it.ch.map(function (c) { return c.t; }), a: 0, whys: it.ch.map(function (c) { return c.why; }), pic: '' }; }      // right answer first here; the kit shuffles
  function arcadeTiles(pre, post) { return window.KARC ? [{ href: pre + 'drag' + post, icon: KARC.tile('market', 'drag').icon, name: KARC.tile('market', 'drag').name, sub: KARC.tile('market', 'drag').sub }, { href: pre + 'cones' + post, icon: KARC.tile('market', 'cones').icon, name: KARC.tile('market', 'cones').name, sub: KARC.tile('market', 'cones').sub }] : []; }
  function kitTool(p) {
    var u = +p[p[0] === 'arcade' ? 2 : 1] || 0, units = [1, 2, 3, 4, 5, 6].filter(ready), back = u ? ['#u/' + u, 'Unit ' + u] : ['#', 'Home'], F = window.ASLF;
    if (u && units.indexOf(u) < 0) return page(['#', 'Home'], '<div class="card">That unit isn’t open yet.</div>');
    page(null, '<div id="kit-tool"></div>'); var el = document.getElementById('kit-tool');
    if (p[0] === 'arcade' && window.KARC) return KARC.mount(el, { theme: 'market', game: p[1], title: u ? 'Unit ' + u + ': ' + UNITS[u].name : 'Every open unit', back: back, readAloud: true, other: '#arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (u ? '/' + u : ''),
      items: [].concat.apply([], (u ? [u] : units).map(function (n) { return unitItems(n); })).map(kItem) });
    if (p[0] === 'present' && window.KPRES && u) return F && F.hit && !(F.teacher && !F.preview) && F.hit('#cards/' + u) ? page(back, '<div class="card">Your teacher hasn’t opened these flashcards yet.</div>') :
      KPRES.mount(el, { title: 'Unit ' + u + ' flashcards', back: back, readAloud: true, labels: ['Term', 'Definition'], cards: U(u).cards.filter(function (c) { return !qo(c[0]); }) });
    if (p[0] === 'printtest' && window.KPRINT) return KPRINT.mount(el, { title: 'AP Microeconomics practice test', back: ['#', 'Home'], units: units.map(function (n) { return { id: n, name: 'Unit ' + n + ': ' + UNITS[n].name, items: unitItems(n).map(kItem) }; }) });
    page(['#', 'Home'], '<div class="card">This tool could not load. Check the internet and try again.</div>');
  }
  /* 👥 Class games + 🎮 solo games (2026-12-11): the shared pack ../kit/classpack.js (5 games on this site's questions), loaded the first time.
     #classgames = the projector, #join = students join with a code, #solo = play alone. Teacher Portal ids: classgames, sologames. */
  function gamesCard() { return '<div class="sem">Games</div><div class="card"><p class="small" style="margin-top:0">Play solo any time, at your own pace. Or play together in class: your teacher puts a game on the board, and you join with a code.</p><div class="actions" style="margin-top:0"><a class="btn primary" href="#join">🙋 Join a class game</a><a class="btn" href="#solo">🎮 Play solo</a><a class="btn ghost" href="#classgames">📽️ Run a class game (teachers)</a></div></div>'; }
  function classPack(mode) {
    var cfg = { site: 'micro', name: 'AP Microeconomics', url: 'asl.cool/micro',
      units: [1, 2, 3, 4, 5, 6].filter(function (u) { return has(u) && unitOpen('u' + u); }).map(function (u) { return { id: String(u), name: 'Unit ' + u + ': ' + UNITS[u].name }; }),
      bank: function (ids) { var out = []; ids.forEach(function (u) { U(+u).q.forEach(function (x) { if (x.c && x.c.length === 4) out.push({ q: x.q, c: x.c, a: 0, w: x.w, unit: u }); }); }); return out; } };
    if (window.CLASSPACK) return CLASSPACK.open(app, mode, cfg);
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = '../kit/classpack.js?v=2';
    sc.onload = function () { CLASSPACK.open(app, mode, cfg); }; sc.onerror = function () { app.innerHTML = '<div class="card">The games could not load. Check the internet and try again. <a href="#">Home</a></div>'; };
    document.body.appendChild(sc);
  }
  app.addEventListener('click', function (e) {
    var mv = e.target.closest && e.target.closest('.lmove');
    if (mv && MI.tryit) {
      var body = mv.closest('.lbody'), pic = body && body.querySelector('.lgraph'), slot = mv.parentNode, box = document.createElement('div');
      box.className = 'lmovebox'; slot.parentNode.replaceChild(box, slot); if (pic) pic.remove();
      MI.tryit.mount(box, mv.dataset.g);
      box.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    var rt = e.target.closest && e.target.closest('.rtry');
    if (rt && MI.tryit) {
      var rs = rt.parentNode, rb = document.createElement('div'); rb.className = 'lmovebox'; rs.parentNode.replaceChild(rb, rs);
      MI.tryit.mount(rb, rt.dataset.g);
      rb.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    var lb = e.target.closest && e.target.closest('.llab');
    if (lb && MI.labs && MI.labs[lb.dataset.lab]) {
      if (labShut(lb.dataset.lab)) { lb.parentNode.innerHTML = '<p class="small">Your teacher has turned this lab off for now.</p>'; return; }
      var L = MI.labs[lb.dataset.lab], sl = lb.parentNode;
      sl.innerHTML = '<div class="card llabbox"><div class="llabhead"><h3>' + L.icon + ' ' + esc(L.name) + '</h3><button class="btn ghost llabx" type="button">Close the lab</button></div><p class="small">' + L.blurb + '</p><div class="llabin"></div></div>';
      L.render(sl.querySelector('.llabin'));
      sl.querySelector('.llabx').onclick = function () { sl.innerHTML = '<button class="btn llab" type="button" data-lab="' + lb.dataset.lab + '">' + L.icon + ' Open the lab here: ' + esc(L.name) + '</button>'; };
      return;
    }
  });
  app.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.xslot[data-t] .xopen'); if (!b || !MI.explain) return; var sl = b.parentNode; MI.explain.mount(sl, sl.dataset.t); });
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
      if (p[0] === 'final') return finalPage();
      if (p[0] === 'mock') return mockPage();
      if (p[0] === 'review') return reviewPage();
      if (p[0] === 'traps') return trapsPage(p[1]);
      if (p[0] === 'daily') return dailyPage();
      if (p[0] === 'drill') return drillRoute(p[1], p[2] ? +p[2] : 0);
      if (p[0] === 'cards') return cardsPage(p[1] || 'all');
      if (p[0] === 'frq') return p.length >= 3 ? frqPage(+p[1], +p[2]) : frqList(p[1] ? +p[1] : 0);
      if (p[0] === 'graphs') return graphsPage();
      if (p[0] === 'graph') return graphPage(p[1]);
      if (p[0] === 'gchal') return graphChallenge(+p[1] || 0);
      if (p[0] === 'sheet') return sheetPage();
      if (p[0] === 'words') { page(['#', 'Home'], MI.gloss.page()); MI.gloss.wire(app); return; }   /* 2026-12-16 word list + tap-a-word (glossary.js) */
      if (p[0] === 'guide') return p[1] ? guidePage(+p[1]) : guidesPage();
      if (p[0] === 'progress') return progressPage();
      if (p[0] === 'report') return reportPage();
      if (p[0] === 'ready') return readyPage();
      if (p[0] === 'plan') return planPage();
      if (p[0] === 'grade') return gradePage(p[1] == null || p[1] === '' ? NaN : +p[1]);
      if (p[0] === 'examday') return examDayPage();
      if (p[0] === 'reel') return reelPage(+p[1] || 0);
      if (p[0] === 'pod') return podPage();
      if (p[0] === 'lab') return labPage(p[1]);
      home();
    } catch (e) { console.error(e); page(['#', 'Home'], '<div class="card">Something went wrong on this page. <a href="#">Go home</a></div>'); }
  }
  /* ---------- groups (kit/groups.js, 2026-12-15): the course home asks "What do you want to do?" with Learn / Practice / Simulators / Games / Quiz ---------- */
  function kgActs() {
    var L = [], seen = {};
    function add(g, u, href, t, d) { var k = g + '|' + u + '|' + href; if (seen[k]) return; seen[k] = 1; L.push({ g: g, u: u, href: href, t: t, d: d || '' }); }
    function txt(x) { return String(x || '').replace(/<[^>]*>/g, ''); }
    [1, 2, 3, 4, 5, 6].filter(ready).forEach(function (n) {
      var m = UNITS[n], d = U(n), labs = MI.labOrder.filter(function (id) { return MI.labs[id].unit === n; }), gr = Object.keys(MI.graphUnit).filter(function (g) { return MI.graphUnit[g] === n; });
      var live = gr.filter(function (g) { return MI.tryit && MI.tryit.has(g); });
      add('learn', n, '#u/' + n, 'Unit ' + n + ' overview: ' + m.name, 'Every part of the unit in one place.');
      add('learn', n, '#u/' + n + '/learn', 'Unit ' + n + ' lessons', d.notes.length + ' lessons with key terms and graphs.');
      add('learn', n, '#guide/' + n, 'Printable study guide: Unit ' + n, 'Notes, traps, graphs, terms.');
      if (reelList(n).length) add('learn', n, '#reel/' + n, 'Watch the whole unit: Unit ' + n, reelList(n).length + ' walkthroughs back to back, read aloud.');
      add('practice', n, '#cards/' + n, 'Flashcards: Unit ' + n, d.cards.length + ' cards.');
      if (window.KPRES) add('practice', n, '#present/' + n, 'Present the cards: Unit ' + n, 'For class: one big card at a time.');
      MI.drillOrder.filter(function (id) { return MI.drill[id].count(n); }).forEach(function (id) { add('practice', n, '#drill/' + id + '/' + n, txt(MI.drill[id].name), MI.drill[id].blurb); });
      if (MI.tryit && gr.some(MI.tryit.canPredict)) add('practice', n, '#gchal/' + n + '/1', 'Graph challenge: Unit ' + n, 'Predict, then watch it move.');
      if (d.frq && d.frq.length) add('practice', n, '#frq/' + n, 'Free response: Unit ' + n, d.frq.length + ' AP-style questions.');
      add('tests', n, '#quiz/' + n, 'Quick quiz: Unit ' + n, '10 from the whole unit.');
      if (d.q.some(function (x) { return x.lvl === 2; })) add('tests', n, '#quiz/' + n + '/hard', 'AP-level challenge: Unit ' + n, '10 harder questions.');
      labs.forEach(function (id) { add('labs', n, '#lab/' + id, txt(MI.labs[id].name), 'Hands-on lab.'); });
      live.forEach(function (g) { add('labs', n, '#graph/' + g, txt(MI.graphNames[g] || g), 'Graph you can move.'); });
      arcadeTiles('#arcade/', '/' + n).forEach(function (t) { add('games', n, t.href, txt(t.name), t.sub); });
    });
    add('learn', 0, '#guide', 'Study guides', 'One for every unit.');
    add('learn', 0, '#sheet', 'Cheat sheet', 'The key facts on one page.');
    add('learn', 0, '#words', 'Word list', 'Every key word in plain English, with an example.');
    add('learn', 0, '#reel', 'Night-before review', 'A calm last look at everything.');
    add('learn', 0, '#examday', 'Exam day tips', 'What to do the morning of.');
    if (podEps().length) add('learn', 0, '#pod', 'Podcast', 'Everyday Econ episodes.');
    add('practice', 0, '#daily', 'Daily 10', '10 quick questions aimed at your weak spots.');
    MI.drillOrder.forEach(function (id) { add('practice', 0, '#drill/' + id, txt(MI.drill[id].name), MI.drill[id].blurb); });
    add('practice', 0, '#frq', 'Free-response practice', 'AP-style questions.');
    add('practice', 0, '#grade', 'Grade this answer', 'Paste an answer and see how it scores.');
    add('practice', 0, '#gchal/0/1', 'Graph challenge', 'Predict, then watch it move.');
    add('practice', 0, '#cards/all', 'All flashcards', 'Every deck.');
    add('practice', 0, '#review', 'Review my mistakes', 'Questions you missed wait here.');
    add('practice', 0, '#traps', 'My common traps', 'The mix-ups behind your wrong answers, and how to fix them.');
    add('practice', 0, '#ready', 'Am I ready?', 'See which units you have mastered.');
    add('practice', 0, '#plan', 'My study plan', 'A day-by-day plan to your test date.');
    add('practice', 0, '#progress', 'My progress', 'See what you have tried.');
    add('tests', 0, '#final', 'Practice final', 'Questions from every unit, with a score by unit.');
    add('tests', 0, '#mock', 'Mock AP exam', 'A full-length practice exam.');
    if (window.KPRINT) add('tests', 0, '#printtest', 'Print a practice test', 'With an answer key.');
    add('labs', 0, '#graphs', 'The must-know graphs', 'Every graph, ready to show and explain.');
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
    return { guide: 'learn', sheet: 'learn', words: 'learn', reel: 'learn', examday: 'learn', pod: 'learn', lab: 'labs', graphs: 'labs', graph: 'labs',
      daily: 'practice', drill: 'practice', frq: 'practice', grade: 'practice', gchal: 'practice', cards: 'practice', present: 'practice', review: 'practice', traps: 'practice', ready: 'practice', plan: 'practice', progress: 'practice', report: 'practice',
      solo: 'games', join: 'games', classgames: 'games', arcade: 'games', quiz: 'tests', final: 'tests', mock: 'tests', printtest: 'tests' }[k] || null;
  }
  function groupPage(g) { page(null, KG.hub(g)); document.title = (KG.GROUPS.filter(function (x) { return x.id === g; })[0] || { name: 'Activities' }).name + ' · ' + document.title.replace(/^.* · /, ''); }
  KG.init({ app: app, site: 'micro', units: [1, 2, 3, 4, 5, 6].filter(ready).map(function (n) { return { n: n, name: UNITS[n].name }; }), acts: kgActs, groupOf: groupOf, rerender: function () { route(); } });

  window.addEventListener('hashchange', route);
  route(); KG.sync();
})();
