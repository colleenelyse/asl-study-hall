/* asl.cool/algebra2 — engine (Algebra 2 Prep study site, 2026-12-11; copied from the geometry engine).
   Built on the shared asl.cool student kit (/kit/) and Colleen's design standards (dev/UNIVERSAL-DESIGN.md):
   Home → Unit → Lesson or Activity → Results → recommended next. No sign-in: progress stays in this browser. */
(function () {
  var app = document.getElementById('app');
  var KEY = 'aslcool-algebra2-v1';
  var store = { read: {}, tq: {}, miss: {}, best: {}, cards: {}, daily: {}, cur: null, finalU: null, plan: null, planU: null };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) for (var k in store) if (sv[k] != null) store[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  var spot = window.KIT ? KIT.spot('algebra2') : { save: function () {}, get: function () { return null; } };
  var I = window.KICON || function () { return ''; };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function glue(s) { return String(s).replace(/([)\d\w])°/g, '$1\u2060°').replace(/m∠/g, 'm\u2060∠\u2060'); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  var UNITS = [null,
    { n: 1, name: 'Functions', blurb: 'Evaluating, piecewise functions, function operations, composition, domain and range, rate of change, and absolute value graphs.' },
    { n: 2, name: 'Graphs of Quadratic Functions', blurb: 'Vertex form, intercept form, and standard form: key features, sketching, converting, and real-life parabolas.' },
    { n: 3, name: 'Solving Quadratic Equations', blurb: 'Factoring, GCF, splitting the middle, the square root method, imaginary numbers, and the quadratic formula.' },
    { n: 4, name: 'Polynomials', blurb: 'Polynomial vocabulary, solving by factoring, synthetic division, end behavior, zeros, and multiplicity.' },
    { n: 5, name: 'Exponents and Roots', blurb: 'Exponent rules, rational exponents, simplifying roots, operations with radicals, and solving radical equations.' }
  ];
  var ALLU = [1, 2, 3, 4, 5];
  // the real final: 50 multiple-choice questions; this mix follows the class review packets (Units 1–5)
  var BLUEPRINT = { 1: 9, 2: 9, 3: 10, 4: 13, 5: 9 };
  // drawn unit icons (24×24 line art, like the kit's activity icons)
  var UICON = {
    1: '<path d="M4 20V4M4 20h16"/><path d="M6 16c3 0 3-8 6-8s3 5 6 5"/><circle cx="12" cy="8" r="1.3" fill="currentColor"/>',
    2: '<path d="M3 21V3M3 21h18"/><path d="M6 5c2 14 10 14 12 0"/><path d="M12 3v18" stroke-dasharray="2 2"/>',
    3: '<path d="M4 8h3l3 10 4-14h6"/><path d="M15 15l4 4M19 15l-4 4"/>',
    4: '<path d="M3 21V3M3 21h18"/><path d="M4 4c2 16 4 10 7 8s4-6 6 0 2 6 3 9"/>',
    5: '<text x="3" y="19" font-size="15" font-weight="800" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">x</text><text x="12" y="11" font-size="10" font-weight="800" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">n</text><path d="M14 20l2-4 2 6 3-12"/>'
  };
  function uicon(n, size) { return '<svg viewBox="0 0 24 24" width="' + (size || 24) + '" height="' + (size || 24) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + UICON[n] + '</svg>'; }
  function uc(n) { return 'var(--u' + n + ')'; }

  var DESMOS = 'https:' + '/' + '/www.desmos.com/calculator';
  /* ---------- content index ---------- */
  function U(n) { return GEO.U[n] || { lessons: [], q: [], cards: [], traps: [] }; }
  function ready(n) { return !!(GEO.U[n] && GEO.U[n].q && GEO.U[n].q.length); }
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
  function qo(t) { return !!(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); } // per-question switch (2026-12-11): a teacher hid this question
  function qb(t, u) { return window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }
  function qOf(filter) { var out = []; for (var k in Q) if (uOpen(Q[k].u) && !qo(Q[k].q) && filter(Q[k])) out.push(Q[k]); return out; }
  function lname(id) { var x = LESS[id]; return x ? x.L.h : id; }

  /* ---------- progress (this browser only) ---------- */
  function rec(it, ok) {
    var t = store.tq[it.t] || []; t.push(ok ? 1 : 0); if (t.length > 12) t = t.slice(-12); store.tq[it.t] = t;
    var pi = store.plan && store.plan.items[it.t]; if (pi && !pi.ok) { pi.r = (pi.r || []).concat(ok ? 1 : 0).slice(-10); }      // study list (Where Should I Start?)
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
  if (window.KEXPL) KEXPL.read = plain;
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
    if (window.KEXPL) { KEXPL.wire(app); KEXPL.drawIn(app, '.zoom svg'); }
    if (window.KMOVE) KMOVE.wire(app);      // 2026-12-12 animated steps + figures that draw themselves in
    document.title = (title ? title + ' · ' : '') + 'Algebra 2 Practice · asl.cool';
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
  /* 2026-12-12 home chooser (kit/path.js, Colleen: "structure it in a branching way and also offer a view all"): one question at a time, matched to the
     Canvas course (Algebra II Prep): the Semester 1 final (50 MC on the Chromebook, Desmos, one note sheet, Dec 16–18; Practice Exam A = Units 1–3,
     B = Units 4–5), unit quizzes and tests, lessons (notes + DeltaMath homework). The old full home page is #/all ("View everything"). */
  function home(path) {
    if (!window.KPATH) return homeAll();
    var AF = window.ASLF, open = ALLU.filter(ready).filter(uOpen), nm = missKeys().length;
    function on(id) { return !AF || AF.show(id) !== false; }
    function T(href, icon, name, sub, best) { return { href: href, icon: icon, name: name, sub: sub, best: best }; }
    function ui(n) { return '<span style="color:' + uc(n) + '">' + uicon(n, 34) + '</span>'; }
    function inU(list) { return list.filter(function (n) { return open.indexOf(n) >= 0; }); }
    function part(key, label, list, n, sub) {
      var us = inU(list); if (!us.length) return null;
      var nm2 = us.length > 1 && us[us.length - 1] - us[0] === us.length - 1 ? us[0] + '–' + us[us.length - 1] : us.join(', ');
      return { key: key, icon: '📋', label: label, sub: sub, title: label, items: [
        on('final') ? T('#/freview/' + us.join('') + '/20', '✏️', 'Review Unit' + (us.length > 1 ? 's ' : ' ') + nm2 + ' with hints', '20 questions. Hint and full steps after each one') : null,
        on('pfinal') ? T('#/pfinal/' + us.join('') + '/' + n, '📝', 'Unit' + (us.length > 1 ? 's ' : ' ') + nm2 + ' practice test', n + ' questions, about that part of the final. Answers at the end', store.best['pf' + us.join('') + n]) : null
      ].concat(us.map(function (u) { return T('#/test/' + u, ui(u), 'Unit ' + u + ' Practice Test', UNITS[u].name + ' · 20 questions', store.best['t' + u]); })) };
    }
    var units = open.map(function (n) {
      var L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length, best = store.best['t' + n];
      return { key: 'u' + n, href: '#/u/' + n, icon: ui(n), label: 'Unit ' + n + ': ' + UNITS[n].name, sub: rd + ' of ' + L.length + ' lessons read' + (best != null ? ' · Test best ' + best + '%' : '') };
    });
    var lessons = open.map(function (n) {
      return { key: 'u' + n, icon: ui(n), label: 'Unit ' + n + ': ' + UNITS[n].name, sub: U(n).lessons.length + ' lessons', title: 'Unit ' + n + ' lessons',
        items: U(n).lessons.map(function (L) { return T('#/l/' + L.id, ui(n), 'Lesson ' + L.id + ': ' + esc(L.h), tstat(L.id).label); }) };
    });
    var games = [['code', '🔢', 'Crack the Code'], ['tug', '🪢', 'Transformation Tug-of-War'], ['match', '📈', 'Graph Match'], ['launch', '🏀', 'Launch Challenge'], ['doctor', '🩺', 'Error Doctor'], ['zeros', '🎯', 'Zero Hunt'], ['climb', '🧗', 'Exponent Climb']];
    var solo = (gameOn('games') ? games.map(function (g) { return T('#/solo/' + g[0], g[1], g[2], 'Solo game'); }) : []).concat(arcadeTiles('').map(function (t) { return T(t.href, '🕹️', t.name, t.sub); }));
    var labs = Object.keys(GEO.labs || {}).length && on('labs'), steps = stepsFor().length > 0;
    var tree = { q: 'What are you getting ready for?', opts: [
      on('final') || on('pfinal') ? { key: 'final', icon: '🎓', label: 'The Semester 1 final (Dec 16–18)', sub: '50 multiple-choice questions on your Chromebook. Desmos and one note sheet allowed', next: { q: 'What do you want to work on?', opts: [
        on('check') ? (function () { var nl = planLeft(); return { key: 'check', href: '#/check', icon: '🧭', label: nl >= 0 ? 'My study list' : 'Where should I start?', sub: nl > 0 ? nl + ' lesson' + (nl > 1 ? 's' : '') + ' left to work on' : nl === 0 ? 'All done. Take the check again any time' : 'One question per lesson. You get a list of what to study first' }; })() : null,
        part('a', 'Practice Exam A: Units 1–3', [1, 2, 3], 28, 'Functions, graphs of quadratics, and solving quadratics'),
        part('b', 'Practice Exam B: Units 4–5', [4, 5], 22, 'Polynomials, and exponents and roots'),
        { key: 'all', icon: '🎓', label: 'The whole final', sub: 'All 5 units, set up like the real test', title: 'The whole final', items: [
          on('pfinal') && open.length === 5 ? T('#/pfinal/12345/50', '🎓', '50-Question Practice Final', 'Same mix as the class review packets. Answers at the end', store.best.final) : null,
          on('final') ? T('#/final', '✏️', 'Final Review: pick your units', 'Hint and full steps after every question') : null,
          kitOn('printtest', 'KPRINT') ? T('#/printtest', '🖨️', 'Print a practice test', 'On paper, with an answer key') : null,
          { href: DESMOS, attrs: ' target="_blank" rel="noopener"', icon: '📈', name: 'Open Desmos ↗', sub: 'Allowed for the whole final. Practice using it' } ] },
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Rules, formulas, and worked steps', title: 'Go over what you need to know', items: [
          on('cards') ? T('#/cards', '🃏', 'Flashcards', 'Vocabulary, rules, and formulas') : null,
          on('vocab') ? T('#/vocab', '📚', 'Vocabulary and Rules', 'Look up any word, rule, or formula') : null,
          steps ? T('#/steps', '🪜', 'Step-by-Step Solving', 'Watch a solution, then choose each step yourself') : null,
          labs ? T('#/labs', '🧪', 'Hands-on Labs', 'Move sliders and watch the graph change') : null ] },
        { key: 'fix', icon: '🔁', label: 'Fix my mistakes', sub: nm ? nm + ' questions waiting' : 'Quick review picked for you', title: 'Fix your mistakes', items: [
          on('missed') ? T('#/missed', '🔁', 'Practice Missed Questions' + (nm ? ' (' + nm + ')' : ''), nm ? 'Get each one right twice to clear it' : 'Questions you miss will wait here') : null,
          on('daily') ? T('#/daily', '📅', 'Daily 10', dailyDone() ? 'Done today ✓ · do another round any time' : '10 questions picked for you, about 5 minutes') : null ] }
      ] } } : null,
      units.length ? { key: 'unit', icon: '📘', label: 'A unit quiz or test', sub: 'Pick the unit, then learn, practice, or take the practice test', next: { q: 'Which unit?', opts: units } } : null,
      lessons.length ? { key: 'lesson', icon: '📝', label: 'Today’s lesson or DeltaMath homework', sub: 'Find the lesson from your notes', next: { q: 'Which unit is it in?', opts: lessons } } : null,
      solo.length || gameOn('games') ? { key: 'play', icon: '🎮', label: 'I just want to play a game', sub: 'Solo, or with your class', next: { q: 'Who is playing?', opts: [
        gameOn('games') ? { key: 'join', href: '#/join', icon: '🙋', label: 'My class', sub: 'Type the code on the board' } : null,
        solo.length ? { key: 'solo', icon: '🎮', label: 'Just me', sub: solo.length + ' games', title: 'Games to play on your own', items: solo } : null
      ] } } : null,
      { key: 'teach', icon: '👩‍🏫', label: 'I’m a teacher', sub: 'Things to put on the board', title: 'For teachers', items: [
        gameOn('games') ? T('#/class', '📽️', 'Run a class game', 'Students join on their own devices') : null,
        labs ? T('#/labs', '🧪', 'Hands-on Labs', 'Sliders and graphs to project') : null,
        steps ? T('#/steps', '🪜', 'Step-by-Step Solving', 'Show Me walks through a problem on the board') : null,
        kitOn('printtest', 'KPRINT') ? T('#/printtest', '🖨️', 'Print a practice test', 'With an answer key') : null,
        T('teachers.html', '📄', 'Teacher guide', 'One page: what is on this site') ] }
    ] };
    tree.opts.forEach(function (o) { if (o && o.next) o.next.opts.forEach(function (x) { if (x && x.items) x.items = x.items.filter(Boolean); }); if (o && o.items) o.items = o.items.filter(Boolean); });
    page(KPATH.render({ base: '#/go', all: '#/all', key: 'algebra2', path: path || [], tree: tree, top: nextCard() }) +
      '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>');
  }
  function homeAll() {
    var h = (window.KPATH ? '<div class="k-bar"><a class="k-btn k-tertiary" href="#/">← Help me choose</a></div>' : '') + nextCard();
    if (!window.ASLF || window.ASLF.show('final')) h += '<section class="card final"><span class="bigic">' + I('test') + '</span><div class="ntxt"><b>Semester 1 Final Review</b><span class="where">A 50-question practice final like the real one, or review just the units you pick.</span></div>' + btn('#/final', 'Start Final Review', 'secondary') + '</section>';
    var nm = missKeys().length;
    var nl = planLeft();
    h += '<div class="label sec">Recommended Review</div><div class="ways">' + (unitOpen('check') ? way('#/check', 'review', nl >= 0 ? 'My Study List' : 'Where Should I Start?', nl > 0 ? nl + ' lesson' + (nl > 1 ? 's' : '') + ' left to work on' : nl === 0 ? 'All done. Take the check again any time' : 'One question per lesson, then a list of what to study first') : '') +
      way('#/daily', 'review', 'Daily 10', dailyDone() ? 'Done today ✓ · do another round any time' : '10 questions picked for you, about 5 minutes') +
      way('#/missed', 'review', 'Practice Missed Questions' + (nm ? ' (' + nm + ')' : ''), nm ? 'Get each one right twice to clear it' : 'Questions you miss will wait here') + '</div>';
    h += '<div class="label sec">Units</div><div class="units">' + ALLU.map(function (n) {
      var u = UNITS[n], L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length, best = store.best['t' + n];
      if (!ready(n)) return '<div class="utile" style="--uc:' + uc(n) + ';opacity:.6"><span class="bigic">' + uicon(n, 34) + '</span><div><div class="un">Unit ' + n + '</div><h3>' + u.name + '</h3><p>Coming soon.</p></div></div>';
      return '<a class="utile" style="--uc:' + uc(n) + '" href="#/u/' + n + '"><span class="bigic">' + uicon(n, 34) + '</span><div><div class="un">Unit ' + n + '</div><h3>' + u.name + '</h3><p>' + u.blurb + '</p>' +
        '<span class="k-status ' + (rd === L.length && L.length ? 'k-done' : rd ? 'k-going' : 'k-new') + '">' + rd + ' of ' + L.length + ' lessons read</span>' + (best != null ? ' <span class="k-status k-done">Test best: ' + best + '%</span>' : '') + '</div></a>';
    }).join('') + '</div>';
    h += '<div class="label sec">More Ways to Study</div><div class="ways">' +
      way('#/cards', 'cards', 'Flashcards', 'Vocabulary, rules, and formulas') +
      way('#/vocab', 'book', 'Vocabulary and Rules', 'Look up any word, rule, or formula') +
      (Object.keys(GEO.labs || {}).length ? way('#/labs', 'lab', 'Hands-on Labs', 'Move sliders and watch the graph change') : '') +
      (stepsFor().length ? way('#/steps', 'example', 'Step-by-Step Solving', 'Watch a solution, then choose each step yourself') : '') + '</div>';
    h += gamesBox();
    h += '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>';
    page(h);
  }
  // 👥 Class games + solo games (2026-12-11): class.js loads only when someone opens them. Teacher Portal: section "games", one switch per game.
  function gameOn(id) { return !window.ASLF || window.ASLF.show(id) !== false; }
  function gamesBox() {
    if (!gameOn('games')) return '';
    return '<div class="label sec">Games</div><div class="ways">' +
      way('#/solo', 'game', 'Play Solo', 'Seven algebra games, at your own pace') +
      way('#/join', 'game', 'Join a Class Game', 'Your teacher puts a game on the board; join with the code') +
      way('#/class', 'game', 'Run a Class Game', 'For teachers: put a game on the projector') +
      arcadeTiles('').map(function (t) { return way(t.href, 'game', t.name, t.sub + ' (every open unit)'); }).join('') + '</div>';      // 2026-12-11 shared Arcade
  }
  function classGames(which) {
    function go() { if (window.ALG2GAMES) window.ALG2GAMES[which](app); else page('<div class="card">The class games could not load. Check the internet and try again.</div>', 'Games'); }
    if (window.ALG2GAMES) return go();
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = 'class.js?v=1'; sc.onload = go; sc.onerror = go; document.body.appendChild(sc);
  }
  function way(href, icon, b, small) { return '<a class="way" href="' + href + '"><span class="wi">' + I(icon) + '</span><span><b>' + b + '</b><small>' + small + '</small></span></a>'; }

  /* ================= UNIT ================= */
  function unitPage(n) {
    var u = UNITS[n]; if (!u || !ready(n)) return home();
    var L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length;
    var prac = L.filter(function (x) { return (store.tq[x.id] || []).length >= 4; }).length, best = store.best['t' + n];
    var nx = firstOpenLesson(n), nm = missKeys(n).length;
    var h = back('#/', 'All Units') + '<div class="uhead" style="--uc:' + uc(n) + '"><span class="bigic">' + uicon(n, 40) + '</span><div><div class="label" style="margin:0">Unit ' + n + '</div><h2>' + u.name + '</h2></div></div>' +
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
    if (labs.length) h += '<h3 class="sec">' + I('lab') + ' Explore</h3><div class="grp">' + labs.map(function (id) { return way('#/lab/' + id, 'lab', GEO.labs[id].name, GEO.labs[id].blurb); }).join('') + '</div>';
    var sks = stepsFor(n);
    if (sks.length) h += '<h3 class="sec">' + I('example') + ' Step by Step</h3><div class="grp">' + sks.map(function (id) { var k = GEO.steps[id]; return way('#/steps/' + id, 'example', k.name, k.blurb); }).join('') + '</div>';
    var arc = arcadeTiles('/' + n);      // 2026-12-11 shared Arcade (kit/arcade.js)
    if (arc.length) h += '<h3 class="sec">' + I('game') + ' Games</h3><div class="grp">' + arc.map(function (t) { return way(t.href, 'game', t.name, t.sub); }).join('') + '</div>';
    h += '<h3 class="sec">' + I('test') + ' Test</h3><div class="grp">' + way('#/test/' + n, 'test', 'Unit ' + n + ' Practice Test', '20 questions. See your answers at the end.' + (best != null ? ' Best: ' + best + '%' : '')) + '</div>';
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
    if (L.dz) h += '<div class="dzbox"><div class="label">Check it in Desmos</div><p>' + L.dz + '</p><a class="k-btn k-secondary" href="' + DESMOS + '" target="_blank" rel="noopener">Open Desmos</a></div>';
    h += '<h3 class="sec">' + I('example') + ' Worked Example' + (L.ex.length > 1 ? 's' : '') + '</h3><p class="mute" style="margin-top:-4px">Try it yourself first, then show one step at a time.</p>';
    L.ex.forEach(function (e, j) {
      h += '<div class="ex" data-ex="' + j + '"><div class="label">Example ' + (j + 1) + ' of ' + L.ex.length + '</div><div class="row" style="align-items:flex-start;gap:16px">' +
        (e.f ? '<div class="figbox">' + fig(e.f) + '</div>' : '') + '<div style="flex:1 1 260px"><div class="exq">' + e.q + '</div>' + spk(e.q + '. ' + e.steps.join('. ') + '. Answer: ' + e.a, 'Read Aloud') +
        (window.KEXPL ? KEXPL.html({ steps: e.steps, answer: e.a, title: 'Show the Steps' }) + gmove(id, e.q, e.a, false, e.f) + '</div></div></div>' :
        '<ol class="steps">' + e.steps.map(function (s, k) { return '<li' + (k ? ' hidden' : ' hidden') + '>' + s + '</li>'; }).join('') + '</ol><div class="answer" hidden>Answer: ' + e.a + '</div>' +
        '<div class="row" style="margin-top:8px"><button class="k-btn k-secondary" type="button" data-step>Show Step 1</button><button class="k-btn k-tertiary" type="button" data-all>Show All Steps</button></div></div></div></div>');
    });
    stepsFor(n).filter(function (k) { return GEO.steps[k].lesson === id; }).forEach(function (k) { h += '<div class="sec">' + way('#/steps/' + k, 'example', 'Step by step: ' + GEO.steps[k].name, 'Watch a worked solution, then choose each step yourself') + '</div>'; });
    labsFor(n).filter(function (k) { return GEO.labs[k].lesson === id; }).forEach(function (k) { h += '<div class="sec">' + way('#/lab/' + k, 'lab', 'Try it: ' + GEO.labs[k].name, GEO.labs[k].blurb) + '</div>'; });
    h += '<div class="k-next sec"><p class="k-why">Ready? Practice ' + id + ' with hints and step-by-step answers.</p><div class="row"><a class="k-btn k-primary" href="#/p/' + id + '" data-read>' + I('practice') + ' Practice This Lesson</a>' +
      (nextL ? '<a class="k-btn k-secondary" href="#/l/' + nextL.id + '" data-read>Next Lesson: ' + esc(nextL.h) + '</a>' : '<a class="k-btn k-secondary" href="#/test/' + n + '" data-read>Unit ' + n + ' Practice Test</a>') +
      '<a class="k-btn k-tertiary" href="#/u/' + n + '" data-read>Return to Unit</a></div></div></article>';
    page(h, 'Lesson ' + id);
    app.querySelectorAll('[data-read]').forEach(function (a) { a.addEventListener('click', function () { store.read[id] = 1; save(); }); });
    if (window.KEXPL) KEXPL.wire(app);
    app.querySelectorAll('.ex').forEach(function (ex) {
      if (!ex.querySelector('[data-step]')) return;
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
      var h = '<div class="k-bar"><a class="k-btn k-tertiary" href="' + o.back[0] + '">← Save and Exit</a><span class="k-name">' + esc(o.sub || '') + ' · <b>' + esc(o.title) + '</b></span><a class="k-btn k-tertiary dzlink" href="' + DESMOS + '" target="_blank" rel="noopener">Desmos ↗</a><span class="k-prog">Question ' + (st.i + 1) + ' of ' + total + '</span></div>' +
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
          var steps = !it.sol.length ? '' : window.KEXPL ? (c.ok ? '<details class="kxd"><summary>🎬 Watch It Worked Out</summary>' + KEXPL.html({ steps: it.sol, answer: right.t }) + '</details>' : KEXPL.html({ steps: it.sol, answer: right.t, mine: { t: c.t }, auto: true }))      // 2026-12-12 animated steps; after a mistake they play by themselves
            : '<details' + (c.ok ? '' : ' open') + '><summary>Show the Steps</summary><ol class="steps">' + it.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></details>';
          var fb;
          var mx = c.ok ? { h: '', graph: false } : mistake(it, c.o, right.t);
          steps = mx.h + steps + (mx.graph ? '' : gmove(it.t, it.q, right.t, !c.ok, it.f));      // mistake replay first, then the steps, then the moving graph
          if (c.ok) fb = '<div class="k-fb k-ok"><p class="k-head">✓ Correct!</p><p class="k-line">' + c.why + '</p>' + spk(c.why, 'Read Aloud') + steps + '</div>';
          else fb = '<div class="k-fb k-no"><p class="k-head">✗ Not quite.</p><p class="k-line"><b>You picked ' + 'ABCD'[pick] + ': ' + c.t + '.</b> ' + c.why + '</p>' +
            '<p class="k-line"><b>The correct answer is ' + 'ABCD'[ch.indexOf(right)] + ': ' + right.t + '.</b> ' + right.why + '</p>' + spk('You picked ' + plain(c.t) + '. ' + plain(c.why) + '. The correct answer is ' + plain(right.t) + '. ' + plain(right.why), 'Read Aloud') + steps + '</div>';
          fbEl.innerHTML = fb; symFix(fbEl); if (window.KMOVE) KMOVE.wire(fbEl); if (window.KEXPL) { KEXPL.wire(fbEl); KEXPL.drawIn(fbEl, '.kmx-pt svg'); var dd = fbEl.querySelector('details.kxd'); if (dd) dd.addEventListener('toggle', function () { if (dd.open) { var b = dd.querySelector('[data-kxa="again"]'); if (b) b.click(); } }); }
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
      if (o.kind === 'check') { makePlan(st, o.units); return planPage(st); }
      var wrong = st.log.filter(function (x) { return !x.ok; });
      var nx = recommend(o, wrong.length, total);
      var h = '<div class="k-bar"><a class="k-btn k-tertiary" href="' + o.back[0] + '">← ' + esc(o.back[1]) + '</a><span class="k-name">' + esc(o.sub || '') + ' · <b>' + esc(o.title) + '</b></span><span class="k-prog">Finished</span></div>' +
        '<div class="card k-results"><h2 class="k-score">' + st.right + ' of ' + total + ' correct</h2><p class="k-sub">' + (pc >= 90 ? 'Excellent work.' : pc >= 70 ? 'Solid work. A little more practice will lock it in.' : 'Good effort. The missed questions are saved so you can practice them.') +
        (wrong.length ? ' ' + wrong.length + ' question' + (wrong.length > 1 ? 's' : '') + ' went to Practice Missed Questions.' : '') + '</p>' +
        '<div class="k-next"><p class="k-why">Recommended next: ' + esc(nx.why) + '</p><a class="k-btn k-primary" href="' + nx.href + '">' + esc(nx.label) + '</a></div>' +
        '<div class="k-more">' + (wrong.length && nx.href.indexOf('#/missed') !== 0 ? btn('#/missed' + (o.u ? '/' + o.u : ''), 'Practice Missed Questions') : '') + '<button class="k-btn k-secondary" id="again" type="button">Try Again</button>' +
        (o.u ? btn('#/u/' + o.u, 'Return to Unit') : '') + btn('#/', 'All Units', 'tertiary') + '</div></div>';
      h += reviewList(st, o);
      page(h, o.title + ' results');
      document.getElementById('again').onclick = function () { store.cur = null; save(); route(true); };
    }
  }
  var MOVEL = { '1.8': 1, '1.9': 1, '2.1': 1, '2.2': 1, '2.3': 1, '2.4': 1, '2.5': 1 };      // lessons where a graph can move (2026-12-12)
  function gmove(t, q, a, auto, f) { if (!window.KMOVE || !MOVEL[t]) return ''; var p = KMOVE.find(q, a) || (f ? KMOVE.fromFig(f, q) : null); return p ? KMOVE.html(p, { auto: !!auto }) : ''; }
  /* 2026-12-12 mistake replays: show the wrong answer itself. Plug it back in (Solve questions), draw the wrong graph next to the right one,
     or put the wrong point on the grid beside the right one. The normal moving graph steps aside when the comparison graph shows. */
  function ptsIn(t) { var out = [], re = /\((−?-?\d+(?:\.\d+)?),\s*(−?-?\d+(?:\.\d+)?)\)/g, m, s = String(t).replace(/<[^>]+>/g, ''); while ((m = re.exec(s))) out.push([+m[1].replace('−', '-'), +m[2].replace('−', '-')]); return out; }
  function ptReplay(it, pick, right) {
    if (/domain|range|interval|increasing|decreasing|AOS only/i.test(it.q)) return '';
    var R = ptsIn(right), Y = ptsIn(pick); if (!R.length || !Y.length) return '';
    var far = function (p) { return Math.abs(p[0]) > 15 || Math.abs(p[1]) > 15; };
    if (R.some(far) || Y.some(far)) return '';
    var wrong = Y.filter(function (q) { return !R.some(function (p) { return p[0] === q[0] && p[1] === q[1]; }); }); if (!wrong.length) return '';
    var fp = function (p) { return '(' + String(p[0]).replace('-', '−') + ', ' + String(p[1]).replace('-', '−') + ')'; }, spec;
    if (it.f && it.f.grid) spec = JSON.parse(JSON.stringify(it.f));
    else { var all = R.concat(Y).concat([[0, 0]]), xs = all.map(function (p) { return p[0]; }), ys = all.map(function (p) { return p[1]; }); spec = { grid: [Math.min.apply(null, xs) - 2, Math.max.apply(null, xs) + 2, Math.min.apply(null, ys) - 2, Math.max.apply(null, ys) + 2] }; }
    var g = spec.grid, inside = function (p) { return p[0] >= g[0] && p[0] <= g[1] && p[1] >= g[2] && p[1] <= g[3]; };
    if (!R.concat(wrong).every(inside)) return '';
    spec.pt = [].concat(spec.pt || []).concat(R.map(function (p) { return [p[0], p[1], 'closed', '✓ ' + fp(p), 'f', 'ne']; })).concat(wrong.map(function (p) { return [p[0], p[1], 'closed', '✗ ' + fp(p), 'c', 'sw']; }));
    spec.alt = 'The right point' + (R.length > 1 ? 's' : '') + ' in green, your point' + (wrong.length > 1 ? 's' : '') + ' in pink.';
    var svg; try { svg = GEO.fig(spec); } catch (e) { return ''; }
    if (window.KMIST) KMIST.css();
    return '<div class="kmx kmx-pt" role="region" aria-label="Where your answer lands"><h4>📍 Where Your Answer Lands</h4><p class="kmx-sub">Green ✓ is the right answer. Pink ✗ is yours.' + (/swap|switch/i.test(it.ch.filter(function (c) { return c.t === pick; }).map(function (c) { return c.why; })[0] || '') ? ' A point is (x, y): across first, then up or down.' : '') + '</p><div style="max-width:420px">' + svg + '</div></div>';
  }
  function graphReplay(it, pick, right) {
    if (!window.KMOVE) return null;
    var pr = KMOVE.find(right), pw = pr && KMOVE.find(pick);
    if (!(pr && pw)) { var tq = KMOVE.find(it.q); if (tq && KMOVE.fromWords(right, tq.fam) && KMOVE.same(KMOVE.fromWords(right, tq.fam), tq)) { pr = tq; pw = KMOVE.fromWords(pick, tq.fam); } }
    if (!pr || !pw || KMOVE.same(pr, pw)) return null;
    return KMOVE.html(pr, { auto: true, mine: pw, title: 'Your Graph vs. the Right Graph' });
  }
  /* interval answers (domain, range, increasing, decreasing) drawn as bands on the question's own graph: green ✓ right, pink ✗ yours */
  function ivParse(seg) {
    var t = String(seg).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[−–]/g, '-').replace(/,\s*or\s.*$/i, '').trim(), out = [], m, N = function (v) { return /∞/.test(v) ? (v.charAt(0) === '-' ? -Infinity : Infinity) : +v; };
    if (/all real numbers/i.test(t)) return [{ lo: -Infinity, hi: Infinity, lc: false, hc: false }];
    var re = /([\[(])\s*(-?∞|-?\d+(?:\.\d+)?)\s*,\s*(-?∞|-?\d+(?:\.\d+)?)\s*([\])])/g;
    while ((m = re.exec(t))) { var lo = N(m[2]), hi = N(m[3]); if (!(lo < hi) || (!isFinite(lo) && m[1] === '[') || (!isFinite(hi) && m[4] === ']')) return null; out.push({ lo: lo, hi: hi, lc: m[1] === '[', hc: m[4] === ']' }); }
    if (out.length) return out;
    if ((m = t.match(/(-?\d+(?:\.\d+)?)\s*(<|≤)\s*[xy]\s*(<|≤)\s*(-?\d+(?:\.\d+)?)/))) return +m[1] < +m[4] ? [{ lo: +m[1], hi: +m[4], lc: m[2] === '≤', hc: m[3] === '≤' }] : null;
    if ((m = t.match(/[xy]\s*(<|≤|>|≥)\s*(-?\d+(?:\.\d+)?)/))) { var v = +m[2]; return /[<≤]/.test(m[1]) ? [{ lo: -Infinity, hi: v, lc: false, hc: m[1] === '≤' }] : [{ lo: v, hi: Infinity, lc: m[1] === '≥', hc: false }]; }
    return null;
  }
  function bandReplay(it, pick, right) {
    var q = String(it.q).replace(/<[^>]+>/g, '');
    if (!it.f || !it.f.grid || !/domain|range|increasing|decreasing/i.test(q)) return '';
    var Rs = String(right).split(';'), Ps = String(pick).split(';'); if (Rs.length !== Ps.length) return '';
    var bands = [], rows = [], any = false, kinds = [];
    function kind(seg) { var t = String(seg).replace(/<[^>]+>/g, ''); return /range/i.test(t) ? 'range' : /domain/i.test(t) ? 'domain' : /decreas/i.test(t) ? 'decreasing' : /increas/i.test(t) ? 'increasing' : /^\s*y\s*[<>≤≥]/.test(t) ? 'range' : (q.match(/domain|range|increasing|decreasing/i) || ['domain'])[0].toLowerCase(); }
    var show = function (x) { return String(x).replace(/^\s*(Domain|Range)\s*:?\s*/i, '').replace(/^\s*(decreasing|increasing)\s*(for)?\s*/i, '').trim(); };
    for (var i = 0; i < Rs.length; i++) {
      var k = kind(Rs[i]), r = ivParse(show(Rs[i])), p = ivParse(show(Ps[i])); if (!r) return '';
      var same = p && JSON.stringify(p) === JSON.stringify(r); if (!p && show(Ps[i]) === show(Rs[i])) same = true;
      var ax = k === 'range' ? 'y' : 'x'; kinds.push(k);
      r.forEach(function (b) { bands.push({ ax: ax, lo: b.lo, hi: b.hi, lc: b.lc, hc: b.hc, col: '#6fdc8c', off: -10, guide: true }); });
      if (!same) { if (!p) return ''; any = true; p.forEach(function (b) { bands.push({ ax: ax, lo: b.lo, hi: b.hi, lc: b.lc, hc: b.hc, col: '#ff7b8f', off: 10 }); }); }
      rows.push('<div class="kmx-row ' + (same ? 'ok' : 'no') + '" style="animation-delay:' + (0.6 + i * 0.6) + 's"><b><span class="kmx-tag">' + k.charAt(0).toUpperCase() + k.slice(1) + (ax === 'y' ? ' · up the y-axis' : ' · along the x-axis') + '</span>✓ ' + show(Rs[i]) + '</b><span class="kmx-math"></span><span class="kmx-res">' + (same ? '✓ yours matches' : '✗ yours: ' + show(Ps[i])) + '</span></div>');
    }
    if (!any) return '';
    var spec = JSON.parse(JSON.stringify(it.f)); spec.band = bands; spec.alt = 'The graph with the right interval in green and your interval in pink.';
    var svg; try { svg = GEO.fig(spec); } catch (e) { return ''; }
    var brackets = Rs.every(function (x, j) { var a = ivParse(show(x)), b = ivParse(show(Ps[j])); return a && b && a.length === b.length && a.every(function (u, n) { return u.lo === b[n].lo && u.hi === b[n].hi; }); });
    if (window.KMIST) KMIST.css();
    return '<div class="kmx" role="region" aria-label="Read it off the graph"><h4>📏 Read It Off the Graph</h4><p class="kmx-sub">Green ✓ is the right answer, pink ✗ is yours, drawn right on the axis. ' +
      (brackets ? 'The numbers match, so look at the ends: a filled dot means included, so use [ ]; an open circle means not included, so use ( ).' : kinds.indexOf('range') >= 0 && kinds.indexOf('domain') >= 0 ? 'Domain runs along the x-axis; range runs up the y-axis.' : kinds.indexOf('range') >= 0 && kinds.length > 1 ? 'Range runs up the y-axis. Increasing and decreasing are x-values: read them along the x-axis.' : kinds[0] === 'range' ? 'Range is how LOW to how HIGH the graph goes: read it up the y-axis.' : kinds[0] === 'domain' ? 'Domain is how far LEFT to how far RIGHT the graph goes: read it along the x-axis.' : 'Increasing and decreasing are x-values: follow the graph left to right and mark where it goes up or down.') + '</p>' +
      '<div style="max-width:440px">' + svg + '</div>' + rows.join('') + '</div>';
  }
  /* word problems with a flight path (ball, rocket, fountain, profit): every time/distance answer is a line up to the curve, every height a line across. green ✓ right, pink ✗ yours */
  function pathVals(txt, q, horiz) {
    var t = String(txt).replace(/<[^>]+>/g, '').replace(/[−–]/g, '-'), out = [], m, re = /(\$)?(-?\d+(?:\.\d+)?)\s*(feet|foot|ft|meters?|m|seconds?|s)?\b(\s*(?:high|away))?/g;
    if (/≈|≤|≥|:/.test(t)) return null;
    while ((m = re.exec(t))) {
      var v = +m[2], u = m[3] || '', ax;
      if (m[1]) ax = /price|charge/i.test(String(q).split(/[.!]\s/).pop()) ? 'x' : 'y';
      else if (/^s/.test(u)) ax = 'x';
      else if (/^(f|m)/.test(u)) ax = (/away/.test(m[4] || '') || /lands\s+$/.test(t.slice(Math.max(0, m.index - 7), m.index))) ? 'x' : 'y';
      else return null;
      out.push({ v: v, ax: ax, u: m[1] ? '$' : u, s: m[0].trim() });
    }
    return out.length ? out : null;
  }
  function niceStep(r) { var e = Math.pow(10, Math.floor(Math.log(r / 8) / Math.LN10)), f = r / 8 / e; return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * e; }
  function pathReplay(it, pick, right) {
    var q = String(it.q).replace(/<sup>2<\/sup>/g, '²').replace(/<[^>]+>/g, '').replace(/[−–]/g, '-'), spec, F;
    if (it.f && it.f.fn && it.f.grid) {
      F = [].concat(it.f.fn)[0]; if (!F || typeof F.e !== 'string' || !/second|feet|meter|height|distance|time/i.test((it.f.ax || []).join(' '))) return '';
      spec = JSON.parse(JSON.stringify(it.f));
    } else {
      var em = q.match(/([hP])\(([tx])\)\s*=\s*([-\d.\s+tx²]+?)(?:,|\s+in\s|\s+dollars|\.\s)/); if (!em) return '';
      var v = em[2], ex = em[3].replace(/\s+/g, '').replace(new RegExp('([\\d.]+)' + v + '²', 'g'), '$1*x*x').replace(new RegExp(v + '²', 'g'), 'x*x').replace(new RegExp('([\\d.]+)' + v, 'g'), '$1*x').replace(new RegExp('-' + v, 'g'), '-x');
      var cs = ex.match(/^(-?[\d.]+)\*x\*x([+-][\d.]+)\*x([+-][\d.]+)?$/); if (!cs) return '';
      var A = +cs[1], B = +cs[2], C = +(cs[3] || 0); if (A >= 0) return '';
      var tv = -B / (2 * A), hv = C - B * B / (4 * A), dis = B * B - 4 * A * C, r2 = (-B - Math.sqrt(dis)) / (2 * A), r1 = (-B + Math.sqrt(dis)) / (2 * A), lo = 0, hi = em[1] === 'P' ? 2 * tv : Math.max(r1, r2);
      F = { e: ex, c: 'a', d: [lo, hi], l: 'none', r: 'none' };
      var xr = hi - Math.min(0, lo), ymn = Math.min(0, C);
      spec = { grid: [Math.min(0, lo) - xr * 0.06, hi + xr * 0.1, ymn - (hv - ymn) * 0.08, hv + (hv - ymn) * 0.2], step: [niceStep(xr), niceStep(hv - ymn)], ax: em[1] === 'P' ? ['price ($)', 'profit ($)'] : ['t (seconds)', 'h (' + (/meter/.test(q) ? 'meters' : 'feet') + ')'], fn: [F] };
    }
    var R = pathVals(right, q), P = pathVals(pick, q); if (!R || !P) return '';
    var key = function (o) { return o.ax + ':' + (Math.round(o.v * 1000) / 1000); }, rk = R.map(key), pk = P.map(key);
    if (rk.slice().sort().join() === pk.slice().sort().join()) return '';
    var g = spec.grid, inG = function (o) { return o.ax === 'x' ? o.v >= g[0] && o.v <= g[1] : o.v >= g[2] && o.v <= g[3]; };
    var f = GEO.fnOf(F.e), unitOf = function (o) { return o.u === '$' ? '$' : ''; }, num = function (n) { n = Math.round(n * 100) / 100; return n < 0 ? '−' + (-n) : String(n); };
    var hU = /meter|\bm\b/.test(q + right) ? ' m' : ' ft', tU = (it.f && /distance/i.test((it.f.ax || []).join(''))) ? hU : ' s', money = /\$/.test(right);
    var say = function (o) { return o.u === '$' ? '$' + num(o.v) : num(o.v) + (o.ax === 'x' ? tU : hU); };
    var ask = q.split(/[.!]\s/).pop(), mk = [], notes = [], swapped = R.length === P.length && R.every(function (o) { return P.some(function (p) { return p.v === o.v && p.ax !== o.ax; }); });
    R.forEach(function (o, i) { mk.push({ ax: o.ax, v: o.v, col: '#6fdc8c', lbl: '✓ ' + say(o), e: F.e, d: F.d, n: i }); });
    P.forEach(function (o, i) {
      if (rk.indexOf(key(o)) >= 0) return;
      if (!inG(o)) { notes.push('✗ ' + say(o) + ' is off this graph: ' + (o.ax === 'x' ? 'the curve only runs from ' + say({ v: F.d[0], ax: 'x', u: unitOf(o) }) + ' to ' + say({ v: F.d[1], ax: 'x', u: unitOf(o) }) + '.' : 'the curve never gets that ' + (o.v > 0 ? 'high' : 'low') + '.')); return; }
      mk.push({ ax: o.ax, v: o.v, col: '#ff7b8f', lbl: '✗ ' + say(o), e: F.e, d: F.d, n: R.length + i, right: true });
      var hs = function (x) { var y = f(Math.min(F.d[1], Math.max(F.d[0], x))); y = Math.abs(y - Math.round(y)) < 0.02 ? Math.round(y) : y; return money ? 'the profit is ' + (y < 0 ? '−$' + num(-y) : '$' + num(y)) : 'it is ' + num(Math.max(0, y)) + hU + ' high'; }, rx = R.filter(function (r) { return r.ax === 'x'; }).sort(function (u, w) { return Math.abs(u.v - o.v) - Math.abs(w.v - o.v); })[0];
      var tol = (F.d[1] - F.d[0]) * 0.005 + 0.006, at = function (x) { return (tU === ' s' || money ? 'At ' : 'At ') + say(x) + (tU === ' s' || money ? '' : ' across'); }, gnd = function (x) { return Math.abs(f(Math.min(F.d[1], Math.max(F.d[0], x)))) < 0.1; };
      if (o.ax === 'x' && o.v < F.d[0] - tol) notes.push('✗ ' + say(o) + ' is before the start' + (money ? '.' : ': time can\'t be negative here.'));
      else if (o.ax === 'x' && o.v > F.d[1] + tol) notes.push('✗ ' + say(o) + ' is past the end of the curve' + (money ? '.' : ': it has already landed.'));
      else if (o.ax === 'x' && !money && rx && gnd(o.v) && gnd(rx.v)) notes.push('✗ ' + at(o) + ' it is on the ground too, but that is where it starts. It lands at the other end: ' + say(rx) + '.');
      else if (o.ax === 'x') notes.push('✗ ' + at(o) + ' ' + hs(o.v) + (rx ? '; ' + at(rx).toLowerCase() + ' ' + hs(rx.v) : '') + '.');
      else if (o.ax === 'y') { var top = -Infinity; for (var k = 0; k <= 200; k++) top = Math.max(top, f(F.d[0] + (F.d[1] - F.d[0]) * k / 200)); notes.push(Math.abs(o.v - top) < 0.05 ? '✗ ' + say(o) + ' is the very top of the curve, not what this question asks for.' : o.v === 0 ? '✗ ' + say(o) + ' is ground level, not what this question asks for.' : o.v > top + 0.01 ? '✗ The curve never reaches ' + say(o) + '. Its highest point is ' + (money ? '$' + num(top) : num(top) + hU) + '.' : '✗ The pink line across marks ' + say(o) + ': the dots show where the curve is that high.'); }
    });
    R.forEach(function (o) { if (pk.indexOf(key(o)) < 0 && P.some(function (p) { return p.ax === o.ax; }) && pk.every(function (k) { return rk.indexOf(k) >= 0; })) notes.push('✗ You left out ' + say(o) + (R.filter(function (r) { return r.ax === 'x'; }).length > 1 ? ': the curve is that high twice, once on the way up and once on the way down.' : '.')); });
    var tip = /maximum|highest|how high does|most profit|gets? .*high/i.test(ask) ? 'The top of the curve answers this: its x is WHEN (or at what price), its y is HOW HIGH (or how much).' :
      /hit the ground|land|in the air/i.test(ask) ? 'It lands where the curve comes back down to the bottom axis: height 0.' :
      /how high is the (roof|balcony|wall)/i.test(ask) ? 'The start is where the curve begins, at time 0: the y-intercept.' :
      /after \d|when is|at what times/i.test(ask) ? 'A height goes up the side; a time goes across the bottom. Follow the line to the curve.' : 'Times and distances go across the bottom; heights go up the side.';
    if (swapped) tip = 'Your numbers are right, but switched: ' + tip;
    spec.mk = mk; spec.alt = 'The path with the right answer marked in green and your answer in pink.';
    var svg; try { svg = GEO.fig(spec); } catch (e) { return ''; }
    if (window.KMIST) KMIST.css();
    return '<div class="kmx" role="region" aria-label="Find it on the path"><h4>🎯 Find It on the Path</h4><p class="kmx-sub">Green ✓ is the right answer, pink ✗ is yours. ' + tip + '</p><div style="max-width:440px">' + svg + '</div>' +
      notes.map(function (n, i) { return '<div class="kmx-row no" style="animation-delay:' + (1 + i * 0.5) + 's"><b>' + n + '</b></div>'; }).join('') + '</div>';
  }
  /* read a value off the question's own graph: f(a), solve f(x) = c, zeros and factors, max/min, "f(a) = b" statements. green ✓ right, pink ✗ yours */
  function rdNums(t) {
    t = String(t).replace(/<[^>]+>/g, '').replace(/[−–]/g, '-').trim();
    if (/UND|none|no solution|√|\di\b|\bi\b|^\s*y\s*=|\(\s*-?\d+\s*,/i.test(t)) return null;
    if (t.replace(/\b(x|and|only|or)\b|[\s\d.,±=\/-]/g, '')) return null;
    var out = [], re = /(±)?(-?\d+(?:\.\d+)?)(?:\/(\d+))?/g, m;
    while ((m = re.exec(t))) { var v = +m[2] / (m[3] ? +m[3] : 1); out.push(v); if (m[1]) out.push(-v); }
    return out.length ? out : null;
  }
  function rdClaim(t) { // "f(3) = 2", "(x − 4) is a factor of f(x)", "x = 1 is a solution of f(x) = 0" → [a, b]
    t = String(t).replace(/<[^>]+>/g, '').replace(/[−–]/g, '-'); var m;
    if ((m = t.match(/^\s*f\((-?\d+(?:\.\d+)?)\)\s*=\s*(-?\d+(?:\.\d+)?)\s*$/))) return [+m[1], +m[2]];
    if ((m = t.match(/^\s*\(x\s*([+-])\s*(\d+(?:\.\d+)?)\)\s*is a factor/))) return [m[1] === '-' ? +m[2] : -m[2], 0, 'factor'];
    if ((m = t.match(/^\s*x\s*=\s*(-?\d+(?:\.\d+)?)\s*is a solution of f\(x\)\s*=\s*0/))) return [+m[1], 0];
    return null;
  }
  function traceReplay(it, pick, right) {
    if (!it.f || !it.f.grid || !it.f.fn) return '';
    var fns = [].concat(it.f.fn); if (fns.length > 2 || typeof fns[0].e !== 'string') return '';
    var c2 = fns.length === 2 ? (/^\s*-?\d+(\.\d+)?\s*$/.test(fns[1].e) ? +fns[1].e : NaN) : null; if (c2 !== null && isNaN(c2)) return '';
    var F = fns[0], f = GEO.fnOf(F.e), g = it.f.grid, q = String(it.q).replace(/<sup>(\d)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/[−–]/g, '-');
    var num = function (n) { n = Math.round(n * 100) / 100; return n < 0 ? '−' + (-n) : String(n); }, fv = function (x) { var y = f(x); return Math.abs(y - Math.round(y)) < 0.01 ? Math.round(y) : y; };
    var inX = function (x) { return x >= g[0] && x <= g[1]; }, inY = function (y) { return y >= g[2] && y <= g[3]; };
    var xsAt = function (c) { var out = [], n = 800, st = (g[1] - g[0]) / n, px = g[0], pv = f(px) - c; for (var i = 1; i <= n; i++) { var x = g[0] + i * st, v = f(x) - c; if (isFinite(v) && isFinite(pv) && (v === 0 || pv * v < 0)) { var r = v === 0 ? x : px - pv * (x - px) / (v - pv); r = Math.abs(r - Math.round(r)) < 0.02 ? Math.round(r) : Math.round(r * 100) / 100; if (out.indexOf(r) < 0) out.push(r); } px = x; pv = v; } return out; };
    var mk = [], notes = [], tip = '', G = '#6fdc8c', P = '#ff7b8f', E = F.e, D = F.d, m;
    var vx = function (x, col, lbl, n, rt) { mk.push({ ax: 'x', v: x, col: col, lbl: lbl, e: E, d: D, n: n, right: rt }); }, hy = function (y, col, lbl, n, rt) { mk.push({ ax: 'y', v: y, col: col, lbl: lbl, e: E, d: D, n: n, right: rt }); };
    var cR = rdClaim(right), cP = rdClaim(pick);
    if ((m = q.match(/(?:Evaluate|What is|Find)\s+f\((-?\d+(?:\.\d+)?)\)/)) || /What is c\?/.test(q)) {
      var a = m ? +m[1] : 0, R = rdNums(right), Pn = rdNums(pick); if (!R || R.length !== 1 || !Pn || !inX(a)) return '';
      vx(a, G, '✓ f(' + num(a) + ') = ' + num(R[0]), 0);
      if (Pn.length > 1) { hy(a, P, '✗ height ' + num(a), 1, true); notes.push(!m ? '✗ ' + Pn.map(num).join(' and ') + ' are where the graph crosses the x-axis. c is where it crosses the y-axis: ' + num(R[0]) + '.' : '✗ ' + Pn.map(num).join(' and ') + ' are the x-values where the graph is at height ' + num(a) + '. f(' + num(a) + ') asks the other way: start at x = ' + num(a) + ' on the bottom, go to the graph, and read the height: ' + num(R[0]) + '.'); }
      else { var pv = Pn[0];
        if (inY(pv)) hy(pv, P, '✗ ' + num(pv), 1, true);
        var xs = xsAt(pv).filter(inX);
        notes.push(pv === a ? '✗ ' + num(pv) + ' is the input. The answer is the output: the height of the graph at x = ' + num(a) + ', which is ' + num(R[0]) + '.' : !xs.length ? '✗ The graph never gets to a height of ' + num(pv) + ' on this picture.' : '✗ The graph is at height ' + num(pv) + ' when x = ' + xs.map(num).join(' and ') + ', not when x = ' + num(a) + '.'); }
      tip = m ? 'f(' + num(a) + ') means: go to x = ' + num(a) + ', then straight up or down to the graph. The height there is the answer.' : 'c is the y-intercept: the height where the graph crosses the y-axis (x = 0).';
    } else if (cR && cP) {
      if (!inX(cR[0]) || !inX(cP[0])) return '';
      vx(cR[0], G, '✓ f(' + num(cR[0]) + ') = ' + num(cR[1]), 0);
      if (cP[0] !== cR[0]) vx(cP[0], P, '✗ f(' + num(cP[0]) + ') = ' + num(fv(cP[0])), 1, true);
      notes.push('✗ ' + (cP[2] === 'factor' ? 'That factor means a zero at x = ' + num(cP[0]) + '. ' : '') + 'At x = ' + num(cP[0]) + ' the graph is at ' + num(fv(cP[0])) + ', not ' + num(cP[1]) + '.');
      tip = 'Check a claim like f(a) = b by going to x = a and reading the height of the graph.';
    } else if (/factor/i.test(q)) {
      var fz = function (t) { var mm = String(t).replace(/[−–]/g, '-').match(/^\s*\(x\s*([+-])\s*(\d+(?:\.\d+)?)\)\s*$/); return mm ? (mm[1] === '-' ? +mm[2] : -mm[2]) : null; };
      var zr = fz(right), zp = fz(pick); if (zr === null || zp === null || !inX(zr)) return '';
      hy(0, G, '', 0); vx(zr, G, '✓ x = ' + num(zr), 0);
      if (inX(zp)) { vx(zp, P, '✗ x = ' + num(zp), 1, true); notes.push('✗ ' + pick.replace(/<[^>]+>/g, '') + ' means a zero at x = ' + num(zp) + '. At x = ' + num(zp) + ' the graph is at ' + num(fv(zp)) + ', not 0.'); }
      else notes.push('✗ ' + pick.replace(/<[^>]+>/g, '') + ' means a zero at x = ' + num(zp) + ', which is off this graph.');
      tip = '(x − r) is a factor when the graph crosses the x-axis at x = r. Watch the sign: (x − 5) goes with x = 5, and (x + 5) goes with x = −5.';
    } else if (/maximum|minimum/i.test(q) && !/where|when|interval/i.test(q)) {
      var R1 = rdNums(right), P1 = rdNums(pick); if (!R1 || R1.length !== 1 || !P1 || P1.length !== 1) return '';
      var wr = (String(right).match(/maximum|minimum/i) || [''])[0].toLowerCase(), wp = (String(pick).match(/maximum|minimum/i) || [''])[0].toLowerCase();
      var mx = /maximum/i.test(wr || q), ex = mx ? -Infinity : Infinity, exX = 0;
      for (var i = 0; i <= 800; i++) { var x = g[0] + (g[1] - g[0]) * i / 800, y = f(x); if (!isFinite(y)) continue; if (mx ? y > ex : y < ex) { ex = y; exX = x; } }
      exX = Math.round(exX * 100) / 100;
      hy(R1[0], G, '✓ ' + num(R1[0]), 0); vx(exX, G, '', 0);
      if (P1[0] !== R1[0] && inY(P1[0])) hy(P1[0], P, '✗ ' + num(P1[0]), 1, true);
      notes.push(wr && wp && wr !== wp ? '✗ The graph ' + (mx ? 'opens down, so its turning point is the highest point: a maximum.' : 'opens up, so its turning point is the lowest point: a minimum.') :
        Math.abs(P1[0] - exX) < 0.01 ? '✗ ' + num(P1[0]) + ' is the x of the ' + (mx ? 'top' : 'bottom') + ' point. The ' + (mx ? 'maximum' : 'minimum') + ' VALUE is its y: ' + num(R1[0]) + '.' :
        (mx ? P1[0] < R1[0] : P1[0] > R1[0]) ? '✗ The graph goes ' + (mx ? 'higher' : 'lower') + ' than ' + num(P1[0]) + '.' : '✗ The graph never gets ' + (mx ? 'as high as ' : 'as low as ') + num(P1[0]) + '.');
      tip = 'The ' + (mx ? 'maximum' : 'minimum') + ' value is a height: read the y of the ' + (mx ? 'highest' : 'lowest') + ' point.';
    } else {
      var c = null;
      if ((m = q.match(/f\(x\)\s*=\s*(-?\d+(?:\.\d+)?)/)) && /solve|x-value|where/i.test(q)) c = +m[1];
      else if (c2 !== null && /solve|solution/i.test(q)) c = c2;
      else if (/=\s*0\b|x-intercepts|zeros/i.test(q) && !/how many|imaginary|degree|multiplic/i.test(q)) c = 0;
      if (c === null) return '';
      var Rs = rdNums(right), Ps = rdNums(pick); if (!Rs || !Ps) return '';
      var has = function (L, v) { return L.some(function (w) { return Math.abs(w - v) < 0.011; }); };
      if (Rs.length === Ps.length && Rs.every(function (v) { return has(Ps, v); })) return '';
      if (Ps.some(function (v) { return !has(Rs, v) && inX(v) && Math.abs(f(v) - c) < 0.05; })) return '';
      hy(c, G, c ? '✓ y = ' + num(c) : '', 0);
      Rs.forEach(function (v) { if (inX(v)) vx(v, G, '✓ ' + num(v), 0); });
      Ps.forEach(function (v, k) { if (has(Rs, v)) return; if (!inX(v)) { notes.push('✗ x = ' + num(v) + ' is off this graph.'); return; } vx(v, P, '✗ ' + num(v), 1 + k, true); notes.push('✗ At x = ' + num(v) + ' the graph is at ' + num(fv(v)) + ', not ' + num(c) + '.'); });
      Rs.forEach(function (v) { if (!has(Ps, v) && Ps.every(function (w) { return has(Rs, w); })) notes.push('✗ You left out x = ' + num(v) + ': the graph is at ' + num(c) + ' there too.'); });
      tip = c === 0 ? 'The solutions of “= 0” are where the graph crosses the x-axis.' : 'Draw the line y = ' + num(c) + ' across. Every place it meets the graph is a solution: read the x there.';
    }
    if (!mk.length || !notes.length) return '';
    var spec = JSON.parse(JSON.stringify(it.f)); spec.mk = mk; spec.alt = 'The graph with the right reading marked in green and your answer in pink.';
    var svg; try { svg = GEO.fig(spec); } catch (e) { return ''; }
    if (window.KMIST) KMIST.css();
    return '<div class="kmx" role="region" aria-label="Trace it on the graph"><h4>🔍 Trace It on the Graph</h4><p class="kmx-sub">Green ✓ is the right reading, pink ✗ is yours. ' + tip + '</p><div style="max-width:440px">' + svg + '</div>' +
      notes.map(function (n, i) { return '<div class="kmx-row no" style="animation-delay:' + (1 + i * 0.5) + 's"><b>' + n + '</b></div>'; }).join('') + '</div>';
  }
  /* quadratic "solve" answers with i or square roots: plug both ± values in with complex arithmetic. plus, for "Choose the best method", which method fits and why */
  function quadOf(q) {
    var t0 = String(q).replace(/<sup>2<\/sup>/g, '²').replace(/<[^>]+>/g, '').replace(/^.*?\bsolve:?\s*/i, '').split(/\.\s|\.$/)[0].trim(), t = t0.replace(/[−–]/g, '-').replace(/\s+/g, '');
    var sd = t.split('='); if (sd.length !== 2 || /[^x\d.+\-()²=]/.test(t)) return null;
    var js = function (e) { return e.replace(/²/g, '**2').replace(/(\d|\))(?=x|\()/g, '$1*').replace(/x(?=\(|\d)/g, 'x*'); }, f;
    try { f = new Function('x', 'return (' + js(sd[0]) + ')-(' + js(sd[1]) + ');'); f(1); } catch (e) { return null; }
    var c = f(0), b = (f(1) - f(-1)) / 2, a = (f(1) + f(-1)) / 2 - c; if (!a || [2, 3, -2].some(function (x) { return Math.abs(a * x * x + b * x + c - f(x)) > 1e-9; })) return null;
    return { a: a, b: b, c: c, txt: t0.replace(/-/g, '−'), sq: /\(x[+-][\d.]+\)²/.test(t) };
  }
  function cxTerm(s) { // "3i", "i√3", "2√3", "√29", "(√3)/2", "3/2" → [re, im]
    s = s.replace(/^\((.*)\)(\/\d+)?$/, '$1$2'); var m = s.match(/^(\d+(?:\.\d+)?)?(i)?(?:√(\d+))?(i)?(?:\/(\d+))?$/); if (!m || !(m[1] || m[2] || m[3] || m[4])) return null;
    var v = (m[1] ? +m[1] : 1) * (m[3] ? Math.sqrt(+m[3]) : 1) / (m[5] ? +m[5] : 1); return (m[2] || m[4]) ? [0, v] : [v, 0];
  }
  function cxAns(t) { // → [[re, im], ...] for "x = (−3 ± √29)/2", "x = ±3i", "x = 1 ± 3i", "x = ±(√3)/2"
    t = String(t).replace(/<[^>]+>/g, '').replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/^x=/, ''); var m, p = '0', q, d = 1;
    if (t.indexOf('±') < 0) { if (t.replace(/and|only|x=|[\d.\/,-]/g, '')) return null; var L = (t.match(/-?\d+(?:\.\d+)?(?:\/\d+)?/g) || []).map(function (v) { var f = v.split('/'); return [+f[0] / (f[1] ? +f[1] : 1), 0]; }); return L.length ? L : null; }
    if (/and|only|,/.test(t)) return null;
    if ((m = t.match(/^\((.*)±(.*)\)\/(\d+)$/))) { p = m[1]; q = m[2]; d = +m[3]; } else if ((m = t.match(/^(.*)±(.*)$/))) { p = m[1] || '0'; q = m[2]; } else return null;
    if (!/^-?\d+(\.\d+)?$/.test(p)) return null; var Q = cxTerm(q); if (!Q) return null;
    return [[(+p + Q[0]) / d, Q[1] / d], [(+p - Q[0]) / d, -Q[1] / d]];
  }
  function cxFmt(z) { var r = Math.round(z[0] * 100) / 100, i = Math.round(z[1] * 100) / 100, n = function (v) { return v < 0 ? '−' + (-v) : String(v); };
    if (!i) return n(r); var im = (Math.abs(i) === 1 ? '' : String(Math.abs(i))) + 'i'; return r ? n(r) + (i < 0 ? ' − ' : ' + ') + im : (i < 0 ? '−' : '') + im; }
  function cxReplay(it, pick, right) {
    var E = quadOf(it.q); if (!E) return '';
    var R = cxAns(right), P = cxAns(pick); if (!R || !P) return '';
    var val = function (z) { var x = z[0], y = z[1]; return [E.a * (x * x - y * y) + E.b * x + E.c, E.a * 2 * x * y + E.b * y]; }, zero = function (w) { return Math.abs(w[0]) < 1e-6 && Math.abs(w[1]) < 1e-6; };
    if (!R.every(function (z) { return zero(val(z)); })) return '';
    var rows = [], k = 0, exact = function (z) { return Math.abs(z[0] - Math.round(z[0] * 100) / 100) < 1e-9 && Math.abs(z[1] - Math.round(z[1] * 100) / 100) < 1e-9; };
    function row(z, tag) { var w = val(z), ok = zero(w); rows.push('<div class="kmx-row ' + (ok ? 'ok' : 'no') + '" style="animation-delay:' + (0.5 + (k++) * 0.9) + 's"><b><span class="kmx-tag">' + tag + '</span>x ' + (exact(z) ? '= ' : '≈ ') + cxFmt(z) + '</b><span class="kmx-math">' + E.txt.replace(/\s*=.*$/, '') + (E.txt.split('=')[1].trim() === '0' ? '' : ' − (' + E.txt.split('=')[1].trim() + ')') + (exact(z) ? ' = ' : ' ≈ ') + cxFmt(w) + '</span><span class="kmx-res">' + (ok ? '✓ Works' : '✗ Not 0') + '</span></div>'); }
    var pt = String(pick).replace(/<[^>]+>/g, '').replace(/^\s*x\s*=\s*/, ''), rt = String(right).replace(/<[^>]+>/g, '').replace(/^\s*x\s*=\s*/, '');
    rows.push('<div class="kmx-row no" style="animation-delay:.2s"><b><span class="kmx-tag">Your answer</span>' + pt + '</b><span class="kmx-math"></span><span class="kmx-res">' + (P.length > 1 ? 'Test ' + P.length : 'Test 1') + '</span></div>'); k++;
    P.forEach(function (z) { row(z, 'Yours'); });
    rows.push('<div class="kmx-row ok" style="animation-delay:' + (0.5 + k * 0.9) + 's"><b><span class="kmx-tag">The right answer</span>' + rt + '</b><span class="kmx-math"></span><span class="kmx-res"></span></div>'); k++;
    R.forEach(function (z) { row(z, 'Right'); });
    if (window.KMIST) KMIST.css();
    return '<div class="kmx" role="region" aria-label="Check by plugging in"><h4>🔎 Check It: Plug the Answers Back In</h4><p class="kmx-sub">Move everything to one side, then plug in each value. A real solution makes it exactly 0. Remember i² = −1.</p>' + rows.join('') + '</div>';
  }
  function methodCard(it) {
    if (!/best method/i.test(String(it.q))) return ''; var E = quadOf(it.q); if (!E) return '';
    var d = E.b * E.b - 4 * E.a * E.c, sq = Math.sqrt(Math.abs(d)), best, why;
    if (!E.b || E.sq) { best = 1; why = E.sq ? 'The square is already alone (or one step away), so undo it with ±√.' : 'There is no x term, so get x² alone and take ±√ of both sides.'; }
    else if (!E.c) { best = 0; why = 'Every term has an x, so pull out the GCF and set each factor = 0. (Dividing by x would lose x = 0.)'; }
    else if (d >= 0 && Math.abs(sq - Math.round(sq)) < 1e-9 && [E.a, E.b, E.c].every(function (v) { return Math.abs(v - Math.round(v)) < 1e-9; })) { best = 2; why = 'b² − 4ac = ' + Math.round(d) + ' is a perfect square, so a pair of numbers works: factor.'; }
    else { best = 3; why = 'b² − 4ac = ' + Math.round(d * 100) / 100 + (d < 0 ? ' is negative' : ' is not a perfect square') + ', so no pair works: use the quadratic formula.'; }
    var names = ['GCF', 'Square root method', 'Factoring', 'Quadratic formula'];
    if (window.KMIST) KMIST.css();
    return '<div class="kmx" role="region" aria-label="Which method fits"><h4>🧭 Which Method Fits ' + E.txt + '?</h4><div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">' + names.map(function (n, i) { return '<span style="padding:6px 10px;border-radius:999px;font-weight:700;' + (i === best ? 'background:#6fdc8c;color:#12142a' : 'border:1px solid rgba(255,255,255,.25);opacity:.6') + '">' + (i === best ? '✓ ' : '') + n + '</span>'; }).join('') + '</div><p class="kmx-sub" style="margin:0">' + why + '</p></div>';
  }
  /* tables: function tables (f(a), f(x) = c, f + g, f(g(a)), rate of change) and piecewise tables (which row does x fit?). green ✓ right cells, pink ✗ where your number came from */
  function tbNum(t) { var u = String(t).replace(/<[^>]+>/g, '').replace(/[−–]/g, '-').replace(/[$,]/g, '').replace(/°F per minute|per minute/, '').trim(); return /^-?\d+(\.\d+)?$/.test(u) ? +u : NaN; }
  function tbFmt(n) { n = Math.round(n * 1000) / 1000; return n < 0 ? '−' + (-n) : String(n); }
  function tableReplay(it, pick, right) {
    var tm = String(it.q).match(/<table[\s\S]*?<\/table>/); if (!tm) return '';
    var R = tbNum(right), P = tbNum(pick); if (isNaN(R) || isNaN(P) || R === P) return '';
    var text = String(it.q).replace(tm[0], ' ').replace(/<[^>]+>/g, '').replace(/[−–]/g, '-').trim(), box = document.createElement('div'); box.innerHTML = tm[0];
    var trs = [].slice.call(box.querySelectorAll('tr')).map(function (tr) { return [].slice.call(tr.children).map(function (c) { return c.textContent.trim(); }); });
    var G = 'background:rgba(111,220,140,.28);outline:3px solid #6fdc8c;outline-offset:-3px;font-weight:800', Pk = 'background:rgba(255,123,143,.22);outline:3px dashed #ff7b8f;outline-offset:-3px;font-weight:800';
    var rows = [], notes = [], k = 0, hl = {}, tip = '';
    function row(cls, tag, body, res) { rows.push('<div class="kmx-row ' + cls + '" style="animation-delay:' + (0.5 + (k++) * 0.7) + 's"><b><span class="kmx-tag">' + tag + '</span>' + body + '</b><span class="kmx-math"></span><span class="kmx-res">' + res + '</span></div>'); }
    function draw() { return '<div style="overflow-x:auto;margin:8px 0"><table class="dt" style="border-collapse:collapse">' + trs.map(function (r, i) { return '<tr>' + r.map(function (c, j) { var tg = (i === 0 && !piece) || j === 0 && !piece ? 'th' : (piece && i === 0 ? 'th' : 'td'); return '<' + tg + ' style="padding:6px 10px;border:1px solid rgba(255,255,255,.18);' + (hl[i + ',' + j] || '') + '">' + c.replace(/</g, '&lt;') + '</' + tg + '>'; }).join('') + '</tr>'; }).join('') + '</table></div>'; }
    var piece = /equation/i.test((trs[0] || [])[0] || '') && /domain/i.test((trs[0] || [])[1] || ''), m;
    if (piece) {
      m = text.match(/(?:Evaluate|Find)\s+([a-zA-Z])\((-?\d+(?:\.\d+)?)\)\.?\s*$/); if (!m) return '';
      var a = +m[2], fn = m[1], vr = null;
      var fits = function (d) { d = d.replace(/[−–]/g, '-'); var mm, c = function (op, l, r) { return op === '<' ? l < r : op === '≤' ? l <= r : op === '>' ? l > r : l >= r; };
        if ((mm = d.match(/^(-?[\d.]+)\s*(<|≤)\s*([a-z])\s*(<|≤)\s*(-?[\d.]+)$/))) { vr = mm[3]; return c(mm[2], +mm[1], a) && c(mm[4], a, +mm[5]); }
        if ((mm = d.match(/^([a-z])\s*(<|≤|>|≥)\s*(-?[\d.]+)$/))) { vr = mm[1]; return c(mm[2], a, +mm[3]); } return null; };
      var ev = function (e) { var js = e.replace(/[−–]/g, '-').replace(/²/g, '**2').replace(/(^|[^a-z])[a-z](?![a-z])/g, '$1v').replace(/\|([^|]+)\|/g, 'abs($1)').replace(/(\d|\))\s*(?=[va(])/g, '$1*').replace(/v\s*\(/g, 'v*('); try { return new Function('v', 'var abs=Math.abs;return ' + js + ';')(a); } catch (e2) { return NaN; } };
      var sub = function (e) { var s2 = a < 0 ? '(' + tbFmt(a) + ')' : tbFmt(a); return e.replace(/(\d)([a-z])\b/g, '$1(' + tbFmt(a) + ')').replace(/\b[a-z]\b/g, s2); };
      var info = trs.slice(1).map(function (r) { return { e: r[0], d: r[1], f: fits(r[1]), v: ev(r[0]) }; });
      if (info.some(function (o) { return o.f === null || isNaN(o.v); })) return '';
      var hit = info.filter(function (o) { return o.f; }); if (hit.length !== 1 || Math.abs(hit[0].v - R) > 1e-9) return '';
      var mine = info.filter(function (o) { return !o.f && Math.abs(o.v - P) < 1e-9; })[0];
      info.forEach(function (o, i) { var ii = i + 1; if (o.f) { hl[ii + ',0'] = G; hl[ii + ',1'] = G; } else if (o === mine) { hl[ii + ',0'] = Pk; hl[ii + ',1'] = Pk; }
        row(o.f ? 'ok' : o === mine ? 'no' : '', o.d + ': ' + (o.f ? '✓ ' + tbFmt(a) + ' fits here' : tbFmt(a) + ' is not in this part'), (/[a-z]/.test(o.e) ? sub(o.e) + ' = ' : '') + tbFmt(o.v), o.f ? '✓ Use this row' : o === mine ? '✗ Your answer' : ''); });
      notes.push(mine ? '✗ Your answer comes from the ' + mine.e + ' row, but ' + vr + ' = ' + tbFmt(a) + ' is not in ' + mine.d + '. It fits ' + hit[0].d + ', so use ' + hit[0].e + '.' : '✗ Check the arithmetic: ' + vr + ' = ' + tbFmt(a) + ' fits ' + hit[0].d + ', and ' + (/[a-z]/.test(hit[0].e) ? sub(hit[0].e) + ' = ' : '') + tbFmt(R) + '.');
      tip = 'First find the row whose domain contains ' + vr + ' = ' + tbFmt(a) + '. Only that row\'s equation counts. Watch &lt; vs ≤ at the edges.';
    } else {
      var lab = trs.map(function (r) { return r[0]; }), X = trs[0].slice(1).map(tbNum), nm = {};
      if (X.some(isNaN)) return '';
      lab.forEach(function (l, i) { var mm = l.match(/^([a-z])\(x\)$/); nm[mm ? mm[1] : (i === 1 ? 'y' : l)] = i; });
      var col = function (x) { for (var j = 0; j < X.length; j++) if (X[j] === x) return j + 1; return -1; }, at = function (f, x) { var j = col(x); return j < 0 || nm[f] == null ? NaN : tbNum(trs[nm[f]][j]); };
      var where = function (v, skip) { var out = []; trs.forEach(function (r, i) { r.slice(1).forEach(function (c, j) { if (tbNum(c) === v && skip.indexOf(i + ',' + (j + 1)) < 0) out.push([i, j + 1]); }); }); return out.sort(function (p1, p2) { return (p1[0] === 0) - (p2[0] === 0); }); };
      var says = function (c) { return c[0] === 0 ? 'an x-value' : lab[c[0]].replace('(x)', '(' + tbFmt(X[c[1] - 1]) + ')'); };
      if ((m = text.match(/Find\s+([a-z])\((-?\d+(?:\.\d+)?)\)\.?$/))) {
        var f = m[1], a2 = +m[2], j = col(a2); if (j < 0 || at(f, a2) !== R) return '';
        hl['0,' + j] = G; hl[nm[f] + ',' + j] = G; var w = where(P, [nm[f] + ',' + j])[0];
        if (w) hl[w[0] + ',' + w[1]] = Pk;
        row('ok', 'Go to x = ' + tbFmt(a2) + ', then down to the ' + f + '(x) row', f + '(' + tbFmt(a2) + ') = ' + tbFmt(R), '✓');
        notes.push(!w ? '✗ ' + tbFmt(P) + ' is not in the ' + f + '(x) row under x = ' + tbFmt(a2) + '.' : w[0] === 0 ? '✗ ' + tbFmt(P) + ' is ' + (w[1] === j ? 'the x you start with' : 'an x-value') + '. ' + f + '(' + tbFmt(a2) + ') is the number UNDER x = ' + tbFmt(a2) + '.' : '✗ ' + tbFmt(P) + ' is ' + says(w) + ': ' + (w[1] !== j ? 'the wrong column.' : 'the wrong row.'));
        tip = f + '(' + tbFmt(a2) + ') means: find ' + tbFmt(a2) + ' in the x row, then read straight down.';
      } else if ((m = text.match(/If\s+([a-z])\(x\)\s*=\s*(-?\d+(?:\.\d+)?),\s*what is x/))) {
        var f2 = m[1], c = +m[2], j2 = col(R); if (j2 < 0 || at(f2, R) !== c) return '';
        hl[nm[f2] + ',' + j2] = G; hl['0,' + j2] = G; var jp = col(P);
        if (jp > 0) { hl['0,' + jp] = Pk; hl[nm[f2] + ',' + jp] = Pk; }
        else { var w2 = where(P, [])[0]; if (w2) hl[w2[0] + ',' + w2[1]] = Pk; }
        row('ok', 'Find ' + tbFmt(c) + ' in the ' + f2 + '(x) row, then read the x above it', 'x = ' + tbFmt(R), '✓');
        notes.push(jp > 0 ? '✗ At x = ' + tbFmt(P) + ', ' + f2 + '(x) = ' + tbFmt(at(f2, P)) + ', not ' + tbFmt(c) + '.' : '✗ ' + tbFmt(P) + ' is an output in the ' + f2 + '(x) row. The question gives you the output (' + tbFmt(c) + ') and asks for the input x.');
        tip = 'Here the output is given. Work backwards: find it in the bottom row, then go UP to x.';
      } else if ((m = text.match(/Find\s+\(([a-z])\s*(\+|−|-|·)?\s*([a-z])\)\((-?\d+)\)/))) {
        var A = m[1], op = m[2] || '·', B = m[3], a3 = +m[4], j3 = col(a3), va = at(A, a3), vb = at(B, a3); if (j3 < 0 || isNaN(va) || isNaN(vb)) return '';
        var calc = function (o, u, v) { return o === '+' ? u + v : o === '·' ? u * v : u - v; }; if (calc(op, va, vb) !== R) return '';
        var opS = op === '-' ? '−' : op; hl['0,' + j3] = G; hl[nm[A] + ',' + j3] = G; hl[nm[B] + ',' + j3] = G;
        row('ok', 'Both values come from the x = ' + tbFmt(a3) + ' column', A + '(' + tbFmt(a3) + ') ' + opS + ' ' + B + '(' + tbFmt(a3) + ') = ' + tbFmt(va) + ' ' + opS + ' ' + (vb < 0 ? '(' + tbFmt(vb) + ')' : tbFmt(vb)) + ' = ' + tbFmt(R), '✓');
        var alt = [['+', A + ' + ' + B, va + vb], ['−', A + ' − ' + B, va - vb], ['−', B + ' − ' + A, vb - va], ['·', A + ' · ' + B, va * vb]].filter(function (z) { return z[2] === P; })[0];
        notes.push(alt ? '✗ ' + tbFmt(P) + ' is (' + alt[1] + ')(' + tbFmt(a3) + '). The question asks for (' + A + ' ' + opS + ' ' + B + ')(' + tbFmt(a3) + ').' : '✗ ' + tbFmt(P) + ' does not come from the x = ' + tbFmt(a3) + ' column. Use only that column.');
        tip = '(' + A + ' ' + opS + ' ' + B + ')(' + tbFmt(a3) + ') means ' + A + '(' + tbFmt(a3) + ') ' + opS + ' ' + B + '(' + tbFmt(a3) + '): both from the same column.';
      } else if ((m = text.match(/Find\s+([a-z])\(([a-z])\((-?\d+)\)\)/)) || (m = text.match(/Find\s+\(([a-z])\s*∘\s*([a-z])\)\((-?\d+)\)/))) {
        var O = m[1], I = m[2], a4 = +m[3], b = at(I, a4), r4 = at(O, b); if (isNaN(b) || r4 !== R) return '';
        hl['0,' + col(a4)] = G; hl[nm[I] + ',' + col(a4)] = G; hl['0,' + col(b)] = G; hl[nm[O] + ',' + col(b)] = G;
        row('ok', 'Step 1: the inside first', I + '(' + tbFmt(a4) + ') = ' + tbFmt(b), '→ ' + tbFmt(b));
        row('ok', 'Step 2: that answer goes into ' + O, O + '(' + tbFmt(b) + ') = ' + tbFmt(R), '✓');
        var sw = at(I, at(O, a4));
        notes.push(P === b ? '✗ ' + tbFmt(P) + ' is only the inside step. Feed it into ' + O + ' next.' : P === at(O, a4) ? '✗ ' + tbFmt(P) + ' is ' + O + '(' + tbFmt(a4) + '): you started with the outside function. Start with ' + I + ' (the inside).' : P === sw ? '✗ ' + tbFmt(P) + ' is ' + I + '(' + O + '(' + tbFmt(a4) + ')): the inside and outside are swapped.' : '✗ Follow the two steps: ' + I + ' first, then ' + O + '.');
        tip = 'Work from the inside out: ' + I + '(' + tbFmt(a4) + ') first, then put that number into ' + O + '.';
      } else if (/rate of change/i.test(text) && (m = text.match(/from\s+(?:x\s*=\s*)?(-?\d+)\s+to\s+(?:x\s*=\s*)?(-?\d+)/))) {
        var x1 = +m[1], x2 = +m[2], j5 = col(x1), j6 = col(x2); if (j5 < 0 || j6 < 0) return '';
        var y1 = tbNum(trs[1][j5]), y2 = tbNum(trs[1][j6]), dy = y2 - y1, dx = x2 - x1; if (Math.abs(dy / dx - R) > 1e-9) return '';
        hl['0,' + j5] = G; hl['0,' + j6] = G; hl['1,' + j5] = G; hl['1,' + j6] = G;
        row('ok', 'Change in ' + lab[1], tbFmt(y2) + ' − ' + (y1 < 0 ? '(' + tbFmt(y1) + ')' : tbFmt(y1)) + ' = ' + tbFmt(dy), '');
        row('ok', 'Change in ' + lab[0], tbFmt(x2) + ' − ' + (x1 < 0 ? '(' + tbFmt(x1) + ')' : tbFmt(x1)) + ' = ' + tbFmt(dx), '');
        row('ok', 'Rate = change in ' + lab[1].replace(/\s*\(.*\)/, '') + ' ÷ change in ' + lab[0].replace(/\s*\(.*\)/, ''), tbFmt(dy) + ' ÷ ' + tbFmt(dx) + ' = ' + tbFmt(R), '✓');
        notes.push(P === -R ? '✗ Sign: ' + lab[1] + ' went ' + (dy < 0 ? 'DOWN' : 'UP') + ', so the rate is ' + (dy < 0 ? 'negative' : 'positive') + '.' : P === dy ? '✗ ' + tbFmt(P) + ' is just the change in ' + lab[1] + '. Divide it by the change in ' + lab[0] + '.' : Math.abs(P - dx / dy) < 1e-9 ? '✗ Flipped: the change in ' + lab[1] + ' goes on top.' : '✗ Use the two highlighted columns: change on top ÷ change across.');
        tip = 'Average rate of change = (change in the output) ÷ (change in the input), using the two columns asked for.';
      } else return '';
    }
    if (!notes.length) return '';
    if (window.KMIST) KMIST.css();
    return '<div class="kmx" role="region" aria-label="Read it from the table"><h4>📋 Read It From the Table</h4><p class="kmx-sub">Green ✓ cells give the right answer' + (/dashed/.test(JSON.stringify(hl)) ? '; the pink ✗ cell is where your number came from' : '') + '. ' + tip + '</p>' + draw() + rows.join('') +
      notes.map(function (n, i) { return '<div class="kmx-row no" style="animation-delay:' + (0.6 + (k + i) * 0.7) + 's"><b>' + n + '</b></div>'; }).join('') + '</div>';
  }
  function mistake(it, pick, right) {
    var h = '', qp = String(it.q).replace(/<[^>]+>/g, '');
    if (window.KMIST && /^\s*Solve/i.test(qp)) h += KMIST.solve(it.q, right, pick);
    else if (window.KMIST && /^\s*Choose the best method and solve/i.test(qp)) h += KMIST.solve(it.q.replace(/Choose the best method and solve:?/, 'Solve'), right, pick);
    if (!h) h += cxReplay(it, pick, right);
    if (h) h = methodCard(it) + h;
    var g = graphReplay(it, pick, right); if (g) return { h: h + g, graph: true };
    if (!h) h += bandReplay(it, pick, right);
    if (!h) h += pathReplay(it, pick, right);
    if (!h) h += traceReplay(it, pick, right);
    if (!h) h += tableReplay(it, pick, right);
    if (!h) h += ptReplay(it, pick, right);
    return { h: h, graph: false };
  }
  function reviewList(st, o) {
    return '<h3 class="sec">Review Answers</h3><ul class="rlist">' + st.log.map(function (x, i) {
      var it = Q[x.k]; if (!it) return '';
      var right = it.ch.filter(function (c) { return c.ok; })[0], mine = it.ch.filter(function (c) { return c.t === x.pick; })[0];
      return '<li class="' + (x.ok ? 'ok' : 'no') + '"><details' + (x.ok ? '' : (o.test ? ' open' : '')) + '><summary>' + (x.ok ? '✓' : '✗') + ' Question ' + (i + 1) + ' · ' + esc(lname(it.t)) + '</summary>' +
        (it.f ? fig(it.f) : '') + '<p>' + it.q + '</p>' + (x.ok ? '<p><b>Your answer: ' + right.t + '</b> ✓ ' + right.why + '</p>' :
          '<p><b>You picked: ' + x.pick + '</b> ✗ ' + (mine ? mine.why : '') + '</p><p><b>Correct answer: ' + right.t + '</b> ' + right.why + '</p>') +
        (function () { var mx = x.ok ? { h: '', graph: false } : mistake(it, x.pick, right.t); return mx.h + (it.sol.length ? (window.KEXPL ? KEXPL.html({ steps: it.sol, answer: right.t, mine: x.ok ? null : { t: x.pick } }) : '<ol class="steps">' + it.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>') : '') + (mx.graph ? '' : gmove(it.t, it.q, right.t, false, it.f)); })() + '</details></li>';
    }).join('') + '</ul>';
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

  /* ================= 2026-12-12 WHERE SHOULD I START? (Colleen: "make this site most useful for students in exam prep")
     One question from each lesson of the units picked, answers at the end, then a study list: the lessons missed come first, each with
     Lesson, Practice, and Step by Step. A lesson clears from the list after 4 of its last 5 practice answers are right. Saved in this browser only. ================= */
  function lessonShut(id) { var AF = window.ASLF; return !!(AF && AF.hit && !(AF.teacher && !AF.preview) && (AF.hit('#/p/' + id) || AF.hit('#/l/' + id))); }
  function planLeft() { var p = store.plan; if (!p) return -1; return Object.keys(p.items).filter(function (id) { return LESS[id] && uOpen(LESS[id].u) && !p.items[id].ok && !planDone(p.items[id]); }).length; }
  function planDone(pi) { var r = pi.r || [], l5 = r.slice(-5); return l5.length >= 5 && l5.reduce(function (a, b) { return a + b; }, 0) >= 4; }
  function checkPage(arg) {
    var avail = ALLU.filter(ready).filter(uOpen);
    if (!avail.length) return home();
    if (store.plan && arg !== 'new') return planPage(null);
    var sel = store.planU || avail.slice();
    function nLess(us) { return us.reduce(function (a, n) { return a + U(n).lessons.filter(function (L) { return !lessonShut(L.id); }).length; }, 0); }
    var h = back('#/', 'All Units') + '<div class="card"><h2>🧭 Where Should I Start?</h2>' +
      '<p class="lead">Answer <b>one question from each lesson</b>. You see the answers at the end, along with a <b>study list</b>: the lessons to work on first, with a button to practice each one.</p>' +
      '<ul class="mute" style="margin:6px 0 14px;padding-left:1.2em;line-height:1.6"><li>About 1 minute per question. You can stop and come back.</li><li>Desmos and scratch paper are fine, like on the real final.</li><li>This is a quick look, not a grade. A lucky guess can hide a weak spot, so take a practice test after you study.</li></ul>' +
      '<div class="label">Units to check</div><div class="chk" id="cset">' + avail.map(function (n) { return '<label><input type="checkbox" value="' + n + '"' + (sel.indexOf(n) >= 0 ? ' checked' : '') + '> <span>Unit ' + n + ': ' + UNITS[n].name + ' <span class="mute" style="white-space:nowrap">(' + nLess([n]) + ' questions)</span></span></label>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:16px"><button class="k-btn k-primary" id="cgo" type="button">Start the Check</button>' + (store.plan ? btn('#/check', 'Back to My Study List', 'secondary') : btn('#/', 'All Units', 'tertiary')) + '</div></div>';
    page(h, 'Where Should I Start?');
    document.getElementById('cgo').onclick = function () {
      var us = [].map.call(app.querySelectorAll('#cset input:checked'), function (i) { return +i.value; });
      if (!us.length) { alert('Pick at least one unit.'); return; }
      store.planU = us; save(); location.hash = '#/checkrun/' + us.join('');
    };
  }
  function checkRun(us) {
    var units = String(us || '').split('').map(Number).filter(ready).filter(uOpen), items = [];
    if (!units.length) return checkPage('new');
    units.forEach(function (n) { U(n).lessons.forEach(function (L) {
      if (lessonShut(L.id)) return;
      var pool = qOf(function (q) { return q.t === L.id; }), easy = pool.filter(function (q) { return q.lvl === 1; });
      var q = shuffle(easy.length ? easy : pool)[0]; if (q) items.push(q);
    }); });
    runQuiz({ id: 'ck' + units.join(''), title: 'Where Should I Start?', sub: 'Units ' + units.join(', '), units: units, items: items, back: ['#/', 'All Units'], test: true, kind: 'check' });      // lesson order, so it feels like a walk through the course
  }
  function makePlan(st, units) {
    var items = {};
    st.log.forEach(function (x) { var it = Q[x.k]; if (it) items[it.t] = { ok: !!x.ok, r: [] }; });
    store.plan = { d: today(), us: units, items: items }; save();
  }
  function planPage(st) {
    var p = store.plan; if (!p) return checkPage('new');
    var ids = ORDER.filter(function (id) { return p.items[id] && LESS[id] && uOpen(LESS[id].u); });
    var miss = ids.filter(function (id) { return !p.items[id].ok; }), good = ids.filter(function (id) { return p.items[id].ok; });
    var left = miss.filter(function (id) { return !planDone(p.items[id]); }), first = left[0];
    function st8(id) { var pi = p.items[id], r = pi.r || []; if (planDone(pi)) return '<span class="k-status k-done">✓ Done</span>'; if (!r.length) return '<span class="k-status k-new">○ Not started</span>'; var l5 = r.slice(-5); return '<span class="k-status k-going">◐ ' + l5.reduce(function (a, b) { return a + b; }, 0) + ' of last ' + l5.length + ' right</span>'; }
    function row(id) { var x = LESS[id], sid = GEO.stepsLesson && GEO.stepsLesson[id];
      return '<li class="plan-row' + (planDone(p.items[id]) ? ' done' : '') + '" style="--uc:' + uc(x.u) + '"><div class="plan-t"><b>Lesson ' + id + ': ' + esc(x.L.h) + '</b> ' + st8(id) + '</div><div class="row">' +
        btn('#/p/' + id, 'Practice ' + id, planDone(p.items[id]) ? 'secondary' : 'primary', 'practice') + btn('#/l/' + id, 'Lesson ' + id) + (sid && stepOn(sid) ? btn('#/steps/' + sid, 'Step by Step', 'tertiary') : '') + '</div></li>'; }
    var h = (st ? '<div class="k-bar"><a class="k-btn k-tertiary" href="#/">← All Units</a><span class="k-name">Units ' + p.us.join(', ') + ' · <b>Where Should I Start?</b></span><span class="k-prog">Finished</span></div>' : back('#/', 'All Units')) +
      '<div class="card k-results"><h2 class="k-score">' + (st ? st.right + ' of ' + st.keys.length + ' correct' : '🧭 My Study List') + '</h2>' +
      '<p class="k-sub">' + (!miss.length ? 'You got a question right in every lesson you checked. Nice work.' : left.length ? left.length + ' lesson' + (left.length > 1 ? 's' : '') + ' to work on' + (left.length < miss.length ? ' (' + (miss.length - left.length) + ' done)' : '') + '. A lesson is done when you get 4 of its last 5 practice questions right.' : 'Every lesson on your list is done. Great work.') + '</p>' +
      '<div class="k-next"><p class="k-why">Recommended next: ' + (first ? 'practice Lesson ' + first + ', ' + esc(LESS[first].L.h) + '.' : 'see how you do on a test like the real final.') + '</p>' +
      (first ? btn('#/p/' + first, 'Practice ' + first, 'primary', 'practice') : btn(p.us.length === 5 && open5() ? '#/pfinal/12345/50' : '#/pfinal/' + p.us.join('') + '/' + Math.max(10, Math.min(50, p.us.reduce(function (a, n) { return a + BLUEPRINT[n]; }, 0))), 'Take a Practice Test', 'primary')) + '</div>' +
      '<div class="k-more"><a class="k-btn k-secondary" href="#/check/new">Take the Check Again</a>' + btn('#/', 'All Units', 'tertiary') + '</div></div>';
    if (miss.length) h += '<h3 class="sec">Study these first</h3><ul class="plan">' + miss.map(row).join('') + '</ul>';
    if (good.length) h += '<details class="card plan-good"' + (miss.length ? '' : ' open') + '><summary><b>These looked good (' + good.length + ')</b></summary><p class="mute">One right answer each. Keep them fresh with the Daily 10.</p><ul class="plan-ok">' + good.map(function (id) { return '<li><a href="#/l/' + id + '">Lesson ' + id + ': ' + esc(LESS[id].L.h) + '</a></li>'; }).join('') + '</ul></details>';
    h += '<p class="mute" style="margin-top:14px">Checked ' + p.d + '. Saved in this browser only.</p>';
    if (st) h += reviewList(st, { test: true });
    page(h, 'My Study List');
    if (st && history.replaceState) history.replaceState(null, '', '#/check');      // a reload shows the list instead of starting a new check
  }
  function open5() { return ALLU.every(function (n) { return ready(n) && uOpen(n); }); }

  /* ================= FINAL ================= */
  function finalPage() {
    var avail = ALLU.filter(ready).filter(uOpen), sel = store.finalU || avail.slice();
    if (!avail.length) { page(back('#/', 'All Units') + '<div class="card"><h2>Semester 1 Final Review</h2><p>Your teacher hasn\'t opened any units for this yet.</p></div>', 'Final Review'); return; }
    var full = ALLU.every(function (n) { return avail.indexOf(n) >= 0; });
    var h = back('#/', 'All Units') + '<div class="card"><h2>' + I('test') + ' Semester 1 Final Review</h2>' +
      '<div class="goal">Your Algebra 2 Prep final: <b>50 multiple-choice questions</b> on your Chromebook. <b>Desmos is allowed</b> for the whole test, and you may bring <b>one note sheet</b>.</div>' +
      (full ? '<div class="k-next"><p class="k-why">The Practice Final is set up like the real test: 50 questions from Units 1–5 in about the same mix as the class review packets (' + ALLU.map(function (n) { return 'Unit ' + n + ': ' + BLUEPRINT[n]; }).join(', ') + '). Answers are saved for the end.</p><div class="row"><a class="k-btn k-primary" href="#/pfinal/12345/50">Take the 50-Question Practice Final</a></div>' +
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
    var full = test && +n === 50 && ALLU.every(function (u) { return units.indexOf(u) >= 0; });
    if (full) { items = []; units.forEach(function (u) { items = items.concat(spread([u], BLUEPRINT[u])); }); items = shuffle(items); }
    else items = spread(units, +n || 20);
    runQuiz({ id: (test ? 'pf' : 'fr') + us + n, title: test ? 'Practice Final' : 'Final Review', sub: 'Units ' + units.join(', '), items: items, back: ['#/final', 'Final Review'], test: test, kind: test ? 'test' : 'final', bestKey: test ? (full ? 'final' : 'pf' + us + n) : null });      // 2026-12-12: a Units 1–3 or 4–5 practice test keeps its own best, not the 50-question one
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
    var h = back('#/', 'All Units') + '<h2>' + I('book') + ' Vocabulary and Rules</h2><p class="lead">Every flashcard in one place. Type to search.</p><input class="search" id="vs" type="search" placeholder="Search, for example: vertex" aria-label="Search vocabulary and rules">';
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
    var h = back('#/', 'All Units') + '<h2>' + I('lab') + ' Hands-on Labs</h2><p class="lead">Change the graph with sliders and buttons. Watch what changes and what stays the same.</p><div class="ways">' +
      Object.keys(GEO.labs).filter(function (k) { return uOpen(GEO.labs[k].u); }).map(function (k) { var L = GEO.labs[k]; return way('#/lab/' + k, 'lab', L.name + ' <small style="display:inline">· Unit ' + L.u + '</small>', L.blurb); }).join('') + '</div>';
    page(h, 'Labs');
  }
  function labPage(id) {
    var L = (GEO.labs || {})[id]; if (!L || !uOpen(L.u)) return labsPage();      // Teacher Portal: a closed unit's lab doesn't open from an old link or the resume card (2026-12-11)
    spot.save({ href: '#/lab/' + id, label: L.name, where: 'Unit ' + L.u + ' · Hands-on Lab', u: L.u });
    page('<div class="k-bar"><a class="k-btn k-tertiary" href="#/u/' + L.u + '">← Return to Unit</a><span class="k-name">Unit ' + L.u + ' · <b>Hands-on Lab</b></span></div><h2>' + L.name + '</h2><p class="lead">' + L.blurb + '</p><div class="card" id="labbox"></div>' +
      '<div class="k-next"><p class="k-why">Recommended next: use what you just saw on real questions.</p><div class="row">' + btn('#/p/' + L.lesson, 'Practice ' + L.lesson, 'primary', 'practice') + btn('#/l/' + L.lesson, 'Lesson ' + L.lesson) + btn('#/labs', 'All Labs', 'tertiary') + '</div></div>', L.name);
    L.render(document.getElementById('labbox'));
  }

  /* ================= STEP BY STEP (2026-12-11): steps.js; Show Me, then My Turn (choose each step) ================= */
  function stepOn(id) { var k = GEO.steps && GEO.steps[id]; return !!k && uOpen(k.u) && unitOpen('steps') && unitOpen('u' + k.u + '.steps.' + id); }
  function stepsFor(n) { return (GEO.stepsOrder || []).filter(function (id) { return stepOn(id) && (n == null || GEO.steps[id].u === n); }); }
  function stepsBtn(t) { var id = GEO.stepsLesson && GEO.stepsLesson[t]; return id && stepOn(id) ? '<a class="k-btn k-secondary" href="#/steps/' + id + '" target="_blank" rel="noopener" title="Opens in a new tab, so you keep your place">' + I('example') + ' Step by Step</a>' : ''; }
  function stepsPage() {
    var h = back('#/', 'All Units') + '<h2>' + I('example') + ' Step-by-Step Solving</h2><p class="lead">First watch a problem solved one step at a time, with what each step does and why. Then it’s your turn: choose each next step yourself. Many problems can be solved in more than one order, and any order that works counts.</p>';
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

  /* ================= 2026-12-11 shared study tools (kit/arcade.js, kit/present.js, kit/printtest.js): this site's questions and cards in the kit's common format ================= */
  function kitOn(id, g) { return !!window[g] && unitOpen(id); }
  function kFig(f) { try { return f ? GEO.fig(f) : ''; } catch (e) { return ''; } }
  function kItem(it) { return { q: it.q, c: it.ch.map(function (c) { return c.t; }), a: 0, whys: it.ch.map(function (c) { return c.why; }), pic: kFig(it.f) }; }      // right answer first here; the kit shuffles
  function arcadeTiles(post) { return kitOn('arcade', 'KARC') ? [{ href: '#/arcade/drag' + post, name: KARC.tile('rocket', 'drag').name, sub: KARC.tile('rocket', 'drag').sub }, { href: '#/arcade/cones' + post, name: KARC.tile('rocket', 'cones').name, sub: KARC.tile('rocket', 'cones').sub }] : []; }
  function kitTool(p) {
    var u = +p[p[0] === 'arcade' ? 2 : 1] || 0, units = ALLU.filter(ready).filter(uOpen), bk = u ? ['#/u/' + u, 'Unit ' + u] : ['#/', 'All Units'];
    if (u && units.indexOf(u) < 0) return home();
    page('<div id="kit-tool"></div>', p[0] === 'arcade' ? (window.KARC ? KARC.tile('rocket', p[1]).name : 'Arcade') : p[0] === 'present' ? 'Present the cards' : 'Print a practice test');
    var el = document.getElementById('kit-tool');
    if (p[0] === 'arcade' && kitOn('arcade', 'KARC')) return KARC.mount(el, { theme: 'rocket', game: p[1], title: u ? 'Unit ' + u + ': ' + UNITS[u].name : 'Every open unit', back: bk, readAloud: true, other: '#/arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (u ? '/' + u : ''),
      items: qOf(function (x) { return !u || x.u === u; }).map(kItem) });
    if (p[0] === 'present' && kitOn('present', 'KPRES') && u) return KPRES.mount(el, { title: 'Unit ' + u + ' flashcards', back: bk, readAloud: true, labels: ['Term', 'Meaning'],
      cards: U(u).cards.filter(function (c) { return !qo(c[0]); }).map(function (c) { return [c[0] + (c[2] ? '<div>' + kFig(c[2]) + '</div>' : ''), c[1]]; }) });
    if (p[0] === 'printtest' && kitOn('printtest', 'KPRINT')) return KPRINT.mount(el, { title: 'Algebra 2 practice test', back: ['#/final', 'Final Review'], units: units.map(function (n) { return { id: n, name: 'Unit ' + n + ': ' + UNITS[n].name, items: qOf(function (x) { return x.u === n; }).map(kItem) }; }) });
    home();
  }

  /* ================= ROUTER ================= */
  document.getElementById('vocabBtn').innerHTML = I('book') + '<span>Vocabulary</span>';
  function route(fresh) {
    var p = (location.hash || '#/').replace(/^#\/?/, '').split('/');
    if (fresh !== true && store.cur && !/^(p|test|missed|daily|freview|pfinal)$/.test(p[0])) { /* left an activity: keep its saved spot */ }
    var p0 = p[0].replace(/\?.*/, '');
    if (p0 === 'class' || p0 === 'join' || p0 === 'solo') return classGames(p0 === 'join' ? 'join' : p0 === 'solo' ? 'solo' : 'host');
    switch (p[0]) {
      case 'u': return unitPage(+p[1]);
      case 'l': return lessonPage(p[1]);
      case 'p': return practiceRoute(p[1]);
      case 'test': return testRoute(+p[1]);
      case 'missed': return missedRoute(p[1]);
      case 'daily': return dailyRoute();
      case 'check': return checkPage(p[1]);
      case 'checkrun': return checkRun(p[1]);
      case 'final': return finalPage();
      case 'freview': return finalRun(false, p[1], p[2]);
      case 'pfinal': return finalRun(true, p[1], p[2]);
      case 'cards': return cardsPage(p[1]);
      case 'vocab': return vocabPage();
      case 'labs': return labsPage();
      case 'lab': return labPage(p[1]);
      case 'steps': return p[1] ? stepPage(p[1]) : stepsPage();
      case 'arcade': case 'present': case 'printtest': return kitTool(p);
      case 'go': return home(p.slice(1));
      case 'all': return homeAll();
      default: return home([]);
    }
  }
  window.addEventListener('hashchange', function () { route(); var h = app.querySelector('h2,.k-q'); if (h && location.hash.length > 2) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } });
  route();
})();
