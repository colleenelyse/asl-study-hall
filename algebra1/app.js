/* asl.cool/algebra1 — engine (Algebra 1 study site, 2026-12-12; copied from the algebra2 engine, which came from geometry).
   Built before the class's Canvas course: usual Algebra 1 order; align units, titles, and 📚 class notes when Canvas comes.
   Built on the shared asl.cool student kit (/kit/) and Colleen's design standards (dev/UNIVERSAL-DESIGN.md):
   Home → Unit → Lesson or Activity → Results → recommended next. No sign-in: progress stays in this browser. */
(function () {
  var app = document.getElementById('app');
  var KEY = 'aslcool-algebra1-v1';
  var store = { read: {}, tq: {}, miss: {}, best: {}, cards: {}, daily: {}, cur: null, finalU: null, plan: null, planU: null };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) for (var k in store) if (sv[k] != null) store[k] = sv[k]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
  var spot = window.KIT ? KIT.spot('algebra1') : { save: function () {}, get: function () { return null; } };
  var I = window.KICON || function () { return ''; };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function glue(s) { return String(s).replace(/([)\d\w])°/g, '$1\u2060°').replace(/m∠/g, 'm\u2060∠\u2060'); }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

  var UNITS = [null,
    { n: 1, name: 'Expressions and Equations', blurb: 'Order of operations, like terms, the distributive property, and solving equations, including word problems.' },
    { n: 2, name: 'Inequalities and Absolute Value', blurb: 'Writing, solving, and graphing inequalities, compound inequalities, and absolute value equations.' },
    { n: 3, name: 'Functions', blurb: 'Relations, function notation, domain and range, reading graphs, and arithmetic sequences.' },
    { n: 4, name: 'Linear Functions', blurb: 'Slope, slope-intercept, point-slope, and standard form, parallel and perpendicular lines, and lines of fit.' },
    { n: 5, name: 'Systems of Equations and Inequalities', blurb: 'Solving systems by graphing, substitution, and elimination, special systems, and systems of inequalities.' },
    { n: 6, name: 'Exponents and Exponential Functions', blurb: 'Exponent rules, zero and negative exponents, scientific notation, and exponential growth and decay.' },
    { n: 7, name: 'Polynomials and Factoring', blurb: 'Adding, subtracting, and multiplying polynomials, special products, and factoring.' },
    { n: 8, name: 'Quadratic Functions and Equations', blurb: 'Graphing parabolas and solving quadratics by graphing, factoring, square roots, and the quadratic formula.' }
  ];
  var ALLU = [1, 2, 3, 4, 5, 6, 7, 8];
  // usual split until the class's Canvas course says otherwise (2026-12-12): Semester 1 = Units 1–4, Semester 2 = Units 5–8
  var SEM = { 1: [1, 2, 3, 4], 2: [5, 6, 7, 8] };
  function blue(units, n) { var out = {}, per = Math.floor(n / units.length), extra = n - per * units.length; units.forEach(function (u, i) { out[u] = per + (i >= units.length - extra ? 1 : 0); }); return out; }
  // drawn unit icons (24×24 line art, like the kit's activity icons)
  var UICON = {
    1: '<path d="M3 12h7M14 9h7M14 15h7"/><path d="M5 5l3 3M8 5l-3 3"/><circle cx="6.5" cy="17" r="2.5"/>',
    2: '<path d="M2 14h20"/><circle cx="8" cy="14" r="2.2"/><path d="M10.2 14H21"/><path d="M18 11l3 3-3 3"/><path d="M4 7l4-3 4 3"/>',
    3: '<rect x="3" y="7" width="6" height="10" rx="1.5"/><rect x="15" y="7" width="6" height="10" rx="1.5"/><path d="M9 10l6 0M9 14l6 0"/><path d="M13 8l2 2-2 2"/>',
    4: '<path d="M4 20V4M4 20h16"/><path d="M5 18L19 6"/><path d="M9 14.6h5V10.3" stroke-dasharray="2 2"/>',
    5: '<path d="M3 21V3M3 21h18"/><path d="M4 18L20 6M4 7l16 11"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
    6: '<path d="M3 21V3M3 21h18"/><path d="M4 19c6 0 9-1 11-4s3-7 4-12"/>',
    7: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 10h18M10 3v18"/>',
    8: '<path d="M3 21V3M3 21h18"/><path d="M6 5c2 14 10 14 12 0"/><circle cx="12" cy="15.3" r="1.4" fill="currentColor"/>'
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
      Q[key] = { key: key, u: n, t: x.t, q: x.q, f: x.f, h: x.h, sol: x.sol || [], lvl: x.lvl || 1, wp: !!x.wp, ch: x.c.map(function (c, j) { return { t: c, ok: j === 0, why: x.w[j] }; }) };
    });
  });
  /* 2026-12-13 picture problems (pgen.js): one Q entry per template; each time it is asked it gets a seed, and the seed makes the numbers.
     The key 'pg:<template id>' never changes, so missed-question lists and teacher switches keep working when the numbers change. */
  function pgOn() { return !!(GEO.pgen && unitOpen('picprob')); }
  if (GEO.pgen) GEO.pgen.list.forEach(function (tp) {
    var L = LESS[tp.t]; if (!L || !GEO.pgen.active(tp)) return;
    var key = 'pg:' + tp.id;
    Q[key] = { key: key, u: L.u, t: tp.t, q: 'Picture problem ' + tp.id, h: '', sol: [], lvl: tp.lvl, wp: true, pg: tp, ch: [] };
  });
  function newSeed() { return (Math.random() * 4294967296) >>> 0; }
  function pgItem(base, seed) {      // the asked version of a picture problem: same shape as a normal question
    var o = GEO.pgen.inst(base.pg, seed == null ? newSeed() : seed); if (!o) return null;
    return { key: base.key, u: base.u, t: base.t, lvl: base.lvl, wp: true, q: o.q, h: o.h, sol: o.sol, f: o.f, pic: GEO.pgen.html(o), ch: o.ch, seed: o.seed, pgo: o };
  }
  function asked(k, seed) { var b = Q[k]; if (!b) return null; if (b.pg) return pgItem(b, seed); var it = Object.create(b); return it; }
  function qo(t) { return !!(window.ASLF && window.ASLF.qOff && window.ASLF.qOff(t)); } // per-question switch (2026-12-11): a teacher hid this question
  function qb(t, u) { return window.ASLF && window.ASLF.qBtn ? window.ASLF.qBtn(t, u) : ''; }
  function qOf(filter) { var out = []; for (var k in Q) if (uOpen(Q[k].u) && !qo(Q[k].q) && (!Q[k].pg || pgOn()) && filter(Q[k])) out.push(Q[k]); return out; }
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
  function missKeys(u) { return Object.keys(store.miss).filter(function (k) { return Q[k] && uOpen(Q[k].u) && !qo(Q[k].q) && (!Q[k].pg || pgOn()) && (!u || Q[k].u === u); }); }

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
    app.innerHTML = withBan(html, title); symFix(app); window.scrollTo(0, 0);
    if (window.KEXPL) { KEXPL.wire(app); KEXPL.drawIn(app, '.zoom svg'); }
    if (window.KMOVE) KMOVE.wire(app);      // 2026-12-12 animated steps + figures that draw themselves in
    document.title = (title ? title + ' · ' : '') + 'Algebra 1 Practice · asl.cool';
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
  /* home chooser (kit/path.js, Colleen 2026-12-12 on the class sites: "structure it in a branching way and also offer a view all").
     Built before Canvas: semester finals use the usual split (SEM). Re-match the questions to the class's course when it comes. */
  function home(path) {
    /* 2026-12-14 (Colleen: "the whole course should be there for everything"): the full course is the home page again; the chooser is optional, only at #go */
    if (!/^#\/?go(\/|$)/.test(location.hash)) return homeAll();
    if (!window.KPATH) return homeAll();
    var AF = window.ASLF, open = ALLU.filter(ready).filter(uOpen), nm = missKeys().length;
    function on(id) { return !AF || AF.show(id) !== false; }
    function T(href, icon, name, sub, best) { return { href: href, icon: icon, name: name, sub: sub, best: best }; }
    function ui(n) { return '<span style="color:' + uc(n) + '">' + uicon(n, 34) + '</span>'; }
    function inU(list) { return list.filter(function (n) { return open.indexOf(n) >= 0; }); }
    function semPart(key, label, list, sub) {
      var us = inU(list); if (!us.length) return null;
      var nm2 = us.length > 1 && us[us.length - 1] - us[0] === us.length - 1 ? us[0] + '–' + us[us.length - 1] : us.join(', ');
      return { key: key, icon: '🎓', label: label, sub: sub, title: label, items: [
        on('pfinal') ? T('#/pfinal/' + us.join('') + '/50', '🎓', '50-Question Practice Final', 'Units ' + nm2 + '. Answers at the end', store.best['pf' + us.join('') + '50']) : null,
        on('final') ? T('#/freview/' + us.join('') + '/20', '✏️', 'Review Units ' + nm2 + ' with hints', '20 questions. Hint and full steps after each one') : null,
        on('check') ? T('#/check', '🧭', planLeft() >= 0 ? 'My study list' : 'Where should I start?', 'One question per lesson, then a list of what to study first') : null,
        kitOn('printtest', 'KPRINT') ? T('#/printtest', '🖨️', 'Print a practice test', 'On paper, with an answer key') : null
      ] };
    }
    var units = open.map(function (n) {
      var L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length, best = store.best['t' + n];
      return { key: 'u' + n, href: '#/u/' + n, icon: ui(n), label: 'Unit ' + n + ': ' + UNITS[n].name, sub: rd + ' of ' + L.length + ' lessons read' + (best != null ? ' · Test best ' + best + '%' : '') };
    });
    var lessons = open.map(function (n) {
      return { key: 'u' + n, icon: ui(n), label: 'Unit ' + n + ': ' + UNITS[n].name, sub: U(n).lessons.length + ' lessons', title: 'Unit ' + n + ' lessons',
        items: U(n).lessons.map(function (L) { return T('#/l/' + L.id, ui(n), 'Lesson ' + L.id + ': ' + esc(L.h), tstat(L.id).label); }) };
    });
    var games = GAMES;
    var solo = (gameOn('games') ? games.filter(function (g) { return gameOn('games.' + g[0]); }).map(function (g) { return T('#/solo/' + g[0], g[1], g[2], 'Solo game'); }) : []).concat(studioOn() ? [T('#/studio', '🎮', 'Level Up Studio', 'Build a video game with math')] : []).concat(seasonOn() ? [T('#/season', '🎭', 'Run the Season', 'Run a theatre: ticket prices, sets, costumes, and crew')] : []).concat(carlotOn() ? [T('#/carlot', '🚗', 'Car Lot', 'Run a used-car lot with math')] : []).concat(summitOn() ? [T('#/summit', '⛰️', 'Summit or Sea Floor', 'Solve to find coordinates, then climb or dive')] : []).concat(arcadeTiles('').map(function (t) { return T(t.href, '🕹️', t.name, t.sub); }));
    var labs = Object.keys(GEO.labs || {}).length && on('labs'), steps = stepsFor().length > 0, nwp = wpOf(open).length;
    var tree = { q: 'What are you getting ready for?', opts: [
      on('final') || on('pfinal') ? { key: 'final', icon: '🎓', label: 'A semester final', sub: 'Practice finals, review with hints, and a study list', next: { q: 'Which final?', opts: [
        semPart('s1', 'Semester 1 final', SEM[1], 'Usually Units 1–4: equations, inequalities, functions, and lines'),
        semPart('s2', 'Semester 2 final', SEM[2], 'Usually Units 5–8: systems, exponents, polynomials, and quadratics'),
        { key: 'pick', href: '#/final', icon: '✅', label: 'Let me pick the units', sub: 'Your teacher will tell you which units are on your final' }
      ] } } : null,
      units.length ? { key: 'unit', icon: '📘', label: 'A unit quiz or test', sub: 'Pick the unit, then learn, practice, or take the practice test', next: { q: 'Which unit?', opts: units } } : null,
      lessons.length ? { key: 'lesson', icon: '📝', label: 'Today’s lesson or homework', sub: 'Find the lesson from your notes', next: { q: 'Which unit is it in?', opts: lessons } } : null,
      { key: 'skill', icon: '🧠', label: 'Get better at a skill', sub: 'Word problems, step-by-step solving, labs, and flashcards', title: 'Get better at a skill', items: [
        on('word') && nwp ? T('#/word', '🏙️', 'Word Problems', nwp + ' real-life problems with hints and full steps') : null,
        steps ? T('#/steps', '🪜', 'Step-by-Step Solving', 'Watch a solution, then choose each step yourself') : null,
        labs ? T('#/labs', '🧪', 'Hands-on Labs', 'Move sliders and watch the math change') : null,
        on('cards') ? T('#/cards', '🃏', 'Flashcards', 'Vocabulary, rules, and formulas') : null,
        on('vocab') ? T('#/vocab', '📚', 'Vocabulary and Rules', 'Look up any word, rule, or formula') : null,
        on('missed') ? T('#/missed', '🔁', 'Practice Missed Questions' + (nm ? ' (' + nm + ')' : ''), nm ? 'Get each one right twice to clear it' : 'Questions you miss will wait here') : null,
        on('daily') ? T('#/daily', '📅', 'Daily 10', dailyDone() ? 'Done today ✓ · do another round any time' : '10 questions picked for you, about 5 minutes') : null,
        { href: DESMOS, attrs: ' target="_blank" rel="noopener"', icon: '📈', name: 'Open Desmos ↗', sub: 'A free graphing calculator for checking your work' } ] },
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
    tree.opts = tree.opts.filter(Boolean); tree.opts.forEach(function (o) { if (o && o.next) { o.next.opts = o.next.opts.filter(Boolean); o.next.opts.forEach(function (x) { if (x && x.items) x.items = x.items.filter(Boolean); }); } if (o && o.items) o.items = o.items.filter(Boolean); });
    page(KPATH.render({ base: '#/go', all: '#/all', key: 'algebra1', path: path || [], tree: tree, top: ((path || []).length ? '' : banner()) + nextCard() }) +
      '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>');
  }
  /* course banner (Colleen's picture batch 1, 2026-12-13): top of the home pages only; decorative, so empty alt */
  function banner(f) { return '<img class="a1-banner" src="img/site/' + (f || 'course-banner') + '.jpg" alt="" width="1536" height="512">'; }
  var PAGEBAN = { 'Final Review': 'banner-final', 'Word Problems': 'banner-word-problems', 'Labs': 'banner-labs', 'Step by Step': 'banner-steps' };      // her batch 7 (2026-12-13)
  function withBan(html, title) {      // the page banner goes right under the back link
    var f = PAGEBAN[title]; if (!f) return html;
    var k = html.indexOf('<div class="k-bar">') === 0 ? html.indexOf('</div>') + 6 : 0;
    return html.slice(0, k) + banner(f) + html.slice(k);
  }
  function homeAll() {
    var h = (window.KPATH ? '<div class="k-bar"><a class="k-btn k-tertiary" href="#/go">🧭 Not sure where to start? Help me choose</a></div>' : '') + banner() + nextCard();
    if (!window.ASLF || window.ASLF.show('final')) h += '<section class="card final"><span class="bigic">' + I('test') + '</span><div class="ntxt"><b>Final Review</b><span class="where">A 50-question practice final from the units you pick, or review with hints.</span></div>' + btn('#/final', 'Start Final Review', 'secondary') + '</section>';
    h += KG.home();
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
    h += '<p class="foot">Your progress is saved in this browser only. No sign-in, and nothing is sent anywhere.</p>';
    page(h);
  }
  // 👥 Class games + solo games (2026-12-11): class.js loads only when someone opens them. Teacher Portal: section "games", one switch per game.
  // class games (class.js): id, icon, name. Teacher Portal switches games and games.<id>
  var GAMES = [['code', '🔢', 'Crack the Code'], ['tug', '🪢', 'Slope Tug-of-War'], ['match', '📈', 'Graph Match'], ['cross', '✖️', 'Where Do They Cross?'], ['doctor', '🩺', 'Error Doctor'], ['climb', '🧗', 'Exponent Climb'], ['launch', '🏀', 'Launch Challenge']];
  /* Summit or Sea Floor (Colleen's game from geometry, 2026-12-11; engine kit/summit-core.js, made for reuse in Algebra 1): summit-pack.js has this site's problems */
  function summitOn() { return !!(window.SUMMIT && GEO.summitPack) && unitOpen('summit'); }
  function summitPage() {
    if (!summitOn()) return home();
    spot.save({ href: '#/summit', label: 'Summit or Sea Floor', where: 'Solve-and-climb game', u: 1 });
    page(back('#/', 'All Units') + '<h2>' + I('game') + ' Summit or Sea Floor</h2><div id="smtbox"></div>', 'Summit or Sea Floor');
    window.SUMMIT.mount(document.getElementById('smtbox'), { pack: GEO.summitPack, key: 'aslcool-algebra1-summit-v1' });
  }
  /* 🎮 Level Up Studio (2026-12-14, Colleen's student-interest games; rules in dev/level-up-studio-plan.html): studio.js loads only when opened. Teacher Portal id 'studio' */
  function studioOn() { return gameOn('studio'); }
  function studioPage() {
    if (!studioOn()) return home();
    function go() { if (window.A1STUDIO) { page('<div id="lsbox"></div>', 'Level Up Studio'); window.A1STUDIO.mount(document.getElementById('lsbox'), { save: function (o) { spot.save(o); } }); } else page('<div class="card">Level Up Studio could not load. Check the internet and try again.</div>', 'Games'); }
    if (window.A1STUDIO) return go();
    app.innerHTML = '<div class="card">Loading Level Up Studio…</div>';
    var sc = document.createElement('script'); sc.src = 'studio.js?v=3'; sc.onload = go; sc.onerror = go; document.body.appendChild(sc);
  }
  /* 🎭 Run the Season (2026-12-15; rules in dev/theatre-season-plan.html): season.js loads only when opened. Teacher Portal id 'season' */
  /* 🚗 Car Lot (2026-12-16; rules in dev/car-lot-plan.html): carlot.js loads only when opened. Teacher Portal id 'carlot'. Simple drawings of real car logos: class site only. */
  function carlotOn() { return gameOn('carlot'); }
  function carlotPage() {
    if (!carlotOn()) return home();
    function go() { if (window.A1CARLOT) { page('<div id="clbox"></div>', 'Car Lot'); window.A1CARLOT.mount(document.getElementById('clbox'), { save: function (o) { spot.save(o); } }); } else page('<div class="card">Car Lot could not load. Check the internet and try again.</div>', 'Games'); }
    if (window.A1CARLOT) return go();
    app.innerHTML = '<div class="card">Loading Car Lot…</div>';
    var sc = document.createElement('script'); sc.src = 'carlot.js?v=2'; sc.onload = go; sc.onerror = go; document.body.appendChild(sc);
  }
  function seasonOn() { return gameOn('season'); }
  function seasonPage() {
    if (!seasonOn()) return home();
    function go() { if (window.A1SEASON) { page('<div id="ssbox"></div>', 'Run the Season'); window.A1SEASON.mount(document.getElementById('ssbox'), { save: function (o) { spot.save(o); } }); } else page('<div class="card">Run the Season could not load. Check the internet and try again.</div>', 'Games'); }
    if (window.A1SEASON) return go();
    app.innerHTML = '<div class="card">Loading Run the Season…</div>';
    var sc = document.createElement('script'); sc.src = 'season.js?v=2'; sc.onload = go; sc.onerror = go; document.body.appendChild(sc);
  }
  function gameOn(id) { return !window.ASLF || window.ASLF.show(id) !== false; }
  function gamesBox() {
    if (!gameOn('games')) return '';
    return '<div class="label sec">Games</div>' + banner('banner-games') + '<div class="ways">' +
      way('#/solo', 'game', 'Play Solo', 'Seven Algebra 1 games, at your own pace') +
      way('#/join', 'game', 'Join a Class Game', 'Your teacher puts a game on the board; join with the code') +
      way('#/class', 'game', 'Run a Class Game', 'For teachers: put a game on the projector') +
      (studioOn() ? way('#/studio', 'game', '🎮 Level Up Studio', 'Build a video game with math: jumps, maps, loot, shop, and a Launch Day') : '') +
      (seasonOn() ? way('#/season', 'game', '🎭 Run the Season', 'Run a theatre for four shows: ticket prices, sets, costumes, ads, and crew') : '') +
      (carlotOn() ? way('#/carlot', 'game', '🚗 Car Lot', 'Run a used-car lot for four weeks: value, price, financing, fuel, and the logo on the sign') : '') +
      (summitOn() ? way('#/summit', 'game', 'Summit or Sea Floor', 'Solve to find coordinates, then climb a mountain or dive a trench') : '') +
      arcadeTiles('').map(function (t) { return way(t.href, 'game', t.name, t.sub + ' (every open unit)'); }).join('') + '</div>';      // 2026-12-11 shared Arcade
  }
  function classGames(which) {
    function go() { if (window.ALG1GAMES) window.ALG1GAMES[which](app); else page('<div class="card">The class games could not load. Check the internet and try again.</div>', 'Games'); }
    if (window.ALG1GAMES) return go();
    app.innerHTML = '<div class="card">Loading the games…</div>';
    var sc = document.createElement('script'); sc.src = 'class.js?v=11'; sc.onload = go; sc.onerror = go; document.body.appendChild(sc);
  }
  function way(href, icon, b, small) { return '<a class="way" href="' + href + '"><span class="wi">' + I(icon) + '</span><span><b>' + b + '</b><small>' + small + '</small></span></a>'; }

  /* ================= UNIT ================= */
  var UPIC = { 1: ['unit1-equations.jpg', 'An equation is a balance: both sides weigh the same. Keep it level until x is alone.'],
    2: ['unit2-inequalities.jpg', '“You must be at least this tall” is an inequality: many heights work, not just one.'],
    3: ['unit3-functions.jpg', 'A vending machine is a function: each button (input) gives exactly one snack (output).'],
    4: ['unit4-linear.jpg', 'A ramp has a slope: it rises the same amount for every step forward.'],
    5: ['unit5-systems.jpg', 'Two straight roads cross at one point. That point is on BOTH roads: the solution of a system.'] };      // unit cover pictures (Colleen's batches, 2026-12-13), decorative
  function unitPage(n) {
    var u = UNITS[n]; if (!u || !ready(n)) return home();
    var L = U(n).lessons, rd = L.filter(function (x) { return store.read[x.id]; }).length;
    var prac = L.filter(function (x) { return (store.tq[x.id] || []).length >= 4; }).length, best = store.best['t' + n];
    var nx = firstOpenLesson(n), nm = missKeys(n).length;
    var h = back('#/', 'All Units') + '<div class="uhead" style="--uc:' + uc(n) + '"><span class="bigic">' + uicon(n, 40) + '</span><div><div class="label" style="margin:0">Unit ' + n + '</div><h2>' + u.name + '</h2></div></div>' +
      (UPIC[n] ? '<div class="a1-uintro"><p class="lead">' + u.blurb + '</p><figure><img src="img/site/' + UPIC[n][0] + '" alt="" width="1024" height="660"><figcaption>' + UPIC[n][1] + '</figcaption></figure></div>' : '<p class="lead">' + u.blurb + '</p>') + '<div class="uprog" style="margin:-8px 0 16px"><span>' + rd + ' of ' + L.length + ' lessons read</span><span>' + prac + ' of ' + L.length + ' lessons practiced</span>' + (best != null ? '<span>Unit test best: ' + best + '%</span>' : '') + '</div>';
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
      way('#/missed/' + n, 'review', 'Practice Missed Questions', nm ? nm + ' waiting from this unit' : 'None waiting right now') +
      (unitOpen('word') && wpOf([n]).length ? way('#/wordp/' + n, 'practice', 'Word Problems', wpOf([n]).length + ' real-life problems from Unit ' + n) : '') + '</div>';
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
  /* ---------- "See it in real life" boxes (2026-12-13; the same boxes as Geometry). GEO.photos[lesson] in photos.js; a box shows once its picture
     is listed in GEO.photoHave (real/ and/or cartoon/). Photo / Cartoon switch when both exist, remembered on this device. Teacher Portal id 'photos'. ---------- */
  function picStyle(v) { var K = 'aslcool-algebra1-picstyle'; try { if (v) localStorage.setItem(K, v); return localStorage.getItem(K) || 'photo'; } catch (e) { return v || 'photo'; } }
  function realBoxes(id) {
    var PF = window.ASLF, HV = GEO.photoHave || { real: {}, cartoon: {} }, sty = picStyle(), h = '';
    if (PF && PF.show('photos') === false) return '';
    ((GEO.photos || {})[id] || []).forEach(function (ph) {
      var hr = !!HV.real[ph.src], hc = !!HV.cartoon[ph.src]; if (!hr && !hc) return;
      var cart = hc && (!hr || sty === 'cartoon');
      var ov = (ph.ov || []).map(function (o) { return '<span class="rov' + (o[4] === 'plain' ? ' rovp' : o[4] === 'white' ? ' rovp rovw' : '') + '" style="left:' + o[0] + '%;top:' + o[1] + '%;--s:' + (o[3] || 2.4) + '">' + esc(o[2]) + '</span>'; }).join('');
      h += '<figure class="card real"><div class="rpic"><div class="rimg"><img src="img/' + (cart ? 'cartoon/' : 'real/') + ph.src + '.jpg" alt="' + esc(ph.alt) + '" loading="lazy" data-src="' + esc(ph.src) + '">' + (ov ? '<div aria-hidden="true">' + ov + '</div>' : '') + '</div>' +
        (hr && hc ? '<div class="rsw" role="group" aria-label="Picture style"><button type="button" data-psty="photo" aria-pressed="' + !cart + '">Photo</button><button type="button" data-psty="cartoon" aria-pressed="' + cart + '">Cartoon</button></div>' : '') + '</div>' +
        '<figcaption><div class="label">' + I('lab') + ' See it in real life' + (PF && PF.mark ? PF.mark('photos') : '') + '</div><p>' + ph.cap + '</p>' +
        '<div class="rq"><b>Think about it:</b> ' + ph.q + '</div>' + spk(plain(ph.cap) + ' Think about it: ' + plain(ph.q), 'Read Aloud') +
        '<button class="k-btn k-secondary" type="button" data-rshow>Show the Answer</button><div class="ra" hidden><b>Answer:</b> ' + ph.a + '</div></figcaption></figure>';
    });
    return h;
  }
  function realWire() {
    app.querySelectorAll('[data-rshow]').forEach(function (b) { b.addEventListener('click', function () { var a = b.nextElementSibling; a.hidden = !a.hidden; b.textContent = a.hidden ? 'Show the Answer' : 'Hide the Answer'; if (!a.hidden && window.KIT && KIT.announce) KIT.announce(a.textContent); }); });
    app.querySelectorAll('[data-psty]').forEach(function (b) { b.addEventListener('click', function () {
      var v = b.getAttribute('data-psty'); picStyle(v);
      app.querySelectorAll('.real').forEach(function (f) { var sw = f.querySelector('.rsw'), im = f.querySelector('img'); if (!sw) return;
        im.src = 'img/' + (v === 'cartoon' ? 'cartoon/' : 'real/') + im.getAttribute('data-src') + '.jpg';
        sw.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-psty') === v)); }); });
      if (window.KIT && KIT.announce) KIT.announce(v === 'cartoon' ? 'Showing cartoons' : 'Showing photos'); }); });
  }
  /* 2026-12-13 lesson picture problem: a live example with new numbers on demand (pgen.js) */
  function pgBox(id) {
    if (!pgOn()) return '';
    var tps = GEO.pgen.byLesson(id); if (!tps.length) return '';
    return '<div class="card pgbox" data-pgl="' + id + '"><div class="label">' + I('lab') + ' Picture Problem' + (window.ASLF && ASLF.mark ? ASLF.mark('picprob') : '') + ' <span class="mute">· ' + tps.length + ' kind' + (tps.length > 1 ? 's' : '') + ', new numbers every time</span></div><div class="pgbody"></div></div>';
  }
  function pgWire(id) {
    var box = app.querySelector('.pgbox'); if (!box) return;
    var tps = GEO.pgen.byLesson(id), k = Math.floor(Math.random() * tps.length);
    function draw() {
      var tp = tps[k % tps.length], o = GEO.pgen.inst(tp, newSeed()); if (!o) return;
      var ch = shuffle(o.ch), body = box.querySelector('.pgbody');
      body.innerHTML = '<div class="qgrid hasfig"><div class="qfig">' + GEO.pgen.html(o) + (o.f ? fig(o.f) : '') + '</div><div class="qmain"><div class="k-q">' + glue(o.q) + '</div>' + spk(o.q + '. ' + ch.map(function (c, i) { return 'ABCD'[i] + '. ' + c.t; }).join('. '), 'Read Aloud') +
        '<div role="group">' + ch.map(function (c, i) { return '<button class="k-opt" type="button" data-i="' + i + '"><span class="k-l">' + 'ABCD'[i] + '</span><span>' + c.t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div><div class="pgfb"></div>' +
        '<div class="row" style="margin-top:10px"><button class="k-btn k-secondary" type="button" data-pgnew>New Numbers</button>' + (tps.length > 1 ? '<button class="k-btn k-tertiary" type="button" data-pgnext>Another Kind of Problem</button>' : '') + '</div></div></div>';
      symFix(body);
      var done = false;
      body.querySelectorAll('.k-opt').forEach(function (b) { b.onclick = function () {
        if (done) return; done = true; var c = ch[+b.dataset.i], right = ch.filter(function (x) { return x.ok; })[0];
        body.querySelectorAll('.k-opt').forEach(function (x, i) { x.disabled = true; if (ch[i].ok) { x.classList.add('k-right'); x.querySelector('.k-mark').textContent = '✓ Correct answer'; } else if (x === b) { x.classList.add('k-wrong'); x.querySelector('.k-mark').textContent = '✗ Your answer'; } });
        var fb = body.querySelector('.pgfb');
        fb.innerHTML = '<div class="k-fb ' + (c.ok ? 'k-ok' : 'k-no') + '"><p class="k-head">' + (c.ok ? '✓ Correct!' : '✗ Not quite.') + '</p><p class="k-line">' + (c.ok ? '' : '<b>' + c.t + ':</b> ' + c.why + ' ') + '<b>The answer is ' + right.t + '.</b> ' + right.why + '</p>' +
          (window.KEXPL ? KEXPL.html({ steps: o.sol, answer: right.t, mine: c.ok ? null : { t: c.t }, auto: !c.ok }) : '<ol class="steps">' + o.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>') + '</div>';
        symFix(fb); if (window.KEXPL) KEXPL.wire(fb);
      }; });
      body.querySelector('[data-pgnew]').onclick = function () { draw(); };
      var nx = body.querySelector('[data-pgnext]'); if (nx) nx.onclick = function () { k++; draw(); };
    }
    draw();
  }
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
    h += pgBox(id);
    h += realBoxes(id);      // "See it in real life" (photos.js, 2026-12-13): only pictures that have arrived
    h += '<h3 class="sec">' + I('example') + ' Worked Example' + (L.ex.length > 1 ? 's' : '') + '</h3><p class="mute" style="margin-top:-4px">Try it yourself first, then show one step at a time.</p>';
    L.ex.forEach(function (e, j) {
      h += '<div class="ex" data-ex="' + j + '"><div class="label">Example ' + (j + 1) + ' of ' + L.ex.length + '</div><div class="row" style="align-items:flex-start;gap:16px">' +
        (e.f ? '<div class="figbox">' + fig(e.f) + '</div>' : '') + '<div style="flex:1 1 260px"><div class="exq">' + e.q + '</div>' + spk(e.q + '. ' + e.steps.join('. ') + '. Answer: ' + e.a, 'Read Aloud') +
        (window.KEXPL ? walk({ q: e.q, f: e.f }, null, e.a) + KEXPL.html({ steps: e.steps, answer: e.a, title: 'Show the Steps' }) + gmove(id, e.q, e.a, false, e.f) + exBal(e) + '</div></div></div>' :
        '<ol class="steps">' + e.steps.map(function (s, k) { return '<li' + (k ? ' hidden' : ' hidden') + '>' + s + '</li>'; }).join('') + '</ol><div class="answer" hidden>Answer: ' + e.a + '</div>' +
        '<div class="row" style="margin-top:8px"><button class="k-btn k-secondary" type="button" data-step>Show Step 1</button><button class="k-btn k-tertiary" type="button" data-all>Show All Steps</button></div></div></div></div>');
    });
    stepsFor(n).filter(function (k) { return GEO.steps[k].lesson === id; }).forEach(function (k) { h += '<div class="sec">' + way('#/steps/' + k, 'example', 'Step by step: ' + GEO.steps[k].name, 'Watch a worked solution, then choose each step yourself') + '</div>'; });
    labsFor(n).filter(function (k) { return GEO.labs[k].lesson === id; }).forEach(function (k) { h += '<div class="sec">' + way('#/lab/' + k, 'lab', 'Try it: ' + GEO.labs[k].name, GEO.labs[k].blurb) + '</div>'; });
    var nw = unitOpen('word') ? qOf(function (q) { return q.wp && q.t === id; }).length : 0;
    if (nw) h += '<div class="sec">' + way('#/wordp/l' + id, 'practice', 'Word problems for this lesson (' + nw + ')', 'Real-life problems with a hint and the full steps') + '</div>';
    h += '<div class="row" style="margin:24px 0 0"><a class="k-btn k-tertiary" href="../whenwill/#/algebra1/' + id + '" target="_blank" rel="noopener" title="Opens in a new tab, so you keep your place">🤔 When will I ever need this? Real-life uses ↗</a></div>';      // 2026-12-14 asl.cool/whenwill (Colleen asked for the links)
    h += '<div class="k-next sec"><p class="k-why">Ready? Practice ' + id + ' with hints and step-by-step answers.</p><div class="row"><a class="k-btn k-primary" href="#/p/' + id + '" data-read>' + I('practice') + ' Practice This Lesson</a>' +
      (nextL ? '<a class="k-btn k-secondary" href="#/l/' + nextL.id + '" data-read>Next Lesson: ' + esc(nextL.h) + '</a>' : '<a class="k-btn k-secondary" href="#/test/' + n + '" data-read>Unit ' + n + ' Practice Test</a>') +
      '<a class="k-btn k-tertiary" href="#/u/' + n + '" data-read>Return to Unit</a></div></div></article>';
    page(h, 'Lesson ' + id);
    realWire(id); pgWire(id);
    app.querySelectorAll('[data-read]').forEach(function (a) { a.addEventListener('click', function () { store.read[id] = 1; save(); }); });
    if (window.KGRID) KGRID.wire(app);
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
      if (!st.seeds) st.seeds = st.keys.map(function () { return newSeed(); });      // picture problems: the numbers stay the same on reload
      store.cur = st; save();
      spot.save({ href: location.hash, label: o.title, where: (o.sub ? o.sub + ' · ' : '') + 'Question ' + (st.i + 1) + ' of ' + st.keys.length, u: o.u || 1 });
      show(st);
    }
    function show(st) {
      var it = asked(st.keys[st.i], st.seeds[st.i]); if (!it) { st.i++; if (st.i < st.keys.length) return show(st); return finish(st); } it.q = glue(it.q); curQ = asked(st.keys[st.i], st.seeds[st.i]); var total;
      total = st.keys.length; var ch = shuffle(it.ch.map(function (c) { return { t: glue(c.t), o: c.t, ok: c.ok, why: c.why }; })), pick = -1, checked = false;
      var hasF = !!(it.f || it.pic);
      var h = '<div class="k-bar"><a class="k-btn k-tertiary" href="' + o.back[0] + '">← Save and Exit</a><span class="k-name">' + esc(o.sub || '') + ' · <b>' + esc(o.title) + '</b></span><a class="k-btn k-tertiary dzlink" href="' + DESMOS + '" target="_blank" rel="noopener">Desmos ↗</a><span class="k-prog">Question ' + (st.i + 1) + ' of ' + total + '</span></div>' +
        '<div class="k-track" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + st.i + '" aria-label="Progress"><i style="width:' + (st.i / total * 100) + '%"></i></div>' +
        '<div class="qcard" style="--uc:' + uc(it.u) + '"><div class="qgrid' + (hasF ? ' hasfig' : '') + (it.pic ? ' haspic' : '') + '">' + (hasF ? '<div class="qfig">' + (it.pic ? it.pic + '<button class="k-btn k-tertiary pghide" type="button" aria-pressed="false">Hide Picture</button>' : '') + (it.f ? fig(it.f) : '') + '</div>' : '') +
        '<div class="qmain"><div class="label">Lesson ' + it.t + ' · ' + esc(lname(it.t)) + (it.lvl === 2 ? ' · Challenge' : '') + '</div><div class="k-q" id="qtext">' + it.q + '</div>' + qb(Q[st.keys[st.i]].q, 'Unit ' + it.u) +
        '<div class="spkrow">' + spk(it.q + '. ' + ch.map(function (c, i) { return 'ABCD'[i] + '. ' + c.t; }).join('. '), 'Read Aloud') + '</div>' +
        '<div role="group" aria-labelledby="qtext">' + ch.map(function (c, i) { return '<button class="k-opt" type="button" data-i="' + i + '" aria-pressed="false"><span class="k-l">' + 'ABCD'[i] + '</span><span>' + c.t + '</span><span class="k-mark"></span></button>'; }).join('') + '</div>' +
        '<div id="hint"></div><div id="fb"></div></div></div>' +
        '<div class="k-actions">' + (o.test ? '' : (it.h ? '<button class="k-btn k-secondary" id="hintB" type="button">Show Hint</button>' : '') + stepsBtn(it.t)) + '<span class="k-grow"></span>' +
        '<button class="k-btn k-primary" id="go" type="button" disabled>' + (o.test ? (st.i + 1 < total ? 'Next Question' : 'Finish Test') : 'Check Answer') + '</button></div></div>';
      page(h, o.title);
      var ph = app.querySelector('.pghide'); if (ph) ph.onclick = function () { var f = app.querySelector('.qfig .pgs'), on = ph.getAttribute('aria-pressed') !== 'true'; f.hidden = on; ph.setAttribute('aria-pressed', String(on)); ph.textContent = on ? 'Show Picture' : 'Hide Picture'; };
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
          checked = true; st.log.push({ k: it.key, ok: c.ok, pick: c.o, s: st.seeds[st.i] }); if (c.ok) st.right++;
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
          var gw = walk(curQ, c.ok ? null : c.o, right.o || right.t);
          if (gw && c.ok) steps = fold(gw, '👀 See It on the ' + (it.f ? 'Graph' : 'Grid')) + steps + gmove(it.t, it.q, right.t, false, it.f);
          else if (gw) steps = gw + fold(mx.h, mx.graph ? '📈 Compare Your Graph and the Right Graph' : '✏️ See the Written Math') + (it.sol.length && window.KEXPL ? fold(KEXPL.html({ steps: it.sol, answer: right.t }), '🎬 Watch the Steps Worked Out') : steps);
          else steps = mx.h + steps + (mx.graph ? '' : gmove(it.t, it.q, right.t, !c.ok, it.f));      // mistake replay first, then the steps, then the moving graph
          if (c.ok) fb = '<div class="k-fb k-ok"><p class="k-head">✓ Correct!</p><p class="k-line">' + c.why + '</p>' + spk(c.why, 'Read Aloud') + steps + '</div>';
          else fb = '<div class="k-fb k-no"><p class="k-head">✗ Not quite.</p><p class="k-line"><b>You picked ' + 'ABCD'[pick] + ': ' + c.t + '.</b> ' + c.why + '</p>' +
            '<p class="k-line"><b>The correct answer is ' + 'ABCD'[ch.indexOf(right)] + ': ' + right.t + '.</b> ' + right.why + '</p>' + spk('You picked ' + plain(c.t) + '. ' + plain(c.why) + '. The correct answer is ' + plain(right.t) + '. ' + plain(right.why), 'Read Aloud') + steps + '</div>';
          fbEl.innerHTML = fb; symFix(fbEl); if (window.KGRID) KGRID.wire(fbEl); if (window.KMOVE) KMOVE.wire(fbEl); if (window.KEXPL) { KEXPL.wire(fbEl); KEXPL.drawIn(fbEl, '.kmx-pt svg'); fbEl.querySelectorAll('details.kxd').forEach(function (dd) { dd.addEventListener('toggle', function () { if (dd.open) { var b = dd.querySelector('[data-kxa="again"],[data-g="again"]'); if (b) b.click(); } }); }); }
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
  var MOVEL = { '8.1': 1, '8.2': 1 };      // lessons where a graph can move (2026-12-12)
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
  /* 2026-12-12 Algebra 1 replays: a wrong LINE next to the right one (slope triangles from each y-intercept), and a wrong INEQUALITY on its own number line */
  function txt0(t) { return String(t || '').replace(/<sup>2<\/sup>/g, '²').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/[\u2212\u2013]/g, '-').replace(/\u2060/g, ''); }
  function disp(t) { return esc(String(t || '').replace(/<sup>2<\/sup>/g, '²').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')); }
  function numV(t) { t = t.replace(/\s+/g, ''); var m = /^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?$/.exec(t); return m ? (m[2] ? +m[1] / +m[2] : +m[1]) : null; }
  function lineOf(t) {
    var m = /^\s*y\s*=\s*([-+0-9x\/(). ]+)$/.exec(txt0(t)); if (!m) return null;
    var e = m[1].replace(/\s+/g, ''); if (!/x/.test(e) && !/^[-+]?\d/.test(e)) return null;
    e = e.replace(/(\d+)\/(\d+)x/g, '($1/$2)*x').replace(/(\d|\))x/g, '$1*x').replace(/(\d|x)\(/g, '$1*(');
    var f; try { f = GEO.fnOf(e); } catch (er) { return null; }
    var b = f(0), m1 = f(1) - b; if (!isFinite(b) || !isFinite(m1) || Math.abs((f(3) - f(2)) - m1) > 1e-6) return null;
    return { m: Math.round(m1 * 1e6) / 1e6, b: Math.round(b * 1e6) / 1e6, e: e };
  }
  function fv(v) { var r = Math.round(v * 1000) / 1000, s0 = String(Math.abs(r)); for (var d = 2; d <= 12; d++) { var nn = Math.round(Math.abs(v) * d); if (Math.abs(nn / d - Math.abs(v)) < 1e-5 && Math.abs(Math.abs(v) - Math.round(Math.abs(v))) > 1e-5) { s0 = nn + '/' + d; break; } } return (r < 0 ? '−' : '') + s0; }
  function lineReplay(it, pick, right) {
    var R0 = lineOf(right), Y0 = lineOf(pick); if (!R0 || !Y0 || (R0.m === Y0.m && R0.b === Y0.b)) return '';
    var lim = Math.max(6, Math.ceil(Math.max(Math.abs(R0.b), Math.abs(Y0.b)) + 2)); if (lim > 12) return '';
    function tri(L) { var run = 1, rise = L.m; for (var d = 1; d <= 6; d++) if (Math.abs(L.m * d - Math.round(L.m * d)) < 1e-5) { run = d; rise = Math.round(L.m * d); break; } if (Math.abs(L.b + rise) > lim || run > lim) { run = 1; rise = L.m; } return { P: { _A: [0, L.b], _B: [run, L.b], _C: [run, L.b + rise] }, s: ['_A_B_C'], txt: [[run / 2, L.b - 0.6, 'run ' + run], [run + 0.4, L.b + rise / 2, 'rise ' + fv(rise)]] }; }
    var tr = tri(R0), spec = { grid: [-lim, lim, -lim, lim], P: tr.P, s: tr.s, txt: tr.txt, fn: [{ e: R0.e, c: 'f' }, { e: Y0.e, c: 'c', dash: true }], pt: [[0, R0.b, 'closed', '✓ (0, ' + fv(R0.b) + ')', 'f', 'nw'], [0, Y0.b, 'closed', R0.b === Y0.b ? '' : '✗ (0, ' + fv(Y0.b) + ')', 'c', 'se']], alt: 'The right line in green and your line in pink dashes.' };
    var notes = [];
    if (R0.b !== Y0.b) notes.push(R0.m === Y0.b && R0.b === Y0.m ? 'You swapped the slope and the y-intercept. In y = mx + b, the number WITH x is the slope.' : 'Your line crosses the y-axis at ' + fv(Y0.b) + ', not ' + fv(R0.b) + '. The y-intercept is b, the number on its own.');
    if (R0.m !== Y0.m) notes.push(Math.abs(Y0.m + R0.m) < 1e-9 ? 'Your slope has the wrong sign: ' + fv(Y0.m) + ' instead of ' + fv(R0.m) + '. Your line goes ' + (Y0.m > 0 ? 'up' : 'down') + ' from left to right, the right one goes ' + (R0.m > 0 ? 'up' : 'down') + '.' :
      R0.m && Math.abs(Y0.m * R0.m - 1) < 1e-9 ? 'Your slope is upside down: ' + fv(Y0.m) + ' instead of ' + fv(R0.m) + '. Slope is rise over run: up or down FIRST, then across.' : 'Your slope is ' + fv(Y0.m) + '. The right slope is ' + fv(R0.m) + ': from the y-intercept, ' + (R0.m >= 0 ? 'up ' : 'down ') + fv(Math.abs(R0.m)) + ' for every 1 across.');
    var svg; try { svg = GEO.fig(spec); } catch (e) { return ''; }
    if (window.KMIST) KMIST.css();
    return '<div class="kmx" role="region" aria-label="Your line and the right line"><h4>📈 Your Line vs. the Right Line</h4><p class="kmx-sub">Green ✓ is ' + disp(right) + '. Pink dashes ✗ are ' + disp(pick) + '.</p><div style="max-width:420px">' + svg + '</div>' +
      notes.map(function (n, i) { return '<div class="kmx-row no" style="animation-delay:' + (1 + i * 0.5) + 's"><b>' + n + '</b></div>'; }).join('') + '</div>';
  }
  function ivOf(t) {
    var s0 = txt0(t).replace(/\s+/g, '').replace(/<=/g, '≤').replace(/>=/g, '≥'); if (!/^[-0-9.\/x<>≤≥orand]+$/.test(s0) || !/x/.test(s0)) return null;
    var out = [], parts = s0.split(/or/), ok = true, OP = '<>≤≥';
    parts.forEach(function (pt) {
      var m;
      if ((m = /^x([<>≤≥])(-?[\d.\/]+)$/.exec(pt))) one(m[1], numV(m[2]));
      else if ((m = /^(-?[\d.\/]+)([<>≤≥])x$/.exec(pt))) one({ '<': '>', '>': '<', '≤': '≥', '≥': '≤' }[m[2]], numV(m[1]));
      else if ((m = /^(-?[\d.\/]+)([<≤])x([<≤])(-?[\d.\/]+)$/.exec(pt))) { var a = numV(m[1]), b = numV(m[4]); if (a == null || b == null) ok = false; else out.push({ lo: a, hi: b, lc: m[2] === '≤', hc: m[3] === '≤' }); }
      else ok = false;
    });
    function one(op, v) { if (v == null || OP.indexOf(op) < 0) { ok = false; return; } out.push(op === '<' || op === '≤' ? { lo: -Infinity, hi: v, hc: op === '≤' } : { lo: v, hi: Infinity, lc: op === '≥' }); }
    return ok && out.length ? out : null;
  }
  function ineqReplay(it, pick, right) {
    var R0 = ivOf(right), Y0 = ivOf(pick); if (!R0 || !Y0 || JSON.stringify(R0) === JSON.stringify(Y0)) return '';
    var vals = []; R0.concat(Y0).forEach(function (q) { if (isFinite(q.lo)) vals.push(q.lo); if (isFinite(q.hi)) vals.push(q.hi); });
    var lo = Math.floor(Math.min.apply(null, vals.concat([0]))) - 2, hi = Math.ceil(Math.max.apply(null, vals.concat([0]))) + 2; if (hi - lo > 24) return '';
    function nl(I2, col, alt) { try { return GEO.fig({ alt: alt, nl: [lo, hi, hi - lo > 14 ? 2 : 1], iv: I2.map(function (q) { return { lo: q.lo, hi: q.hi, lc: q.lc, hc: q.hc, c: col }; }) }); } catch (e) { return ''; } }
    var notes = [];
    if (R0.length === 1 && Y0.length === 1) {
      var a = R0[0], b = Y0[0], aEnd = isFinite(a.lo) ? a.lo : a.hi, bEnd = isFinite(b.lo) ? b.lo : b.hi;
      if (aEnd !== bEnd && !(isFinite(a.lo) && isFinite(a.hi))) notes.push('Your boundary is at ' + fv(bEnd) + '. The right boundary is ' + fv(aEnd) + '.');
      if ((isFinite(a.lo) !== isFinite(b.lo)) && !(isFinite(a.lo) && isFinite(a.hi))) notes.push('Your arrow points the other way. ' + (/negative|flip/i.test(it.sol.join(' ')) ? 'Did you divide or multiply by a negative? Then the sign flips.' : 'Check which side makes the inequality true: try a number on each side.'));
      var ac = isFinite(a.lo) ? a.lc : a.hc, bc = isFinite(b.lo) ? b.lc : b.hc;
      if (aEnd === bEnd && !!ac !== !!bc) notes.push(ac ? 'The dot should be closed (filled in): ≤ and ≥ include the boundary number.' : 'The dot should be open: &lt; and &gt; do not include the boundary number.');
    } else if (R0.length !== Y0.length) notes.push(R0.length > 1 ? 'The answer has two separate pieces ("or"): numbers far out on both sides.' : 'The answer is one piece ("and"): the numbers BETWEEN the two boundaries.');
    if (window.KMIST) KMIST.css();
    return '<div class="kmx" role="region" aria-label="Your graph and the right graph"><h4>📏 Your Graph vs. the Right Graph</h4>' +
      '<p class="kmx-sub"><b style="color:#6fdc8c">✓ Right: ' + disp(right) + '</b></p>' + nl(R0, 'f', 'The right answer on a number line.') +
      '<p class="kmx-sub"><b style="color:#f2668b">✗ Yours: ' + disp(pick) + '</b></p>' + nl(Y0, 'c', 'Your answer on a number line.') +
      notes.map(function (n, i) { return '<div class="kmx-row no" style="animation-delay:' + (1 + i * 0.5) + 's"><b>' + n + '</b></div>'; }).join('') + '</div>';
  }
  function balOn() { return !!(GEO.bal && unitOpen('balance')); }      // ⚖️ Watch It Balance (balance.js, 2026-12-12); Teacher Portal id 'balance'
  function exBal(e) { if (!balOn()) return ''; var m = /x\s*=\s*(−?-?\d+(?:\/\d+)?)/.exec(String(e.a).replace(/<[^>]+>/g, '')); return m ? GEO.bal.html(e.q, 'x = ' + m[1], null, 'Check It on the Scale') : ''; }
  /* 2026-12-15: walk through it on the question's own graph or table, one lit-up spot at a time (grid.js + kit/gridwalk.js) */
  var curQ = null;
  window.KSCRATCH_START = function () { return curQ && GEO.start ? GEO.start(curQ) : null; };      // Scratch Paper: the blank setup for this question
  function walk(it, pick, right) { if (it.pg || it.pgo) return ''; var w = window.KGRID && GEO.walk && GEO.walk(it, pick, right); return w ? KGRID.html(w) : ''; }
  function fold(h, label) { return h ? '<details class="kxd"><summary>' + label + '</summary>' + h + '</details>' : ''; }
  function mistake(it, pick, right) {
    var h = '';
    var bl = balOn() ? GEO.bal.html(it.q, right, pick) : ''; if (bl) return { h: bl, graph: false };
    var ln = lineReplay(it, pick, right); if (ln) return { h: ln, graph: true };
    var iq = ineqReplay(it, pick, right); if (iq) return { h: iq, graph: true };
    if (window.KMIST && /^\s*Solve/i.test(String(it.q).replace(/<[^>]+>/g, ''))) h += KMIST.solve(it.q, right, pick);
    var g = graphReplay(it, pick, right); if (g) return { h: h + g, graph: true };
    if (!h) h += bandReplay(it, pick, right);
    if (!h) h += pathReplay(it, pick, right);
    if (!h) h += ptReplay(it, pick, right);
    return { h: h, graph: false };
  }
  function reviewList(st, o) {
    return '<h3 class="sec">Review Answers</h3><ul class="rlist">' + st.log.map(function (x, i) {
      var it = asked(x.k, x.s); if (!it) return '';
      var right = it.ch.filter(function (c) { return c.ok; })[0], mine = it.ch.filter(function (c) { return c.t === x.pick; })[0];
      return '<li class="' + (x.ok ? 'ok' : 'no') + '"><details' + (x.ok ? '' : (o.test ? ' open' : '')) + '><summary>' + (x.ok ? '✓' : '✗') + ' Question ' + (i + 1) + ' · ' + esc(lname(it.t)) + '</summary>' +
        (it.pic || '') + (it.f ? fig(it.f) : '') + '<p>' + it.q + '</p>' + (x.ok ? '<p><b>Your answer: ' + right.t + '</b> ✓ ' + right.why + '</p>' :
          '<p><b>You picked: ' + x.pick + '</b> ✗ ' + (mine ? mine.why : '') + '</p><p><b>Correct answer: ' + right.t + '</b> ' + right.why + '</p>') +
        (function () { var mx = x.ok ? { h: '', graph: false } : mistake(it, x.pick, right.t); var gw = walk(it, x.ok ? null : x.pick, right.t); return (gw ? (x.ok ? fold(gw, '👀 See It on the ' + (it.f ? 'Graph' : 'Grid')) : gw) + fold(mx.h, '✏️ See the Written Math') : mx.h) + (it.sol.length ? (window.KEXPL ? KEXPL.html({ steps: it.sol, answer: right.t, mine: x.ok ? null : { t: x.pick } }) : '<ol class="steps">' + it.sol.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>') : '') + (mx.graph ? '' : gmove(it.t, it.q, right.t, false, it.f)); })() + '</details></li>';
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
      (first ? btn('#/p/' + first, 'Practice ' + first, 'primary', 'practice') : btn('#/pfinal/' + p.us.join('') + '/' + Math.max(10, Math.min(50, p.us.length * 7)), 'Take a Practice Test', 'primary')) + '</div>' +
      '<div class="k-more"><a class="k-btn k-secondary" href="#/check/new">Take the Check Again</a>' + btn('#/', 'All Units', 'tertiary') + '</div></div>';
    if (miss.length) h += '<h3 class="sec">Study these first</h3><ul class="plan">' + miss.map(row).join('') + '</ul>';
    if (good.length) h += '<details class="card plan-good"' + (miss.length ? '' : ' open') + '><summary><b>These looked good (' + good.length + ')</b></summary><p class="mute">One right answer each. Keep them fresh with the Daily 10.</p><ul class="plan-ok">' + good.map(function (id) { return '<li><a href="#/l/' + id + '">Lesson ' + id + ': ' + esc(LESS[id].L.h) + '</a></li>'; }).join('') + '</ul></details>';
    h += '<p class="mute" style="margin-top:14px">Checked ' + p.d + '. Saved in this browser only.</p>';
    if (st) h += reviewList(st, { test: true });
    page(h, 'My Study List');
    if (st && history.replaceState) history.replaceState(null, '', '#/check');      // a reload shows the list instead of starting a new check
  }

  /* ================= FINAL ================= */
  function finalPage() {
    var avail = ALLU.filter(ready).filter(uOpen), sel = (store.finalU || SEM[1]).filter(function (n) { return avail.indexOf(n) >= 0; });
    if (!sel.length) sel = avail.slice();
    if (!avail.length) { page(back('#/', 'All Units') + '<div class="card"><h2>Final Review</h2><p>Your teacher hasn\'t opened any units for this yet.</p></div>', 'Final Review'); return; }
    var h = back('#/', 'All Units') + '<div class="card"><h2>' + I('test') + ' Final Review</h2>' +
      '<div class="goal">Pick the units on your final. Many Algebra 1 classes test <b>Units 1–4</b> in Semester 1 and <b>Units 5–8</b> in Semester 2. Your teacher will tell you for sure.</div>' +
      '<div class="row" style="margin:0 0 12px"><button class="k-btn k-tertiary" type="button" data-sem="1">Semester 1 units</button><button class="k-btn k-tertiary" type="button" data-sem="2">Semester 2 units</button><button class="k-btn k-tertiary" type="button" data-sem="all">Every unit</button></div>' +
      '<div class="label">Units on your final</div><div class="chk" id="uset">' + avail.map(function (n) { return '<label><input type="checkbox" value="' + n + '"' + (sel.indexOf(n) >= 0 ? ' checked' : '') + '> Unit ' + n + ': ' + UNITS[n].name + '</label>'; }).join('') + '</div>' +
      '<h3 class="sec">Practice Final</h3><p class="mute">50 questions spread evenly over your units. Answers are saved for the end, like a real test.</p>' +
      '<div class="row"><button class="k-btn k-primary" id="pf" type="button">Take the 50-Question Practice Final</button></div>' +
      '<h3 class="sec">Final Review</h3><p class="mute">A hint and the full steps after every question.</p>' +
      '<div class="label">How many questions?</div><div class="chk" id="nset">' + [10, 20, 30].map(function (k) { return '<label><input type="radio" name="n" value="' + k + '"' + (k === 20 ? ' checked' : '') + '> ' + k + ' questions</label>'; }).join('') + '</div>' +
      '<div class="row" style="margin-top:16px"><button class="k-btn k-secondary" id="fr" type="button">Start Final Review</button></div>' +
      (kitOn('printtest', 'KPRINT') ? '<h3 class="sec">On paper</h3><p>' + btn('#/printtest', '🖨️ Print a practice test', 'secondary') + ' <span class="mute">Pick units and length; new questions each time, answer key on its own page.</span></p>' : '') + '</div>';
    page(h, 'Final Review');
    function picked() { var us = [].map.call(app.querySelectorAll('#uset input:checked'), function (i) { return +i.value; }); if (!us.length) { alert('Pick at least one unit.'); return null; } store.finalU = us; save(); return us; }
    [].forEach.call(app.querySelectorAll('[data-sem]'), function (b) { b.onclick = function () { var v = b.getAttribute('data-sem'), want = v === 'all' ? ALLU : SEM[v]; [].forEach.call(app.querySelectorAll('#uset input'), function (i) { i.checked = want.indexOf(+i.value) >= 0; }); }; });
    document.getElementById('pf').onclick = function () { var us = picked(); if (us) location.hash = '#/pfinal/' + us.join('') + '/50'; };
    document.getElementById('fr').onclick = function () { var us = picked(); if (us) location.hash = '#/freview/' + us.join('') + '/' + app.querySelector('#nset input:checked').value; };
  }
  function finalRun(test, us, n) {
    var units = String(us).split('').map(Number).filter(ready).filter(uOpen), items = [], bp = blue(units, +n || 20);
    units.forEach(function (u) { items = items.concat(spread([u], bp[u])); }); items = shuffle(items);
    runQuiz({ id: (test ? 'pf' : 'fr') + us + n, title: test ? 'Practice Final' : 'Final Review', sub: 'Units ' + units.join(', '), items: items, back: ['#/final', 'Final Review'], test: test, kind: test ? 'test' : 'final', bestKey: test ? 'pf' + us + n : null });
  }

  /* ================= WORD PROBLEMS (2026-12-12): every question the unit writers marked wp: 1 ================= */
  function wpOf(units) { return qOf(function (q) { return q.wp && units.indexOf(q.u) >= 0; }); }
  function wordPage() {
    var open = ALLU.filter(ready).filter(uOpen);
    var h = back('#/', 'All Units') + '<h2>' + I('practice') + ' Word Problems</h2><p class="lead">Real-life problems from every unit. Read it, pick out what you know, then solve. Every one has a hint and the full steps.</p>' +
      '<div class="k-next"><p class="k-why">10 word problems from every open unit.</p>' + btn('#/wordp/' + open.join(''), 'Mix of Every Unit', 'primary') + '</div><div class="ways">' +
      open.map(function (n) { var k = wpOf([n]).length; return k ? way('#/wordp/' + n, 'practice', 'Unit ' + n + ': ' + UNITS[n].name, k + ' word problems') : ''; }).join('') + '</div>' +
      '<div class="card" style="margin-top:16px"><h3>How to read a word problem</h3><ol><li><b>Read it all once.</b> What is the question asking for?</li><li><b>Name the unknown.</b> Let x be the number of …</li><li><b>Find the numbers.</b> Which one is the start (it happens once)? Which one is the rate (it happens again and again)?</li><li><b>Write the math</b>, then solve.</li><li><b>Check:</b> does the answer make sense in the story?</li></ol>' + spk('How to read a word problem. Read it all once. What is the question asking for? Name the unknown. Find the numbers: the start happens once, the rate happens again and again. Write the math, then solve. Check: does the answer make sense in the story?') + '</div>';
    page(h, 'Word Problems');
  }
  function wordRun(arg) {
    var les = /^l(\d\.\d+)$/.exec(arg || ''), items, sub, u = null;
    if (les) { items = shuffle(qOf(function (q) { return q.wp && q.t === les[1]; })).slice(0, 10); sub = 'Lesson ' + les[1]; u = LESS[les[1]] ? LESS[les[1]].u : null; }
    else { var us = String(arg || '').split('').map(Number).filter(ready).filter(uOpen); if (!us.length) us = ALLU.filter(ready).filter(uOpen); var bp = blue(us, 10); items = []; us.forEach(function (n) { items = items.concat(shuffle(wpOf([n])).slice(0, bp[n])); }); items = shuffle(items); sub = us.length === 1 ? 'Unit ' + us[0] : 'Units ' + us.join(', '); if (us.length === 1) u = us[0]; }
    if (!items.length) return wordPage();
    runQuiz({ id: 'wp' + arg, title: 'Word Problems', sub: sub, u: u, items: items, back: ['#/word', 'Word Problems'], kind: 'mixed' });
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
      Object.keys(GEO.labs).filter(function (k) { return uOpen(GEO.labs[k].u); }).map(function (k) { var L = GEO.labs[k]; return way('#/lab/' + k, 'lab', L.name + ' <small style="display:inline">· Unit ' + L.u + '</small>', L.blurb).replace('<span class="wi">', '<span class="wi labpic" style="background-image:url(img/labs/' + k + '.svg)">'); }).join('') + '</div>';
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
  function kItem(it) { if (it.pg) { it = pgItem(it); if (!it) return null; return { q: it.q, c: it.ch.map(function (c) { return c.t; }), a: 0, whys: it.ch.map(function (c) { return c.why; }), pic: it.pic + (it.f ? kFig(it.f) : '') }; } return { q: it.q, c: it.ch.map(function (c) { return c.t; }), a: 0, whys: it.ch.map(function (c) { return c.why; }), pic: kFig(it.f) }; }      // right answer first here; the kit shuffles
  function arcadeTiles(post) { return kitOn('arcade', 'KARC') ? [{ href: '#/arcade/drag' + post, name: KARC.tile('rocket', 'drag').name, sub: KARC.tile('rocket', 'drag').sub }, { href: '#/arcade/cones' + post, name: KARC.tile('rocket', 'cones').name, sub: KARC.tile('rocket', 'cones').sub }] : []; }
  function kitTool(p) {
    var u = +p[p[0] === 'arcade' ? 2 : 1] || 0, units = ALLU.filter(ready).filter(uOpen), bk = u ? ['#/u/' + u, 'Unit ' + u] : ['#/', 'All Units'];
    if (u && units.indexOf(u) < 0) return home();
    page('<div id="kit-tool"></div>', p[0] === 'arcade' ? (window.KARC ? KARC.tile('rocket', p[1]).name : 'Arcade') : p[0] === 'present' ? 'Present the cards' : 'Print a practice test');
    var el = document.getElementById('kit-tool');
    if (p[0] === 'arcade' && kitOn('arcade', 'KARC')) return KARC.mount(el, { theme: 'rocket', game: p[1], title: u ? 'Unit ' + u + ': ' + UNITS[u].name : 'Every open unit', back: bk, readAloud: true, other: '#/arcade/' + (p[1] === 'cones' ? 'drag' : 'cones') + (u ? '/' + u : ''),
      items: qOf(function (x) { return !u || x.u === u; }).map(kItem).filter(Boolean) });
    if (p[0] === 'present' && kitOn('present', 'KPRES') && u) return KPRES.mount(el, { title: 'Unit ' + u + ' flashcards', back: bk, readAloud: true, labels: ['Term', 'Meaning'],
      cards: U(u).cards.filter(function (c) { return !qo(c[0]); }).map(function (c) { return [c[0] + (c[2] ? '<div>' + kFig(c[2]) + '</div>' : ''), c[1]]; }) });
    if (p[0] === 'printtest' && kitOn('printtest', 'KPRINT')) return KPRINT.mount(el, { title: 'Algebra 1 practice test', back: ['#/final', 'Final Review'], units: units.map(function (n) { return { id: n, name: 'Unit ' + n + ': ' + UNITS[n].name, items: qOf(function (x) { return x.u === n; }).map(kItem).filter(Boolean) }; }) });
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
    L.push({ g: 'learn', u: 0, href: '#/vocab', t: 'Vocabulary and Rules', d: 'Look up any word, rule, or formula.' });
    if (unitOpen('check')) L.push({ g: 'learn', u: 0, href: '#/check', t: 'Where Should I Start?', d: 'One question per lesson, then your own study list.' });
    if (unitOpen('word') && wpOf(open).length) L.push({ g: 'practice', u: 0, href: '#/word', t: 'Word Problems', d: wpOf(open).length + ' real-life problems with hints and full steps.' });
    L.push({ g: 'practice', u: 0, href: '#/daily', t: 'Daily 10', d: '10 questions picked for you, about 5 minutes.' });
    L.push({ g: 'practice', u: 0, href: '#/missed', t: 'Practice Missed Questions', d: 'Get each one right twice to clear it.' });
    L.push({ g: 'practice', u: 0, href: '#/cards', t: 'Flashcards: all units', d: 'Vocabulary, rules, and formulas.' });
    if (gameOn('games')) {
      L.push({ g: 'games', u: 0, href: '#/solo', t: 'Play Solo', d: 'Seven Algebra 1 games, at your own pace.' });
      L.push({ g: 'games', u: 0, href: '#/join', t: 'Join a Class Game', d: 'Your teacher puts a game on the board; join with the code.' });
      L.push({ g: 'games', u: 0, href: '#/class', t: 'Run a Class Game', d: 'For teachers: put a game on the projector.' });
      if (studioOn()) L.push({ g: 'games', u: 0, href: '#/studio', t: '🎮 Level Up Studio', d: 'Build a video game with math: jumps, maps, loot, shop, and a Launch Day.' });
      if (seasonOn()) L.push({ g: 'games', u: 0, href: '#/season', t: '🎭 Run the Season', d: 'Run a theatre for four shows: ticket prices, sets, costumes, ads, and crew.' });
      if (carlotOn()) L.push({ g: 'games', u: 0, href: '#/carlot', t: '🚗 Car Lot', d: 'Run a used-car lot for four weeks: value, price, financing, fuel, and the logo on the sign.' });
      if (summitOn()) L.push({ g: 'games', u: 0, href: '#/summit', t: 'Summit or Sea Floor', d: 'Solve to find coordinates, then climb a mountain or dive a trench.' });
      arcadeTiles('').forEach(function (t) { L.push({ g: 'games', u: 0, href: t.href, t: t.name, d: t.sub + ' (every open unit)' }); });
    }
    if (!window.ASLF || window.ASLF.show('final')) L.push({ g: 'tests', u: 0, href: '#/final', t: 'Final Review', d: 'A 50-question practice final from the units you pick, or review with hints.' });
    return L;
  }
  function groupOf(hash) {
    var p = (hash || '#/').replace(/^#\/?/, '').split('/');
    if (p[0] === 'g') return p[1];
    return { u: 'learn', l: 'learn', vocab: 'learn', check: 'learn', checkrun: 'learn', p: 'practice', cards: 'practice', daily: 'practice', missed: 'practice', steps: 'practice', word: 'practice', wordp: 'practice', labs: 'labs', lab: 'labs',
      solo: 'games', join: 'games', class: 'games', studio: 'games', season: 'games', carlot: 'games', summit: 'games', arcade: 'games', test: 'tests', final: 'tests', freview: 'tests', pfinal: 'tests' }[p[0].replace(/\?.*/, '')] || null;
  }
  function groupPage(g) { page(KG.hub(g), (KG.GROUPS.filter(function (x) { return x.id === g; })[0] || { name: 'Activities' }).name); }
  KG.init({ app: app, site: 'algebra1', units: ALLU.filter(ready).map(function (n) { return { n: n, name: UNITS[n].name }; }), acts: kgActs, groupOf: groupOf, rerender: function () { route(true); } });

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
      case 'g': return groupPage(p[1]);
      case 'go': return home(p.slice(1));
      case 'all': return homeAll();
      case 'word': return unitOpen('word') ? wordPage() : home();
      case 'wordp': return unitOpen('word') ? wordRun(p[1]) : home();
      case 'summit': return summitPage();
      case 'studio': return studioPage();
      case 'season': return seasonPage();
      case 'carlot': return carlotPage();
      default: return home([]);
    }
  }
  window.addEventListener('hashchange', function () { route(); var h = app.querySelector('h2,.k-q'); if (h && location.hash.length > 2) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } });
  route(); KG.sync();
})();
