/* asl.cool/geometry — engine (Geometry Prep study site, 2026-12-11).
   Built on the shared asl.cool student kit (/kit/) and Colleen's design standards (dev/UNIVERSAL-DESIGN.md):
   Home → Unit → Lesson or Activity → Results → recommended next. No sign-in: progress stays in this browser. */
(function () {
  var app = document.getElementById('app');
  var KEY = 'aslcool-geometry-v1';
  var store = { read: {}, tq: {}, miss: {}, best: {}, cards: {}, daily: {}, cur: null, finalU: null, exam: null, sheetU: null, course: null, finalC: null };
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
    { n: 6, name: 'Relationships Within Triangles', blurb: 'Bisectors, medians, altitudes, midsegments, and triangle inequalities.' },
    { n: 7, name: 'Quadrilaterals', blurb: 'Parallelograms, rectangles, rhombi, squares, kites, and trapezoids, with the if-then reason for every step.' }
  ];
  var ALLU = [1, 2, 3, 4, 5, 6, 7];
  /* 2026-12-14 MY CLASS: the LTHS Geometry courses on Canvas (geometry-materials/CANVAS-COURSES.md). A course is the class's own units,
     in the class's order and with the class's names, built from this site's lessons. Lesson ids never change; a course only regroups them. */
  var COURSES = {
    prep: { name: 'Geometry Prep', units: [
      { k: '1A', cov: 'segments-and-measurement', name: 'Algebra Review and Tools for Geometry (Segments)', les: ['1.1', '1.2', '1.3', '2.3'] },
      { k: '1B', cov: 'angles-and-angle-pairs', name: 'Tools for Geometry and Angles', les: ['1.5', '1.6'] },
      { k: '2', name: 'Drawing Conclusions', les: ['2.1', '2.2', '2.4', '2.5', '2.6'] },
      { k: '3', name: 'Triangles', les: ['5.1', '6.5', '5.4', '6.3'] },
      { k: '4', name: 'Congruent Triangles', les: ['5.2', '5.3', '5.5', '5.6', '5.7'] },
      { k: '5', name: 'Parallel Lines', les: ['3.1', '3.2', '3.7', '3.3'] },
      { k: '6', name: 'Quadrilaterals', les: ['7.1', '7.2', '7.3', '7.4', '7.5', '7.6'] }
    ] },
    accel: { name: 'Geometry Accel', units: [
      { k: '1', name: 'Algebra Review and Tools of Geometry', les: ['1.1', '1.2', '1.3', '2.3', '1.5', '1.6'] },
      { k: '2', name: 'Logical Arguments and Proof', les: ['2.1', '2.2', '2.4', '2.5', '2.6'] },
      { k: '3', name: 'Relationships in Triangles', les: ['5.1', '6.4', '6.3'] },
      { k: '4', name: 'Congruent Triangles', les: ['5.2', '5.3', '5.5', '5.6', '5.7', '5.9', '5.4'] },
      { k: '5', name: 'Parallel and Perpendicular Lines', les: ['3.1', '3.2', '3.3', '3.7', '3.4'] },
      { k: '6', name: 'Special Quadrilaterals', les: ['7.1', '7.2', '7.3', '7.4', '7.5', '7.6'] }
    ] },
    honors: { name: 'Geometry Honors', units: [
      { k: '1', name: 'Introduction to Geometry', les: ['1.1', '1.2', '1.3', '2.3', '1.5', '1.6'] },
      { k: '2', name: 'Basic Concepts and Proof', les: ['2.1', '2.2', '2.4', '2.5', '2.6'] },
      { k: '3', name: 'Congruent Triangles', les: ['5.1', '5.2', '5.3', '5.5', '5.6', '5.7', '5.9', '5.4', '6.5'] },
      { k: '4', cov: 'coordinate-geometry', name: 'Lines in the Plane', les: ['6.4', '3.5', '3.6', '6.1', '6.2', '6.3'] },
      { k: '5', cov: 'parallel-lines-and-related-figures', name: 'Parallel Lines and Related Figures', les: ['3.1', '3.2', '3.3', '3.7', '3.4', '7.1', '7.2', '7.3', '7.4', '7.5', '7.6', '7.7', '5.8', '7.8'] }
    ] }
  };
  GEO.myCourse = function () { return store.course; };      // 2026-12-16: the workshop lab shows only this course's stations
  function course() { return store.course && COURSES[store.course] && (!window.ASLF || window.ASLF.show('myclass') !== false) ? COURSES[store.course] : null; }      // Teacher Portal switch 'myclass'
  // drawn unit icons (24×24 line art, like the kit's activity icons)
  var UICON = {
    1: '<path d="M3 18L21 6"/><circle cx="7" cy="15.3" r="1.6" fill="currentColor"/><circle cx="16" cy="9.3" r="1.6" fill="currentColor"/><path d="M4 21h6"/>',
    2: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M5.5 8.5h4M14.5 8.5h4M5.5 12.5h4M14.5 12.5h3M5.5 16.5h4M14.5 16.5h4"/>',
    3: '<path d="M2 8h20M2 15h20M8 21L16 2"/>',
    4: '<path d="M3 20l4-7 4 7z" fill="currentColor" fill-opacity=".25"/><path d="M13 11l4-7 4 7z"/><path d="M9 10c1-3 3-4.5 5-5" stroke-dasharray="2 2"/><path d="M12.6 4.2l1.6.8-.8 1.6"/>',
    5: '<path d="M2 19l4-12 5 12z"/><path d="M13 19l4-12 5 12z"/><path d="M3.3 13.6l1.6.6M14.3 13.6l1.6.6"/>',
    6: '<path d="M3 20L12 4l9 16z"/><path d="M12 4v16" stroke-dasharray="2 2"/><path d="M7.5 12h9"/>',
    7: '<path d="M7 5h14l-4 14H3z"/><path d="M7 5l10 14M21 5L3 19" stroke-dasharray="2 2"/>'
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
  var CSHORT = { prep: 'Prep', accel: 'Accel', honors: 'Honors' };
  /* 2026-12-14 unit covers (Colleen's geometry-unit-covers-batch-01): decorative, so alt is empty; the tile text names the unit */
  var COVER = { 1: 'tools-of-geometry', 2: 'proofs-and-reasoning', 3: 'parallel-perpendicular-lines', 4: 'transformations', 5: 'congruent-triangles', 6: 'triangle-relationships', 7: 'quadrilaterals' };
  function ucover(n, big) { var nm = typeof n === 'string' ? n : COVER[n]; return nm ? (big ? '<div class="ubanner"><img src="img/covers/' + nm + '.webp" alt="" width="1536" height="1024"></div>' : '<img class="ucov" src="img/covers/' + nm + '.webp" alt="" loading="lazy" width="120" height="80">') : ''; }
  function classesOf(id) { return Object.keys(COURSES).filter(function (k) { return COURSES[k].units.some(function (u) { return u.les.indexOf(id) >= 0; }); }); }
  function ctags(id) {      // 2026-12-14 Colleen: tags show which LTHS classes have this lesson in Semester 1
    if (!on2('myclass')) return '';
    var ks = classesOf(id), all = Object.keys(COURSES);
    if (!ks.length) return '<span class="ctag ctag-no" title="Not in any Semester 1 class">Not in Semester 1</span>';
    if (ks.length === all.length) return '<span class="ctag" title="In Geometry Prep, Accel, and Honors">All classes</span>';
    return '<span class="ctag' + (store.course && ks.indexOf(store.course) >= 0 ? ' ctag-me' : '') + '" title="In ' + ks.map(function (k) { return COURSES[k].name; }).join(' and ') + '">' + ks.map(function (k) { return CSHORT[k]; }).join(' · ') + (ks.length === 1 ? ' only' : '') + '</span>';
  }
  function uClasses(n) { var ks = {}; U(n).lessons.forEach(function (L) { classesOf(L.id).forEach(function (k) { ks[k] = 1; }); }); return Object.keys(ks); }
  function lessonShown(id) { var AF = window.ASLF; return !!LESS[id] && uOpen(LESS[id].u) && !(AF && AF.hit && !(AF.teacher && !AF.preview) && AF.hit('#/l/' + id)); }
  function cunit(k) { var c = course(); if (!c) return null; for (var i = 0; i < c.units.length; i++) if (c.units[i].k === k) return c.units[i]; return null; }
  function cles(cu) { return cu.les.filter(lessonShown); }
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
  if (window.KEXPL) KEXPL.read = function (h) { return plain(h); };      // shared step player reads with this site's math words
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
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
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
    var games = [['vault', '🔐', 'Angle Vault'], ['tug', '🪢', 'Angle Pair Tug-of-War'], ['shortcut', '⚖️', 'Shortcut Showdown'], ['reason', '🧱', 'Reason Builder'], ['land', '🎯', 'Land the Shape'], ['doctor', '🩺', 'Proof Doctor'], ['sticks', '🪵', 'Stick Gamble'], ['mquad', '🕵️', 'Mystery Quadrilateral'], ['climb', '🧗', 'Coordinate Climb']];
    var solo = (gOff ? [] : games.map(function (g) { return T('#/solo/' + g[0], g[1], g[2], 'Solo game'); }).concat(window.GEOCROOK && on('games.crook') ? [T('#/crook', '🚪', 'Crook Crossing', 'Puzzle: set the angles so the path reaches the door')] : []))
      .concat(summitOn() ? [T('#/summit', '⛰️', 'Summit or Sea Floor', 'Solve for coordinates to climb or dive')] : [], arcadeTiles('').map(function (t) { return T(t.href, t.icon || '🕹️', t.name, t.sub); }));
    var labs = Object.keys(GEO.labs || {}).length && on('labs'), proof = GEO.labs && GEO.labs.proof && uOpen(GEO.labs.proof.u), steps = stepsFor().length > 0;
    function clean(list) { return list.filter(Boolean); }
    var tree = { q: 'What are you getting ready for?', opts: [
      on('final') || on('pfinal') ? { key: 'final', icon: '🎓', label: 'The Semester 1 final', sub: 'Mixed questions from the units on your final', next: { q: 'How do you want to study for the final?', opts: [
        on('ready') ? { key: 'ready', href: '#/ready', icon: '📋', label: 'Show me what I still need to study', sub: 'Every lesson gets a color, then a day-by-day plan to your final' } : null,
        { key: 'learn', icon: '📖', label: 'Go over what I need to know', sub: 'Vocabulary, theorems, and worked steps', title: 'Go over what you need to know', items: clean([
          on('sheet') ? T('#/sheet', '📄', 'Formula and Theorem Sheet', 'Every formula and theorem on one page, ready to print') : null,
          on('cards') ? T('#/cards', '🃏', 'Flashcards', 'Vocabulary, theorems, and postulates') : null,
          on('vocab') ? T('#/vocab', '📚', 'Vocabulary and Theorems', 'Look up any word or theorem') : null,
          on('word') && GEO.words ? T('#/word', '🏙️', 'Real-World Word Problems', GEO.words.count + ' problems with pictures, diagrams, and hints') : null,
          steps ? T('#/steps', '🪜', 'Step-by-Step Solving', 'Watch a solution, then choose each step yourself') : null,
          proof ? T('#/lab/proof', '🧩', 'Proof Builder', 'Drag statements and reasons into two-column proofs') : null,
          fmOn() ? T('#/formulas', '🎬', 'Watch the Formula', 'Step-by-step animations: plug in, solve, and check') : null,
          studioOn() ? T('#/studio', '🧠', 'Proof Studio', 'Six short stations: logic, diagrams, reasons, shortcuts, proofs, and mistakes') : null,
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
        on('sheet') ? T('#/sheet', '📄', 'Formula and Theorem Sheet', 'Print it for review day, or project it') : null,
        T('teachers.html', '📄', 'Teacher guide', 'One page: what is on this site') ]) }
    ] };
    page(KPATH.render({ base: '#/go', all: '#/all', key: 'geometry', path: path || [], tree: tree, top: nextCard() }) +
      '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>');
  }
  /* ================= MY CLASS (2026-12-14) ================= */
  function cOf(id) { var c = course(); if (!c) return null; for (var i = 0; i < c.units.length; i++) if (c.units[i].les.indexOf(id) >= 0) return c.units[i]; return null; }
  function myClassPage() {
    var h = back('#/', 'Home') + '<div class="card"><h2>🏫 My Class</h2><p class="lead">Pick your Geometry class. Then the units, the Final Review, and Am I Ready? use your class\'s own units, in your class\'s order.</p><div class="ways">' +
      Object.keys(COURSES).map(function (k) { return '<button type="button" class="way" data-c="' + k + '"><span class="wi">' + I('book') + '</span><span><b>' + esc(COURSES[k].name) + (store.course === k ? ' ✓' : '') + '</b><small>' + COURSES[k].units.length + ' units: ' + COURSES[k].units.map(function (u) { return u.k; }).join(', ') + '</small></span></button>'; }).join('') +
      '<button type="button" class="way" data-c=""><span class="wi">' + I('book') + '</span><span><b>Another class' + (store.course === 'other' ? ' ✓' : '') + '</b><small>Use this site\'s own units (1 to 7)</small></span></button></div>' +
      '<p class="mute" style="margin-top:12px">Your choice is saved in this browser only.</p></div>';
    page(h, 'My Class');
    app.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { store.course = b.getAttribute('data-c') || 'other'; save(); location.hash = '#/'; }; });
  }
  function cunitPage(k) {
    var c = course(), cu = cunit(k); if (!c || !cu) return homeAll();
    var ids = cles(cu), n = ids.length ? LESS[ids[0]].u : 1, rd = ids.filter(function (id) { return store.read[id]; }).length, best = store.best['c' + store.course + cu.k];
    var h = back('#/', 'Home') + ucover(cu.cov || n, 1) + '<div class="card" style="--uc:' + uc(n) + '"><div class="un" style="color:' + uc(n) + '">' + esc(c.name) + '</div><h2>Unit ' + esc(cu.k) + ': ' + esc(cu.name) + '</h2><p class="mute">' + rd + ' of ' + ids.length + ' lessons read</p>' +
      (ids.length ? '<ul class="list" style="--uc:' + uc(n) + '">' + ids.map(function (id) { var x = LESS[id].L; return '<li class="litem"><span class="lnum">' + id + '</span><span class="lname"><a href="#/l/' + id + '">' + esc(x.h) + '</a></span>' + badge(tstat(id)) +
        '<span class="row"><a class="k-btn k-secondary" href="#/l/' + id + '">Lesson</a><a class="k-btn k-secondary" href="#/p/' + id + '">Practice</a></span></li>'; }).join('') + '</ul>' : '<p>Your teacher hasn\'t opened these lessons yet.</p>') + '</div>' +
      (ids.length ? '<div class="k-next"><p class="k-why">Mixed Practice shows a hint and the steps after every question. The Practice Test saves your answers for the end.</p><div class="row">' + btn('#/cp/' + cu.k, 'Mixed Practice', 'primary') + btn('#/ct/' + cu.k, 'Unit ' + esc(cu.k) + ' Practice Test', 'secondary') + '</div>' + (best != null ? '<p class="mute">Practice Test best: ' + best + '%</p>' : '') + '</div>' : '');
    page(h, 'Unit ' + cu.k);
  }
  function cunitRun(k, test) {
    var cu = cunit(k); if (!cu) return homeAll();
    runQuiz({ id: (test ? 'ct' : 'cp') + store.course + cu.k, title: test ? 'Unit ' + cu.k + ' Practice Test' : 'Unit ' + cu.k + ' Mixed Practice', sub: cu.name, items: spreadIds(cles(cu), test ? 20 : 12), back: ['#/c/' + cu.k, 'Unit ' + cu.k], test: test, kind: test ? 'test' : 'mixed', bestKey: test ? 'c' + store.course + cu.k : null });
  }
  function firstAsk() {      // 2026-12-14 Colleen: ask the class on the first visit
    if (!on2('myclass') || store.course) return '';
    return '<section class="card myc" aria-labelledby="mych"><h2 id="mych" style="font-size:1.2rem;margin:0 0 4px">🏫 Which Geometry class are you in?</h2><p class="mute" style="margin:0 0 10px">Your units, in your class\'s order, and a final review that matches. You can change it any time.</p><div class="row">' +
      Object.keys(COURSES).map(function (k) { return '<button type="button" class="k-btn k-secondary" data-fc="' + k + '">' + esc(COURSES[k].name) + '</button>'; }).join('') +
      '<button type="button" class="k-btn k-tertiary" data-fc="other">Another class</button></div></section>';
  }
  function classBlock() {
    if (!on2('myclass')) return '';
    var c = course();
    if (!c && store.course === 'other') return '<p class="mute sec">Using this site\'s own units. <a href="#/myclass">Pick my Geometry class</a></p>';
    if (!c) return '';      // first visit: the question is at the top of the home page (firstAsk)
    return '<div class="label sec">' + esc(c.name) + ' units <a class="k-btn k-tertiary" href="#/myclass" style="font-size:.85rem">Change my class</a></div><div class="units">' + c.units.map(function (cu) {
      var ids = cles(cu), n = ids.length ? LESS[ids[0]].u : 1, rd = ids.filter(function (id) { return store.read[id]; }).length;
      if (!ids.length) return '';
      return '<a class="utile" style="--uc:' + uc(n) + '" href="#/c/' + cu.k + '">' + (ucover(cu.cov || n) || '<span class="bigic">' + uicon(n, 34) + '</span>') + '<div><div class="un">Unit ' + esc(cu.k) + '</div><h3>' + esc(cu.name) + '</h3><p>' + ids.map(function (id) { return esc(LESS[id].L.h); }).join(' · ') + '</p>' +
        '<span class="k-status ' + (rd === ids.length ? 'k-done' : rd ? 'k-going' : 'k-new') + '">' + rd + ' of ' + ids.length + ' lessons read</span></div></a>';
    }).join('') + '</div>';
  }
  function homeAll() {
    var h = (window.KPATH ? '<div class="k-bar"><a class="k-btn k-tertiary" href="#/go">🧭 Not sure where to start? Help me choose</a></div>' : '') + firstAsk() + nextCard();
    if (!window.ASLF || window.ASLF.show('final')) h += '<section class="card final">' + fpic('final-review' + (course() && /^(prep|accel|honors)$/.test(store.course) ? '-' + store.course : ''), 'fbig') + '<div class="ntxt"><b>Semester 1 Final Review</b><span class="where">Mixed questions from the units on your final, with hints and step-by-step answers.</span></div>' + btn('#/final', 'Start Final Review', 'secondary') + '</section>';
    h += KG.home();
    var nm = missKeys().length;
    h += '<div class="label sec">Recommended Review</div><div class="ways">' +
      (on2('ready') ? way('#/ready', 'test', 'Am I Ready?', 'Every lesson gets a color, then a day-by-day plan to your final') : '') +
      (on2('sheet') ? way('#/sheet', 'book', 'Formula and Theorem Sheet', 'Every formula and theorem on one page') : '') +
      (on2('word') && GEO.words ? way('#/word', 'lab', 'Real-World Word Problems', 'Everyday pictures with a diagram, a hint, and the full explanation') : '') +
      way('#/daily', 'review', 'Daily 10', dailyDone() ? 'Done today ✓ · do another round any time' : '10 questions picked for you, about 5 minutes') +
      way('#/missed', 'review', 'Practice Missed Questions' + (nm ? ' (' + nm + ')' : ''), nm ? 'Get each one right twice to clear it' : 'Questions you miss will wait here') + '</div>';
    h += classBlock();
    h += '<div class="label sec">' + (course() ? 'Every unit on this site' : 'Units') + '</div><div class="units">' + ALLU.map(function (n) {
      var u = UNITS[n], L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length, best = store.best['t' + n];
      if (!ready(n)) return '<div class="utile" style="--uc:' + uc(n) + ';opacity:.6"><span class="bigic">' + uicon(n, 34) + '</span><div><div class="un">Unit ' + n + '</div><h3>' + u.name + '</h3><p>Coming soon.</p></div></div>';
      return '<a class="utile" style="--uc:' + uc(n) + '" href="#/u/' + n + '">' + (ucover(n) || '<span class="bigic">' + uicon(n, 34) + '</span>') + '<div><div class="un">Unit ' + n + (on2('myclass') ? ' · ' + (uClasses(n).length ? (uClasses(n).length === 3 ? 'All classes' : uClasses(n).map(function (k) { return CSHORT[k]; }).join(' · ')) : 'Not on the Semester 1 final') : '') + '</div><h3>' + u.name + '</h3><p>' + u.blurb + '</p>' +
        '<span class="k-status ' + (rd === L.length && L.length ? 'k-done' : rd ? 'k-going' : 'k-new') + '">' + rd + ' of ' + L.length + ' lessons read</span>' + (best != null ? ' <span class="k-status k-done">Test best: ' + best + '%</span>' : '') + '</div></a>';
    }).join('') + '</div>';
    /* 2026-12-11 Colleen: a note for teachers pointing to the Figure Maker (teacher tool for test and worksheet figures) */
    h += '<section class="card tnote" aria-label="For teachers"><div class="tn-ic" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M6 40L20 10l22 30z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M14 40a8 8 0 0 0-3-6" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="10" r="3.5" fill="currentColor"/><circle cx="6" cy="40" r="3.5" fill="currentColor"/><circle cx="42" cy="40" r="3.5" fill="currentColor"/></svg></div>' +
      '<div class="ntxt"><div class="label">For teachers</div><b class="tn-h">Make your own test and worksheet figures</b>' +
      '<p>The <b>Geometry Figure Maker</b> draws clean figures for quizzes, tests, worksheets, and slides: triangles with tick marks, parallel lines and transversals, angles, circles, coordinate planes, 3D solids, and more. Pick your unit and it shows only the tools that unit needs, or start from a ready-made figure.</p>' +
      '<p class="tn-how">Click <b>Copy picture</b> and paste it straight into Google Docs, Canvas, or Word, or download a see-through PNG. Free, no sign-in, and your figures stay in your browser.</p></div>' +
      '<a class="k-btn k-primary" href="/geometry/maker" target="_blank" rel="noopener">Try the Figure Maker</a></section>';
    h += '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>';
    page(h);
    app.querySelectorAll('[data-fc]').forEach(function (b) { b.onclick = function () { store.course = b.getAttribute('data-fc'); save(); homeAll(); var t = app.querySelector('.label.sec'); if (window.KIT && KIT.announce) KIT.announce(store.course === 'other' ? 'Showing every unit' : 'Showing ' + COURSES[store.course].name + ' units'); }; });
  }
  /* 2026-12-14 Colleen's picture set (geometry-site-visual-web-ready-01): a picture for each lesson and for the main study tools. Decorative (alt=""). */
  var FPIC = { '#/ready': 'progress', '#/sheet': 'formula-sheet', '#/word': 'real-world-problems', '#/daily': 'daily-practice', '#/missed': 'missed-questions', '#/cards': 'flashcards', '#/labs': 'interactive-labs', '#/steps': 'step-by-step', '#/final': 'final-review', '#/crook': 'crook-crossing', '#/studio': 'proof-studio', '#/formulas': 'proof-studio' };
  /* 2026-12-15 Colleen's activity art: a picture for every lab (img/labs) and game (img/games) */
  var LABPIC = { segadd: 'segment-addition', middist: 'midpoint-distance', perimarea: 'perimeter-area', anglemaker: 'angle-maker', transversal: 'parallel-lines', areparallel: 'are-they-parallel', slope: 'slope-lab', lineeq: 'line-equation', translate: 'slide-it', mirror: 'mirror-line', rotate: 'spin-point', transform: 'transformation-machine', dilate: 'dilation', trisum: 'triangle-angle', congruence: 'congruence-tester', isosceles: 'isosceles-triangle', bisectors: 'bisector-theorems', centers: 'triangle-centers', midsegment: 'midsegment', inequality: 'triangle-inequality', hinge: 'hinge-theorem', quad: 'quadrilateral-lab', crooklab: 'crook-lab', overlap: 'overlap-triangle', polygon: 'polygon-angles', provepar: 'prove-parallelogram', quadsort: 'quad-family-sorter' };
  var GAMEPIC = { '#/summit': 'summit-or-sea-floor', '#/arcade/drag': 'arcade-race' };
  function artFor(href) { var k = href.replace('#/lab/', ''); return GAMEPIC[href] ? 'games/' + GAMEPIC[href] : href !== k && LABPIC[k] ? 'labs/' + LABPIC[k] : ''; }
  function fpic(key, cls) { return '<img class="' + (cls || 'fpic') + '" src="img/features/' + key + '.webp" alt="" loading="lazy" width="96" height="64">'; }
  function lpic(id, big) { return LESS[id] ? '<img class="' + (big ? 'lban' : 'lthumb') + '" src="img/lessons/' + String(id).replace('.', '-') + '.webp" alt="" loading="lazy" width="' + (big ? 240 : 72) + '" height="' + (big ? 160 : 48) + '">' : ''; }
  function way(href, icon, b, small) { var ak = artFor(href), fk = ak || FPIC[href] || (icon === 'game' ? 'games' : ''); return '<a class="way' + (fk ? ' wpic' : '') + '" href="' + href + '">' + (ak ? '<img class="fpic" src="img/' + ak + '.webp" alt="" loading="lazy" width="96" height="64">' : fk ? fpic(fk) : '<span class="wi">' + I(icon) + '</span>') + '<span><b>' + b + '</b><small>' + small + '</small></span></a>'; }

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
          return '<li class="litem">' + lpic(x.id) + '<span class="lnum">' + x.id + '</span><span class="lname"><a href="#/l/' + x.id + '">' + esc(x.h) + '</a> ' + ctags(x.id) + '</span>' + badge(st) +
            '<span class="row"><a class="k-btn k-secondary" href="#/l/' + x.id + '">Lesson</a><a class="k-btn k-secondary" href="#/p/' + x.id + '">Practice</a></span></li>';
        }).join('') + '</ul>' },
      { key: 'practice', note: prac + ' of ' + L.length + ' lessons practiced', done: prac >= L.length,
        items: [{ href: '#/p/' + n, icon: I('practice'), name: 'Mixed Practice', sub: '12 questions from the whole unit' },
          { href: '#/cards/' + n, icon: I('cards'), name: 'Flashcards', sub: U(n).cards.length + ' cards for Unit ' + n }].concat(kitOn('present', 'KPRES') ? [{ href: '#/present/' + n, icon: '🖥️', name: 'Present the cards', sub: 'For class: one big card at a time on the board' }] : []).concat([
          { href: '#/missed/' + n, icon: I('review'), name: 'Practice Missed Questions', sub: nm ? nm + ' waiting from this unit' : 'None waiting right now' }].concat(summitOn() && (n === 1 || n === 4) ? [{ href: '#/summit', icon: I('game'), name: 'Summit or Sea Floor (game)', sub: n === 1 ? 'Midpoints lead you up the mountain' : 'Transformations lead you up the mountain' }] : []).concat(stepsFor(n).map(function (id) { var k = GEO.steps[id]; return { href: '#/steps/' + id, icon: I('example'), name: 'Step by Step: ' + esc(k.name), sub: k.blurb }; }))),
        html: U(n).traps.length ? '<details class="more sec"><summary>Common mistakes in this unit (' + U(n).traps.length + ')</summary>' + U(n).traps.map(function (t) { return '<div class="trap"><b>' + t[0] + '</b>' + t[1] + ' ' + spk(t[0] + '. ' + t[1]) + '</div>'; }).join('') + '</details>' : '' },
      { key: 'quiz', done: best != null, items: [{ href: '#/test/' + n, icon: fpic('practice-test', 'fhub'), name: 'Unit ' + n + ' Practice Test', sub: '20 questions. See your answers at the end.', best: best }] },
      { key: 'games', items: arcadeTiles('/' + n) }      // 2026-12-11 shared Arcade (kit/arcade.js)
    ] };
    if (labs.length > 6) hub.simCap = 4;
    if (sec && !KHUB.has(hub, sec)) sec = '';
    var h = back(sec ? '#/u/' + n : '#/', sec ? 'Unit ' + n : 'All Units') + (sec ? '' : ucover(n, 1)) + '<div class="uhead" style="--uc:' + uc(n) + '"><span class="bigic">' + uicon(n, sec ? 28 : 40) + '</span><div><div class="label" style="margin:0">Unit ' + n + '</div><h2>' + u.name + '</h2></div></div>';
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
    var n = x.u, L = x.L, list = U(n).lessons, i = x.i, nextL = list[i + 1], cuL = cOf(id);
    if (cuL) { list = cles(cuL).map(function (q) { return LESS[q].L; }); i = Math.max(0, cles(cuL).indexOf(id)); nextL = list[i + 1]; }      // My Class order
    spot.save({ href: '#/l/' + id, label: 'Lesson ' + id + ': ' + L.h, where: 'Unit ' + n + ' · ' + UNITS[n].name + ' · Lesson ' + (i + 1) + ' of ' + list.length, u: n });
    var cu0 = cOf(id), h = '<div class="k-bar"><a class="k-btn k-tertiary" href="' + (cu0 ? '#/c/' + cu0.k : '#/u/' + n) + '">← Return to Unit</a><span class="k-name">Unit ' + (cu0 ? cu0.k : n) + ' · <b>' + esc(cu0 ? cu0.name : UNITS[n].name) + '</b></span><span class="k-prog">Lesson ' + (i + 1) + ' of ' + list.length + '</span></div>' +
      '<article class="lesson" style="--uc:' + uc(n) + '">' + lpic(id, 1) + '<div class="label">Lesson ' + id + ' ' + ctags(id) + '</div><h2>' + L.h + '</h2>' +
      (course() && classesOf(id).indexOf(store.course) < 0 ? '<div class="tip notfinal"><b>Not on your ' + esc(course().name) + ' Semester 1 final.</b> ' + (classesOf(id).length ? 'This lesson is in ' + classesOf(id).map(function (k) { return COURSES[k].name; }).join(' and ') + '. ' : 'No Geometry class covers this in Semester 1. ') + 'You can still study it. <a href="#/">Back to my units</a></div>' : '') +
      '<div class="goal">' + L.goal + '</div><div class="spkrow">' + spk(L.h + '. ' + L.goal + '. ' + L.b.map(function (b) { return typeof b === 'object' ? b.t : b; }).join('. '), 'Read Aloud') + '</div>';
    if (L.f) h += '<div style="margin:0 0 16px">' + fig(L.f) + '</div>';
    h += '<div class="card"><ul class="bul">' + L.b.map(function (b) {
      if (typeof b === 'object') return '<li class="wf"><div class="bt">' + b.t + '</div>' + (b.f ? gaBox(id, b.f, 0, pairOf(b.t), b.t) || '<div class="figbox">' + fig(b.f) + '</div>' : '') + '</li>';
      return '<li>' + b + '</li>';
    }).join('') + '</ul></div>';
    if (L.tips && L.tips.length) h += L.tips.map(function (t) { return '<div class="tip"><b>Tip:</b> ' + t + '</div>'; }).join('');
    var WT = GEO.watch && GEO.watch.has(id) && on2('anim'); if (WT) h += GEO.watch.html(id);      // 2026-12-15 picture steps (watch.js)
    var FM = formulasFor(id); if (FM.length) h += '<section class="card" aria-label="Watch the formula"><h3 style="margin:0 0 4px">🎬 Watch the Formula</h3>' + FM.map(function (d) { return KFORM.html(d); }).join('') + '</section>';      // 2026-12-15 formula animations (formulas.js)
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
        (e.f ? gaBox(id, e.f, 0, pairOf(e.q), e.q) || '<div class="figbox">' + fig(e.f) + '</div>' : (ANIM_TX[id] && gaBox(id, { tx: id, a: e.a }, 0, '', e.q)) || '') + '<div style="flex:1 1 260px"><div class="exq">' + e.q + '</div>' + spk(e.q + '. ' + e.steps.join('. ') + '. Answer: ' + e.a, 'Read Aloud') +
        (window.KEXPL ? KEXPL.html({ steps: e.steps, answer: e.a, title: 'Show the Steps' }) + '</div></div></div>' :      // 2026-12-12 shared animated steps (kit/explain.js)
        '<ol class="steps">' + e.steps.map(function (s, k) { return '<li' + (k ? ' hidden' : ' hidden') + '>' + s + '</li>'; }).join('') + '</ol><div class="answer" hidden>Answer: ' + e.a + '</div>' +
        '<div class="row" style="margin-top:8px"><button class="k-btn k-secondary" type="button" data-step>Show Step 1</button><button class="k-btn k-tertiary" type="button" data-all>Show All Steps</button></div></div></div></div>');
    });
    stepsFor(n).filter(function (k) { return GEO.steps[k].lesson === id || GEO.stepsLesson[id] === k; }).forEach(function (k) { h += '<div class="sec">' + way('#/steps/' + k, 'example', 'Step by step: ' + GEO.steps[k].name, 'Watch a worked solution, then choose each step yourself') + '</div>'; });
    if (GEO.words && on2('word') && GEO.words.forLesson(id)) { var wn = GEO.words.forLesson(id); h += '<div class="sec">' + way('#/word/' + id, 'lab', 'Real-world word problem' + (wn > 1 ? 's' : '') + ' (' + wn + ')', 'Everyday pictures with a diagram, a hint, and the full explanation') + '</div>'; }
    Object.keys(GEO.labs || {}).filter(function (k) { var L = GEO.labs[k]; return ready(n) && uOpen(L.u) && (L.lesson === id || (L.also || []).indexOf(id) >= 0); }).forEach(function (k) { h += '<div class="sec">' + way('#/lab/' + k, 'lab', 'Try it: ' + GEO.labs[k].name, GEO.labs[k].blurb) + '</div>'; });
    h += '<div class="row" style="margin:24px 0 0"><a class="k-btn k-tertiary" href="../whenwill/#/geometry/' + id + '" target="_blank" rel="noopener" title="Opens in a new tab, so you keep your place">🤔 When will I ever need this? Real-life uses ↗</a></div>';      // 2026-12-14 asl.cool/whenwill (Colleen asked for the links)
    h += '<div class="k-next sec"><p class="k-why">Ready? Practice ' + id + ' with hints and step-by-step answers.</p><div class="row"><a class="k-btn k-primary" href="#/p/' + id + '" data-read>' + I('practice') + ' Practice This Lesson</a>' +
      (nextL ? '<a class="k-btn k-secondary" href="#/l/' + nextL.id + '" data-read>Next Lesson: ' + esc(nextL.h) + '</a>' : '<a class="k-btn k-secondary" href="' + (cuL ? '#/ct/' + cuL.k : '#/test/' + n) + '" data-read>Unit ' + (cuL ? cuL.k : n) + ' Practice Test</a>') +
      '<a class="k-btn k-tertiary" href="#/u/' + n + '" data-read>Return to Unit</a></div></div></article>';
    page(h, 'Lesson ' + id); gaInit(); if (WT) GEO.watch.init(app); if (FM.length) KFORM.wire(app); if (window.KEXPL) KEXPL.wire(app);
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
      if (!b1 || !b2) return;      // the shared step player (kit/explain.js) runs these examples now
      function upd() { if (k >= steps.length) { ans.hidden = false; b1.hidden = true; b2.hidden = true; } else b1.textContent = 'Show Step ' + (k + 1) + ' of ' + steps.length; }
      b1.onclick = function () { if (k < steps.length) { steps[k].hidden = false; k++; } upd(); if (window.KIT) KIT.announce(steps[k - 1].textContent); };
      b2.onclick = function () { steps.forEach(function (s) { s.hidden = false; }); k = steps.length; upd(); };
      upd();
    });
    // reading to the end counts as reading the lesson
    var end = app.querySelector('.k-next.sec');
    if (end && 'IntersectionObserver' in window) { var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { store.read[id] = 1; save(); ob.disconnect(); } }); ob.observe(end); }
  }

  /* 2026-12-15 Scratch Paper "Show Me How to Start": the blank setup for the question on screen (start.js) */
  var curQ = null;
  window.KSCRATCH_START = function () { return curQ && GEO.start ? GEO.start(curQ) : null; };

  /* ================= QUIZ RUNNER ================= */
  // o: { id, title, sub, items, back:[href,label], test, u, kind }
  /* 2026-12-12 mistake replays (kit/mistake.js, same as Algebra 2): "Put x back in" for find questions, "Where your answer lands" for points.
     When the moving picture (.ga-wrap) already plays, the rows fold into a closed box under it and points are skipped: one picture at a time. */
  function gmistH(it, pick, rt, anim) {
    if (!window.KMIST || !pick) return '';
    var h = KMIST.parts(it.q, it.sol, rt, pick);
    if (!h && !anim) { var why = (it.ch.filter(function (c) { return c.t === pick; })[0] || {}).why || ''; h = KMIST.points(it.f, rt, pick, /swap|switch|x and y/i.test(why) ? 'A point is (x, y): across first, then up or down.' : ''); }
    if (h && anim) h = /kmx-pt/.test(h) ? '' : '<details class="kxd kmx-fold"><summary>🧩 Which piece is your number?</summary>' + h.replace(/<div class="kmx-bar"[\s\S]*?<\/div><div class="kmx-whole"[^>]*>[^<]*<\/div>/, '') + '</details>';
    return h;
  }
  function gmist(fbEl, it, pick, rt) {
    var fbx = fbEl.querySelector('.k-fb'); if (!fbx) return;
    var anim = fbx.querySelector('.ga-wrap'), h = gmistH(it, pick, rt, !!anim); if (!h) return;
    var d = document.createElement('div'); d.innerHTML = h;
    if (anim) anim.parentNode.insertBefore(d, anim.nextSibling); else fbx.insertBefore(d, fbx.querySelector('.kx, details'));
  }
  /* ===== 2026-12-14 Colleen: "What is it asking?" Highlights the points named in the question (m∠AHR, segment AB, △ABC) on the
     figure, one at a time and in order, so students see WHERE the angle, segment, or triangle is before solving. Uses the point positions
     fig.js stores on each figure (data-pts). Teacher Portal switch 'clarify'. ===== */
  var CLR = ['#ffe066', '#ff8fb1', '#6ee7f2'];
  function figPts(svg) { var o = {}; String(svg.getAttribute('data-pts') || '').split(';').forEach(function (x) { var m = x.match(/^(.+):(-?[\d.]+),(-?[\d.]+)$/); if (m) o[m[1]] = [+m[2], +m[3]]; }); return o; }
  function splitNames(str, P) { var out = [], i = 0; while (i < str.length) { var best = null; for (var k in P) if (str.substr(i, k.length) === k && (!best || k.length > best.length)) best = k; if (!best) return null; out.push(best); i += best.length; } return out; }
  function clarTargets(html, P) {
    var t = String(html).replace(/<span class="ov">([^<]+)<\/span>/g, '\u27e8$1\u27e9').replace(/<[^>]+>/g, ' ').replace(/[\u2060\u200b]/g, ''), out = [], seen = {};
    function add(kind, str) { var ns = splitNames(str, P); if (!ns || seen[kind + str]) return; if ((kind === 'ang' && ns.length !== 3 && ns.length !== 1) || (kind === 'seg' && ns.length !== 2) || (kind === 'tri' && ns.length !== 3)) return; seen[kind + str] = 1; out.push({ k: kind, n: ns, s: str }); }
    var m, re = /(\u2220|\u25b3)\s*([A-Z][A-Z0-9\u2032']*)/g;
    while ((m = re.exec(t))) add(m[1] === '\u2220' ? 'ang' : 'tri', m[2]);
    re = /\u27e8([A-Z][A-Z0-9\u2032']*)\u27e9/g; while ((m = re.exec(t))) add('seg', m[1]);
    return out.slice(0, 3);
  }
  function clarSay(g) {
    var n = g.n;
    if (g.k === 'ang' && n.length === 3) return '<b>∠' + esc(g.s) + '</b>: start at <b>' + n[0] + '</b>, go to <b>' + n[1] + '</b>, and end at <b>' + n[2] + '</b>. The middle letter, <b>' + n[1] + '</b>, is the vertex: the angle opens at ' + n[1] + ', between the sides ' + n[1] + n[0] + ' and ' + n[1] + n[2] + '.';
    if (g.k === 'ang') return '<b>∠' + esc(g.s) + '</b> is the angle with its vertex at <b>' + n[0] + '</b>.';
    if (g.k === 'seg') return '<b>' + esc(g.s) + '</b> is the segment that goes from <b>' + n[0] + '</b> to <b>' + n[1] + '</b>.';
    return '<b>△' + esc(g.s) + '</b> is the triangle with corners <b>' + n[0] + '</b>, <b>' + n[1] + '</b>, and <b>' + n[2] + '</b>.';
  }
  function clarDraw(svg, P, gs) {
    var old = svg.querySelector('.clar'); if (old) old.parentNode.removeChild(old);
    var d = 0, out = '';
    function ring(p, col) { out += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" fill="none" stroke="' + col + '" stroke-width="3.5" class="clr-in" style="animation-delay:' + d + 's"/>'; d += 0.35; }
    function line(a, b, col) { out += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + col + '" stroke-width="6" stroke-linecap="round" opacity=".8" class="clr-in" style="animation-delay:' + d + 's"/>'; }
    gs.forEach(function (g, gi) {
      var col = CLR[gi % CLR.length], p = g.n.map(function (k) { return P[k]; });
      if (g.k === 'ang' && p.length === 3) {
        ring(p[0], col); ring(p[1], col); ring(p[2], col);
        line(p[1], p[0], col); line(p[1], p[2], col);
        var a1 = Math.atan2(p[0][1] - p[1][1], p[0][0] - p[1][0]), a2 = Math.atan2(p[2][1] - p[1][1], p[2][0] - p[1][0]), r = 26, sw = a2 - a1;
        while (sw > Math.PI) sw -= 2 * Math.PI; while (sw < -Math.PI) sw += 2 * Math.PI;
        var e1 = [p[1][0] + r * Math.cos(a1), p[1][1] + r * Math.sin(a1)], e2 = [p[1][0] + r * Math.cos(a1 + sw), p[1][1] + r * Math.sin(a1 + sw)];
        out += '<path d="M' + e1[0].toFixed(1) + ' ' + e1[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 0 ' + (sw > 0 ? 1 : 0) + ' ' + e2[0].toFixed(1) + ' ' + e2[1].toFixed(1) + ' L' + p[1][0] + ' ' + p[1][1] + ' Z" fill="' + col + '" fill-opacity=".35" stroke="' + col + '" stroke-width="3" class="clr-in" style="animation-delay:' + d + 's"/>';
        d += 0.4;
      } else if (g.k === 'ang') { ring(p[0], col); }
      else if (g.k === 'seg') { ring(p[0], col); ring(p[1], col); line(p[0], p[1], col); d += 0.4; }
      else { ring(p[0], col); ring(p[1], col); ring(p[2], col); line(p[0], p[1], col); line(p[1], p[2], col); line(p[2], p[0], col); d += 0.4; }
    });
    var gEl = document.createElementNS('http://www.w3.org/2000/svg', 'g'); gEl.setAttribute('class', 'clar'); gEl.setAttribute('aria-hidden', 'true'); gEl.innerHTML = out;
    var first = svg.querySelector('circle'); svg.insertBefore(gEl, first || null);      // under the dots and labels, so the letters stay readable
  }
  function clarBtn(it) { return on2('clarify') && it.f && !it.f.nl ? '<button class="k-btn k-secondary" id="clarB" type="button">🔍 What is it asking?</button>' : ''; }
  function clarWire(it) {
    var b = document.getElementById('clarB'); if (!b) return;
    var svg = app.querySelector('.qfig svg.gfig'), P = svg ? figPts(svg) : {}, gs = svg ? clarTargets(it.q, P) : [];
    if (!gs.length) { b.parentNode.removeChild(b); return; }
    b.onclick = function () {
      clarDraw(svg, P, gs);
      var box = document.getElementById('clar') || (function () { var e = document.createElement('div'); e.id = 'clar'; var hEl = document.getElementById('hint'); hEl.parentNode.insertBefore(e, hEl); return e; })();
      box.innerHTML = '<div class="clarbox" role="status"><div class="label">What is it asking?</div>' + gs.map(function (g, i) { return '<p style="border-left:4px solid ' + CLR[i % CLR.length] + ';padding-left:8px">' + clarSay(g) + '</p>'; }).join('') + '<button type="button" class="k-btn k-tertiary" id="clarAgain">↻ Show me again</button></div>';
      symFix(box); if (box.scrollIntoView) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      document.getElementById('clarAgain').onclick = function () { clarDraw(svg, P, gs); };
    };
  }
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
      var it = Q[st.keys[st.i]]; it = Object.create(it); it.q = glue(it.q); curQ = it; var total;
      total = st.keys.length; var ch = shuffle(it.ch.map(function (c) { return { t: glue(c.t), o: c.t, ok: c.ok, why: c.why }; })), pick = -1, checked = false;
      var hasF = !!it.f;
      var h = '<div class="k-bar"><a class="k-btn k-tertiary" href="' + o.back[0] + '">← Save and Exit</a><span class="k-name">' + esc(o.sub || '') + ' · <b>' + esc(o.title) + '</b></span><span class="k-prog">Question ' + (st.i + 1) + ' of ' + total + '</span></div>' +
        '<div class="k-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + st.i + '" aria-label="Progress"><i style="width:' + (st.i / total * 100) + '%"></i></div>' +
        '<div class="qcard" style="--uc:' + uc(it.u) + '"><div class="qgrid' + (hasF ? ' hasfig' : '') + '">' + (hasF ? '<div class="qfig">' + fig(it.f) + '</div>' : '') +
        '<div class="qmain"><div class="label">Lesson ' + it.t + ' · ' + esc(lname(it.t)) + (it.lvl === 2 ? ' · Challenge' : '') + '</div><div class="k-q" id="qtext">' + it.q + '</div>' + qb(Q[st.keys[st.i]].q, 'Unit ' + it.u) +
        '<div class="spkrow">' + spk(it.q + '. ' + ch.map(function (c, i) { return 'ABCD'[i] + '. ' + c.t; }).join('. '), 'Read Aloud') + '</div>' +
        '<div role="group" aria-labelledby="qtext">' + ch.map(function (c, i) { return '<button class="k-opt" type="button" data-i="' + i + '" aria-pressed="false"><span class="k-l">' + 'ABCD'[i] + '</span><span>' + c.t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div>' +
        '<div id="hint"></div><div id="fb"></div></div></div>' +
        '<div class="k-actions">' + clarBtn(it) + (o.test ? '' : (it.h ? '<button class="k-btn k-secondary" id="hintB" type="button">Show Hint</button>' : '') + stepsBtn(it.t)) + '<span class="k-grow"></span>' +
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
      clarWire(it);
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
          var steps = !it.sol.length ? '' : window.KEXPL ? (c.ok ? '<details class="kxd"><summary>🎬 Watch It Worked Out</summary>' + KEXPL.html({ steps: it.sol, answer: right.t }) + '</details>' : KEXPL.html({ steps: it.sol, answer: right.t, mine: { t: c.t }, auto: true }))      // 2026-12-12 shared animated steps (kit/explain.js, same as Algebra 2): after a mistake they play by themselves
            : '<details' + (c.ok ? '' : ' open') + '><summary>Show the Steps</summary><ol class="steps">' + it.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol></details>';
          var fb;
          if (c.ok) fb = '<div class="k-fb k-ok"><p class="k-head">✓ Correct!</p><p class="k-line">' + c.why + '</p>' + spk(c.why, 'Read Aloud') + steps + '</div>';
          else fb = '<div class="k-fb k-no"><p class="k-head">✗ Not quite.</p><p class="k-line"><b>You picked ' + 'ABCD'[pick] + ': ' + c.t + '.</b> ' + c.why + '</p>' +
            '<p class="k-line"><b>The correct answer is ' + 'ABCD'[ch.indexOf(right)] + ': ' + right.t + '.</b> ' + right.why + '</p>' + spk('You picked ' + plain(c.t) + '. ' + plain(c.why) + '. The correct answer is ' + plain(right.t) + '. ' + plain(right.why), 'Read Aloud') + steps + '</div>';
          fbEl.innerHTML = fb; symFix(fbEl);
          if (window.KEXPL) { KEXPL.wire(fbEl); var dd = fbEl.querySelector('details.kxd'); if (dd) dd.addEventListener('toggle', function () { if (dd.open) { var b = dd.querySelector('[data-kxa="again"]'); if (b) b.click(); } }); }
          var gpair = pairOf(it.q + ' ' + right.t);
          var gf = it.f || (ANIM_TX[it.t] ? { tx: it.t, a: right.t } : null);      // text-only lessons (2.1, 2.2, 2.4) get a pretend figure for anim5.js
          if (animOn(it.t, gf, gpair, it.q)) {      // animated why (anim.js): plays right away after a miss; a button after a right answer
            var gw = document.createElement('div'), fbx = fbEl.querySelector('.k-fb');
            gw.className = 'ga-wrap'; fbx.insertBefore(gw, fbx.querySelector('.kx, details'));
            if (c.ok) { gw.innerHTML = '<button class="k-btn k-secondary" type="button">▶ Watch why</button>'; gw.firstChild.onclick = function () { GEO.anim.player(gw, gf, { title: '▶ Watch why', pair: gpair, q: it.q }); }; }
            else GEO.anim.player(gw, gf, { title: '▶ Watch why', pair: gpair, q: it.q });
          }
          if (!c.ok) gmist(fbEl, it, c.o, right.t);      // mistake replay (after the moving picture, so they never stack)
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
            '<p><b>You picked: ' + x.pick + '</b> ✗ ' + (mine ? mine.why : '') + '</p><p><b>Correct answer: ' + right.t + '</b> ' + right.why + '</p>' + gmistH(it, x.pick, right.t, false)) +
          (it.sol.length ? '<ol class="steps">' + it.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' : '') + '</details></li>';
      }).join('') + '</ul>';
      page(h, o.title + ' results');
      document.getElementById('again').onclick = function () { store.cur = null; save(); route(true); };
    }
  }
  function recommend(o, nWrong, total) {
    var u = o.u, low = nWrong / (total || 1) > 0.3;
    if (o.kind === 'check') return { href: '#/ready', label: 'See My Study Plan', why: 'Your lesson colors are updated. Your plan now starts with what you missed.' };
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
    runQuiz({ id: 'l' + arg, title: 'Practice ' + arg, sub: 'Unit ' + x.u, u: x.u, lesson: arg, items: lessonSet(arg, 10), back: [cOf(arg) ? '#/c/' + cOf(arg).k : '#/u/' + x.u, 'Return to Unit'], kind: 'lesson' });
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
    var avail = groups(), sel = selGroups().map(function (g) { return g.v; }), cc = course();
    if (!avail.length) { page(back('#/', 'All Units') + '<div class="card"><h2>Semester 1 Final Review</h2><p>Your teacher hasn\'t opened any units for this yet.</p></div>', 'Final Review'); return; }
    var h = back('#/', 'All Units') + '<div class="card"><h2>' + I('test') + ' Semester 1 Final Review</h2><p class="lead">Pick the units on your final. Questions are mixed evenly across every lesson in those units.</p>' +
      (cc ? '<p class="mute">Showing the units of <b>' + esc(cc.name) + '</b>. <a href="#/myclass">Change my class</a></p>' : '') +
      '<div class="label">Units on my final</div><div class="chk" id="uset">' + avail.map(function (g) { return '<label><input type="checkbox" value="' + esc(g.v) + '"' + (sel.indexOf(g.v) >= 0 ? ' checked' : '') + '> ' + esc(g.label) + '</label>'; }).join('') + '</div>' +
      '<div class="label sec" style="margin-top:24px">How many questions?</div><div class="chk" id="nset">' + [20, 30, 40].map(function (k) { return '<label><input type="radio" name="n" value="' + k + '"' + (k === 30 ? ' checked' : '') + '> ' + k + ' questions</label>'; }).join('') + '</div>' +
      '<div class="k-next" style="margin-top:24px"><p class="k-why">Final Review shows a hint and the full steps after every question. Practice Final saves the answers for the end, like the real test.</p><div class="row"><button class="k-btn k-primary" id="fr" type="button">Start Final Review</button><button class="k-btn k-secondary" id="pf" type="button">Take a Practice Final</button></div></div>' +
      (on2('ready') || on2('sheet') ? '<p style="margin-top:16px" class="row">' + (on2('ready') ? btn('#/ready', '📋 Am I Ready? (study plan)', 'secondary') : '') + (on2('sheet') ? btn('#/sheet', '📄 Formula and Theorem Sheet', 'secondary') : '') + '</p>' : '') +
      (store.best.final != null ? '<p class="mute">Practice Final best: ' + store.best.final + '%</p>' : '') +
      (kitOn('printtest', 'KPRINT') ? '<p style="margin-top:16px">' + btn('#/printtest', '🖨️ Print a practice test', 'secondary') + ' <span class="mute">Paper test with an answer key, new questions each time.</span></p>' : '') + '</div>';
    page(h, 'Final Review');
    function go(test) {
      var us = [].map.call(app.querySelectorAll('#uset input:checked'), function (i) { return i.value; });
      if (!us.length) { alert('Pick at least one unit.'); return; }
      setSel(us);
      var n = +app.querySelector('#nset input:checked').value;
      location.hash = '#/' + (test ? 'pfinal' : 'freview') + '/' + us.join('.') + '/' + n;
    }
    document.getElementById('fr').onclick = function () { go(false); };
    document.getElementById('pf').onclick = function () { go(true); };
  }
  function finalRun(test, us, n) {
    var gs = parseSel(us);
    runQuiz({ id: (test ? 'pf' : 'fr') + (store.course || '') + us + n, title: test ? 'Practice Final' : 'Final Review', sub: (course() ? course().name + ', ' : '') + 'Units ' + gs.map(function (g) { return g.v; }).join(', '), items: spreadIds(idsOf(gs), +n || 30), back: ['#/final', 'Final Review'], test: test, kind: test ? 'test' : 'final', bestKey: test ? 'final' : null });
  }

  /* ================= AM I READY? + STUDY PLAN (2026-12-12) =================
     Colleen approved: each lesson gets a color from this device's own answers, the student types the exam date,
     and a day-by-day plan puts the red lessons first. Nothing leaves the browser. The plan is rebuilt from the
     current colors every time the page opens, so finished lessons turn green and drop off by themselves. */
  function rstat(id) {
    var t = store.tq[id] || [], n = t.length, last = t.slice(-10), r = last.reduce(function (a, b) { return a + b; }, 0), p = n ? r / last.length : 0;
    if (n < 2) return { k: 'gray', cls: 'k-new', label: '○ Not checked yet', o: 1 };
    if (n < 4) return p === 1 ? { k: 'yel', cls: 'k-going', label: '◐ Looks good, check again', o: 2 } : { k: 'red', cls: 'k-more', label: '! Needs work', o: 0 };
    if (p >= 0.85) return { k: 'grn', cls: 'k-mastered', label: '★ Ready', o: 3 };
    if (p >= 0.7) return { k: 'yel', cls: 'k-going', label: '◐ Almost', o: 2 };
    return { k: 'red', cls: 'k-more', label: '! Needs work', o: 0 };
  }
  /* 2026-12-14: the final review works on GROUPS of lessons: this site's units, or the units of the class picked in My Class */
  function groups() {
    var c = course();
    if (c) return c.units.map(function (cu) { var ids = cles(cu); return { v: cu.k, label: 'Unit ' + cu.k + ': ' + cu.name, ids: ids, n: ids.length ? LESS[ids[0]].u : 1 }; }).filter(function (g) { return g.ids.length; });
    return ALLU.filter(ready).filter(uOpen).map(function (n) { return { v: String(n), label: 'Unit ' + n + ': ' + UNITS[n].name, ids: U(n).lessons.map(function (L) { return L.id; }).filter(lessonShown), n: n, site: 1 }; });
  }
  function selGroups() {
    var all = groups(), c = course(), want = c ? (store.finalC && store.finalC[store.course]) : (store.finalU || ALLU.filter(function (n) { return n <= 5; })).map(String);
    var out = want ? all.filter(function (g) { return want.indexOf(g.v) >= 0; }) : all;
    return out.length ? out : all;
  }
  function setSel(vals) { if (course()) { store.finalC = store.finalC || {}; store.finalC[store.course] = vals; } else store.finalU = vals.map(Number); save(); }
  function parseSel(us) { var want = String(us || '').indexOf('.') >= 0 || course() ? String(us || '').split('.') : String(us || '').split(''); var all = groups(), out = all.filter(function (g) { return want.indexOf(g.v) >= 0; }); return out.length ? out : selGroups(); }
  function idsOf(gs) { var ids = []; gs.forEach(function (g) { ids = ids.concat(g.ids); }); return ids; }
  function spreadIds(ids, n) {
    var pools = {}; ids.forEach(function (id) { pools[id] = shuffle(qOf(function (q) { return q.t === id; })); });
    var out = [], round = 0;
    while (out.length < n && round < 50) { shuffle(ids.slice()).forEach(function (id) { if (out.length < n && pools[id][round]) out.push(pools[id][round]); }); round++; }
    return shuffle(out);
  }
  function finalUnits() { var avail = ALLU.filter(ready).filter(uOpen), sel = (store.finalU || avail.filter(function (n) { return n <= 5; })).filter(function (n) { return avail.indexOf(n) >= 0; }); return sel.length ? sel : avail; }
  function dayDiff(a, b) { var A = new Date(a + 'T12:00:00'), B = new Date(b + 'T12:00:00'); return Math.round((B - A) / 864e5); }
  function niceDay(s) { var d = new Date(s + 'T12:00:00'); return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()] + ', ' + ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()] + ' ' + d.getDate(); }
  function addDays(s, k) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + k); return dstr(d); }
  function lessonTask(id) {
    var s = rstat(id), x = LESS[id];
    var what = s.k === 'red' ? 'Look over the lesson, then practice until it turns green' : s.k === 'gray' ? 'Practice it once to see where you are' : 'One more practice round to make it stick';
    return '<li class="rp-task"><span class="k-status ' + s.cls + '">' + s.label + '</span><span class="rp-name"><b>Lesson ' + id + ':</b> ' + esc(x.L.h) + '<small>' + what + '</small></span><span class="row">' +
      (s.k === 'red' ? '<a class="k-btn k-secondary" href="#/l/' + id + '">Lesson</a>' : '') + '<a class="k-btn k-primary" href="#/p/' + id + '">Practice</a></span></li>';
  }
  function readyPage() {
    var gsel = selGroups(), avail = groups(), selv = gsel.map(function (g) { return g.v; });
    if (!avail.length) { page(back('#/', 'Home') + '<div class="card"><h2>Am I Ready?</h2><p>Your teacher hasn\'t opened any units yet.</p></div>', 'Am I Ready?'); return; }
    var ids = idsOf(gsel);
    var cnt = { grn: 0, yel: 0, red: 0, gray: 0 }; ids.forEach(function (id) { cnt[rstat(id).k]++; });
    var todo = ids.filter(function (id) { return rstat(id).k !== 'grn'; }).sort(function (a, b) { return rstat(a).o - rstat(b).o || ORDER.indexOf(a) - ORDER.indexOf(b); });
    var gray = ids.filter(function (id) { return rstat(id).k === 'gray'; }), nm = missKeys().length, tdy = today(), ex = store.exam, left = ex ? dayDiff(tdy, ex) : null;
    var pct = ids.length ? Math.round(cnt.grn / ids.length * 100) : 0;
    var h = back('#/', 'Home') + '<div class="card rp"><h2>📋 Am I Ready?</h2><p class="lead">Every lesson on your final gets a color from your own answers on this device. Then you get a study plan, day by day, with the lessons you need most first.</p>' +
      (course() ? '<p class="mute">Showing the units of <b>' + esc(course().name) + '</b>. <a href="#/myclass">Change my class</a></p>' : '') +
      '<div class="label">Units on my final</div><div class="chk" id="ruset">' + avail.map(function (g) { return '<label><input type="checkbox" value="' + esc(g.v) + '"' + (selv.indexOf(g.v) >= 0 ? ' checked' : '') + '> ' + esc(g.label) + '</label>'; }).join('') + '</div>' +
      '<div class="rp-date"><label for="rdate"><b>My final is on</b></label> <input type="date" id="rdate" value="' + esc(ex || '') + '" min="' + tdy + '">' + (ex ? ' <button type="button" class="k-btn k-tertiary" id="rclear">Clear the date</button>' : '') +
      (left != null && left > 0 ? '<span class="rp-left">' + left + ' day' + (left === 1 ? '' : 's') + ' to go</span>' : '') + '</div>' +
      '<div class="rp-meter" role="img" aria-label="' + cnt.grn + ' ready, ' + cnt.yel + ' almost, ' + cnt.red + ' need work, ' + cnt.gray + ' not checked yet, out of ' + ids.length + ' lessons">' +
      [['grn', cnt.grn], ['yel', cnt.yel], ['red', cnt.red], ['gray', cnt.gray]].map(function (x) { return x[1] ? '<i class="rm-' + x[0] + '" style="flex:' + x[1] + '"></i>' : ''; }).join('') + '</div>' +
      '<p class="rp-key"><span class="k-status k-mastered">★ Ready: ' + cnt.grn + '</span> <span class="k-status k-going">◐ Almost: ' + cnt.yel + '</span> <span class="k-status k-more">! Needs work: ' + cnt.red + '</span> <span class="k-status k-new">○ Not checked: ' + cnt.gray + '</span></p>' +
      '<p class="mute">' + pct + '% of your lessons are ready. A lesson turns green when you get most of your last 10 questions right (at least 4 answered).</p></div>';
    // quick check for lessons with no answers yet
    if (gray.length) {
      var n10 = Math.min(10, gray.length);
      h += '<div class="k-next sec"><p class="k-why">Start here: ' + gray.length + ' lesson' + (gray.length > 1 ? 's have' : ' has') + ' no answers yet, so we can\'t tell how you\'re doing. The Quick Check asks 2 questions from each of ' + (n10 < gray.length ? 'the first ' + n10 : 'them') + ' (about ' + Math.max(2, Math.round(n10 * 2 * 0.6)) + ' minutes).</p><div class="row"><a class="k-btn k-primary" href="#/check/' + selv.join('.') + '">Take the Quick Check</a></div></div>';
    }
    // today + the plan
    function lastDay(label) {
      return '<ul class="rp-list">' + (nm ? '<li class="rp-task"><span class="k-status k-more">🔁 ' + nm + ' waiting</span><span class="rp-name"><b>Practice Missed Questions</b><small>Get each one right twice to clear it</small></span><span class="row"><a class="k-btn k-primary" href="#/missed">Practice</a></span></li>' : '') +
        '<li class="rp-task"><span class="k-status k-going">🎓 Test</span><span class="rp-name"><b>' + label + '</b><small>Like the real test: your score at the end</small></span><span class="row"><a class="k-btn k-primary" href="#/final">Practice Final</a></span></li>' +
        '<li class="rp-task"><span class="k-status k-new">📄 Read</span><span class="rp-name"><b>Read the Formula and Theorem Sheet</b><small>Every formula and theorem on one page</small></span><span class="row"><a class="k-btn k-secondary" href="#/sheet">Open the sheet</a></span></li></ul>';
    }
    function warm() { return '<ul class="rp-list"><li class="rp-task"><span class="k-status k-mastered">📅 Review</span><span class="rp-name"><b>Daily 10</b><small>Mixed questions to keep everything fresh</small></span><span class="row"><a class="k-btn k-primary" href="#/daily">Daily 10</a></span></li></ul>'; }
    var plan = '';
    if (ex == null || left == null) {
      plan += '<h3 class="sec">Today</h3>' + (todo.length ? '<ul class="rp-list">' + todo.slice(0, 3).map(lessonTask).join('') + '</ul>' : warm()) +
        '<p class="mute">Type the date of your final above to get a plan for every day until then.</p>';
    } else if (left < 0) {
      plan += '<h3 class="sec">Today</h3><p>That date has passed. Put in your next test date, or keep practicing:</p>' + (todo.length ? '<ul class="rp-list">' + todo.slice(0, 3).map(lessonTask).join('') + '</ul>' : warm());
    } else if (left === 0) {
      plan += '<h3 class="sec">Today is the day! 🍀</h3><p>No new lessons today. A quick warm-up and one look at the sheet is plenty.</p>' + warm() + lastDay('Short Practice Final (20 questions) if you have time');
    } else {
      var studyDays = left, workDays = Math.max(1, studyDays - 1), per = Math.max(1, Math.min(5, Math.ceil(todo.length / workDays))), cut = per * workDays;
      if (studyDays === 1) { plan += '<h3 class="sec">Today: ' + niceDay(tdy) + ' (your final is tomorrow)</h3>' + (todo.length ? '<ul class="rp-list">' + todo.slice(0, 3).map(lessonTask).join('') + '</ul>' : '') + lastDay('Take one Practice Final'); }
      else {
        for (var d = 0; d < studyDays; d++) {
          var day = addDays(tdy, d), isLast = d === studyDays - 1, list = todo.slice(d * per, d * per + per);
          plan += '<details class="rp-day' + (d === 0 ? ' rp-today' : '') + '"' + (d === 0 ? ' open' : '') + '><summary><b>' + (d === 0 ? 'Today: ' : '') + niceDay(day) + '</b><span>' +
            (isLast ? 'Practice Final and the sheet' : list.length ? list.length + ' lesson' + (list.length > 1 ? 's' : '') : 'Review day') + '</span></summary>' +
            (isLast ? lastDay('Take one Practice Final') : list.length ? '<ul class="rp-list">' + list.map(lessonTask).join('') + '</ul>' : warm()) + '</details>';
        }
        if (todo.length > cut) plan += '<p class="tip"><b>That\'s a lot for ' + workDays + ' day' + (workDays > 1 ? 's' : '') + '.</b> The plan starts with the lessons that need the most work. ' + (todo.length - cut) + ' lesson' + (todo.length - cut > 1 ? 's that are almost ready are' : ' that is almost ready is') + ' left out. The Daily 10 and the Practice Final will still bring them up.</p>';
      }
    }
    h += '<div class="card"><h2 style="font-size:1.25rem">' + I('review') + ' My study plan</h2>' + plan +
      '<p class="mute" style="margin-top:12px">Your plan updates every time you practice: lessons you finish turn green and drop off, and the rest move up.</p></div>';
    // lesson colors by unit
    h += '<h3 class="sec">Every lesson on your final</h3>' + gsel.map(function (g) {
      var n = g.n, GL = g.ids.map(function (id) { return LESS[id].L; });
      return '<details class="card rp-unit" style="--uc:' + uc(n) + '"><summary><span style="color:' + uc(n) + '">' + uicon(n, 26) + '</span> <b>' + esc(g.label) + '</b> <span class="mute">' +
        GL.filter(function (L) { return rstat(L.id).k === 'grn'; }).length + ' of ' + GL.length + ' ready</span>' + (g.site && store.best['t' + n] != null ? ' <span class="mute">· Test best ' + store.best['t' + n] + '%</span>' : '') + '</summary>' +
        '<ul class="list">' + GL.map(function (L) { var s = rstat(L.id); return '<li class="litem"><span class="lnum">' + L.id + '</span><span class="lname"><a href="#/l/' + L.id + '">' + esc(L.h) + '</a></span><span class="k-status ' + s.cls + '">' + s.label + '</span><span class="row"><a class="k-btn k-secondary" href="#/p/' + L.id + '">Practice</a></span></li>'; }).join('') + '</ul></details>';
    }).join('');
    h += '<p class="foot">Colors come only from answers on this device. Nothing is sent anywhere.</p>';
    page(h, 'Am I Ready?');
    app.querySelectorAll('#ruset input').forEach(function (b) { b.addEventListener('change', function () {
      var us = [].map.call(app.querySelectorAll('#ruset input:checked'), function (i) { return i.value; });
      if (!us.length) { b.checked = true; alert('Pick at least one unit.'); return; }
      setSel(us); readyPage(); var f = app.querySelector('#ruset input[value="' + b.value + '"]'); if (f) f.focus();
    }); });
    var di = document.getElementById('rdate');
    di.addEventListener('change', function () { if (/^\d{4}-\d\d-\d\d$/.test(di.value)) { store.exam = di.value; save(); readyPage(); var x = document.getElementById('rdate'); if (x) x.focus(); if (window.KIT && KIT.announce) KIT.announce('Study plan made'); } });
    var rc = document.getElementById('rclear'); if (rc) rc.onclick = function () { store.exam = null; save(); readyPage(); };
  }
  function checkRoute(us) {
    var gs = us ? parseSel(us) : selGroups(), units = gs.map(function (g) { return g.v; });
    var ids = idsOf(gs).filter(function (id) { return rstat(id).k === 'gray'; });
    var items = []; ids.slice(0, 10).forEach(function (id) { items = items.concat(lessonSet(id, 2)); });
    runQuiz({ id: 'ck' + units.join(''), title: 'Quick Check', sub: 'Units ' + units.join(', '), items: items, back: ['#/ready', 'Am I Ready?'], kind: 'check' });
  }

  /* ================= FORMULA AND THEOREM SHEET (2026-12-12) =================
     Built from the flashcards, so the wording and drawings match the rest of the site. Each line links to its lesson. */
  var SHEET = {
    1: ['Ruler Postulate', 'Segment Addition Postulate', 'Midpoint Formula', 'Distance Formula', 'Perimeter', 'Area', 'Angle Addition Postulate', 'Complementary angles', 'Supplementary angles', 'Linear pair', 'Vertical angles'],
    2: ['Converse', 'Inverse', 'Contrapositive', 'Biconditional', 'Law of Detachment', 'Law of Syllogism', 'Addition / Subtraction Property of Equality', 'Multiplication / Division Property of Equality', 'Substitution Property', 'Distributive Property', 'Reflexive Property', 'Symmetric Property', 'Transitive Property', 'Linear Pair Postulate', 'Vertical Angles Congruence Theorem', 'Congruent Supplements Theorem', 'Congruent Complements Theorem', 'Right Angles Congruence Theorem'],
    3: ['Corresponding angles', 'Alternate interior angles', 'Alternate exterior angles', 'Consecutive interior angles', 'Corresponding Angles Theorem', 'Alternate Interior Angles Theorem', 'Alternate Exterior Angles Theorem', 'Consecutive Interior Angles Theorem', 'Corresponding Angles Converse', 'Alternate Interior Angles Converse', 'Alternate Exterior Angles Converse', 'Consecutive Interior Angles Converse', 'Transitive Property of Parallel Lines', 'Linear Pair Perpendicular Theorem', 'Perpendicular Transversal Theorem', 'Lines Perpendicular to a Transversal Theorem', 'Slope formula', 'Slope of a horizontal line', 'Slope of a vertical line', 'Slopes of parallel lines', 'Slopes of perpendicular lines', 'Slope-intercept form', 'Point-slope form'],
    4: ['Translation rule', 'Reflect in the x-axis', 'Reflect in the y-axis', 'Reflect in y = x', 'Reflect in y = −x', 'Rotate 90° (about the origin)', 'Rotate 180° (about the origin)', 'Rotate 270° (about the origin)', 'Rigid motion (isometry)', 'Composition', 'Glide reflection', 'Dilation', 'Scale factor k', 'Similar figures (~)'],
    5: ['Triangle Sum Theorem', 'Exterior Angle Theorem', 'Right triangle acute angles', 'Third Angles Theorem', 'SAS', 'SSS', 'ASA', 'AAS', 'HL', 'SSA and AAA', 'Base Angles Theorem', 'Converse of the Base Angles Theorem', 'CPCTC'],
    6: ['Perpendicular Bisector Theorem', 'Converse of the Perpendicular Bisector Theorem', 'Angle Bisector Theorem', 'Converse of the Angle Bisector Theorem', 'Circumcenter', 'Incenter', 'Centroid Theorem (2 : 1)', 'Orthocenter', 'Triangle Midsegment Theorem', 'Longest side ↔ largest angle', 'Triangle Inequality Theorem', 'Third side range', 'Hinge Theorem', 'Converse of the Hinge Theorem'],
    7: ['Parallelogram', 'If parallelogram, then… (sides)', 'If parallelogram, then… (angles)', 'If parallelogram, then… (diagonals)', 'Consecutive angles', 'Rectangle', 'If rectangle, then…', 'Rhombus', 'If rhombus, then…', 'Square', 'If square, then…', 'Kite', 'If kite, then…', 'Quadrilateral angle sum', 'Trapezoid', 'If trapezoid, then…', 'Isosceles trapezoid', 'If isosceles trapezoid, then…', 'Which shapes have ≅ diagonals?', 'Which shapes have ⊥ diagonals?']
  };
  function sheetTag(nm) {
    if (/Postulate/.test(nm)) return 'Postulate';
    if (/Theorem|Converse|^(SAS|SSS|ASA|AAS|HL|CPCTC)$/.test(nm)) return 'Theorem';
    if (/Property/.test(nm)) return 'Property';
    if (/Formula|formula|form$|Slope|Perimeter|Area|rule|Rotate|Reflect|range|Scale/.test(nm)) return 'Formula / rule';
    if (/^Law/.test(nm)) return 'Logic';
    return 'Key idea';
  }
  var SHEET_L = { 'Addition / Subtraction Property of Equality': '2.4', 'Multiplication / Division Property of Equality': '2.4', 'Substitution Property': '2.4', 'Reflexive Property': '2.4', 'Symmetric Property': '2.4', 'Transitive Property': '2.4',
    'Slope of a horizontal line': '3.5', 'Slope of a vertical line': '3.5', 'Slopes of parallel lines': '3.5', 'Slopes of perpendicular lines': '3.5', 'Translation rule': '4.1', 'Reflect in the x-axis': '4.2', 'Reflect in the y-axis': '4.2', 'Reflect in y = x': '4.2', 'Reflect in y = −x': '4.2',
    'Rotate 90° (about the origin)': '4.3', 'Rotate 180° (about the origin)': '4.3', 'Rotate 270° (about the origin)': '4.3', 'Scale factor k': '4.5', 'Right triangle acute angles': '5.1', 'Longest side ↔ largest angle': '6.5' };
  function sheetLesson(n, nm) {
    if (SHEET_L[nm] && LESS[SHEET_L[nm]]) return SHEET_L[nm];
    var key = nm.replace(/\s*\(.*\)\s*/g, ' ').replace(/^(Converse of the|Converse of) /, '').trim().toLowerCase();
    var L = U(n).lessons;
    for (var i = 0; i < L.length; i++) { var t = (L[i].h + ' ' + L[i].goal + ' ' + JSON.stringify(L[i].b)).toLowerCase(); if (t.indexOf(key) >= 0) return L[i].id; }
    return null;
  }
  function sheetPage() {
    var avail = ALLU.filter(ready).filter(uOpen), sel = store.sheetU && store.sheetU.length ? store.sheetU.filter(function (n) { return avail.indexOf(n) >= 0; }) : avail;
    if (!sel.length) sel = avail;
    var h = back('#/', 'Home') + '<div class="card fs-top"><h2>📄 Formula and Theorem Sheet</h2><p class="lead">Every formula, postulate, and theorem on one page, with a drawing where it helps. Tap a lesson number to go learn it again.</p>' +
      '<div class="label noprint">Show units</div><div class="chk noprint" id="fsu">' + avail.map(function (n) { return '<label><input type="checkbox" value="' + n + '"' + (sel.indexOf(n) >= 0 ? ' checked' : '') + '> Unit ' + n + '</label>'; }).join('') + '</div>' +
      '<div class="row noprint" style="margin-top:12px"><input type="search" class="fs-find" id="fsq" aria-label="Find on the sheet" placeholder="Find a word, like midpoint" autocomplete="off"><button class="k-btn k-secondary" type="button" id="fsp">🖨️ Print</button></div>' +
      '<p class="mute" style="margin-bottom:0">Names follow most Geometry books. If your teacher uses a different name, your teacher\'s name is the one to use.</p></div>';
    sel.forEach(function (n) {
      var items = SHEET[n].map(function (nm) { var c = U(n).cards.filter(function (x) { return x[0] === nm; })[0]; return c && !qo(c[0]) ? c : null; }).filter(Boolean);
      if (!items.length) return;
      var tbl = '';      // Unit 1: the perimeter and area table from Lesson 1.4 (rectangle, square, triangle, circle)
      if (n === 1 && LESS['1.4']) LESS['1.4'].L.b.forEach(function (x) { var t = typeof x === 'object' ? x.t : x; if (!tbl && /<table class="dt"/.test(t)) tbl = t.slice(t.indexOf('<table'), t.indexOf('</table>') + 8); });
      h += '<section class="fs-unit" style="--uc:' + uc(n) + '"><h3 class="sec"><span style="color:' + uc(n) + '">' + uicon(n, 26) + '</span> Unit ' + n + ': ' + UNITS[n].name + '</h3><div class="fs-grid">' + items.map(function (c) {
        var lid = sheetLesson(n, c[0]);
        return '<div class="fs-item" data-fs="' + esc((c[0] + ' ' + plain(c[1])).toLowerCase()) + '"><div class="fs-h"><b>' + c[0] + '</b><span class="fs-tag">' + sheetTag(c[0]) + '</span></div><div class="fs-b">' + c[1] + '</div>' +
          (c[2] ? '<div class="fs-fig">' + fig(c[2]) + '</div>' : '') + '<div class="fs-foot noprint">' + (lid ? '<a href="#/l/' + lid + '">Lesson ' + lid + '</a>' : '<a href="#/u/' + n + '/learn">Unit ' + n + '</a>') + spk(c[0] + '. ' + c[1], 'Read') + '</div></div>';
      }).join('') + (tbl ? '<div class="fs-item fs-wide" data-fs="perimeter area circle circumference rectangle square triangle formulas"><div class="fs-h"><b>Perimeter and area formulas</b><span class="fs-tag">Formula / rule</span></div><div class="fs-b">' + tbl + '</div><div class="fs-foot noprint"><a href="#/l/1.4">Lesson 1.4</a></div></div>' : '') + '</div></section>';
    });
    h += '<p class="mute fs-none" hidden>Nothing on the sheet matches that word. Try <a href="#/vocab">Vocabulary and Theorems</a>.</p>' +
      '<div class="k-next sec noprint"><p class="k-why">Know them? See which lessons are ready for the final.</p><div class="row">' + btn('#/ready', '📋 Am I Ready?', 'primary') + btn('#/cards', 'Flashcards') + '</div></div>';
    page(h, 'Formula and Theorem Sheet');
    app.querySelectorAll('#fsu input').forEach(function (b) { b.addEventListener('change', function () {
      var us = [].map.call(app.querySelectorAll('#fsu input:checked'), function (i) { return +i.value; });
      if (!us.length) { b.checked = true; return; }
      store.sheetU = us; save(); sheetPage(); var f = app.querySelector('#fsu input[value="' + b.value + '"]'); if (f) f.focus();
    }); });
    var q = document.getElementById('fsq');
    q.addEventListener('input', function () {
      var v = q.value.trim().toLowerCase(), any = false;
      app.querySelectorAll('.fs-item').forEach(function (it) { var ok = !v || it.getAttribute('data-fs').indexOf(v) >= 0; it.hidden = !ok; if (ok) any = true; });
      app.querySelectorAll('.fs-unit').forEach(function (s) { s.hidden = !s.querySelector('.fs-item:not([hidden])'); });
      app.querySelector('.fs-none').hidden = any;
    });
    document.getElementById('fsp').onclick = function () { window.print(); };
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
      if (mine.length) h += '<h3 class="sec" style="color:' + uc(n) + '">Unit ' + n + ': ' + UNITS[n].name + '</h3><div class="ways">' + mine.map(function (k) { var L = GEO.labs[k]; return way('#/lab/' + k, 'lab', L.name + ' <small style="display:inline">· Lesson ' + L.lesson + (L.also ? ' to ' + L.also[L.also.length - 1] : '') + '</small>', L.blurb); }).join('') + '</div>';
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

  /* ================= FORMULA ANIMATIONS (2026-12-15): kit/formula.js + formulas.js ================= */
  function fmOn() { return !!(window.KFORM && GEO.formulas) && on2('formulas'); }
  function formulasFor(id) { return fmOn() && on2('anim') ? GEO.formulaList.map(function (k) { return GEO.formulas[k]; }).filter(function (d) { return d.lessons.indexOf(id) >= 0; }) : []; }
  function formulasPage(k) {
    if (!fmOn()) return home();
    var ids = GEO.formulaList, h = back('#/', 'Home') + '<h2>🎬 Watch the Formula</h2><p class="lead">Each formula plays one step at a time: See It, Match It, Plug In, Solve, Check It, and Why It Works. Press Next Step to go at your own pace. New Numbers plays it again with different numbers.</p><nav class="jump" aria-label="Jump to a formula">' + ids.map(function (i) { return '<a class="k-btn k-secondary" href="#/formulas/' + i + '">' + GEO.formulas[i].title + '</a>'; }).join('') + '</nav>';
    ids = k && GEO.formulas[k] ? [k] : ids;
    h += ids.map(function (i) { var d = GEO.formulas[i]; return '<section class="fsec" id="f-' + i + '"><div class="fsec-h"><span class="tag">Unit ' + d.unit + (d.lessons.length ? ' · <a href="#/l/' + d.lessons[0] + '">Lesson ' + d.lessons.join(', ') + '</a>' : '') + '</span><button type="button" class="k-btn k-secondary" data-new="' + i + '">🎲 New Numbers</button></div><div class="fbody">' + KFORM.html(d) + '</div></section>'; }).join('');
    page(h, 'Watch the Formula');
    app.onclick = function (e) { var b = e.target.closest('[data-new]'); if (b) { var sec = document.getElementById('f-' + b.getAttribute('data-new')); sec.querySelector('.fbody').innerHTML = KFORM.html(GEO.formulas[b.getAttribute('data-new')]); KFORM.wire(sec); } };
    KFORM.wire(app);
  }

  /* ================= PROOF STUDIO (2026-12-15): studio.js + studio-data.js ================= */
  function studioOpts() { return { course: course() ? store.course : '', on: function (l) { return !!LESS[l] && ready(LESS[l].u) && uOpen(LESS[l].u) && unitOpen('u' + LESS[l].u + '.l' + l); }, mine: function (l) { return !course() || classesOf(l).indexOf(store.course) >= 0; } }; }
  function studioOn() { return !!(GEO.studio && GEO.studioData) && on2('studio') && GEO.studio.any(studioOpts()); }
  function studioPage(k) {
    if (!studioOn()) return home();
    page(back(k ? '#/studio' : '#/', k ? 'All Stations' : 'Home') + '<div id="stu"></div>', 'Proof Studio');
    GEO.studio.run(document.getElementById('stu'), k, studioOpts());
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
  function fmLinks(id) {      // 2026-12-16: the formula animations that go with this Step-by-Step skill
    if (!fmOn() || !on2('anim')) return '';
    var ls = [GEO.steps[id].lesson], seen = {}, out = [];
    Object.keys(GEO.stepsLesson || {}).forEach(function (L) { if (GEO.stepsLesson[L] === id && ls.indexOf(L) < 0) ls.push(L); });
    ls.forEach(function (L) { formulasFor(L).forEach(function (d) { if (!seen[d.id]) { seen[d.id] = 1; out.push(d); } }); });
    return out.length ? '<div class="k-next"><p class="k-why">Want to see the formula move? Watch it play one step at a time.</p><div class="row">' + out.map(function (d) { return btn('#/formulas/' + d.id, '🎬 ' + d.title, 'secondary'); }).join('') + '</div></div>' : '';
  }
  function stepPage(id) {
    if (!stepOn(id)) return stepsPage();
    var k = GEO.steps[id];
    spot.save({ href: '#/steps/' + id, label: 'Step by Step: ' + k.name, where: 'Unit ' + k.u + ' · Lesson ' + k.lesson, u: k.u });
    page('<div class="k-bar"><a class="k-btn k-tertiary" href="#/u/' + k.u + '">← Return to Unit</a><span class="k-name">Unit ' + k.u + ' · <b>Step by Step</b></span></div><h2>' + esc(k.name) + '</h2><p class="lead">' + esc(k.blurb) + '</p><div id="stbox"></div>' +
      fmLinks(id) + '<div class="k-next"><p class="k-why">Recommended next: try real questions on your own.</p><div class="row">' + btn('#/p/' + k.lesson, 'Practice ' + k.lesson, 'primary', 'practice') + btn('#/l/' + k.lesson, 'Lesson ' + k.lesson) + btn('#/steps', 'All Step-by-Step', 'tertiary') + '</div></div>', k.name);
    GEO.stepsRender(document.getElementById('stbox'), id, 'show');
  }

  /* ================= GAMES (2026-12-11, Colleen: "build all seven"): class.js loads only when someone opens them. Teacher Portal: section "games", one switch per game ================= */
  function gamesBox() {
    var off = window.ASLF && window.ASLF.show && window.ASLF.show('games') === false;
    var sm = summitOn() ? way('#/summit', 'game', 'Summit or Sea Floor', 'Solve for coordinates to climb a mountain or dive a trench') : '';
    sm += arcadeTiles('').map(function (t) { return way(t.href, 'game', t.name, t.sub + ' (every open unit)'); }).join('');      // 2026-12-11 shared Arcade
    if (off && !sm) return '';
    return '<div class="label sec">Games</div><div class="ways">' + (off ? '' :
      way('#/solo', 'game', 'Play Solo', 'Nine geometry games, at your own pace') +
      (window.GEOCROOK && on2('games.crook') ? way('#/crook', 'game', 'Crook Crossing', 'A 12-level puzzle: set the angles so the bent path lands on the door') : '') +
      way('#/join', 'game', 'Join a Class Game', 'Your teacher puts a game on the board; join with the code') +
      way('#/class', 'game', 'Run a Class Game', 'For teachers: put a game on the projector')) + sm + '</div>';
  }
  function classGames(which) {
    function go() { if (window.GEOGAMES) window.GEOGAMES[which](app); else page('<div class="card">The games could not load. Check the internet and try again.</div>', 'Games'); }
    if (window.GEOGAMES) return go();
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = 'class.js?v=3'; sc.onload = go; sc.onerror = go; document.body.appendChild(sc);
  }
  function picStyle(v) { var K = 'aslcool-geometry-picstyle'; try { if (v) localStorage.setItem(K, v); return localStorage.getItem(K) || 'photo'; } catch (e) { return v || 'photo'; } }
  /* ================= SUMMIT OR SEA FLOOR (2026-12-11, Colleen's idea): kit/summit-core.js + summit-pack.js ================= */
  function wordH() { return { page: page, esc: esc, spk: spk, back: back, I: I, uc: uc, lname: lname, unitName: function (n) { return UNITS[n].name; }, saveSpot: function (o) { spot.save(o); } }; }      // 2026-12-12 Real-World Word Problems (words.js)
  function summitOn() { return !!(window.SUMMIT && GEO.summitPack) && unitOpen('summit'); }
  function summitPage() {
    if (!summitOn()) return home();
    spot.save({ href: '#/summit', label: 'Summit or Sea Floor', where: 'Coordinate climbing game', u: 1 });
    page(back('#/', 'All Units') + '<h2>' + I('game') + ' Summit or Sea Floor</h2><div id="smtbox"></div>', 'Summit or Sea Floor');
    window.SUMMIT.mount(document.getElementById('smtbox'), { pack: GEO.summitPack, key: 'aslcool-geometry-summit-v1' });
  }

  /* ================= 2026-12-11 shared study tools (kit/arcade.js, kit/present.js, kit/printtest.js): this site's questions and cards in the kit's common format ================= */
  /* animated explanations (anim.js, 2026-12-12): sample lesson first, more lessons as Colleen approves them */
  var ANIM_TX = { '2.1': 1, '2.2': 1, '2.4': 1 };
  var ANIM_L = { '1.1': 1, '2.1': 1, '2.2': 1, '2.3': 1, '2.4': 1, '5.7': 1, '3.4': 1, '3.5': 1, '3.6': 1, '4.6': 1, '5.2': 1, '6.5': 1, '6.6': 1, '1.4': 1, '5.8': 1, '6.1': 1, '6.2': 1, '6.3': 1, '6.4': 1, '1.2': 1, '1.3': 1, '1.5': 1, '1.6': 1, '2.5': 1, '2.6': 1, '3.1': 1, '3.2': 1, '3.3': 1, '4.1': 1, '4.2': 1, '4.3': 1, '4.4': 1, '4.5': 1, '5.1': 1, '5.3': 1, '5.4': 1, '5.5': 1, '5.6': 1 };
  // the two angles a question or sentence is about: ∠2 and ∠6 (used when the figure numbers all 8 angles)
  function pairOf(text) { var m = String(text || '').replace(/<[^>]+>/g, '').match(/∠\s*\d/g) || [], u = []; m.forEach(function (x) { var d = +x.replace(/\D/g, ''); if (u.indexOf(d) < 0) u.push(d); }); return u.length === 2 ? u : null; }
  function animOn(t, f, pair, q) { return !!(window.GEO && GEO.anim && ANIM_L[t] && on2('anim') && GEO.anim.can(f, pair, q)); }
  var GA = [];
  function gaBox(t, f, cls, pair, q) { if (!animOn(t, f, pair, q)) return null; return '<div class="' + (cls || 'figbox') + ' gabox" data-ga="' + (GA.push({ f: f, pair: pair, q: q }) - 1) + '"></div>'; }
  function gaInit(root) { (root || app).querySelectorAll('[data-ga]').forEach(function (el) { var o = GA[+el.getAttribute('data-ga')]; el.removeAttribute('data-ga'); if (o) GEO.anim.player(el, o.f, { title: '▶ Watch it', pair: o.pair, q: o.q }); }); }
  function on2(id) { return !window.ASLF || window.ASLF.show(id) !== false; }      // Teacher Portal switch for a whole page (ready, sheet)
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
  /* ---------- groups (kit/groups.js, 2026-12-15): the course home asks "What do you want to do?" with Learn / Practice / Simulators / Games / Quiz ---------- */
  function kgActs() {
    var L = [], open = ALLU.filter(ready).filter(uOpen);
    open.forEach(function (n) {
      L.push({ g: 'learn', u: n, href: '#/u/' + n, t: 'Unit ' + n + ' lessons', d: U(n).lessons.length + ' lessons: ' + UNITS[n].name });
      L.push({ g: 'practice', u: n, href: '#/p/' + n, t: 'Mixed Practice: Unit ' + n, d: '12 questions from the whole unit, with hints.' });
      L.push({ g: 'practice', u: n, href: '#/cards/' + n, t: 'Flashcards: Unit ' + n, d: U(n).cards.length + ' cards.' });
      stepsFor(n).forEach(function (k) { L.push({ g: 'practice', u: n, href: '#/steps/' + k, t: 'Step by step: ' + GEO.steps[k].name, d: GEO.steps[k].blurb }); });
      labsFor(n).forEach(function (k) { L.push({ g: 'labs', u: n, href: '#/lab/' + k, t: GEO.labs[k].name, d: GEO.labs[k].blurb }); });
      L.push({ g: 'tests', u: n, href: '#/test/' + n, t: 'Unit ' + n + ' Practice Test', d: '20 questions. See your answers at the end.' });
    });
    L.push({ g: 'learn', u: 0, href: '#/vocab', t: 'Vocabulary and Theorems', d: 'Look up any word or theorem.' });
    if (fmOn()) L.push({ g: 'learn', u: 0, href: '#/formulas', t: 'Watch the Formula', d: 'Step-by-step animations: slope, distance, midpoint, angle sums, and Pythagorean.' });
    if (on2('sheet')) L.push({ g: 'learn', u: 0, href: '#/sheet', t: 'Formula and Theorem Sheet', d: 'Every formula and theorem on one page.' });
    if (on2('myclass')) L.push({ g: 'learn', u: 0, href: '#/myclass', t: 'My Class', d: 'The units your class covers.' });
    if (on2('ready')) L.push({ g: 'practice', u: 0, href: '#/ready', t: 'Am I Ready?', d: 'Every lesson gets a color, then a day-by-day plan to your final.' });
    if (on2('word') && GEO.words) L.push({ g: 'practice', u: 0, href: '#/word', t: 'Real-World Word Problems', d: 'Everyday pictures with a diagram, a hint, and the full explanation.' });
    if (studioOn()) L.push({ g: 'practice', u: 0, href: '#/studio', t: 'Proof Studio', d: 'Six short stations: logic, diagrams, reasons, shortcuts, proofs, and mistakes.' });
    L.push({ g: 'practice', u: 0, href: '#/daily', t: 'Daily 10', d: '10 questions picked for you, about 5 minutes.' });
    L.push({ g: 'practice', u: 0, href: '#/missed', t: 'Practice Missed Questions', d: 'Get each one right twice to clear it.' });
    L.push({ g: 'practice', u: 0, href: '#/cards', t: 'Flashcards: all units', d: 'Vocabulary, theorems, and postulates.' });
    var off = window.ASLF && window.ASLF.show && window.ASLF.show('games') === false;
    if (!off) {
      L.push({ g: 'games', u: 0, href: '#/solo', t: 'Play Solo', d: 'Nine geometry games, at your own pace.' });
      if (window.GEOCROOK && on2('games.crook')) L.push({ g: 'games', u: 0, href: '#/crook', t: 'Crook Crossing', d: 'A 12-level puzzle: set the angles so the bent path lands on the door.' });
      L.push({ g: 'games', u: 0, href: '#/join', t: 'Join a Class Game', d: 'Your teacher puts a game on the board; join with the code.' });
      L.push({ g: 'games', u: 0, href: '#/class', t: 'Run a Class Game', d: 'For teachers: put a game on the projector.' });
    }
    if (summitOn()) L.push({ g: 'games', u: 0, href: '#/summit', t: 'Summit or Sea Floor', d: 'Solve for coordinates to climb a mountain or dive a trench.' });
    arcadeTiles('').forEach(function (t) { L.push({ g: 'games', u: 0, href: t.href, t: t.name, d: t.sub + ' (every open unit)' }); });
    if (!window.ASLF || window.ASLF.show('final')) L.push({ g: 'tests', u: 0, href: '#/final', t: 'Semester 1 Final Review', d: 'Mixed questions from the units on your final, with hints and step-by-step answers.' });
    return L;
  }
  function groupOf(hash) {
    var p = (hash || '#/').replace(/^#\/?/, '').split('/');
    if (p[0] === 'g') return p[1];
    return { u: 'learn', l: 'learn', vocab: 'learn', sheet: 'learn', formulas: 'learn', myclass: 'learn', c: 'learn', p: 'practice', cp: 'practice', cards: 'practice', daily: 'practice', missed: 'practice', ready: 'practice', check: 'practice', word: 'practice', studio: 'practice', steps: 'practice',
      labs: 'labs', lab: 'labs', solo: 'games', join: 'games', class: 'games', crook: 'games', summit: 'games', arcade: 'games', test: 'tests', ct: 'tests', final: 'tests', freview: 'tests', pfinal: 'tests' }[p[0].replace(/\?.*/, '')] || null;
  }
  function groupPage(g) { page(KG.hub(g), (KG.GROUPS.filter(function (x) { return x.id === g; })[0] || { name: 'Activities' }).name); }
  KG.init({ app: app, site: 'geometry', units: ALLU.filter(ready).map(function (n) { return { n: n, name: UNITS[n].name }; }), acts: kgActs, groupOf: groupOf, rerender: function () { route(true); } });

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
      case 'myclass': return on2('myclass') ? myClassPage() : home();
      case 'c': return on2('myclass') ? cunitPage(p[1]) : home();
      case 'cp': return on2('myclass') ? cunitRun(p[1], false) : home();
      case 'ct': return on2('myclass') ? cunitRun(p[1], true) : home();
      case 'freview': return finalRun(false, p[1], p[2]);
      case 'pfinal': return finalRun(true, p[1], p[2]);
      case 'ready': return on2('ready') ? readyPage() : home();
      case 'check': return on2('ready') ? checkRoute(p[1]) : home();
      case 'sheet': return on2('sheet') ? sheetPage() : home();
      case 'cards': return cardsPage(p[1]);
      case 'vocab': return vocabPage();
      case 'labs': return labsPage();
      case 'lab': return labPage(p[1]);
      case 'class': return classGames('host');
      case 'join': return classGames('join');
      case 'solo': return classGames('solo');
      case 'crook': return window.GEOCROOK && on2('games.crook') ? GEOCROOK.run(app, wordH()) : home();      // 2026-12-14 Crook Crossing (crook.js)
      case 'studio': return studioPage(p[1]);
      case 'formulas': return formulasPage(p[1]);
      case 'steps': return p[1] ? stepPage(p[1]) : stepsPage();
      case 'summit': return summitPage();
      case 'word': return GEO.words && on2('word') ? (p[1] ? GEO.words.run(wordH(), p[1]) : GEO.words.list(wordH())) : home();
      case 'arcade': case 'present': case 'printtest': return kitTool(p);
      case 'g': return groupPage(p[1]);
      case 'go': return home(p.slice(1));
      case 'all': return homeAll();
      default: return home([]);
    }
  }
  window.addEventListener('hashchange', function () { route(); var h = app.querySelector('h2,.k-q'); if (h && location.hash.length > 2) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } });
  route(); KG.sync();
})();
