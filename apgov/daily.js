/* asl.cool/apgov: Daily 10 and AP skills (2026-12-12)
   GV.skills: sorts every multiple-choice question into the AP skill it tests, keeps a tally per skill on this device, and draws "By skill" bars
   (practice final, Daily 10, mock exam). #skills = My AP skills page with practice by skill. #daily = today's 10 questions.
   Daily 10: up to 4 questions that are due to come back (missed before; each right answer pushes it further out: 1, 3, 7, 14 days),
   3 from the weakest skill, 1 chart/map/reading/cartoon question, the rest weighted like the exam, new questions first.
   Countdown to the AP exam: Tuesday, May 4, 2027, morning session (College Board 2027 AP Exam Dates, checked 2026-12-12).
   Streak: days with a finished Daily 10 in a row; a skipped Saturday or Sunday doesn't break it.
   Needs GV.ui from app.js (runQuiz, page, st, save, on, fromKey, unitItems, ready, bankKeys, units, sayBtn, esc, shuffle). Nothing leaves the device. */
(function () {
  var SK = 'aslcool-apgov-skills', DK = 'aslcool-apgov-daily';
  var EXAM = { y: 2027, m: 4, d: 4, label: 'Tuesday, May 4, 2027' };      // month is 0-based (4 = May)
  var GAPS = [1, 3, 7, 14];       // days until a question comes back after 1, 2, 3, 4 right answers in a row; then it's done
  var ORDER = ['facts', 'apply', 'court', 'data', 'source'];
  var NAMES = {
    facts: ['💡', 'Know the ideas', 'Terms and concepts',
      'Questions that ask what a term, idea, or rule means.', 'Say each term in your own words, then give one real example. Flashcards help most here.'],
    apply: ['🎯', 'Apply it to a scenario', 'Concept application',
      'A short story about a lawmaker, a group, or a voter, then: which idea does this show?', 'Find the action in the story first (who did what to whom), then match it to the idea. Cross out choices that are true but don’t fit the story.'],
    court: ['⚖️', 'Supreme Court cases', 'SCOTUS application',
      'Questions about the required cases and new cases the Court has decided.', 'For every case know three things: the facts in one line, the amendment or clause, and what the Court decided. A new case is usually “like” one of the 14.'],
    data: ['📊', 'Read charts and tables', 'Data analysis',
      'A graph, table, or map, then: what does it show, and what explains it?', 'Read the title, the labels, and the units before the question. Answer only what the data shows; the trap choice is true in real life but not in this chart.'],
    source: ['📜', 'Read documents and cartoons', 'Source analysis',
      'A quote, a reading, or a political cartoon, then: what is the author’s point?', 'Find the author’s main claim in one sentence before you look at the choices. For cartoons, name every label and symbol first.'],
    argue: ['🗣️', 'Argue a claim', 'Argumentation',
      'The argument essay: a claim, two pieces of evidence, reasoning, and a response to the other side.', 'Pick the side you can prove best, not the one you agree with. Use the Argument Essay builder to plan it step by step.']
  };
  function ui() { return GV.ui; }
  function load(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var T = load(SK, {}), D = load(DK, { days: {}, sr: {} });
  if (!D.days) D.days = {}; if (!D.sr) D.sr = {};

  /* ---------- which skill a question tests ---------- */
  var stimKind = null;
  function kindOf(id) { if (!stimKind) { stimKind = {}; (GV.STIM || []).forEach(function (s) { stimKind[s.id] = s.kind; }); } return stimKind[id]; }
  var DOCREF = /^(fed|brutus|articles|constitution|declaration|birmingham|emancipation|gettysburg|wealth)/;
  function skillOf(it) {
    if (!it) return 'facts';
    var k = it.key || '';
    if (/^s:/.test(k)) { var kd = kindOf(k.split(':')[1]); return kd === 'chart' || kd === 'table' || kd === 'map' ? 'data' : 'source'; }
    if (it.ref) return DOCREF.test(it.ref) ? 'source' : 'court';
    var t = String(it.q).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (/\bv\.\s|Supreme Court (ruled|held|decided)|the Court (ruled|held)|which (case|ruling)|\bcase\b.*\?$/i.test(t)) return 'court';
    if (/Use the (table|chart|graph|map)|A (chart|graph|table|map) shows|\btable\b|\bpercent\b|%/i.test(t)) return 'data';
    if (/[“"][^”"]{30,}[”"]|excerpt|passage|paragraph|cartoon/i.test(t)) return 'source';
    if (/[.!”"]\s+(Which|What|How|Why|This)\b/.test(t) || /^(Suppose|Imagine|If a|If the)\b/.test(t) || /best (illustrates|example)|is an example of|most likely|this (shows|is an example|best describes)/i.test(t)) return 'apply';
    return 'facts';
  }
  function rec(it, ok) { if (!it || !it.key) return; var s = skillOf(it), t = T[s] || (T[s] = [0, 0]); t[1]++; if (ok) t[0]++; put(SK, T); }
  function pctOf(s) { var t = T[s]; return t && t[1] ? Math.round(t[0] / t[1] * 100) : null; }
  /* "By skill" bars for a finished set: log = [{ it, ok }] */
  function rows(log, title) {
    var by = {}; log.forEach(function (l) { var s = skillOf(l.it), b = by[s] || (by[s] = [0, 0]); b[1]++; if (l.ok) b[0]++; });
    var keys = ORDER.filter(function (s) { return by[s]; }); if (keys.length < 2) return '';
    var low = keys.slice().sort(function (a, b) { return by[a][0] / by[a][1] - by[b][0] / by[b][1]; })[0];
    return '<div class="skrows"><div class="sem" style="margin:6px 0">' + (title || 'By AP skill') + '</div>' + keys.map(function (s) {
      var b = by[s], p = b[0] / b[1] * 100, N = NAMES[s];
      return '<div class="prow"><span>' + N[0] + ' ' + N[1] + ' <span class="small">(' + N[2] + ')</span></span><span>' + b[0] + '/' + b[1] + '</span></div><div class="pbar" style="--uc:' + skColor(s) + '"><i style="width:' + p + '%"></i></div>';
    }).join('') + (by[low][0] < by[low][1] && by[low][1] >= 2 ? '<p class="small" style="margin:4px 0 0">Work on next: <a href="#skills/' + low + '">' + NAMES[low][0] + ' ' + NAMES[low][1] + '</a> (10 practice questions).</p>' : '') + '</div>';
  }
  function skColor(s) { return { facts: '#f5c537', apply: '#ff9f43', court: '#3ecf8e', data: '#4ab0f5', source: '#a685f2', argue: '#f2668b' }[s]; }

  /* ---------- dates, countdown, streak ---------- */
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function today() { return ymd(new Date()); }
  function addDays(s, n) { var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return ymd(d); }
  function daysLeft() { var n = new Date(), a = new Date(n.getFullYear(), n.getMonth(), n.getDate()), b = new Date(EXAM.y, EXAM.m, EXAM.d); return Math.round((b - a) / 864e5); }
  function countdown() { var n = daysLeft(); return n > 1 ? n + ' days until the AP exam' : n === 1 ? 'The AP exam is tomorrow!' : n === 0 ? 'The AP exam is today. You’ve got this!' : ''; }
  function streak() {
    var d = today(), n = 0, guard = 0;
    if (!D.days[d]) d = addDays(d, -1);
    while (guard++ < 400) {
      if (D.days[d]) { n++; d = addDays(d, -1); continue; }
      var wd = new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)).getDay();
      if (wd === 0 || wd === 6) { d = addDays(d, -1); continue; }      // weekends don't break it
      break;
    }
    return n;
  }
  function niceDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }

  /* ---------- building the 10 ---------- */
  function pool() {
    var U = ui(), out = [];
    [1, 2, 3, 4, 5].filter(U.ready).forEach(function (u) { out = out.concat(U.unitItems(u)); });
    if (GV.exam && U.on('stim')) out = out.concat(GV.exam.stimItems(999));
    return out;
  }
  function weakest() {
    var c = ORDER.filter(function (s) { return T[s] && T[s][1] >= 5; });
    if (!c.length) return 'apply';      // the skill the exam tests most, until we know more
    return c.sort(function (a, b) { return pctOf(a) - pctOf(b); })[0];
  }
  function due() {
    var U = ui(), t = today(), keys = [];
    Object.keys(D.sr).forEach(function (k) { if (D.sr[k].due <= t) keys.push(k); });
    U.bankKeys().forEach(function (k) { if (!D.sr[k] && keys.indexOf(k) < 0) keys.push(k); });
    keys.sort(function (a, b) { return ((D.sr[a] || {}).due || '0') < ((D.sr[b] || {}).due || '0') ? -1 : 1; });
    return keys.map(U.fromKey).filter(Boolean);
  }
  function build() {
    var U = ui(), st = U.st(), all = pool(), out = [], have = {};
    function add(it, why) { if (!it || have[it.key] || out.length >= 10) return; have[it.key] = 1; it = Object.create(it); it.why10 = why; out.push(it); }
    function fresh(list) { return U.shuffle(list.filter(function (x) { return !st.seen[x.key]; })).concat(U.shuffle(list.filter(function (x) { return st.seen[x.key]; }))); }
    due().slice(0, 4).forEach(function (it) { add(it, 'back'); });
    var w = weakest();
    fresh(all.filter(function (x) { return skillOf(x) === w; })).slice(0, 3).forEach(function (it) { add(it, 'skill'); });
    if (!out.some(function (x) { return /^s:/.test(x.key); })) add(fresh(all.filter(function (x) { return /^s:/.test(x.key); }))[0], 'pic');
    var plain = all.filter(function (x) { return !/^s:/.test(x.key); });
    // the rest weighted like the exam (Unit 2 most, then 5, 1, 3, 4)
    var wt = { 1: 18.5, 2: 30.5, 3: 15.5, 4: 12.5, 5: 23.5 }, byU = {};
    plain.forEach(function (x) { (byU[x.u] = byU[x.u] || []).push(x); });
    for (var u in byU) byU[u] = fresh(byU[u]);
    var guard = 0;
    while (out.length < 10 && guard++ < 200) {
      var us = Object.keys(byU).filter(function (k) { return byU[k].length; }); if (!us.length) break;
      var tot = us.reduce(function (a, k) { return a + wt[k]; }, 0), r = Math.random() * tot, pick = us[0];
      for (var i = 0; i < us.length; i++) { r -= wt[us[i]]; if (r <= 0) { pick = us[i]; break; } }
      add(byU[pick].shift(), 'mix');
    }
    D.lastSkill = w;
    return U.shuffle(out).map(function (it) { var tag = it.why10 === 'back' ? '🔁 Coming back' : it.why10 === 'skill' ? NAMES[w][0] + ' ' + NAMES[w][1] : ''; var o = Object.create(it); if (tag) o.tag = (it.tag || (it.t ? 'Unit ' + it.u + ' · ' + it.t : 'Unit ' + it.u)) + ' · ' + tag; return o; });
  }
  function after(log, score, extra) {
    var t = today(), first = !D.days[t];
    log.forEach(function (l) {
      var k = l.it.key; if (!k) return;
      var s = D.sr[k];
      if (!l.ok) D.sr[k] = { b: 0, due: addDays(t, 1) };
      else if (s || l.it.why10 === 'back') { var b = (s ? s.b : 0) + 1; if (b > GAPS.length) delete D.sr[k]; else D.sr[k] = { b: b, due: addDays(t, GAPS[b - 1]) }; }
    });
    if (first) D.days[t] = { s: score, n: log.length }; else D.days[t].more = (D.days[t].more || 0) + 1;
    put(DK, D);
    var next = Object.keys(D.sr).map(function (k) { return D.sr[k].due; }).filter(function (d) { return d > t; }).sort()[0];
    var cnt = next ? Object.keys(D.sr).filter(function (k) { return D.sr[k].due === next; }).length : 0, sk = streak(), cd = countdown();
    return '<div class="msg good" style="text-align:left;margin:10px auto;max-width:560px">✅ <b>' + (first ? 'Daily 10 done for today!' : '10 more done. Nice!') + '</b>' +
      (sk ? ' 🔥 ' + sk + (sk === 1 ? ' day' : ' days') + ' in a row.' : '') + (cd ? ' ' + cd + '.' : '') +
      (GV.write && ui().on('write') ? '<div style="margin-top:8px"><a class="btn" href="#write/rep/daily">✍️ ' + (GV.write.repsToday() ? 'Another writing rep' : 'Add today’s writing rep (5 minutes)') + ' →</a></div>' : '') + (next ? '<div class="small" style="margin-top:6px">🔁 ' + cnt + ' question' + (cnt === 1 ? '' : 's') + ' will come back ' + (next === addDays(t, 1) ? 'tomorrow' : 'on ' + niceDate(next)) + ', so they stick.</div>' : '') + '</div>';
  }
  function run(extra) {
    var U = ui(), items = build();
    U.runQuiz({ title: extra ? 'Daily 10: 10 more' : 'Daily 10', back: ['#daily', 'Daily 10'], items: items, again: '10 more →', skillRows: true,
      onDone: function (log, score) { return after(log, score); }, remake: function () { return build(); } });
  }

  /* ---------- pages ---------- */
  function card() {      // the home-page card
    if (!ui().on('daily')) return '';
    var done = D.days[today()], sk = streak(), cd = countdown();
    return '<a class="review daily10" href="#daily" style="background:linear-gradient(135deg,#ff9f43,#f2668b)"><span class="big">' + (done ? '✅' : '📅') + '</span><span><small>▶ ' + (done ? 'Done for today' : 'Every day') + (sk ? ' · 🔥 ' + sk + '-day streak' : '') + '</small><b>Daily 10</b>' +
      (done ? 'You got ' + done.s + '%. Come back tomorrow, or do 10 more.' : '10 mixed questions, about 10 minutes.') + (cd ? ' ' + cd + '.' : '') + '</span></a>';
  }
  function page() {
    var U = ui(), t = today(), done = D.days[t], sk = streak(), cd = countdown(), d = due().length, w = weakest();
    var week = []; for (var i = 6; i >= 0; i--) { var dd = addDays(t, -i), x = D.days[dd], wd = new Date(+dd.slice(0, 4), +dd.slice(5, 7) - 1, +dd.slice(8)); week.push('<span class="d10day' + (x ? ' on' : '') + (dd === t ? ' now' : '') + '" title="' + niceDate(dd) + (x ? ': ' + x.s + '%' : '') + '"><b>' + 'SMTWTFS'[wd.getDay()] + '</b>' + (x ? '✓' : '·') + '</span>'); }
    var intro = 'Ten questions a day, about ten minutes. Questions you missed come back after 1, 3, 7, and 14 days until they stick. Three questions practice your weakest AP skill, one has a chart, map, reading, or cartoon, and the rest are mixed the way the exam mixes the units.';
    U.page(['#', 'Home'], '<div class="card setup"><h2>📅 Daily 10</h2>' +
      (cd ? '<div class="d10count"><b>' + Math.max(daysLeft(), 0) + '</b><span>' + (daysLeft() > 0 ? 'days until the AP exam' : 'AP exam day') + '<br><span class="small">' + EXAM.label + ', morning. Your AP coordinator confirms the time and room.</span></span></div>' : '') +
      '<p class="lead">' + intro + ' ' + U.sayBtn(intro) + '</p>' +
      '<div class="d10week" aria-label="This week">' + week.join('') + '</div>' +
      '<p class="small">' + (sk ? '🔥 ' + sk + (sk === 1 ? ' day' : ' days') + ' in a row. Weekends don’t break your streak.' : 'Do it today to start a streak. Weekends don’t break it.') + '</p>' +
      '<ul class="small d10what"><li>🔁 ' + (d ? Math.min(d, 4) + ' question' + (Math.min(d, 4) === 1 ? '' : 's') + ' coming back today' + (d > 4 ? ' (' + (d - 4) + ' more after that)' : '') : 'No questions coming back today') + '</li><li>' + NAMES[w][0] + ' Skill to work on: <b>' + NAMES[w][1] + '</b> <a href="#skills">(see all skills)</a></li>' + (GV.write && U.on('write') ? '<li>✍️ Writing rep today: ' + (GV.write.repsToday() ? '<b>done ✓</b>' : '<a href="#write/rep/daily">not yet (5 minutes)</a>') + '</li>' : '') + '</ul>' +
      '<div class="actions"><button class="btn primary" id="d10go">' + (done ? 'Do 10 more →' : 'Start today’s 10 →') + '</button><a class="btn" href="#skills">📈 My AP skills</a></div>' +
      (done ? '<p class="small">Today: ' + done.s + '% ✅' + (done.more ? ' plus ' + done.more + ' extra round' + (done.more > 1 ? 's' : '') : '') + '</p>' : '') + '</div>');
    document.getElementById('d10go').onclick = function () { run(!!done); };
  }
  function skillsPage(p) {
    var U = ui(), st = U.st();
    if (p[1] && NAMES[p[1]] && p[1] !== 'argue') return practice(p[1]);
    var all = pool(), cnt = {}; all.forEach(function (x) { var s = skillOf(x); cnt[s] = (cnt[s] || 0) + 1; });
    var intro = 'The AP exam scores skills, not just units. Every question on this site counts toward one of these skills. Your results come from every quiz you take here, on this device.';
    var frqs = Object.keys(st.frq || {}).length;
    U.page(['#', 'Home'], '<div class="ptitle"><h2>📈 My AP skills</h2><div class="lead">' + intro + ' ' + U.sayBtn(intro) + '</div></div>' +
      '<div class="skgrid">' + ORDER.map(function (s) {
        var N = NAMES[s], t = T[s], p = pctOf(s);
        return '<div class="card skcard" style="--uc:' + skColor(s) + '"><div class="skh"><span class="ski">' + N[0] + '</span><div><b>' + N[1] + '</b><div class="small">AP name: ' + N[2] + '</div></div><span class="skp">' + (p != null ? p + '%' : '—') + '</span></div>' +
          '<div class="pbar" style="--uc:' + skColor(s) + '"><i style="width:' + (p || 0) + '%"></i></div><div class="small">' + (t ? t[0] + ' of ' + t[1] + ' right so far' : 'No answers yet') + ' · ' + (cnt[s] || 0) + ' questions on the site</div>' +
          '<p>' + N[3] + '</p><p class="small"><b>Tip:</b> ' + N[4] + ' ' + U.sayBtn(N[1] + '. ' + N[3] + ' Tip: ' + N[4]) + '</p>' +
          '<div class="actions"><a class="btn primary" href="#skills/' + s + '">Practice this skill (10) →</a></div></div>';
      }).join('') +
      (U.on('essay') || U.on('frq') ? '<div class="card skcard" style="--uc:' + skColor('argue') + '"><div class="skh"><span class="ski">' + NAMES.argue[0] + '</span><div><b>' + NAMES.argue[1] + '</b><div class="small">AP name: ' + NAMES.argue[2] + ' · the writing part</div></div><span class="skp">✍️</span></div>' +
        '<p>' + NAMES.argue[3] + '</p><p class="small"><b>Tip:</b> ' + NAMES.argue[4] + '</p><div class="small">' + frqs + ' free-response question' + (frqs === 1 ? '' : 's') + ' practiced.</div>' +
        '<div class="actions">' + (GV.write && U.on('write') ? '<a class="btn primary" href="#write">✍️ Writing practice</a>' : '') + (U.on('essay') ? '<a class="btn" href="#essay">🗣️ Argument Essay builder</a>' : '') + (U.on('frq') ? '<a class="btn" href="#frq">✍️ Free-response practice</a>' : '') + '</div></div>' : '') + '</div>' +
      '<div class="actions">' + (U.on('daily') ? '<a class="btn primary" href="#daily">📅 Daily 10</a>' : '') + '<a class="btn" href="#progress">📊 My progress</a>' + (Object.keys(T).length ? '<button class="btn ghost" id="skwipe">Start my skill scores over</button>' : '') + '</div>');
    var w = document.getElementById('skwipe'); if (w) w.onclick = function () { if (confirm('Erase your skill scores on this device? Your quiz scores and mistakes stay.')) { T = {}; put(SK, T); skillsPage(['skills']); } };
  }
  function practice(s) {
    var U = ui(), st = U.st();
    function pick() {
      var list = pool().filter(function (x) { return skillOf(x) === s; });
      var miss = list.filter(function (x) { return st.bank[x.key]; }), fresh = list.filter(function (x) { return !st.seen[x.key] && !st.bank[x.key]; }), rest = list.filter(function (x) { return st.seen[x.key] && !st.bank[x.key]; });
      return U.shuffle(U.shuffle(miss).slice(0, 3).concat(U.shuffle(fresh), U.shuffle(rest)).slice(0, 10));
    }
    var items = pick();
    U.runQuiz({ title: NAMES[s][0] + ' ' + NAMES[s][1], back: ['#skills', 'My AP skills'], items: items, remake: pick,
      intro: '<div class="msg" style="margin-bottom:10px"><b>' + NAMES[s][1] + ':</b> ' + NAMES[s][4] + '</div>' });
  }
  GV.skills = { of: skillOf, rec: rec, rows: rows, names: NAMES, order: ORDER, pct: pctOf, card: card, page: page, skillsPage: skillsPage, countdown: countdown };
})();
