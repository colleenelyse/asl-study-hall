/* English 3 Grammar practice (asl.cool/grammar). Same look as asl.cool/carcare and /chem.
   Every wrong answer explains why; every question and explanation has a read-aloud button.
   No sign-in: best scores stay in this browser (localStorage aslcool-grammar-v1). */
(function () {
  'use strict';
  var KEY = 'aslcool-grammar-v1', store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  function best(id) { return store[id]; }
  function setBest(id, pct) { if (store[id] === undefined || pct > store[id]) { store[id] = pct; save(); } }

  var app = document.getElementById('app');
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function skill(id) { for (var i = 0; i < GR.skills.length; i++) if (GR.skills[i].id === id) return GR.skills[i]; return null; }
  function act(s, id) { for (var i = 0; i < s.acts.length; i++) if (s.acts[i].id === id) return s.acts[i]; return null; }
  function unitOpen(id) { return !window.ASLF || window.ASLF.show(id); }      // 2026-12-11 Teacher Portal: closed units stay out of mixed practice
  function skillOpen(s) { return !s || typeof s.num !== 'number' || unitOpen('s' + s.num); }      /* Skill 5-8 = features.json s5-s8; Toolbox skills always open */
  function openSkills() { return GR.skills.filter(skillOpen); }
  function qo(t) { return !!(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); }      // per-question switch (2026-12-11): a teacher hid this question
  function qb(t, u) { return window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }
  function qKey(Q) { return (Q.act.type === 'sort' || Q.act.type === 'tap' ? Q.act.prompt + ' ' : '') + qLabel(Q); }      /* the question's text id: same words as My mistakes (adds the answer to a generic “Which…?”; sort/tap add the task, since one word or sentence is asked about in several ways) */
  function its(s, a) { return a.items.filter(function (it) { return !qo(qKey({ skill: s, act: a, item: it })); }); }      /* the items students may get */
  function rq(s, a) { var l = its(s, a); return l.length ? q(s, a, l[Math.floor(Math.random() * l.length)]) : null; }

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
    d.innerHTML = String(html).replace(/<br\s*\/?>/gi, '. ').replace(/<\/(li|div|p|tr)>/gi, '. ');
    return d.textContent.replace(/_{3,}/g, ' blank ').replace(/—/g, ', dash, ').replace(/\s+/g, ' ').trim();
  }
  function say(text, btn) {
    if (!window.speechSynthesis) { alert('Read aloud isn’t available in this browser.'); return; }
    if (speechSynthesis.speaking && speakingBtn === btn) { speechSynthesis.cancel(); mark(null); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.rate = +((store.opts || {}).rate || 0.95);
    u.onend = u.onerror = function () { if (speakingBtn === btn) mark(null); };
    mark(btn); speechSynthesis.speak(u);
  }
  function mark(b) { if (speakingBtn) speakingBtn.classList.remove('on'); speakingBtn = b; if (b) b.classList.add('on'); }
  function sayBtn(text, label) { return '<button class="say" type="button" data-say="' + esc(text) + '" aria-label="Read aloud">🔊' + (label ? ' <span>' + label + '</span>' : '') + '</button>'; }
  document.addEventListener('click', function (e) { var b = e.target.closest('.say'); if (b) { e.preventDefault(); e.stopPropagation(); say(b.getAttribute('data-say'), b); } }, true);
  function stopTalk() { if (window.speechSynthesis) speechSynthesis.cancel(); mark(null); }

  function page(back, body) {
    app.innerHTML = (back ? '<div class="crumbs"><a class="back" href="' + back[0] + '">← ' + esc(back[1]) + '</a></div>' : '') + body;
    window.scrollTo(0, 0);
  }

  /* ---------- home: 2026-12-12 chooser (kit/path.js), one question at a time; the old full home page is #all ("View everything") ---------- */
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
    if (!window.KPATH) return homeAll();
    var nb = bankList().length, done = dailyDone(), st = streak();
    function B(k) { var v = best(k); return v === undefined ? undefined : v; }
    var skills = openSkills().filter(function (s) { return typeof s.num === 'number'; });
    var units = skills.map(function (s) {
      var tried = s.acts.filter(function (a) { return best(s.id + ':' + a.id) !== undefined; }).length;
      return { key: s.id, href: '#s/' + s.id, icon: '<b style="display:inline-grid;place-items:center;width:40px;height:40px;border-radius:12px;background:' + s.color + ';color:#0d0f20;font-size:22px">' + s.num + '</b>', label: 'Skill ' + s.num + ': ' + esc(s.name), sub: tried + ' of ' + s.acts.length + ' practiced' + (B('mix:' + s.id) !== undefined ? ' · Best ' + B('mix:' + s.id) + '%' : '') };
    });
    var solo = [{ href: '#solo', icon: '🎮', name: 'Solo games', sub: '5 games on Skills 5–8' }].concat(arcadeTiles(''));
    var tree = { q: 'What are you getting ready for?', opts: [
      { key: 'test', icon: '📝', label: 'The <span style="white-space:nowrap">Skills 5–8</span> test', sub: 'All four skills together', next: { q: 'How do you want to study for the test?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over the rules', sub: 'Flashcards, the rule sheet, and common traps', title: 'Go over the rules', items: [
          { href: '#cards', icon: '🃏', name: 'Rule flashcards', sub: CARDS.length + ' cards for Skills 5–8' }, { href: '#sheet', icon: '📄', name: 'Rule sheet', sub: 'Every rule on one page to print' },
          { href: '#traps', icon: '🪤', name: 'Grammar Traps', sub: TRAPS.length + ' common mistakes' }, { href: '#strategies', icon: '🧠', name: 'Test strategies', sub: '10 smart moves for any question' }] },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'Hints, second tries, and the why', title: 'Practice questions', items: [
          { href: '#mix', icon: '🎯', name: 'Skills 5–8 Test Practice', sub: '20 mixed questions from all four skills', best: B('mix:all') },
          { href: '#daily', icon: '📅', name: 'Daily practice', sub: done ? '✅ Done today' + (st ? ' · ' + st + '-day streak' : '') : '10 quick questions' + (st ? ' · ' + st + '-day streak' : '') },
          { href: '#review', icon: '🔁', name: 'Review my mistakes', sub: nb ? nb + ' questions to fix' : 'Questions you miss wait here' },
          { href: '#writing', icon: '⌨️', name: 'Writing workout', sub: '8 sentences to type, 2 from each skill', best: B('writing') }] },
        { key: 'self', icon: '📝', label: 'Test myself', sub: 'Like the real test, score at the end', title: 'Test yourself', items: [
          { href: '#test', icon: '📝', name: 'Practice test', sub: '20 questions, 5 per skill, no hints until the end', best: B('testmode') },
          { href: '#challenge', icon: '⛰️', name: 'Challenge round', sub: '15 harder questions, no second tries', best: B('challenge') },
          { href: '#worksheet', icon: '🖨️', name: 'Print a practice worksheet', sub: 'On paper, with an answer key' }] },
        { key: 'plan', icon: '📅', label: 'Make a countdown plan', sub: 'Type your test date and get a plan for each day', title: 'Your test countdown', items: [], html: testCard() }
      ] } },
      units.length ? { key: 'skill', icon: '📘', label: 'One skill', sub: 'Pick the skill, then learn, practice, or quiz', next: { q: 'Which skill?', opts: units } } : null,
      { key: 'write', icon: '✍️', label: 'A writing assignment', sub: 'A paragraph or essay for class', title: 'Get your writing ready', items: [
        { href: '#edit', icon: '✅', name: 'Check your writing', sub: '8-step editing checklist' }, { href: '#proof', icon: '🔍', name: 'Proofread it', sub: 'Find the mistakes in a paragraph', best: B('proof') },
        { href: '#build', icon: '🧱', name: 'Build a paragraph', sub: 'Put the sentences in order', best: B('build') }, { href: '#rw', icon: '📖', name: 'Reading and writing words', sub: 'Main idea, thesis, claim… + quiz' },
        { href: '#fig', icon: '🎭', name: 'Figurative language', sub: 'Simile, metaphor, idiom… + quiz' }, { href: '#mixups', icon: '🔀', name: 'Mix-ups', sub: 'their/there/they’re… + quiz' }] },
      { key: 'basics', icon: '🧰', label: 'Brush up on the basics', sub: 'Parts of speech, punctuation, and more', title: 'Brush up on the basics', items: [
        { href: '#pos', icon: '🧩', name: 'Parts of speech', sub: 'Noun, verb, adverb… + quiz' }, { href: '#punc', icon: '❗', name: 'Punctuation', sub: 'Every mark + quiz' },
        { href: '#more', icon: '📏', name: 'More grammar rules', sub: 'Verbs, plurals, modifiers… + quiz' }, { href: '#mixups', icon: '🔀', name: 'Mix-ups', sub: 'their/there/they’re… + quiz' }] },
      { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'Solo, or with your class', next: { q: 'Who is playing?', opts: [
        { key: 'join', href: '#join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' },
        { key: 'solo', icon: '🎮', label: 'Just me', sub: 'Play at your own pace', title: 'Games to play on your own', items: solo }] } },
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board or print', title: 'For teachers', items: [
        { href: '#classgames', icon: '📽️', name: 'Run a class game', sub: 'Students join on their own devices' }].concat(skills.map(function (s) { return { href: '#present/' + s.id, icon: '🖥️', name: 'Present the cards: Skill ' + s.num, sub: 'One big rule card at a time' }; }),
        [{ href: '#worksheet', icon: '🖨️', name: 'Print a practice worksheet', sub: 'With an answer key' }, { href: '#sheet', icon: '📄', name: 'Print the rule sheet', sub: 'Every rule on one page' },
          { href: '#guide', icon: '👪', name: 'For teachers and families', sub: 'How the site teaches, supports, privacy' }, { href: 'teachers.html', icon: '📄', name: 'Teacher guide', sub: 'One page: using this site in class' }]) }
    ] };
    var top = nextCard() + (store.testDate ? testCard() : '');
    page(null, KPATH.render({ base: '#go', all: '#all', key: 'grammar', path: path || [], tree: tree, top: top }) +
      '<p style="text-align:center;margin:4px 0 0"><a class="small" href="#progress" style="color:inherit">📊 My progress</a> · <a class="small" href="#badges" style="color:inherit">🏅 Achievements</a></p>');
    testCardWire();
  }
  function homeAll() {
    var tiles = GR.skills.map(function (s) {
      var bs = s.acts.map(function (a) { return best(s.id + ':' + a.id); }).filter(function (v) { return v !== undefined; });
      return '<a class="utile" style="--uc:' + s.color + '" href="#s/' + s.id + '"><div class="uicon"><span class="un">' + s.num + '</span><img src="img/s' + s.num + '.svg" alt=""></div>' +
        '<h3>Skill ' + s.num + ': ' + esc(s.name) + '</h3><div class="ut">' + esc(s.blurb) + '</div>' +
        '<div class="best">' + bs.length + ' of ' + s.acts.length + ' practiced' + (function () { var m = s.acts.filter(function (a) { return mastered(s.id + ':' + a.id); }).length; return m ? ' · ' + m + ' mastered' : ''; })() + (best('mix:' + s.id) !== undefined ? ' · mixed best ' + best('mix:' + s.id) + '%' : '') + '</div></a>';
    }).join('');
    page(null, (window.KPATH ? '<p style="margin:0 0 10px"><a class="btn" href="#go">🧭 Not sure where to start? Help me choose</a></p>' : '') +
      '<div class="card hero"><h2>English 3 Grammar Practice</h2><p class="lead">Skills 5–8: transitions, pronouns, sentence structure, and appositives with dashes. Read the notes for a skill, then practice. Every wrong answer tells you why. Tap 🔊 to hear anything read aloud.</p>' +
      '<a class="review" href="#mix"><img class="rimg" src="img/test.svg" alt=""><span><b>Skills 5–8 Test Practice</b>20 mixed questions from all four skills' + (best('mix:all') !== undefined ? ' · best ' + best('mix:all') + '%' : '') + '</span></a>' +
      '<a class="testlink" href="#test">📝 <b>Practice test mode:</b> 20 questions, 5 per skill, no hints until the end, like a real test' + (best('testmode') !== undefined ? ' · best ' + best('testmode') + '%' : '') + ' →</a></div>' +
      testCard() + nextCard() + navRow() + trickCard() + '<div class="utiles">' + tiles + '</div>' + gamesCard() + toolbox());
    testCardWire();
  }

  function trickCard() {
    var tk = trickiest(3); if (!tk.length) return '';
    return '<div class="card trick"><h3 class="ch">' + ico('pg-trick', 'h2img') + 'Your trickiest rules</h3><p class="small" style="margin:0 0 6px">The traps you’ve fallen into most. Practice one until it stops getting you.</p>' + tk.map(function (id) { return trapRow(id, true); }).join('') + '</div>';
  }
  /* ---------- skill page ---------- */
  function skillPage(id, sec) {
    var s = skill(id); if (!s) return home();
    var notes = s.notes.map(function (sec, i) {
      var txt = sec[0] + '. ' + sec[1].map(plain).join(' ');
      return '<details class="nsec"' + (i === 0 ? ' open' : '') + '><summary>' + esc(sec[0]) + '</summary><div class="nbody">' + sayBtn(txt, 'Read this part') + '<ul>' + sec[1].map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div></details>';
    }).join('');
    var acts = s.acts.map(function (a) {
      var b = best(s.id + ':' + a.id);
      return '<a class="act" href="#a/' + s.id + '/' + a.id + '"><span class="ai">' + (a.img ? ico(a.img, 'aiimg') : a.icon) + '</span><span><span class="an">' + esc(a.title) + '</span><br><span class="ap">' + esc(a.desc) + '</span></span>' + (b !== undefined ? '<span class="lt">' + b + '%</span>' : '') + masteryBadge(s.id + ':' + a.id) + '</a>';
    }).join('');
    var mb = best('mix:' + s.id);
    var mix = '<a class="act mixact" href="#mix/' + s.id + '"><span class="ai">' + ico('nv-mixed-review', 'aiimg') + '</span><span><span class="an">Mixed practice: Skill ' + s.num + '</span><br><span class="ap">15 questions from every Practice activity</span></span>' + (mb !== undefined ? '<span class="lt">' + mb + '%</span>' : '') + '</a>';
    acts += '<a class="act" href="#cards/' + s.id + '"><span class="ai">' + ico('s-sticky', 'aiimg') + '</span><span><span class="an">Rule flashcards: Skill ' + s.num + '</span><br><span class="ap">Quick review of the rules, one card at a time</span></span></a>' +
      (window.KPRES && !kOff('#cards/' + s.id) ? '<a class="act" href="#present/' + s.id + '"><span class="ai" aria-hidden="true">🖥️</span><span><span class="an">Present the cards: Skill ' + s.num + '</span><br><span class="ap">For class: one big rule card at a time on the board</span></span></a>' : '');
    var tried = s.acts.filter(function (a) { return best(s.id + ':' + a.id) !== undefined; }).length;
    /* 2026-12-11 unit hub (kit/hub.js): a skill page is a chooser (Learn · Practice · Quiz); each opens its own page (#s/trans/learn).
       Grammar has no simulators per skill; "For class" holds the class games tile (2026-12-11). Links keep their old hrefs, so the Teacher Portal switches still hide them. */
    var hub = { base: '#s/' + s.id, backLabel: 'Return to Skill', sections: [
      { key: 'sim', title: 'For class', blurb: 'Put a class game on the board: everyone answers on their own device.', items: [{ href: '#classgames', icon: '👥', name: 'Class games', sub: 'Everyone plays on their own device; the board shows the game' }] },
      { key: 'learn', blurb: 'The rules with examples. Tap 🔊 to hear any part.', note: s.notes.length + ' parts', done: tried > 0, html: '<div class="card">' + notes + '</div>' },
      { key: 'practice', blurb: 'One rule at a time. Every wrong answer tells you why.', note: (s.acts.length + 1) + ' activities · ' + tried + ' of ' + s.acts.length + ' practiced', done: tried >= s.acts.length, html: '<div class="card">' + acts + '</div>' },
      { key: 'quiz', blurb: 'Mixed questions from the whole skill. See your score.', note: mb !== undefined ? 'Best ' + mb + '%' : 'Not taken yet', done: mb !== undefined, html: '<div class="card">' + mix + '</div>' },
      { key: 'games', items: arcadeTiles('/' + s.id).filter(function (x) { return !kOff(x.href); }) }      // 2026-12-11 shared Arcade (kit/arcade.js)
    ] };
    if (sec && !KHUB.has(hub, sec)) sec = '';
    page(sec ? ['#s/' + s.id, 'Skill ' + s.num + ': ' + s.name] : ['#', 'All skills'],
      '<div class="ptitle"><span class="unum" style="background:' + s.color + '">' + s.num + '</span> <h2 style="display:inline;vertical-align:middle">' + esc(s.full) + '</h2>' + (sec ? '' : '<p class="lead">' + esc(s.blurb) + '</p>') + '</div>' +
      '<div class="kh" style="--uc:' + s.color + '">' + (sec ? KHUB.section(hub, sec) : KHUB.chooser(hub)) + '</div>');
  }

  /* ---------- building questions ---------- */
  var ROUND = { wdash: 6, wfix: 6, write: 6, wsub: 6, wapp: 6, mc: 12, sort: 12, tap: 12, clause: 8, stype: 12, gaps: 10 };
  function q(s, a, item) { return { skill: s, act: a, item: item }; }
  function actQuestions(s, a, n) { return shuffle(its(s, a)).slice(0, n || ROUND[a.type] || 12).map(function (it) { return q(s, a, it); }); }
  function mixQuestions(skills, n) {
    var pool = [];
    skills.forEach(function (s) { s.acts.forEach(function (a) { if (a.noMix) return; shuffle(its(s, a)).slice(0, 4).forEach(function (it) { pool.push(q(s, a, it)); }); }); });
    pool = shuffle(pool);
    // spread the skills and activity types out
    var out = [], used = {};
    for (var k = 0; k < pool.length && out.length < n; k++) {
      var key = pool[k].act.id + ':' + pool[k].skill.id; used[key] = (used[key] || 0) + 1;
      if (used[key] <= Math.ceil(n / (skills.length * 3))) out.push(pool[k]);
    }
    for (k = 0; k < pool.length && out.length < n; k++) if (out.indexOf(pool[k]) < 0) out.push(pool[k]);
    return shuffle(out);
  }

  /* ---------- renderers: each draws one question and calls done(ok, feedbackHtml, rightHtml) ---------- */
  function blanked(text, fill) {
    return esc(text).replace(/_{3,}/, fill ? '<span class="blank filled">' + esc(fill) + '</span>' : '<span class="blank">______</span>');
  }

  function renderMC(Q, box, done, ctl) {
    var it = Q.item, choices = shuffle([{ t: it[1], ok: true, why: it[2] }].concat(it[3].map(function (w) { return { t: w[0], why: w[1] }; })));
    var ctx = it[4] ? '<div class="passage">' + sayBtn(it[4], 'Read the story') + '<p>' + esc(it[4]) + '</p></div>' : '';
    var hasBlank = /_{3,}/.test(it[0]), qhtml = blanked(it[0]);
    if (Q.act.hl) qhtml = qhtml.replace(/\[([^\]]+)\]/, '<mark class="hl">$1</mark>');
    box.innerHTML = ctx + '<div class="qq">' + qhtml + '</div>' +
      sayBtn(plain(it[0]).replace(/[\[\]]/g, '') + '. ' + choices.map(function (c, k) { return 'Choice ' + 'ABCD'[k] + ': ' + c.t + '.'; }).join(' '), 'Read question') +
      '<div class="choices">' + choices.map(function (c, k) { return '<button class="choice" data-k="' + k + '"><b>' + 'ABCD'[k] + '</b>' + (Q.act.cimg && Q.act.cimg[c.t] ? ico(Q.act.cimg[c.t], Q.act.cwide ? 'cimgwide' : 'cimgsm') : '') + '<span>' + esc(c.t) + '</span></button>'; }).join('') + '</div>';
    box.querySelectorAll('.choice').forEach(function (b) {
      b.onclick = function () {
        var k = +b.getAttribute('data-k'), c = choices[k], right = choices.filter(function (x) { return x.ok; })[0];
        if (!c.ok && ctl.first && choices.length > 2) { b.disabled = true; b.classList.add('wrong'); return ctl.retry(c.why); }
        box.querySelectorAll('.choice').forEach(function (bb, j) { bb.disabled = true; bb.classList.add(choices[j].ok ? 'right' : j === k ? 'wrong' : 'dim'); });
        if (hasBlank) box.querySelector('.qq').innerHTML = blanked(it[0], Q.act.fill ? Q.act.fill[right.t] : right.t);
        if (c.ok) done(true, c.why, right.t, c.t);
        else done(false, c.why + '<div class="rightans">✅ Right answer: <b>' + esc(right.t) + '</b>' + (/[.!?]$/.test(right.t) ? ' ' : '. ') + right.why + '</div>', right.t, c.t);
      };
    });
  }

  function renderSort(Q, box, done, ctl) {
    var it = Q.item, bins = Q.act.bins, okb = it[1].split(' ');
    function name(id) { for (var i = 0; i < bins.length; i++) if (bins[i][0] === id) return bins[i][1]; return id; }
    box.innerHTML = '<div class="sortitem">' + esc(it[0]) + '</div>' + sayBtn(it[0], 'Say it') +
      '<div class="choices bins' + (bins.length > 4 ? ' many' : '') + '">' + bins.map(function (b) { return '<button class="choice" data-b="' + b[0] + '">' + (TTYPE[b[0]] ? ico('t-' + b[0], 'ico bin') : KINDIMG[b[0]] ? ico(KINDIMG[b[0]], 'ico bin') : '') + '<span>' + esc(b[1]) + '</span></button>'; }).join('') + '</div>';
    box.querySelectorAll('.choice').forEach(function (btn) {
      btn.onclick = function () {
        var pick = btn.getAttribute('data-b'), ok = okb.indexOf(pick) >= 0;
        if (!ok && ctl.first) { btn.disabled = true; btn.classList.add('wrong'); return ctl.retry('“' + esc(it[0]) + '” isn’t ' + esc(name(pick)) + '. ' + (BINHINT[pick] || '') + ' What does this word do?'); }
        box.querySelectorAll('.choice').forEach(function (bb) { var id = bb.getAttribute('data-b'); bb.disabled = true; bb.classList.add(okb.indexOf(id) >= 0 ? 'right' : bb === btn ? 'wrong' : 'dim'); });
        var right = okb.map(name).join(' or ');
        if (ok) done(true, it[2], right);
        else done(false, '“' + esc(it[0]) + '” is not ' + esc(name(pick)) + '.<div class="rightans">✅ It’s <b>' + esc(right) + '</b>. ' + it[2] + '</div>', right);
      };
    });
  }

  var TYPES = [['simple', 'Simple'], ['compound', 'Compound'], ['complex', 'Complex'], ['cc', 'Compound-complex']];
  var TYPEWHY = { simple: 'Simple = 1 independent clause and no dependent clause.', compound: 'Compound = 2 or more independent clauses and NO dependent clause.', complex: 'Complex = 1 independent clause + at least 1 dependent clause.', cc: 'Compound-complex = 2 or more independent clauses + at least 1 dependent clause.' };
  var STIMG = { simple: 'st-simple', compound: 'st-compound', complex: 'st-complex', cc: 'st-compound-complex' };
  function typeOf(ic, dc) { return ic >= 2 ? (dc ? 'cc' : 'compound') : (dc ? 'complex' : 'simple'); }
  function typeName(id) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === id) return TYPES[i][1]; return id; }
  function countText(ic, dc) { return ic + ' independent clause' + (ic > 1 ? 's' : '') + ' + ' + (dc ? dc + ' dependent clause' + (dc > 1 ? 's' : '') : 'no dependent clause'); }
  function renderSType(Q, box, done, ctl) {
    var it = Q.item, ans = typeOf(it[1], it[2]);
    box.innerHTML = '<div class="qq">' + esc(it[0]) + '</div>' + sayBtn(it[0], 'Read sentence') +
      '<div class="choices">' + TYPES.map(function (t, k) { return '<button class="choice stc" data-t="' + t[0] + '"><b>' + 'ABCD'[k] + '</b>' + ico(STIMG[t[0]], 'stimg') + '<span>' + t[1] + '</span></button>'; }).join('') + '</div>';
    box.querySelectorAll('.choice').forEach(function (btn) {
      btn.onclick = function () {
        var pick = btn.getAttribute('data-t');
        if (pick !== ans && ctl.first) { btn.disabled = true; btn.classList.add('wrong'); return ctl.retry(TYPEWHY[pick] + ' Count the parts that could stand alone as a sentence, then look for a word like <b>because, when, if</b> that starts a part that can’t.'); }
        box.querySelectorAll('.choice').forEach(function (bb) { var id = bb.getAttribute('data-t'); bb.disabled = true; bb.classList.add(id === ans ? 'right' : bb === btn ? 'wrong' : 'dim'); });
        var expl = 'It has <b>' + countText(it[1], it[2]) + '</b>. ' + it[3];
        if (pick === ans) done(true, expl + ' ' + TYPEWHY[ans], typeName(ans));
        else done(false, 'Not ' + typeName(pick) + ': ' + TYPEWHY[pick] + '<div class="rightans">✅ It’s <b>' + typeName(ans) + '</b>. ' + expl + '</div>', typeName(ans));
      };
    });
  }

  /* tap: {target} words are the answer, [highlight] words are shown in yellow */
  function tapTokens(text) {
    var toks = [], mode = 'n', cur = '', curMode = null;
    function push() { if (cur) toks.push({ w: cur, m: curMode || mode }); cur = ''; curMode = null; }
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === '{') { mode = 't'; continue; } if (ch === '[') { mode = 'h'; continue; }
      if (ch === '}' || ch === ']') { if (!curMode && cur) curMode = mode; mode = 'n'; continue; }
      if (ch === ' ') { push(); continue; }
      if (!cur) curMode = mode;
      cur += ch;
    }
    push();
    return toks;
  }
  function tapPlain(text) { return text.replace(/[{}\[\]]/g, ''); }
  function renderTap(Q, box, done, ctl) {
    var it = Q.item, toks = tapTokens(it[0]), target = toks.filter(function (t) { return t.m === 't'; }).map(function (t) { return t.w; }).join(' ').replace(/[,.;]+$/, '');
    box.innerHTML = '<div class="tapline">' + toks.map(function (t, k) {
      return t.m === 'h' ? '<span class="tw hl">' + esc(t.w) + '</span>' : '<button class="tw" data-k="' + k + '">' + esc(t.w) + '</button>';
    }).join(' ') + '</div>' + sayBtn(tapPlain(it[0]), 'Read sentence');
    box.querySelectorAll('button.tw').forEach(function (b) {
      b.onclick = function () {
        var k = +b.getAttribute('data-k'), ok = toks[k].m === 't';
        if (!ok && ctl.first) { b.disabled = true; b.classList.add('wrong'); return ctl.retry('Not “' + esc(toks[k].w.replace(/[,.;]+$/, '')) + '.” ' + (TAPHINT[Q.act.id] || '')); }
        box.querySelectorAll('button.tw').forEach(function (bb) { bb.disabled = true; var j = +bb.getAttribute('data-k'); if (toks[j].m === 't') bb.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        var hl = box.querySelector('.tw.hl'), tg = box.querySelector('button.tw.right');
        if (hl && tg) tapArrow(box.querySelector('.tapline'), hl, tg, Q.act.id === 'appnoun' ? 'renames' : 'means');
        if (ok) done(true, it[1], target);
        else done(false, 'You tapped “' + esc(toks[k].w.replace(/[,.;]+$/, '')) + '.”<div class="rightans">✅ The answer is <b>' + esc(target) + '</b>. ' + it[1] + '</div>', target);
      };
    });
  }

  function renderClause(Q, box, done, ctl) {
    var parts = Q.item.split('|').map(function (p) { var m = /^(IC|DC):(.*)$/.exec(p); return m ? { lab: m[1], t: m[2], pick: '' } : { t: p }; });
    var clauses = parts.filter(function (p) { return p.lab; });
    box.innerHTML = '<div class="clauseline">' + parts.map(function (p, k) {
      return p.lab ? '<button class="seg" data-k="' + k + '"><span class="lab">?</span>' + esc(p.t) + '</button>' : '<span class="glue">' + esc(p.t) + '</span>';
    }).join('') + '</div>' + sayBtn(parts.map(function (p) { return p.t; }).join(''), 'Read sentence') +
      '<div class="actions"><button class="btn primary" id="chk" disabled>Check</button><span class="small">Tap a part again to switch it.</span></div>';
    var chk = box.querySelector('#chk');
    box.querySelectorAll('.seg').forEach(function (b) {
      b.onclick = function () {
        var p = parts[+b.getAttribute('data-k')];
        p.pick = p.pick === 'IC' ? 'DC' : 'IC';
        b.querySelector('.lab').textContent = p.pick; b.className = 'seg ' + p.pick.toLowerCase() + (ctl.first ? '' : ' retry');
        chk.disabled = clauses.some(function (c) { return !c.pick; });
      };
    });
    chk.onclick = function () {
      var bad = clauses.filter(function (c) { return c.pick !== c.lab; }).length;
      if (bad && ctl.first) {      /* second try: lock the right ones, leave the wrong ones to fix */
        box.querySelectorAll('.seg').forEach(function (b) { var p = parts[+b.getAttribute('data-k')]; if (p.pick === p.lab) { b.disabled = true; b.classList.add('right'); } else b.classList.add('retry'); });
        return ctl.retry('<b>' + bad + '</b> part' + (bad > 1 ? 's need' : ' needs') + ' a different label (dashed red). Read it by itself: if it starts with a word like <b>because, when, if, although</b> and can’t stand alone, it’s a <b>DC</b>. Fix it, then press Check again.');
      }
      chk.parentNode.remove();
      var ok = true;
      box.querySelectorAll('.seg').forEach(function (b) {
        var p = parts[+b.getAttribute('data-k')]; b.disabled = true;
        if (p.pick === p.lab) b.classList.add('right'); else { ok = false; b.className = 'seg ' + p.lab.toLowerCase() + ' wrong'; b.querySelector('.lab').textContent = p.pick + ' → ' + p.lab; }
      });
      var ic = clauses.filter(function (c) { return c.lab === 'IC'; }).length, dc = clauses.length - ic;
      var key = clauses.map(function (c) { return '<li><b>' + c.lab + ':</b> ' + esc(c.t) + (c.lab === 'DC' ? ' <span class="small">(starts with a marker word; can’t stand alone)</span>' : ' <span class="small">(complete thought; can stand alone)</span>') + '</li>'; }).join('');
      var alone = clauses.filter(function (c) { return c.lab === 'DC'; }).map(function (c) { return '<div class="alone">' + ico('r-fragment', 'aimg') + '<span class="sk dc">' + esc(c.t) + '…</span>' + ico('s-puzzled', 'aimg') + '<span class="think">…then what? It can’t stand alone, like a trailer with no truck.</span></div>'; }).join('');
      var expl = '<ul class="keylist">' + key + '</ul>' + (alone ? '<div class="vis"><div class="small" style="margin-bottom:4px"><b>Stand-alone test:</b> read each dependent clause by itself.</div>' + alone + '</div>' : '') + formula(ic, dc);
      if (ok) done(true, expl, '');
      else done(false, 'Some labels need fixing (shown in red).<div class="rightans">' + expl + '</div>', clauses.map(function (c) { return c.lab; }).join(', '));
    };
  }

  /* gaps: '^' after a word = a mark belongs there; a word ending in ',' before '^' has its comma replaced by the dash */
  function renderGaps(Q, box, done, ctl) {
    var it = Q.item, M = Q.act.mark;
    var words = it[0].split(' ').map(function (w) { var need = /\^$/.test(w); return { w: w.replace(/\^$/, ''), need: need, on: false }; });
    function wordText(i, on) { var w = words[i].w; return on && M !== ',' && /,$/.test(w) ? w.slice(0, -1) : w; }
    function sentence(useAnswer) {
      return words.map(function (x, i) { var on = useAnswer ? x.need : x.on; return wordText(i, on) + (on && !(M === ',' && /,$/.test(x.w)) ? M : '') + (i < words.length - 1 ? (on && M === '—' ? '' : ' ') : ''); }).join('');
    }
    function draw() {
      box.querySelector('.gapline').innerHTML = words.map(function (x, i) {
        var g = i < words.length - 1 ? '<button class="gap' + (x.on ? ' on' : '') + '" data-i="' + i + '" aria-label="space after ' + esc(x.w) + '">' + (x.on ? M : '') + '</button>' : '';
        return '<span class="gw" data-w="' + i + '">' + esc(wordText(i, x.on)) + '</span>' + g;
      }).join('');
      box.querySelectorAll('.gap').forEach(function (b) { b.onclick = function () { var x = words[+b.getAttribute('data-i')]; x.on = !x.on; draw(); }; });
    }
    box.innerHTML = '<div class="gapline"></div>' + sayBtn(it[0].replace(/\^/g, ''), 'Read sentence') +
      '<div class="actions"><button class="btn primary" id="chk">Check</button><button class="btn ghost" id="none">' + (M === ',' ? 'No commas needed' : 'Clear') + '</button></div>';
    draw();
    box.querySelector('#none').onclick = function () { words.forEach(function (x) { x.on = false; }); if (M === ',') check(); else draw(); };
    box.querySelector('#chk').onclick = check;
    function check() {
      var ok = words.every(function (x) { return x.on === x.need; });
      if (!ok && ctl.first) {      /* second try: take out wrong marks, say how many are needed */
        var need = words.filter(function (x) { return x.need; }).length, extra = words.filter(function (x) { return x.on && !x.need; }).length, have = words.filter(function (x) { return x.on && x.need; }).length;
        words.forEach(function (x) { if (x.on && !x.need) x.on = false; }); draw();
        var nm = M === ',' ? 'comma' : 'dash';
        return ctl.retry((extra ? 'I took out ' + extra + ' that didn’t belong. ' : '') + (need ? 'This sentence needs <b>' + need + ' ' + nm + (need > 1 ? (M === ',' ? 's' : 'es') : '') + '</b>' + (have ? ' (you have ' + have + ' right)' : '') + '. ' + (need > 1 ? 'Remember: they come in pairs, like bookends, around the extra words.' : 'Look for where the extra words start or end.') : 'Hint: cover the words up. Can you still tell which one? If not, they’re needed, so no ' + nm + (M === ',' ? 's' : 'es') + '.') + ' Try again.');
      }
      var right = sentence(true);
      var mk = []; words.forEach(function (x, i) { if (x.need) mk.push(i); });
      var lo = -1, hi = -1;
      if (mk.length >= 2) { lo = mk[0] + 1; hi = mk[1]; } else if (mk.length === 1) { if (mk[0] < words.length / 2 && M === ',') { lo = 0; hi = mk[0]; } else { lo = mk[0] + 1; hi = words.length - 1; } }
      var book = '<div class="vis bookend">' + (mk.length >= 2 ? ico('s-bookends', 'bimg') : '') + words.map(function (x, i) {
        var w = esc(wordText(i, x.need)), inside = i >= lo && i <= hi;
        var mark = x.need && !(M === ',' && /,$/.test(x.w)) ? '<span class="bk">' + M + '</span>' : '', sp = i < words.length - 1 ? (x.need && M === '—' ? '' : ' ') : '';
        var joinNext = inside && i < hi && !x.need;      /* keep the yellow band unbroken across the spaces */
        return (inside ? '<span class="bkin">' + w + (joinNext ? sp : '') + '</span>' : w) + mark + (joinNext ? '' : sp);
      }).join('') + (mk.length ? '<div class="small" style="margin-top:6px">' + (mk.length >= 2 ? 'The two marks are <b>bookends</b>: they hold the extra words (yellow) between them.' : 'One mark sets off the extra words (yellow) at the ' + (lo === 0 ? 'start' : 'end') + ' of the sentence.') + '</div>' : '<div class="small" style="margin-top:6px">No marks: these words are needed to tell <b>which one</b>.</div>') + '</div>';
      box.querySelectorAll('.gap').forEach(function (b) {
        var x = words[+b.getAttribute('data-i')]; b.disabled = true;
        if (x.need && x.on) b.classList.add('right'); else if (x.need) { b.classList.add('missing'); b.textContent = M; } else if (x.on) b.classList.add('wrong');
      });
      box.querySelector('.actions').remove();
      var none = !words.some(function (x) { return x.need; });
      if (ok) done(true, it[1] + book, right);
      else done(false, (none ? 'This one needs <b>no</b> ' + (M === ',' ? 'commas' : 'dashes') + '. ' : 'Green = right, red = shouldn’t be there, dashed = you missed one. ') +
        '<div class="rightans">✅ Correct:' + book + it[1] + '</div>', right);
    }
  }


  /* ---------- pictures that explain the answer (2026-12-09 Colleen: "most clear and visual when a student is confused") ---------- */
  var TTYPE = { add: ['➕', 'Addition', 'adds another point'], illus: ['💡', 'Illustration', 'gives an example'], cause: ['➡️', 'Cause & Effect', 'shows a result: the first thing caused the second'],
    comp: ['🟰', 'Comparison', 'says the two things are alike'], contr: ['↔️', 'Contrast', 'shows an opposite or a surprise'], emph: ['‼️', 'Emphasis', 'makes the point stronger'],
    time: ['⏱️', 'Time & Sequence', 'shows when, or what comes next'], place: ['📍', 'Direction & Place', 'tells where'] };
  var TMAP = {};
  GR.skills[0].acts.forEach(function (a) { if (a.type === 'sort') a.items.forEach(function (x) { TMAP[x[0]] = x[1].split(' ')[0]; }); });
  [['otherwise', 'contr'], ['on the other hand', 'contr'], ['beyond the bridge', 'place'], ['next to it', 'place'], ['most importantly', 'emph'], ['in the same way', 'comp'], ['then', 'time'], ['such as', 'illus']].forEach(function (x) { TMAP[x[0]] = x[1]; });
  function ttype(w) { return TTYPE[TMAP[String(w).toLowerCase()]]; }
  function ico(name, cls) { return '<img class="' + (cls || 'ico') + '" src="img/' + name + '.webp" alt="" decoding="async" loading="lazy">'; }      /* Colleen's pictures, 2026-12-09 */
  function tico(w, cls) { var k = TMAP[String(w).toLowerCase()]; return k ? ico('t-' + k, cls) : ''; }

  function tokens(s) { return String(s).match(/[A-Za-z0-9’'\-]+|[^\sA-Za-z0-9]/g) || []; }
  function joinToks(list) {      /* list of {t, cls} -> html with normal spacing */
    var out = '';
    list.forEach(function (x, i) {
      var noSpace = i === 0 || /^[.,;:!?”’)—]$/.test(x.t) || /^[“(—]$/.test(list[i - 1].t);
      out += (noSpace ? '' : ' ') + (x.cls ? '<span class="' + x.cls + '">' + esc(x.t) + '</span>' : esc(x.t));
    });
    return out;
  }
  function diffHtml(mine, right, labA, labB) {      /* word-by-word: red = in yours, not in the right one; green = needed; ^ = something missing here */
    var a = tokens(mine), b = tokens(right), n = a.length, m = b.length, L = [], i, j, la = a.map(function (x) { return x.toLowerCase(); }), lb = b.map(function (x) { return x.toLowerCase(); });
    for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i].push(0); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = la[i] === lb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var A = [], B = []; i = 0; j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && la[i] === lb[j]) { A.push({ t: a[i] }); B.push({ t: b[j] }); i++; j++; }
      else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) { B.push({ t: b[j], cls: 'dadd' + (/^[^\w]$/.test(b[j]) ? ' dp' : '') }); A.push({ t: '‸', cls: 'dmiss' }); j++; }
      else { A.push({ t: a[i], cls: 'ddel' + (/^[^\w]$/.test(a[i]) ? ' dp' : '') }); i++; }
    }
    A = A.filter(function (x, k) { return !(x.cls === 'dmiss' && A[k - 1] && A[k - 1].cls === 'dmiss'); });
    return '<div class="vis diff"><div class="dl"><span class="dtag bad">' + (labA || 'Yours') + '</span> ' + joinToks(A) + '</div><div class="dl"><span class="dtag good">' + (labB || 'Right') + '</span> ' + joinToks(B) + '</div></div>';
  }

  /* the sentence's skeleton in color: complete sentence (blue), dependent clause (pink), joining words and punctuation (yellow) */
  var SUBS = ['provided that', 'even though', 'so that', 'as soon as', 'although', 'because', 'whenever', 'whereas', 'before', 'though', 'unless', 'after', 'since', 'until', 'while', 'when', 'once', 'if', 'as'];
  var FANB = ['for', 'and', 'nor', 'but', 'or', 'yet', 'so'];
  function blk(cls, t, lab) { return '<span class="sk ' + cls + '">' + (lab ? '<small>' + (cls === 'ic' ? ico('c-ic', 'skimg') : cls === 'dc' ? ico('c-dc', 'skimg') : '') + lab + '</small>' : '') + esc(t.trim()) + '</span>'; }
  function pun(t) { return '<span class="sk pu">' + esc(t) + '</span>'; }
  function joinW(t) { return '<span class="sk jw">' + esc(t) + '</span>'; }
  function skeleton(s) {
    var low = s.toLowerCase(), m, k, words = Object.keys(TMAP).sort(function (a, b) { return b.length - a.length; });
    for (k = 0; k < words.length; k++) {
      var w = words[k], re = new RegExp('^(.*?)([;.,])\\s+(' + w + '),\\s+(.*)$', 'i'); m = re.exec(s);
      if (m && w.length > 3) {
        if (m[2] === ';') return sk([blk('ic', m[1], 'complete sentence'), pun(';'), joinW(m[3]), pun(','), blk('ic', m[4], 'complete sentence')], 'Two complete sentences joined by a transition: <b>semicolon before, comma after</b>.', 'f-semitrans');
        if (m[2] === '.') return sk([blk('ic', m[1] + '.', 'sentence'), joinW(m[3]), pun(','), blk('ic', m[4], 'sentence')], 'A new sentence starting with a transition: <b>comma after it</b>.', 'f-period');
        return sk([blk('part', m[1], 'start of the sentence'), pun(','), joinW(m[3]), pun(','), blk('part', m[4], 'rest of the sentence')], 'The transition interrupts ONE sentence: <b>commas on both sides</b>.');
      }
    }
    for (k = 0; k < SUBS.length; k++) if (low.indexOf(SUBS[k] + ' ') === 0) { var c = s.indexOf(','); if (c > 0) return sk([blk('dc', s.slice(0, c), 'can’t stand alone'), pun(','), blk('ic', s.slice(c + 1), 'complete sentence')], '<b>Dependent clause first → comma</b> after it.'); }
    for (k = 0; k < FANB.length; k++) { var f = s.indexOf(', ' + FANB[k] + ' '); if (f > 0) return sk([blk('ic', s.slice(0, f), 'complete sentence'), pun(','), joinW(FANB[k]), blk('ic', s.slice(f + FANB[k].length + 3), 'complete sentence')], 'Two complete sentences + a FANBOYS word: <b>comma before the FANBOYS word</b>.', FANB[k] === 'but' ? 'f-but' : FANB[k] === 'and' ? 'f-and' : ''); }
    if (s.indexOf(';') > 0) { var p = s.split(';'); return sk([blk('ic', p[0], 'complete sentence'), pun(';'), blk('ic', p[1], 'complete sentence')], 'Two complete sentences and no joining word: <b>semicolon</b>.', 'f-semi'); }
    for (k = 0; k < SUBS.length; k++) { var x = low.indexOf(' ' + SUBS[k] + ' '); if (x > 0) return sk([blk('ic', s.slice(0, x), 'complete sentence'), blk('dc', s.slice(x + 1), 'can’t stand alone')], '<b>Independent clause first → usually no comma</b> needed.'); }
    return '';
  }
  function sk(parts, rule, pic) { return '<div class="vis skel">' + (pic ? ico(pic, 'skpic') : '') + '<div class="skrow">' + parts.join('') + '</div><div class="skrule">' + rule + '</div></div>'; }

  /* pronoun badges */
  var KIND = { group: '🏛️ one group, acting together', thing: '📦 one thing', many: '👥 more than one', he: '👦 one boy or man', she: '👧 one girl or woman', person: '👤 one person', we: '🙋 a group that includes me', someone: '👤 someone (your class allows “their”)' };
  var PRON = { its: ['📦 one thing or group', ['group', 'thing']], it: ['📦 one thing', ['group', 'thing']], their: ['👥 more than one', ['many', 'someone']], they: ['👥 more than one', ['many', 'someone']], them: ['👥 more than one', ['many', 'someone']],
    his: ['👦 one boy or man', ['he', 'person']], her: ['👧 one girl or woman', ['she', 'person']], 'his or her': ['👤 one person', ['person', 'he', 'she']], 'he or she': ['👤 one person', ['person', 'he', 'she']], our: ['🙋 includes me', ['we']], 'it’s': ['✏️ means “it is,” not an owner word', []], your: ['🫵 switches to “you”', []], you: ['🫵 switches to “you”', []], he: ['👦 one boy or man', ['he', 'person']], 'their / they': ['👥 more than one', ['many']] };
  var KIMG = { group: 'group', thing: 'thing', many: 'many', he: 'he', she: 'she', person: 'person', we: 'we', someone: 'person' };
  var PIMG = { its: 'thing', it: 'thing', their: 'many', they: 'many', them: 'many', 'their / they': 'many', his: 'he', he: 'he', her: 'she', 'his or her': 'person', 'he or she': 'person', our: 'we' };
  function pb(word, cls, lab, img) { lab = String(lab || ''); if (img) lab = lab.replace(/^\S+\s/, ''); return '<span class="pb ' + cls + '">' + (img ? ico('p-' + img, 'pimg') : '') + '<span><b>' + esc(word) + '</b><small>' + esc(lab) + '</small></span></span>'; }
  function pronVis(ante, mine, right) {
    var A = pb(ante[0], 'ante', KIND[ante[1]] || '', KIMG[ante[1]]), R = PRON[right] || ['', []], M = PRON[mine];
    var row1 = '<div class="pvrow">' + A + '<span class="parr">⟵ means ⟵</span>' + pb(right, 'ok', R[0], PIMG[right]) + '<span class="pmark good">✓ match</span></div>';
    var row2 = mine && mine !== right && M ? '<div class="pvrow">' + A + '<span class="parr">⟵ ✗ ⟵</span>' + pb(mine, 'no', M[0], PIMG[mine]) + '<span class="pmark bad">✗ doesn’t match</span></div>' : '';
    return '<div class="vis pv">' + row2 + row1 + '</div>';
  }

  function formula(ic, dc) {
    var b = []; for (var i = 0; i < ic; i++) b.push('<span class="fb ic">' + ico('c-ic', 'fimg') + 'IC</span>'); var d = []; for (i = 0; i < dc; i++) d.push('<span class="fb dc">' + ico('c-dc', 'fimg') + 'DC</span>');
    return '<div class="vis formula">' + b.join('<span class="fp">+</span>') + (dc ? '<span class="fp">+</span>' + d.join('<span class="fp">+</span>') : '') + '<span class="fp">=</span><span class="fres">' + ico(STIMG[typeOf(ic, dc)], 'stimg big') + '<b>' + typeName(typeOf(ic, dc)) + '</b></span></div>';
  }

  function visual(Q, ok, pick) {
    var it = Q.item, aid = Q.skill.id + '.' + Q.act.id, out = '';
    if (Q.act.type === 'mc') {
      var right = it[1], blankQ = /_{3,}/.test(it[0]);
      if (blankQ && !ok) out += '<div class="vis swap">' + esc(it[0]).replace(/_{3,}/, '<span class="ddel">' + esc(pick) + '</span> <span class="dadd">' + esc(right) + '</span>') + '</div>';
      if (aid === 'trans.pick') {
        var parts = it[0].split(/_{3,}/), rt = ttype(right), mt = ttype(pick);
        if (rt) out += '<div class="vis rel"><span class="rcard">' + esc(parts[0].replace(/[;.]\s*$/, '')) + '</span><span class="rarr">' + tico(right, 'ricon') + rt[1] + '</span><span class="rcard">' + esc((right + parts[1]).replace(/^\w/, function (c) { return c.toUpperCase(); })) + '</span></div>' +
          '<div class="rmean">' + (!ok && mt ? '<div class="bad">' + tico(pick, 'ico sm') + ' “' + esc(pick) + '” ' + mt[2] + '.</div>' : '') + '<div class="good">' + tico(right, 'ico sm') + ' “' + esc(right) + '” ' + rt[2] + '.</div></div>';
      }
      if (aid === 'pron.agree' && GR.ante[it[0]]) out += pronVis(GR.ante[it[0]], ok ? null : pick, right);
      if (aid === 'pron.fix' && GR.ante[it[0]]) { var an = GR.ante[it[0]]; out += pronVis(an, an[3] === an[2] ? null : an[3], an[2]); }
      var sentQ = it[0].replace(/^“|”$/g, '');
      if (!ok && ['trans.punct', 'pron.fix', 'sent.comma', 'sent.combine'].indexOf(aid) >= 0 && !/^Which sentence needs/.test(it[0]))
        out += diffHtml(pick === 'Correct as written' ? sentQ : pick, right === 'Correct as written' ? sentQ : right);
      if (aid === 'sent.runon' && it[5]) {
        var RI = { splice: 'r-splice', fused: 'r-fused', frag: 'r-fragment' }, kd = it[5].kind;
        if (kd === 'ok') out += '<div class="vis runon">' + ico('f-period', 'ronimg') + '<div>' + (!ok ? 'Nothing to fix here. ' : '') + 'Every complete sentence is hooked on the right way.</div></div>';
        else out += '<div class="vis runon">' + ico(RI[kd], 'ronimg') + '<div style="flex:1">' + diffHtml(it[0], it[5].fix, 'Broken', 'Fixed') + '</div></div>';
      }
      if (!ok && pick && ['trans.punct', 'sent.comma', 'sent.combine'].indexOf(aid) >= 0) {
        var pw = it[3].filter(function (x) { return x[0] === pick; })[0];
        if (pw && SPLICE.test(pw[1])) out += '<div class="vis runon">' + ico('r-splice', 'ronimg') + '<div><b class="badink">✗ Comma splice</b><br>Your answer hooked two trucks together with only a comma. A comma is too weak to hold two complete sentences. Use a period, a semicolon, or a comma + FANBOYS.</div></div>';
      }
      if (['trans.punct', 'sent.comma', 'sent.combine'].indexOf(aid) >= 0 && !/^Which sentence needs/.test(it[0])) out += skeleton(right);
      if (aid === 'appo.ess' && it[5]) {
        var cv = it[5], covered = esc(cv.s).replace(esc(cv.cover), '<span class="sticky">🟨 covered</span>');
        out += '<div class="vis cover">' + ico('s-sticky', 'cimg') + '<div class="cvmain"><div class="cvq">Cover it up. Can you still tell <b>which one</b>?</div><div class="cvs">' + covered + '</div><div class="cva ' + (cv.ess ? 'bad' : 'good') + '">' +
          (cv.ess ? '🤷 No! Without “' + esc(cv.cover) + '” you can’t tell which one. It’s <b>essential: no commas</b>.' : '👍 Yes, you can still tell. “' + esc(cv.cover) + '” is just <b>extra: put commas around it</b>.') + '</div></div></div>';
      }
    }
    if (Q.act.type === 'stype') out += formula(it[1], it[2]);
    return out;
  }

  /* curved arrow from the highlighted word to the answer word (Find the antecedent, Find the noun it renames) */
  function tapArrow(line, from, to, label) {
    if (!from || !to) return;
    var box = line.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    var z = box.width / (line.offsetWidth || box.width) || 1;      /* page zoom (Settings → Text size) */
    box = { left: box.left, top: box.top, width: box.width / z, height: box.height / z };
    var x1 = (a.left + a.width / 2 - box.left) / z, y1 = (a.top - box.top) / z, x2 = (b.left + b.width / 2 - box.left) / z, y2 = (b.top - box.top) / z;
    var top = Math.min(y1, y2) - 30, mid = (x1 + x2) / 2;
    var NS = 'http:' + '/' + '/www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'tarrow'); svg.setAttribute('width', box.width); svg.setAttribute('height', box.height);
    svg.innerHTML = '<path d="M' + x1 + ' ' + (y1 - 2) + ' C ' + x1 + ' ' + top + ', ' + x2 + ' ' + top + ', ' + x2 + ' ' + (y2 - 8) + '" fill="none" stroke="#f2668b" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M' + (x2 - 8) + ' ' + (y2 - 16) + ' L' + x2 + ' ' + (y2 - 2) + ' L' + (x2 + 8) + ' ' + (y2 - 16) + 'z" fill="#f2668b"/>' +
      '<text x="' + mid + '" y="' + (Math.min(y1, y2) - 17) + '" text-anchor="middle" font-size="14" font-weight="800" fill="#f2668b" stroke="#0f1126" stroke-width="6" paint-order="stroke">' + label + '</text>';
    line.appendChild(svg);
  }

  var KINDIMG = { coord: 'j-fanboys', sub: 'j-sub', adv: 'j-adv' };
  var BINHINT = { coord: 'FANBOYS words (for, and, nor, but, or, yet, so) join two complete sentences with a comma before them.', sub: 'A subordinating conjunction starts a part that can’t stand alone (because, when, if…).', adv: 'A transitional adverb (however, therefore…) needs a semicolon or a period before it.' };
  Object.keys(TTYPE).forEach(function (k) { BINHINT[k] = TTYPE[k][1] + ' words ' + TTYPE[k][2] + '.'; });
  var TAPHINT = { find: 'Ask: who or what does the highlighted word mean? Look back for that noun.', appnoun: 'Which noun sits right next to the highlighted words and means the same thing?', conj: 'Find the word that starts the part that can’t stand alone (like because, when, if, although).', appfind: 'Look for words right next to a noun that give it another name.' };
  /* ---------- build a paragraph: put the sentences in order (2026-12-09) ---------- */
  var ROLE = { topic: 'Topic sentence', detail: 'Supporting detail', step: 'Step / event', closing: 'Closing sentence' };
  function renderOrder(Q, box, done, ctl) {
    var it = Q.item, parts = it[1], ordered = !!it[2], n = parts.length, placed = [], pool = shuffle(parts.map(function (p, k) { return k; }));
    function okAt(slot, k) { if (ordered) return k === slot; var r = parts[k][0]; return slot === 0 ? r === 'topic' : slot === n - 1 ? r === 'closing' : r !== 'topic' && r !== 'closing'; }
    function draw() {
      box.innerHTML = '<div class="qq">' + esc(it[0]) + '</div>' + sayBtn(it[0] + '. ' + parts.map(function (p) { return p[1]; }).join(' '), 'Read the sentences') +
        '<ol class="oslots">' + parts.map(function (p, s) { return '<li class="oslot' + (placed[s] !== undefined ? ' full' : '') + '" data-s="' + s + '">' + (placed[s] !== undefined ? esc(parts[placed[s]][1]) : '<span class="small">' + (s === 0 ? 'Tap the first sentence' : '…') + '</span>') + '</li>'; }).join('') + '</ol>' +
        '<div class="opool">' + pool.filter(function (k) { return placed.indexOf(k) < 0; }).map(function (k) { return '<button class="choice osent" data-k="' + k + '"><span>' + esc(parts[k][1]) + '</span></button>'; }).join('') + '</div>' +
        '<div class="actions"><button class="btn primary" id="ochk"' + (placed.filter(function (x) { return x !== undefined; }).length < n ? ' disabled' : '') + '>Check my order</button></div>';
      box.querySelectorAll('.osent').forEach(function (b) { b.onclick = function () { for (var s = 0; s < n; s++) if (placed[s] === undefined) { placed[s] = +b.getAttribute('data-k'); break; } draw(); }; });
      box.querySelectorAll('.oslot.full').forEach(function (li) { li.onclick = function () { placed[+li.getAttribute('data-s')] = undefined; draw(); }; });
      box.querySelector('#ochk').onclick = check;
    }
    function check() {
      var bad = -1; for (var s = 0; s < n; s++) if (!okAt(s, placed[s])) { bad = s; break; }
      if (bad >= 0 && ctl.first) {
        var hint = bad === 0 ? 'The first sentence should be the <b>topic sentence</b>: the one that tells what the WHOLE paragraph is about.' : bad === n - 1 ? 'The last sentence should be the <b>closing sentence</b>: it wraps up the paragraph.' : 'Look at the transition words. They show the order: <b>First → Next → Then → Finally</b>.';
        placed = []; draw(); return ctl.retry(hint);
      }
      box.querySelectorAll('.osent').forEach(function (b) { b.disabled = true; });
      box.querySelector('#ochk').disabled = true;
      box.querySelectorAll('.oslot').forEach(function (li, s) { li.classList.add(okAt(s, placed[s]) ? 'right' : 'wrong'); li.onclick = null; });
      var right = '<ol class="oright">' + parts.map(function (p) { return '<li>' + esc(p[1]) + ' <i>' + ROLE[p[0]] + '</i></li>'; }).join('') + '</ol>';
      var why = (ordered ? 'The transition words (First, Next, Then, Finally) and the time order tell you the order.' : 'Topic sentence first, supporting details in the middle (any order works there), closing sentence last.') + right;
      if (bad < 0) done(true, why, it[0]); else done(false, 'Not quite the right order.<div class="rightans">✅ ' + why + '</div>', it[0]);
    }
    draw();
  }
  var BUILDQ = [
    ['Build the paragraph about dogs.', [['topic', 'Dogs make great pets for busy families.'], ['detail', 'They are happy to see you no matter how long you were gone.'], ['detail', 'Many dogs learn simple routines, like when it is time for a walk.'], ['detail', 'A dog also gets the whole family outside and moving.'], ['closing', 'For a busy family, a dog can be the best kind of friend.']]],
    ['Build the paragraph about grilled cheese.', [['topic', 'Making a grilled cheese sandwich is easy.'], ['step', 'First, butter one side of each slice of bread.'], ['step', 'Next, put cheese between the slices with the butter facing out.'], ['step', 'Then, cook it in a pan until both sides are golden.'], ['closing', 'Finally, let it cool for a minute so you don’t burn your mouth.']], true],
    ['Build the paragraph about the library.', [['topic', 'Our town’s library is more than a place to borrow books.'], ['detail', 'It has free computers for anyone to use.'], ['detail', 'On Saturdays, it hosts game days and craft clubs.'], ['detail', 'Students can get homework help there every weekday afternoon.'], ['closing', 'The library is a place where everyone in town can learn and have fun.']]],
    ['Build the paragraph about music in class.', [['topic', 'Students should be allowed to listen to music during independent work.'], ['detail', 'Calm music can block out distracting noise.'], ['detail', 'Many students say they focus better with headphones on.'], ['detail', 'Teachers could still ask students to take headphones off during lessons.'], ['closing', 'With a few simple rules, music could help students get more work done.']]],
    ['Build the paragraph about bowling.', [['topic', 'Last Saturday turned into a disaster at the bowling alley.'], ['step', 'First, I tripped on my shoelace walking in.'], ['step', 'Then, my ball rolled backward and bumped my brother’s foot.'], ['step', 'After that, I bowled six gutter balls in a row.'], ['closing', 'By the end of the day, I decided bowling might not be my sport.']], true],
    ['Build the paragraph about sleep.', [['topic', 'Sleep is important for teenagers.'], ['detail', 'Sleep helps your brain store what you learned that day.'], ['detail', 'Teens who get enough sleep often get sick less.'], ['detail', 'Good sleep also makes it easier to stay calm when things go wrong.'], ['closing', 'Getting enough sleep is one of the easiest ways to feel better every day.']]],
    ['Build the paragraph about recycling.', [['topic', 'Recycling at school is easier than people think.'], ['detail', 'Blue bins are in every hallway.'], ['detail', 'Paper, plastic bottles, and cans can all go in the same recycling bin.'], ['detail', 'The student council empties the recycling bins every Friday.'], ['closing', 'If everyone recycles just one thing a day, our school will throw away a lot less trash.']]],
    ['Build the paragraph about planting a seed.', [['topic', 'Planting a seed takes only a few steps.'], ['step', 'First, fill a small cup with soil.'], ['step', 'Next, poke a hole about as deep as your fingertip.'], ['step', 'Then, drop in the seed and cover it with soil.'], ['closing', 'Finally, water it and set it in a sunny window.']], true],
    ['Build the paragraph about the field trip.', [['topic', 'Our class field trip to the aquarium was full of surprises.'], ['step', 'When we arrived, a sea lion splashed the whole front row.'], ['step', 'Later, we got to touch a starfish in the tide pool.'], ['step', 'Right before we left, the bus got a flat tire.'], ['closing', 'It was the wettest, strangest, and best field trip ever.']], true],
    ['Build the paragraph about part-time jobs.', [['topic', 'A part-time job can teach teenagers important skills.'], ['detail', 'Workers learn to show up on time.'], ['detail', 'They practice talking politely with customers.'], ['detail', 'They also learn how to save and spend their own money.'], ['closing', 'These skills help long after the job is over.']]]
  ];
  var BUILDACT = { id: 'build', type: 'order', icon: '🧱', title: 'Build a paragraph', prompt: 'Tap the sentences in the right order. Tap a placed sentence to take it back.', items: BUILDQ };
  /* ---------- proofread it: tap the 3 mistakes (2026-12-09) ---------- */
  var PCAT = { trans: 'a transition (does it need a comma, or is it the right kind?)', splice: 'two complete sentences glued with only a comma (comma splice)', pron: 'a pronoun that doesn’t match its noun', word: 'a sound-alike word (its/it’s, their/there, than/then, to/too…)', appo: 'missing commas around extra information (an appositive)' };
  function proofToks(t) { return t.match(/\{[^}]+\}|\S+/g).map(function (w) { if (w[0] !== '{') return { w: w }; var p = w.slice(1, -1).split('|'); return { w: p[0], fix: p[1], cat: p[2], why: p[3], err: true }; }); }
  function renderProof(Q, box, done, ctl) {
    var it = Q.item, toks = proofToks(it[1]), N = toks.filter(function (t) { return t.err; }).length, pick = {}, locked = {};
    box.innerHTML = '<div class="qq">' + esc(it[0]) + '</div>' + sayBtn(it[1].replace(/\{([^|]+)\|[^}]+\}/g, '$1'), 'Read the paragraph') +
      '<div class="tapline proofline">' + toks.map(function (t, k) { return '<button class="tw" data-k="' + k + '">' + esc(t.w) + '</button>'; }).join(' ') + '</div>' +
      '<div class="actions"><span class="small" id="pcount">Marked: 0 of ' + N + '</span><button class="btn primary" id="pchk">Check</button></div>';
    function count() { box.querySelector('#pcount').textContent = 'Marked: ' + Object.keys(pick).length + ' of ' + N; }
    box.querySelectorAll('button.tw').forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-k'); if (locked[k]) return; if (pick[k]) { delete pick[k]; b.classList.remove('pick'); } else { pick[k] = 1; b.classList.add('pick'); } count(); }; });
    box.querySelector('#pchk').onclick = function () {
      var found = 0, falses = [], missed = [];
      toks.forEach(function (t, k) { if (t.err && pick[k]) found++; if (t.err && !pick[k]) missed.push(t); if (!t.err && pick[k]) falses.push(k); });
      var ok = found === N && !falses.length;
      if (!ok && ctl.first) {
        toks.forEach(function (t, k) { var b = box.querySelector('[data-k="' + k + '"]'); if (t.err && pick[k]) { locked[k] = 1; b.classList.add('right'); } });
        falses.forEach(function (k) { delete pick[k]; box.querySelector('[data-k="' + k + '"]').classList.remove('pick'); }); count();
        return ctl.retry('You found <b>' + found + ' of ' + N + '</b>.' + (falses.length ? ' ' + falses.length + ' word' + (falses.length > 1 ? 's you marked were' : ' you marked was') + ' fine, so I unmarked ' + (falses.length > 1 ? 'them' : 'it') + '.' : '') + (missed.length ? ' Look for ' + PCAT[missed[0].cat] + '.' : ''));
      }
      box.querySelector('#pchk').disabled = true;
      box.querySelectorAll('button.tw').forEach(function (b) { var k = b.getAttribute('data-k'), t = toks[k]; b.disabled = true; if (t.err) b.classList.add(pick[k] ? 'right' : 'missed'); else if (pick[k]) b.classList.add('wrong'); });
      var n = 0, fixed = '<div class="vis swap">' + toks.map(function (t) { return t.err ? '<span class="ddel">' + esc(t.w) + '</span> <span class="dadd">' + esc(t.fix) + '</span><sup>' + (++n) + '</sup>' : esc(t.w); }).join(' ') + '</div>';
      n = 0; var whys = '<ol class="oright">' + toks.filter(function (t) { return t.err; }).map(function (t) { return '<li><b>' + esc(t.w) + ' → ' + esc(t.fix) + '</b>: ' + t.why + '</li>'; }).join('') + '</ol>';
      if (ok) done(true, 'You found all ' + N + ' mistakes!' + fixed + whys, it[0]);
      else done(false, 'You found ' + found + ' of ' + N + (falses.length ? ', and marked ' + falses.length + ' word' + (falses.length > 1 ? 's' : '') + ' that ' + (falses.length > 1 ? 'were' : 'was') + ' fine' : '') + '.<div class="rightans">✅ Here’s the fixed paragraph:' + fixed + whys + '</div>', it[0]);
    };
  }
  var PROOFQ = [
    ['Proofread: the big test', 'Maya studied for the test all week. {However|However,|trans|A transitional adverb at the start of a sentence needs a comma after it.} she still felt nervous. The students opened {his|their|pron|“The students” is plural, so the pronoun must be plural: “their.”} books and began. {Its|It’s|word|“It’s” means “it is”: it is a hard test.} a hard test, but Maya did well.'],
    ['Proofread: the drummer', '{Leo|Leo,|appo|“my cousin” is extra information (an appositive), so it needs a comma on both sides.} my cousin, plays the drums. He practices every {night,|night;|splice|“He practices every night” and “the neighbors don’t mind” are both complete sentences. A comma alone can’t join them; use a semicolon or a period.} the neighbors don’t mind. {There|They’re|word|“They’re” means “they are”: they are his biggest fans.} his biggest fans.'],
    ['Proofread: the late bus', 'The bus was late this morning. {However,|As a result,|trans|The late bus CAUSED what happened next, so use a cause-and-effect transition (“As a result,”), not a contrast.} I missed first period. I ran to class faster {then|than|word|Use “than” to compare. “Then” is about time.} ever before. My teacher just smiled and said I was right on {time,|time;|splice|“My teacher just smiled and said I was right on time” and “she was late too” are complete sentences. Join them with a semicolon (or use a period).} she was late too.'],
    ['Proofread: the class garden', 'Our class planted a garden in the spring. The tomatoes grew {fast,|fast;|splice|“The tomatoes grew fast” and “the peppers took longer” are both complete sentences, so a comma alone isn’t enough.} the peppers took longer. Every morning, the students checked the plants and watered {it|them|pron|“The plants” means more than one, so use “them.”} carefully. By June, {their|there|word|“There” goes with “were”: there were peppers everywhere. “Their” shows ownership.} were peppers everywhere.'],
    ['Proofread: the shared lunch', 'Sam forgot his lunch at home. {Luckily|Luckily,|trans|A transition at the start of a sentence needs a comma after it.} his friend Ava shared her sandwich. After lunch, the two friends cleaned up {her|their|pron|“The two friends” is plural, so use “their.”} trays together. Sam said thanks, and {than|then|word|“Then” tells what happened next. “Than” is only for comparing.} they went to class.'],
    ['Proofread: the snake', 'Ms. Lee, {are|our|word|“Our” shows that she belongs to us (our teacher). “Are” is a verb.} science teacher, brought a snake to class. The snake curled up in {it’s|its|word|“Its” shows ownership (the snake’s tank). “It’s” always means “it is.”} tank. Some students were {excited,|excited;|splice|“Some students were excited” and “others hid behind their desks” are both complete sentences; a comma alone can’t join them.} others hid behind their desks.'],
    ['Proofread: the coin flip', 'I wanted to see a movie on Saturday. {For example,|However,|trans|The second idea is a contrast (I wanted a movie, but my brother wanted something else), so use “However,”.} my brother wanted to go bowling. Mom said we were being {to|too|word|“Too” means “more than enough” (too silly) or “also.”} silly. {Their|There|word|“There” goes with “was”: there was only one fair way.} was only one fair way to decide: flip a coin.'],
    ['Proofread: the new library', 'The new library opened on {Monday,|Monday;|splice|“The new library opened on Monday” and “hundreds of people came” are both complete sentences.} hundreds of people came. The librarians gave the kids bookmarks with {his|their|pron|“The kids” is plural, so use “their.”} names on them. {Its|It’s|word|“It’s” = it is: it is the best place in town to read.} the best place in town to read.'],
    ['Proofread: the science fair', '{Jordan|Jordan,|appo|“the best artist in our grade” is extra information about Jordan, so it needs commas on both sides.} the best artist in our grade, made the poster for our project. We tested three paper airplanes. {Also,|As a result,|trans|The test results led to a conclusion, so use a cause-and-effect transition (“As a result,”), not one that adds an idea.} we learned that heavier planes don’t fly as far. The judges picked up our airplanes and tested {it|them|pron|“Our airplanes” is plural, so use “them.”} themselves. We won second place.'],
    ['Proofread: the rainy game', 'It rained all day on Friday. {Nevertheless|Nevertheless,|trans|A transitional adverb at the start of a sentence needs a comma after it.} the game was not canceled. The players wiped the mud off {his|their|pron|“The players” is plural, so use “their.”} shoes at halftime. The field was muddier {then|than|word|Use “than” to compare (muddier than a pigpen). “Then” is about time.} a pigpen.']
  ];
  PROOFQ.push(
    ['Proofread: the robotics club', 'Our robotics club meets on {Tuesdays,|Tuesdays;|splice|“Our robotics club meets on Tuesdays” and “new members are always welcome” are both complete sentences. A comma alone can’t join them.} new members are always welcome. The club named {it’s|its|word|“Its” shows ownership (the club’s robot). “It’s” always means “it is.”} robot Sparky. Sparky could stack twenty cups in one minute. {Therefore|Therefore,|trans|A transitional adverb at the start of a sentence needs a comma after it.} the team won first place at the fair.'],
    ['Proofread: the bake sale', '{Mr. Diaz|Mr. Diaz,|appo|“our principal” is extra information about Mr. Diaz, so it needs a comma on both sides.} our principal, bought six brownies. The bake sale raised more money {then|than|word|Use “than” to compare (more than we expected). “Then” is about time.} we expected. At 4:00, the volunteers packed up {her|their|pron|“The volunteers” is plural, so use “their.”} tables.'],
    ['Proofread: the snow day', 'School was canceled because of the snow. My sister and I put on {are|our|word|“Our” shows ownership (our boots). “Are” is a verb.} warmest boots and built a snowman. It was {to|too|word|“Too” means “more than enough”: too big.} big to finish before lunch. {For example,|Afterward,|trans|Going inside isn’t an example of building a snowman. It happened next, so use a time transition like “Afterward,”.} we went inside for hot chocolate.'],
    ['Proofread: the new puppy', 'Our family adopted a puppy named Pepper. {Its|It’s|word|“It’s” = it is: it is hard to be mad at her.} hard to be mad at her, even when she chews shoes. My brothers forgot to put away {his|their|pron|“My brothers” is plural, so use “their.”} sneakers, and Pepper found them. She sleeps in a basket by the {door,|door;|splice|“She sleeps in a basket by the door” and “she snores like a tiny train” are both complete sentences.} she snores like a tiny train.'],
    ['Proofread: the school play', '{Ms. Park|Ms. Park,|appo|“the drama teacher” is extra information about Ms. Park, so it needs a comma on both sides.} the drama teacher, chose a funny play this year. The actors practiced {there|their|word|“Their” shows ownership: the actors’ lines. “There” is a place.} lines every day. On opening night, the lights went out in the first {scene,|scene;|splice|“The lights went out in the first scene” and “everyone kept acting in the dark” are both complete sentences.} everyone kept acting in the dark.'],
    ['Proofread: soccer tryouts', 'Tryouts were harder {then|than|word|Use “than” to compare (harder than I thought).} I thought they would be. {Nevertheless|Nevertheless,|trans|A transitional adverb at the start of a sentence needs a comma after it.} I made the team. After practice, the coaches handed the new players {his|their|pron|“The new players” is plural, so use “their.”} jerseys.'],
    ['Proofread: the power outage', 'The power went out during the {storm,|storm;|splice|“The power went out during the storm” and “the whole street went dark” are both complete sentences.} the whole street went dark. My parents lit two candles and set {it|them|pron|“Two candles” is plural, so use “them.”} on the table. We played cards until the lights came back on. {Its|It’s|word|“It’s” = it is: it is funny how…} funny how a dark night can turn into a great memory.'],
    ['Proofread: the class hamster', 'Our class pet, a hamster named {Biscuit|Biscuit,|appo|“a hamster named Biscuit” is extra information, so it needs a comma on BOTH sides.} escaped on Monday. We searched every corner of the {room,|room;|splice|“We searched every corner of the room” and “Biscuit was nowhere to be found” are both complete sentences.} Biscuit was nowhere to be found. The students checked under {his|their|pron|“The students” is plural, so use “their.”} desks one more time. Biscuit was asleep in a backpack.'],
    ['Proofread: field day', 'Field day was the best day of the year. {First|First,|trans|A transition at the start of a sentence needs a comma after it.} we ran a sack race. Then, the teachers had a tug-of-war, and the students cheered for {her.|them.|pron|“The teachers” is plural, so use “them.”} Everyone got soaked in the water balloon toss, and the teachers did {to.|too.|word|“Too” means “also” here: the teachers got soaked as well.}'],
    ['Proofread: the art museum', 'The art museum was quieter {then|than|word|Use “than” to compare (quieter than a library).} a library. {Unfortunately|Unfortunately,|trans|A transitional adverb at the start of a sentence needs a comma after it.} my phone rang in the sculpture room. The guards gave me {there|their|word|“Their” shows ownership: the guards’ look.} meanest look.']
  );
  var TOOLPAGE = { proof: ['#proof', '🔍 Proofread it'], rw: ['#rw', '📖 Reading and writing words'], fig: ['#fig', '🎭 Figurative language'] };
  var PROOFSKILL = { id: 'proof', num: '', name: 'Proofread it', full: 'Proofread it', color: '#3ecf8e', icon: '🔍' };
  var PROOFACT = { id: 'proof', type: 'proof', icon: '🔍', title: 'Proofread it', prompt: 'This paragraph has 3 mistakes. Tap each mistake, then press Check.', items: PROOFQ };
  /* ---------- Type it yourself: join two sentences with a transition (2026-12-09) ---------- */
  var WCAT = {
    contr: ['Contrast', 'shows a surprise or an opposite', ['however', 'nevertheless', 'on the other hand', 'even so', 'nonetheless', 'still']],
    cause: ['Cause & Effect', 'shows a result', ['therefore', 'as a result', 'consequently', 'thus']],
    add: ['Addition', 'adds another point', ['also', 'in addition', 'furthermore', 'moreover', 'additionally', 'besides']],
    illus: ['Illustration', 'gives an example', ['for example', 'for instance', 'to illustrate', 'specifically']],
    time: ['Time & Sequence', 'shows what happened next', ['afterward', 'later', 'next', 'then', 'after that', 'afterwards', 'finally']]
  };
  function renderWrite(Q, box, done, ctl) {
    var it = Q.item, A = it[0], B = it[1], cat = WCAT[it[2]];
    var bank = shuffle(Object.keys(WCAT).reduce(function (l, k) { return l.concat(WCAT[k][2].slice(0, 2)); }, []));
    var lowB = B.charAt(0).toLowerCase() + B.slice(1), ex = A.replace(/\.$/, '') + '; ' + cat[2][0] + ', ' + lowB, ex2 = A + ' ' + cat[2][0].charAt(0).toUpperCase() + cat[2][0].slice(1) + ', ' + lowB;
    box.innerHTML = '<div class="wpair"><p>1️⃣ ' + esc(A) + '</p><p>2️⃣ ' + esc(B) + '</p></div>' + sayBtn(A + ' ' + B + '. Join them with a ' + cat[0] + ' transition.', 'Read it') +
      '<div class="qq">Join them into one sentence with a <b>' + cat[0] + '</b> transition (it ' + cat[1] + ').</div>' +
      patHint('<p><span class="pb">Sentence 1</span> <b class="pm">;</b> <span class="pb t">transition</span><b class="pm">,</b> <span class="pb">sentence 2 (lowercase)</span><b class="pm">.</b></p><p class="small">or</p><p><span class="pb">Sentence 1</span><b class="pm">.</b> <span class="pb t">Transition</span><b class="pm">,</b> <span class="pb">sentence 2</span><b class="pm">.</b></p><p class="small">Example: ' + (it[2] === 'cause' ? 'I was tired<b>;</b> <b>however,</b> I finished my essay.' : 'I was hungry<b>;</b> <b>therefore,</b> I made a sandwich.') + '</p>') +
      '<div class="wbank">' + bank.map(function (w) { return '<button class="chipbtn wchip" type="button">' + w + '</button>'; }).join('') + '</div>' +
      '<textarea id="wbox" class="wbox" rows="3" spellcheck="false" autocorrect="off" autocapitalize="off" placeholder="Type the whole sentence here"></textarea>' +
      '<div class="actions"><button class="btn primary" id="wchk">Check</button></div>';
    var ta = box.querySelector('#wbox');
    box.querySelectorAll('.wchip').forEach(function (c) {
      c.onclick = function () { var s = ta.selectionStart || ta.value.length, v = ta.value; ta.value = v.slice(0, s) + c.textContent + v.slice(ta.selectionEnd || s); ta.focus(); ta.selectionStart = ta.selectionEnd = s + c.textContent.length; };
    });
    ta.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); box.querySelector('#wchk').click(); } };
    prefill(box, ta, A + ' ' + B, 'Both sentences are already in the box. Add the transition and fix the punctuation to make one sentence.');
    function norm(x) { return String(x).replace(/[‘’]/g, '’').replace(/'/g, '’').replace(/[“”"]/g, '"').replace(/\s+/g, ' ').replace(/\s+([,;.!?])/g, '$1').trim(); }
    function judge(u) {
      var a = norm(A).replace(/\.$/, ''), b = norm(B).replace(/[.!?]$/, '');
      if (!u) return { k: 'empty', m: 'Type the whole sentence: the first sentence, a transition, then the second sentence.' };
      if (u.toLowerCase().indexOf(a.toLowerCase()) !== 0 || /[a-z0-9]/i.test(u.charAt(a.length))) return { k: 'words', m: 'Start with the first sentence, word for word: “' + esc(a) + '”.' };
      var r = u.slice(a.length), j = r.charAt(0);
      r = r.slice(1).trim();
      if (j !== ';' && j !== '.' && j !== ',') { r = (j + r).trim(); j = ''; }
      var all = [], found = null, fcat = null;
      Object.keys(WCAT).forEach(function (k) { WCAT[k][2].forEach(function (w) { all.push([w, k]); }); });
      (it[3] || []).forEach(function (w) { all.unshift([w, it[2]]); });
      all.sort(function (x, y) { return y[0].length - x[0].length; });
      all.forEach(function (x) { if (!found && r.toLowerCase().indexOf(x[0]) === 0 && !/[a-z]/i.test(r.charAt(x[0].length))) { found = r.slice(0, x[0].length); fcat = x[1]; } });
      if (!found) return { k: 'none', m: 'After the first sentence, add ' + (/^[AEIOU]/.test(cat[0]) ? 'an' : 'a') + ' <b>' + cat[0] + '</b> transition from the word bank (like “' + cat[2][0] + '”).' };
      if (fcat !== it[2]) return { k: 'meaning', m: '“' + esc(found) + '” is a <b>' + WCAT[fcat][0] + '</b> transition: it ' + WCAT[fcat][1] + '. These two sentences need one that ' + cat[1] + '.' };
      if (j === ',') return { k: 'splice', m: 'A comma can’t join two complete sentences (comma splice). Put a <b>semicolon</b> before “' + esc(found.toLowerCase()) + '” or end the first sentence with a period.' };
      if (j === '') return { k: 'fused', m: 'The two sentences run together. Put a <b>semicolon</b> (or a period) before “' + esc(found.toLowerCase()) + '.”' };
      var cap = found.charAt(0) !== found.charAt(0).toLowerCase();
      if (j === ';' && cap) return { k: 'case', m: 'After a semicolon, keep going in lowercase: “; ' + esc(found.toLowerCase()) + ',”.' };
      if (j === '.' && !cap) return { k: 'case', m: 'After a period, a new sentence starts with a capital: “. ' + esc(found.charAt(0).toUpperCase() + found.slice(1)) + ',”.' };
      var rest = r.slice(found.length);
      if (rest.charAt(0) !== ',') return { k: 'comma', m: 'Put a <b>comma right after</b> “' + esc(found) + '.”' };
      rest = rest.slice(1).trim();
      if (!/[.!?]$/.test(rest)) return { k: 'end', m: 'End the sentence with a period.' };
      rest = rest.replace(/[.!?]$/, '');
      if (rest !== b.charAt(0).toLowerCase() + b.slice(1)) {
        if (rest.toLowerCase() === b.toLowerCase() && rest.charAt(0) !== rest.charAt(0).toLowerCase()) return { k: 'case', m: 'After the transition and its comma, the second part keeps going in lowercase: “' + esc(found) + ', ' + esc(lowB.split(' ')[0]) + '…”.' };
        return { k: 'words', m: 'Keep the words of the second sentence the same: “' + esc(lowB.replace(/[.!?]$/, '')) + '”.' };
      }
      if (u.charAt(0) !== u.charAt(0).toUpperCase()) return { k: 'case', m: 'Start the sentence with a capital letter.' };
      return { k: 'ok', t: found, j: j };
    }
    box.querySelector('#wchk').onclick = function () {
      var u = norm(ta.value), v = judge(u);
      if (v.k === 'empty') { ta.focus(); return; }
      var good = '<div class="rightans">✅ Two ways to write it:<br><b>' + markDiff(A + ' ' + B, ex) + '</b><br><b>' + markDiff(A + ' ' + B, ex2) + '</b>' + DIFFNOTE + '</div>';
      if (v.k === 'ok') {
        ta.disabled = true; box.querySelectorAll('.wchip,#wchk,.actions .btn').forEach(function (b) { b.disabled = true; });
        return done(true, (v.j === ';' ? 'Semicolon before the transition, comma after it.' : 'Period, then the transition starts the new sentence with a comma after it.') + ' “' + esc(v.t) + '” ' + cat[1] + '.', u, 'ok');
      }
      if (ctl.first) return ctl.retry(v.m);
      ta.disabled = true; box.querySelectorAll('.wchip,#wchk,.actions .btn').forEach(function (b) { b.disabled = true; });
      done(false, v.m + good, ex, v.k);
    };
  }
  /* ---------- Type it yourself for Skill 7 (subordinating conjunctions) and Skill 8 (appositives), 2026-12-09 ---------- */
  var CONJM = { because: 'gives a reason', since: 'gives a reason', although: 'shows contrast (a surprise)', 'even though': 'shows contrast (a surprise)', though: 'shows contrast (a surprise)', 'if': 'gives a condition', unless: 'means “except if”', when: 'shows time', whenever: 'shows time (every time)', before: 'shows what happens first', after: 'shows what happens later', until: 'shows time up to a moment', 'while': 'shows time or contrast', once: 'shows time (as soon as)', as: 'gives a reason' };
  var CONJS = Object.keys(CONJM).sort(function (x, y) { return y.length - x.length; });
  function wnorm(x) { return String(x).replace(/\s*(--|–)\s*/g, '—').replace(/[‘’']/g, '’').replace(/[“”"]/g, '"').replace(/\s+/g, ' ').replace(/\s+([,;.!?—])/g, '$1').replace(/—\s+/g, '—').trim(); }
  function markDiff(start, target) {      /* the right answer with what was added or changed highlighted (2026-12-10) */
    var tok = function (x) { return String(x).match(/\s+|[A-Za-z0-9’'\-]+|[^\sA-Za-z0-9]/g) || []; };
    var A = tok(start).filter(function (t) { return /\S/.test(t); }), T = tok(target), W = [], wi = [];
    T.forEach(function (t, i) { if (/\S/.test(t)) { W.push(t); wi.push(i); } });
    var n = A.length, m = W.length, L = [], i, j;
    for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i].push(0); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = A[i] === W[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var keep = {}; i = 0; j = 0;
    while (i < n && j < m) { if (A[i] === W[j]) { keep[wi[j]] = 1; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    var out = '', open = false;
    T.forEach(function (t, k) {
      var isW = /\S/.test(t), chg = isW && !keep[k];
      if (isW && chg && !open) { out += '<mark class="chg">'; open = true; }
      if (isW && !chg && open) { out += '</mark>'; open = false; }
      if (!isW && open) { var nx = T[k + 1]; if (!(nx && /\S/.test(nx) && !keep[k + 1])) { out += '</mark>'; open = false; } }
      out += esc(t);
    });
    return out + (open ? '</mark>' : '');
  }
  var DIFFNOTE = '<div class="small chgnote">Highlighted = what you add or change.</div>';
  function prefill(box, ta, text, note) {      /* start the box with the given text to edit (2026-12-10) */
    ta.value = text;
    ta.insertAdjacentHTML('beforebegin', '<div class="wnote">✏️ ' + note + '</div>');
    var acts = box.querySelector('.actions'), b = document.createElement('button');
    b.className = 'btn'; b.type = 'button'; b.textContent = '↺ Start over'; acts.appendChild(b);
    b.onclick = function () { if (!ta.disabled) { ta.value = text; ta.focus(); } };
  }
  function patHint(html) { return '<details class="wpat"><summary>💡 Show me the pattern</summary><div>' + html + '</div></details>'; }
  function writeUI(box, top, bank, onCheck, pre, note) {
    box.innerHTML = top + (bank ? '<div class="wbank">' + bank.map(function (w) { return '<button class="chipbtn wchip" type="button">' + w + '</button>'; }).join('') + '</div>' : '') +
      '<textarea id="wbox" class="wbox" rows="3" spellcheck="false" autocorrect="off" placeholder="Type the whole sentence here"></textarea><div class="actions"><button class="btn primary" id="wchk">Check</button></div>';
    var ta = box.querySelector('#wbox');
    box.querySelectorAll('.wchip').forEach(function (c) {
      c.onclick = function () { var s = ta.selectionStart || ta.value.length, v = ta.value; ta.value = v.slice(0, s) + c.textContent + v.slice(ta.selectionEnd || s); ta.focus(); ta.selectionStart = ta.selectionEnd = s + c.textContent.length; };
    });
    ta.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); box.querySelector('#wchk').click(); } };
    box.querySelector('#wchk').onclick = function () { if (!wnorm(ta.value)) { ta.focus(); return; } onCheck(wnorm(ta.value)); };
    if (pre) prefill(box, ta, pre, note);
    return function lock() { ta.disabled = true; box.querySelectorAll('.wchip,#wchk,.actions .btn').forEach(function (b) { b.disabled = true; }); };
  }
  function lc1(x) { return x.charAt(0).toLowerCase() + x.slice(1); }
  function uc1(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
  function renderWSub(Q, box, done, ctl) {
    var it = Q.item, ok = it[2], want = CONJM[ok[0]];
    function forms(Mr, Sr, fl) { var M = wnorm(Mr).replace(/\.$/, ''), S = wnorm(Sr).replace(/\.$/, ''); fl = fl || ''; return { M: M, S: S, sl: fl.indexOf('S') >= 0 ? S : lc1(S), ml: fl.indexOf('M') >= 0 ? M : lc1(M) }; }
    var F = forms(it[0], it[1], it[3]), alt = it[4] ? forms(it[4][0], it[4][1], it[4][2]) : null;
    var ex1 = F.M + ' ' + ok[0] + ' ' + F.sl + '.', ex2 = uc1(ok[0]) + ' ' + (alt || F).sl + ', ' + (alt || F).ml + '.';
    var bank = shuffle(ok.slice(0, 1).concat(shuffle(CONJS.filter(function (c) { return CONJM[c] !== want && ok.indexOf(c) < 0; })).slice(0, 5)));
    function judge(u, G) {
      var low = u.toLowerCase(), m = G.M.toLowerCase(), s = G.sl.toLowerCase(), v = null, c = null, dcFirst = false, comma = false;
      if (!/[.!?]$/.test(u)) v = 'End the sentence with a period.';
      var body = low.replace(/[.!?]$/, '');
      CONJS.forEach(function (x) { if (!c && body.indexOf(x) === 0 && /^[ ,]/.test(body.slice(x.length))) { c = x; dcFirst = true; } });
      if (!v && dcFirst) {
        var r = body.slice(c.length);
        if (r.charAt(0) === ',') v = 'Never put a comma right after “' + c + '.”';
        else if ((r = r.slice(1)).indexOf(s) !== 0) v = 'After “' + c + '” write sentence 2: “' + esc(G.sl) + '”.';
        else { r = r.slice(s.length); if (r.charAt(0) !== ',') v = r.trim() === m ? 'The dependent clause comes first, so put a <b>comma after it</b> (after “' + esc(G.S.split(' ').pop()) + '”).' : 'Then write sentence 1: “' + esc(G.M) + '”.'; else if (r.slice(1).trim() !== m) v = 'After the comma, write sentence 1: “' + esc(G.M) + '”.'; }
      } else if (!v) {
        if (body.indexOf(m) !== 0) v = 'Start with sentence 1 (or start with the joining word): “' + esc(G.M) + '…”.';
        else {
          var r2 = body.slice(m.length); comma = /^,/.test(r2); r2 = r2.replace(/^,/, '').trim();
          CONJS.forEach(function (x) { if (!c && r2.indexOf(x) === 0 && /^[ ,]/.test(r2.slice(x.length))) c = x; });
          if (!c) v = 'Join them with a word that ' + want + ' (like “' + ok[0] + '”).';
          else if (r2.slice(c.length + 1).replace(/^,\s*/, '') !== s) v = r2.slice(c.length).charAt(0) === ',' ? 'Never put a comma right after “' + c + '.”' : 'After “' + c + '” write sentence 2: “' + esc(G.sl) + '”.';
          else if (ok.indexOf(c) >= 0 && comma && !/^(although|even though|though|while)$/.test(c)) v = 'The independent clause comes first, so you don’t need a comma before “' + c + '.”';
        }
      }
      if (!v && c && ok.indexOf(c) < 0) v = '“' + c + '” ' + CONJM[c] + '. These sentences need a word that ' + want + '.';
      if (!v) {
        var exp = dcFirst ? uc1(c) + ' ' + G.sl + ', ' + G.ml : G.M + (comma ? ', ' : ' ') + c + ' ' + G.sl;
        if (u.replace(/[,.!?]/g, '').replace(/\s+/g, ' ') !== exp.replace(/[,.!?]/g, '').replace(/\s+/g, ' ')) v = 'Check your capital letters. Only the first word of the sentence, names, and “I” get capitals.';
      }
      return { v: v, c: c, dcFirst: dcFirst };
    }
    var lock = writeUI(box, '<div class="wpair"><p>1️⃣ ' + esc(it[0]) + '</p><p>2️⃣ ' + esc(it[1]) + '</p></div>' + sayBtn(it[0] + ' ' + it[1] + ' Join them with a word that ' + want + '.', 'Read it') +
      '<div class="qq">Join them into one sentence. Turn sentence 2 into a <b>dependent clause</b> with a word that <b>' + want + '</b>. You can put it first or last.</div>' + patHint('<p><span class="pb">Sentence 1</span> <span class="pb t">joining word</span> <span class="pb">sentence 2</span><b class="pm">.</b> <span class="small">(no comma)</span></p><p class="small">or</p><p><span class="pb t">Joining word</span> <span class="pb">sentence 2</span><b class="pm">,</b> <span class="pb">sentence 1</span><b class="pm">.</b> <span class="small">(comma after the first part)</span></p><p class="small">Example: ' + (ok.indexOf('because') >= 0 ? 'I went out <b>although</b> it was cold. / <b>Although</b> it was cold<b>,</b> I went out.' : 'I stayed in <b>because</b> it was cold. / <b>Because</b> it was cold<b>,</b> I stayed in.') + '</p>'), bank, function (u) {
      var res = judge(u, F);
      if (res.v && alt) { var r2 = judge(u, alt); if (!r2.v && r2.dcFirst) res = r2; }
      var v = res.v, c = res.c;
      if (!v) { lock(); return done(true, (res.dcFirst ? 'Dependent clause first, so a comma after it.' : 'Independent clause first, so no comma.' + (/^(although|even though|though|while)$/.test(c) ? ' (A comma before “' + c + '” is OK too.)' : '')) + ' “' + c + '” ' + CONJM[c] + '.', u, 'ok'); }
      if (ctl.first) return ctl.retry(v);
      lock(); done(false, v + '<div class="rightans">✅ Two ways to write it:<br><b>' + markDiff(it[0] + ' ' + it[1], ex1) + '</b><br><b>' + markDiff(it[1] + ' ' + it[0], ex2) + '</b>' + DIFFNOTE + '</div>', ex1, 'wrong');
    }, it[0] + ' ' + it[1], 'Both sentences are already in the box. Add the joining word and fix the punctuation to make one sentence.');
  }
  function renderWApp(Q, box, done, ctl) {
    var it = Q.item, M = wnorm(it[0]), N = it[2], A = it[3], i = M.indexOf(N), after = M.slice(i + N.length);
    var atEnd = /^[.!?]$/.test(after), ex = M.slice(0, i + N.length) + ', ' + A + (atEnd ? after : ',' + after), exD = M.slice(0, i + N.length) + '—' + A + (atEnd ? after : '—' + after.replace(/^\s+/, ''));
    var lock = writeUI(box, '<div class="wpair"><p>1️⃣ ' + esc(it[0]) + '</p><p>2️⃣ ' + esc(it[1]) + '</p></div>' + sayBtn(it[0] + ' ' + it[1], 'Read it') +
      '<div class="qq">Put the information from sentence 2 into sentence 1 as an <b>appositive</b> right after “' + esc(N) + '.”</div>' + patHint('<p><span class="pb">' + esc(N) + '</span><b class="pm">,</b> <span class="pb t">the renaming words</span><b class="pm">,</b> <span class="pb">the rest of sentence 1</span><b class="pm">.</b></p><p class="small">Leave out “is.” If the noun is at the end of the sentence, you only need the first comma.</p><p class="small">Example: Max<b>,</b> <b>my little brother,</b> loves trucks.</p>'), null, function (u) {
      var v = null, strip = function (x) { return x.replace(/[,—]/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); };
      if (u === ex || u === exD) { lock(); return done(true, '“' + esc(A) + '” renames “' + esc(N) + '.” It’s extra information, so it gets ' + (atEnd ? 'a comma before it.' : 'commas on both sides.'), u, 'ok'); }
      if (/\b(who|which|that) (is|was|are|were)\b/i.test(u)) v = 'That’s a “who is” clause. An appositive is just the renaming words: “' + esc(A) + '.”';
      else if (/\b(is|was|are|were) (a|an|the|my|our|his|her|their)\b/i.test(u.slice(u.indexOf(N) + N.length, u.indexOf(N) + N.length + 20))) v = 'Leave out “is.” The appositive is just the renaming words: “' + esc(A) + '.”';
      else if (strip(u) !== strip(ex)) v = 'Use sentence 1 with “' + esc(A) + '” added right after “' + esc(N) + '.”';
      else if (!/[.!?]$/.test(u)) v = 'End the sentence with a period.';
      else if (u.replace(/[,—]/g, '').replace(/\s+/g, ' ') !== ex.replace(/[,—]/g, '').replace(/\s+/g, ' ')) v = 'Check your capital letters. Names like “' + esc(N) + '” keep their capitals, and only the first word of the sentence starts with one.';
      else { var n = (u.match(/,/g) || []).length; v = n === 0 ? 'The appositive is extra information, so set it off with ' + (atEnd ? 'a comma before it.' : 'commas on <b>both sides</b>.') : atEnd ? 'Use one comma, right before the appositive.' : 'An appositive in the middle needs commas on <b>both sides</b>: one before “' + esc(A.split(' ')[0]) + '” and one after “' + esc(A.split(' ').pop()) + '.”'; }
      if (ctl.first) return ctl.retry(v);
      lock(); done(false, v + '<div class="rightans">✅ Right answer: <b>' + markDiff(it[0], ex) + '</b>' + DIFFNOTE + '</div>', ex, 'wrong');
    }, it[0] + ' ' + it[1], 'Both sentences are already in the box. Move the renaming words into sentence 1 and delete what you don’t need.');
  }
  function renderWFix(Q, box, done, ctl) {      /* Skill 6: retype the sentence with the pronoun fixed (2026-12-09) */
    var it = Q.item, W = wnorm(it[0]), R = wnorm(it[1]);
    function words(x) { return x.replace(/[.!?]$/, '').split(' '); }
    function region(a, b) { var i = 0, j = 0; while (i < a.length && i < b.length && a[i].toLowerCase() === b[i].toLowerCase()) i++; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j].toLowerCase() === b[b.length - 1 - j].toLowerCase()) j++; return { s: i, ea: a.length - j, eb: b.length - j }; }
    var ow = words(W), rw = words(R), want = region(ow, rw), bad = ow.slice(want.s, want.ea).join(' ');
    var lock = writeUI(box, '<div class="wpair"><p>❌ ' + esc(it[0]) + '</p></div>' + sayBtn(it[0], 'Read it') +
      '<div class="qq">This sentence has a pronoun mistake. Type the whole sentence again with the pronoun <b>fixed</b>. Change only the pronoun.</div>' + patHint('<ol><li>Find the pronoun (he, she, it, they, his, her, its, their…).</li><li>Find the word it stands for.</li><li>Ask: <b>one or more than one?</b> A person, a thing, or a <b>group</b> (team, band, jury → its)?</li><li>“Each,” “every,” “one,” or “a student” → one person: <b>his or her</b>.</li><li>With <b>or / nor</b>, match the closer noun.</li></ol>'), null, function (u) {
      var v = null, uw = words(u);
      if (u.replace(/[.!?]$/, '').toLowerCase() === R.replace(/[.!?]$/, '').toLowerCase()) {
        if (!/[.!?]$/.test(u)) v = 'Almost! End the sentence with a period.';
        else if (u.charAt(0) !== u.charAt(0).toUpperCase()) v = 'Almost! Start with a capital letter.';
        else if (u.replace(/[.!?]$/, '') !== R.replace(/[.!?]$/, '')) v = 'Almost! Check your capital letters. Only the first word and names get capitals.';
        else { lock(); return done(true, '“' + esc(bad) + '” → “' + esc(rw.slice(want.s, want.eb).join(' ')) + '.” ' + it[2], u, 'ok'); }
      } else {
        var g = region(ow, uw);
        if (g.s === ow.length && g.ea === ow.length && uw.length === ow.length) v = 'That’s the same sentence. Look at “' + esc(bad) + '”: does it match the word it stands for?';
        else if (g.s < want.s || g.ea > want.ea) v = 'Change only the pronoun (“' + esc(bad) + '”). Keep every other word the same.';
        else { var put = uw.slice(g.s, g.eb).join(' '); v = '“' + esc(put || '(nothing)') + '” still doesn’t fit. ' + it[2]; }
      }
      if (ctl.first) return ctl.retry(v);
      lock(); done(false, v + '<div class="rightans">✅ Right answer: <b>' + markDiff(it[0], R) + '</b>' + DIFFNOTE + '</div>', R, 'wrong');
    }, it[0], 'The sentence is already in the box. Fix the pronoun.');
  }
  function renderWDash(Q, box, done, ctl) {      /* Skill 8: type the dashes as two hyphens (2026-12-10) */
    var it = Q.item, T = wnorm(it[1]), nT = (T.match(/—/g) || []).length;
    var plain = function (x) { return x.replace(/[—,]/g, ' ').replace(/\s+/g, ' ').replace(/[.!?]$/, '').trim().toLowerCase(); };
    var lock = writeUI(box, '<div class="wpair"><p>' + esc(it[0]) + '</p></div>' + sayBtn(it[0], 'Read it') +
      '<div class="qq">Add <b>dashes</b> where they belong. Type each dash as <b>two hyphens</b> (--), with no spaces around it.</div>' +
      patHint('<p><b>Around a list that has its own commas:</b> My cousins<b>--</b>Ella, Max, and Rio<b>--</b>came over.</p><p><b>Around an interruption in the middle:</b> Everyone<b>--</b>even the teacher<b>--</b>laughed.</p><p><b>One dash for a point, list, or sudden turn at the end:</b> I wanted one thing<b>--</b>a puppy.</p><p class="small">A dash replaces the comma. Never use a comma and a dash together.</p>'), null, function (u) {
      var v = null, nU = (u.match(/—/g) || []).length;
      if (u === T) { lock(); return done(true, it[2], u, 'ok'); }
      if (u.replace(/[.!?]$/, '').toLowerCase() === T.replace(/[.!?]$/, '').toLowerCase()) {
        v = !/[.!?]$/.test(u) ? 'Almost! End the sentence with a period.' : 'Almost! Check your capital letters: keep them the way they were.';
      }
      else if (!nU && /(^|[^-])-([^-]|$)/.test(u)) v = 'A dash is <b>two</b> hyphens (--), not one (-). One hyphen is for words like “well-known.”';
      else if (plain(u) !== plain(T)) v = 'Keep the words the same. Only add dashes (and take out commas a dash replaces).';
      else if (/,—|—,/.test(u)) v = 'A dash <b>replaces</b> the comma. Don’t use a comma and a dash together.';
      else if (!nU) v = 'This sentence needs ' + (nT === 1 ? 'one dash' : 'two dashes') + '. ' + it[2];
      else if (nU !== nT) v = nT === 2 ? 'The extra part is in the <b>middle</b>, so it needs a dash on <b>both</b> sides.' : 'Only <b>one</b> dash here: the point comes at the <b>end</b> of the sentence.';
      else v = 'Right number of dashes, but not in the right spot. ' + it[2];
      if (ctl.first) return ctl.retry(v);
      lock(); done(false, v + '<div class="rightans">✅ Right answer: <b>' + markDiff(it[0], T) + '</b>' + DIFFNOTE + '<div class="small">Typed: ' + esc(T.replace(/—/g, '--')) + '</div></div>', T, 'wrong');
    }, it[0], 'The sentence is already in the box. Add the dashes.');
  }
  var R = { wdash: renderWDash, wfix: renderWFix, wsub: renderWSub, wapp: renderWApp, write: renderWrite, proof: renderProof, order: renderOrder, mc: renderMC, sort: renderSort, stype: renderSType, tap: renderTap, clause: renderClause, gaps: renderGaps };

  function qLabel(Q) {
    var it = Q.item;
    if (Q.act.type === 'clause') return Q.item.split('|').map(function (p) { return p.replace(/^(IC|DC):/, ''); }).join('');
    if (Q.act.type === 'tap') return tapPlain(it[0]);
    if (Q.act.type === 'gaps') return it[0].replace(/\^/g, '');
    if (Q.act.type === 'order' || Q.act.type === 'proof') return it[0];
    if (Q.act.type === 'wfix' || Q.act.type === 'wdash') return it[0];
    if (Q.act.type === 'write' || Q.act.type === 'wsub' || Q.act.type === 'wapp') return it[0] + ' + ' + it[1];
    if (Q.act.hl) return it[0].replace(/\[([^\]]+)\]/, '“$1”');
    if (Q.act.type === 'mc' && /^Which /.test(it[0])) return it[0] + ' (' + it[1] + ')';
    return it[0];
  }

  /* same-idea follow-up (Colleen 2026-12-09): after a miss, one more question from the same activity, as alike as we can find */
  function skelKind(s) { var low = String(s).toLowerCase(); if (low.indexOf(';') >= 0) return 'semi'; if (/\. [A-Z][a-z]+( [a-z]+)?,/.test(s)) return 'tstart'; for (var k = 0; k < SUBS.length; k++) if (low.indexOf(SUBS[k] + ' ') === 0) return 'dc'; for (k = 0; k < FANB.length; k++) if (low.indexOf(', ' + FANB[k] + ' ') > 0) return 'fan'; return 'ic'; }
  function simKey(act, item) {
    var aid = act.id, t = act.type;
    if (t === 'sort' || t === 'write') return item[t === 'write' ? 2 : 1];
    if (t === 'wdash') return item[3];
    if (t === 'wsub' || t === 'wapp' || t === 'wfix') return null;
    if (t === 'stype') return typeOf(item[1], item[2]);
    if (t === 'gaps') return (item[0].match(/\^/g) || []).length;
    if (t === 'clause') { var ic = (item.match(/IC:/g) || []).length, dc = (item.match(/DC:/g) || []).length; return typeOf(ic, dc); }
    if (t === 'mc') {
      if (aid === 'agree' || aid === 'fix') return GR.ante[item[0]] ? GR.ante[item[0]][1] : null;
      if (aid === 'pick') return TMAP[String(item[1]).toLowerCase()] || null;
      if (aid === 'punct' || aid === 'comma' || aid === 'combine') return skelKind(item[1]);
      if (aid === 'ess') return item[5] ? item[5].ess : null;
      if (aid === 'pos' || aid === 'runon' || aid === 'punc') return item[1];
      if (aid === 'mix' || aid === 'more') return item[5].grp;
    }
    return null;
  }
  function followUp(Q, used) {
    var pool = its(Q.skill, Q.act).filter(function (x) { return used.indexOf(x) < 0; });
    if (!pool.length) return null;
    var key = simKey(Q.act, Q.item), same = key === null ? [] : pool.filter(function (x) { return simKey(Q.act, x) === key; });
    var list = same.length ? same : pool, item = list[Math.floor(Math.random() * list.length)];
    return { skill: Q.skill, act: Q.act, item: item, follow: true };
  }

  /* ---------- named traps (Colleen 2026-12-09): every kind of mistake has a short name, so students recognize it next time ---------- */
  var TRAPS = [
    ['splice', '✂️', 'Comma Splice', 'sent', 'A comma by itself can’t hold two complete sentences together. Use a period, a semicolon, or a comma + a FANBOYS word.', '✗ I studied, I passed. ✓ I studied; I passed.'],
    ['semicomma', '🥪', 'Semicolon Sandwich', 'trans', 'When however, therefore (and friends) join two complete sentences: semicolon before, comma after.', 'She studied; therefore, she passed.'],
    ['startcomma', '🚪', 'Comma After the Opener', 'trans', 'A transition that starts a sentence gets a comma after it.', 'The bus was late. However, we made it.'],
    ['interrupt', '🧱', 'Interrupter Commas', 'trans', 'A transition in the middle of ONE sentence gets commas on both sides.', 'The test, however, was easy.'],
    ['tmeaning', '🧭', 'What Does It Do?', 'trans', 'Pick the transition by what the second idea does: add ➕, example 💡, result ➡️, alike 🟰, opposite ↔️, stronger ‼️, time ⏱️, place 📍.', 'The roads were icy. As a result, school started late.'],
    ['group', '🏛️', 'Group-Noun Trap', 'pron', 'A group acting as one (team, jury, class, committee, band, school) takes its.', 'The jury reached its verdict.'],
    ['eachone', '☝️', 'Each-One Trap', 'pron', '“Each of…” and “One of…” mean ONE, so the pronoun is singular.', 'Each of the novels has its own theme.'],
    ['closer', '🧲', 'Closer-Noun Rule', 'pron', 'With or / nor, the pronoun matches the noun closer to it.', 'Neither the players nor the coach forgot his whistle.'],
    ['andplural', '🤝', 'And Makes Plural', 'pron', 'Two nouns joined by and → they / their.', 'Sarah and Mia finished their project.'],
    ['count', '🔢', 'Count It', 'pron', 'One → singular (he, she, it, its). More than one → plural (they, their).', 'The flowers lost their petals.'],
    ['person', '🫵', 'Stay in the Same Person', 'pron', 'Don’t switch to “you.” If “I” is in the group, use we / our.', 'My brother and I forgot our tickets.'],
    ['astudent', '👤', 'A Student = He or She', 'pron', 'Your class uses “he or she” after one person like “a student,” or make it plural.', 'If students want to succeed, they must work hard.'],
    ['someone', '🙋', 'Everyone Takes Their', 'pron', 'Your class accepts “their” after everyone, everybody, someone.', 'Someone left their phone on the desk.'],
    ['itsits', '✏️', 'Its vs. It’s', 'pron', 'its = belongs to it. it’s = it is.', 'The dog wagged its tail.'],
    ['lookback', '👀', 'Look Back', 'pron', 'To find what a pronoun means, look back for the closest noun that makes sense and matches.', 'When Jordan called, he asked about the homework.'],
    ['fused', '💥', 'Fused Sentence', 'sent', 'Two complete sentences with NOTHING between them is a run-on. Add a period, a semicolon, or a comma + FANBOYS.', '✗ We lost we had fun. ✓ We lost, but we had fun.'],
    ['fragment', '🧷', 'Fragment', 'sent', 'A dependent clause alone is not a sentence. Hook it to a complete sentence.', '✗ Because I was late. ✓ Because I was late, I missed the bus.'],
    ['marker', '🏷️', 'Marker Words', 'sent', 'A clause that starts with because, when, if, although, since, until… can’t stand alone. It’s a DC.', 'I passed the test (IC) because I studied (DC).'],
    ['phrase', '🧩', 'Phrase, Not Clause', 'sent', 'No subject + verb = not a clause. Two subjects or two verbs is still ONE clause.', '“Because of the storm” is a phrase, not a clause.'],
    ['clausecount', '🧮', 'Count the Clauses', 'sent', 'Simple = 1 IC. Compound = 2+ IC. Complex = IC + DC. Compound-complex = 2+ IC + DC.', 'When the bell rang, we left, and Sam stayed = compound-complex.'],
    ['dcfirst', '🚦', 'DC-First Comma', 'sent', 'Dependent clause first → comma. Independent clause first → usually no comma.', 'Because it was late, we left. / We left because it was late.'],
    ['fanboys', '✋', 'FANBOYS Comma', 'sent', 'Two complete sentences + for, and, nor, but, or, yet, so → comma BEFORE the FANBOYS word.', 'I was tired, but I finished.'],
    ['kinds', '🧰', 'Three Kinds of Joiners', 'sent', 'FANBOYS (comma before), subordinating (starts a DC), transitional adverb (semicolon before, comma after).', 'and = FANBOYS · because = subordinating · however = transitional adverb'],
    ['meaning', '🔄', 'Keep the Meaning', 'sent', 'Pick the joining word that keeps the meaning: if ≠ unless, because ≠ although.', 'We’ll go outside if it stops raining.'],
    ['rename', '🪪', 'Renaming Noun', 'appo', 'An appositive renames the noun right next to it.', 'My aunt, a nurse, works nights.'],
    ['which', '🟨', 'Which-One Test', 'appo', 'Cover the extra words. Can you still tell which one? Yes → commas. No → no commas.', 'The movie Up made me cry. / My car, a silver Toyota, needs tires.'],
    ['pairs', '📚', 'Bookends', 'appo', 'Extra words in the middle need a mark on BOTH sides. At the end, just one.', 'Mr. Ortiz, the drama teacher, directed the show.'],
    ['dashlist', '➖', 'Dashes Around a List', 'appo', 'When the extra words already have commas inside, put dashes around them.', 'My cousins—Ella, Max, and Rio—came over.'],
    ['dashend', '💥', 'One Dash at the End', 'appo', 'One dash sets up a list, a big point, or a sudden turn at the end.', 'I wanted one thing—a puppy.']
  ];
  var TRAP = {}; TRAPS.forEach(function (t) { TRAP[t[0]] = { id: t[0], icon: t[1], name: t[2], skill: t[3], rule: t[4], ex: t[5] }; });
  var SPLICE = /comma splice|can’t join two complete|can’t hold two complete|with only commas|with only a comma/i;
  var GROUPW = /\b(committee|band|city|school|team|class|jury)\b/i;
  function trapsOf(act, item) {      /* which traps a question tests (first = main one) */
    var aid = act.id, t = [];
    if (act.type === 'mc' && item[3].some(function (w) { return SPLICE.test(w[1]); })) t.push('splice');
    if (aid === 'pick' || aid === 'types') t.unshift('tmeaning');
    else if (aid === 'punct') { if (/^Which sentence needs/.test(item[0])) t.unshift('splice'); else { var k = skelKind(item[1]); t.unshift(k === 'semi' ? 'semicomma' : k === 'tstart' ? 'startcomma' : 'interrupt'); } }
    else if (aid === 'find') { var tg = (/\{([^}]*)\}/.exec(item[0]) || [])[1] || '', plain0 = tapPlain(item[0]); t.unshift(/\b(or|nor)\b/.test(plain0) ? 'closer' : /^(Each|One)$/.test(tg) ? 'eachone' : GROUPW.test(tg) ? 'group' : / and /.test(tg) ? 'andplural' : 'lookback'); }
    else if (aid === 'agree' || aid === 'fix') {
      var an = GR.ante[item[0]] || ['', ''], kd = an[1];
      t.unshift(/\b(or|nor)\b/.test(item[0]) ? 'closer' : /^(Each|One)\b/.test(an[0]) ? 'eachone' : kd === 'group' ? 'group' : kd === 'someone' ? 'someone' : kd === 'person' ? 'astudent' : kd === 'we' ? 'person' : kd === 'many' && / and /.test(an[0]) ? 'andplural' : 'count');
      if (item[3].some(function (w) { return /it’s/.test(w[0]); }) || /it’s/.test(item[1])) t.push('itsits');
    }
    else if (aid === 'read') t.unshift('lookback');
    else if (aid === 'clauses' || aid === 'conj') t.unshift('marker');
    else if (aid === 'kind') t.unshift('kinds');
    else if (aid === 'write') t.unshift('semicomma', 'splice', 'tmeaning');
    else if (aid === 'wsub') t.unshift('dcfirst');
    else if (aid === 'wfix') t.unshift(/\b(or|nor)\b/.test(item[0]) ? 'closer' : /^(Each|Every|One|A student)\b/.test(item[0]) ? 'eachone' : /^The (team|committee|jury|band)\b/.test(item[0]) ? 'group' : null);
    else if (aid === 'wapp') t.unshift('pairs');
    else if (aid === 'wdash') t.unshift(item[3]);
    else if (aid === 'runon') { var RT = { splice: 'splice', fused: 'fused', frag: 'fragment', ok: /^(Because|When|If|Although|Since|After|While|Until)\b/.test(item[0]) ? 'fragment' : 'splice' }; t = [RT[item[5].kind]]; }
    else if (aid === 'type') t.unshift(/phrase|ONE clause|two verbs|compound subject/i.test(item[3]) ? 'phrase' : 'clausecount');
    else if (aid === 'comma') { var c = skelKind(item[1]); t.unshift(c === 'fan' ? 'fanboys' : c === 'semi' ? 'splice' : 'dcfirst'); }
    else if (aid === 'combine') { t.unshift('meaning'); if (item[3].some(function (w) { return /comma/i.test(w[1]) && !SPLICE.test(w[1]); })) t.push('dcfirst'); }
    else if (aid === 'appfind' || aid === 'appnoun') t.unshift('rename');
    else if (aid === 'ess') t.unshift('which');
    else if (aid === 'commas') t.unshift(/\^/.test(item[0]) ? 'pairs' : 'which');
    else if (aid === 'dashes') t.unshift(/,\^/.test(item[0]) ? 'dashlist' : (item[0].match(/\^/g) || []).length >= 2 ? 'pairs' : 'dashend');
    return t.filter(function (x, i) { return x && t.indexOf(x) === i; });
  }
  function trapHit(Q, pick) {      /* the trap this particular wrong answer fell into */
    var ts = trapsOf(Q.act, Q.item);
    if (Q.act.id === 'wsub' || Q.act.id === 'wapp' || Q.act.id === 'wfix' || Q.act.id === 'wdash') return ts[0] || null;
    if (Q.act.id === 'write') return { splice: 'splice', fused: 'splice', meaning: 'tmeaning', comma: 'semicomma', 'case': 'semicomma' }[pick] || null;
    if (Q.act.id === 'runon') { var PT = { 'Comma splice': 'splice', 'Fused sentence': 'fused', 'Fragment': 'fragment' }; return Q.item[5].kind === 'ok' ? (PT[pick] || ts[0]) : ts[0]; }
    if (Q.act.type === 'mc' && pick) {
      var w = Q.item[3].filter(function (x) { return x[0] === pick; })[0];
      if (pick === 'it’s' || /^.*it’s/.test(pick) && ts.indexOf('itsits') >= 0) return 'itsits';
      if (w && SPLICE.test(w[1])) return 'splice';
      if (w && Q.act.id === 'combine' && /comma/i.test(w[1])) return 'dcfirst';
      if (w && Q.act.id === 'punct' && /comma after/i.test(w[1]) && ts[0] === 'splice') return 'semicomma';
    }
    return ts[0];
  }
  var TRAPIMG = { splice: 'e-splice', fused: 'r-fused', fragment: 'r-fragment', marker: 'c-dc', semicomma: 'u-semi', fanboys: 'j-fanboys', clausecount: 'st-compound-complex',
    kinds: 'j-sub', startcomma: 'u-comma', interrupt: 'u-comma', dcfirst: 'u-comma', pairs: 'u-comma', dashlist: 'u-dash', dashend: 'u-dash', closer: 'p-magnet', eachone: 'p-eachone', itsits: 'p-itsits',
    rename: 'a-nametag', which: 'a-which', group: 'p-group', andplural: 'p-many', person: 'p-we', astudent: 'p-person', someone: 'p-person', count: 'p-thing', tmeaning: 't-add', lookback: 'pos-pronoun', meaning: 'j-sub', phrase: 'pos-preposition' };
  function tIcon(t) { return TRAPIMG[t.id] ? ico(TRAPIMG[t.id], 'timg') : '<span class="ti">' + t.icon + '</span>'; }
  function trapBadge(id) { var t = TRAP[id]; if (!t) return ''; return '<div class="trap">' + tIcon(t) + '<div><span class="tn">' + esc(t.name) + '</span><div class="tr">' + esc(t.rule) + '</div><a class="tlink" href="#trap/' + t.id + '">Practice this rule →</a></div></div>'; }
  function trapStats() { return store.traps || (store.traps = {}); }
  function trapNote(id, missedIt) { if (!TRAP[id]) return; var s = trapStats(); var x = s[id] || (s[id] = { m: 0, r: 0 }); if (missedIt) x.m++; else x.r++; save(); }
  function trickiest(n) {
    var s = trapStats();
    return Object.keys(s).filter(function (k) { return TRAP[k] && s[k].m >= 2 && s[k].m > s[k].r / 3; })
      .sort(function (a, b) { return (s[b].m - s[b].r / 3) - (s[a].m - s[a].r / 3); }).slice(0, n || 3);
  }
  function trapPool(id) {
    var pool = [];
    openSkills().forEach(function (s) { s.acts.forEach(function (a) { if (a.noMix) return; its(s, a).forEach(function (it) { if (trapsOf(a, it).indexOf(id) >= 0) pool.push({ skill: s, act: a, item: it }); }); }); });
    return pool;
  }
  function trapRow(id, compact) {
    var t = TRAP[id], s = trapStats()[id], n = trapPool(id).length;
    return '<div class="trow">' + tIcon(t) + '<div class="tbody"><b>' + esc(t.name) + '</b>' + (s && (s.m || s.r) ? ' <span class="tcount">' + (s.m ? 'missed ' + s.m : '') + (s.m && s.r ? ' · ' : '') + (s.r ? 'right ' + s.r : '') + '</span>' : '') +
      '<div class="tr">' + esc(t.rule) + '</div>' + (compact ? '' : '<div class="tex">Example: ' + esc(t.ex) + '</div>') + '</div>' +
      (n ? '<a class="btn small" href="#trap/' + id + '">Practice (' + Math.min(n, 8) + ')</a>' : '') + '</div>';
  }
  function trapsPage() {
    var bySkill = openSkills().map(function (sk) {
      var list = TRAPS.filter(function (t) { return t[3] === sk.id; });
      return '<div class="card"><h3 class="ch">' + sk.icon + ' Skill ' + sk.num + ': ' + esc(sk.name) + '</h3>' + list.map(function (t) { return trapRow(t[0]); }).join('') + '</div>';
    }).join('');
    var tk = trickiest(3);
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('pg-traps', 'h2img') + 'Grammar Traps</h2><p class="lead">Every common mistake has a name. When you fall into one, you’ll see its badge. Learn the names and you’ll spot them before they get you.</p>' +
      (tk.length ? '<div class="card inner"><b>' + ico('pg-trick', 'himg') + 'Your trickiest right now</b>' + tk.map(function (id) { return trapRow(id, true); }).join('') + '</div>' : '') + '</div>' + bySkill);
  }

  /* ---------- parts of speech refresher (Colleen's icons, 2026-12-09) ---------- */
  var POS = [
    ['noun', 'Noun', 'names a person, place, thing, or idea', 'The <b>puppy</b> chewed my <b>shoe</b> in <b>Chicago</b>.', 'Antecedents (Skill 6) and appositives (Skill 8) are nouns.'],
    ['pronoun', 'Pronoun', 'takes the place of a noun', 'Maya lost <b>her</b> keys, so <b>she</b> called <b>us</b>.', 'All of Skill 6: the pronoun has to match the noun it replaces.'],
    ['verb', 'Verb', 'shows an action or a state of being (is, are, was, seem)', 'We <b>practiced</b> after school. It <b>was</b> fun.', 'Every clause needs a subject + a verb (Skill 7).'],
    ['adjective', 'Adjective', 'describes a noun: what kind, which one, how many', 'I wore my <b>green</b> hoodie on a <b>cold</b> day.', 'An adjective describes; an appositive <b>renames</b> (Skill 8).'],
    ['adverb', 'Adverb', 'describes a verb, an adjective, or another adverb: how, when, where, how much', 'She ran <b>quickly</b>. The movie was <b>very</b> long.', 'However, therefore, and friends are <b>transitional adverbs</b> (Skill 5).'],
    ['preposition', 'Preposition', 'shows where or when, or how a noun connects to the rest of the sentence (under, to, of, on, after)', 'The cat hid <b>under</b> the bed <b>after</b> dinner.', '“Because <b>of</b> the storm” has no verb, so it’s a phrase, not a clause (Skill 7).'],
    ['conjunction', 'Conjunction', 'joins words, phrases, or clauses', 'I was tired, <b>but</b> I stayed <b>because</b> it was fun.', 'FANBOYS and subordinating conjunctions (Skill 7).'],
    ['interjection', 'Interjection', 'shows a sudden feeling and usually stands apart', '<b>Wow</b>, that was close!', 'A mild interjection gets a comma after it.']
  ];
  function an(w) { return (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w; }
  var POSN = {}; POS.forEach(function (p) { POSN[p[0]] = p; });
  var POSQ = [
    ['The [puppy] slept under the table.', 'noun'], ['My sister wants a new [bike].', 'noun'], ['[Chicago] gets cold in January.', 'noun', 'It names a place.'], ['Her [kindness] made my day.', 'noun', 'It names an idea or feeling you can’t touch, but it’s still a thing.'],
    ['The puppy [slept] under the table.', 'verb'], ['We [practiced] our lines after school.', 'verb'], ['Marcus [is] my lab partner.', 'verb', '“Is” doesn’t show action; it’s a state-of-being verb.'], ['The bus [stopped] suddenly.', 'verb'],
    ['I wore my [green] hoodie.', 'adjective', 'It tells what kind of hoodie.'], ['The test was [easy].', 'adjective', 'It describes the test (a noun), even though it comes after “was.”'], ['We adopted a [tiny] kitten.', 'adjective'], ['The [loud] music shook the windows.', 'adjective'],
    ['She ran [quickly] to the bus.', 'adverb', 'It tells HOW she ran.'], ['We will leave [soon].', 'adverb', 'It tells WHEN.'], ['The movie was [very] long.', 'adverb', 'It tells how long: it describes an adjective.'], ['I studied; [however], I still felt nervous.', 'adverb', 'It’s a transitional adverb (Skill 5).'],
    ['[They] left early.', 'pronoun'], ['Maya forgot [her] backpack.', 'pronoun', 'It replaces “Maya’s.”', ['adjective']], ['The team won [its] last game.', 'pronoun', '', ['adjective']], ['Can [you] help me?', 'pronoun'],
    ['The cat hid [under] the bed.', 'preposition', 'It tells where the cat hid.'], ['We walked [to] the park.', 'preposition'], ['Put the book [on] the shelf.', 'preposition'], ['We ate lunch [after] the assembly.', 'preposition', 'Here “after” is followed by a noun (the assembly), not a clause.'],
    ['I was tired, [but] I finished.', 'conjunction', 'It’s a FANBOYS word joining two sentences.'], ['We stayed inside [because] it rained.', 'conjunction', 'It’s a subordinating conjunction: it starts a dependent clause.'], ['Do you want pizza [or] tacos?', 'conjunction'], ['[Although] it was late, we kept playing.', 'conjunction'],
    ['[Wow], that was a great show!', 'interjection'], ['[Oops], I dropped my phone.', 'interjection'], ['[Hey], wait for me!', 'interjection'], ['[Ouch]! That stung.', 'interjection']
  ];
  var POSACT = { id: 'pos', type: 'mc', hl: true, icon: '🧩', title: 'Parts of speech', prompt: 'What part of speech is the highlighted word?', cimg: {}, items: POSQ.map(function (q) {
    var w = (/\[([^\]]+)\]/.exec(q[0]) || [])[1], r = POSN[q[1]];
    var others = shuffle(POS.filter(function (p) { return p[0] !== q[1] && (q[3] || []).indexOf(p[0]) < 0; })).slice(0, 3);
    var A = function (x) { var t = an(x.toLowerCase()); return t[0].toUpperCase() + t.slice(1); };
    return [q[0], r[1], A(r[1]) + ' ' + r[2] + '. ' + (q[2] || ''), others.map(function (p) { return [p[1], '“' + w + '” isn’t ' + an(p[1].toLowerCase()) + ': ' + an(p[1].toLowerCase()) + ' ' + p[2] + '.']; })];
  }) };
  POS.forEach(function (p) { POSACT.cimg[p[1]] = 'pos-' + p[0]; });
  var POSSKILL = { id: 'pos', num: '', name: 'Parts of speech', full: 'Parts of speech', color: '#4ab0f5', icon: '🧩' };
  function posPage() {
    var b = best('pos');
    page(['#', 'All skills'], '<div class="card"><h2>🧩 Parts of speech</h2><p class="lead">A quick refresher. Skills 5–8 use these words a lot (noun, verb, pronoun, conjunction, adverb), so it helps to know them.</p>' +
      '<div class="actions"><a class="btn primary" href="#posquiz">🎯 Quiz me (10 questions)' + (b !== undefined ? ' · best ' + b + '%' : '') + '</a></div></div>' +
      '<div class="posgrid">' + POS.map(function (p) {
        return '<div class="card pos">' + ico('pos-' + p[0], 'posimg') + '<div><h3 class="ch">' + p[1] + '</h3>' + sayBtn(an(p[1]) + ' ' + p[2] + '. Example: ' + plain(p[3]), 'Read') + '<p>' + (/^[AEIOU]/.test(p[1]) ? 'An ' : 'A ') + p[1].toLowerCase() + ' <b>' + p[2] + '</b>.</p><p class="small">' + p[3] + '</p><p class="small posrel">📍 ' + p[4] + '</p></div></div>';
      }).join('') + '</div>');
  }

  /* ---------- punctuation refresher (Colleen's mark icons, 2026-12-09) ---------- */
  var PUNC = [
    ['period', 'm-period', 'Period', '.', 'ends a statement or a command', 'We left at noon. Please close the door.', ''],
    ['question', 'm-question-mark', 'Question mark', '?', 'ends a question', 'Did you finish the reading?', ''],
    ['exclaim', 'm-exclamation-mark', 'Exclamation mark', '!', 'ends a sentence with strong feeling (use it rarely in essays)', 'Watch out! The pan is hot.', ''],
    ['comma', 'u-comma', 'Comma', ',', 'makes a short pause: between items in a list (including the Oxford comma before “and”), before a FANBOYS word joining two sentences, after an opening dependent clause or phrase, around extra information', 'After school, we went to the park, and we played soccer.', 'Skills 5, 7 and 8'],
    ['semi', 'u-semi', 'Semicolon', ';', 'joins two complete sentences without a FANBOYS word, and goes before however, therefore…', 'The bus was late; we missed first period.', 'Skills 5 and 7'],
    ['colon', 'm-colon', 'Colon', ':', 'comes after a complete sentence to introduce a list, an explanation, or a big reveal (and in times like 3:30)', 'Bring three things: a pencil, a notebook, and your book.', ''],
    ['dash', 'u-dash', 'Dash', '—', 'makes a strong break: around an interruption, or before a sudden turn at the end', 'My cousins—Ella, Max, and Rio—came over.', 'Skill 8'],
    ['apos', 'm-apostrophe', 'Apostrophe', '’', 'shows who owns something (Maya’s book) or a missing letter (can’t = cannot)', 'It’s Maya’s turn. (its = belongs to it; it’s = it is)', 'Skill 6: its vs. it’s'],
    ['quote', 'm-quotation-marks', 'Quotation marks', '“ ”', 'go around someone’s exact words, or the title of a song, poem, or article', 'Leo said, “Let’s get pizza.”', ''],
    ['paren', 'm-parentheses', 'Parentheses', '( )', 'hold extra information quietly, more softly than commas or dashes', 'The test (on Friday) covers Skills 5–8.', 'Skill 8: another way to set off extra words'],
    ['caps', 'm-capitalization', 'Capital letters', 'A', 'start every sentence, the word I, and names of people, places, and titles', 'My friend and I visited Chicago.', '']
  ];
  var PUN = {}; PUNC.forEach(function (p) { PUN[p[0]] = p; });
  var PUNQ = [      /* [sentence with ___, right mark, why, marks that would also be OK (never offered), mark to always offer] */
    ['We ate lunch outside today___', 'period', 'It’s a plain statement.', ['exclaim']],
    ['Please close the door___', 'period', 'It’s a calm command.', ['exclaim']],
    ['Did you finish the reading___', 'question', 'It asks something.'],
    ['Where is the gym___', 'question', 'It asks something.'],
    ['Watch out___ The pan is hot.', 'exclaim', 'It’s a sudden, strong warning.', ['period']],
    ['We won the championship___ I can’t believe it!', 'exclaim', 'It shows big excitement.', ['period', 'semi', 'dash', 'colon']],
    ['After school___ we went to the park.', 'comma', 'An opening phrase (“After school”) comes first, so a comma goes after it. An opening dependent clause gets one too (Skill 7).'],
    ['I was tired___ but I finished my essay.', 'comma', 'Two complete sentences + “but” (FANBOYS): comma before “but” (Skill 7).', ['dash']],
    ['Mr. Ortiz___ the drama teacher, directed the show.', 'comma', 'Extra information in the middle gets a comma on both sides (Skill 8).', ['dash', 'paren']],
    ['The bus was late___ we missed first period.', 'semi', 'Two complete sentences and no FANBOYS word → semicolon. (A comma here would be a comma splice.)', ['period', 'dash', 'colon'], 'comma'],
    ['I studied all night___ therefore, I passed.', 'semi', 'Semicolon before “therefore,” comma after (Skill 5).', ['period'], 'comma'],
    ['Bring three things to class___ a pencil, a notebook, and your book.', 'colon', 'A complete sentence introduces a list → colon.', ['dash']],
    ['The game starts at 3___30.', 'colon', 'Times use a colon.'],
    ['My cousins___Ella, Max, and Rio—came over.', 'dash', 'The list inside already has commas, so dashes go around it (Skill 8).'],
    ['The brownies___my grandma’s recipe—disappeared fast.', 'dash', 'There’s a dash after “recipe,” so the opening mark must be a dash too (they come in pairs).'],
    ['This is my sister___s backpack.', 'apos', 'It shows the backpack belongs to my sister.'],
    ['I can___t find my phone.', 'apos', '“Can’t” = cannot. The apostrophe replaces the missing letters.'],
    ['The dog wagged it___s tail.', 'apos', 'Trick question! There is NO apostrophe in “its” when it means “belongs to it.” But of these marks, only an apostrophe could ever go inside a word… so the real answer is: leave it out! “its tail.”'],
    ['I packed chips, cookies___ and grapes.', 'comma', 'That’s the <b>Oxford comma</b>: the comma before “and” at the end of a list of three or more.'],
    ['Do you want pizza, tacos___ or burgers?', 'comma', 'That’s the <b>Oxford comma</b>: the comma before “or” at the end of a list of three or more.'],
    ['Leo said, ___Let’s get pizza.”', 'quote', 'Leo’s exact words go inside quotation marks; the closing one is already there.'],
    ['Our class read the poem ___Mother to Son” by Langston Hughes.', 'quote', 'Poem titles go in quotation marks.'],
    ['The test ___on Friday) covers Skills 5–8.', 'paren', 'The closing parenthesis is already there, so the opening one must be a parenthesis.'],
    ['Bring a snack ___optional) for the field trip.', 'paren', 'The closing parenthesis is already there, so the opening one must be a parenthesis.']
  ].filter(function (q) { return q[1] !== 'apos' || !/it___s tail/.test(q[0]); });
  var PUNACT = { id: 'punc', type: 'mc', icon: '✏️', title: 'Which mark goes here?', prompt: 'Which punctuation mark belongs in the blank?', cimg: {}, fill: {}, items: PUNQ.map(function (q) {
    var r = PUN[q[1]], ok = q[3] || [];
    var pool = shuffle(PUNC.filter(function (p) { return p[0] !== q[1] && p[0] !== 'caps' && ok.indexOf(p[0]) < 0 && p[0] !== q[4]; })).slice(0, q[4] ? 2 : 3);
    if (q[4]) pool.unshift(PUN[q[4]]);
    return [q[0], r[2], 'A ' + r[2].toLowerCase() + ' ' + r[4] + '. ' + q[2], pool.map(function (p) { return [p[2], 'Not ' + an(p[2].toLowerCase()) + ' here. ' + (q[4] === p[0] && q[1] === 'semi' ? 'A comma alone can’t join two complete sentences: that’s a comma splice.' : 'A ' + p[2].toLowerCase() + ' ' + p[4] + '.')]; })];
  }) };
  PUNC.forEach(function (p) { PUNACT.cimg[p[2]] = p[1]; PUNACT.fill[p[2]] = p[3]; });
  PUNACT.fill['Quotation marks'] = '“'; PUNACT.fill['Parentheses'] = '(';
  var PUNSKILL = { id: 'punc', num: '', name: 'Punctuation', full: 'Punctuation', color: '#a685f2', icon: '✏️' };
  function oxford() {      /* Colleen 2026-12-09: explain the Oxford comma */
    var say = 'The Oxford comma. It is the comma before and, or or, at the end of a list of three or more. We need eggs, milk, and bread. Leaving it out can change the meaning. I had lunch with my cousins, a doctor and a firefighter, sounds like your cousins are a doctor and a firefighter. With the Oxford comma, I had lunch with my cousins, a doctor, and a firefighter, it is a list of different people. Some style guides skip it, so check what your teacher wants.';
    return '<div class="card oxf">' + ico('u-comma', 'posimg') + '<div style="flex:1"><h3 class="ch">✨ The Oxford comma</h3>' + sayBtn(say, 'Read') +
      '<p>The comma before <b>and</b> or <b>or</b> at the end of a list of three or more.</p><p class="oxex">We need eggs, milk<b class="oxc">,</b> and bread.</p>' +
      '<div class="oxcmp"><div class="oxbox bad"><span class="dtag bad">Without it</span><p>I had lunch with my cousins, a doctor and a firefighter.</p><p class="small">😕 Sounds like your cousins <b>are</b> a doctor and a firefighter (it reads like an appositive, Skill 8).</p><div class="oxppl">👥 = 👩‍⚕️ + 🧑‍🚒</div></div>' +
      '<div class="oxbox good"><span class="dtag good">With it</span><p>I had lunch with my cousins, a doctor<b class="oxc">,</b> and a firefighter.</p><p class="small">✅ A list of different people: your cousins, plus a doctor, plus a firefighter.</p><div class="oxppl">👥 + 👩‍⚕️ + 🧑‍🚒</div></div></div>' +
      '<p class="small posrel">Some style guides skip it, so check what your teacher wants. Every list on this site uses it.</p></div></div>';
  }
  function puncPage() {
    var b = best('punc');
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('m-quotation-marks', 'h2img') + 'Punctuation refresher</h2><p class="lead">Every mark and what it does. The comma, semicolon, and dash are the stars of Skills 5–8.</p>' +
      '<div class="actions"><a class="btn primary" href="#puncquiz">🎯 Quiz me (10 questions)' + (b !== undefined ? ' · best ' + b + '%' : '') + '</a></div></div>' +
      oxford() + '<div class="posgrid">' + PUNC.map(function (p) {
        return '<div class="card pos">' + ico(p[1], 'posimg') + '<div><h3 class="ch">' + p[2] + '</h3>' + sayBtn((p[0] === 'caps' ? 'Capital letters ' : an(p[2]) + ' ') + p[4] + '. Example: ' + p[5], 'Read') + '<p>' + (p[0] === 'caps' ? 'Capital letters' : (/^[AEIOU]/.test(p[2]) ? 'An ' : 'A ') + p[2].toLowerCase()) + ' <b>' + p[4] + '</b>.</p><p class="small">' + esc(p[5]) + '</p>' + (p[6] ? '<p class="small posrel">📍 ' + p[6] + '</p>' : '') + '</div></div>';
      }).join('') + '</div>');
  }

  /* ---------- mix-ups: commonly confused words (Colleen's pictures, 2026-12-09) ---------- */
  var MDEF = { accept: 'to say yes to or take something', except: 'not including, other than', affect: 'to influence or change something (a verb)', effect: 'the result (a noun)', its: 'belongs to it', 'it’s': 'it is (or it has)',
    their: 'belongs to them', there: 'a place (or “there is / there are”)', 'they’re': 'they are', then: 'at that time, or next', than: 'used to compare two things', to: 'toward, or part of a verb (to eat)', too: 'also, or very / more than enough', two: 'the number 2',
    whose: 'belongs to whom', 'who’s': 'who is (or who has)', your: 'belongs to you', 'you’re': 'you are' };
  var MIX = [
    ['its', 'cw-its-vs-its-contraction', 'Its / It’s', ['its', 'it’s'], 'Try saying “it is.” If it works, use <b>it’s</b>. If not, use <b>its</b>. (Skill 6!)'],
    ['their', 'cw-their-there-theyre', 'Their / There / They’re', ['their', 'there', 'they’re'], '<b>there</b> has “here” inside it: a place. <b>their</b> has “heir” (someone who owns things). <b>they’re</b> = they are.'],
    ['your', 'cw-your-youre', 'Your / You’re', ['your', 'you’re'], 'Try saying “you are.” If it works, use <b>you’re</b>.'],
    ['to', 'cw-to-too-two', 'To / Too / Two', ['to', 'too', 'two'], '<b>too</b> has an extra o: it means “also” or “more than enough.” <b>two</b> is a number (two, twin, twelve all start with tw).'],
    ['then', 'cw-then-than', 'Then / Than', ['then', 'than'], 'th<b>A</b>n comp<b>A</b>res. th<b>E</b>n is about tim<b>E</b> (first, th<b>e</b>n, n<b>e</b>xt).'],
    ['whose', 'cw-whose-whos', 'Whose / Who’s', ['whose', 'who’s'], 'Try saying “who is.” If it works, use <b>who’s</b>.'],
    ['affect', 'cw-affect-effect', 'Affect / Effect', ['affect', 'effect'], '<b>A</b>ffect is an <b>A</b>ction (verb). <b>E</b>ffect is the <b>E</b>nd result (noun).'],
    ['accept', 'cw-accept-except', 'Accept / Except', ['accept', 'except'], '<b>EX</b>cept <b>EX</b>cludes. <b>Ac</b>cept = say yes.']
  ];
  var MIXQ = [
    ['its', 'The cat licked ___ paw.', 'its'], ['its', '___ going to rain later.', 'it’s'], ['its', 'The school changed ___ bell schedule.', 'its'], ['its', 'I think ___ time to go.', 'it’s'],
    ['their', 'The players grabbed ___ helmets.', 'their'], ['their', 'Put your backpack over ___.', 'there'], ['their', '___ going to the game tonight.', 'they’re'], ['their', '___ are three cookies left.', 'there'],
    ['your', 'Is this ___ jacket?', 'your'], ['your', '___ going to love this book.', 'you’re'], ['your', 'Don’t forget ___ lunch.', 'your'], ['your', 'Text me when ___ ready.', 'you’re'],
    ['to', 'I have ___ tests tomorrow.', 'two'], ['to', 'Can I come ___?', 'too'], ['to', 'We walked ___ the library.', 'to'], ['to', 'This soup is ___ hot to eat.', 'too'],
    ['then', 'My brother is taller ___ me.', 'than'], ['then', 'We ate dinner, and ___ we watched a movie.', 'then'], ['then', 'I would rather walk ___ ride the bus.', 'than'], ['then', 'Finish your homework, and ___ you can play.', 'then'],
    ['whose', '___ backpack is this?', 'whose'], ['whose', '___ coming to the party?', 'who’s'], ['whose', 'I know ___ turn it is.', 'whose'], ['whose', 'Tell me ___ ready to start.', 'who’s'],
    ['affect', 'The rain did not ___ our plans.', 'affect'], ['affect', 'The new rule had a big ___ on lunch.', 'effect'], ['affect', 'Lack of sleep can ___ your grades.', 'affect'], ['affect', 'What ___ did the storm have on the town?', 'effect'],
    ['accept', 'Will you ___ my apology?', 'accept'], ['accept', 'Everyone passed ___ Jordan, who was absent.', 'except'], ['accept', 'I ___ your invitation to the party.', 'accept'], ['accept', 'All the stores were open ___ the bakery.', 'except']
  ];
  var MIXG = {}; MIX.forEach(function (m) { MIXG[m[0]] = m; });
  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  var MIXACT = { id: 'mix', type: 'mc', icon: '🔀', title: 'Pick the right word', prompt: 'Which word fits the blank?', items: MIXQ.map(function (q) {
    var g = MIXG[q[0]], start = /^___/.test(q[1]), C = function (w) { return start ? cap(w) : w; };
    return [q[1], C(q[2]), '“' + C(q[2]) + '” means <b>' + MDEF[q[2]] + '</b>. ' + g[4], g[3].filter(function (w) { return w !== q[2]; }).map(function (w) { return [C(w), '“' + C(w) + '” means ' + MDEF[w] + '. ' + g[4].replace(/<\/?b>/g, '')]; }), '', { grp: q[0] }];
  }) };
  var MIXSKILL = { id: 'mixups', num: '', name: 'Mix-ups', full: 'Mix-ups', color: '#f5c537', icon: '🔀' };
  function mixPage() {
    var b = best('mixups');
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('cw-their-there-theyre', 'h2img') + 'Mix-ups: words that sound alike</h2><p class="lead">Spell-check won’t catch these, because both words are real words. Learn the trick for each one.</p>' +
      '<div class="actions"><a class="btn primary" href="#mixquiz">🎯 Quiz me (10 questions)' + (b !== undefined ? ' · best ' + b + '%' : '') + '</a></div></div>' +
      '<div class="posgrid">' + MIX.map(function (m) {
        return '<div class="card pos">' + ico(m[1], 'miximg') + '<div><h3 class="ch">' + m[2] + '</h3>' + sayBtn(m[3].map(function (w) { return w + ' means ' + MDEF[w] + '.'; }).join(' ') + ' Trick: ' + plain(m[4]), 'Read') +
          '<ul class="small mixdefs">' + m[3].map(function (w) { return '<li><b>' + w + '</b> = ' + esc(MDEF[w]) + '</li>'; }).join('') + '</ul><p class="small posrel">💡 ' + m[4] + '</p></div></div>';
      }).join('') + '</div>');
  }

  /* ---------- more grammar rules (Colleen's pictures, 2026-12-09) ---------- */
  var MORE = [
    ['sva', 'gr-subject-verb-agreement', 'Subject-verb agreement', 'The verb matches the subject. One → <b>runs, is, has</b>. More than one → <b>run, are, have</b>. Skip the words in between to find the real subject.', 'The box of crayons are on the desk.', 'The box of crayons is on the desk.', 'Like pronoun agreement in Skill 6: “Each of the players <b>has</b>…”'],
    ['tense', 'gr-verb-tenses', 'Verb tenses', 'Past, present, future. Stay in the same tense unless the time really changes.', 'Yesterday I go to the store and bought milk.', 'Yesterday I went to the store and bought milk.', ''],
    ['irreg', 'gr-irregular-verbs', 'Irregular verbs', 'Most verbs add <b>-ed</b> for the past. Irregular verbs change their own way: go → went, see → saw, do → did, bring → brought, eat → ate, run → ran.', 'I bringed my lunch.', 'I brought my lunch.', ''],
    ['plural', 'gr-singular-plural-nouns', 'Singular & plural nouns', 'Singular = one. Plural = more than one. Most add <b>-s</b> or <b>-es</b>; some change: child → children, mouse → mice, person → people.', 'Three childs played outside.', 'Three children played outside.', ''],
    ['dneg', 'gr-double-negatives', 'Double negatives', 'Use only <b>one</b> negative word (not, no, never, nothing, nobody, can’t, don’t) for one idea.', 'I don’t have no homework.', 'I don’t have any homework.', ''],
    ['mod', 'gr-modifiers', 'Modifiers', 'A modifier describes. Adjectives describe nouns (a <b>careful</b> driver); adverbs describe verbs (drive <b>carefully</b>). Don’t double up: not “more smaller.”', 'Drive careful on icy roads.', 'Drive carefully on icy roads.', 'Parts of speech: adjective vs. adverb.'],
    ['misp', 'gr-misplaced-modifier', 'Misplaced modifiers', 'Put describing words <b>right next to</b> the word they describe, or the sentence can say something silly.', 'She served sandwiches to the children on paper plates.', 'She served sandwiches on paper plates to the children.', 'Like an appositive (Skill 8), it belongs right beside its noun.'],
    ['para', 'gr-parallel-structure', 'Parallel structure', 'Items in a list or a pair should be in the <b>same form</b>.', 'I like to swim, biking, and to run.', 'I like to swim, to bike, and to run.', '']
  ];
  var MOREG = {}; MORE.forEach(function (m) { MOREG[m[0]] = m; });
  function G(g, r, why, w) { return ['Which sentence is correct?', r, why, w, '', { grp: g }]; }
  var MOREQ = [
    G('dneg', 'I don’t have any homework tonight.', 'Only one negative (“don’t”).', [['I don’t have no homework tonight.', '“Don’t” and “no” are two negatives.'], ['I don’t have none homework tonight.', '“Don’t” and “none” are two negatives.']]),
    G('dneg', 'Nobody ever tells me anything.', 'Only one negative (“Nobody”).', [['Nobody never tells me nothing.', 'Three negatives: nobody, never, nothing.'], ['Nobody ever tells me nothing.', '“Nobody” and “nothing” are two negatives.']]),
    G('dneg', 'She can’t find her phone anywhere.', 'Only one negative (“can’t”).', [['She can’t find her phone nowhere.', '“Can’t” and “nowhere” are two negatives.'], ['She can’t not find her phone anywhere.', '“Can’t” and “not” cancel each other out.']]),
    G('dneg', 'We didn’t see anyone at the park.', 'Only one negative (“didn’t”).', [['We didn’t see nobody at the park.', '“Didn’t” and “nobody” are two negatives.'], ['We didn’t not see anyone at the park.', '“Didn’t” and “not” cancel each other out.']]),
    G('irreg', 'Yesterday I brought my lunch.', '“Bring” is irregular: bring → <b>brought</b>.', [['Yesterday I bringed my lunch.', '“Bring” doesn’t take -ed.'], ['Yesterday I brung my lunch.', '“Brung” isn’t a word. The past of bring is brought.']]),
    G('irreg', 'We ran two miles in gym.', '“Run” is irregular: run → <b>ran</b>.', [['We runned two miles in gym.', '“Run” doesn’t take -ed.'], ['We ranned two miles in gym.', '“Ran” is already past; don’t add -ed.']]),
    G('irreg', 'She has eaten all the cookies.', 'After “has,” use <b>eaten</b>.', [['She has ate all the cookies.', 'After “has,” you need “eaten,” not “ate.”'], ['She has eated all the cookies.', '“Eat” doesn’t take -ed.']]),
    G('irreg', 'I saw that movie last week.', '“See” is irregular: see → <b>saw</b>.', [['I seen that movie last week.', '“Seen” needs a helper: I have seen. Alone, use “saw.”'], ['I seed that movie last week.', '“See” doesn’t take -d.']]),
    G('mod', 'She sang beautifully at the concert.', '“Beautifully” is an adverb: it describes HOW she sang.', [['She sang beautiful at the concert.', '“Beautiful” describes a noun. To describe “sang,” use the adverb “beautifully.”'], ['She sang beautifuller at the concert.', '“Beautifuller” isn’t a word.']]),
    G('mod', 'This is the best pizza in town.', '“Best” is already the top. No “most” needed.', [['This is the most best pizza in town.', 'Don’t double up: “best” already means “most good.”'], ['This is the goodest pizza in town.', '“Good” is irregular: good, better, best.']]),
    G('mod', 'My dog is smaller than yours.', 'Comparing two things: <b>smaller</b>.', [['My dog is more smaller than yours.', 'Don’t double up: “smaller” already means “more small.”'], ['My dog is smallest than yours.', '“Smallest” is for three or more. Two dogs → smaller.']]),
    G('mod', 'Drive carefully on icy roads.', '“Carefully” is an adverb: it describes HOW to drive.', [['Drive careful on icy roads.', 'To describe the verb “drive,” use the adverb “carefully.”'], ['Drive more careful on icy roads.', 'You need the adverb “carefully.”']]),
    G('misp', 'We bought a cake with chocolate frosting for my sister.', '“With chocolate frosting” sits right next to <b>cake</b>.', [['We bought a cake for my sister with chocolate frosting.', 'Now it sounds like your sister is covered in frosting!']]),
    G('misp', 'Running to the bus, I dropped my phone.', 'The person running is “I,” right after the comma.', [['Running to the bus, my phone fell out of my pocket.', 'This says the phone was running to the bus!']]),
    G('misp', 'Wearing my new boots, I walked through the snow.', '“Wearing my new boots” describes <b>I</b>, right next to it.', [['Wearing my new boots, the snow was deep.', 'This says the snow was wearing your boots!']]),
    G('misp', 'She served sandwiches on paper plates to the children.', '“On paper plates” sits right next to <b>sandwiches</b>.', [['She served sandwiches to the children on paper plates.', 'Now it sounds like the children are sitting on paper plates!']]),
    G('para', 'I like to swim, to bike, and to run.', 'All three match: to swim, to bike, to run.', [['I like to swim, biking, and to run.', '“Biking” doesn’t match “to swim” and “to run.”'], ['I like swimming, to bike, and running.', '“To bike” doesn’t match “swimming” and “running.”']]),
    G('para', 'Our coach told us to stretch, drink water, and rest.', 'All three match: stretch, drink, rest.', [['Our coach told us to stretch, drinking water, and rest.', '“Drinking” doesn’t match “stretch” and “rest.”'], ['Our coach told us to stretch, drink water, and resting.', '“Resting” doesn’t match “stretch” and “drink.”']]),
    G('para', 'She is smart, funny, and kind.', 'All three are adjectives.', [['She is smart, funny, and has kindness.', '“Has kindness” doesn’t match the adjectives “smart” and “funny.”'], ['She is smart, funny, and a kind person.', '“A kind person” doesn’t match the adjectives.']]),
    G('para', 'Reading books is more fun than watching TV.', 'Both match: reading, watching.', [['Reading books is more fun than to watch TV.', '“To watch” doesn’t match “reading.”'], ['To read books is more fun than watching TV.', '“To read” doesn’t match “watching.”']]),
    G('plural', 'Three children played on the swings.', 'Child → <b>children</b>.', [['Three childs played on the swings.', '“Child” changes: children.'], ['Three childrens played on the swings.', '“Children” is already plural; no -s.']]),
    G('plural', 'We saw two mice in the garage.', 'Mouse → <b>mice</b>.', [['We saw two mouses in the garage.', '“Mouse” changes: mice.'], ['We saw two mices in the garage.', '“Mice” is already plural; no -s.']]),
    G('plural', 'Many people came to the game.', 'Person → <b>people</b>.', [['Many peoples came to the game.', '“People” is already plural.'], ['Many person came to the game.', '“Many” needs a plural: people.']]),
    G('plural', 'I need two boxes for my books.', 'Words ending in x add <b>-es</b>: boxes.', [['I need two boxs for my books.', 'Words ending in x add -es.'], ['I need two boxies for my books.', 'Just add -es: boxes.']]),
    G('sva', 'She runs every morning.', 'One person (she) → <b>runs</b>.', [['She run every morning.', 'One person needs “runs.”'], ['She running every morning.', '“Running” needs a helper like “is.”']]),
    G('sva', 'The box of crayons is on the desk.', 'The subject is <b>box</b> (one), not crayons → is.', [['The box of crayons are on the desk.', 'Skip “of crayons”: the box is on the desk.'], ['The box of crayons be on the desk.', '“Be” doesn’t work here; use “is.”']]),
    G('sva', 'My friends are coming over.', 'More than one friend → <b>are</b>.', [['My friends is coming over.', '“Friends” is plural → are.'], ['My friends am coming over.', '“Am” only goes with “I.”']]),
    G('sva', 'Each of the players has a jersey.', '“Each” means one → <b>has</b>.', [['Each of the players have a jersey.', 'The subject is “Each” (one), not “players.”'], ['Each of the players having a jersey.', '“Having” needs a helper verb; use “has.”']]),
    G('tense', 'Yesterday I went to the store and bought milk.', 'Both verbs are past: went, bought.', [['Yesterday I go to the store and bought milk.', '“Yesterday” is past: went, not go.'], ['Yesterday I went to the store and buy milk.', 'Stay in the past: bought.']]),
    G('tense', 'Tomorrow we will visit my grandma.', '“Tomorrow” is future → <b>will visit</b>.', [['Tomorrow we visited my grandma.', '“Visited” is past, but tomorrow hasn’t happened.'], ['Tomorrow we visiting my grandma.', '“Visiting” needs a helper: we are visiting / we will visit.']]),
    G('tense', 'Last summer, we swam in the lake every day.', '“Last summer” is past → <b>swam</b>.', [['Last summer, we swim in the lake every day.', '“Swim” is present, but last summer is past.'], ['Last summer, we will swim in the lake every day.', '“Will swim” is future, but last summer is past.']]),
    G('tense', 'When the bell rang, everyone left.', 'Both verbs are past: rang, left.', [['When the bell rings, everyone left.', 'Don’t switch tenses: rang … left.'], ['When the bell rang, everyone leaves.', 'Don’t switch tenses: rang … left.']])
  ];
  var MOREACT = { id: 'more', type: 'mc', icon: '📏', title: 'Which sentence is correct?', prompt: 'Pick the sentence with no mistake.', items: MOREQ };
  var MORESKILL = { id: 'more', num: '', name: 'More grammar', full: 'More grammar rules', color: '#3ecf8e', icon: '📏' };
  function morePage() {
    var b = best('more');
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('gr-parallel-structure', 'h2img') + 'More grammar rules</h2><p class="lead">Eight everyday rules that show up in all your writing, not just Skills 5–8.</p>' +
      '<div class="actions"><a class="btn primary" href="#morequiz">🎯 Quiz me (10 questions)' + (b !== undefined ? ' · best ' + b + '%' : '') + '</a></div></div>' +
      '<div class="posgrid">' + MORE.map(function (m) {
        return '<div class="card pos">' + ico(m[1], 'miximg') + '<div><h3 class="ch">' + m[2] + '</h3>' + sayBtn(m[2] + '. ' + plain(m[3]) + ' Wrong: ' + m[4] + ' Right: ' + m[5], 'Read') + '<p class="small">' + m[3] + '</p>' +
          '<p class="small"><span class="dtag bad">✗</span> ' + esc(m[4]) + '<br><span class="dtag good">✓</span> ' + esc(m[5]) + '</p>' + (m[6] ? '<p class="small posrel">📍 ' + m[6] + '</p>' : '') + '</div></div>';
      }).join('') + '</div>');
  }

  /* ---------- progress, mastery, daily practice, challenge, achievements (Colleen's nav icons, 2026-12-09) ---------- */
  var MASTER = 90;
  function stats() { return store.stats || (store.stats = { rounds: 0, qs: 0, right: 0 }); }
  function today(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dailyDone(day) { return (store.daily || {})[day || today()] !== undefined; }
  function streak() {
    var n = 0, d = new Date(); if (!dailyDone()) d.setDate(d.getDate() - 1);
    while (dailyDone(today(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function mastered(key) { var b = best(key); return b !== undefined && b >= MASTER; }
  function masteryBadge(key) { return mastered(key) ? ico('nv-mastery', 'mbadge') : ''; }
  var QUIZZES = [['pos', 'Parts of speech', '#posquiz'], ['punc', 'Punctuation', '#puncquiz'], ['mixups', 'Mix-ups', '#mixquiz'], ['more', 'More grammar rules', '#morequiz'], ['rw', 'Reading and writing words', '#rwquiz'], ['fig', 'Figurative language', '#figquiz'], ['build', 'Build a paragraph', '#build'], ['proof', 'Proofread it', '#proof']];
  var HARD = ['trans:punct', 'pron:fix', 'sent:clauses', 'sent:type', 'sent:comma', 'sent:combine', 'sent:runon', 'appo:ess', 'appo:commas', 'appo:dashes'];
  function challengeQs() {
    var pool = [];
    HARD.forEach(function (k) { var p = k.split(':'), s = skill(p[0]); if (!skillOpen(s)) return; var a = act(s, p[1]); its(s, a).forEach(function (it) { pool.push(q(s, a, it)); }); });
    var picked = [], seen = {};
    shuffle(pool).forEach(function (x) { var k = x.act.id; if (picked.length < 15 && (seen[k] || 0) < 2) { picked.push(x); seen[k] = (seen[k] || 0) + 1; } });
    return picked;
  }
  function dailyQs() {      /* half from the trickiest traps, half from the activities with the lowest scores */
    var out = [], used = [];
    function addQ(x) { if (x && used.indexOf(x.item) < 0) { used.push(x.item); out.push(x); } }
    trickiest(3).forEach(function (id) { shuffle(trapPool(id)).slice(0, 2).forEach(addQ); });
    var acts = []; openSkills().forEach(function (s) { s.acts.forEach(function (a) { if (a.noMix) return; var b = best(s.id + ':' + a.id); acts.push({ s: s, a: a, b: b === undefined ? 50 : b, r: Math.random() }); }); });
    acts.sort(function (x, y) { return x.b - y.b || x.r - y.r; });
    for (var k = 0; acts.length && out.length < 10 && k < 40; k++) { var A = acts[k % acts.length]; addQ(rq(A.s, A.a)); }
    out = shuffle(out).slice(0, 8);      /* plus one sentence to type and one Proofread it paragraph */
    var W = []; openSkills().forEach(function (s) { s.acts.forEach(function (a) { if (/^w/.test(a.type)) W.push({ s: s, a: a, b: best(s.id + ':' + a.id) === undefined ? 50 : best(s.id + ':' + a.id), r: Math.random() }); }); });
    W.sort(function (x, y) { return x.b - y.b || x.r - y.r; });
    var w0 = W.length ? rq(W[0].s, W[0].a) : null, p0 = rq(PROOFSKILL, PROOFACT); if (w0) out.push(w0); if (p0) out.push(p0);
    return out;
  }
  var BADGES = [
    ['first', 'ac-completed', 'First steps', 'Finish your first round.', function (S) { return S.rounds >= 1; }],
    ['ten', 'ac-awesome-work', 'Ten rounds', 'Finish 10 rounds of anything.', function (S) { return S.rounds >= 10; }],
    ['q100', 'ac-milestone', '100 questions', 'Answer 100 questions.', function (S) { return S.qs >= 100; }],
    ['q500', 'ac-level-up', '500 questions', 'Answer 500 questions.', function (S) { return S.qs >= 500; }],
    ['perfect', 'ac-perfect-score', 'Perfect!', 'Get 100% on any round.', function (S) { return S.perfect; }],
    ['master1', 'ac-skill-mastered', 'Mastered!', 'Score 90% or more on any activity.', function () { return GR.skills.some(function (s) { return s.acts.some(function (a) { return mastered(s.id + ':' + a.id); }); }); }],
    ['skill', 'ac-certificate', 'Skill master', 'Master every activity in one skill.', function () { return GR.skills.some(function (s) { return s.acts.every(function (a) { return mastered(s.id + ':' + a.id); }); }); }],
    ['test', 'nv-mixed-review', 'Test ready', 'Score 90% or more on the Skills 5–8 Test Practice or practice test.', function () { return mastered('mix:all') || mastered('testmode'); }],
    ['trap', 'pg-traps', 'Trap buster', 'Score 90% or more practicing one trap.', function () { return Object.keys(store).some(function (k) { return /^trap:/.test(k) && store[k] >= MASTER; }); }],
    ['day3', 'ac-streak', '3-day streak', 'Do your daily practice 3 days in a row.', function (S) { return (S.bestStreak || 0) >= 3; }],
    ['day7', 'ac-streak', '7-day streak', 'Do your daily practice 7 days in a row.', function (S) { return (S.bestStreak || 0) >= 7; }],
    ['chal', 'nv-challenge', 'Challenge accepted', 'Finish a Challenge round.', function () { return best('challenge') !== undefined; }],
    ['chal90', 'nv-challenge', 'Mountain top', 'Score 90% or more on a Challenge round.', function () { return mastered('challenge'); }],
    ['clean', 'nv-try-again', 'Clean slate', 'Fix every question on your Review my mistakes list (after it reached 10).', function (S) { return S.clean; }],
    ['eagle', 'ed-proofread', 'Eagle eye', 'Score 100% on a Proofread it round.', function () { return best('proof') === 100; }],
    ['typist', 'ed-insert', 'Wordsmith', 'Score 90% or more on all four Type it yourself activities (Skills 5–8).', function () { return ['trans:write', 'pron:wfix', 'sent:wsub', 'appo:wapp'].every(function (k) { return (best(k) || 0) >= 90; }); }],
    ['builder', 'wr-paragraph-structure', 'Master builder', 'Score 100% on a Build a paragraph round.', function () { return best('build') === 100; }],
    ['wordsmith', 'fg-metaphor', 'Wordsmith', 'Score 90% or more on the Figurative language quiz.', function () { return mastered('fig'); }],
    ['tools', 'nv-review', 'Toolbox explorer', 'Finish every Toolbox quiz.', function () { return QUIZZES.every(function (z) { return best(z[0]) !== undefined; }); }]
  ];
  function earned() { var S = stats(); return BADGES.filter(function (b) { try { return b[4](S); } catch (e) { return false; } }).map(function (b) { return b[0]; }); }
  function badgesPage() {
    var got = earned();
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('nv-achievements', 'h2img') + 'Achievements</h2><p class="lead">You have <b>' + got.length + ' of ' + BADGES.length + '</b> badges. Keep practicing to earn the rest!</p></div>' +
      '<div class="tools">' + BADGES.map(function (b) { var on = got.indexOf(b[0]) >= 0; return '<div class="tool badge' + (on ? ' on' : '') + '">' + ico(b[1], 'toolimg') + '<b>' + (on ? '🏆 ' : '🔒 ') + esc(b[2]) + '</b><span>' + esc(b[3]) + '</span></div>'; }).join('') + '</div>');
  }
  function bar(key, label, href) {
    var b = best(key);
    return '<a class="prow" href="' + href + '"><span class="pl">' + label + '</span><span class="pbar"><i style="width:' + (b || 0) + '%"></i></span><span class="pv">' + (b === undefined ? '—' : b + '%') + '</span>' + (mastered(key) ? ico('nv-mastery', 'mbadge') : '<span class="mbadge"></span>') + '</a>';
  }
  function certPage(id) {      /* printable certificate for a mastered skill */
    var s = skill(id); if (!s || !s.acts.every(function (a) { return mastered(s.id + ':' + a.id); })) return progressPage();
    page(['#progress', 'My progress'], '<div class="card noprint"><p>Type your name, then print or save it as a PDF.</p><input id="cname" class="cname" placeholder="Your name" value="' + esc(store.cname || '') + '"> <button class="btn primary" id="cprint">🖨️ Print</button></div>' +
      '<div class="cert">' + ico('ac-certificate', 'certimg') + '<div class="ct1">Certificate of Mastery</div><div class="ct2">This certifies that</div><div class="ctn" id="ctn">' + esc(store.cname || 'Your name') + '</div><div class="ct2">has mastered</div><div class="ct3">Skill ' + s.num + ': ' + esc(s.full || s.name) + '</div><div class="ct2">English 3 Grammar Practice · ' + new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + '</div>' + ico('ac-skill-mastered', 'certseal') + '</div>');
    var inp = document.getElementById('cname');
    inp.oninput = function () { store.cname = inp.value; save(); document.getElementById('ctn').textContent = inp.value || 'Your name'; };
    document.getElementById('cprint').onclick = function () { window.print(); };
  }
  function reportPage() {      /* printable progress report for the teacher (2026-12-09) */
    var S = stats(), acc = S.qs ? Math.round(100 * S.right / S.qs) : 0, nAct = 0, nM = 0;
    GR.skills.forEach(function (s) { s.acts.forEach(function (a) { nAct++; if (mastered(s.id + ':' + a.id)) nM++; }); });
    function cell(k) { var b = best(k); return b === undefined ? '<td class="rpn">not yet</td>' : '<td>' + b + '%' + (b >= MASTER ? ' ★' : '') + '</td>'; }
    var rows = GR.skills.map(function (s) {
      return '<tr class="rpsk"><th colspan="2">Skill ' + s.num + ': ' + esc(s.name) + '</th></tr>' + s.acts.map(function (a) { return '<tr><td>' + esc(a.title) + '</td>' + cell(s.id + ':' + a.id) + '</tr>'; }).join('') + '<tr><td><i>Mixed practice</i></td>' + cell('mix:' + s.id) + '</tr>';
    }).join('') + '<tr class="rpsk"><th colspan="2">Tests and Toolbox</th></tr>' + [['mix:all', 'Skills 5–8 Test Practice'], ['testmode', 'Practice test (no hints)'], ['challenge', 'Challenge round'], ['writing', 'Writing workout']].concat(QUIZZES.map(function (z) { return [z[0], z[1]]; })).map(function (z) { return '<tr><td>' + z[1] + '</td>' + cell(z[0]) + '</tr>'; }).join('');
    page(['#progress', 'My progress'], '<div class="card noprint"><h2>' + ico('nv-progress', 'h2img') + 'Progress report</h2><p class="lead">Type your name, then print it or save it as a PDF to show your teacher.</p><input id="rpname" class="cname" placeholder="Your name" value="' + esc(store.cname || '') + '"> <button class="btn primary" id="rpprint">🖨️ Print</button></div>' +
      '<div class="rsheet rpt"><div class="rshead">English 3 Grammar Practice · Progress Report</div><div class="rpmeta"><b id="rpn">' + esc(store.cname || 'Name: ____________') + '</b> · ' + new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + '</div>' +
      '<div class="rpstats"><div><b>' + S.rounds + '</b>rounds</div><div><b>' + S.qs + '</b>questions</div><div><b>' + acc + '%</b>right on the first try</div><div><b>' + nM + ' / ' + nAct + '</b>activities mastered</div><div><b>' + (S.bestStreak || 0) + '</b>best daily streak</div><div><b>' + earned().length + ' / ' + BADGES.length + '</b>badges</div></div>' +
      '<table class="rptab"><tr><th>Activity</th><th>Best score</th></tr>' + rows + '</table><p class="rpfoot">★ = mastered (best score 90% or more). Scores are the student’s best first-try score on each activity. Saved on this device only.</p></div>');
    var inp = document.getElementById('rpname');
    inp.oninput = function () { store.cname = inp.value; save(); document.getElementById('rpn').textContent = inp.value || 'Name: ____________'; };
    document.getElementById('rpprint').onclick = function () { window.print(); };
  }
  function progressPage() {
    var S = stats(), acc = S.qs ? Math.round(100 * S.right / S.qs) : 0, nAct = 0, nM = 0;
    GR.skills.forEach(function (s) { s.acts.forEach(function (a) { nAct++; if (mastered(s.id + ':' + a.id)) nM++; }); });
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('nv-progress', 'h2img') + 'My progress</h2>' +
      '<div class="pstats"><div><b>' + S.rounds + '</b>rounds</div><div><b>' + S.qs + '</b>questions</div><div><b>' + acc + '%</b>right on the first try</div><div><b>' + nM + ' / ' + nAct + '</b>activities mastered</div><div><b>' + streak() + '</b>day streak</div></div>' +
      '<p class="small">' + ico('nv-mastery', 'mbadge') + ' = mastered (best score 90% or more). Bars show your best score. Tap any row to practice it.</p><div class="actions"><a class="btn primary" href="#report">🖨️ Printable progress report for my teacher</a></div></div>' +
      GR.skills.map(function (s) {
        var all = s.acts.every(function (a) { return mastered(s.id + ':' + a.id); });
        return '<div class="card"><h3 class="ch">' + s.icon + ' Skill ' + s.num + ': ' + esc(s.name) + '</h3>' + (all ? '<a class="btn small certbtn" href="#cert/' + s.id + '">' + ico('ac-certificate', 'btnimg') + 'Get my certificate</a>' : '<p class="small">Master every activity below to earn a certificate.</p>') + s.acts.map(function (a) { return bar(s.id + ':' + a.id, esc(a.title), '#a/' + s.id + '/' + a.id); }).join('') + bar('mix:' + s.id, '🎲 Mixed practice', '#mix/' + s.id) + '</div>';
      }).join('') +
      '<div class="card"><h3 class="ch">🧰 Tests and quizzes</h3>' + bar('mix:all', 'Skills 5–8 Test Practice', '#mix') + bar('testmode', 'Practice test (no hints)', '#test') + bar('challenge', 'Challenge round', '#challenge') + QUIZZES.map(function (z) { return bar(z[0], z[1], z[2]); }).join('') + '</div>');
  }
  function navRow() {
    var st = streak(), done = dailyDone(), got = earned().length, nb = bankList().length;
    var T = [['#daily', 'nv-daily-practice', 'Daily practice', done ? '✅ Done today · ' + st + '-day streak' : '10 questions · ' + (st ? st + '-day streak' : 'start a streak')],
      ['#challenge', 'nv-challenge', 'Challenge', '15 harder questions, no second tries'],
      ['#review', 'nv-review', 'Review my mistakes', nb ? nb + ' saved · they leave when you get them right' : 'Missed questions wait here'],
      ['#progress', 'nv-progress', 'My progress', 'Best scores and mastery'],
      ['#badges', 'nv-achievements', 'Achievements', got + ' of ' + BADGES.length + ' badges']];
    return '<div class="tools navrow">' + T.map(function (t) { return '<a class="tool' + (t[0] === '#daily' && !done ? ' hot' : '') + '" href="' + t[0] + '">' + ico(t[1], 'toolimg') + '<b>' + t[2] + '</b><span>' + t[3] + '</span></a>'; }).join('') + '</div>';
  }
  function recordRound(opt, right, total, before) {      /* counters, daily streak, and badges earned by this round */
    var S = stats();
    S.rounds++; S.qs += total; S.right += right; if (total && right === total) S.perfect = true;
    if (opt.daily) { store.daily = store.daily || {}; if (store.daily[today()] === undefined || store.daily[today()] < Math.round(100 * right / total)) store.daily[today()] = Math.round(100 * right / total); }
    S.bestStreak = Math.max(S.bestStreak || 0, streak());
    if ((S.bankMax || 0) >= 10 && !Object.keys(bank()).length) S.clean = true;
    save();
    return earned().filter(function (b) { return before.indexOf(b) < 0; });
  }

  /* ---------- test strategies (Colleen's strategy art, 2026-12-09) ---------- */
  var STRAT = {
    both: ['sg-test-both-choices', 'Test both choices', 'Put each choice into the sentence and read it. Which one sounds right AND means what the writer wants?'],
    meaning: ['sg-check-the-meaning', 'Check the meaning', 'Say the sentence in your own words. Does it still make sense with your answer?'],
    elim: ['sg-eliminate-wrong-answers', 'Eliminate wrong answers', 'Cross out the choices that can’t be right first, then pick from what’s left.'],
    subject: ['sg-find-the-subject', 'Find the subject', 'Who or what is the sentence about? The pronoun and the verb must match it.'],
    verb: ['sg-find-the-verb', 'Find the verb', 'What is the subject doing or being? Every clause needs a subject AND a verb.'],
    clues: ['sg-look-for-clues', 'Look for clues', 'Marker words (because, when, if), transitions (however), commas, and nouns nearby are clues.'],
    aloud: ['sg-read-aloud', 'Read it aloud', 'Tap 🔊 or whisper it. Your ear catches mistakes your eyes miss, and pauses often mean commas.'],
    slow: ['sg-slow-down', 'Slow down', 'Read every word. Little words like or, nor, each, and one change the answer.'],
    apart: ['sg-break-it-apart', 'Break it apart', 'Split a long sentence into its parts (clauses), like splitting a word into prefix, root, and suffix.'],
    rule: ['sg-trust-the-rule', 'Trust the rule', 'Use the rule you learned, even if another answer “sounds” fine.']
  };
  var STRATFOR = { 'appo:wdash': ['rule'], 'pron:wfix': ['subject', 'slow'], 'sent:wsub': ['rule', 'apart'], 'appo:wapp': ['rule'], 'trans:write': ['rule', 'meaning'], 'trans:pick': ['both', 'meaning'], 'trans:types': ['meaning', 'clues'], 'trans:punct': ['rule', 'apart'], 'pron:find': ['clues', 'subject'], 'pron:agree': ['subject', 'slow'], 'pron:fix': ['subject', 'rule'], 'pron:read': ['clues', 'slow'],
    'sent:clauses': ['verb', 'clues'], 'sent:type': ['apart', 'verb'], 'sent:conj': ['clues', 'apart'], 'sent:comma': ['rule', 'apart'], 'sent:combine': ['meaning', 'both'], 'sent:runon': ['verb', 'apart'], 'sent:kind': ['rule', 'clues'],
    'appo:appfind': ['clues', 'meaning'], 'appo:appnoun': ['clues', 'subject'], 'appo:ess': ['meaning', 'rule'], 'appo:commas': ['aloud', 'rule'], 'appo:dashes': ['aloud', 'rule'],
    'pos:pos': ['meaning', 'elim'], 'punc:punc': ['aloud', 'clues'], 'mixups:mix': ['both', 'rule'], 'more:more': ['subject', 'slow'], 'rw:rw': ['clues', 'elim'], 'fig:fig': ['clues', 'elim'], 'rw:build': ['clues', 'apart'], 'proof:proof': ['slow', 'aloud'] };
  function stratFor(Q) { var k = STRATFOR[Q.skill.id + ':' + Q.act.id] || ['elim']; return k[Math.floor(Math.random() * k.length)]; }
  function stratChip(id) { var t = STRAT[id]; return '<div class="strat">' + ico(t[0], 'stimgsm') + '<span><b>Strategy: ' + t[1] + '</b><br>' + t[2] + '</span></div>'; }
  function stratPage() {
    var uses = {};
    GR.skills.forEach(function (s) { s.acts.forEach(function (a) { (STRATFOR[s.id + ':' + a.id] || []).forEach(function (k) { (uses[k] = uses[k] || []).push('<a href="#a/' + s.id + '/' + a.id + '">' + esc(a.title) + '</a>'); }); }); });
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('sg-trust-the-rule', 'h2img') + 'Test strategies</h2><p class="lead">Smart moves for any grammar question. When you miss one, the “Try again” box will suggest the strategy that fits.</p></div>' +
      '<div class="posgrid">' + Object.keys(STRAT).map(function (k) { var t = STRAT[k];
        return '<div class="card pos">' + ico(t[0], 'miximg') + '<div><h3 class="ch">' + t[1] + '</h3>' + sayBtn(t[1] + '. ' + t[2], 'Read') + '<p class="small">' + esc(t[2]) + '</p>' + (uses[k] ? '<p class="small posrel">Try it on: ' + uses[k].join(', ') + '</p>' : '') + '</div></div>';
      }).join('') + '</div>');
  }

  /* ---------- reading and writing words (Colleen's ELA + writing art, 2026-12-09) ---------- */
  var RW = [
    ['read', 'main', 'rd-main-idea', 'Main idea', 'The most important point of a paragraph or text: what it is mostly about.', 'A paragraph about otters cracking shells with rocks → main idea: <b>sea otters use tools</b>.'],
    ['read', 'topic', 'rd-topic-sentence', 'Topic sentence', 'The sentence that states the main idea of a paragraph. It is often the first sentence.', '<b>Sea otters are clever tool users.</b> They crack shells open with rocks…'],
    ['read', 'details', 'rd-supporting-details', 'Supporting details', 'Facts, examples, and explanations that back up the main idea.', 'Sea otters are clever tool users. <b>They crack shells open with rocks.</b>'],
    ['read', 'purpose', 'rd-authors-purpose', 'Author’s purpose', 'Why the writer wrote it: to <b>inform</b> (teach), <b>persuade</b> (convince), or <b>entertain</b> (amuse).', 'A bus sign-up guide informs. An ad persuades. A funny story entertains.'],
    ['read', 'tone', 'rd-tone', 'Tone', 'The writer’s attitude toward the topic: excited, annoyed, serious, funny, worried…', '“Oh great, another rainy Saturday.” → the tone is <b>annoyed</b> (sarcastic).'],
    ['read', 'infer', 'rd-inference', 'Inference', 'A smart guess you make from clues in the text plus what you already know.', 'Maya grabbed her umbrella and frowned at the dark sky. → You can infer <b>it’s about to rain</b>.'],
    ['read', 'context', 'rd-context-clues', 'Context clues', 'Hints in the nearby words that help you figure out a word you don’t know.', 'The puppy was so <b>lethargic</b> that it slept all day and wouldn’t lift its head for a treat. → lethargic = <b>very tired</b>.'],
    ['read', 'evidence', 'rd-evidence', 'Evidence', 'Facts, numbers, examples, or quotes from a text that prove a point.', '“In a survey of 200 students, 3 out of 4 said they throw away food because lunch is too short.”'],
    ['read', 'reasoning', 'rd-reasoning', 'Reasoning', 'Your explanation of HOW the evidence proves your point. It connects the evidence to the claim.', '“<b>This shows</b> students aren’t slow eaters; the schedule just doesn’t give them enough time.”'],
    ['read', 'conclusion', 'rd-conclusion', 'Conclusion', 'The ending that wraps up the main idea and leaves the reader with something to think about.', '“A longer lunch is a small change that would make every afternoon better.”'],
    ['write', 'claim', 'wr-claim', 'Claim', 'A statement of your opinion or position that someone could disagree with. You have to prove it.', '“Every student should learn to cook.”'],
    ['write', 'thesis', 'wr-thesis-statement', 'Thesis statement', 'One clear sentence, usually at the end of the introduction, that tells the main point of the WHOLE essay.', '“Our school should make lunch 40 minutes long instead of 25.”'],
    ['write', 'hook', 'wr-hook', 'Hook', 'The first sentence or two that grab the reader’s attention: a question, a surprising fact, or a little story.', '“Imagine waiting fifteen minutes in the lunch line and having ten minutes left to eat.”'],
    ['write', 'intro', 'wr-introduction', 'Introduction', 'The first paragraph: a <b>hook</b>, a little background, then the <b>thesis</b>.', 'Hook → why the topic matters → thesis.'],
    ['write', 'para', 'wr-paragraph-structure', 'Paragraph structure', 'Topic sentence → supporting details → explanation → closing sentence.', 'Like a sandwich: the topic and closing sentences are the bread; the details and explanation are the filling.'],
    ['write', 'elab', 'wr-elaboration', 'Elaboration', 'Adding more detail, examples, or explanation so your idea is fully developed.', '“Recess helps kids.” → “<b>During recess, kids run, laugh, and come back ready to focus.</b>”'],
    ['write', 'trans', 'wr-transitions', 'Transitions', 'Signal words that connect ideas: first, next, however, as a result, for example. (Skill 5!)', '“The bus was late. <b>As a result,</b> I missed first period.”'],
    ['write', 'counter', 'wr-counterclaim', 'Counterclaim', 'The other side: what someone who disagrees with you would say.', '“Some people argue that a longer lunch would cut into class time.”'],
    ['write', 'rebut', 'wr-rebuttal', 'Rebuttal', 'Your answer to the counterclaim: why it is not strong enough or not correct.', '“<b>However,</b> students who eat a full meal pay better attention, so the time isn’t wasted.”'],
    ['write', 'revise', 'wr-revision', 'Revision', 'Rereading and improving your writing: moving, adding, cutting, or rewording ideas so they are clear and strong. (Editing fixes spelling and punctuation.)', 'Moving your best example to the front and cutting an off-topic sentence.']
  ];
  var RWBY = {}; RW.forEach(function (r) { RWBY[r[1]] = r; });
  function rwWhy(id) { var r = RWBY[id]; return 'A <b>' + r[3].toLowerCase() + '</b> is ' + r[4].charAt(0).toLowerCase() + r[4].slice(1); }
  var ESSAY = [['hook', 'Imagine waiting fifteen minutes in the lunch line and then having ten minutes left to eat.'], ['thesis', 'Our school should make lunch 40 minutes long instead of 25.'],
    ['evidence', 'In a survey of 200 students at our school, 3 out of 4 said they throw away food because they run out of time.'], ['reasoning', 'This shows that students are not slow eaters; the schedule simply does not give them enough time.'],
    ['counter', 'Some people argue that a longer lunch would cut into class time.'], ['rebut', 'However, students who finish a full meal pay better attention in afternoon classes, so the time is not wasted.'],
    ['conclusion', 'A longer lunch is a small change that would make every afternoon better.']];
  var ESSAYTXT = ESSAY.map(function (e) { return e[1]; }).join(' ');
  var OTTER = 'Sea otters are clever tool users. They float on their backs and crack shells open with rocks. Some otters keep a favorite rock in a pocket of loose skin under their arm. Scientists have watched one otter use the same rock for days.';
  var RWQ = ESSAY.map(function (e, i) {
    var others = shuffle(ESSAY.filter(function (x) { return x !== e; })).slice(0, 3);
    return ['In this short essay, which sentence is the ' + RWBY[e[0]][3].toLowerCase() + '?', e[1], rwWhy(e[0]), others.map(function (o) { return [o[1], 'That sentence is the ' + RWBY[o[0]][3].toLowerCase() + '. ' + rwWhy(e[0])]; }), ESSAYTXT];
  }).concat([
    ['What is the main idea of this paragraph?', 'Sea otters use rocks as tools.', 'Every sentence is about otters using rocks, so that is the main idea.', [['Some otters keep a rock under their arm.', 'That is one supporting detail, not what the whole paragraph is about.'], ['Otters float on their backs.', 'That is a small detail.'], ['Scientists study many animals.', 'The paragraph never says that.']], OTTER],
    ['Which sentence is the topic sentence?', 'Sea otters are clever tool users.', 'It states the main idea, and it comes first. Every other sentence supports it.', [['They float on their backs and crack shells open with rocks.', 'That is a supporting detail. It proves the topic sentence.'], ['Scientists have watched one otter use the same rock for days.', 'That is a supporting detail (an example).'], ['Some otters keep a favorite rock in a pocket of loose skin under their arm.', 'That is a supporting detail.']], OTTER],
    ['Which of these is a supporting detail?', 'They crack shells open with rocks.', 'It is a fact that backs up the main idea (otters use tools).', [['Sea otters are clever tool users.', 'That is the topic sentence (the main idea).'], ['Otters are the best animals ever.', 'That is an opinion, and the paragraph doesn’t say it.'], ['This paragraph is about otters.', 'That just names the topic. It doesn’t back anything up.']], OTTER],
    ['Why did Dev keep checking the clock? (Make an inference.)', 'He couldn’t wait for class to end.', 'Clues: he stared at the clock, kept checking the door, and sprinted out first. Put them together: he was eager to leave.', [['He was enjoying the lesson.', 'Someone enjoying a lesson wouldn’t keep checking the clock and race out.'], ['He was waiting for a test to start.', 'Nothing in the story mentions a test.'], ['He couldn’t read a clock.', 'No clue points to that. An inference must come from the clues.']], 'Dev stared at the clock, tapped his pencil, and checked the door again. When the bell finally rang, he sprinted out before anyone else.'],
    ['What can you infer?', 'It is about to rain.', 'Umbrella + frowning at a dark sky = rain is coming. The text never says “rain,” but the clues do.', [['Maya loves storms.', 'She frowned, so she probably isn’t happy about it.'], ['It is a sunny day.', 'The sky is dark, so it isn’t sunny.'], ['Maya lost her umbrella.', 'She grabbed it, so she has it.']], 'Maya grabbed her umbrella and frowned at the dark sky.'],
    ['Use context clues. What does “lethargic” mean?', 'very tired, without energy', 'Clues: it slept all day and wouldn’t even lift its head for a treat.', [['very excited', 'An excited puppy wouldn’t sleep all day.'], ['very hungry', 'A hungry puppy would take the treat.'], ['angry', 'Nothing in the sentence shows anger.']], 'The puppy was so lethargic after the long hike that it slept the rest of the day and wouldn’t even lift its head for a treat.'],
    ['Use context clues. What does “ambiguous” mean?', 'unclear; could mean more than one thing', 'Clue: half the class understood it one way and half another way.', [['very long', 'Length isn’t the problem in the sentence. People understood it differently.'], ['very easy', 'If it were easy, everyone would do the same thing.'], ['written in pencil', 'The sentence gives no clue about that.']], 'The instructions were so ambiguous that half the class did one thing and half did something else.'],
    ['What is the tone?', 'annoyed (sarcastic)', '“Oh great” and “just what I needed” say the opposite of what the writer means. That’s sarcasm, showing annoyance.', [['cheerful', 'The words sound happy, but the writer means the opposite.'], ['scared', 'Nothing shows fear.'], ['serious and calm', 'The sarcastic “Oh great” isn’t calm.']], 'Oh great, another rainy Saturday. Just what I needed.'],
    ['What is the tone?', 'excited and proud', 'Exclamation points and “We did it!” after months of practice show excitement and pride.', [['disappointed', 'They won, so they aren’t disappointed.'], ['bored', 'Exclamation points don’t sound bored.'], ['worried', 'Nothing shows worry.']], 'We did it! After months of practice, our team finally won the championship!'],
    ['What is the author’s purpose?', 'to persuade', 'An ad tries to convince you to buy something.', [['to inform', 'It doesn’t teach facts; it wants you to buy.'], ['to entertain', 'It isn’t telling a story for fun; it is selling.']], 'Try Crunch Bars, the snack everyone loves! Grab yours today!'],
    ['What is the author’s purpose?', 'to inform', 'It teaches you facts and steps.', [['to persuade', 'It doesn’t try to change your mind.'], ['to entertain', 'It isn’t a story or a joke.']], 'To ride the late bus, sign up in the main office by 2:00. Buses leave from Door 5 at 4:15.'],
    ['What is the author’s purpose?', 'to entertain', 'A funny story is written to amuse the reader.', [['to inform', 'It isn’t teaching real facts.'], ['to persuade', 'It isn’t trying to convince you.']], 'Biscuit the cat was sure she was a dog. She fetched sticks, barked at the mail carrier, and was very confused by her own meow.'],
    ['Which of these is a claim?', 'Every student should learn to cook.', 'It is an opinion someone could argue with, so you would have to prove it.', [['The cafeteria serves 900 lunches a day.', 'That is a fact (evidence), not a claim.'], ['Ovens get hot.', 'That is a fact. No one would argue with it.'], ['Some students eat breakfast at school.', 'That is a fact.']]],
    ['Which is the STRONGEST evidence for the claim “Phones distract students in class”?', 'Students who kept phones on their desks scored lower on a quiz than students who put them away.', 'It is a specific result that shows phones hurt focus.', [['Phones are bad.', 'That is an opinion, not evidence.'], ['My friend has a phone.', 'That doesn’t prove anything about distraction.'], ['Phones come in many colors.', 'True, but it has nothing to do with the claim.']]],
    ['Which sentence ELABORATES on “Recess helps kids.”?', 'During recess, kids run, laugh, and come back to class ready to focus.', 'It adds details and explains HOW recess helps.', [['Recess is good.', 'That just repeats the idea in other words.'], ['Recess helps kids a lot.', 'Adding “a lot” isn’t elaboration. There are no new details.'], ['I like pizza for lunch.', 'That is off topic.']]],
    ['In a paragraph, what usually comes right after the topic sentence?', 'supporting details', 'Topic sentence → supporting details → explanation → closing sentence.', [['the closing sentence', 'That comes last.'], ['the hook', 'A hook opens an essay’s introduction.'], ['the counterclaim', 'That belongs in its own part of an argument essay.']]],
    ['What belongs in an introduction?', 'a hook, some background, and the thesis', 'The introduction grabs the reader, sets up the topic, and states the main point.', [['all of your evidence', 'Evidence goes in the body paragraphs.'], ['only the conclusion', 'The conclusion goes at the end.'], ['the rebuttal', 'The rebuttal answers the counterclaim, later in the essay.']]],
    ['Maya moved her best example to the start and cut a sentence that was off topic. What is she doing?', 'revision', 'Revision changes the ideas: moving, adding, cutting, or rewording.', [['editing', 'Editing fixes spelling, capitals, and punctuation, not ideas.'], ['writing a hook', 'She isn’t writing a new opening.'], ['making an inference', 'That is a reading skill.']]],
    ['Which sentence answers a counterclaim with a rebuttal?', 'However, students who eat a full meal pay better attention, so the time isn’t wasted.', 'It answers the other side and shows why it isn’t strong enough.', [['Some people say a longer lunch wastes class time.', 'That is the counterclaim itself.'], ['Lunch is 25 minutes long.', 'That is a fact.'], ['Our school should make lunch longer.', 'That is the claim.']]],
    ['Which transition best connects the ideas? “The bus was late. ___, I missed first period.”', 'As a result', 'The late bus CAUSED missing class. That is cause and effect.', [['For example', 'Missing class isn’t an example of a late bus.'], ['However', '“However” shows a contrast, but these ideas agree.'], ['First', 'This isn’t a list of steps.']]]
  ]);
  var RWACT = { id: 'rw', type: 'mc', icon: '📖', title: 'Reading and writing words', prompt: '', items: RWQ };
  var RWSKILL = { id: 'rw', num: '', name: 'Reading and writing words', full: 'Reading and writing words', color: '#4ab0f5', icon: '📖' };
  function rwPage() {
    var b = best('rw');
    function cards(g) { return '<div class="posgrid">' + RW.filter(function (r) { return r[0] === g; }).map(function (r) {
      return '<div class="card pos">' + ico(r[2], 'miximg') + '<div><h3 class="ch">' + r[3] + '</h3>' + sayBtn(r[3] + '. ' + plain(r[4]) + ' Example: ' + plain(r[5]), 'Read') + '<p class="small">' + r[4] + '</p><p class="small posrel">Example: ' + r[5] + '</p></div></div>'; }).join('') + '</div>'; }
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('rd-main-idea', 'h2img') + 'Reading and writing words</h2><p class="lead">The words teachers use when you read a text or write an essay. Each one has an example, and the bottom of the page shows them working together in one short essay.</p>' +
      '<div class="actions"><a class="btn primary" href="#rwquiz">🎯 Quiz me (10 questions)' + (b !== undefined ? ' · best ' + b + '%' : '') + '</a><a class="btn" href="#build">' + ico('wr-paragraph-structure', 'btnimg') + 'Build a paragraph (5)' + (best('build') !== undefined ? ' · best ' + best('build') + '%' : '') + '</a></div></div>' +
      '<h3 class="ch" style="margin:16px 0 8px">📖 Reading words</h3>' + cards('read') + '<h3 class="ch" style="margin:16px 0 8px">✍️ Writing words</h3>' + cards('write') +
      '<div class="card"><h3 class="ch">' + ico('wr-paragraph-structure', 'h2img') + 'See it all in one short essay</h3>' + sayBtn(ESSAYTXT, 'Read the essay') + '<p>' + ESSAY.map(function (e) { return '<span class="rwpart" title="' + RWBY[e[0]][3] + '">' + esc(e[1]) + ' <i>' + RWBY[e[0]][3] + '</i></span>'; }).join(' ') + '</p></div>');
  }

  /* ---------- figurative language (Colleen's art, 2026-12-09) ---------- */
  var FIG = [
    ['simile', 'Simile', 'Compares two different things using <b>like</b> or <b>as</b>.', 'My little brother is as slow as a sleepy turtle.', 'Look for “like” or “as.”'],
    ['metaphor', 'Metaphor', 'Compares two things by saying one thing IS another (no like or as).', 'The hallway was a river of backpacks.', 'It says something IS something it can’t really be.'],
    ['personification', 'Personification', 'Gives human actions or feelings to something that isn’t human.', 'The alarm clock screamed at me to wake up.', 'Could a person do that? Then the non-human thing is acting human.'],
    ['hyperbole', 'Hyperbole', 'A huge exaggeration that isn’t meant to be taken literally.', 'I have a million pages of homework tonight.', 'Is it impossible or way too big to be true?'],
    ['idiom', 'Idiom', 'A common saying whose meaning is different from its actual words.', 'The test was a piece of cake. (= very easy)', 'If you took it word for word, it wouldn’t make sense.'],
    ['onomatopoeia', 'Onomatopoeia', 'A word that sounds like the noise it names.', 'The bacon sizzled and the door slammed with a bang.', 'Say it out loud. Does the word make the sound?'],
    ['alliteration', 'Alliteration', 'The same starting consonant sound repeated in words close together.', 'Sam’s silly sister sells sandwiches.', 'Look at the first letters (sounds) of nearby words.'],
    ['imagery', 'Imagery', 'Words that help you see, hear, smell, taste, or feel something (the 5 senses).', 'Warm cinnamon rolls filled the kitchen with a sweet, buttery smell.', 'Can you picture, smell, or feel it?'],
    ['irony', 'Irony', 'The opposite of what you’d expect happens, or someone says the opposite of what they mean.', 'The fire station burned down.', 'Ask: is this the opposite of what should happen?'],
    ['symbolism', 'Symbolism', 'A person, object, or event that stands for a bigger idea.', 'A dove often stands for peace. A broken chain can stand for freedom.', 'Does the object mean more than itself?']
  ];
  var FIGBY = {}; FIG.forEach(function (f) { FIGBY[f[0]] = f; });
  var FIGQ = [
    ['simile', 'Her smile was as warm as a cup of cocoa.'], ['simile', 'He ran like a cheetah chasing lunch.'], ['simile', 'The pillow was as soft as a cloud.'],
    ['metaphor', 'The library is a treasure chest of stories.'], ['metaphor', 'Time is a thief.'], ['metaphor', 'The snow was a white blanket over the town.'],
    ['personification', 'The flowers danced in the breeze.'], ['personification', 'My phone died in the middle of the call.', 'ok'], ['personification', 'The stars winked at us from the night sky.'],
    ['hyperbole', 'I’m so hungry I could eat a horse.'], ['hyperbole', 'This backpack weighs a ton.'], ['hyperbole', 'I’ve told you a thousand times to clean your room.'],
    ['idiom', 'It’s raining cats and dogs.'], ['idiom', 'Break a leg in the play tonight!'], ['idiom', 'Don’t spill the beans about the surprise party.'],
    ['onomatopoeia', 'Buzz! The bee zipped past my ear.'], ['onomatopoeia', 'The balloon went POP.'], ['onomatopoeia', 'The rain went drip, drip, drip on the roof.'],
    ['alliteration', 'Peter picked plenty of purple plums.'], ['alliteration', 'Big brown bears bounce on blue beds.'],
    ['imagery', 'The icy water stung my toes, and the salty wind tangled my hair.'], ['imagery', 'Warm, gooey cookies filled the room with the smell of butter and brown sugar.'],
    ['irony', 'The police station was robbed.'], ['irony', 'The spelling bee winner misspelled her own name on the trophy form.'],
    ['symbolism', 'In the story, the empty chair at dinner stood for the brother who had moved away.'], ['symbolism', 'At the end, the girl finally planted a seed, a sign that she was starting over.']
  ];
  var CONFUSE = { simile: ['metaphor', 'personification', 'hyperbole'], metaphor: ['simile', 'hyperbole', 'idiom'], personification: ['metaphor', 'imagery', 'onomatopoeia'], hyperbole: ['personification', 'metaphor', 'simile'],
    idiom: ['simile', 'personification', 'alliteration'], onomatopoeia: ['alliteration', 'imagery', 'personification'], alliteration: ['onomatopoeia', 'imagery', 'idiom'], imagery: ['personification', 'simile', 'onomatopoeia'],
    irony: ['hyperbole', 'symbolism', 'idiom'], symbolism: ['metaphor', 'irony', 'imagery'] };
  var FIGWHY = { 'My phone died in the middle of the call.': 'Phones can’t really die. That’s a living thing’s action given to an object. (It’s also a very common idiom!)' };
  var FIGACT = { id: 'fig', type: 'mc', icon: '🎭', title: 'Figurative language', prompt: 'Which kind of figurative language is this?', cimg: {}, items: FIGQ.map(function (x) {
    var f = FIGBY[x[0]];
    return [x[1], f[1], (FIGWHY[x[1]] || f[2] + ' ' + f[4]), CONFUSE[x[0]].map(function (w) { return [FIGBY[w][1], 'Not ' + FIGBY[w][1].toLowerCase() + ': that ' + FIGBY[w][2].charAt(0).toLowerCase() + FIGBY[w][2].slice(1) + ' Hint: ' + f[4]]; })];
  }) };
  FIG.forEach(function (f) { FIGACT.cimg[f[1]] = 'fg-' + f[0]; });
  (function () {      /* find it in a poem or story (2026-12-09) */
    var POEM = ['The morning sun yawned over the hills.', 'The grass was a green carpet, soft and wet.', 'Outside my window, birds chirped and tweeted.', 'I waited at the bus stop for a hundred years.'];
    var TRUCK = ['Grandpa’s old truck groaned as it climbed the hill.', 'Its engine roared like a lion when he hit the gas.', '“That truck is older than the dinosaurs,” my sister joked.', 'To Grandpa, the rusty truck stood for every adventure he’d ever had.'];
    var PN = [['personification', 'a sun can’t really yawn; that’s a human action'], ['metaphor', 'it says the grass IS a carpet (no like or as)'], ['onomatopoeia', '“chirped” and “tweeted” sound like the noises birds make'], ['hyperbole', 'nobody waits a hundred years; it’s a huge exaggeration']];
    var TN = [['personification', 'trucks can’t really groan like a tired person'], ['simile', 'it compares the engine to a lion using “like”'], ['hyperbole', 'no truck is older than the dinosaurs; it’s a huge exaggeration'], ['symbolism', 'the truck stands for a bigger idea: his adventures']];
    function add(lines, notes, story) {
      notes.forEach(function (n, k) {
        FIGACT.items.push(['Which line uses ' + FIGBY[n[0]][1].toLowerCase() + '?', lines[k], 'Yes: ' + n[1] + '.', lines.map(function (l, j) { return j === k ? null : [l, 'That line uses ' + FIGBY[notes[j][0]][1].toLowerCase() + ': ' + notes[j][1] + '.']; }).filter(Boolean), story]);
      });
    }
    add(POEM, PN, POEM.join(' ')); add(TRUCK, TN, TRUCK.join(' '));
  })();
  var FIGSKILL = { id: 'fig', num: '', name: 'Figurative language', full: 'Figurative language', color: '#b57cf5', icon: '🎭' };
  function figPage() {
    var b = best('fig');
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('fg-metaphor', 'h2img') + 'Figurative language</h2><p class="lead">Words that mean more than (or something different from) what they literally say. Writers use them to paint pictures in your head.</p>' +
      '<div class="actions"><a class="btn primary" href="#figquiz">🎯 Quiz me (10 questions)' + (b !== undefined ? ' · best ' + b + '%' : '') + '</a></div></div>' +
      '<div class="card inner"><b>Simile or metaphor?</b> Both compare. A <b>simile</b> uses <b>like</b> or <b>as</b> (“as brave as a lion”). A <b>metaphor</b> says it <b>is</b> (“she is a lion”).<br><b>Hyperbole or idiom?</b> Hyperbole is a huge exaggeration you could picture (“a million pages”). An idiom is a saying whose words don’t match its meaning (“piece of cake”).</div>' +
      '<div class="posgrid">' + FIG.map(function (f) {
        return '<div class="card pos">' + ico('fg-' + f[0], 'miximg') + '<div><h3 class="ch">' + f[1] + '</h3>' + sayBtn(f[1] + '. ' + plain(f[2]) + ' Example: ' + f[3], 'Read') + '<p class="small">' + f[2] + '</p><p class="small posrel">Example: “' + esc(f[3]) + '”<br>💡 ' + esc(f[4]) + '</p></div></div>';
      }).join('') + '</div>');
  }

  /* ---------- my mistakes: missed questions come back later (2026-12-09) ---------- */
  function bankKey(Q) { var k = Q.act.items.indexOf(Q.item); return k < 0 ? null : Q.skill.id + '|' + Q.act.id + '|' + k; }
  function bank() { return store.bank || (store.bank = {}); }
  function bankNote(Q, ok) {
    var k = bankKey(Q); if (!k) return;
    if (ok) { if (bank()[k]) { delete bank()[k]; save(); } }
    else { bank()[k] = { t: Date.now(), l: qLabel(Q) }; var S = stats(); S.bankMax = Math.max(S.bankMax || 0, Object.keys(bank()).length); save(); }
  }
  function bankQ(k) {
    var p = k.split('|'), s = skill(p[0]), a = s ? act(s, p[1]) : null;
    if (!s) [[RWSKILL, RWACT], [RWSKILL, BUILDACT], [FIGSKILL, FIGACT], [PROOFSKILL, PROOFACT], [MIXSKILL, MIXACT], [POSSKILL, POSACT], [PUNSKILL, PUNACT], [MORESKILL, MOREACT]].forEach(function (x) { if (x[0].id === p[0] && x[1].id === p[1]) { s = x[0]; a = x[1]; } });
    var it = a && a.items[+p[2]]; if (!it) return null;
    var Q = q(s, a, it); return qLabel(Q) === bank()[k].l ? Q : null;
  }
  function bankList() {      /* oldest first; drops entries whose question no longer exists */
    var out = [], gone = 0;
    Object.keys(bank()).sort(function (x, y) { return bank()[x].t - bank()[y].t; }).forEach(function (k) { var Q = bankQ(k); if (Q) out.push(Q); else { delete bank()[k]; gone++; } });
    if (gone) save();
    return out;
  }
  function reviewRun() {
    var list = bankList().filter(function (Q) { return skillOpen(Q.skill) && !qo(qKey(Q)); });      /* closed skills: kept, just skipped */
    if (!list.length) return page(['#', 'All skills'], '<div class="card" style="text-align:center">' + ico('nv-review', 'scimg') + '<h2>Nothing to review!</h2><p class="lead">When you miss a question anywhere on this site, it gets saved here so you can try it again later. Your list is empty right now.</p><div class="actions" style="justify-content:center"><a class="btn primary" href="#daily">Do your daily practice</a></div></div>');
    run(shuffle(list.slice(0, 10)), { mixed: true, review: true, noFollow: true, title: '📝 Review my mistakes', key: null, back: ['#', 'All skills'], again: reviewRun });
  }

  /* ---------- rule flashcards (2026-12-09) ---------- */
  var CARDS = [
    ['trans', 'What does a transition do?', 'It connects two ideas and shows <b>how</b> they are related: add, example, result, contrast, time, and more.', 'The bus was late. <b>As a result,</b> I missed first period.'],
    ['trans', 'A transition starts a sentence. What punctuation goes after it?', 'A <b>comma</b>.', '<b>However,</b> we stayed until the end.'],
    ['trans', 'How do you join two complete sentences with a word like “however”?', '<b>Semicolon before</b> it, <b>comma after</b> it.', 'It rained<b>;</b> however<b>,</b> we still played.'],
    ['trans', 'A transition interrupts the middle of a sentence. What do you add?', 'A <b>comma on both sides</b>.', 'We<b>,</b> however<b>,</b> stayed.'],
    ['trans', 'Name 3 transitions that show a RESULT.', 'as a result, therefore, consequently (also: so, thus).', 'I studied<b>; therefore,</b> I passed.'],
    ['trans', 'Name 3 transitions that show a CONTRAST.', 'however, on the other hand, nevertheless (also: instead, still).', 'I was tired<b>; nevertheless,</b> I finished.'],
    ['pron', 'What is an antecedent?', 'The noun a pronoun refers back to.', '<b>Maya</b> lost <b>her</b> keys. (Maya → her)'],
    ['pron', 'One person (a student, the girl) vs. more than one (the students)?', 'One → <b>he, she, or “he or she.”</b> More than one → <b>they, their</b>.', 'A student should bring <b>his or her</b> book. The students brought <b>their</b> books.'],
    ['pron', 'Groups acting as one (team, class, band, family) take which pronoun?', '<b>it / its</b>.', 'The team won <b>its</b> first game.'],
    ['pron', '“Each,” “one,” and “every” are singular or plural?', '<b>Singular</b>. Skip the “of the …” words to find the real subject.', '<b>Each</b> of the boys brought <b>his</b> lunch.'],
    ['pron', 'Two nouns joined by “or” or “nor.” Which one does the pronoun match?', 'The <b>closer</b> noun (the magnet rule).', 'Neither the coach nor the <b>players</b> forgot <b>their</b> water.'],
    ['pron', 'its or it’s?', '<b>its</b> = belongs to it. <b>it’s</b> = it is (or it has).', '<b>It’s</b> cold, so the dog wants <b>its</b> blanket.'],
    ['pron', 'What about everyone, everybody, someone, anyone?', 'Your class slides accept <b>their</b>.', '<b>Everyone</b> grabbed <b>their</b> coat.'],
    ['sent', 'What is an independent clause (IC)?', 'A <b>subject + verb</b> that makes a complete thought. It can stand alone.', '<b>The dog barked.</b>'],
    ['sent', 'What is a dependent clause (DC)?', 'A subject + verb that starts with a <b>marker word</b> (because, when, if, although, since…). It can’t stand alone.', '<b>because the dog barked</b>'],
    ['sent', 'Simple, compound, complex, compound-complex?', 'Simple = 1 IC. Compound = 2+ ICs. Complex = 1 IC + 1+ DC. Compound-complex = 2+ ICs + 1+ DC.', 'I ran. (simple) / I ran, and she walked. (compound) / I ran because I was late. (complex) / I ran, and she walked because we were late. (compound-complex)'],
    ['sent', 'What are the FANBOYS?', '<b>F</b>or, <b>A</b>nd, <b>N</b>or, <b>B</b>ut, <b>O</b>r, <b>Y</b>et, <b>S</b>o. Put a comma before one when it joins two ICs.', 'I was hungry<b>, so</b> I ate.'],
    ['sent', 'The DC comes first. Comma or no comma?', '<b>Comma</b> after the DC. (IC first? Usually no comma.)', 'When the bell rang<b>,</b> we left. / We left when the bell rang.'],
    ['sent', 'What is a comma splice, and how do you fix it?', 'Two ICs joined with <b>only a comma</b>. Fix: period, semicolon, or comma + FANBOYS.', '<s>I was late, I missed it.</s> → I was late<b>;</b> I missed it.'],
    ['sent', 'What is a fragment?', 'A piece of a sentence: missing a subject or verb, or a DC standing alone.', '<s>Because I forgot.</s> → I was late because I forgot.'],
    ['appo', 'What is an appositive?', 'A noun phrase that <b>renames</b> the noun right next to it.', 'Ms. Lee, <b>our science teacher</b>, brought a snake.'],
    ['appo', 'Essential or extra? How do you tell, and what changes?', '<b>Cover it up.</b> Still clear which one? It’s extra → commas. Not clear? Essential → no commas.', 'My friend <b>Sam</b> (I have many friends) vs. My mom, <b>Lisa</b>, (I have one mom)'],
    ['appo', 'How do dashes work with extra information?', 'Dashes set off extra info with <b>emphasis</b>. Use a pair in the middle, one at the end.', 'The prize—<b>a brand-new bike</b>—was mine.'],
    ['appo', 'What is the Oxford comma?', 'The comma before “and” or “or” in a list of three or more.', 'I invited my parents, Taylor<b>,</b> and Jordan.']
  ];
  function wsSample(a, it) {      /* a model answer for a typing item, for the printed key (2026-12-10) */
    var lc = function (x) { return x.charAt(0).toLowerCase() + x.slice(1); }, uc = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    if (a.type === 'write') { var t = WCAT[it[2]][2][0]; return [it[0].replace(/\.$/, '') + '; ' + t + ', ' + lc(it[1]), it[0] + ' ' + uc(t) + ', ' + lc(it[1])]; }
    if (a.type === 'wsub') { var c = it[2][0], S = it[1].replace(/\.$/, ''), M = it[0].replace(/\.$/, ''), fl = it[3] || '';
      var alt = it[4], second = alt ? uc(c) + ' ' + alt[1].replace(/\.$/, '') + ', ' + lc(alt[0].replace(/\.$/, '')) + '.' : uc(c) + ' ' + (fl.indexOf('S') >= 0 ? S : lc(S)) + ', ' + (fl.indexOf('M') >= 0 ? M : lc(M)) + '.';
      return [M + ' ' + c + ' ' + (fl.indexOf('S') >= 0 ? S : lc(S)) + '.', second]; }
    if (a.type === 'wapp') { var Mn = it[0], N = it[2], i = Mn.indexOf(N), after = Mn.slice(i + N.length); return [Mn.slice(0, i + N.length) + ', ' + it[3] + (/^[.!?]$/.test(after) ? after : ',' + after)]; }
    return [it[1]];
  }
  function wsWrite(s) {      /* two "Write it" questions per skill on the worksheet */
    var pool = []; s.acts.forEach(function (a) { if (/^w/.test(a.type)) its(s, a).forEach(function (it) { pool.push({ a: a, it: it }); }); });
    var pick = shuffle(pool).slice(0, 2); if (!pick.length) return '';
    return '<div class="wsw"><h4>✏️ Write it</h4>' + pick.map(function (x) {
      var a = x.a, it = x.it, dir, show;
      if (a.type === 'write') { dir = 'Join them into one sentence with a <b>' + WCAT[it[2]][0] + '</b> transition (it ' + WCAT[it[2]][1] + ').'; show = '1) ' + esc(it[0]) + '<br>2) ' + esc(it[1]); }
      else if (a.type === 'wsub') { dir = 'Join them into one sentence. Turn sentence 2 into a dependent clause with a word that <b>' + CONJM[it[2][0]] + '</b>.'; show = '1) ' + esc(it[0]) + '<br>2) ' + esc(it[1]); }
      else if (a.type === 'wapp') { dir = 'Put sentence 2 into sentence 1 as an <b>appositive</b> right after “' + esc(it[2]) + '.”'; show = '1) ' + esc(it[0]) + '<br>2) ' + esc(it[1]); }
      else if (a.type === 'wfix') { dir = 'Rewrite the sentence with the <b>pronoun</b> fixed.'; show = esc(it[0]); }
      else { dir = 'Rewrite the sentence with <b>dashes</b> where they belong.'; show = esc(it[0]); }
      wsN++; var smp = wsSample(a, it);
      wsKey.push('<li><b>Sample:</b> ' + esc(smp[0]) + (smp[1] ? ' <i>or</i> ' + esc(smp[1]) : '') + '</li>');
      return '<div class="wsq"><b>' + wsN + '.</b> ' + dir + '<div class="wsgiven">' + show + '</div><div class="wsline"></div><div class="wsline"></div></div>';
    }).join('') + '</div>';
  }
  var wsN, wsKey;
  function worksheetPage(sel) {      /* printable practice worksheet + answer key (2026-12-09) */
    var on = (sel || openSkills().map(function (s) { return s.id; }).join(',')).split(',').filter(function (x) { return x && x !== 'none'; });
    wsN = 0; wsKey = []; var body = openSkills().filter(function (s) { return on.indexOf(s.id) >= 0; }).map(function (s) {
      var pool = []; s.acts.forEach(function (a) { if (a.type === 'mc' && !a.cimg) its(s, a).forEach(function (it) { if (!it[4]) pool.push({ a: a, it: it }); }); });
      var qs = shuffle(pool).slice(0, 10);
      return '<div class="wsk"><h3>Skill ' + s.num + ': ' + esc(s.name) + '</h3>' + qs.map(function (x) {
        wsN++; var it = x.it, ch = shuffle([it[1]].concat(it[3].map(function (w) { return w[0]; }))), k = ch.indexOf(it[1]);
        var qt = it[0].replace(/^Which is (correct|punctuated correctly)\?$/, 'Which sentence is punctuated correctly?');
        if (x.a.hl) qt = qt.replace(/\[([^\]]+)\]/, '“$1”');
        wsKey.push('<li><b>' + 'ABCD'[k] + '</b> ' + esc(plain(it[2]).replace(/\s+/g, ' ')) + '</li>');
        return '<div class="wsq"><b>' + wsN + '.</b> ' + (x.a.prompt && !/^Which/.test(qt) ? '<span class="wsp">' + esc(x.a.prompt) + '</span> ' : '') + blanked(qt) +
          '<div class="wsc">' + ch.map(function (c, j) { return '<span><b>' + 'ABCD'[j] + '</b> ' + esc(c) + '</span>'; }).join('') + '</div></div>';
      }).join('') + wsWrite(s) + '</div>';
    }).join('');
    page(['#', 'All skills'], '<div class="card noprint"><h2>🖨️ Practice worksheet</h2><p class="lead">Pick the skills, then print. Every worksheet is new, and the answer key prints on its own page.</p><div class="chips">' +
      openSkills().map(function (s) { return '<button class="chipbtn' + (on.indexOf(s.id) >= 0 ? ' on' : '') + '" data-s="' + s.id + '">Skill ' + s.num + ': ' + esc(s.name) + '</button>'; }).join('') +
      '</div><div class="actions"><button class="btn primary" id="wsprint">🖨️ Print</button><button class="btn" id="wsnew">🔀 New questions</button></div></div>' +
      '<div class="rsheet wsheet"><div class="rshead">English 3 Grammar Practice · Worksheet</div><div class="wsname">Name ______________________ Date ____________</div><p class="wsdir">Multiple choice: circle the letter of the best answer. Write it: write one complete sentence on the lines.</p>' + (wsN ? body : '<p>Pick at least one skill.</p>') +
      '<div class="wskey"><div class="rshead">Answer key</div><ol>' + wsKey.join('') + '</ol></div></div>');
    document.querySelectorAll('#app .chipbtn[data-s]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-s'), i = on.indexOf(id); if (i >= 0) on.splice(i, 1); else on.push(id); location.hash = '#worksheet/' + (on.join(',') || 'none'); };
    });
    document.getElementById('wsprint').onclick = function () { window.print(); };
    document.getElementById('wsnew').onclick = function () { worksheetPage(on.join(',') || 'none'); };
  }
  function sheetPage() {      /* printable one-page rule sheet built from the flashcards (2026-12-09) */
    page(['#cards', 'Rule flashcards'], '<div class="card noprint"><h2>' + ico('s-sticky', 'h2img') + 'Rule sheet</h2><p class="lead">All 24 rules on one page. Print it or save it as a PDF to study anywhere.</p><div class="actions"><button class="btn primary" id="shprint">🖨️ Print</button></div></div>' +
      '<div class="rsheet"><div class="rshead">English 3 Grammar · Skills 5–8 Rule Sheet</div><div class="rsgrid">' + openSkills().map(function (s) {
        return '<div class="rsk" style="--uc:' + s.color + '"><h3>' + s.icon + ' Skill ' + s.num + ': ' + esc(s.name) + '</h3>' + CARDS.filter(function (c) { return c[0] === s.id; }).map(function (c) {
          return '<div class="rsr"><b>' + esc(c[1]) + '</b><br>' + c[2] + '<div class="rsex">' + c[3] + '</div></div>'; }).join('') + '</div>';
      }).join('') + '</div></div>');
    document.getElementById('shprint').onclick = function () { window.print(); };
  }
  function cardsPage(only) {
    store.cards = store.cards || {};
    var deck = CARDS.map(function (c, k) { return k; }).filter(function (k) { return (only ? CARDS[k][0] === only : skillOpen(skill(CARDS[k][0]))) && !qo(CARDS[k][1]); });
    if (!deck.length) return page(['#', 'All skills'], '<div class="card" style="text-align:center"><h2>No cards yet</h2><p class="lead">Your teacher hasn’t opened any skills for this yet.</p></div>');
    var queue = shuffle(deck.filter(function (k) { return !store.cards[k]; })).concat(shuffle(deck.filter(function (k) { return store.cards[k]; })));
    var flipped = false;
    function known() { return deck.filter(function (k) { return store.cards[k]; }).length; }
    function draw() {
      var k = queue[0], c = CARDS[k], s = skill(c[0]);
      page(['#', 'All skills'], '<div class="card"><h2>' + ico('s-sticky', 'h2img') + 'Rule flashcards</h2><p class="lead">Read the question, say the answer in your head, then tap the card to check. <b>' + known() + ' of ' + deck.length + '</b> marked “Got it.” <a href="#sheet">🖨️ Printable rule sheet</a> · <a href="#worksheet">🖨️ Practice worksheet</a></p>' +
        '<div class="chips"><a class="chipbtn' + (!only ? ' on' : '') + '" href="#cards">All skills</a>' + openSkills().map(function (x) { return '<a class="chipbtn' + (only === x.id ? ' on' : '') + '" href="#cards/' + x.id + '">' + x.icon + ' Skill ' + x.num + '</a>'; }).join('') + '</div></div>' +
        '<div class="fcard' + (flipped ? ' flip' : '') + '" id="fc" style="--uc:' + s.color + '"><div class="fctag">' + s.icon + ' Skill ' + s.num + ': ' + esc(s.name) + (store.cards[k] ? ' · ✅ got it before' : '') + '</div>' +
        (flipped ? '<div class="fcq small">' + esc(c[1]) + '</div><div class="fca">' + c[2] + '</div><div class="fcex">Example: ' + c[3] + '</div>' : '<div class="fcq">' + esc(c[1]) + '</div><div class="small fchint">👆 Tap to flip</div>') + '</div>' +
        '<div class="actions" style="justify-content:center">' + sayBtn(flipped ? plain(c[2]) + ' Example: ' + plain(c[3]) : c[1], flipped ? 'Read answer' : 'Read question') + qb(c[1], 'Skill ' + s.num + ' flashcard') +
        (flipped ? '<button class="btn" id="again">🔁 Study again</button><button class="btn primary" id="got">✅ Got it</button>' : '<button class="btn primary" id="flip">Flip</button>') + '</div>');
      document.getElementById('fc').onclick = function () { flipped = !flipped; draw(); };
      var f = document.getElementById('flip'); if (f) f.onclick = function () { flipped = true; draw(); };
      var g = document.getElementById('got'); if (g) g.onclick = function () { store.cards[k] = 1; save(); queue.shift(); next(); };
      var a = document.getElementById('again'); if (a) a.onclick = function () { delete store.cards[k]; save(); queue.push(queue.shift()); next(); };
    }
    function next() {
      flipped = false;
      if (queue.length) return draw();
      page(['#', 'All skills'], '<div class="card" style="text-align:center">' + ico('ac-completed', 'scimg') + '<h2>Deck done!</h2><p class="lead">You have <b>' + known() + ' of ' + deck.length + '</b> cards marked “Got it.” Now try the rules for real in a practice round.</p><div class="actions" style="justify-content:center"><a class="btn primary" href="' + (only ? '#mix/' + only : '#test') + '">' + (only ? 'Mixed practice for this skill' : '📝 Practice test') + '</a><button class="btn" id="reset">↺ Start the deck over</button></div></div>');
      document.getElementById('reset').onclick = function () { deck.forEach(function (k) { delete store.cards[k]; }); save(); cardsPage(only); };
    }
    next();
  }

  /* ---------- do this next: one clear suggestion on the home page (2026-12-09) ---------- */
  function nextStep() {
    var S = stats(), nb = Object.keys(bank()).length;
    if (!S.rounds && openSkills().length) return ['#s/' + openSkills()[0].id + '/learn', 'nv-practice', 'Start with Skill ' + openSkills()[0].num, 'Read the Learn notes for Skill ' + openSkills()[0].num + ', then try the first Practice activity.'];      // names the first OPEN skill (Teacher Portal, 2026-12-11)
    if (!dailyDone()) return ['#daily', 'nv-daily-practice', 'Do today’s daily practice', '10 quick questions' + (streak() ? ' · keep your ' + streak() + '-day streak going' : ' · start a streak') + '.'];
    if (nb >= 5) return ['#review', 'nv-review', 'Review your mistakes', 'You have ' + nb + ' missed questions saved. Fix them before they become habits.'];
    var all = []; openSkills().forEach(function (s) { s.acts.forEach(function (a) { all.push({ s: s, a: a, v: best(s.id + ':' + a.id) }); }); });
    var weak = all.filter(function (x) { return x.v !== undefined && x.v < 70; }).sort(function (x, y) { return x.v - y.v; })[0];
    var fresh = all.filter(function (x) { return x.v === undefined; })[0];
    var polish = all.filter(function (x) { return x.v !== undefined && x.v < MASTER; }).sort(function (x, y) { return x.v - y.v; })[0];
    var low = weak || fresh || polish; if (low && low.v === undefined) low.v = -1;
    if (low) return ['#a/' + low.s.id + '/' + low.a.id, 'nv-mastery', 'Practice “' + low.a.title + '” (Skill ' + low.s.num + ')', low.v < 0 ? 'You haven’t tried this one yet.' : 'Your best is ' + low.v + '%. Get it to 90% to master it.'];
    if (!mastered('testmode')) return ['#test', 'nv-challenge', 'Take a practice test', 'You’ve mastered every activity. See how you do with no hints.'];
    return ['#challenge', 'nv-challenge', 'Try a Challenge round', 'You’ve mastered everything. Keep it fresh with 15 hard questions.'];
  }
  function testCard() {      /* test countdown + today's plan (2026-12-09) */
    var d = store.testDate, now = new Date(); now.setHours(0, 0, 0, 0);
    var t = d ? new Date(d + 'T00:00:00') : null, days = t ? Math.round((t - now) / 864e5) : null;
    if (t && days < 0) { delete store.testDate; save(); t = null; }
    if (!t) return '<div class="tcard"><span>📅 Grammar test coming up?</span> <input type="date" id="tdate" min="' + today() + '"> <button class="btn small" id="tsave">Start my countdown</button></div>';
    var all = []; openSkills().forEach(function (s) { s.acts.forEach(function (a) { if (!a.noMix) all.push({ s: s, a: a, v: best(s.id + ':' + a.id) }); }); });
    all.sort(function (x, y) { return (x.v === undefined ? 65 : x.v) - (y.v === undefined ? 65 : y.v); });
    var plan = [[dailyDone(), '#daily', 'Daily practice (10 questions)']];
    if (days <= 1) plan.push([mastered('testmode'), '#test', 'Take the practice test (no hints)'], [false, '#sheet', 'Read over the rule sheet']);
    else all.filter(function (x) { return x.v === undefined || x.v < MASTER; }).slice(0, 2).forEach(function (x) { plan.push([false, '#a/' + x.s.id + '/' + x.a.id, x.a.title + ' (Skill ' + x.s.num + ')' + (x.v !== undefined ? ' · best ' + x.v + '%' : '')]); });
    if (plan.length < 3) plan.push([mastered('testmode'), '#test', 'Take the practice test (no hints)']);
    var when = t.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    return '<div class="tcard on"><div class="tbig">' + (days === 0 ? '📅 Your test is <b>today</b>. You’ve got this!' : '📅 <b>' + days + '</b> day' + (days === 1 ? '' : 's') + ' until your test') + '<span class="small"> · ' + when + ' · <a href="#" id="tchange">change</a></span></div>' +
      '<div class="small">Today’s plan:</div><ol class="tplan">' + plan.map(function (p) { return '<li class="' + (p[0] ? 'done' : '') + '"><a href="' + p[1] + '">' + (p[0] ? '✅ ' : '') + esc(p[2]) + '</a></li>'; }).join('') + '</ol></div>';
  }
  function testCardWire() {
    var b = document.getElementById('tsave'), c = document.getElementById('tchange');
    if (b) b.onclick = function () { var v = document.getElementById('tdate').value; if (!v) { document.getElementById('tdate').focus(); return; } store.testDate = v; save(); route(); };
    if (c) c.onclick = function (e) { e.preventDefault(); delete store.testDate; save(); route(); };
  }
  function nextCard() {
    var n = nextStep();
    return '<a class="nextup-card" href="' + n[0] + '">' + ico(n[1], 'toolimg') + '<span><span class="small">▶ Do this next</span><b>' + esc(n[2]) + '</b><span class="small">' + esc(n[3]) + '</span></span><span class="go">Go →</span></a>';
  }

  /* ---------- reading supports + keyboard shortcuts (2026-12-09) ---------- */
  var SIZES = [['1', 'Normal'], ['1.15', 'Large'], ['1.3', 'Extra large']], RATES = [['0.75', 'Slow'], ['0.95', 'Normal'], ['1.15', 'Fast']];
  function autoSay(box, level) {      /* Settings → Read aloud automatically */
    var a = (store.opts || {}).auto; if (!a || (level === 'all' && a !== 'all')) return;
    setTimeout(function () { var b = box.querySelector('.say'); if (b && !(speechSynthesis.speaking && speakingBtn === b)) b.click(); }, 120);
  }
  function applySettings() {
    var o = store.opts || {};
    document.documentElement.style.zoom = o.size || '';
    document.body.classList.toggle('easy', !!o.easy);
  }
  function guidePage() {      /* For teachers and families (2026-12-09) */
    var nQ = 0, nA = 0; GR.skills.forEach(function (s) { s.acts.forEach(function (a) { nA++; nQ += a.items.length; }); });
    function sec(t, body) { return '<h3 class="ch">' + t + '</h3>' + body; }
    page(['#', 'All skills'], '<div class="card guide"><h2>👩‍🏫 For teachers and families</h2><p class="lead">A quick guide to what this site is, how it teaches, and how to see a student’s progress.</p>' + sayBtn('For teachers and families. This is free practice for English 3, Skills 5 through 8. There is no sign-in, and nothing is sent anywhere. Progress is saved on the device.', 'Read the summary') +
      sec('📚 What it is', '<p>Free practice for <b>English 3, Skills 5–8</b>: ' + GR.skills.map(function (s) { return s.name; }).join(', ').replace(/, ([^,]*)$/, ', and $1') + '. It has ' + nA + ' activities and about ' + Math.round(nQ / 10) * 10 + ' questions in the skills, plus a Toolbox of extra practice (proofreading, building paragraphs, reading and writing words, figurative language, parts of speech, and punctuation).</p><p>Every sentence is written for this site. It does not copy class worksheets or tests.</p>') +
      sec('🧠 How it teaches', '<ul><li>Every answer gets an explanation, right or wrong.</li><li>A wrong first answer gets a hint and a second try.</li><li>After a miss, a follow-up question on the same idea comes next.</li><li>Missed questions go into <b>Review my mistakes</b> until they’re answered right.</li><li><b>Type it yourself</b> (one per skill) has students write the sentence, and it names the exact mistake: a comma splice, a missing comma, a wrong capital, or a word with the wrong meaning.</li><li>🔊 reads everything aloud.</li></ul>') +
      sec('📏 Rules it follows', '<p>It follows the class answer key:</p><ul><li>Group nouns (team, jury, committee, band) take <b>its</b>.</li><li>“Everyone” and “someone” may take <b>their</b>.</li><li>“A student,” “each,” “every,” and “one” take <b>he or she</b> / <b>his or her</b>.</li><li>With <b>or</b> or <b>nor</b>, the pronoun matches the closer noun.</li><li>Transitional words get a comma after them; joining two sentences needs a semicolon or a period.</li><li>A dependent clause first gets a comma after it; an independent clause first usually gets none.</li><li>Extra (nonessential) appositives get commas; needed (essential) ones don’t.</li><li>The Oxford comma and American spelling are used everywhere.</li></ul>') +
      sec('🛟 Supports', '<p>The <a href="#settings">⚙️ Settings</a> button (top right) has <b>larger text</b>, <b>read-aloud speed</b>, <b>read aloud automatically</b> (questions, or questions and answers), and <b>easier-to-read letters</b>. Keyboard shortcuts: A–D to answer, Enter for next, R to read aloud.</p>') +
      sec('📈 Seeing progress', '<ul><li><a href="#progress">My progress</a> shows the best score on every activity. 90% or more counts as mastered.</li><li>The <b>🖨️ Printable progress report</b> on that page can be printed or saved as a PDF to share.</li><li>A skill with every activity mastered earns a printable certificate.</li><li>The <b>Practice test</b> (20 questions, no hints until the end) is a good check before a real test.</li></ul>') +
      sec('🔒 Privacy', '<p>There is no sign-in, and answers are never sent anywhere. Progress is saved only in this browser on this device. A different Chromebook or browser starts fresh, and clearing browsing data erases it, so print the progress report if it needs to be kept.</p>') +
      '<div class="actions noprint"><button class="btn" id="gprint">🖨️ Print this guide</button><a class="btn" href="#sheet">🖨️ Printable rule sheet</a><a class="btn" href="#worksheet">🖨️ Practice worksheet</a></div></div>');
    document.getElementById('gprint').onclick = function () { window.print(); };
  }
  function settingsPage() {
    var o = store.opts || (store.opts = {});
    function group(key, list, def) { return '<div class="chips">' + list.map(function (x) { return '<button class="chipbtn' + ((o[key] || def) === x[0] ? ' on' : '') + '" data-k="' + key + '" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
    page(['#', 'All skills'], '<div class="card setpage"><h2>⚙️ Settings</h2><p class="lead">Make the site easier to read. Your choices are saved on this device.</p>' +
      '<h3 class="ch">🔠 Text size</h3>' + group('size', SIZES, '1') +
      '<h3 class="ch">🔊 Read-aloud speed</h3>' + group('rate', RATES, '0.95') + '<p>' + sayBtn('This is how fast I will read to you.', 'Try it') + '</p>' +
      '<h3 class="ch">🗣️ Read aloud automatically</h3>' + group('auto', [['', 'Off'], ['q', 'Questions'], ['all', 'Questions and answers']], '') + '<p class="small">Each new question is read to you without pressing 🔊. “Questions and answers” also reads the explanation after you answer.</p>' +
      '<h3 class="ch">📖 Easier-to-read letters</h3>' + group('easy', [['', 'Off'], ['1', 'On: rounder letters, more space between words and lines']], '') +
      '<h3 class="ch">⌨️ Keyboard shortcuts</h3><p class="small">On a question: press <b>A</b>, <b>B</b>, <b>C</b>, or <b>D</b> (or 1–4) to pick an answer, and <b>Enter</b> to go to the next question. Press <b>R</b> to read the question aloud.</p></div>');
    document.querySelectorAll('#app .chipbtn[data-k]').forEach(function (b) {
      b.onclick = function () { var k = b.getAttribute('data-k'), v = b.getAttribute('data-v'); if (v) o[k] = v; else delete o[k]; save(); applySettings(); settingsPage(); };
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target, tag = t && t.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    var qin = document.getElementById('qin'), key = e.key.toLowerCase();
    if (key === 'enter' && tag !== 'BUTTON' && tag !== 'A') {
      var go = document.getElementById('nx') || ['pchk', 'ochk', 'chk'].map(function (id) { return document.getElementById(id); }).filter(function (b) { return b && !b.disabled; })[0];
      if (go) { e.preventDefault(); go.click(); }
      return;
    }
    if (!qin || document.getElementById('nx')) return;
    var idx = 'abcd'.indexOf(key); if (idx < 0) idx = '1234'.indexOf(key);
    if (idx >= 0) { var cs = qin.querySelectorAll('.choice'); if (cs[idx] && !cs[idx].disabled) { e.preventDefault(); cs[idx].click(); } return; }
    if (key === 'r') { var sb = document.querySelector('#qbox .say'); if (sb) { e.preventDefault(); sb.click(); } }
  });

  /* ---------- check your own writing (Colleen's editing icons, 2026-12-09) ---------- */
  var EDIT = [
    ['reread', 'ed-reread', 'Reread', 'Read your whole piece slowly, out loud or in a whisper. Does every sentence make sense?', ['If you run out of breath, the sentence may be a run-on (comma splice or fused sentence).', 'If a sentence sounds unfinished (“Because I was late.”), it’s a fragment: hook it to a complete sentence.']],
    ['spell', 'ed-check-spelling', 'Check spelling', 'Look for words with red underlines, and words spell-check misses (its/it’s, their/there/they’re, then/than).', ['its = belongs to it · it’s = it is', 'their = belongs to them · there = a place · they’re = they are']],
    ['proof', 'ed-proofread', 'Proofread', 'Go back through just for punctuation and grammar. Use the Skills 5–8 rules:', ['Skill 5: semicolon BEFORE however/therefore when it joins two sentences, comma AFTER it.', 'Skill 6: every pronoun matches its noun (team → its, students → their).', 'Skill 7: dependent clause first → comma. Two sentences + FANBOYS → comma before the FANBOYS word.', 'Skill 8: extra appositives get commas on BOTH sides; essential ones get none.']],
    ['insert', 'ed-insert', 'Insert', 'Add what’s missing: a transition to connect two ideas, a missing word, or a detail.', ['Ideas feel choppy? Add a transition: for example, as a result, however.', 'Add an appositive to tell more about a noun: My aunt, a nurse, works nights.']],
    ['delete', 'ed-delete', 'Delete', 'Take out anything that’s off topic or said twice.', ['Read each sentence and ask: does this help my point?']],
    ['replace', 'ed-replace', 'Replace', 'Swap a weak or wrong word for a better one.', ['A pronoun that could mean two people? Replace it with the name (Skill 6).', 'A transition that doesn’t fit the meaning? Pick one from the right type (Skill 5).']],
    ['rearrange', 'ed-rearrange', 'Rearrange', 'Move sentences or ideas into a better order.', ['Try putting the dependent clause first for variety: Because it rained, the game moved inside.', 'Mix simple, compound, and complex sentences so your writing doesn’t sound choppy (Skill 7).']],
    ['trim', 'ed-remove-unnecessary-words', 'Remove unnecessary words', 'Keep it clear and short: cut words like very, really, just, kind of.', ['“very really good” → “excellent”', '“due to the fact that” → “because”']]
  ];
  function editPage() {
    var done = store.edit || {};
    page(['#', 'All skills'], '<div class="card"><h2>' + ico('ed-proofread', 'h2img') + 'Check your own writing</h2><p class="lead">Finished an essay or paragraph? Go through these 8 steps. Tick each one off as you do it.</p>' +
      '<div class="actions"><a class="btn primary" href="#proof">🔍 Practice: Proofread it (5 paragraphs)' + (best('proof') !== undefined ? ' · best ' + best('proof') + '%' : '') + '</a><button class="btn" id="edclr">↺ Start a new piece of writing</button></div></div>' +
      EDIT.map(function (e, i) {
        return '<div class="card edstep' + (done[e[0]] ? ' did' : '') + '"><label class="edtick"><input type="checkbox" data-e="' + e[0] + '"' + (done[e[0]] ? ' checked' : '') + '><span class="ednum">' + (i + 1) + '</span></label>' + ico(e[1], 'edimg') +
          '<div class="edbody"><h3 class="ch">' + e[2] + '</h3>' + sayBtn(e[2] + '. ' + e[3] + ' ' + e[4].join(' '), 'Read') + '<p>' + e[3] + (e[0] === 'spell' ? ' <a href="#mixups">See all the Mix-ups →</a>' : '') + '</p><ul class="small">' + e[4].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div></div>';
      }).join('') + '<div class="card" id="eddone" style="text-align:center' + (EDIT.every(function (e) { return done[e[0]]; }) ? '' : ';display:none') + '"><img class="scimg" src="img/great.svg" alt=""><div class="big" style="font-size:24px">All 8 steps done!</div><p>Your writing is ready to turn in.</p></div>');
    document.querySelectorAll('.edtick input').forEach(function (c) {
      c.onchange = function () { var d = store.edit || (store.edit = {}); d[c.getAttribute('data-e')] = c.checked; save(); c.closest('.edstep').classList.toggle('did', c.checked);
        var all = EDIT.every(function (e) { return d[e[0]]; }); document.getElementById('eddone').style.display = all ? '' : 'none'; if (all) confetti(); };
    });
    document.getElementById('edclr').onclick = function () { store.edit = {}; save(); editPage(); };
  }
  function toolbox() {
    var T = [['#writing', 'ed-insert', 'Writing workout', '8 sentences to type, 2 from each skill'], ['#cards', 's-sticky', 'Rule flashcards', CARDS.length + ' cards for Skills 5–8'], ['#pos', 'pos-noun', 'Parts of speech', 'Noun, verb, adverb… + quiz'], ['#punc', 'm-quotation-marks', 'Punctuation', 'Every mark + quiz'], ['#mixups', 'cw-their-there-theyre', 'Mix-ups', 'their/there/they’re… + quiz'], ['#more', 'gr-subject-verb-agreement', 'More grammar rules', 'verbs, plurals, modifiers… + quiz'], ['#rw', 'rd-main-idea', 'Reading and writing words', 'main idea, thesis, claim… + quiz'], ['#fig', 'fg-simile', 'Figurative language', 'simile, metaphor, idiom… + quiz'], ['#strategies', 'sg-trust-the-rule', 'Test strategies', '10 smart moves for any question'], ['#edit', 'ed-proofread', 'Check your writing', '8-step editing checklist'], ['#traps', 'pg-traps', 'Grammar Traps', TRAPS.length + ' common mistakes']];
    return '<h3 class="ch" style="margin:18px 0 8px">🧰 Toolbox</h3><div class="tools">' + T.map(function (t) { return '<a class="tool" href="' + t[0] + '">' + ico(t[1], 'toolimg') + '<b>' + t[2] + '</b><span>' + t[3] + '</span></a>'; }).join('') + '</div>';
  }

  /* ---------- the runner ---------- */
  function run(qs, opt) {
    if (!qs.length) return page(opt.back, '<div class="card" style="text-align:center"><h2>Nothing here yet</h2><p class="lead">Your teacher hasn’t opened any skills for this yet.</p></div>');      /* 2026-12-11: every skill closed */
    var i = 0, right = 0, fixed = 0, fT = 0, fR = 0, missed = [], roundTraps = {}, per = {}, total = qs.length, used = qs.map(function (q) { return q.item; });
    page(opt.back,
      '<div class="card"><div class="qtop"><span>' + esc(opt.title) + '</span><span id="cnt"></span></div><div class="bar"><i id="bar"></i></div><div id="qbox"></div><div id="fb"></div></div>');
    var qbox = document.getElementById('qbox'), fb = document.getElementById('fb');
    function mainNo() { var n = 0; for (var k = 0; k <= i; k++) if (!qs[k].follow) n++; return n; }
    function count() { document.getElementById('cnt').textContent = opt.test ? 'Question ' + mainNo() + ' of ' + total : (qs[i].follow ? '🔁 bonus · ' : '') + mainNo() + ' of ' + total + ' · ✅ ' + right; }
    function show() {
      stopTalk();
      var Q = qs[i];
      count();
      document.getElementById('bar').style.width = (100 * (mainNo() - 1) / total) + '%';
      fb.innerHTML = '';
      var tag = (Q.follow ? '<div class="qtag follow">🔁 Same idea, one more time</div> ' : '') + (opt.mixed ? '<div class="qtag" style="--uc:' + Q.skill.color + '">' + (Q.skill.num ? 'Skill ' + Q.skill.num + ' · ' : '') + esc(Q.act.title) + '</div>' : '');
      var prompt = Q.act.prompt && !(Q.act.id === 'fig' && Q.item[4]) ? '<div class="prompt">' + esc(Q.act.prompt) + '</div>' : '';
      qbox.innerHTML = tag + prompt + qb(qKey(Q), Q.skill.num ? 'Skill ' + Q.skill.num : Q.act.title) + '<div id="qin"></div>';
      var ctl = { first: !opt.noSecond, retry: function (hint) {
        ctl.first = false; stopTalk();
        fb.innerHTML = '<div class="msg hint">' + sayBtn(plain('Not quite. Try again. ' + hint)) + ico('nv-hints', 'himg') + '<b>Not quite. Try again!</b> ' + hint + '</div>' + stratChip(stratFor(Q));
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        autoSay(fb, 'all');
      } };
      R[Q.act.type](Q, document.getElementById('qin'), function (ok, html, rightText, pick) {
        var first = opt.noSecond ? true : ctl.first, pic = ''; try { pic = visual(Q, ok, pick); } catch (e) { pic = ''; }
        var hitTrap = ok && first ? null : trapHit(Q, pick), mainTrap = trapsOf(Q.act, Q.item)[0];
        if (hitTrap) { trapNote(hitTrap, true); roundTraps[hitTrap] = (roundTraps[hitTrap] || 0) + 1; } else if (mainTrap) trapNote(mainTrap, false);
        if (!Q.follow || ok && first) bankNote(Q, ok && first);
        if (Q.follow) { fT++; if (ok) fR++; }
        else if (ok && first) right++;
        else { if (ok) fixed++; missed.push({ Q: Q, right: rightText, html: html + pic, fixed: ok }); }
        if (opt.test) {      /* practice test: no feedback until the end */
          var P = per[Q.skill.id] = per[Q.skill.id] || { n: 0, r: 0 }; P.n++; if (ok && first) P.r++;
          i++; if (i < qs.length) show(); else finish(); return;
        }
        var follow = '';
        if (!(ok && first) && !Q.follow && !opt.noFollow) { var f = followUp(Q, used); if (f) { used.push(f.item); qs.splice(i + 1, 0, f); follow = '<div class="nextup">🔁 Next: one more question on the same idea.</div>'; } }
        count();
        var head = ok ? (first ? pickCheer() : '✅ Got it on the second try!') : '❌ Not quite.';
        fb.innerHTML = '<div class="msg ' + (ok ? 'good' : 'bad') + '">' + sayBtn(plain((ok ? 'Right! ' : 'Not quite. ') + html)) + '<b>' + head + '</b> ' + html + '</div>' + (hitTrap ? trapBadge(hitTrap) : '') + pic + follow +
          '<div class="actions"><button class="btn primary" id="nx">' + (i + 1 < qs.length ? 'Next →' : 'See my score') + '</button></div>';
        var nx = document.getElementById('nx'); nx.focus({ preventScroll: true });
        nx.onclick = function () { i++; if (i < qs.length) show(); else finish(); };
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        autoSay(fb, 'all');
      }, ctl);
      document.getElementById('qbox').scrollIntoView({ block: 'nearest' });
      autoSay(qbox, 'q');
    }
    function finish() {
      stopTalk();
      var pct = Math.round(100 * right / total);
      var before = earned(), prev = opt.key ? best(opt.key) : undefined;
      if (opt.key) setBest(opt.key, pct);
      var pbHtml = prev !== undefined && pct > prev ? '<div class="card newbadge">' + ico(pct > prev + 15 ? 'ac-improvement' : 'ac-personal-best', 'toolimg') + '<div><b>' + (pct > prev + 15 ? '📈 Big improvement!' : '🏅 Personal best!') + '</b><br><span class="small">You beat your old best of ' + prev + '%.</span></div></div>' : '';
      var newB = recordRound(opt, right, total, before), BN = {}; BADGES.forEach(function (b) { BN[b[0]] = b; });
      var badgeHtml = newB.length ? '<div class="card newbadge">' + newB.map(function (id) { return ico(BN[id][1], 'toolimg') + '<div><b>🏆 New badge: ' + esc(BN[id][2]) + '</b><br><span class="small">' + esc(BN[id][3]) + '</span></div>'; }).join('</div><div class="card newbadge">') + '</div>' : '';
      var testHtml = opt.test ? '<div class="card inner"><h3 class="ch">' + ico('nv-progress', 'h2img') + 'Your score on each skill</h3>' + GR.skills.filter(function (s) { return per[s.id]; }).map(function (s) {
        var P = per[s.id], p = Math.round(100 * P.r / P.n);
        return '<a class="prow" href="#s/' + s.id + '"><span class="pl">' + s.icon + ' Skill ' + s.num + ': ' + esc(s.name) + '</span><span class="pbar"><i style="width:' + p + '%"></i></span><span class="pv">' + P.r + '/' + P.n + '</span></a>'; }).join('') +
        '<p class="small">Tap a skill to review its notes. Every question you missed is explained below, and they are saved to Review my mistakes.</p></div>' : '';
      var left = Object.keys(bank()).length;
      var reviewHtml = opt.review ? '<div class="card inner" style="text-align:center">' + ico('nv-review', 'himg') + (left ? '<b>' + left + ' question' + (left === 1 ? '' : 's') + ' left</b> on your list. The ones you got right on the first try are gone!' : '<b>Your list is empty!</b> You fixed every mistake.') + '</div>' : '';
      var dailyHtml = opt.daily ? '<div class="card inner" style="text-align:center">' + ico('nv-daily-practice', 'himg') + '<b>Daily practice done!</b> Streak: <b>' + streak() + ' day' + (streak() === 1 ? '' : 's') + '</b>. Come back tomorrow to keep it going.</div>' : '';
      var msg = pct >= 90 ? 'Amazing! You’ve got this.' : pct >= 75 ? 'Nice work! Look over the ones you missed.' : pct >= 50 ? 'Getting there. Read the notes again, then try another round.' : 'Keep going! Re-read the notes for this skill, then try again.';
      if (opt.test && pct < 90) msg = 'Look at your score on each skill below and practice your lowest one first.';
      var extra = [fixed ? '✅ ' + fixed + ' more fixed on the second try' : '', fT ? '🔁 same-idea questions: ' + fR + ' of ' + fT + ' right' : ''].filter(Boolean).join(' · ');
      var miss = missed.length ? '<div class="card inner missed"><h3 class="ch">Look these over</h3>' + missed.map(function (m) {
        return '<div class="mrow"><div><div class="mq">' + (m.fixed ? '<span class="fixtag">fixed on try 2</span> ' : '') + esc(qLabel(m.Q)) + '</div>' + (m.right ? '<div class="ma">✅ ' + esc(m.right) + '</div>' : '') + '<div class="mw">' + m.html + '</div></div></div>';
      }).join('') + '</div>' : '';
      var rt = Object.keys(roundTraps).sort(function (a, b) { return roundTraps[b] - roundTraps[a]; });
      var by = rt.length ? '<div class="card inner"><b>' + ico('pg-traps', 'himg') + 'Traps you fell into this round</b>' + rt.map(function (id) { return trapRow(id, true).replace('<b>' + esc(TRAP[id].name) + '</b>', '<b>' + esc(TRAP[id].name) + '</b> <span class="tcount">×' + roundTraps[id] + ' this round</span>'); }).join('') + '</div>' : '';
      if (opt.mixed && missed.length) {
        var cnt = {}; missed.forEach(function (m) { cnt[m.Q.skill.id] = (cnt[m.Q.skill.id] || 0) + 1; });
        by += '<div class="card inner"><b>Study these next:</b><div class="chips">' + Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; }).filter(function (id) { return skill(id) || TOOLPAGE[id]; }).map(function (id) { var s = skill(id); if (!s) return '<a class="chipbtn" href="' + TOOLPAGE[id][0] + '">' + TOOLPAGE[id][1] + ' (' + cnt[id] + ' missed)</a>'; return '<a class="chipbtn" href="#s/' + id + '">' + s.icon + ' Skill ' + s.num + ': ' + esc(s.name) + ' (' + cnt[id] + ' missed)</a>'; }).join('') + '</div></div>';
      }
      page(opt.back, '<div class="card"><div class="score">' + (pct === 100 ? ico('ac-perfect-score', 'scimg') : pct >= 90 ? ico('ac-awesome-work', 'scimg') : pct < 50 ? '<img class="scimg" src="img/tryagain.svg" alt="">' : '') + '<div class="big">' + right + ' / ' + total + '</div><div>' + pct + '% on the first try · ' + msg + '</div>' + (extra ? '<div class="small" style="margin-top:4px">' + extra + '</div>' : '') + '</div>' +
        '<div class="actions" style="justify-content:center">' + (missed.length ? '<button class="btn primary" id="redo">' + ico('nv-try-again', 'btnimg') + 'Practice the ' + missed.length + ' I missed</button>' : '') + '<button class="btn' + (missed.length ? '' : ' primary') + '" id="again">Another round</button><a class="btn" href="' + opt.back[0] + '">' + esc(opt.back[1]) + '</a></div></div>' + pbHtml + testHtml + badgeHtml + reviewHtml + dailyHtml + by + miss);
      document.getElementById('again').onclick = function () { opt.again(); };
      var redo = document.getElementById('redo');
      if (redo) redo.onclick = function () {
        var again = function () { run(shuffle(missed.map(function (m) { return { skill: m.Q.skill, act: m.Q.act, item: m.Q.item }; })), { mixed: opt.mixed || missed.some(function (m) { return m.Q.act !== missed[0].Q.act; }), title: 'Practice what I missed', key: null, back: opt.back, again: again }); };
        again();
      };
      if (pct >= 90) confetti();
    }
    show();
  }
  var CHEERS = ['✅ Yes!', '✅ Right!', '✅ Nice!', '✅ Exactly!', '✅ You got it!'];
  function pickCheer() { return CHEERS[Math.floor(Math.random() * CHEERS.length)]; }
  function confetti() {
    var c = document.createElement('div'); c.className = 'confetti';
    var cols = ['#f2668b', '#f5c537', '#3ecf8e', '#a685f2', '#4ab0f5'];
    for (var i = 0; i < 70; i++) { var b = document.createElement('i'); b.style.left = Math.random() * 100 + 'vw'; b.style.background = cols[i % 5]; b.style.animationDelay = Math.random() * .8 + 's'; c.appendChild(b); }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 3500);
  }

  /* keyboard: 1-4 / A-D pick a choice, Enter = next */
  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return;
    var k = e.key.toLowerCase(), n = '1234abcd'.indexOf(k);
    if (n >= 0) { var cs = app.querySelectorAll('.choice:not(:disabled)'); var b = cs[n % 4]; if (b && !app.querySelector('.bins.many')) { b.click(); e.preventDefault(); } }
    if (k === 'enter') { var nx = document.getElementById('nx'); if (nx && document.activeElement !== nx) { nx.click(); e.preventDefault(); } }
  });

  /* ---------- router ---------- */
  /* ---------- 2026-12-11 shared study tools (kit/arcade.js, kit/present.js): this site's multiple-choice items and rule cards in the kit's common format ---------- */
  function kOff(h) { var F = window.ASLF; return !!(F && F.hit && !(F.teacher && !F.preview) && F.hit(h)); }
  function kItems(s) {      // the same multiple-choice items the worksheet uses (no picture choices, no reading passages); hidden questions stay out
    var out = []; s.acts.forEach(function (a) { if (a.type === 'mc' && !a.cimg) its(s, a).forEach(function (it) { if (it[4]) return;
      var qt = it[0].replace(/^Which is (correct|punctuated correctly)\?$/, 'Which sentence is punctuated correctly?'), qh = blanked(qt);
      if (a.hl) qh = qh.replace(/\[([^\]]+)\]/, '<mark class="hl">$1</mark>');
      out.push({ q: (a.prompt && !/^Which/.test(qt) ? '<span style="display:block;font-size:.8em;font-weight:600;opacity:.8;margin-bottom:4px">' + esc(a.prompt) + '</span>' : '') + qh,
        c: [it[1]].concat(it[3].map(function (w) { return w[0]; })).map(esc), a: 0, why: it[2], whys: [it[2]].concat(it[3].map(function (w) { return w[1]; })) }); }); });
    return out;
  }
  function arcadeTiles(post) { return window.KARC ? [{ href: '#arcade/drag' + post, icon: KARC.tile('write', 'drag').icon, name: KARC.tile('write', 'drag').name, sub: KARC.tile('write', 'drag').sub }, { href: '#arcade/cones' + post, icon: KARC.tile('write', 'cones').icon, name: KARC.tile('write', 'cones').name, sub: KARC.tile('write', 'cones').sub }] : []; }
  function kitTool(h) {
    var arcade = h[0] === 'arcade', id = arcade ? h[2] : h[1], s = id ? skill(id) : null;
    if (id && (!s || !skillOpen(s))) return page(['#', 'All skills'], '<div class="card" style="text-align:center"><h2>Not open yet</h2><p class="lead">Your teacher hasn’t opened this skill yet.</p></div>');
    var back = s ? ['#s/' + s.id, 'Skill ' + s.num] : ['#', 'All skills'];
    page(null, '<div id="kit-tool"></div>'); var el = document.getElementById('kit-tool');
    if (arcade && window.KARC) return KARC.mount(el, { theme: 'write', game: h[1], title: s ? 'Skill ' + s.num + ': ' + s.name : 'Skills 5–8', back: back, readAloud: true, other: '#arcade/' + (h[1] === 'cones' ? 'drag' : 'cones') + (s ? '/' + s.id : ''),
      items: (s ? [s] : openSkills().filter(function (x) { return typeof x.num === 'number'; })).reduce(function (a, x) { return a.concat(kItems(x)); }, []) });
    if (!arcade && window.KPRES && s && !kOff('#cards/' + s.id)) return KPRES.mount(el, { title: 'Skill ' + s.num + ' rule cards: ' + s.name, back: back, readAloud: true, labels: ['Question', 'Answer'],
      cards: CARDS.filter(function (c) { return c[0] === s.id && !qo(c[1]); }).map(function (c) { return [c[1], c[2] + (c[3] ? '<br><span style="display:block;font-size:.7em;font-weight:500;opacity:.85;margin-top:.6em">Example: ' + c[3] + '</span>' : '')]; }) });
    return page(['#', 'All skills'], '<div class="card">This tool could not load. Check the internet and try again.</div>');
  }
  /* 👥 Class games + 🎮 solo games (2026-12-11): the shared pack ../kit/classpack.js (5 games on the Skills 5-8 multiple-choice practice), loaded the first time.
     #classgames = the projector, #join = students join with a code, #solo = play alone. Teacher Portal ids: classgames, sologames. */
  function gamesCard() { return '<div class="sem">Games</div><div class="card"><p class="small" style="margin-top:0">Play solo any time, at your own pace. Or play together in class: your teacher puts a game on the board, and you join with a code.</p><div class="actions" style="margin-top:0"><a class="btn primary" href="#join">🙋 Join a class game</a><a class="btn" href="#solo">🎮 Play solo</a><a class="btn ghost" href="#classgames">📽️ Run a class game (teachers)</a></div></div>'; }
  function classPack(mode) {
    var cfg = { site: 'grammar', name: 'English 3 Grammar', url: 'asl.cool/grammar',
      units: GR.skills.filter(function (s) { return typeof s.num === 'number' && skillOpen(s); }).map(function (s) { return { id: s.id, name: 'Skill ' + s.num + ': ' + s.name }; }),
      bank: function (ids) { var out = []; GR.skills.forEach(function (s) { if (ids.indexOf(s.id) < 0) return; s.acts.forEach(function (a) { if (a.type !== 'mc' || a.cimg) return; its(s, a).forEach(function (it) {
        var qt = esc(it[0]); if (a.hl) qt = qt.replace(/\[([^\]]+)\]/, '<b>“$1”</b>');
        var pre = (it[4] ? '<div style="font-size:.78em;font-weight:400;margin-bottom:6px">' + esc(it[4]) + '</div>' : '') + (a.prompt && !/^Which/.test(it[0]) ? '<div style="font-size:.8em;opacity:.85">' + esc(a.prompt) + '</div>' : '');
        out.push({ q: pre + qt, c: [esc(it[1])].concat(it[3].map(function (w) { return esc(w[0]); })), a: 0, w: [it[2]].concat(it[3].map(function (w) { return w[1]; })), why: it[2], unit: s.id }); }); }); }); return out; } };
    if (window.CLASSPACK) return CLASSPACK.open(app, mode, cfg);
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = '../kit/classpack.js?v=2';
    sc.onload = function () { CLASSPACK.open(app, mode, cfg); }; sc.onerror = function () { app.innerHTML = '<div class="card">The games could not load. Check the internet and try again. <a href="#">Home</a></div>'; };
    document.body.appendChild(sc);
  }
  function route() {
    stopTalk();
    var h = location.hash.replace(/^#\/?/, '').split('/');
    if (h[0] === 'go') return home(h.slice(1));
    if (h[0] === 'all') return homeAll();
    if (h[0] === 'classgames' || h[0] === 'solo' || /^join/.test(h[0])) return classPack(h[0] === 'classgames' ? 'host' : h[0] === 'solo' ? 'solo' : 'join');
    if (h[0] === 's' && skill(h[1])) return skillPage(h[1], h[2] || '');
    if (h[0] === 'a') {
      var s = skill(h[1]), a = s && act(s, h[2]);
      if (a) { var go = function () { run(actQuestions(s, a), { title: 'Skill ' + s.num + ' · ' + a.title, key: s.id + ':' + a.id, back: ['#s/' + s.id, 'Skill ' + s.num + ': ' + s.name], again: go }); }; return go(); }
    }
    if (h[0] === 'arcade' || h[0] === 'present') return kitTool(h);
    if (h[0] === 'traps') return trapsPage();
    if (h[0] === 'pos') return posPage();
    if (h[0] === 'punc') return puncPage();
    if (h[0] === 'edit') return editPage();
    if (h[0] === 'mixups') return mixPage();
    if (h[0] === 'more') return morePage();
    if (h[0] === 'progress') return progressPage();
    if (h[0] === 'settings') return settingsPage();
    if (h[0] === 'guide') return guidePage();
    if (h[0] === 'worksheet') return worksheetPage(h[1] === undefined ? null : h[1]);
    if (h[0] === 'report') return reportPage();
    if (h[0] === 'sheet') return sheetPage();
    if (h[0] === 'cards') return cardsPage(h[1] && skill(h[1]) ? h[1] : null);
    if (h[0] === 'review') return reviewRun();
    if (h[0] === 'strategies') return stratPage();
    if (h[0] === 'cert') return certPage(h[1]);
    if (h[0] === 'badges') return badgesPage();
    if (h[0] === 'daily') { var goD = function () { run(dailyQs(), { mixed: true, daily: true, title: '📅 Daily practice', key: null, back: ['#', 'All skills'], again: goD }); }; return goD(); }
    if (h[0] === 'challenge') { var goC = function () { run(challengeQs(), { mixed: true, noSecond: true, noFollow: true, title: '⛰️ Challenge round', key: 'challenge', back: ['#', 'All skills'], again: goC }); }; return goC(); }
    if (h[0] === 'morequiz') { var goR = function () { run(shuffle(its(MORESKILL, MOREACT)).slice(0, 10).map(function (it) { return q(MORESKILL, MOREACT, it); }), { title: '📏 More grammar', key: 'more', back: ['#more', 'More grammar rules'], again: goR }); }; return goR(); }
    if (h[0] === 'rw') return rwPage();
    if (h[0] === 'proof') { var goP = function () { run(shuffle(its(PROOFSKILL, PROOFACT)).slice(0, 5).map(function (it) { return q(PROOFSKILL, PROOFACT, it); }), { title: '🔍 Proofread it', key: 'proof', noFollow: true, back: ['#edit', 'Check your writing'], again: goP }); }; return goP(); }
    if (h[0] === 'writing') { var goW = function () { var qs = []; openSkills().forEach(function (s) { var pool = []; s.acts.forEach(function (a) { if (/^w/.test(a.type)) its(s, a).forEach(function (it) { pool.push(q(s, a, it)); }); }); shuffle(pool).slice(0, 2).forEach(function (x) { qs.push(x); }); }); run(qs, { title: '⌨️ Writing workout', key: 'writing', mixed: true, noFollow: true, back: ['#', 'All skills'], again: goW }); }; return goW(); }
    if (h[0] === 'build') { var goB = function () { run(shuffle(its(RWSKILL, BUILDACT)).slice(0, 5).map(function (it) { return q(RWSKILL, BUILDACT, it); }), { title: '🧱 Build a paragraph', key: 'build', noFollow: true, back: ['#rw', 'Reading and writing words'], again: goB }); }; return goB(); }
    if (h[0] === 'fig') return figPage();
    if (h[0] === 'figquiz') { var goF = function () { run(shuffle(its(FIGSKILL, FIGACT)).slice(0, 10).map(function (it) { return q(FIGSKILL, FIGACT, it); }), { title: '🎭 Figurative language', key: 'fig', back: ['#fig', 'Figurative language'], again: goF }); }; return goF(); }
    if (h[0] === 'rwquiz') { var goRW = function () { run(shuffle(its(RWSKILL, RWACT)).slice(0, 10).map(function (it) { return q(RWSKILL, RWACT, it); }), { title: '📖 Reading and writing words', key: 'rw', back: ['#rw', 'Reading and writing words'], again: goRW }); }; return goRW(); }
    if (h[0] === 'mixquiz') { var goM = function () { run(shuffle(its(MIXSKILL, MIXACT)).slice(0, 10).map(function (it) { return q(MIXSKILL, MIXACT, it); }), { title: '🔀 Mix-ups', key: 'mixups', back: ['#mixups', 'Mix-ups'], again: goM }); }; return goM(); }
    if (h[0] === 'puncquiz') { var goU = function () { run(shuffle(its(PUNSKILL, PUNACT)).slice(0, 10).map(function (it) { return q(PUNSKILL, PUNACT, it); }), { title: '✏️ Punctuation', key: 'punc', back: ['#punc', 'Punctuation refresher'], again: goU }); }; return goU(); }
    if (h[0] === 'posquiz') { var goP = function () { run(shuffle(its(POSSKILL, POSACT)).slice(0, 10).map(function (it) { return q(POSSKILL, POSACT, it); }), { title: '🧩 Parts of speech', key: 'pos', back: ['#pos', 'Parts of speech'], again: goP }); }; return goP(); }
    if (h[0] === 'trap' && TRAP[h[1]]) {
      var T = TRAP[h[1]];
      var go3 = function () { var pool = shuffle(trapPool(T.id)).slice(0, 8); run(pool, { mixed: pool.some(function (q) { return q.act !== pool[0].act; }), title: T.icon + ' ' + T.name, key: 'trap:' + T.id, back: ['#traps', 'Grammar Traps'], again: go3 }); };
      return go3();
    }
    if (h[0] === 'test') {
      var goT = function () { run(shuffle([].concat.apply([], openSkills().map(function (s) { return mixQuestions([s], 5); }))), { mixed: true, test: true, noSecond: true, noFollow: true, title: '📝 Practice test: Skills 5–8', key: 'testmode', back: ['#', 'All skills'], again: goT }); };
      return goT();
    }
    if (h[0] === 'mix') {
      var one = h[1] && skill(h[1]);
      var go2 = function () {
        run(mixQuestions(one ? [one] : openSkills(), one ? 15 : 20), { mixed: true, title: one ? 'Skill ' + one.num + ' mixed practice' : 'Skills 5–8 Test Practice', key: 'mix:' + (one ? one.id : 'all'), back: one ? ['#s/' + one.id, 'Skill ' + one.num + ': ' + one.name] : ['#', 'All skills'], again: go2 });
      };
      return go2();
    }
    home([]);
  }
  window.addEventListener('hashchange', route);
  applySettings();
  route();
})();
