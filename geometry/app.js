/* asl.cool/geometry — engine (Geometry Prep study site, 2026-12-11).
   Built on the shared asl.cool student kit (/kit/) and Colleen's design standards (dev/UNIVERSAL-DESIGN.md):
   Home → Unit → Lesson or Activity → Results → recommended next. No sign-in: progress stays in this browser. */
(function () {
  var app = document.getElementById('app');
  var KEY = 'aslcool-geometry-v1';
  var store = { read: {}, tq: {}, miss: {}, best: {}, cards: {}, daily: {}, cur: null, finalU: null };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) for (var k in store) if (sv[k] != null) store[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  var spot = window.KIT ? KIT.spot('geometry') : { save: function () {}, get: function () { return null; } };
  var I = window.KICON || function () { return ''; };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function glue(s) { return String(s).replace(/([)\d\w])°/g, '$1\u2060°').replace(/m∠/g, 'm\u2060∠\u2060'); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  var UNITS = [null,
    { n: 1, name: 'Tools of Geometry', blurb: 'Points, lines, and planes; segments, midpoints, and distance; angles and angle pairs.' },
    { n: 2, name: 'Reasoning and Proof', blurb: 'If-then statements, logic, properties of equality, and your first two-column proofs.' },
    { n: 3, name: 'Parallel and Perpendicular Lines', blurb: 'Angles made by a transversal, proving lines parallel, slope, and equations of lines.' },
    { n: 4, name: 'Transformations', blurb: 'Translations, reflections, rotations, dilations, and what they tell us about congruence and similarity.' },
    { n: 5, name: 'Congruent Triangles', blurb: 'The triangle angle sum, isosceles triangles, SSS, SAS, ASA, AAS, HL, and CPCTC.' },
    { n: 6, name: 'Relationships Within Triangles', blurb: 'Bisectors, medians, altitudes, midsegments, and triangle inequalities.' }
  ];
  var ALLU = [1, 2, 3, 4, 5, 6];
  // drawn unit icons (24×24 line art, like the kit's activity icons)
  var UICON = {
    1: '<path d="M3 18L21 6"/><circle cx="7" cy="15.3" r="1.6" fill="currentColor"/><circle cx="16" cy="9.3" r="1.6" fill="currentColor"/><path d="M4 21h6"/>',
    2: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M5.5 8.5h4M14.5 8.5h4M5.5 12.5h4M14.5 12.5h3M5.5 16.5h4M14.5 16.5h4"/>',
    3: '<path d="M2 8h20M2 15h20M8 21L16 2"/>',
    4: '<path d="M3 20l4-7 4 7z" fill="currentColor" fill-opacity=".25"/><path d="M13 11l4-7 4 7z"/><path d="M9 10c1-3 3-4.5 5-5" stroke-dasharray="2 2"/><path d="M12.6 4.2l1.6.8-.8 1.6"/>',
    5: '<path d="M2 19l4-12 5 12z"/><path d="M13 19l4-12 5 12z"/><path d="M3.3 13.6l1.6.6M14.3 13.6l1.6.6"/>',
    6: '<path d="M3 20L12 4l9 16z"/><path d="M12 4v16" stroke-dasharray="2 2"/><path d="M7.5 12h9"/>'
  };
  function uicon(n, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + UICON[n] + '</svg>'; }
  function uc(n) { return 'var(--u' + n + ')'; }

  /* ---------- content index ---------- */
  function U(n) { return GEO.U[n] || { lessons: [], q: [], cards: [], traps: [] }; }
  function ready(n) { return !!(GEO.U[n] && GEO.U[n].q && GEO.U[n].q.length); }
  function unitOpen(id) { return !window.ASLF || window.ASLF.show(id); } // 2026-12-11 Teacher Portal: closed units stay out of mixed practice
  function uOpen(n) { return unitOpen('u' + n); }
  function qo(t) { return !!(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); } // per-question switch (2026-12-11): a teacher hid this question
  function qb(t, u) { return window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }
  var Q = {}, LESS = {}, ORDER = [];
  ALLU.forEach(function (n) {
    U(n).lessons.forEach(function (L, i) { LESS[L.id] = { u: n, i: i, L: L }; ORDER.push(L.id); });
    U(n).q.forEach(function (x) {
      var key = x.t + ':' + hash(x.q + '|' + x.c[0]);
      Q[key] = { key: key, u: n, t: x.t, q: x.q, f: x.f, h: x.h, sol: x.sol || [], lvl: x.lvl || 1, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) };
    });
  });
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
    d.innerHTML = String(html).replace(/<br\s*\/?>/gi, '. ').replace(/<\/(li|div|p|tr|h3)>/gi, '. ').replace(/<\/t[dh]>/gi, ', ')
      .replace(/<span class="ov">/g, ' segment ').replace(/<span class="ray">/g, ' ray ').replace(/<span class="line">/g, ' line ');
    return d.textContent
      .replace(/m∠/g, ' the measure of angle ').replace(/∠/g, ' angle ').replace(/△/g, ' triangle ').replace(/≅/g, ' is congruent to ').replace(/≇/g, ' is not congruent to ')
      .replace(/∥/g, ' is parallel to ').replace(/⊥/g, ' is perpendicular to ').replace(/≠/g, ' is not equal to ').replace(/≈/g, ' is about ').replace(/≤/g, ' is at most ').replace(/≥/g, ' is at least ')
      .replace(/√/g, ' the square root of ').replace(/π/g, ' pi ').replace(/°/g, ' degrees ').replace(/(\d)\s*−\s*(\d)/g, '$1 minus $2').replace(/−/g, ' negative ').replace(/→/g, ' maps to ').replace(/↔/g, ' ')
      .replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/²/g, ' squared ').replace(/([A-Z])'/g, '$1 prime ')
      .replace(/\b(SSS|SAS|ASA|AAS|SSA|AAA|HL|CPCTC)\b/g, function (m) { return m.split('').join(' '); })
      .replace(/\b([A-Z])([A-Z])([A-Z])?([A-Z])?\b/g, function (m) { return /^(II|IV|VI|OK|USA|ASL|AM|PM)$/.test(m) ? m : m.split('').join(' '); })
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
  function fig(f) { if (!f) return ''; var i = FIGS.push(f) - 1; var svg; try { svg = GEO.fig(f); } catch (e) { return ''; } return '<button class="zoom" type="button" data-fig="' + i + '" aria-label="Enlarge the figure">' + svg + '<span class="zb" aria-hidden="true">Tap to enlarge</span></button>'; }
  function openZoom(z) {
    var f = FIGS[+z.getAttribute('data-fig')]; if (!f) return;
    var box = document.createElement('div'); box.className = 'lightbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Enlarged figure');
    box.innerHTML = GEO.fig(f) + '<button class="k-btn k-primary" type="button">Close</button>';
    function close() { box.remove(); document.removeEventListener('keydown', key); z.focus(); }
    function key(e) { if (e.key === 'Escape') close(); }
    box.addEventListener('click', function (e) { if (e.target === box || e.target.tagName === 'BUTTON') close(); });
    document.addEventListener('keydown', key);
    document.body.appendChild(box); box.querySelector('button').focus();
  }

  function page(html, title) {
    stopTalk(); FIGS = [];
    app.innerHTML = html; symFix(app); window.scrollTo(0, 0);
    document.title = (title ? title + ' · ' : '') + 'Geometry Practice · asl.cool';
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
  // the "Continue Learning" / "Start Studying" card (shown above the chooser and on View everything)
  function nextCard() {
    var s = spot.get(), h = '';
    var avail = ALLU.filter(ready).filter(uOpen);      // Teacher Portal: Start Studying only offers an open unit (2026-12-11)
    var AF = window.ASLF, shut = s && s.href && ((s.u && !uOpen(s.u)) || (AF && AF.hit && !(AF.teacher && !AF.preview) && AF.hit(s.href)));      // Teacher Portal: never offer to continue in a part a teacher closed (2026-12-11)
    if (s && s.href && !shut) {
      h += '<section class="card next" style="--uc:' + uc(s.u || 1) + '" aria-label="Continue Learning"><span class="bigic">' + uicon(s.u || 1, 34) + '</span><div class="ntxt"><div class="label">Continue Learning</div><b>' + esc(s.label) + '</b><span class="where">' + esc(s.where || '') + '</span></div>' + btn(s.href, 'Continue Learning', 'primary') + '</section>';
    } else if (avail.length) {
      var f0 = U(avail[0]).lessons.filter(function (l) { return !(AF && AF.hit && !(AF.teacher && !AF.preview) && AF.hit('#/l/' + l.id)); })[0] || U(avail[0]).lessons[0];
      h += '<section class="card next" style="--uc:' + uc(avail[0]) + '"><span class="bigic">' + uicon(avail[0], 34) + '</span><div class="ntxt"><div class="label">Start Studying</div><b>Lesson ' + f0.id + ': ' + esc(f0.h) + '</b><span class="where">Short lessons with pictures and worked examples, then practice with hints. Your progress saves on this device.</span></div>' + btn('#/l/' + f0.id, 'Start', 'primary') + '</section>';
    }
    return h;
  }
  /* 2026-12-12 home chooser (kit/path.js, Colleen: "structure it in a branching way and also offer a view all"): one question at a time.
     No Geometry Canvas material is saved yet (geometry-materials/ has none), so the answers use this site's own units and the Semester 1 final
     with no dates; rename them to match the class when Canvas access comes. The old full home page is #/all ("View everything"). */
  function home(path) {
    if (!window.KPATH) return homeAll();
    var AF = window.ASLF, open = ALLU.filter(ready).filter(uOpen), nm = missKeys().length;
    function on(id) { return !AF || AF.show(id) !== false; }
    function T(href, icon, name, sub, best) { return { href: href, icon: icon, name: name, sub: sub, best: best }; }
    function ui(n) { return '<span style="color:' + uc(n) + '">' + uicon(n, 34) + '</span>'; }
    var units = open.map(function (n) {
      var L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length, best = store.best['t' + n];
      return { key: 'u' + n, href: '#/u/' + n, icon: ui(n), label: 'Unit ' + n + ': ' + UNITS[n].name, sub: rd + ' of ' + L.length + ' lessons read' + (best != null ? ' · Test best ' + best + '%' : '') };
    });
    var lessons = open.map(function (n) {
      return { key: 'u' + n, icon: ui(n), label: 'Unit ' + n + ': ' + UNITS[n].name, sub: U(n).lessons.length + ' lessons', title: 'Unit ' + n + ' lessons',
        items: U(n).lessons.map(function (L) { return T('#/l/' + L.id, ui(n), 'Lesson ' + L.id + ': ' + esc(L.h), tstat(L.id).label); }) };
    });
    var gOff = AF && AF.show && AF.show('games') === false;
    var games = [['vault', '🔐', 'Angle Vault'], ['tug', '🪢', 'Angle Pair Tug-of-War'], ['shortcut', '⚖️', 'Shortcut Showdown'], ['land', '🎯', 'Land the Shape'], ['doctor', '🩺', 'Proof Doctor'], ['sticks', '🪵', 'Stick Gamble'], ['climb', '🧗', 'Coordinate Climb']];
    var solo = (gOff ? [] : games.map(function (g) { return T('#/solo/' + g[0], g[1], g[2], 'Solo game'); }))
      .concat(summitOn() ? [T('#/summit', '⛰️', 'Summit or Sea Floor', 'Solve for coordinates to climb or dive')] : [], arcadeTiles('').map(function (t) { return T(t.href, t.icon || '🕹️', t.name, t.sub); }));
    var labs = Object.keys(GEO.labs || {}).length && on('labs'), proof = GEO.labs && GEO.labs.proof && uOpen(GEO.labs.proof.u), steps = stepsFor().length > 0;
    function clean(list) { return list.filter(Boolean); }
    var tree = { q: 'What are you getting ready for?', opts: [
      on('final') || on('pfinal') ? { key: 'final', icon: '🎓', label: 'The Semester 1 final', sub: 'Mixed questions from the units on your final', next: { q: 'How do you want to study for the final?', opts: [
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Vocabulary, theorems, and worked steps', title: 'Go over what you need to know', items: clean([
          on('cards') ? T('#/cards', '🃏', 'Flashcards', 'Vocabulary, theorems, and postulates') : null,
          on('vocab') ? T('#/vocab', '📚', 'Vocabulary and Theorems', 'Look up any word or theorem') : null,
          steps ? T('#/steps', '🪜', 'Step-by-Step Solving', 'Watch a solution, then choose each step yourself') : null,
          proof ? T('#/lab/proof', '🧩', 'Proof Builder', 'Drag statements and reasons into two-column proofs') : null,
          labs ? T('#/labs', '🧪', 'Hands-on Labs', 'Drag, slide, and explore the geometry') : null ]) },
        { key: 'practice', icon: '✏️', label: 'Practice questions', sub: 'With a hint and the steps after every answer', title: 'Practice questions', items: clean([
          on('final') ? T('#/final', '✏️', 'Final Review', 'Pick the units on your final. Hint and full steps after each question') : null,
          on('daily') ? T('#/daily', '📅', 'Daily 10', dailyDone() ? 'Done today ✓ · do another round any time' : '10 questions picked for you, about 5 minutes') : null,
          on('missed') ? T('#/missed', '🔁', 'Practice Missed Questions' + (nm ? ' (' + nm + ')' : ''), nm ? 'Get each one right twice to clear it' : 'Questions you miss will wait here') : null ]) },
        { key: 'test', icon: '📝', label: 'Test myself', sub: 'Like the real thing, score at the end', title: 'Test yourself', items: clean([
          on('final') && on('pfinal') ? T('#/final', '🎓', 'Practice Final', 'Pick your units, then choose Take a Practice Final', store.best.final) : null,
          kitOn('printtest', 'KPRINT') ? T('#/printtest', '🖨️', 'Print a practice test', 'On paper, with an answer key') : null ].concat(
          open.map(function (u) { return T('#/test/' + u, ui(u), 'Unit ' + u + ' Practice Test', UNITS[u].name, store.best['t' + u]); }))) }
      ] } } : null,
      units.length ? { key: 'unit', icon: '📘', label: 'A unit quiz or test', sub: 'Pick the unit, then learn, practice, or take the practice test', next: { q: 'Which unit?', opts: units } } : null,
      lessons.length ? { key: 'lesson', icon: '📝', label: 'Today’s lesson or homework', sub: 'Find the lesson from class', next: { q: 'Which unit is it in?', opts: lessons } } : null,
      solo.length || !gOff ? { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'Solo, or with your class', next: { q: 'Who is playing?', opts: [
        gOff ? null : { key: 'join', href: '#/join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' },
        solo.length ? { key: 'solo', icon: '🎮', label: 'Just me', sub: solo.length + ' games', title: 'Games to play on your own', items: solo } : null
      ] } } : null,
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board, and the Figure Maker', title: 'For teachers', items: clean([
        gOff ? null : T('#/class', '📽️', 'Run a class game', 'Students join on their own devices'),
        labs ? T('#/labs', '🧪', 'Hands-on Labs', 'Simulators to project and drag live') : null,
        proof ? T('#/lab/proof', '🧩', 'Proof Builder', 'Build a proof together on the board') : null,
        { href: '/geometry/maker', attrs: ' target="_blank" rel="noopener"', icon: '📐', name: 'Figure Maker ↗', sub: 'Make figures for tests, worksheets, and slides' },
        kitOn('printtest', 'KPRINT') ? T('#/printtest', '🖨️', 'Print a practice test', 'With an answer key') : null,
        T('teachers.html', '📄', 'Teacher guide', 'One page: what is on this site') ]) }
    ] };
    page(KPATH.render({ base: '#/go', all: '#/all', key: 'geometry', path: path || [], tree: tree, top: nextCard() }) +
      '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>');
  }
  function homeAll() {
    var h = (window.KPATH ? '<div class="k-bar"><a class="k-btn k-tertiary" href="#/">← Help me choose</a></div>' : '') + nextCard();
    if (!window.ASLF || window.ASLF.show('final')) h += '<section class="card final"><span class="bigic">' + I('test') + '</span><div class="ntxt"><b>Semester 1 Final Review</b><span class="where">Mixed questions from the units on your final, with hints and step-by-step answers.</span></div>' + btn('#/final', 'Start Final Review', 'secondary') + '</section>';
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
    h += '<div class="label sec">More Ways to Study</div><div class="ways">' +
      way('#/cards', 'cards', 'Flashcards', 'Vocabulary, theorems, and postulates') +
      way('#/vocab', 'book', 'Vocabulary and Theorems', 'Look up any word or theorem') +
      (Object.keys(GEO.labs || {}).length ? way('#/labs', 'lab', 'Hands-on Labs', 'Drag, slide, and explore the geometry') : '') +
      (stepsFor().length ? way('#/steps', 'example', 'Step-by-Step Solving', 'Watch a solution, then choose each step yourself') : '') + '</div>';
    h += gamesBox();
    /* 2026-12-11 Colleen: a note for teachers pointing to the Figure Maker (teacher tool for test and worksheet figures) */
    h += '<section class="card tnote" aria-label="For teachers"><div class="tn-ic" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M6 40L20 10l22 30z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M14 40a8 8 0 0 0-3-6" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="10" r="3.5" fill="currentColor"/><circle cx="6" cy="40" r="3.5" fill="currentColor"/><circle cx="42" cy="40" r="3.5" fill="currentColor"/></svg></div>' +
      '<div class="ntxt"><div class="label">For teachers</div><b class="tn-h">Make your own test and worksheet figures</b>' +
      '<p>The <b>Geometry Figure Maker</b> draws clean figures for quizzes, tests, worksheets, and slides: triangles with tick marks, parallel lines and transversals, angles, circles, coordinate planes, 3D solids, and more. Pick your unit and it shows only the tools that unit needs, or start from a ready-made figure.</p>' +
      '<p class="tn-how">Click <b>Copy picture</b> and paste it straight into Google Docs, Canvas, or Word, or download a see-through PNG. Free, no sign-in, and your figures stay in your browser.</p></div>' +
      '<a class="k-btn k-primary" href="/geometry/maker" target="_blank" rel="noopener">Try the Figure Maker</a></section>';
    h += '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>';
    page(h);
  }
  function way(href, icon, b, small) { return '<a class="way" href="' + href + '"><span class="wi">' + I(icon) + '</span><span><b>' + b + '</b><small>' + small + '</small></span></a>'; }

  /* ================= UNIT ================= */
  /* 2026-12-11 unit hub (kit/hub.js): Simulators for class first, then Learn · Practice · Quiz, each on its own page (#/u/3/learn) */
  function unitPage(n, sec) {
    var u = UNITS[n]; if (!u || !ready(n)) return home();
    var L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length;
    var prac = L.filter(function (x) { return (store.tq[x.id] || []).length >= 4; }).length, best = store.best['t' + n];
    var nx = firstOpenLesson(n), nm = missKeys(n).length, labs = labsFor(n);
    var hub = { base: '#/u/' + n, sections: [
      { key: 'sim', blurb: 'Drag, slide, and explore. Great on the board in class.', items: labs.map(function (id) { return { href: '#/lab/' + id, icon: I('lab'), name: esc(GEO.labs[id].name), sub: GEO.labs[id].blurb }; }) },
      { key: 'learn', note: rd + ' of ' + L.length + ' lessons read', done: rd >= L.length,
        html: '<ul class="list" style="--uc:' + uc(n) + '">' + L.map(function (x) {
          var st = tstat(x.id);
          return '<li class="litem"><span class="lnum">' + x.id + '</span><span class="lname"><a href="#/l/' + x.id + '">' + esc(x.h) + '</a></span>' + badge(st) +
            '<span class="row"><a class="k-btn k-secondary" href="#/l/' + x.id + '">Lesson</a><a class="k-btn k-secondary" href="#/p/' + x.id + '">Practice</a></span></li>';
        }).join('') + '</ul>' },
      { key: 'practice', note: prac + ' of ' + L.length + ' lessons practiced', done: prac >= L.length,
        items: [{ href: '#/p/' + n, icon: I('practice'), name: 'Mixed Practice', sub: '12 questions from the whole unit' },
          { href: '#/cards/' + n, icon: I('cards'), name: 'Flashcards', sub: U(n).cards.length + ' cards for Unit ' + n }].concat(kitOn('present', 'KPRES') ? [{ href: '#/present/' + n, icon: '🖥️', name: 'Present the cards', sub: 'For class: one big card at a time on the board' }] : []).concat([
          { href: '#/missed/' + n, icon: I('review'), name: 'Practice Missed Questions', sub: nm ? nm + ' waiting from this unit' : 'None waiting right now' }].concat(summitOn() && (n === 1 || n === 4) ? [{ href: '#/summit', icon: I('game'), name: 'Summit or Sea Floor (game)', sub: n === 1 ? 'Midpoints lead you up the mountain' : 'Transformations lead you up the mountain' }] : []).concat(stepsFor(n).map(function (id) { var k = GEO.steps[id]; return { href: '#/steps/' + id, icon: I('example'), name: 'Step by Step: ' + esc(k.name), sub: k.blurb }; }))),
        html: U(n).traps.length ? '<details class="more sec"><summary>Common mistakes in this unit (' + U(n).traps.length + ')</summary>' + U(n).traps.map(function (t) { return '<div class="trap"><b>' + t[0] + '</b>' + t[1] + ' ' + spk(t[0] + '. ' + t[1]) + '</div>'; }).join('') + '</details>' : '' },
      { key: 'quiz', done: best != null, items: [{ href: '#/test/' + n, icon: I('test'), name: 'Unit ' + n + ' Practice Test', sub: '20 questions. See your answers at the end.', best: best }] },
      { key: 'games', items: arcadeTiles('/' + n) }      // 2026-12-11 shared Arcade (kit/arcade.js)
    ] };
    if (labs.length > 6) hub.simCap = 4;
    if (sec && !KHUB.has(hub, sec)) sec = '';
    var h = back(sec ? '#/u/' + n : '#/', sec ? 'Unit ' + n : 'All Units') + '<div class="uhead" style="--uc:' + uc(n) + '"><span class="bigic">' + uicon(n, sec ? 28 : 40) + '</span><div><div class="label" style="margin:0">Unit ' + n + '</div><h2>' + u.name + '</h2></div></div>';
    if (!sec) {
      h += '<p class="lead">' + u.blurb + '</p><div class="uprog" style="margin:-8px 0 16px"><span>' + rd + ' of ' + L.length + ' lessons read</span><span>' + prac + ' of ' + L.length + ' lessons practiced</span>' + (best != null ? '<span>Unit test best: ' + best + '%</span>' : '') + '</div>';
      if (nx) h += '<div class="k-next" style="--k-accent:' + uc(n) + '"><p class="k-why">Recommended next: ' + esc(nx.why) + '</p><div class="row"><a class="k-btn k-primary" href="' + nx.href + '">' + esc(nx.label) + '</a><span>' + esc(nx.name) + '</span></div></div>';
      else h += '<div class="k-next"><p class="k-why">You finished every lesson and the unit test. Keep it fresh with mixed practice or move on to the next unit.</p><div class="row">' + btn('#/p/' + n, 'Mixed Practice', 'primary', 'practice') + (ready(n + 1) ? btn('#/u/' + (n + 1), 'Go to Unit ' + (n + 1)) : '') + '</div></div>';
    }
    h += sec ? KHUB.section(hub, sec) : KHUB.chooser(hub);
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
    /* 2026-12-11 real-world photos (photos.js) */
    var PF = window.ASLF;      // Teacher Portal switch 'photos' (2026-12-11): students skip the photos when a teacher turns them off; teachers see them tagged
    var PSTY = picStyle();      // Photo / Cartoon switch (2026-12-11, Colleen: "keep the cartoon options"); remembered on this device
    if (!PF || PF.show('photos')) ((GEO.photos || {})[id] || []).forEach(function (ph) {
      var hasC = !!(GEO.cartoons || {})[ph.src], cart = ph.only === 'cartoon' || (hasC && PSTY === 'cartoon');
      h += '<figure class="card real"><div class="rpic"><img src="img/' + (cart ? 'cartoon/' : 'real/') + ph.src + '.jpg" alt="' + esc(ph.alt) + '" loading="lazy" data-src="' + esc(ph.src) + '">' +
        (hasC && ph.only !== 'cartoon' ? '<div class="rsw" role="group" aria-label="Picture style"><button type="button" data-psty="photo" aria-pressed="' + !cart + '">Photo</button><button type="button" data-psty="cartoon" aria-pressed="' + cart + '">Cartoon</button></div>' : '') +
        (window.GEODRAW && (!PF || PF.show('draw')) ? '<button type="button" class="k-btn k-secondary rdraw" data-rdraw>✏️ <span>Draw on it</span></button>' + (PF && PF.mark ? PF.mark('draw') : '') : '') + '</div>' +
        '<figcaption><div class="label">' + I('lab') + ' See it in real life' + (PF && PF.mark ? PF.mark('photos') : '') + '</div><p>' + ph.cap + '</p>' +
        '<div class="rq"><b>Think about it:</b> ' + ph.q + '</div>' +
        '<button class="k-btn k-secondary" type="button" data-rshow>Show the answer</button><div class="ra" hidden><b>Answer:</b> ' + ph.a + '</div></figcaption></figure>';
    });
    h += '<h3 class="sec">' + I('example') + ' Worked Example' + (L.ex.length > 1 ? 's' : '') + '</h3><p class="mute" style="margin-top:-4px">Try it yourself first, then show one step at a time.</p>';
    L.ex.forEach(function (e, j) {
      h += '<div class="ex" data-ex="' + j + '"><div class="label">Example ' + (j + 1) + ' of ' + L.ex.length + '</div><div class="row" style="align-items:flex-start;gap:16px">' +
        (e.f ? '<div class="figbox">' + fig(e.f) + '</div>' : '') + '<div style="flex:1 1 260px"><div class="exq">' + e.q + '</div>' + spk(e.q + '. ' + e.steps.join('. ') + '. Answer: ' + e.a, 'Read Aloud') +
        '<ol class="steps">' + e.steps.map(function (s, k) { return '<li' + (k ? ' hidden' : ' hidden') + '>' + s + '</li>'; }).join('') + '</ol><div class="answer" hidden>Answer: ' + e.a + '</div>' +
        '<div class="row" style="margin-top:8px"><button class="k-btn k-secondary" type="button" data-step>Show Step 1</button><button class="k-btn k-tertiary" type="button" data-all>Show All Steps</button></div></div></div></div>';
    });
    stepsFor(n).filter(function (k) { return GEO.steps[k].lesson === id || GEO.stepsLesson[id] === k; }).forEach(function (k) { h += '<div class="sec">' + way('#/steps/' + k, 'example', 'Step by step: ' + GEO.steps[k].name, 'Watch a worked solution, then choose each step yourself') + '</div>'; });
    labsFor(n).filter(function (k) { return GEO.labs[k].lesson === id; }).forEach(function (k) { h += '<div class="sec">' + way('#/lab/' + k, 'lab', 'Try it: ' + GEO.labs[k].name, GEO.labs[k].blurb) + '</div>'; });
    h += '<div class="k-next sec"><p class="k-why">Ready? Practice ' + id + ' with hints and step-by-step answers.</p><div class="row"><a class="k-btn k-primary" href="#/p/' + id + '" data-read>' + I('practice') + ' Practice This Lesson</a>' +
      (nextL ? '<a class="k-btn k-secondary" href="#/l/' + nextL.id + '" data-read>Next Lesson: ' + esc(nextL.h) + '</a>' : '<a class="k-btn k-secondary" href="#/test/' + n + '" data-read>Unit ' + n + ' Practice Test</a>') +
      '<a class="k-btn k-tertiary" href="#/u/' + n + '" data-read>Return to Unit</a></div></div></article>';
    page(h, 'Lesson ' + id);
    app.querySelectorAll('[data-read]').forEach(function (a) { a.addEventListener('click', function () { store.read[id] = 1; save(); }); });
    app.querySelectorAll('[data-psty]').forEach(function (b) { b.addEventListener('click', function () {
      var v = b.getAttribute('data-psty'); picStyle(v);
      app.querySelectorAll('.real').forEach(function (f) { var sw = f.querySelector('.rsw'), im = f.querySelector('img'); if (!sw) return;
        im.src = 'img/' + (v === 'cartoon' ? 'cartoon/' : 'real/') + im.getAttribute('data-src') + '.jpg';
        sw.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-psty') === v)); }); });
      if (window.KIT && KIT.announce) KIT.announce(v === 'cartoon' ? 'Showing cartoons' : 'Showing photos'); }); });
    app.querySelectorAll('[data-rdraw]').forEach(function (b) {   // Draw on it (draw.js, 2026-12-12)
      var f = b.closest('.real'), im = f.querySelector('img'), lab = b.querySelector('span');
      function mark() { lab.textContent = GEODRAW.has(im.getAttribute('src')) ? 'Keep drawing' : 'Draw on it'; }
      mark(); f.querySelectorAll('[data-psty]').forEach(function (x) { x.addEventListener('click', function () { setTimeout(mark, 0); }); });
      b.addEventListener('click', function () {
        var rq = f.querySelector('.rq'), ra = f.querySelector('.ra');
        GEODRAW.open({ img: im.getAttribute('src'), alt: im.alt, title: 'Lesson ' + id, q: rq ? rq.innerHTML.replace(/^<b>Think about it:<\/b>\s*/, '') : '', a: ra ? ra.innerHTML.replace(/^<b>Answer:<\/b>\s*/, '') : '', onClose: mark });
      }); });
    app.querySelectorAll('[data-rshow]').forEach(function (b) { b.addEventListener('click', function () { var a = b.nextElementSibling; a.hidden = !a.hidden; b.textContent = a.hidden ? 'Show the answer' : 'Hide the answer'; }); });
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
        '<div class="qmain"><div class="label">Lesson ' + it.t + ' · ' + esc(lname(it.t)) + (it.lvl === 2 ? ' · Challenge' : '') + '</div><div class="k-q" id="qtext">' + it.q + '</div>' + qb(Q[st.keys[st.i]].q, 'Unit ' + it.u) +
        '<div class="spkrow">' + spk(it.q + '. ' + ch.map(function (c, i) { return 'ABCD'[i] + '. ' + c.t; }).join('. '), 'Read Aloud') + '</div>' +
        '<div role="group" aria-labelledby="qtext">' + ch.map(function (c, i) { return '<button class="k-opt" type="button" data-i="' + i + '" aria-pressed="false"><span class="k-l">' + 'ABCD'[i] + '</span><span>' + c.t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div>' +
        '<div id="hint"></div><div id="fb"></div></div></div>' +
        '<div class="k-actions">' + (o.test ? '' : (it.h ? '<button class="k-btn k-secondary" id="hintB" type="button">Show Hint</button>' : '') + stepsBtn(it.t)) + '<span class="k-grow"></span>' +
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
            '<p class="k-line"><b>The correct answer is ' + 'ABCD'[ch.indexOf(right)] + ': ' + right.t + '.</b> ' + right.why + '</p>' + spk('You picked ' + plain(c.t) + '. ' + plain(c.why) + '. The correct answer is ' + plain(right.t) + '. ' + plain(right.why), 'Read Aloud') + steps + '</div>';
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
        (o.u ? btn('#/u/' + o.u, 'Return to Unit') : '') + btn('#/', 'All Units', 'tertiary') + '</div></div>';
      h += '<h3 class="sec">Review Answers</h3><ul class="rlist">' + st.log.map(function (x, i) {
        var it = Q[x.k]; if (!it) return '';
        var right = it.ch.filter(function (c) { return c.ok; })[0], mine = it.ch.filter(function (c) { return c.t === x.pick; })[0];
        return '<li class="' + (x.ok ? 'ok' : 'no') + '"><details' + (x.ok ? '' : (o.test ? ' open' : '')) + '><summary>' + (x.ok ? '✓' : '✗') + ' Question ' + (i + 1) + ' · ' + esc(lname(it.t)) + '</summary>' +
          (it.f ? fig(it.f) : '') + '<p>' + it.q + '</p>' + (x.ok ? '<p><b>Your answer: ' + right.t + '</b> ✓ ' + right.why + '</p>' :
            '<p><b>You picked: ' + x.pick + '</b> ✗ ' + (mine ? mine.why : '') + '</p><p><b>Correct answer: ' + right.t + '</b> ' + right.why + '</p>') +
          (it.sol.length ? '<ol class="steps">' + it.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' : '') + '</details></li>';
      }).join('') + '</ul>';
      page(h, o.title + ' results');
      document.getElementById('again').onclick = function () { store.cur = null; save(); route(true); };
    }
  }
  function recommend(o, nWrong, total) {
    var u = o.u, low = nWrong / (total || 1) > 0.3;
    if (nWrong >= 3 && o.kind !== 'lesson') return { href: '#/missed' + (u ? '/' + u : ''), label: 'Practice Missed Questions', why: 'Go over the ones you missed while they are fresh.' };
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
  function lessonSet(id, n) { var all = qOf(function (q) { return q.t === id; }); var a = shuffle(all.filter(function (q) { return q.lvl === 1; })), b = shuffle(all.filter(function (q) { return q.lvl === 2; })); var k = Math.min(b.length, Math.round(n / 3)); return a.slice(0, n - k).concat(b.slice(0, k)).concat(a.slice(n - k)).slice(0, n); }
  function spread(units, n) {
    // even mix across lessons of the chosen units, about one third challenge questions
    var ids = []; units.forEach(function (u) { U(u).lessons.forEach(function (L) { ids.push(L.id); }); });
    var pools = {}; ids.forEach(function (id) { pools[id] = shuffle(qOf(function (q) { return q.t === id; })); });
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
    if (!keys.length) { page(back(u ? '#/u/' + u : '#/', u ? 'Return to Unit' : 'All Units') + '<div class="card"><h2>Practice Missed Questions</h2><p>Nothing waiting' + (u ? ' in Unit ' + u : '') + '. When you miss a question anywhere on the site, it lands here. Get it right twice and it clears.</p><div class="row">' + btn('#/daily', 'Daily 10', 'primary', 'review') + btn(u ? '#/u/' + u : '#/', u ? 'Return to Unit' : 'All Units') + '</div></div>', 'Missed questions'); return; }
    runQuiz({ id: 'm' + (u || ''), title: 'Practice Missed Questions', sub: u ? 'Unit ' + u : 'All units', u: u ? +u : 0, items: shuffle(keys.map(function (k) { return Q[k]; })).slice(0, 15), back: [u ? '#/u/' + u : '#/', u ? 'Return to Unit' : 'All Units'], kind: 'missed' });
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
    runQuiz({ id: 'd' + today(), title: 'Daily 10', sub: 'Review', items: shuffle(out), back: ['#/', 'All Units'], kind: 'daily' });
  }

  /* ================= FINAL ================= */
  function finalPage() {
    var avail = ALLU.filter(ready).filter(uOpen), sel = store.finalU || avail.filter(function (n) { return n <= 5; });
    if (!avail.length) { page(back('#/', 'All Units') + '<div class="card"><h2>Semester 1 Final Review</h2><p>Your teacher hasn\'t opened any units for this yet.</p></div>', 'Final Review'); return; }
    var h = back('#/', 'All Units') + '<div class="card"><h2>' + I('test') + ' Semester 1 Final Review</h2><p class="lead">Pick the units on your final. Questions are mixed evenly across every lesson in those units.</p>' +
      '<div class="label">Units on my final</div><div class="chk" id="uset">' + avail.map(function (n) { return '<label><input type="checkbox" value="' + n + '"' + (sel.indexOf(n) >= 0 ? ' checked' : '') + '> Unit ' + n + ': ' + UNITS[n].name + '</label>'; }).join('') + '</div>' +
      '<div class="label sec" style="margin-top:24px">How many questions?</div><div class="chk" id="nset">' + [20, 30, 40].map(function (k) { return '<label><input type="radio" name="n" value="' + k + '"' + (k === 30 ? ' checked' : '') + '> ' + k + ' questions</label>'; }).join('') + '</div>' +
      '<div class="k-next" style="margin-top:24px"><p class="k-why">Final Review shows a hint and the full steps after every question. Practice Final saves the answers for the end, like the real test.</p><div class="row"><button class="k-btn k-primary" id="fr" type="button">Start Final Review</button><button class="k-btn k-secondary" id="pf" type="button">Take a Practice Final</button></div></div>' +
      (store.best.final != null ? '<p class="mute">Practice Final best: ' + store.best.final + '%</p>' : '') +
      (kitOn('printtest', 'KPRINT') ? '<p style="margin-top:16px">' + btn('#/printtest', '🖨️ Print a practice test', 'secondary') + ' <span class="mute">Paper test with an answer key, new questions each time.</span></p>' : '') + '</div>';
    page(h, 'Final Review');
    function go(test) {
      var us = [].map.call(app.querySelectorAll('#uset input:checked'), function (i) { return +i.value; });
      if (!us.length) { alert('Pick at least one unit.'); return; }
      store.finalU = us; save();
      var n = +app.querySelector('#nset input:checked').value;
      location.hash = '#/' + (test ? 'pfinal' : 'freview') + '/' + us.join('') + '/' + n;
    }
    document.getElementById('fr').onclick = function () { go(false); };
    document.getElementById('pf').onclick = function () { go(true); };
  }
  function finalRun(test, us, n) {
    var units = String(us).split('').map(Number).filter(ready).filter(uOpen);
    runQuiz({ id: (test ? 'pf' : 'fr') + us + n, title: test ? 'Practice Final' : 'Final Review', sub: 'Units ' + units.join(', '), items: spread(units, +n || 30), back: ['#/final', 'Final Review'], test: test, kind: test ? 'test' : 'final', bestKey: test ? 'final' : null });
  }

  /* ================= FLASHCARDS ================= */
  function cardsPage(u) {
    var units = u ? [+u] : ALLU.filter(ready).filter(uOpen), all = [];
    units.forEach(function (n) { U(n).cards.forEach(function (c) { if (!qo(c[0])) all.push({ u: n, f: c[0], b: c[1], fig: c[2], key: n + ':' + hash(c[0]) }); }); });
    if (!all.length) return home();
    var deck = shuffle(all.filter(function (c) { return !store.cards[c.key]; })); if (!deck.length) deck = shuffle(all);
    var i = 0, again = [];
    var bk = u ? ['#/u/' + u, 'Return to Unit'] : ['#/', 'All Units'];
    spot.save({ href: location.hash, label: 'Flashcards' + (u ? ': Unit ' + u : ''), where: all.length + ' cards', u: u ? +u : 1 });
    function show() {
      if (i >= deck.length) return done();
      var c = deck[i];
      page('<div class="k-bar"><a class="k-btn k-tertiary" href="' + bk[0] + '">← Save and Exit</a><span class="k-name">' + (u ? 'Unit ' + u : 'All units') + ' · <b>Flashcards</b></span><span class="k-prog">Card ' + (i + 1) + ' of ' + deck.length + '</span></div>' +
        '<div class="k-track"><i style="width:' + (i / deck.length * 100) + '%"></i></div>' +
        '<div class="fc"><button class="fcin" id="fc" type="button" aria-label="Flip the card"><div class="fside"><div>' + c.f + '</div>' + (c.fig ? GEO.fig(c.fig) : '') + '<small>Tap or press Space to flip</small></div><div class="fside back" aria-hidden="true"><div>' + c.b + '</div></div></button>' +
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
    var h = back('#/', 'All Units') + '<h2>' + I('book') + ' Vocabulary and Theorems</h2><p class="lead">Every flashcard in one place. Type to search.</p><input class="search" id="vs" type="search" placeholder="Search, for example: vertical angles" aria-label="Search vocabulary and theorems">';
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
  function labsFor(n) { return Object.keys(GEO.labs || {}).filter(function (k) { return GEO.labs[k].u === n && ready(n); }); }
  function labsPage() {
    var ks = Object.keys(GEO.labs).filter(function (k) { return uOpen(GEO.labs[k].u); });
    var h = back('#/', 'All Units') + '<h2>' + I('lab') + ' Hands-on Labs</h2><p class="lead">Drag the dots, move the sliders, and flip the switches. Watch what changes and what stays the same.</p>';
    ALLU.forEach(function (n) {
      var mine = ks.filter(function (k) { return GEO.labs[k].u === n; }).sort(function (a, b) { return String(GEO.labs[a].lesson).localeCompare(String(GEO.labs[b].lesson), undefined, { numeric: true }); });
      if (mine.length) h += '<h3 class="sec" style="color:' + uc(n) + '">Unit ' + n + ': ' + UNITS[n].name + '</h3><div class="ways">' + mine.map(function (k) { var L = GEO.labs[k]; return way('#/lab/' + k, 'lab', L.name + ' <small style="display:inline">· Lesson ' + L.lesson + '</small>', L.blurb); }).join('') + '</div>';
    });
    page(h, 'Labs');
  }
  function labPage(id) {
    var L = (GEO.labs || {})[id]; if (!L || !uOpen(L.u)) return labsPage();      // Teacher Portal: a closed unit's lab doesn't open from an old link or the resume card (2026-12-11)
    spot.save({ href: '#/lab/' + id, label: L.name, where: 'Unit ' + L.u + ' · Hands-on Lab', u: L.u });
    page('<div class="k-bar"><a class="k-btn k-tertiary" href="#/u/' + L.u + '">← Return to Unit</a><span class="k-name">Unit ' + L.u + ' · <b>Hands-on Lab</b></span></div><h2>' + L.name + '</h2><p class="lead">' + L.blurb + '</p><div class="card" id="labbox"></div>' +
      (L.noNext ? '<div class="k-next"><div class="row">' + btn('#/labs', 'All Labs', 'tertiary') + '</div></div>' : '<div class="k-next"><p class="k-why">Recommended next: use what you just saw on real questions.</p><div class="row">' + btn('#/p/' + L.lesson, 'Practice ' + L.lesson, 'primary', 'practice') + btn('#/l/' + L.lesson, 'Lesson ' + L.lesson) + btn('#/labs', 'All Labs', 'tertiary') + '</div></div>'), L.name);
    L.render(document.getElementById('labbox'));
  }

  /* ================= STEP BY STEP (2026-12-11): steps.js + kit/steps-core.js; Show Me, then My Turn (choose each step) ================= */
  function stepOn(id) { var k = GEO.steps && GEO.steps[id]; return !!k && ready(k.u) && uOpen(k.u) && unitOpen('steps') && unitOpen('u' + k.u + '.steps.' + id); }
  function stepsFor(n) { return (GEO.stepsOrder || []).filter(function (id) { return stepOn(id) && (n == null || GEO.steps[id].u === n); }); }
  function stepsBtn(t) { var id = GEO.stepsLesson && GEO.stepsLesson[t]; return id && stepOn(id) ? '<a class="k-btn k-secondary" href="#/steps/' + id + '" target="_blank" rel="noopener" title="Opens in a new tab, so you keep your place">' + I('example') + ' Step by Step</a>' : ''; }
  function stepsPage() {
    var h = back('#/', 'All Units') + '<h2>' + I('example') + ' Step-by-Step Solving</h2><p class="lead">First watch a problem solved one step at a time, with what each step does and why. Then it’s your turn: choose each next step yourself, starting with which theorem to use. Many problems can be solved in more than one order, and any order that works counts.</p>';
    ALLU.forEach(function (n) { var ids = stepsFor(n); if (!ids.length) return; h += '<h3 class="sec" style="color:' + uc(n) + '">Unit ' + n + ': ' + UNITS[n].name + '</h3><div class="ways">' + ids.map(function (id) { var k = GEO.steps[id]; return way('#/steps/' + id, 'example', k.name + ' <small style="display:inline">· ' + k.lesson + '</small>', k.blurb); }).join('') + '</div>'; });
    page(h, 'Step by Step');
  }
  function stepPage(id) {
    if (!stepOn(id)) return stepsPage();
    var k = GEO.steps[id];
    spot.save({ href: '#/steps/' + id, label: 'Step by Step: ' + k.name, where: 'Unit ' + k.u + ' · Lesson ' + k.lesson, u: k.u });
    page('<div class="k-bar"><a class="k-btn k-tertiary" href="#/u/' + k.u + '">← Return to Unit</a><span class="k-name">Unit ' + k.u + ' · <b>Step by Step</b></span></div><h2>' + esc(k.name) + '</h2><p class="lead">' + esc(k.blurb) + '</p><div id="stbox"></div>' +
      '<div class="k-next"><p class="k-why">Recommended next: try real questions on your own.</p><div class="row">' + btn('#/p/' + k.lesson, 'Practice ' + k.lesson, 'primary', 'practice') + btn('#/l/' + k.lesson, 'Lesson ' + k.lesson) + btn('#/steps', 'All Step-by-Step', 'tertiary') + '</div></div>', k.name);
    GEO.stepsRender(document.getElementById('stbox'), id, 'show');
  }

  /* ================= GAMES (2026-12-11, Colleen: "build all seven"): class.js loads only when someone opens them. Teacher Portal: section "games", one switch per game ================= */
  function gamesBox() {
    var off = window.ASLF && window.ASLF.show && window.ASLF.show('games') === false;
    var sm = summitOn() ? way('#/summit', 'game', 'Summit or Sea Floor', 'Solve for coordinates to climb a mountain or dive a trench') : '';
    sm += arcadeTiles('').map(function (t) { return way(t.href, 'game', t.name, t.sub + ' (every open unit)'); }).join('');      // 2026-12-11 shared Arcade
    if (off && !sm) return '';
    return '<div class="label sec">Games</div><div class="ways">' + (off ? '' :
      way('#/solo', 'game', 'Play Solo', 'Seven geometry games, at your own pace') +
      way('#/join', 'game', 'Join a Class Game', 'Your teacher puts a game on the board; join with the code') +
      way('#/class', 'game', 'Run a Class Game', 'For teachers: put a game on the projector')) + sm + '</div>';
  }
  function classGames(which) {
    function go() { if (window.GEOGAMES) window.GEOGAMES[which](app); else page('<div class="card">The games could not load. Check the internet and try again.</div>', 'Games'); }
    if (window.GEOGAMES) return go();
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = 'class.js?v=1'; sc.onload = go; sc.onerror = go; document.body.appendChild(sc);
  }
  function picStyle(v) { var K = 'aslcool-geometry-picstyle'; try { if (v) localStorage.setItem(K, v); return localStorage.getItem(K) || 'photo'; } catch (e) { return v || 'photo'; } }
  /* ================= SUMMIT OR SEA FLOOR (2026-12-11, Colleen's idea): kit/summit-core.js + summit-pack.js ================= */
  function summitOn() { return !!(window.SUMMIT && GEO.summitPack) && unitOpen('summit'); }
  function summitPage() {
    if (!summitOn()) return home();
    spot.save({ href: '#/summit', label: 'Summit or Sea Floor', where: 'Coordinate climbing game', u: 1 });
    page(back('#/', 'All Units') + '<h2>' + I('game') + ' Summit or Sea Floor</h2><div id="smtbox"></div>', 'Summit or Sea Floor');
    window.SUMMIT.mount(document.getElementById('smtbox'), { pack: GEO.summitPack, key: 'aslcool-geometry-summit-v1' });
  }

  /* ================= 2026-12-11 shared study tools (kit/arcade.js, kit/present.js, kit/printtest.js): this site's questions and cards in the kit's common format ================= */
  function kitOn(id, g) { return !!window[g] && unitOpen(id); }
  function kFig(f) { try { return f ? GEO.fig(f) : ''; } catch (e) { return ''; } }
  function kItem(it) { return { q: it.q, c: it.ch.map(function (c) { return c.t; }), a: 0, whys: it.ch.map(function (c) { return c.why; }), pic: kFig(it.f) }; }      // right answer first here; the kit shuffles
  function arcadeTiles(post) { return kitOn('arcade', 'KARC') ? [{ href: '#/arcade/drag' + post, icon: KARC.tile('plane', 'drag').icon, name: KARC.tile('plane', 'drag').name, sub: KARC.tile('plane', 'drag').sub }, { href: '#/arcade/cones' + post, icon: KARC.tile('plane', 'cones').icon, name: KARC.tile('plane', 'cones').name, sub: KARC.tile('plane', 'cones').sub }] : []; }
  function kitTool(p) {
    var u = +p[p[0] === 'arcade' ? 2 : 1] || 0, units = ALLU.filter(ready).filter(uOpen), bk = u ? ['#/u/' + u, 'Unit ' + u] : ['#/', 'All Units'];
    if (u && units.indexOf(u) < 0) return home();
    page('<div id="kit-tool"></div>', p[0] === 'arcade' ? (window.KARC ? KARC.tile('plane', p[1]).name : 'Arcade') : p[0] === 'present' ? 'Present the cards' : 'Print a practice test');
    var el = document.getElementById('kit-tool');
    if (p[0] === 'arcade' && kitOn('arcade', 'KARC')) return KARC.mount(el, { theme: 'plane', game: p[1], title: u ? 'Unit ' + u + ': ' + UNITS[u].name : 'Every open unit', back: bk, readAloud: true, other: '#/arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (u ? '/' + u : ''),
      items: qOf(function (x) { return !u || x.u === u; }).map(kItem) });
    if (p[0] === 'present' && kitOn('present', 'KPRES') && u) return KPRES.mount(el, { title: 'Unit ' + u + ' flashcards', back: bk, readAloud: true, labels: ['Term', 'Meaning'],
      cards: U(u).cards.filter(function (c) { return !qo(c[0]); }).map(function (c) { return [c[0] + (c[2] ? '<div>' + kFig(c[2]) + '</div>' : ''), c[1]]; }) });
    if (p[0] === 'printtest' && kitOn('printtest', 'KPRINT')) return KPRINT.mount(el, { title: 'Geometry practice test', back: ['#/final', 'Final Review'], units: units.map(function (n) { return { id: n, name: 'Unit ' + n + ': ' + UNITS[n].name, items: qOf(function (x) { return x.u === n; }).map(kItem) }; }) });
    home();
  }

  /* ================= ROUTER ================= */
  document.getElementById('vocabBtn').innerHTML = I('book') + '<span>Vocabulary</span>';
  function route(fresh) {
    var p = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    if (fresh !== true && store.cur && !/^(p|test|missed|daily|freview|pfinal)$/.test(p[0])) { /* left an activity: keep its saved spot */ }
    switch (p[0]) {
      case 'u': return unitPage(+p[1], p[2] || '');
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
      case 'labs': return labsPage();
      case 'lab': return labPage(p[1]);
      case 'class': return classGames('host');
      case 'join': return classGames('join');
      case 'solo': return classGames('solo');
      case 'steps': return p[1] ? stepPage(p[1]) : stepsPage();
      case 'summit': return summitPage();
      case 'arcade': case 'present': case 'printtest': return kitTool(p);
      case 'go': return home(p.slice(1));
      case 'all': return homeAll();
      default: return home([]);
    }
  }
  window.addEventListener('hashchange', function () { route(); var h = app.querySelector('h2,.k-q'); if (h && location.hash.length > 2) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } });
  route();
})();
