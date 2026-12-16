/* asl.cool/forensics — engine (Forensic Science study site, 2026-12-11; copied from the algebra2 engine).
   Diagrams come from dia.js (FS.dia), real-case pages from cases.js (FS.cases).
   Built on the shared asl.cool student kit (/kit/) and Colleen's design standards (dev/UNIVERSAL-DESIGN.md):
   Home → Unit → Lesson or Activity → Results → recommended next. No sign-in: progress stays in this browser. */
(function () {
  var app = document.getElementById('app');
  var KEY = 'aslcool-forensics-v1';
  var store = { read: {}, tq: {}, miss: {}, best: {}, cards: {}, daily: {}, cur: null, finalU: null };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) for (var k in store) if (sv[k] != null) store[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  var spot = window.KIT ? KIT.spot('forensics') : { save: function () {}, get: function () { return null; } };
  var I = window.KICON || function () { return ''; };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function glue(s) { return String(s).replace(/([)\d\w])°/g, '$1\u2060°').replace(/m∠/g, 'm\u2060∠\u2060'); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  var UNITS = [null,
    { n: 1, name: 'Death', blurb: 'Manner, cause, and mechanism; livor, rigor, and algor mortis; decomposition; blowflies and degree days.' },
    { n: 2, name: 'Intro to Forensics', blurb: 'Observation, eyewitnesses, deductive reasoning, the 7 S’s of crime scene investigation, evidence types, and the courtroom.' },
    { n: 3, name: 'Anthropology', blurb: 'Bones, the skull, sutures, the pelvis, height from long bones, and building a biological profile.' },
    { n: 4, name: 'Trace Evidence', blurb: 'Hair, fibers, and fingerprints: structure, analysis, patterns, minutiae, and developing prints.' }
  ];
  var ALLU = [1, 2, 3, 4];
  // the real final: 25 multiple-choice questions, weighted like one unit test; this mix follows the class time on each unit
  var BLUEPRINT = { 1: 6, 2: 7, 3: 5, 4: 7 };
  // drawn unit icons (24×24 line art, like the kit's activity icons)
  var UICON = {
    1: '<path d="M7 21h10M9 21V9a3 3 0 0 1 6 0v12"/><path d="M12 3v3M10.5 4.5h3"/><path d="M5 21V14h2M19 21v-7h-2"/>',
    2: '<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L21 21"/><path d="M7.5 10h5M10 7.5v5"/>',
    3: '<path d="M8 4c-2.5 0-4 2-4 5 0 2 1 3.5 2.5 4.2V17h11v-3.8C19 12.5 20 11 20 9c0-3-1.5-5-4-5H8z"/><circle cx="9" cy="10" r="1.6"/><circle cx="15" cy="10" r="1.6"/><path d="M11 14l1-1.5 1 1.5M9 17v3M12 17v3M15 17v3"/>',
    4: '<path d="M12 3c-4 0-7 3-7 7v4"/><path d="M12 6c-2.5 0-4 2-4 4.5V16"/><path d="M12 9c-.9 0-1.5.7-1.5 1.5V19"/><path d="M14 10.5V17c0 2-1 3-2 4"/><path d="M17 9.5V15c0 2.5-1 4.5-2.5 6"/><path d="M19 11v2"/>'
  };
  function uicon(n, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + UICON[n] + '</svg>'; }
  function uc(n) { return 'var(--u' + n + ')'; }

  /* ---------- content index ---------- */
  function U(n) { return FS.U[n] || { lessons: [], q: [], cards: [], traps: [] }; }
  function ready(n) { return !!(FS.U[n] && FS.U[n].q && FS.U[n].q.length); }
  function unitOpen(id) { return !window.ASLF || window.ASLF.show(id); } // 2026-12-11 Teacher Portal: closed units stay out of mixed practice
  function uOpen(n) { return unitOpen('u' + n); }
  var Q = {}, LESS = {}, ORDER = [];
  ALLU.forEach(function (n) {
    U(n).lessons.forEach(function (L, i) { LESS[L.id] = { u: n, i: i, L: L }; ORDER.push(L.id); });
    U(n).q.forEach(function (x) {
      var key = x.t + ':' + hash(x.q + '|' + x.c[0]);
      Q[key] = { key: key, u: n, t: x.t, q: x.q, f: x.f, h: x.h, sol: x.sol || [], lvl: x.lvl || 1, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) };
    });
  });
  // real-case questions (cases.js): practiced on the case pages, in Practice Missed Questions, and in the Daily 10
  var CASE = {};
  (FS.cases || []).forEach(function (cs) {
    CASE[cs.id] = cs;
    (cs.q || []).forEach(function (x) {
      var key = 'case-' + cs.id + ':' + hash(x.q + '|' + x.c[0]);
      Q[key] = { key: key, u: cs.u, t: x.t, cs: cs.id, q: x.q, f: x.f, h: x.h, sol: x.sol || [], lvl: x.lvl || 1, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) };
    });
  });
  function qo(t) { return !!(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); } // per-question switch (2026-12-11): a teacher hid this question
  function qb(t, u) { return window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }
  function qOf(filter) { var out = []; for (var k in Q) if (uOpen(Q[k].u) && !qo(Q[k].q) && filter(Q[k])) out.push(Q[k]); return out; }
  function lname(id) { var x = LESS[id]; return x ? x.L.h : id; }

  /* ---------- progress (this browser only) ---------- */
  function rec(it, ok) {
    var t = store.tq[it.t] || []; t.push(ok ? 1 : 0); if (t.length > 12) t = t.slice(-12); store.tq[it.t] = t;
    if (!ok) store.miss[it.key] = 0;
    else if (store.miss[it.key] != null) { store.miss[it.key]++; if (store.miss[it.key] >= 2) delete store.miss[it.key]; }
    save();
  }
  function tstat(id) {
    var t = store.tq[id] || [], n = t.length, r = t.reduce(function (a, b) { return a + b; }, 0), last = t.slice(-10), lr = last.reduce(function (a, b) { return a + b; }, 0);
    if (n >= 8 && lr / last.length >= 0.85) return { k: 'mastered', label: '★ Mastered', n: n, r: r };
    if (n >= 4 && lr / last.length < 0.7) return { k: 'more', label: '! Needs more practice', n: n, r: r };
    if (store.read[id] && n >= 4) return { k: 'done', label: '✓ Completed', n: n, r: r };
    if (store.read[id] || n) return { k: 'going', label: '◐ In progress', n: n, r: r };
    return { k: 'new', label: '○ Not started', n: 0, r: 0 };
  }
  function badge(s) { return '<span class="k-status k-' + s.k + '">' + s.label + '</span>'; }
  function missKeys(u) { return Object.keys(store.miss).filter(function (k) { return Q[k] && uOpen(Q[k].u) && !qo(Q[k].q) && (!u || Q[k].u === u); }); }

  /* ---------- read aloud ---------- */
  var voice = null, talking = null;
  function pickVoice() { if (!window.speechSynthesis) return; var vs = speechSynthesis.getVoices().filter(function (v) { return /^en[-_]US/i.test(v.lang); }); voice = vs.filter(function (v) { return /Samantha|Google US English|Aria|Jenny|Natural/i.test(v.name); })[0] || vs[0] || null; }
  if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
  function plain(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).replace(/<sup>2<\/sup>/g, ' squared ').replace(/<sup>3<\/sup>/g, ' cubed ').replace(/<sup>([^<]+)<\/sup>/g, ' to the power $1 ').replace(/<br\s*\/?>/gi, '. ').replace(/<\/(li|div|p|tr|h3)>/gi, '. ').replace(/<\/t[dh]>/gi, ', ')
      .replace(/<span class="ov">/g, ' segment ').replace(/<span class="ray">/g, ' ray ').replace(/<span class="line">/g, ' line ');
    return d.textContent
      .replace(/m∠/g, ' the measure of angle ').replace(/∠/g, ' angle ').replace(/△/g, ' triangle ').replace(/≅/g, ' is congruent to ').replace(/≇/g, ' is not congruent to ')
      .replace(/∥/g, ' is parallel to ').replace(/⊥/g, ' is perpendicular to ').replace(/≠/g, ' is not equal to ').replace(/≈/g, ' is about ').replace(/≤/g, ' is at most ').replace(/≥/g, ' is at least ')
      .replace(/√/g, ' the square root of ').replace(/π/g, ' pi ').replace(/°/g, ' degrees ').replace(/(\d)\s*−\s*(\d)/g, '$1 minus $2').replace(/−/g, ' negative ').replace(/→/g, ' approaches ').replace(/↔/g, ' ')
      .replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/²/g, ' squared ').replace(/³/g, ' cubed ').replace(/⁴/g, ' to the fourth ').replace(/±/g, ' plus or minus ').replace(/∞/g, ' infinity ').replace(/∘/g, ' composed with ').replace(/\b([fgh])\(/g, '$1 of (').replace(/∛/g, ' the cube root of ').replace(/∜/g, ' the fourth root of ').replace(/([A-Z])'/g, '$1 prime ')
      .replace(/\b(SSS|SAS|ASA|AAS|SSA|AAA|HL|CPCTC)\b/g, function (m) { return m.split('').join(' '); })
      .replace(/\b([A-Z])([A-Z])([A-Z])?([A-Z])?\b/g, function (m) { return /^(II|IV|VI|OK|USA|ASL|AM|PM|UND|GCF|FOIL|LCD)$/.test(m) ? m : m.split('').join(' '); })
      .replace(/\s+/g, ' ').trim();
  }
  function say(text, btn) {
    if (!window.speechSynthesis) { alert('Read Aloud is not available in this browser.'); return; }
    if (speechSynthesis.speaking && talking === btn) { stopTalk(); return; }
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text); if (voice) u.voice = voice; u.rate = 0.92;
    u.onend = u.onerror = function () { if (talking === btn) mark(null); };
    mark(btn); speechSynthesis.speak(u);
  }
  function mark(b) { if (talking) talking.classList.remove('on'); talking = b; if (b) b.classList.add('on'); }
  function stopTalk() { if (window.speechSynthesis) speechSynthesis.cancel(); mark(null); }
  function spk(html, label) { return '<button class="k-spk" type="button" data-say="' + esc(plain(html)) + '" aria-label="Read aloud' + (label ? ': ' + esc(label) : '') + '">🔊 <span>' + esc(label || 'Read Aloud') + '</span></button>'; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-say]'); if (b) { e.preventDefault(); say(b.getAttribute('data-say'), b); return; }
    var z = e.target.closest('.zoom'); if (z) { e.preventDefault(); openZoom(z); }
  });

  /* ---------- figures ---------- */
  var FIGS = [];
  function fig(f) { if (!f) return ''; var i = FIGS.push(f) - 1; var svg; try { svg = FS.dia(f); } catch (e) { return ''; } return '<button class="zoom" type="button" data-fig="' + i + '" aria-label="Enlarge the figure">' + svg + '<span class="zb" aria-hidden="true">Tap to enlarge</span></button>'; }
  function openZoom(z) {
    var f = FIGS[+z.getAttribute('data-fig')]; if (!f) return;
    var box = document.createElement('div'); box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Enlarged figure');
    box.innerHTML = FS.dia(f) + '<button class="k-btn k-primary" type="button">Close</button>';
    function close() { box.remove(); document.removeEventListener('keydown', key); z.focus(); }
    function key(e) { if (e.key === 'Escape') close(); }
    box.addEventListener('click', function (e) { if (e.target === box || e.target.tagName === 'BUTTON') close(); });
    document.addEventListener('keydown', key);
    document.body.appendChild(box); box.querySelector('button').focus();
  }

  function page(html, title) {
    stopTalk(); FIGS = [];
    app.innerHTML = html; symFix(app); window.scrollTo(0, 0);
    document.title = (title ? title + ' · ' : '') + 'Forensic Science Practice · asl.cool';
    var h = app.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); }
  }
  // math symbols (∠ ≅ ∥ ⊥ △) come out tiny in the Chromebook/Mac UI font: draw them in a math font, a little bigger
  function symFix(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return /[∠≅≇∥⊥△∼]/.test(n.nodeValue) && !n.parentNode.closest('svg,.sym,[data-say]') ? 1 : 3; } }), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) { var sp = document.createElement('span'); sp.innerHTML = esc(t.nodeValue).replace(/([∠≅≇∥⊥△∼])/g, '<span class="sym">$1</span>'); t.parentNode.replaceChild(sp, t); });
  }
  if (window.MutationObserver) new MutationObserver(function (ms) { ms.forEach(function (m) { [].forEach.call(m.addedNodes, function (x) { if (x.nodeType === 1 && !x.closest('.sym')) symFix(x); }); }); }).observe(app, { childList: true, subtree: true });
  function btn(href, text, level, icon) { return '<a class="k-btn k-' + (level || 'secondary') + '" href="' + href + '">' + (icon ? I(icon) + ' ' : '') + text + '</a>'; }
  function back(href, text) { return '<div class="k-bar"><a class="k-btn k-tertiary" href="' + href + '">← ' + esc(text) + '</a></div>'; }

  /* ---------- what to do next ---------- */
  function firstOpenLesson(u) {
    var ids = U(u).lessons.map(function (L) { return L.id; });
    for (var i = 0; i < ids.length; i++) if (!store.read[ids[i]]) return { href: '#/l/' + ids[i], why: 'Next lesson in Unit ' + u, label: 'Start Lesson ' + ids[i], name: lname(ids[i]) };
    for (i = 0; i < ids.length; i++) if (tstat(ids[i]).k === 'more') return { href: '#/p/' + ids[i], why: 'This lesson needs more practice', label: 'Practice ' + ids[i], name: lname(ids[i]) };
    for (i = 0; i < ids.length; i++) if ((store.tq[ids[i]] || []).length < 4) return { href: '#/p/' + ids[i], why: 'You read this lesson but have not practiced it yet', label: 'Practice ' + ids[i], name: lname(ids[i]) };
    if (store.best['t' + u] == null) return { href: '#/test/' + u, why: 'Every lesson in Unit ' + u + ' is done. Check yourself with the unit test.', label: 'Take the Unit ' + u + ' Test', name: 'Unit ' + u + ' Practice Test' };
    return null;
  }

  /* ================= HOME ================= */
  /* the Continue Learning / Start Studying card (shared by the chooser and View everything) */
  function startCard() {
    var s = spot.get(), h = '';
    var avail = ALLU.filter(ready);
    if (s && s.href) {
      h += '<section class="card next" style="--uc:' + uc(s.u || 1) + '" aria-label="Continue Learning"><span class="bigic">' + uicon(s.u || 1, 34) + '</span><div class="ntxt"><div class="label">Continue Learning</div><b>' + esc(s.label) + '</b><span class="where">' + esc(s.where || '') + '</span></div>' + btn(s.href, 'Continue Learning', 'primary') + '</section>';
    } else if (avail.length) {
      var f0 = U(avail[0]).lessons[0];
      h += '<section class="card next" style="--uc:' + uc(avail[0]) + '"><span class="bigic">' + uicon(avail[0], 34) + '</span><div class="ntxt"><div class="label">Start Studying</div><b>Lesson ' + f0.id + ': ' + esc(f0.h) + '</b><span class="where">Short lessons with pictures and worked examples, then practice with hints. Your progress saves on this device.</span></div>' + btn('#/l/' + f0.id, 'Start', 'primary') + '</section>';
    }
    return h;
  }
  /* 2026-12-12 home chooser (kit/path.js): one question at a time; the old full home page is #/all ("View everything") */
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
    if (!window.KPATH) return homeAll();
    var F = window.ASLF, nm = missKeys().length, units = ALLU.filter(ready).filter(uOpen);
    function T(href, icon, name, sub, best) { return { href: href, icon: I(icon), name: name, sub: sub, best: best }; }
    function show(id) { return !F || F.show(id); }
    function uOpts(post, sub) { return units.map(function (n) { return { key: 'u' + n, href: '#/' + post + n, icon: '<span style="color:' + uc(n) + '">' + uicon(n, 34) + '</span>', label: 'Unit ' + n + ': ' + UNITS[n].name, sub: sub(n) }; }); }
    var hasLabs = Object.keys(FS.labs || {}).length, cases = (FS.cases || []).length && show('cases');
    var tree = { q: 'What are you getting ready for?', opts: [
      units.length && show('final') ? { key: 'final', icon: '🎓', label: 'The Semester 1 final', sub: '25 multiple-choice questions from all 4 units', next: { q: 'How do you want to study for the final?', opts: [
        { key: 'learn', icon: I('book'), label: 'Go over what I need to know', sub: 'Lessons, words, and the real cases', title: 'Go over what you need to know', items: units.map(function (n) { return { href: '#/u/' + n, icon: '<span style="color:' + uc(n) + '">' + uicon(n, 26) + '</span>', name: 'Unit ' + n + ': ' + UNITS[n].name, sub: 'Short lessons with pictures' }; }).concat([T('#/vocab', 'book', 'Vocabulary and Rules', 'Look up any word, rule, or formula'), T('#/cards', 'cards', 'Flashcards', 'Vocabulary, rules, and numbers to know'), cases ? T('#/cases', 'book', 'Case Studies', 'The real cases from class') : null]) },
        { key: 'practice', icon: I('practice'), label: 'Practice questions', sub: 'A hint and the steps after every question', title: 'Practice questions', items: [T('#/final', 'test', 'Semester 1 Final Review', 'Pick the units and how many questions'), T('#/daily', 'review', 'Daily 10', dailyDone() ? 'Done today ✓ · do another round any time' : '10 questions picked for you'), T('#/missed', 'review', 'Practice Missed Questions' + (nm ? ' (' + nm + ')' : ''), nm ? 'Get each one right twice to clear it' : 'Questions you miss will wait here')] },
        { key: 'test', icon: I('test'), label: 'Test myself', sub: 'Like the real final, score at the end', title: 'Test yourself', items: [units.length === ALLU.length ? T('#/pfinal/1234/25', 'test', '25-Question Practice Final', 'Set up like the real test', store.best.final) : null].concat(units.map(function (n) { return T('#/test/' + n, 'test', 'Unit ' + n + ' Practice Test', '20 questions on ' + UNITS[n].name, store.best['t' + n]); }), [kitOn('printtest', 'KPRINT') ? T('#/printtest', 'test', 'Print a practice test', 'On paper, with an answer key') : null]) }
      ] } } : null,
      units.length ? { key: 'unit', icon: I('book'), label: 'A unit exam or lab practical', sub: 'Pick the unit, then learn, practice, or test', next: { q: 'Which unit?', opts: uOpts('u/', function (n) { var L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length; return rd + ' of ' + L.length + ' lessons read'; }) } } : null,
      units.length ? { key: 'quiz', icon: I('practice'), label: 'A quiz or a Kahoot review', sub: 'Quick mixed practice on one unit', next: { q: 'Which unit?', opts: uOpts('p/', function () { return '12 mixed questions, with hints'; }) } } : null,
      { key: 'class', icon: I('review'), label: 'Something from class', sub: 'Look up a word, flashcards, a case', title: 'Something from class', items: [T('#/vocab', 'book', 'Vocabulary and Rules', 'Look up any word, rule, or formula'), T('#/cards', 'cards', 'Flashcards', 'Vocabulary, rules, and numbers to know'), cases ? T('#/cases', 'book', 'Case Studies', 'The real cases from class, and the evidence that mattered') : null, T('#/daily', 'review', 'Daily 10', dailyDone() ? 'Done today ✓ · do another round any time' : '10 questions picked for you, about 5 minutes'), T('#/missed', 'review', 'Practice Missed Questions' + (nm ? ' (' + nm + ')' : ''), nm ? 'Get each one right twice to clear it' : 'Questions you miss will wait here'), hasLabs ? T('#/labs', 'lab', 'Hands-on Labs', 'Try the tools and see what changes') : null] },
      { key: 'play', icon: I('game'), label: 'I just want to play a game', sub: 'Solo, or with your class', next: { q: 'Who is playing?', opts: [
        { key: 'join', href: '#/join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' },
        { key: 'solo', icon: I('game'), label: 'Just me', sub: 'Games on your units', title: 'Games to play on your own', items: [T('#/solo', 'game', 'Play Solo', '5 games on your units, at your own pace')].concat(arcadeTiles('').map(function (t) { return T(t.href, 'game', t.name, t.sub + ' (every open unit)'); })) }
      ] } },
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board', next: { q: 'What do you want to do?', opts: [
        { key: 'game', href: '#/classgames', icon: I('game'), label: 'Run a class game', sub: 'Students join on their own devices' },
        units.length && kitOn('present', 'KPRES') ? { key: 'cards', icon: I('cards'), label: 'Present a unit’s cards', sub: 'One big card at a time', next: { q: 'Which unit’s cards?', opts: uOpts('present/', function (n) { return U(n).cards.length + ' cards'; }) } } : null,
        kitOn('printtest', 'KPRINT') ? { key: 'print', href: '#/printtest', icon: '🖨️', label: 'Print a practice test', sub: 'New questions each time, with an answer key' } : null,
        cases ? { key: 'cases', href: '#/cases', icon: I('book'), label: 'Show a case study', sub: 'The real cases from class' } : null,
        hasLabs ? { key: 'labs', href: '#/labs', icon: I('lab'), label: 'Show a hands-on lab', sub: 'Try the tools together' } : null,
        { key: 'guide', href: 'teachers.html', icon: '📄', label: 'Teacher guide', sub: 'One page: what is on this site' }
      ] } }
    ] };
    page(KPATH.render({ base: '#/go', all: '#/all', key: 'forensics', path: path || [], tree: tree, top: startCard() }) +
      '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>');
  }
  function homeAll() {
    var h = (window.KPATH ? '<p style="margin:0 0 12px"><a class="k-btn k-secondary" href="#/go">🧭 Not sure where to start? Help me choose</a></p>' : '') + startCard();
    if (!window.ASLF || window.ASLF.show('final')) h += '<section class="card final"><span class="bigic">' + I('test') + '</span><div class="ntxt"><b>Semester 1 Final Review</b><span class="where">A 25-question practice final like the real one, or review just the units you pick.</span></div>' + btn('#/final', 'Start Final Review', 'secondary') + '</section>';
    var nm = missKeys().length;
    h += '<div class="label sec">Recommended Review</div><div class="ways">' +
      way('#/daily', 'review', 'Daily 10', dailyDone() ? 'Done today ✓ · do another round any time' : '10 questions picked for you, about 5 minutes') +
      way('#/missed', 'review', 'Practice Missed Questions' + (nm ? ' (' + nm + ')' : ''), nm ? 'Get each one right twice to clear it' : 'Questions you miss will wait here') + '</div>';
    h += '<div class="label sec">Units</div><div class="units">' + ALLU.map(function (n) {
      var u = UNITS[n], L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length, best = store.best['t' + n];
      if (!ready(n)) return '<div class="utile" style="--uc:' + uc(n) + ';opacity:.6"><span class="bigic">' + uicon(n, 34) + '</span><div><div class="un">Unit ' + n + '</div><h3>' + u.name + '</h3><p>Coming soon.</p></div></div>';
      return '<a class="utile" style="--uc:' + uc(n) + '" href="#/u/' + n + '"><span class="bigic">' + uicon(n, 34) + '</span><div><div class="un">Unit ' + n + '</div><h3>' + u.name + '</h3><p>' + u.blurb + '</p>' +
        '<span class="k-status ' + (rd === L.length && L.length ? 'k-done' : rd ? 'k-going' : 'k-new') + '">' + rd + ' of ' + L.length + ' lessons read</span>' + (best != null ? ' <span class="k-status k-done">Test best: ' + best + '%</span>' : '') + '</div></a>';
    }).join('') + '</div>';
    h += KG.home();
    h += '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>';
    page(h);
  }
  function way(href, icon, b, small) { return '<a class="way" href="' + href + '"><span class="wi">' + I(icon) + '</span><span><b>' + b + '</b><small>' + small + '</small></span></a>'; }

  /* ================= UNIT ================= */
  function unitPage(n) {
    var u = UNITS[n]; if (!u || !ready(n)) return home();
    var L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length;
    var prac = L.filter(function (x) { return (store.tq[x.id] || []).length >= 4; }).length, best = store.best['t' + n];
    var nx = firstOpenLesson(n), nm = missKeys(n).length;
    var h = back('#/', 'Home') + '<div class="uhead" style="--uc:' + uc(n) + '"><span class="bigic">' + uicon(n, 40) + '</span><div><div class="label" style="margin:0">Unit ' + n + '</div><h2>' + u.name + '</h2></div></div>' +
      '<p class="lead">' + u.blurb + '</p><div class="uprog" style="margin:-8px 0 16px"><span>' + rd + ' of ' + L.length + ' lessons read</span><span>' + prac + ' of ' + L.length + ' lessons practiced</span>' + (best != null ? '<span>Unit test best: ' + best + '%</span>' : '') + '</div>';
    if (nx) h += '<div class="k-next" style="--k-accent:' + uc(n) + '"><p class="k-why">Recommended next: ' + esc(nx.why) + '</p><div class="row"><a class="k-btn k-primary" href="' + nx.href + '">' + esc(nx.label) + '</a><span>' + esc(nx.name) + '</span></div></div>';
    else h += '<div class="k-next"><p class="k-why">You finished every lesson and the unit test. Keep it fresh with mixed practice or move on to the next unit.</p><div class="row">' + btn('#/p/' + n, 'Mixed Practice', 'primary', 'practice') + (ready(n + 1) ? btn('#/u/' + (n + 1), 'Go to Unit ' + (n + 1)) : '') + '</div></div>';
    h += '<h3 class="sec">' + I('book') + ' Learn</h3><ul class="list" style="--uc:' + uc(n) + '">' + L.map(function (x) {
      var st = tstat(x.id);
      return '<li class="litem"><span class="lnum">' + x.id + '</span><span class="lname"><a href="#/l/' + x.id + '">' + esc(x.h) + '</a></span>' + badge(st) +
        '<span class="row"><a class="k-btn k-secondary" href="#/l/' + x.id + '">Lesson</a><a class="k-btn k-secondary" href="#/p/' + x.id + '">Practice</a></span></li>';
    }).join('') + '</ul>';
    h += '<h3 class="sec">' + I('practice') + ' Practice and Review</h3><div class="grp">' +
      way('#/p/' + n, 'practice', 'Mixed Practice', '12 questions from the whole unit') +
      way('#/cards/' + n, 'cards', 'Flashcards', U(n).cards.length + ' cards for Unit ' + n) +
      (kitOn('present', 'KPRES') ? way('#/present/' + n, 'cards', 'Present the cards', 'For class: one big card at a time on the board') : '') +
      way('#/missed/' + n, 'review', 'Practice Missed Questions', nm ? nm + ' waiting from this unit' : 'None waiting right now') + '</div>';
    var labs = labsFor(n);
    if (labs.length) h += '<h3 class="sec">' + I('lab') + ' Explore</h3><div class="grp">' + labs.map(function (id) { return way('#/lab/' + id, 'lab', FS.labs[id].name, FS.labs[id].blurb); }).join('') + '</div>';
    var arc = arcadeTiles('/' + n);      // 2026-12-11 shared Arcade (kit/arcade.js)
    if (arc.length) h += '<h3 class="sec">' + I('game') + ' Games</h3><div class="grp">' + arc.map(function (t) { return way(t.href, 'game', t.name, t.sub); }).join('') + '</div>';
    h += '<h3 class="sec">' + I('game') + ' Play</h3><div class="grp">' + way('#/classgames', 'game', 'Class Games', 'On the board in class: everyone answers on their own device') + way('#/solo', 'game', 'Solo Games', 'The same games, just for you') + '</div>';
    h += '<h3 class="sec">' + I('test') + ' Test</h3><div class="grp">' + way('#/test/' + n, 'test', 'Unit ' + n + ' Practice Test', '20 questions. See your answers at the end.' + (best != null ? ' Best: ' + best + '%' : '')) + '</div>';
    var ucs = (FS.cases || []).filter(function (c) { return c.u === n; });
    if (ucs.length) h += '<h3 class="sec">' + I('book') + ' Case Studies</h3><div class="grp">' + ucs.map(function (c) { return way('#/case/' + c.id, 'book', esc(c.name), esc(c.short)); }).join('') + '</div>';
    if (U(n).traps.length) h += '<details class="more sec"><summary>Common mistakes in this unit (' + U(n).traps.length + ')</summary>' + U(n).traps.map(function (t) { return '<div class="trap"><b>' + t[0] + '</b>' + t[1] + ' ' + spk(t[0] + '. ' + t[1]) + '</div>'; }).join('') + '</details>';
    page(h, 'Unit ' + n);
  }

  /* ================= LESSON ================= */
  function lessonPage(id) {
    var x = LESS[id]; if (!x) return home();
    var n = x.u, L = x.L, list = U(n).lessons, i = x.i, nextL = list[i + 1];
    spot.save({ href: '#/l/' + id, label: 'Lesson ' + id + ': ' + L.h, where: 'Unit ' + n + ' · ' + UNITS[n].name + ' · Lesson ' + (i + 1) + ' of ' + list.length, u: n });
    var h = '<div class="k-bar"><a class="k-btn k-tertiary" href="#/u/' + n + '">← Return to Unit</a><span class="k-name">Unit ' + n + ' · <b>' + esc(UNITS[n].name) + '</b></span><span class="k-prog">Lesson ' + (i + 1) + ' of ' + list.length + '</span></div>' +
      '<article class="lesson" style="--uc:' + uc(n) + '"><div class="label">Lesson ' + id + '</div><h2>' + L.h + '</h2>' +
      '<div class="goal">' + L.goal + '</div><div class="spkrow">' + spk(L.h + '. ' + L.goal + '. ' + L.b.map(function (b) { return typeof b === 'object' ? b.t : b; }).join('. '), 'Read Aloud') + '</div>';
    if (L.f) h += '<div style="margin:0 0 16px">' + fig(L.f) + '</div>';
    h += '<div class="card"><ul class="bul">' + L.b.map(function (b) {
      if (typeof b === 'object') return '<li class="wf"><div class="bt">' + b.t + '</div>' + (b.f ? '<div class="figbox">' + fig(b.f) + '</div>' : '') + '</li>';
      return '<li>' + b + '</li>';
    }).join('') + '</ul></div>';
    if (L.tips && L.tips.length) h += L.tips.map(function (t) { return '<div class="tip"><b>Tip:</b> ' + t + '</div>'; }).join('');
    if (L.tc && L.tc.length) h += '<div class="tcbox"><div class="label">📚 In your class</div><ul>' + L.tc.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' + spk('In your class. ' + L.tc.join('. '), 'Read Aloud') + '</div>';
    h += '<h3 class="sec">' + I('example') + ' Worked Example' + (L.ex.length > 1 ? 's' : '') + '</h3><p class="mute" style="margin-top:-4px">Try it yourself first, then show one step at a time.</p>';
    L.ex.forEach(function (e, j) {
      h += '<div class="ex" data-ex="' + j + '"><div class="label">Example ' + (j + 1) + ' of ' + L.ex.length + '</div><div class="row" style="align-items:flex-start;gap:16px">' +
        (e.f ? '<div class="figbox">' + fig(e.f) + '</div>' : '') + '<div style="flex:1 1 260px"><div class="exq">' + e.q + '</div>' + spk(e.q + '. ' + e.steps.join('. ') + '. Answer: ' + e.a, 'Read Aloud') +
        '<ol class="steps">' + e.steps.map(function (s, k) { return '<li' + (k ? ' hidden' : ' hidden') + '>' + s + '</li>'; }).join('') + '</ol><div class="answer" hidden>Answer: ' + e.a + '</div>' +
        '<div class="row" style="margin-top:8px"><button class="k-btn k-secondary" type="button" data-step>Show Step 1</button><button class="k-btn k-tertiary" type="button" data-all>Show All Steps</button></div></div></div></div>';
    });
    labsFor(n).filter(function (k) { return FS.labs[k].lesson === id; }).forEach(function (k) { h += '<div class="sec">' + way('#/lab/' + k, 'lab', 'Try it: ' + FS.labs[k].name, FS.labs[k].blurb) + '</div>'; });
    h += '<div class="k-next sec"><p class="k-why">Ready? Practice ' + id + ' with hints and step-by-step answers.</p><div class="row"><a class="k-btn k-primary" href="#/p/' + id + '" data-read>' + I('practice') + ' Practice This Lesson</a>' +
      (nextL ? '<a class="k-btn k-secondary" href="#/l/' + nextL.id + '" data-read>Next Lesson: ' + esc(nextL.h) + '</a>' : '<a class="k-btn k-secondary" href="#/test/' + n + '" data-read>Unit ' + n + ' Practice Test</a>') +
      '<a class="k-btn k-tertiary" href="#/u/' + n + '" data-read>Return to Unit</a></div></div></article>';
    page(h, 'Lesson ' + id);
    app.querySelectorAll('[data-read]').forEach(function (a) { a.addEventListener('click', function () { store.read[id] = 1; save(); }); });
    app.querySelectorAll('.ex').forEach(function (ex) {
      var steps = ex.querySelectorAll('.steps li'), ans = ex.querySelector('.answer'), b1 = ex.querySelector('[data-step]'), b2 = ex.querySelector('[data-all]'), k = 0;
      function upd() { if (k >= steps.length) { ans.hidden = false; b1.hidden = true; b2.hidden = true; } else b1.textContent = 'Show Step ' + (k + 1) + ' of ' + steps.length; }
      b1.onclick = function () { if (k < steps.length) { steps[k].hidden = false; k++; } upd(); if (window.KIT) KIT.announce(steps[k - 1].textContent); };
      b2.onclick = function () { steps.forEach(function (s) { s.hidden = false; }); k = steps.length; upd(); };
      upd();
    });
    // reading to the end counts as reading the lesson
    var end = app.querySelector('.k-next.sec');
    if (end && 'IntersectionObserver' in window) { var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { store.read[id] = 1; save(); ob.disconnect(); } }); ob.observe(end); }
  }

  /* ================= QUIZ RUNNER ================= */
  // o: { id, title, sub, items, back:[href,label], test, u, kind }
  function runQuiz(o) {
    if (!o.items.length) { page(back(o.back[0], o.back[1]) + '<div class="card"><h2>' + esc(o.title) + '</h2><p>There are no questions here right now.</p>' + btn(o.back[0], o.back[1], 'primary') + '</div>'); return; }
    var c = store.cur;
    if (c && c.id === o.id && c.i > 0 && c.i < c.keys.length && c.keys.every(function (k) { return Q[k] && uOpen(Q[k].u) && !qo(Q[k].q); })) {
      page(back(o.back[0], o.back[1]) + '<div class="card"><h2>' + esc(o.title) + '</h2><p>You stopped on question ' + (c.i + 1) + ' of ' + c.keys.length + ' (' + c.right + ' right so far).</p><div class="row"><button class="k-btn k-primary" id="res">Continue Where I Left Off</button><button class="k-btn k-secondary" id="over">Start Over</button></div></div>', o.title);
      document.getElementById('res').onclick = function () { go(c); };
      document.getElementById('over').onclick = function () { go(null); };
      return;
    }
    go(null);
    function go(state) {
      var st = state || { id: o.id, keys: o.items.map(function (x) { return x.key; }), i: 0, right: 0, log: [] };
      store.cur = st; save();
      spot.save({ href: location.hash, label: o.title, where: (o.sub ? o.sub + ' · ' : '') + 'Question ' + (st.i + 1) + ' of ' + st.keys.length, u: o.u || 1 });
      show(st);
    }
    function show(st) {
      var it = Q[st.keys[st.i]]; it = Object.create(it); it.q = glue(it.q); var total;
      total = st.keys.length; var ch = shuffle(it.ch.map(function (c) { return { t: glue(c.t), o: c.t, ok: c.ok, why: c.why }; })), pick = -1, checked = false;
      var hasF = !!it.f;
      var h = '<div class="k-bar"><a class="k-btn k-tertiary" href="' + o.back[0] + '">← Save and Exit</a><span class="k-name">' + esc(o.sub || '') + ' · <b>' + esc(o.title) + '</b></span><span class="k-prog">Question ' + (st.i + 1) + ' of ' + total + '</span></div>' +
        '<div class="k-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + st.i + '" aria-label="Progress"><i style="width:' + (st.i / total * 100) + '%"></i></div>' +
        '<div class="qcard" style="--uc:' + uc(it.u) + '"><div class="qgrid' + (hasF ? ' hasfig' : '') + '">' + (hasF ? '<div class="qfig">' + fig(it.f) + '</div>' : '') +
        '<div class="qmain"><div class="label">' + (it.cs && CASE[it.cs] ? 'Case Study · ' + esc(CASE[it.cs].name) : 'Lesson ' + it.t + ' · ' + esc(lname(it.t))) + (it.lvl === 2 ? ' · Challenge' : '') + '</div><div class="k-q" id="qtext">' + it.q + '</div>' + qb(Q[st.keys[st.i]].q, 'Unit ' + it.u) +
        '<div class="spkrow">' + spk(it.q + '. ' + ch.map(function (c, i) { return 'ABCD'[i] + '. ' + c.t; }).join('. '), 'Read Aloud') + '</div>' +
        '<div role="group" aria-labelledby="qtext">' + ch.map(function (c, i) { return '<button class="k-opt" type="button" data-i="' + i + '" aria-pressed="false"><span class="k-l">' + 'ABCD'[i] + '</span><span>' + c.t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div>' +
        '<div id="hint"></div><div id="fb"></div></div></div>' +
        '<div class="k-actions">' + (o.test ? '' : (it.h ? '<button class="k-btn k-secondary" id="hintB" type="button">Show Hint</button>' : '')) + '<span class="k-grow"></span>' +
        '<button class="k-btn k-primary" id="go" type="button" disabled>' + (o.test ? (st.i + 1 < total ? 'Next Question' : 'Finish Test') : 'Check Answer') + '</button></div></div>';
      page(h, o.title);
      var opts = app.querySelectorAll('.k-opt'), goB = document.getElementById('go'), fbEl = document.getElementById('fb');
      opts.forEach(function (b) {
        b.onclick = function () {
          if (checked) return;
          pick = +b.dataset.i;
          opts.forEach(function (x) { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          goB.disabled = false;
        };
      });
      var hb = document.getElementById('hintB');
      if (hb) hb.onclick = function () { var hEl = document.getElementById('hint'); hEl.innerHTML = '<div class="hint" role="status"><b>Hint:</b> ' + it.h + ' ' + spk(it.h, 'Read Hint') + '</div>'; symFix(hEl); hb.remove(); };
      goB.onclick = function () {
        if (!checked) {
          if (pick < 0) return;
          var c = ch[pick], right = ch.filter(function (x) { return x.ok; })[0];
          checked = true; st.log.push({ k: it.key, ok: c.ok, pick: c.o }); if (c.ok) st.right++;
          if (o.kind !== 'test-nolog') rec(it, c.ok);
          if (o.test) { advance(); return; }
          opts.forEach(function (x, i) {
            x.disabled = true; x.classList.remove('sel');
            if (ch[i].ok) { x.classList.add('k-right'); x.querySelector('.k-mark').textContent = '✓ Correct answer'; }
            else if (i === pick) { x.classList.add('k-wrong'); x.querySelector('.k-mark').textContent = '✗ Your answer'; }
          });
          var steps = it.sol.length ? '<details' + (c.ok ? '' : ' open') + '><summary>Show the Steps</summary><ol class="steps">' + it.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></details>' : '';
          var fb;
          if (c.ok) fb = '<div class="k-fb k-ok"><p class="k-head">✓ Correct!</p><p class="k-line">' + c.why + '</p>' + spk(c.why, 'Read Aloud') + steps + '</div>';
          else fb = '<div class="k-fb k-no"><p class="k-head">✗ Not quite.</p><p class="k-line"><b>You picked ' + 'ABCD'[pick] + ': ' + c.t + '.</b> ' + c.why + '</p>' +
            '<p class="k-line"><b>The correct answer is ' + 'ABCD'[ch.indexOf(right)] + ': ' + right.t + '.</b> ' + right.why + '</p>' + spk('You picked ' + plain(c.t) + '. ' + plain(c.why) + '. The correct answer is ' + plain(right.t) + '. ' + plain(right.why), 'Read Aloud') + (FS.mist ? FS.mist(it, c.o, right.o) : '') + steps + '</div>';
          fbEl.innerHTML = fb; symFix(fbEl);
          var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
          setTimeout(function () { var r = fbEl.getBoundingClientRect(), bar = app.querySelector('.k-actions'), bh = bar ? bar.offsetHeight : 0; if (r.top > innerHeight - bh - 120) window.scrollBy({ top: Math.min(r.top - 120, r.bottom - innerHeight + bh + 16), behavior: rm ? 'auto' : 'smooth' }); }, 30);
          if (hb && hb.parentNode) hb.remove();
          st.i++; store.cur = st; save();
          goB.textContent = st.i < total ? 'Next Question' : 'See Results';
          goB.focus();
          return;
        }
        if (st.i < total) show(st); else finish(st);
      };
      function advance() { st.i++; store.cur = st; save(); if (st.i < total) show(st); else finish(st); }
    }
    function finish(st) {
      store.cur = null;
      var total = st.keys.length, pc = Math.round(st.right / total * 100);
      if (o.bestKey) { if (store.best[o.bestKey] == null || pc > store.best[o.bestKey]) store.best[o.bestKey] = pc; }
      if (o.kind === 'daily') { var d = today(), dl = store.daily || {}; if (dl.d !== d) { dl.streak = dl.d === yesterday() ? (dl.streak || 0) + 1 : 1; dl.d = d; } store.daily = dl; }
      save();
      var wrong = st.log.filter(function (x) { return !x.ok; });
      var nx = recommend(o, wrong.length, total);
      var h = '<div class="k-bar"><a class="k-btn k-tertiary" href="' + o.back[0] + '">← ' + esc(o.back[1]) + '</a><span class="k-name">' + esc(o.sub || '') + ' · <b>' + esc(o.title) + '</b></span><span class="k-prog">Finished</span></div>' +
        '<div class="card k-results"><h2 class="k-score">' + st.right + ' of ' + total + ' correct</h2><p class="k-sub">' + (pc >= 90 ? 'Excellent work.' : pc >= 70 ? 'Solid work. A little more practice will lock it in.' : 'Good effort. The missed questions are saved so you can practice them.') +
        (wrong.length ? ' ' + wrong.length + ' question' + (wrong.length > 1 ? 's' : '') + ' went to Practice Missed Questions.' : '') + '</p>' +
        '<div class="k-next"><p class="k-why">Recommended next: ' + esc(nx.why) + '</p><a class="k-btn k-primary" href="' + nx.href + '">' + esc(nx.label) + '</a></div>' +
        '<div class="k-more">' + (wrong.length && nx.href.indexOf('#/missed') !== 0 ? btn('#/missed' + (o.u ? '/' + o.u : ''), 'Practice Missed Questions') : '') + '<button class="k-btn k-secondary" id="again" type="button">Try Again</button>' +
        (o.u ? btn('#/u/' + o.u, 'Return to Unit') : '') + btn('#/', 'Home', 'tertiary') + '</div></div>';
      h += '<h3 class="sec">Review Answers</h3><ul class="rlist">' + st.log.map(function (x, i) {
        var it = Q[x.k]; if (!it) return '';
        var right = it.ch.filter(function (c) { return c.ok; })[0], mine = it.ch.filter(function (c) { return c.t === x.pick; })[0];
        return '<li class="' + (x.ok ? 'ok' : 'no') + '"><details' + (x.ok ? '' : (o.test ? ' open' : '')) + '><summary>' + (x.ok ? '✓' : '✗') + ' Question ' + (i + 1) + ' · ' + esc(lname(it.t)) + '</summary>' +
          (it.f ? fig(it.f) : '') + '<p>' + it.q + '</p>' + (x.ok ? '<p><b>Your answer: ' + right.t + '</b> ✓ ' + right.why + '</p>' :
            '<p><b>You picked: ' + x.pick + '</b> ✗ ' + (mine ? mine.why : '') + '</p><p><b>Correct answer: ' + right.t + '</b> ' + right.why + '</p>' + (FS.mist ? FS.mist(it, x.pick, right.t) : '')) +
          (it.sol.length ? '<ol class="steps">' + it.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' : '') + '</details></li>';
      }).join('') + '</ul>';
      page(h, o.title + ' results');
      document.getElementById('again').onclick = function () { store.cur = null; save(); route(true); };
    }
  }
  function recommend(o, nWrong, total) {
    var u = o.u, low = nWrong / (total || 1) > 0.3;
    if (nWrong >= 3 && o.kind !== 'lesson') return { href: '#/missed' + (u ? '/' + u : ''), label: 'Practice Missed Questions', why: 'Go over the ones you missed while they are fresh.' };
    if (o.kind === 'case') {
      var cl = (FS.cases || []).filter(caseOpen), ci = cl.map(function (c) { return 'c' + c.id; }).indexOf(o.id), nc = cl[ci + 1];
      if (low) return { href: '#/case/' + o.id.slice(1), label: 'Reread the Case', why: 'Look at the evidence section again, then try once more.' };
      if (nc) return { href: '#/case/' + nc.id, label: 'Next Case: ' + nc.name, why: nc.short + '.' };
      return { href: '#/final', label: 'Final Review', why: 'You finished every case. Mix it all together.' };
    }
    if (o.kind === 'lesson') {
      var x = LESS[o.lesson], list = U(x.u).lessons, nl = list[x.i + 1];
      if (low) return { href: '#/l/' + o.lesson, label: 'Review Lesson ' + o.lesson, why: 'Look at the worked examples again, then try once more.' };
      if (nl) return { href: '#/l/' + nl.id, label: 'Start Lesson ' + nl.id, why: 'Move on to ' + nl.h + '.' };
      return { href: '#/test/' + x.u, label: 'Take the Unit ' + x.u + ' Test', why: 'That was the last lesson in Unit ' + x.u + '.' };
    }
    if (o.kind === 'test' && u) { var n2 = firstOpenLesson(u); if (n2 && nWrong) return n2; if (ready(u + 1)) return { href: '#/u/' + (u + 1), label: 'Go to Unit ' + (u + 1), why: 'You are ready for ' + UNITS[u + 1].name + '.' }; }
    if (nWrong) return { href: '#/missed' + (u ? '/' + u : ''), label: 'Practice Missed Questions', why: 'Clear the questions you missed.' };
    if (u) { var n3 = firstOpenLesson(u); if (n3) return n3; }
    return { href: '#/final', label: 'Final Review', why: 'Keep everything fresh with mixed questions.' };
  }

  /* ---------- question sets ---------- */
  function lessonSet(id, n) { var all = qOf(function (q) { return q.t === id && !q.cs; }); var a = shuffle(all.filter(function (q) { return q.lvl === 1; })), b = shuffle(all.filter(function (q) { return q.lvl === 2; })); var k = Math.min(b.length, Math.round(n / 3)); return a.slice(0, n - k).concat(b.slice(0, k)).concat(a.slice(n - k)).slice(0, n); }
  function spread(units, n) {
    // even mix across lessons of the chosen units, about one third challenge questions
    var ids = []; units.forEach(function (u) { U(u).lessons.forEach(function (L) { ids.push(L.id); }); });
    var pools = {}; ids.forEach(function (id) { pools[id] = shuffle(qOf(function (q) { return q.t === id && !q.cs; })); });
    var out = [], round = 0;
    while (out.length < n && round < 50) { shuffle(ids).forEach(function (id) { if (out.length < n && pools[id][round]) out.push(pools[id][round]); }); round++; }
    return shuffle(out);
  }

  function practiceRoute(arg) {
    if (/^\d+$/.test(arg)) { var u = +arg; return runQuiz({ id: 'p' + u, title: 'Mixed Practice', sub: 'Unit ' + u, u: u, items: spread([u], 12), back: ['#/u/' + u, 'Return to Unit'], kind: 'mixed' }); }
    var x = LESS[arg]; if (!x) return home();
    store.read[arg] = store.read[arg] || 0; save();
    runQuiz({ id: 'l' + arg, title: 'Practice ' + arg, sub: 'Unit ' + x.u, u: x.u, lesson: arg, items: lessonSet(arg, 10), back: ['#/u/' + x.u, 'Return to Unit'], kind: 'lesson' });
  }
  function testRoute(u) { runQuiz({ id: 't' + u, title: 'Unit ' + u + ' Practice Test', sub: 'Unit ' + u, u: u, items: spread([u], 20), back: ['#/u/' + u, 'Return to Unit'], test: true, kind: 'test', bestKey: 't' + u }); }
  function missedRoute(u) {
    var keys = missKeys(u ? +u : 0);
    if (!keys.length) { page(back(u ? '#/u/' + u : '#/', u ? 'Return to Unit' : 'Home') + '<div class="card"><h2>Practice Missed Questions</h2><p>Nothing waiting' + (u ? ' in Unit ' + u : '') + '. When you miss a question anywhere on the site, it lands here. Get it right twice and it clears.</p><div class="row">' + btn('#/daily', 'Daily 10', 'primary', 'review') + btn(u ? '#/u/' + u : '#/', u ? 'Return to Unit' : 'Home') + '</div></div>', 'Missed questions'); return; }
    runQuiz({ id: 'm' + (u || ''), title: 'Practice Missed Questions', sub: u ? 'Unit ' + u : 'All units', u: u ? +u : 0, items: shuffle(keys.map(function (k) { return Q[k]; })).slice(0, 15), back: [u ? '#/u/' + u : '#/', u ? 'Return to Unit' : 'Home'], kind: 'missed' });
  }
  function dstr(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function today() { return dstr(new Date()); }
  function yesterday() { return dstr(new Date(Date.now() - 864e5)); }
  function dailyDone() { return store.daily && store.daily.d === today(); }
  function dailyRoute() {
    // spaced review: missed questions first, then lessons that need practice, then lessons already studied, then Unit 1
    var out = [], used = {};
    function add(list, n) { shuffle(list).forEach(function (q) { if (n > 0 && !used[q.key]) { out.push(q); used[q.key] = 1; n--; } }); }
    add(missKeys().map(function (k) { return Q[k]; }), 4);
    var studied = ORDER.filter(function (id) { return store.read[id] || (store.tq[id] || []).length; });
    var weak = studied.filter(function (id) { return tstat(id).k === 'more'; });
    add(qOf(function (q) { return weak.indexOf(q.t) >= 0; }), 3);
    add(qOf(function (q) { return studied.indexOf(q.t) >= 0; }), 10 - out.length);
    if (out.length < 10) add(qOf(function (q) { return q.u === ALLU.filter(ready).filter(uOpen)[0]; }), 10 - out.length);
    runQuiz({ id: 'd' + today(), title: 'Daily 10', sub: 'Review', items: shuffle(out), back: ['#/', 'Home'], kind: 'daily' });
  }

  /* ================= FINAL ================= */
  function finalPage() {
    var avail = ALLU.filter(ready).filter(uOpen), sel = store.finalU || avail.slice();
    if (!avail.length) { page(back('#/', 'Home') + '<div class="card"><h2>Semester 1 Final Review</h2><p>Your teacher hasn\'t opened any units for this yet.</p></div>', 'Final Review'); return; }
    var full = ALLU.every(function (n) { return avail.indexOf(n) >= 0; });
    var h = back('#/', 'Home') + '<div class="card"><h2>' + I('test') + ' Semester 1 Final Review</h2>' +
      '<div class="goal">Your Forensic Science final: <b>25 multiple-choice questions</b>, worth the same as one unit test. The week before, your team works a crime scene in class, and <b>you may use everything you write down that week</b> on the final. Take good notes!</div>' +
      (full ? '<div class="k-next"><p class="k-why">The Practice Final is set up like the real test: 25 questions from all four units (' + ALLU.map(function (n) { return 'Unit ' + n + ': ' + BLUEPRINT[n]; }).join(', ') + '). Answers are saved for the end.</p><div class="row"><a class="k-btn k-primary" href="#/pfinal/1234/25">Take the 25-Question Practice Final</a></div>' +
        (store.best.final != null ? '<p class="mute" style="margin:8px 0 0">Practice Final best: ' + store.best.final + '%</p>' : '') + '</div>' : '') +
      '<h3 class="sec">Or review just some units</h3><p class="mute">Final Review shows a hint and the full steps after every question.</p>' +
      '<div class="label">Units to review</div><div class="chk" id="uset">' + avail.map(function (n) { return '<label><input type="checkbox" value="' + n + '"' + (sel.indexOf(n) >= 0 ? ' checked' : '') + '> Unit ' + n + ': ' + UNITS[n].name + '</label>'; }).join('') + '</div>' +
      '<div class="label sec" style="margin-top:24px">How many questions?</div><div class="chk" id="nset">' + [10, 20, 30].map(function (k) { return '<label><input type="radio" name="n" value="' + k + '"' + (k === 20 ? ' checked' : '') + '> ' + k + ' questions</label>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:16px"><button class="k-btn k-secondary" id="fr" type="button">Start Final Review</button></div>' +
      (kitOn('printtest', 'KPRINT') ? '<h3 class="sec">On paper</h3><p>' + btn('#/printtest', '🖨️ Print a practice test', 'secondary') + ' <span class="mute">Pick units and length; new questions each time, answer key on its own page.</span></p>' : '') + '</div>';
    page(h, 'Final Review');
    document.getElementById('fr').onclick = function () {
      var us = [].map.call(app.querySelectorAll('#uset input:checked'), function (i) { return +i.value; });
      if (!us.length) { alert('Pick at least one unit.'); return; }
      store.finalU = us; save();
      location.hash = '#/freview/' + us.join('') + '/' + app.querySelector('#nset input:checked').value;
    };
  }
  function finalRun(test, us, n) {
    var units = String(us).split('').map(Number).filter(ready).filter(uOpen), items;
    var full = test && +n === 25 && ALLU.every(function (u) { return units.indexOf(u) >= 0; });
    if (full) { items = []; units.forEach(function (u) { items = items.concat(spread([u], BLUEPRINT[u])); }); items = shuffle(items); }
    else items = spread(units, +n || 20);
    runQuiz({ id: (test ? 'pf' : 'fr') + us + n, title: test ? 'Practice Final' : 'Final Review', sub: 'Units ' + units.join(', '), items: items, back: ['#/final', 'Final Review'], test: test, kind: test ? 'test' : 'final', bestKey: test ? 'final' : null });
  }

  /* ================= FLASHCARDS ================= */
  function cardsPage(u) {
    var units = u ? [+u] : ALLU.filter(ready).filter(uOpen), all = [];
    units.forEach(function (n) { U(n).cards.forEach(function (c) { if (!qo(c[0])) all.push({ u: n, f: c[0], b: c[1], fig: c[2], key: n + ':' + hash(c[0]) }); }); });
    if (!all.length) return home();
    var deck = shuffle(all.filter(function (c) { return !store.cards[c.key]; })); if (!deck.length) deck = shuffle(all);
    var i = 0, again = [];
    var bk = u ? ['#/u/' + u, 'Return to Unit'] : ['#/', 'Home'];
    spot.save({ href: location.hash, label: 'Flashcards' + (u ? ': Unit ' + u : ''), where: all.length + ' cards', u: u ? +u : 1 });
    function show() {
      if (i >= deck.length) return done();
      var c = deck[i];
      page('<div class="k-bar"><a class="k-btn k-tertiary" href="' + bk[0] + '">← Save and Exit</a><span class="k-name">' + (u ? 'Unit ' + u : 'All units') + ' · <b>Flashcards</b></span><span class="k-prog">Card ' + (i + 1) + ' of ' + deck.length + '</span></div>' +
        '<div class="k-track"><i style="width:' + (i / deck.length * 100) + '%"></i></div>' +
        '<div class="fc"><button class="fcin" id="fc" type="button" aria-label="Flip the card"><div class="fside"><div>' + c.f + '</div>' + (c.fig ? FS.dia(c.fig) : '') + '<small>Tap or press Space to flip</small></div><div class="fside back" aria-hidden="true"><div>' + c.b + '</div></div></button>' +
        '<div class="row" style="justify-content:center;margin-top:16px">' + spk(c.f + '. ' + c.b, 'Read Aloud') + qb(c.f, 'Unit ' + c.u + ' flashcard') + '</div>' +
        '<div class="k-actions" style="margin-top:16px;border-radius:var(--k-radius)"><button class="k-btn k-secondary" id="nope" type="button">Still Learning</button><span class="k-grow"></span><button class="k-btn k-primary" id="yes" type="button">I Know It</button></div></div>', 'Flashcards');
      var fc = document.getElementById('fc');
      fc.onclick = function () { fc.classList.toggle('flip'); var sides = fc.querySelectorAll('.fside'); var f = fc.classList.contains('flip'); sides[0].setAttribute('aria-hidden', f ? 'true' : 'false'); sides[1].setAttribute('aria-hidden', f ? 'false' : 'true'); };
      document.getElementById('yes').onclick = function () { store.cards[c.key] = 1; save(); i++; show(); };
      document.getElementById('nope').onclick = function () { delete store.cards[c.key]; save(); again.push(c); i++; show(); };
      fc.focus();
    }
    function done() {
      var h = '<div class="card k-results"><h2 class="k-score">Deck finished</h2><p class="k-sub">' + (deck.length - again.length) + ' of ' + deck.length + ' cards marked "I Know It".</p>';
      if (again.length) h += '<div class="k-next"><p class="k-why">Recommended next: go through the ' + again.length + ' card' + (again.length > 1 ? 's' : '') + ' you are still learning.</p><button class="k-btn k-primary" id="ag" type="button">Study Still-Learning Cards</button></div>';
      else h += '<div class="k-next"><p class="k-why">Recommended next: use those words in real questions.</p>' + btn(u ? '#/p/' + u : '#/daily', u ? 'Mixed Practice' : 'Daily 10', 'primary') + '</div>';
      h += '<div class="k-more">' + btn(bk[0], bk[1]) + '<button class="k-btn k-tertiary" id="reset" type="button">Start the Whole Deck Over</button></div></div>';
      page(h, 'Flashcards');
      var ag = document.getElementById('ag'); if (ag) ag.onclick = function () { deck = shuffle(again); again = []; i = 0; show(); };
      document.getElementById('reset').onclick = function () { if (!confirm('Mark every card in this deck as "Still Learning" again?')) return; all.forEach(function (c) { delete store.cards[c.key]; }); save(); deck = shuffle(all); again = []; i = 0; show(); };
    }
    show();
  }
  document.addEventListener('keydown', function (e) {
    var fc = document.getElementById('fc');
    if (fc && e.key === ' ' && document.activeElement === fc) return; // button handles Space itself
    if (/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) return;
    var opts = app.querySelectorAll('.k-opt:not([disabled])');
    if (opts.length && /^[1-4a-dA-D]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { var n = /\d/.test(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase()); if (opts[n]) { opts[n].click(); opts[n].focus(); } }
  });

  /* ================= VOCABULARY ================= */
  function vocabPage() {
    var h = back('#/', 'Home') + '<h2>' + I('book') + ' Vocabulary and Rules</h2><p class="lead">Every flashcard in one place. Type to search.</p><input class="search" id="vs" type="search" placeholder="Search, for example: livor" aria-label="Search vocabulary and rules">';
    ALLU.filter(ready).filter(uOpen).forEach(function (n) {
      h += '<h3 class="sec" style="color:' + uc(n) + '">Unit ' + n + ': ' + UNITS[n].name + '</h3><div class="vgrid">' + U(n).cards.map(function (c) {
        return '<div class="vcard" style="--uc:' + uc(n) + '" data-s="' + esc(plain(c[0] + ' ' + c[1]).toLowerCase()) + '"><b>' + c[0] + '</b>' + c[1] + (c[2] ? fig(c[2]) : '') + '</div>';
      }).join('') + '</div>';
    });
    page(h, 'Vocabulary');
    var box = document.getElementById('vs');
    box.oninput = function () { var v = box.value.toLowerCase().trim(); app.querySelectorAll('.vcard').forEach(function (c) { c.hidden = v && c.getAttribute('data-s').indexOf(v) < 0; }); };
  }

  /* ================= LABS ================= */
  function labOn(k) { return !window.ASLF || window.ASLF.show('u' + FS.labs[k].u + '.lab.' + k); } // 2026-12-13 Teacher Portal switch per lab
  function labsFor(n) { return Object.keys(FS.labs || {}).filter(function (k) { return FS.labs[k].u === n && ready(n) && labOn(k); }); }
  function labsPage() {
    var h = back('#/', 'Home') + '<h2>' + I('lab') + ' Hands-on Labs</h2><p class="lead">Use the tools of a real crime lab. Drag, brush, spray, and see what happens, then check the result.</p><div class="ways">' +
      Object.keys(FS.labs).filter(function (k) { return uOpen(FS.labs[k].u) && labOn(k); }).map(function (k) { var L = FS.labs[k]; return way('#/lab/' + k, 'lab', L.name + ' <small style="display:inline">· Unit ' + L.u + '</small>', L.blurb); }).join('') + '</div>';
    page(h, 'Labs');
  }
  function labPage(id) {
    var L = (FS.labs || {})[id]; if (!L || !labOn(id)) return labsPage();
    spot.save({ href: '#/lab/' + id, label: L.name, where: 'Unit ' + L.u + ' · Hands-on Lab', u: L.u });
    page('<div class="k-bar"><a class="k-btn k-tertiary" href="#/u/' + L.u + '">← Return to Unit</a><span class="k-name">Unit ' + L.u + ' · <b>Hands-on Lab</b></span></div><h2>' + L.name + '</h2><p class="lead">' + L.blurb + '</p><div class="card" id="labbox"></div>' +
      '<div class="k-next"><p class="k-why">Recommended next: use what you just practiced on real questions.</p><div class="row">' + btn('#/p/' + L.lesson, 'Practice ' + L.lesson, 'primary', 'practice') + btn('#/l/' + L.lesson, 'Lesson ' + L.lesson) + btn('#/labs', 'All Labs', 'tertiary') + '</div></div>', L.name);
    L.render(document.getElementById('labbox'));
  }

  /* ================= PRACTICE CASE FILES (files.js, 2026-12-15) ================= */
  function fileOn(f) { return !window.ASLF || (window.ASLF.show('files') && window.ASLF.show('file.' + f.id)); }
  function filesPage() {
    var L = (FS.files || []).filter(fileOn);
    function tiles(g) { return '<div class="inv-grid">' + L.filter(function (f) { return f.g === g; }).map(function (f) { var d = FS.fileDone(f.id);
      return '<a class="inv-tile" href="#/file/' + f.id + '">' + (f.img ? '<img src="img/files/' + f.img + '.jpg" alt="" loading="lazy">' : '') + '<span><b>' + f.name + '</b><small>' + f.blurb + '</small>' + (d || f.tag ? '<em>' + (d ? (d === 'Done' ? '✓ ' : '') + d : f.tag) + '</em>' : '') + '</span></a>'; }).join('') + '</div>'; }
    page(back('#/', 'Home') + '<h2>' + I('book') + ' Practice Case Files</h2><p class="lead">Made-up cases where you are the investigator. Secure the scene, collect the evidence, test it, and decide what it really proves. Extra practice: some tests here (ink, glass, shoe prints, and tires) go past what is on the Semester 1 final.</p>' +
      tiles('case') + (L.some(function (f) { return f.g === 'lab'; }) ? '<h3 class="sec">' + I('lab') + ' Skill labs</h3>' + tiles('lab') : ''), 'Practice Case Files');
  }
  function filePage(id) {
    var f = (FS.files || []).filter(function (x) { return x.id === id && fileOn(x); })[0]; if (!f) return filesPage();
    spot.save({ href: '#/file/' + id, label: f.name, where: 'Practice Case Files' });
    page('<div class="k-bar"><a class="k-btn k-tertiary" href="#/files">← All Case Files</a><span class="k-name"><b>' + f.name + '</b></span></div><div id="invbox"></div>' +
      '<div class="k-next"><p class="k-why">Recommended next: try another case, or use what you practiced on real questions.</p><div class="row">' + btn('#/files', 'Choose Another Case', 'primary') + btn('#/u/2', 'Unit 2') + '</div></div>', f.name);
    FS.fileFrame(document.getElementById('invbox'), f);
  }

  /* ================= CASE STUDIES (cases.js) ================= */
  function caseOpen(c) { return uOpen(c.u) && (!window.ASLF || window.ASLF.show('case.' + c.id)); }
  function creditsPage() {
    var ids = Object.keys(FS.photos || {});
    var h = back('#/', 'Home') + '<h2>Photo credits</h2><p class="lead">The photos on this site are free to share under the licenses below. Most come from Wikimedia Commons. Some pictures were made for asl.cool; each one links to the real photo it is based on or replaces. Tap a name to see the original.</p>' +
      '<div class="card"><ul class="credl">' + ids.map(function (id) { var p = FS.photos[id];
        var t = p.cap ? FS.capHtml(p.cap) : esc(p.alt);
        return '<li><img src="' + esc(p.src) + '" alt="" loading="lazy"><span>' + (p.made || !p.page ? t : '<a href="' + esc(p.page) + '" target="_blank" rel="noopener">' + t + '</a>') + '<br><small>' + FS.credit(p) + '</small></span></li>'; }).join('') + '</ul>' +
      (ids.length ? '' : '<p>No photos yet.</p>') + '</div>';
    page(h, 'Photo credits');
  }
  function casesPage() {
    var list = (FS.cases || []).filter(caseOpen);
    var h = back('#/', 'Home') + '<h2>' + I('book') + ' Case Studies</h2><p class="lead">The real cases from your class. Each page shows what happened, the evidence that mattered, and the science behind it. Then practice with a few questions.</p>';
    ALLU.forEach(function (n) {
      var cs = list.filter(function (c) { return c.u === n; }); if (!cs.length) return;
      h += '<h3 class="sec" style="color:' + uc(n) + '">Unit ' + n + ': ' + UNITS[n].name + '</h3><div class="ways">' + cs.map(function (c) { return way('#/case/' + c.id, 'book', esc(c.name) + ' <small style="display:inline">· ' + esc(c.year || '') + '</small>', esc(c.short)); }).join('') + '</div>';
    });
    if (!list.length) h += '<div class="card"><p>No case studies are open right now.</p></div>';
    page(h, 'Case Studies');
  }
  function casePage(id) {
    var c = CASE[id]; if (!c || !caseOpen(c)) return casesPage();
    spot.save({ href: '#/case/' + id, label: 'Case Study: ' + c.name, where: 'Unit ' + c.u + ' · ' + UNITS[c.u].name, u: c.u });
    var nq = (c.q || []).length, best = store.best['c' + id];
    var h = '<div class="k-bar"><a class="k-btn k-tertiary" href="#/cases">← All Case Studies</a><span class="k-name">Unit ' + c.u + ' · <b>Case Study</b></span></div>' +
      '<article class="lesson case" style="--uc:' + uc(c.u) + '"><div class="label">Case Study · Unit ' + c.u + '</div><h2>' + esc(c.name) + '</h2>' +
      '<div class="cmeta">' + [c.year, c.place].filter(Boolean).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '<span>' + esc(c.short) + '</span></div>' +
      '<div class="goal">' + c.sum + '</div><div class="spkrow">' + spk(c.name + '. ' + c.sum + ' ' + (c.what || []).join('. '), 'Read Aloud') + '</div>';
    if (c.f) h += '<div style="margin:0 0 16px">' + fig(c.f) + '</div>';
    if (c.what && c.what.length) h += '<h3 class="sec">What happened</h3><div class="card"><ol class="steps">' + c.what.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>';
    if (c.ev && c.ev.length) h += '<h3 class="sec">The evidence</h3><div class="evgrid">' + c.ev.map(function (e) { return '<div class="evcard">' + (e[2] ? '<div class="figbox">' + fig(e[2]) + '</div>' : '') + '<b>' + e[0] + '</b><p>' + e[1] + '</p></div>'; }).join('') + '</div>';
    if (c.ph && c.ph.length) h += '<h3 class="sec">Photos</h3><div class="evgrid">' + c.ph.map(function (f) { return '<div class="evcard"><div class="figbox">' + fig(f) + '</div></div>'; }).join('') + '</div>';
    if (c.sci && c.sci.length) h += '<h3 class="sec">The science</h3><div class="card"><ul class="bul">' + c.sci.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      ((c.lessons || []).length ? '<div class="row" style="margin-top:8px">' + c.lessons.filter(function (l) { return LESS[l]; }).map(function (l) { return btn('#/l/' + l, 'Lesson ' + l + ': ' + esc(lname(l)), 'tertiary'); }).join('') + '</div>' : '') + '</div>';
    if (c.lesson) h += '<div class="tip"><b>Big takeaway:</b> ' + c.lesson + '</div>';
    if (c.status) h += '<p class="mute"><b>Outcome:</b> ' + c.status + '</p>';
    if (c.cls) h += '<div class="tcbox"><div class="label">📚 In your class</div><p style="margin:4px 0 8px">' + c.cls + '</p></div>';
    if (c.src && c.src.length) h += '<details class="more"><summary>Sources</summary><ul>' + c.src.map(function (x) { return '<li><a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a></li>'; }).join('') + '</ul></details>';
    h += '<div class="k-next sec"><p class="k-why">Ready? ' + nq + ' questions about the science in this case.' + (best != null ? ' Best so far: ' + best + '%.' : '') + '</p><div class="row">' + (nq ? btn('#/caseq/' + id, 'Practice This Case', 'primary', 'practice') : '') + btn('#/cases', 'All Case Studies') + btn('#/u/' + c.u, 'Return to Unit', 'tertiary') + '</div></div></article>';
    page(h, c.name);
  }
  function caseQuiz(id) {
    var c = CASE[id]; if (!c || !caseOpen(c)) return casesPage();
    var items = shuffle(qOf(function (q) { return q.cs === id; }));
    runQuiz({ id: 'c' + id, title: c.name, sub: 'Case Study', u: c.u, items: items, back: ['#/case/' + id, 'Return to the Case'], kind: 'case', bestKey: 'c' + id });
  }

  /* ================= 2026-12-11 shared study tools (kit/arcade.js, kit/present.js, kit/printtest.js): this site's questions and cards in the kit's common format ================= */
  function kitOn(id, g) { return !!window[g] && unitOpen(id); }
  function kFig(f) { try { return f ? FS.dia(f) : ''; } catch (e) { return ''; } }
  function kItem(it) { return { q: it.q, c: it.ch.map(function (c) { return c.t; }), a: 0, whys: it.ch.map(function (c) { return c.why; }), pic: kFig(it.f) }; }      // right answer first here; the kit shuffles
  function kQs(u) { return qOf(function (x) { return !x.cs && (!u || x.u === u); }).map(kItem); }      // unit questions (case-study questions stay on their case pages, like the final)
  function arcadeTiles(post) { return kitOn('arcade', 'KARC') ? [{ href: '#/arcade/drag' + post, name: KARC.tile('case', 'drag').name, sub: KARC.tile('case', 'drag').sub }, { href: '#/arcade/cones' + post, name: KARC.tile('case', 'cones').name, sub: KARC.tile('case', 'cones').sub }] : []; }
  function kitTool(p) {
    var u = +p[p[0] === 'arcade' ? 2 : 1] || 0, units = ALLU.filter(ready).filter(uOpen), bk = u ? ['#/u/' + u, 'Unit ' + u] : ['#/', 'Home'];
    if (u && units.indexOf(u) < 0) return home();
    page('<div id="kit-tool"></div>', p[0] === 'arcade' ? (window.KARC ? KARC.tile('case', p[1]).name : 'Arcade') : p[0] === 'present' ? 'Present the cards' : 'Print a practice test');
    var el = document.getElementById('kit-tool');
    if (p[0] === 'arcade' && kitOn('arcade', 'KARC')) return KARC.mount(el, { theme: 'case', game: p[1], title: u ? 'Unit ' + u + ': ' + UNITS[u].name : 'Every open unit', back: bk, readAloud: true, other: '#/arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (u ? '/' + u : ''), items: kQs(u) });
    if (p[0] === 'present' && kitOn('present', 'KPRES') && u) return KPRES.mount(el, { title: 'Unit ' + u + ' flashcards', back: bk, readAloud: true, labels: ['Term', 'Meaning'],
      cards: U(u).cards.filter(function (c) { return !qo(c[0]); }).map(function (c) { return [c[0] + (c[2] ? '<div>' + kFig(c[2]) + '</div>' : ''), c[1]]; }) });
    if (p[0] === 'printtest' && kitOn('printtest', 'KPRINT')) return KPRINT.mount(el, { title: 'Forensic Science practice test', back: ['#/final', 'Final Review'], units: units.map(function (n) { return { id: n, name: 'Unit ' + n + ': ' + UNITS[n].name, items: kQs(n) }; }) });
    home();
  }

  /* ================= ROUTER ================= */
  document.getElementById('vocabBtn').innerHTML = I('book') + '<span>Vocabulary</span>';
  /* 👥 Class games + 🎮 solo games (2026-12-11): the shared pack ../kit/classpack.js (5 games on this site's unit questions), loaded the first time.
     #/classgames = the projector, #/join = students join with a code, #/solo = play alone. Teacher Portal ids: classgames, sologames.
     A question's figure shows on the projector; student devices say "look at the board". */
  function classPack(mode) {
    var cfg = { site: 'forensics', name: 'Forensic Science', url: 'asl.cool/forensics', r: { home: '#/', host: '#/classgames', join: '#/join', solo: '#/solo' },
      units: ALLU.filter(function (n) { return ready(n) && uOpen(n); }).map(function (n) { return { id: String(n), name: 'Unit ' + n + ': ' + UNITS[n].name }; }),
      bank: function (ids) { var out = []; ids.forEach(function (n) { U(+n).q.forEach(function (x) { if (x.c && x.c.length >= 2 && !qo(x.q)) out.push({ q: x.q, c: x.c, a: 0, w: x.w, unit: n, fig: x.f ? fig(x.f) : '' }); }); }); return out; } };
    if (window.CLASSPACK) return CLASSPACK.open(app, mode, cfg);
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = '../kit/classpack.js?v=2';
    sc.onload = function () { CLASSPACK.open(app, mode, cfg); }; sc.onerror = function () { app.innerHTML = '<div class="card">The games could not load. Check the internet and try again. <a href="#/">Home</a></div>'; };
    document.body.appendChild(sc);
  }
  function route(fresh) {
    var p = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    if (fresh !== true && store.cur && !/^(p|test|missed|daily|freview|pfinal)$/.test(p[0])) { /* left an activity: keep its saved spot */ }
    if (p[0] === 'classgames' || p[0] === 'solo' || /^join/.test(p[0])) return classPack(p[0] === 'classgames' ? 'host' : p[0] === 'solo' ? 'solo' : 'join');
    switch (p[0]) {
      case 'g': return groupPage(p[1]);
      case 'u': return unitPage(+p[1]);
      case 'l': return lessonPage(p[1]);
      case 'p': return practiceRoute(p[1]);
      case 'test': return testRoute(+p[1]);
      case 'missed': return missedRoute(p[1]);
      case 'daily': return dailyRoute();
      case 'final': return finalPage();
      case 'freview': return finalRun(false, p[1], p[2]);
      case 'pfinal': return finalRun(true, p[1], p[2]);
      case 'cards': return cardsPage(p[1]);
      case 'vocab': return vocabPage();
      case 'credits': return creditsPage();
      case 'cases': return casesPage();
      case 'case': return casePage(p[1]);
      case 'caseq': return caseQuiz(p[1]);
      case 'files': return filesPage();
      case 'file': return filePage(p[1]);
      case 'labs': return labsPage();
      case 'lab': return labPage(p[1]);
      case 'arcade': case 'present': case 'printtest': return kitTool(p);
      case 'go': return home(p.slice(1));
      case 'all': return homeAll();
      default: return home([]);
    }
  }
  /* ================= groups (kit/groups.js, 2026-12-15): "What do you want to do?" = Learn / Practice / Simulators / Games / Quiz ================= */
  function kgActs() {
    var L = [], seen = {};
    function add(g, u, href, t, d) { var k = g + '|' + u + '|' + href; if (seen[k]) return; seen[k] = 1; L.push({ g: g, u: u, href: href, t: t, d: d || '' }); }
    function txt(x) { return String(x || '').replace(/<[^>]*>/g, ''); }
    var units = ALLU.filter(ready).filter(uOpen);
    units.forEach(function (n) {
      add('learn', n, '#/u/' + n, 'Unit ' + n + ' overview: ' + UNITS[n].name, 'Every part of the unit in one place.');
      U(n).lessons.forEach(function (x) { add('learn', n, '#/l/' + x.id, 'Lesson ' + x.id + ': ' + txt(x.h), 'Read it, then practice it.'); add('practice', n, '#/p/' + x.id, 'Practice lesson ' + x.id, txt(x.h)); });
      (FS.cases || []).filter(function (c) { return c.u === n && caseOpen(c); }).forEach(function (c) { add('learn', n, '#/case/' + c.id, txt(c.name), txt(c.short)); add('practice', n, '#/caseq/' + c.id, 'Case questions: ' + txt(c.name), 'A few questions on this real case.'); });
      add('practice', n, '#/p/' + n, 'Mixed practice: Unit ' + n, '12 questions from the whole unit.');
      add('practice', n, '#/cards/' + n, 'Flashcards: Unit ' + n, U(n).cards.length + ' cards.');
      if (kitOn('present', 'KPRES')) add('practice', n, '#/present/' + n, 'Present the cards: Unit ' + n, 'For class: one big card at a time.');
      add('practice', n, '#/missed/' + n, 'Practice missed questions: Unit ' + n, 'Questions you missed wait here.');
      labsFor(n).forEach(function (id) { add('labs', n, '#/lab/' + id, txt(FS.labs[id].name), txt(FS.labs[id].blurb)); });
      arcadeTiles('/' + n).forEach(function (t) { add('games', n, t.href, txt(t.name), txt(t.sub)); });
      add('tests', n, '#/test/' + n, 'Unit ' + n + ' practice test', '20 questions. See your answers at the end.');
    });
    add('learn', 0, '#/vocab', 'Vocabulary and rules', 'Look up any word, rule, or formula.');
    if ((FS.cases || []).some(caseOpen)) add('learn', 0, '#/cases', 'Case studies', 'The real cases from class, and the evidence that mattered.');
    add('practice', 0, '#/daily', 'Daily 10', '10 questions picked for you, about 5 minutes.');
    add('practice', 0, '#/missed', 'Practice missed questions', 'Get each one right twice to clear it.');
    add('practice', 0, '#/cards', 'Flashcards', 'Vocabulary, rules, and numbers to know.');
    if (Object.keys(FS.labs || {}).some(function (k) { return uOpen(FS.labs[k].u) && labOn(k); })) add('labs', 0, '#/labs', 'Hands-on labs', 'Try the tools and see what changes.');
    var fl = (FS.files || []).filter(fileOn);
    if (fl.length) { add('labs', 0, '#/files', 'Practice case files', 'Made-up cases: you are the investigator.'); fl.forEach(function (f) { add('labs', f.u || 0, '#/file/' + f.id, txt(f.name), txt(f.blurb)); }); }
    arcadeTiles('').forEach(function (t) { add('games', 0, t.href, txt(t.name), txt(t.sub) + ' (every open unit)'); });
    add('games', 0, '#/join', 'Join a class game', 'Type the code on the board.');
    add('games', 0, '#/solo', 'Play solo', '5 games on your units, at your own pace.');
    add('games', 0, '#/classgames', 'Run a class game', 'For teachers: put a game on the board.');
    if (units.length && (!window.ASLF || window.ASLF.show('final'))) { add('tests', 0, '#/final', 'Semester 1 final review', 'A 25-question practice final, or just the units you pick.'); }
    if (kitOn('printtest', 'KPRINT')) add('tests', 0, '#/printtest', 'Print a practice test', 'New questions each time, with an answer key.');
    return L;
  }
  function groupOf(hash) {
    var p = (hash || '#/').replace(/^#\/?/, '').split('/'), k = p[0];
    if (k === 'g') return p[1];
    return { u: 'learn', l: 'learn', vocab: 'learn', cases: 'learn', case: 'learn', credits: 'learn',
      p: 'practice', cards: 'practice', present: 'practice', missed: 'practice', daily: 'practice', caseq: 'practice',
      lab: 'labs', labs: 'labs', files: 'labs', file: 'labs',
      arcade: 'games', join: 'games', solo: 'games', classgames: 'games',
      test: 'tests', final: 'tests', freview: 'tests', pfinal: 'tests', printtest: 'tests' }[k] || null;
  }
  function groupPage(g) { var gg = KG.GROUPS.filter(function (x) { return x.id === g; })[0]; page(KG.hub(g), gg ? gg.name : 'Activities'); }
  KG.init({ app: app, site: 'forensics', units: ALLU.filter(ready).map(function (n) { return { n: n, name: UNITS[n].name }; }), acts: kgActs, groupOf: groupOf, rerender: function () { route(); } });

  window.addEventListener('hashchange', function () { route(); var h = app.querySelector('h2,.k-q'); if (h && location.hash.length > 2) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } });
  route(); KG.sync();
})();
